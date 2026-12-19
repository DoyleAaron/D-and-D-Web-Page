// Run from the repository root with node --test tests/chronicles.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path').posix;
const vm = require('node:vm');
const { standings } = require('../data/hq-data.js');

const read = file => fs.readFileSync(file, 'utf8');
const index = read('index.html');
const main = read('static/js/main.js');
const root = 'Lore/DND/';
const notes = new Set(fs.readdirSync(root, { recursive: true })
  .filter(name => name.endsWith('.md')).map(name => name.replaceAll('\\', '/')));
const sidebar = [...index.matchAll(/data-file="([^"]+)"/g)].map(match => match[1]);
const dates = vm.runInNewContext(main.slice(main.indexOf('const calendarEntries ='), main.indexOf('const pages =')) + '\ncalendarEntries');
const pages = [...sidebar, ...dates.map(entry => entry.path)];
const publicIndex = new Set(pages);
const note = file => read(root + file);

test('Every public article is available once, with matching filename case', () => {
  assert.equal(publicIndex.size, pages.length);
  for (const file of pages) {
    assert.ok(notes.has(file), file);
    assert.ok(note(file).trim(), file);
    assert.doesNotMatch(note(file), /DM_Private/i, file);
  }
  for (const file of notes) {
    if (file.includes('/')) assert.ok(publicIndex.has(file), 'Unindexed article ' + file);
  }
});

test('Article references and portraits resolve on case-sensitive hosts', () => {
  const portraits = new Set(fs.readdirSync('static/images'));
  for (const file of pages) {
    const source = note(file);
    for (const [, target] of source.matchAll(/\[\[([^\]|]+)\|[^\]]+\]\]/g)) {
      assert.ok(publicIndex.has(target + '.md'), file + ' → ' + target);
    }
    for (const [, target] of source.matchAll(/\]\(([^)\n]+\.md)\)/g)) {
      const resolved = path.join(path.dirname(file), decodeURIComponent(target));
      assert.ok(publicIndex.has(resolved), file + ' → ' + target);
    }
    for (const [, image] of source.matchAll(/!\[.*?\]\(\/static\/images\/(.+?)\)\s*$/gm)) {
      assert.ok(portraits.has(decodeURIComponent(image)), file + ' → ' + image);
    }
  }
  for (const script of ['map', 'quiz']) {
    const js = read('static/js/' + script + '.js');
    for (const [, target] of js.matchAll(/['"]((?:Calendar|Kingdoms|Sessions|Character Lore|General Lore of Dayner)\/[^"'\n]+?\.md)['"]/g)) {
      assert.ok(publicIndex.has(target), script + ' → ' + target);
    }
  }
});

test('Session navigation covers each played session in order', () => {
  const entries = [...index.matchAll(/data-campaign="(\d)" data-session="(\d+)"/g)];
  for (const [campaign, count] of [['1', 30], ['2', 3], ['3', 4]]) {
    const sessions = entries.filter(match => match[1] === campaign).map(match => Number(match[2]));
    assert.deepEqual(sessions, Array.from({ length: count }, (_, i) => i + 1));
  }
  const title = 'Sessions/Embers of Tharnic';
  const played = [title + '.md', title + '/The travellers.md', ...[1, 2, 3, 4].map(n => title + '/Session ' + n + '.md')];
  assert.deepEqual(pages.filter(file => file.startsWith(title)).sort(), played.sort());
  for (const file of played) assert.doesNotMatch(note(file), /DM notes|DM only|session prep|next session|behind the screen/i);
});

test('The final Spehlina hunt, payment and scheduled events have distinct dates', () => {
  const hunt = dates.find(entry => entry.start === '1225-03-07');
  assert.equal(hunt.end, '1225-03-13');
  assert.match(note(hunt.path), /Session 25/);
  assert.match(note('Sessions/Notes/Session 25 Notes.md'), /March 7–13, 1225/);
  const payment = dates.find(entry => entry.start === '1225-03-14');
  assert.equal(payment.end, payment.start);
  assert.match(note(payment.path), /Aldec Tyne/);
  assert.match(note(payment.path), /10,000 gp/);
  assert.deepEqual(Array.from(dates.filter(entry => entry.scheduled), entry => entry.start), ['1225-03-31', '1225-04-23']);
});

test('The Gilded Hand crew register agrees with the HQ standings', () => {
  const register = note('Sessions/The Gilded Hand/Crew register.md');
  const crews = pages.filter(file => file.startsWith('Sessions/The Gilded Hand/Crews/'));
  assert.equal(crews.length, standings.length);
  for (const { rank, team, depositedCp } of standings) {
    const name = 'Sessions/The Gilded Hand/Crews/' + team;
    assert.ok(crews.includes(name + '.md'), team);
    const gp = (Number(depositedCp) / 100).toLocaleString('en-GB');
    assert.ok(register.includes('| ' + rank + ' | [[' + name + '|' + team + ']] | ' + gp + ' gp |'), team);
  }
});

test('Each map marker has a two-way link to the same lore article', () => {
  const links = new Map(Array.from(index.matchAll(/data-file="([^"]+)" data-map="([^"]+)"/g), m => [m[1], m[2]]));
  const map = vm.runInNewContext(read('static/js/map.js') + '\nMapModule.getAllSettlements()', {
    document: { addEventListener() {} }
  });
  assert.equal(links.size, map.length);
  assert.equal(new Set(links.values()).size, map.length);
  for (const point of map) {
    assert.equal(links.get(point.file), point.id);
    assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y), point.name);
    assert.ok(publicIndex.has(point.file), point.file);
  }
});

test('Land and sea routes still calculate independently at each pace', () => {
  const roads = vm.runInNewContext(read('static/js/road-network.js') + '\nROAD_NETWORK');
  const ships = vm.runInNewContext(read('static/js/ship-routes.js') + '\nSHIP_NETWORK');
  const times = ['slow', 'normal', 'fast'].map(pace => ({
    land: roads.getTravelTime('sheyton', 'braewood-city', { pace }),
    sea: ships.calculateTravel('port-darwaeton', 'port-kilson', pace).days
  }));
  for (const mode of ['land', 'sea']) {
    const [slow, normal, fast] = times.map(time => time[mode]);
    assert.ok(slow > normal && normal > fast && fast > 0, mode);
  }
});

test('Character lore groups people by role and indexes the bestiary', () => {
  const people = index.slice(index.indexOf('>Character Lore<'), index.indexOf('>General Lore of Dayner<'));
  assert.ok(people.includes('>Player Characters<'));
  assert.doesNotMatch(people, /Recent Campaign Figures|>Campaign (One|Two|Three)<|Character Lore\/Campaign /);
  const creatures = new Set([...index.matchAll(/data-file="([^"]+)"[^>]*data-creature=/g)].map(m => m[1]));
  for (const file of sidebar.filter(file => file.startsWith('Character Lore/Beasts & Creatures/'))) {
    assert.ok(creatures.has(file), file);
  }
  for (const creature of ['Avaranth', 'Vasskren the Undying Sentinel']) {
    assert.ok(creatures.has('Character Lore/Beasts & Creatures/' + creature + '.md'));
  }
});

test('The divine directory links each faith to its rank or status', () => {
  const root = 'General Lore of Dayner/Religion/Gods of Dayner';
  const directory = note(root + '.md');
  for (const file of pages.filter(file => file.startsWith(root + '/'))) {
    assert.ok(directory.includes('[[' + file.slice(0, -3) + '|'), file);
    assert.match(note(file), /Divine rank/, file);
  }
  assert.match(note(root + '/Zephyrion.md'), /Captain Kirk/);
  assert.match(note(root + '/The Raven Queen.md'), /6–10/);
});

test('Prisoner 7 and the Velvet Knives link back to each other', () => {
  const crew = 'Sessions/The Gilded Hand/Crews/Velvet Knives';
  const prisoner = 'Character Lore/Modern Characters/Prisoner 7';
  assert.ok(note(crew + '.md').includes('[[' + prisoner + '|'));
  assert.ok(note(prisoner + '.md').includes('[[' + crew + '|'));
  assert.match(note('Sessions/The Gilded Hand/Crew register.md'), /Velvet Knives.*Thadius Ozen \(Prisoner 7\)/);
});
