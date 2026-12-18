/**
 * Dayner D&D Lore Website - Main JavaScript
 * Consolidated, simplified version for static hosting
 */

(function() {
  'use strict';

  // ========================================
  // CONFIGURATION
  // ========================================
  const LORE_BASE_PATH = 'Lore/DND/';
  
  // A range opens its shared account unless a day has a more specific entry.
  const calendarEntries = [
    ['02-09', 'The Mogged Pigeon'],
    ['02-10', 'Veyner’s pendant'],
    ['02-11', 'Cleamond'],
    ['02-12', 'Braewood City'],
    ['02-13', 'The road to Barge'],
    ['02-14', 'The four fountains'],
    ['02-15', 'The book’s first secret'],
    ['02-16', 'The royal audience'],
    ['02-17', 'The escort assembles'],
    ['02-18', 'Mortling and the voyage'],
    ['02-19', 'The forgotten diplomat'],
    ['02-20', 'Dinner with Liora'],
    ['02-21', 'The haunted house'],
    ['02-22', 'The haunted district'],
    ['02-23', 'Father Halden’s domain'],
    ['02-24', 'The pact and the statue job'],
    ['02-25', 'Rimduff to Braewood', '03-06'],
    ['02-28', 'Losses aboard the Wavecutter'],
    ['03-02', 'Adaham and the bloodstone'],
    ['03-03', 'The hunted courier'],
    ['03-04', 'Crown orders and broken water'],
    ['03-07', 'Death of the final Spehlina', '03-13'],
    ['03-14', 'Bounty paid and Islefield’s offer'],
    ['03-31', 'Locator scroll due', null, true],
    ['04-23', 'Queens’ summit', null, true]
  ].map(([start, title, end, scheduled]) => ({
    start: '1225-' + start, end: '1225-' + (end || start), title, scheduled,
    path: 'Calendar/1225-' + start + (end ? '_to_' + end : '') + '.md'
  }));
  const pages = new Map();
  let activeRequest = 0;

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // ========================================
  // UTILITY FUNCTIONS
  // ========================================
  function debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  function extractTitle(path) {
    const filename = path.split(/[\/\\]/).pop();
    return filename.replace(/\.md$/, '').replace(/_/g, ' ').replace(/-/g, ' ');
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/"/g, '&quot;');
  }

  function stripDmOnlySections(markdown) {
    const lines = markdown.split(/\r?\n/);
    const output = [];
    let skipSection = false;
    let skipLevel = 0;

    for (const line of lines) {
      const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);

      if (headingMatch) {
        const level = headingMatch[1].length;
        const headingText = headingMatch[2].replace(/[*_`]/g, '').trim().toLowerCase();

        if (skipSection && level <= skipLevel) {
          skipSection = false;
          skipLevel = 0;
        }

        if (!skipSection && (headingText === 'dm notes' || headingText.startsWith('dm notes:'))) {
          skipSection = true;
          skipLevel = level;
          continue;
        }
      }

      if (skipSection) {
        continue;
      }

      if (/^\s*\*\*DM Notes\*\*:/i.test(line)) {
        continue;
      }

      output.push(line);
    }

    return output.join('\n');
  }

  // ========================================
  // DOM ELEMENTS
  // ========================================
  let sidebar, contentArea, breadcrumb, loading, searchInput, searchResults;

  function initElements() {
    sidebar = document.getElementById('sidebar');
    contentArea = document.getElementById('content-area');
    breadcrumb = document.getElementById('breadcrumb');
    loading = document.getElementById('loading');
    searchInput = document.getElementById('search-input');
    searchResults = document.getElementById('search-results');
  }

  // ========================================
  // THEME MANAGEMENT
  // ========================================
  function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
  }

  function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    if (icon) {
      icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
  }

  // ========================================
  // SIDEBAR / NAVIGATION
  // ========================================
  let sidebarOpen = false;

  function initNavigation() {
    // Escape key closes sidebar
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebarOpen) closeSidebar();
    });

    // Mobile menu toggle
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    if (mobileToggle) {
      mobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSidebar();
      });
    }

    // Overlay click closes sidebar
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
      overlay.addEventListener('click', closeSidebar);
    }

    // Sidebar collapse button
    const collapseBtn = document.querySelector('.sidebar-collapse-btn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', toggleCollapse);
    }

    // Floating sidebar expand button (for reopening when collapsed)
    const sidebarExpandBtn = document.getElementById('sidebar-expand-btn');
    if (sidebarExpandBtn) {
      sidebarExpandBtn.addEventListener('click', toggleCollapse);
    }

    // Logo/title clicks go home
    const logo = document.querySelector('.sidebar-logo');
    if (logo) {
      logo.addEventListener('click', (e) => {
        e.preventDefault();
        showHome();
      });
    }

    const headerTitle = document.querySelector('.header-title');
    if (headerTitle) {
      headerTitle.addEventListener('click', showHome);
    }

    // Bind submenu toggles
    bindSubmenus();

    // Bind navigation items
    bindNavItems();
  }

  function bindSubmenus() {
    const submenus = document.querySelectorAll('.nav-item.has-submenu');
    
    submenus.forEach(item => {
      item.addEventListener('click', function(e) {
        e.stopPropagation();
        
        // Find the next sibling submenu
        let submenu = this.nextElementSibling;
        while (submenu && !submenu.classList.contains('submenu')) {
          submenu = submenu.nextElementSibling;
        }
        
        if (submenu) {
          const isOpen = this.classList.contains('open');
          this.classList.toggle('open', !isOpen);
          submenu.classList.toggle('open', !isOpen);
        }
      });
    });
  }

  function bindNavItems() {
    const navItems = document.querySelectorAll('.nav-item[data-file]');
    
    navItems.forEach(item => {
      item.addEventListener('click', function(e) {
        e.stopPropagation();
        
        // Remove active from all
        document.querySelectorAll('.nav-item.active').forEach(i => i.classList.remove('active'));
        
        // Add active to this
        this.classList.add('active');
        
        // Load content
        const file = this.dataset.file;
        if (file) {
          loadContent(file);
        }

        // Close sidebar on mobile
        if (window.innerWidth <= 991) {
          closeSidebar();
        }
      });
    });
    
    // Bind the calendar nav link
    const calendarNav = document.getElementById('calendar-nav');
    if (calendarNav) {
      calendarNav.addEventListener('click', function(e) {
        e.stopPropagation();
        
        // Remove active from all nav items
        document.querySelectorAll('.nav-item.active').forEach(i => i.classList.remove('active'));
        
        // Add active to this
        this.classList.add('active');
        
        // Show calendar view
        showCalendarView();
        
        // Close sidebar on mobile
        if (window.innerWidth <= 991) {
          closeSidebar();
        }
      });
    }
  }

  function toggleSidebar() {
    // Close music dropdown when opening sidebar
    const musicDropdown = document.getElementById('music-dropdown');
    if (musicDropdown) {
      musicDropdown.classList.remove('active');
    }
    
    sidebarOpen ? closeSidebar() : openSidebar();
  }

  function openSidebar() {
    sidebarOpen = true;
    if (sidebar) sidebar.classList.add('open');
    
    // Show overlay on mobile
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay && window.innerWidth <= 991) {
      overlay.classList.add('visible');
    }
  }

  function closeSidebar() {
    sidebarOpen = false;
    if (sidebar) sidebar.classList.remove('open');
    
    // Hide overlay
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
      overlay.classList.remove('visible');
    }
  }

  function toggleCollapse() {
    document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem('sidebar-collapsed', document.body.classList.contains('sidebar-collapsed'));
  }

  // ========================================
  // CONTENT LOADING
  // ========================================
  function wikiLinks(text) {
    // Convert before Markdown parses tables, where the alias separator is a cell boundary.
    return text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, target, label) => {
      const file = target + '.md';
      return pages.has(file) ? `[${label}](?file=${encodeURIComponent(file)})` : label;
    });
  }

  async function fetchNote(file) {
    const response = await fetch(LORE_BASE_PATH + file.split('/').map(encodeURIComponent).join('/'));
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error('Missing lore entry: ' + file);
    }
    return stripDmOnlySections(await response.text());
  }

  function recordView(query) {
    const next = new URL(location.pathname + query, location.origin);
    if (new URLSearchParams(location.search).toString() !== next.searchParams.toString()) {
      history.pushState(null, '', next);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  async function loadContent(filePath) {
    const request = ++activeRequest;
    hideSearchResults();
    if (!pages.has(filePath)) {
      hideLoading();
      showError('Page unavailable', 'This entry is outside the public lore index.');
      return;
    }
    showLoading();
    try {
      const text = await fetchNote(filePath);
      if (request !== activeRequest) return;
      const article = document.createElement('div');
      article.innerHTML = marked.parse(wikiLinks(text));
      const heading = article.querySelector('h1');
      const title = heading?.textContent.trim().replace(/^📘\s*/, '') || extractTitle(filePath);
      heading?.remove();
      article.querySelectorAll('table').forEach(table => {
        const wrap = document.createElement('div');
        wrap.className = 'table-scroll';
        table.replaceWith(wrap);
        wrap.append(table);
      });
      renderContent(article.innerHTML, title, filePath);
      document.querySelectorAll('.nav-item.active').forEach(i => i.classList.remove('active'));
      pages.get(filePath).element?.classList.add('active');
      updateBreadcrumb(filePath);
      addToRecentlyVisited(filePath, title);
      recordView('?file=' + encodeURIComponent(filePath));
    } catch (error) {
      if (request === activeRequest) {
        console.error('Error loading content:', error);
        showError('Content not found', 'The requested lore entry could not be loaded: ' + filePath);
      }
    } finally {
      if (request === activeRequest) hideLoading();
    }
  }

  function readingLinks(file) {
    const el = pages.get(file).element;
    const campaign = el?.dataset.campaign;
    if (file.startsWith('Calendar/')) {
      const entry = calendarEntries.find(e => e.path === file);
      const visible = calendarState.year + '-' + String(calendarState.month + 1).padStart(2, '0');
      const selected = visible + '-' + String(calendarState.day || 0).padStart(2, '0');
      if (visible < entry.start.slice(0, 7) || visible > entry.end.slice(0, 7)) {
        calendarState = { year: 1225, month: Number(entry.start.slice(5, 7)) - 1, day: null };
      }
      if (entry.start === entry.end) calendarState.day = Number(entry.start.slice(-2));
      else if (selected < entry.start || selected > entry.end) calendarState.day = null;
      return '<nav class="reading-links"><a href="?calendar" data-calendar>← Campaign calendar</a></nav>';
    }
    if (el?.dataset.map) {
      const marker = el.dataset.map;
      return '<nav class="reading-links"><a href="map.html?settlement=' + encodeURIComponent(marker) + '">View on the world map →</a></nav>';
    }
    if (!campaign) return '';
    const n = Number(el.dataset.session);
    const link = (node, label) => node
      ? `<a href="?file=${encodeURIComponent(node.dataset.file)}">${label}</a>` : '';
    const sibling = number => sidebar.querySelector(`[data-campaign="${campaign}"][data-session="${number}"]`);
    const hub = sidebar.querySelector(`[data-chronicle="${campaign}"]`);
    return `<nav class="reading-links" aria-label="Session navigation">
      ${link(sibling(n - 1), '← Session ' + (n - 1))}
      ${link(hub, hub.textContent.trim())}
      ${link(sibling(n + 1), 'Session ' + (n + 1) + ' →')}
    </nav>`;
  }

  function renderContent(html, title, filePath) {
    const icon = getIconForPath(filePath);
    const isBookmarked = isPageBookmarked(filePath);
    const bookmarkClass = isBookmarked ? 'bookmarked' : '';
    const bookmarkIcon = isBookmarked ? 'fas' : 'far';
    
    // Auto-link known terms (characters, places) in the content
    const linkedHtml = autoLinkTerms(html, filePath);
    
    contentArea.innerHTML = `
      <div class="content-card">
        <div class="content-header">
          <h1><i class="fas ${icon}"></i> ${escapeHtml(title)}</h1>
          <button class="bookmark-btn ${bookmarkClass}" id="bookmark-btn" data-path="${escapeHtml(filePath)}" data-title="${escapeHtml(title)}" title="${isBookmarked ? 'Remove bookmark' : 'Add bookmark'}">
            <i class="${bookmarkIcon} fa-star"></i>
          </button>
        </div>
        ${readingLinks(filePath)}
        <div class="lore-content">${linkedHtml}</div>
      </div>
    `;
    
    contentArea.scrollTop = 0;
    
    // Set up bookmark button
    const bookmarkBtn = document.getElementById('bookmark-btn');
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', () => toggleBookmark(filePath, title));
    }
    
    // Set up click handlers for cross-reference links
    setupContentLinks(filePath);
  }

  // Use one longest-first pattern, and link only the first mention of each page.
  let termPattern;
  const terms = new Map();
  function buildLinkableTerms() {
    for (const [file, page] of pages) {
      if (file.startsWith('Calendar/') || page.element?.dataset.session) continue;
      const name = file.split('/').pop().replace(/\.md$/, '').replace(/\s*\([^)]*\)$/, '');
      if (name.length > 2 && !['Rook', 'Eimgend', 'Overview', 'Population', 'Race', 'Wealth Distribution'].includes(name)) {
        terms.set(name.toLowerCase(), file);
      }
    }
    for (const [alias, name] of Object.entries({
      'Amdir': 'amdir aeristel', 'Morjor': 'morjor the enlightened', 'Tearitus': 'tearitus dropius pather',
      'Tearius': 'tearitus dropius pather', 'Captain Iona': 'captain iona frostwind', 'Marina': 'marina kirk',
      'Balthazar': 'balthazar the great wizard', 'Spehlina': 'the spehlina', 'Vasskren': 'vasskren the undying sentinel',
      'Maltrius': 'father maltrius kael', 'Etheryia': 'gaia', 'Bram Stone': 'corporal bram stone'
    })) {
      if (terms.has(name)) terms.set(alias.toLowerCase(), terms.get(name));
    }
    termPattern = new RegExp('\\b(?:' + [...terms.keys()].sort((a,b) => b.length - a.length)
      .map(escapeRegExp).join('|') + ')\\b', 'gi');
  }

  function autoLinkTerms(html, currentFilePath) {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const seen = new Set([currentFilePath]);
    const walker = document.createTreeWalker(temp, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement.closest('a,h1,h2,h3,h4,h5,h6,code,pre,script,style,summary')) {
        nodes.push(walker.currentNode);
      }
    }
    for (const node of nodes) {
      const text = node.nodeValue;
      let start = 0;
      const fragment = document.createDocumentFragment();
      for (const match of text.matchAll(termPattern)) {
        const path = terms.get(match[0].toLowerCase());
        if (!path || seen.has(path)) continue;
        seen.add(path);
        fragment.append(text.slice(start, match.index));
        const link = document.createElement('a');
        link.className = 'auto-link';
        link.href = '?file=' + encodeURIComponent(path);
        link.textContent = match[0];
        link.title = pages.get(path).title;
        fragment.append(link);
        start = match.index + match[0].length;
      }
      if (start) {
        fragment.append(text.slice(start));
        node.replaceWith(fragment);
      }
    }
    return temp.innerHTML;
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Handle clicks on markdown links within content
  function setupContentLinks(currentFilePath) {
    for (const link of contentArea.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      let path;
      if (href.startsWith('?file=')) path = new URLSearchParams(href).get('file');
      else if (href.endsWith('.md')) path = resolveRelativePath(currentFilePath, href);
      if (!path && !link.hasAttribute('data-calendar')) continue;
      if (path) {
        link.href = '?file=' + encodeURIComponent(path);
        if (!link.classList.contains('auto-link')) link.classList.add('internal-link');
      }
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (path) loadContent(path);
        else showCalendarView();
      });
    }
  }

  // Resolve a relative path from the current file's location
  function resolveRelativePath(currentFilePath, relativePath) {
    // Decode URL-encoded characters (spaces, etc.)
    relativePath = decodeURIComponent(relativePath);
    
    // Get the directory of the current file
    const currentDir = currentFilePath.substring(0, currentFilePath.lastIndexOf('/') + 1);
    
    // Split both paths
    let baseParts = currentDir.split('/').filter(p => p);
    const relativeParts = relativePath.split('/');
    
    // Process each part of the relative path
    for (const part of relativeParts) {
      if (part === '..') {
        // Go up one directory
        baseParts.pop();
      } else if (part !== '.' && part !== '') {
        // Add the part to the path
        baseParts.push(part);
      }
    }
    
    return baseParts.join('/');
  }

  function getIconForPath(path) {
    const p = path.toLowerCase();
    if (p.includes('religion')) return 'fa-sun';
    if (p.includes('sessions')) return 'fa-book-open';
    if (p.includes('character')) return 'fa-user';
    if (p.includes('kingdom') || p.includes('braewood') || p.includes('islefield') || p.includes('kluimont') || p.includes('lavalto')) return 'fa-chess-rook';
    if (p.includes('calendar')) return 'fa-calendar-day';
    if (p.includes('history')) return 'fa-landmark';
    if (p.includes('politic')) return 'fa-balance-scale';
    if (p.includes('geography')) return 'fa-mountain';
    if (p.includes('population')) return 'fa-users';
    if (p.includes('wealth')) return 'fa-coins';
    return 'fa-scroll';
  }

  // Pool of interesting lore files for random selection
  const FEATURED_LORE_POOL = [
    { file: "General Lore of Dayner/Religion/Gods of Dayner/Gaia.md", icon: "fa-globe", title: "Gaia", desc: "The maker of the Eye" },
    { file: "Sessions/The Ossian Vault.md", icon: "fa-eye", title: "The Ossian Vault", desc: "One hour inside, one day outside" },
    { file: "Sessions/The Gilded Hand/Crew register.md", icon: "fa-coins", title: "The crew register", desc: "All 21 crews of Sord" },
    // Characters
    { file: "Character Lore/Modern Characters/Queen Maera Braeden.md", icon: "fa-crown", title: "Queen Maera Braeden", desc: "Ruler of Braewood" },
    { file: "Character Lore/Modern Characters/King Tarvin Braeden IV.md", icon: "fa-crown", title: "King Tarvin Braeden IV", desc: "The King of Braewood" },
    { file: "Character Lore/Modern Characters/King Roden II.md", icon: "fa-crown", title: "King Roden II", desc: "A powerful monarch" },
    { file: "Character Lore/Modern Characters/Queen Atheliana Aeristel.md", icon: "fa-crown", title: "Queen Atheliana", desc: "A noble queen" },
    { file: "Character Lore/Modern Characters/Lord Adrian Silwynn.md", icon: "fa-user-tie", title: "Lord Adrian Silwynn", desc: "A lord of influence" },
    { file: "Character Lore/Modern Characters/High Archon Lysanthe Kilmora.md", icon: "fa-hat-wizard", title: "High Archon Lysanthe", desc: "Master of arcane arts" },
    { file: "Character Lore/Modern Characters/Commander Seral.md", icon: "fa-shield-alt", title: "Commander Seral", desc: "Military leader" },
    { file: "Character Lore/Modern Characters/Scrit.md", icon: "fa-user-secret", title: "Scrit", desc: "A mysterious figure" },
    { file: "Character Lore/Modern Characters/Envoy Pasan.md", icon: "fa-scroll", title: "Envoy Pasan", desc: "Diplomat and messenger" },
    { file: "Character Lore/Modern Characters/Liora.md", icon: "fa-star", title: "Liora", desc: "A notable character" },
    { file: "Character Lore/Historic Characters/Balthazar The Great Wizard.md", icon: "fa-hat-wizard", title: "Balthazar the Great", desc: "Gaia, the soul of Etheryia" },
    { file: "Character Lore/Historic Characters/Pirate Queen Aris Steel-Eye.md", icon: "fa-skull-crossbones", title: "Pirate Queen Aris", desc: "Terror of the seas" },
    { file: "Character Lore/Beasts & Creatures/Bagi the Brass Tempest.md", icon: "fa-dragon", title: "Bagi the Brass Tempest", desc: "A fearsome creature" },
    { file: "Character Lore/Beasts & Creatures/The Spehlina.md", icon: "fa-ghost", title: "The Spehlina", desc: "The last guardian of Lavalto Lake" },
    // Player Characters
    { file: "Character Lore/Player Characters/Leontius (Ronan).md", icon: "fa-dice-d20", title: "Leontius", desc: "Player character" },
    { file: "Character Lore/Player Characters/Amdir Aeristel (Aaron).md", icon: "fa-dice-d20", title: "Amdir Aeristel", desc: "Player character" },
    { file: "Character Lore/Player Characters/Blorf of Clan Beren(Kirk).md", icon: "fa-dice-d20", title: "Blorf of Clan Beren", desc: "Player character" },
    { file: "Character Lore/Player Characters/Morjor the Enlightened (Jack).md", icon: "fa-dice-d20", title: "Morjor the Enlightened", desc: "Player character" },
    { file: "Character Lore/Player Characters/Varin (Aiden).md", icon: "fa-dice-d20", title: "Varin", desc: "Player character" },
    // Kingdoms & Locations
    { file: "Kingdoms/Braewood/Braewood.md", icon: "fa-chess-rook", title: "Braewood Kingdom", desc: "A mighty realm" },
    { file: "Kingdoms/Islefield/Islefield.md", icon: "fa-chess-rook", title: "Islefield Kingdom", desc: "Southern elven kingdom" },
    { file: "Kingdoms/Kluimont/Kluimont.md", icon: "fa-chess-rook", title: "Kluimont Kingdom", desc: "Northwestern islands" },
    { file: "Kingdoms/Lavalto/Lavalto.md", icon: "fa-chess-rook", title: "Lavalto", desc: "Independent volcanic island" },
    { file: "Kingdoms/Braewood/Capital/Braewood City.md", icon: "fa-city", title: "Braewood City", desc: "Capital of Braewood" },
    { file: "Kingdoms/Braewood/Large Cities/Eaveton.md", icon: "fa-city", title: "Eaveton", desc: "A major city" },
    { file: "Kingdoms/Braewood/Large Cities/Phine.md", icon: "fa-city", title: "Phine", desc: "Coastal city" },
    { file: "Kingdoms/Braewood/POI/The Grand Span.md", icon: "fa-archway", title: "The Grand Span", desc: "Legendary bridge" },
    { file: "Kingdoms/Braewood/POI/Meriver Mountains.md", icon: "fa-mountain", title: "Meriver Mountains", desc: "Towering peaks" },
    { file: "Kingdoms/Braewood/Medium City/Sheyton/The Mogged Pigeon.md", icon: "fa-beer", title: "The Mogged Pigeon", desc: "Famous tavern" },
    // Lore & History
    { file: "General Lore of Dayner/Demographics/Population.md", icon: "fa-users", title: "Population", desc: "Peoples of Dayner" },
    { file: "General Lore of Dayner/History/Ancient History.md", icon: "fa-book", title: "Ancient History", desc: "Tales of old" },
    { file: "General Lore of Dayner/History/Historic Battles.md", icon: "fa-crossed-swords", title: "Historic Battles", desc: "Wars of the past" },
    { file: "General Lore of Dayner/History/Recent History.md", icon: "fa-clock", title: "Recent History", desc: "Modern events" },
    { file: "General Lore of Dayner/Religion/Gods of Dayner.md", icon: "fa-sun", title: "Gods of Dayner", desc: "Divine pantheon" },
    { file: "General Lore of Dayner/Organizations/The Wayfarers Accord.md", icon: "fa-handshake", title: "The Wayfarers Accord", desc: "Adventurer's guild" },
    { file: "General Lore of Dayner/Organizations/The Arcane Synod.md", icon: "fa-magic", title: "The Arcane Synod", desc: "Mage organization" },
    { file: "General Lore of Dayner/Organizations/The Red Scarves.md", icon: "fa-mask", title: "The Red Scarves", desc: "Mysterious group" },
    { file: "General Lore of Dayner/Politics/Power & Disputes.md", icon: "fa-balance-scale", title: "Power & Disputes", desc: "Political intrigue" },
    { file: "General Lore of Dayner/Geography & Climate/Overview.md", icon: "fa-globe", title: "Geography Overview", desc: "Land and climate" }
  ];

  function getRandomFeaturedLore(count = 4) {
    const shuffled = [...FEATURED_LORE_POOL].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  function showHome() {
    activeRequest++;
    hideLoading();
    recordView('');
    hideSearchResults();
    document.querySelectorAll('.nav-item.active').forEach(i => i.classList.remove('active'));

    // Get 4 random featured lore items
    const randomLore = getRandomFeaturedLore(4);

    // Build the feature cards HTML
    const featureCardsHtml = randomLore.map(item => `
      <div class="feature-card" data-action="load-file" data-file="${item.file}">
        <div class="icon"><i class="fas ${item.icon}"></i></div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </div>
    `).join('');

    contentArea.innerHTML = `
      <section class="atlas-cover">
        <img src="map.jpg" alt="" class="atlas-map">
        <div>
          <span class="chapter-label">Etheryia &nbsp; / &nbsp; Campaign archive</span>
          <h1>Dayner</h1>
          <a href="map.html"><i class="fas fa-map"></i> Explore the map</a>
        </div>
      </section>
      <nav class="chronicles" aria-label="Campaigns">
        ${['Thirty sessions from Sheyton to the Eye Chamber.', 'Fantastic 4 and the rival crews of Sord.', 'From the Copper Hearth to Avaranth’s lair.'].map((summary, index) => {
          const hub = sidebar.querySelector(`[data-chronicle="${index + 1}"]`);
          return `<a class="chronicle" href="?file=${encodeURIComponent(hub.dataset.file)}">
            <span class="chapter-label">Campaign ${['I', 'II', 'III'][index]}</span>
            <strong>${hub.textContent.trim()}</strong><span>${summary}</span>
          </a>`;
        }).join('')}
      </nav>
      <nav class="atlas-links" aria-label="Browse Dayner">
        <a href="?file=General%20Lore%20of%20Dayner%2FReligion%2FGods%20of%20Dayner.md"><i class="fas fa-sun"></i> Gods and faiths</a>
        <a href="?calendar" data-calendar><i class="fas fa-calendar-alt"></i> Campaign calendar</a>
        <a href="?file=Character%20Lore%2FBeasts%20%26%20Creatures%2FThe%20Spehlina.md">The final Spehlina</a>
        <a href="?file=General%20Lore%20of%20Dayner%2FReligion%2FGods%20of%20Dayner%2FGaia.md">Gaia and the Three</a>
      </nav>
      <div class="content-card">
        <h2><i class="fas fa-compass"></i> Discover lore</h2>
        <div class="info-grid">
          ${featureCardsHtml}
        </div>

        <div style="text-align: center; margin-top: 1.5rem;">
          <a class="btn btn-primary" href="hq.html">
            <i class="fas fa-coins" aria-hidden="true"></i> Gilded Hand HQ
          </a>
          <button class="btn btn-secondary" onclick="showHome()">
            <i class="fas fa-sync-alt"></i> Show Different Lore
          </button>
          <button class="btn btn-primary" onclick="showCalendarView()">
            <i class="fas fa-calendar-alt"></i> Campaign Calendar
          </button>
        </div>
      </div>
    `;

    setupContentLinks();
    bindFeatureCards();
    
    updateBreadcrumb(null);
  }
  
  function bindFeatureCards() {
    document.querySelectorAll('.feature-card[data-action]').forEach(card => {
      card.addEventListener('click', function() {
        const action = this.dataset.action;
        
        // Add click animation
        this.classList.add('clicked');
        setTimeout(() => this.classList.remove('clicked'), 300);
        
        if (action === 'calendar') {
          showCalendarView();
        } else if (action === 'expand-menu') {
          const menuName = this.dataset.menu;
          scrollToSidebarMenu(menuName);
        } else if (action === 'load-file') {
          const file = this.dataset.file;
          loadContent(file);
        }
      });
    });
  }
  
  function scrollToSidebarMenu(menuName) {
    // Find the matching sidebar menu and scroll to it with highlight
    const sidebar = document.getElementById('sidebar');
    const menuItems = sidebar.querySelectorAll('.nav-item.has-submenu');
    
    menuItems.forEach(item => {
      const textEl = item.querySelector('.menu-text');
      if (!textEl) return;
      
      const text = textEl.textContent.trim();
      if (text === menuName) {
        // Find the next sibling submenu and expand it
        let submenu = item.nextElementSibling;
        while (submenu && !submenu.classList.contains('submenu')) {
          submenu = submenu.nextElementSibling;
        }
        
        if (submenu && !item.classList.contains('open')) {
          item.classList.add('open');
          submenu.classList.add('open');
        }
        
        // Scroll sidebar to show this menu
        setTimeout(() => {
          item.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
        
        // Add highlight animation
        item.classList.add('highlight-pulse');
        setTimeout(() => item.classList.remove('highlight-pulse'), 1500);
      }
    });
  }

  function updateBreadcrumb(filePath) {
    let html = `
      <div class="breadcrumb-item">
        <a href="#" onclick="showHome(); return false;">
          <i class="fas fa-home"></i> Home
        </a>
      </div>
    `;

    if (filePath) {
      const parts = filePath.replace(/\.md$/, '').split(/[\/\\]/);
      parts.forEach((part, index) => {
        const isLast = index === parts.length - 1;
        const displayName = part.replace(/_/g, ' ');
        
        if (isLast) {
          html += `<div class="breadcrumb-item active">${escapeHtml(displayName)}</div>`;
        } else {
          html += `<div class="breadcrumb-item"><span>${escapeHtml(displayName)}</span></div>`;
        }
      });
    }

    breadcrumb.innerHTML = html;
  }

  // ========================================
  // BOOKMARKS
  // ========================================
  function getBookmarks() {
    try {
      return JSON.parse(localStorage.getItem('bookmarks') || '[]');
    } catch {
      return [];
    }
  }

  function saveBookmarks(bookmarks) {
    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
  }

  function isPageBookmarked(filePath) {
    return getBookmarks().some(b => b.path === filePath);
  }

  function toggleBookmark(filePath, title) {
    const bookmarks = getBookmarks();
    const index = bookmarks.findIndex(b => b.path === filePath);
    
    if (index >= 0) {
      // Remove bookmark
      bookmarks.splice(index, 1);
    } else {
      // Add bookmark
      bookmarks.unshift({ path: filePath, title: title, addedAt: Date.now() });
    }
    
    saveBookmarks(bookmarks);
    updateBookmarkButton(filePath);
    renderBookmarksList();
  }

  function updateBookmarkButton(filePath) {
    const btn = document.getElementById('bookmark-btn');
    if (!btn) return;
    
    const isBookmarked = isPageBookmarked(filePath);
    btn.classList.toggle('bookmarked', isBookmarked);
    btn.querySelector('i').className = isBookmarked ? 'fas fa-star' : 'far fa-star';
    btn.title = isBookmarked ? 'Remove bookmark' : 'Add bookmark';
  }

  function renderBookmarksList() {
    const list = document.getElementById('bookmarks-list');
    if (!list) return;
    
    const bookmarks = getBookmarks();
    
    if (bookmarks.length === 0) {
      list.innerHTML = `
        <div class="nav-item bookmark-empty" style="color: var(--text-muted); font-style: italic;">
          <span class="menu-text">No bookmarks yet</span>
        </div>
      `;
    } else {
      list.innerHTML = bookmarks.map(b => `
        <div class="nav-item bookmark-item" data-file="${escapeHtml(b.path)}">
          <i class="fas fa-star nav-icon" style="color: var(--color-gold); font-size: 0.7rem;"></i>
          <span class="menu-text">${escapeHtml(b.title)}</span>
          <button class="bookmark-remove" data-path="${escapeHtml(b.path)}" title="Remove bookmark">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `).join('');
      
      // Bind click handlers
      list.querySelectorAll('.bookmark-item').forEach(item => {
        item.addEventListener('click', (e) => {
          if (!e.target.closest('.bookmark-remove')) {
            loadContent(item.dataset.file);
          }
        });
      });
      
      list.querySelectorAll('.bookmark-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const path = btn.dataset.path;
          const bookmarks = getBookmarks();
          const bookmark = bookmarks.find(b => b.path === path);
          if (bookmark) {
            toggleBookmark(path, bookmark.title);
          }
        });
      });
    }
  }

  // ========================================
  // RECENTLY VISITED
  // ========================================
  const MAX_RECENT = 8;

  function getRecentlyVisited() {
    try {
      return JSON.parse(localStorage.getItem('recentlyVisited') || '[]');
    } catch {
      return [];
    }
  }

  function addToRecentlyVisited(filePath, title) {
    let recent = getRecentlyVisited();
    
    // Remove if already exists
    recent = recent.filter(r => r.path !== filePath);
    
    // Add to front
    recent.unshift({ path: filePath, title: title, visitedAt: Date.now() });
    
    // Limit size
    recent = recent.slice(0, MAX_RECENT);
    
    localStorage.setItem('recentlyVisited', JSON.stringify(recent));
  }

  function initRecentlyVisited() {
    const dropdown = document.getElementById('search-dropdown');
    const list = document.getElementById('recently-visited-list');
    
    if (!searchInput || !dropdown || !list) return;
    
    // Show dropdown on focus (when empty)
    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim() === '') {
        renderRecentlyVisited();
        dropdown.classList.add('visible');
      }
    });
    
    // Hide dropdown on blur (with delay for click)
    searchInput.addEventListener('blur', () => {
      setTimeout(() => {
        dropdown.classList.remove('visible');
      }, 200);
    });
    
    // Hide when typing
    searchInput.addEventListener('input', () => {
      if (searchInput.value.trim() !== '') {
        dropdown.classList.remove('visible');
      } else {
        renderRecentlyVisited();
        dropdown.classList.add('visible');
      }
    });
  }

  function renderRecentlyVisited() {
    const list = document.getElementById('recently-visited-list');
    if (!list) return;
    
    const recent = getRecentlyVisited();
    
    if (recent.length === 0) {
      list.innerHTML = '<div class="search-dropdown-item empty">No recent pages</div>';
    } else {
      list.innerHTML = recent.map(r => `
        <div class="search-dropdown-item" data-path="${escapeHtml(r.path)}">
          <i class="fas fa-clock"></i>
          <span>${escapeHtml(r.title)}</span>
        </div>
      `).join('');
      
      list.querySelectorAll('.search-dropdown-item').forEach(item => {
        item.addEventListener('mousedown', (e) => {
          e.preventDefault();
          loadContent(item.dataset.path);
          document.getElementById('search-dropdown').classList.remove('visible');
          searchInput.value = '';
          searchInput.blur();
        });
      });
    }
  }

  // ========================================
  // RANDOM LORE
  // ========================================
  function initRandomLore() {
    const btn = document.getElementById('random-lore-btn');
    if (!btn) return;
    
    btn.addEventListener('click', () => {
      const loreFiles = searchIndex.filter(item => item.type === 'file' && item.path);
      if (loreFiles.length === 0) {
        console.warn('No lore files indexed yet');
        return;
      }
      
      const randomIndex = Math.floor(Math.random() * loreFiles.length);
      const randomFile = loreFiles[randomIndex];
      loadContent(randomFile.path);
    });
  }

  function showLoading() {
    if (loading) loading.classList.add('visible');
    if (contentArea) contentArea.style.opacity = '0.5';
  }

  function hideLoading() {
    if (loading) loading.classList.remove('visible');
    if (contentArea) contentArea.style.opacity = '1';
  }

  function showError(title, message) {
    contentArea.innerHTML = `
      <div class="content-card">
        <div class="empty-state">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(message)}</p>
          <button class="btn btn-primary" onclick="showHome()">
            <i class="fas fa-home"></i> Return Home
          </button>
        </div>
      </div>
    `;
  }

  // ========================================
  // SEARCH (Full-text)
  // ========================================
  let searchIndex = [];
  let indexReady;

  function initSearch() {
    if (!searchInput) return;

    indexReady = buildFullTextSearchIndex();

    // Search on input
    searchInput.addEventListener('input', debounce(function() {
      performSearch(this.value.trim());
    }, 300));

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
      if (e.key === 'Escape') {
        hideSearchResults();
        searchInput.blur();
      }
    });
  }

  function buildBasicSearchIndex() {
    for (const element of sidebar.querySelectorAll('.nav-item[data-file]')) {
      const path = element.dataset.file;
      const title = element.querySelector('.menu-text').textContent.trim();
      pages.set(path, { path, title, element, aliases: element.dataset.names || '', type: 'file', content: '' });
    }
    for (const entry of calendarEntries) {
      const title = calendarLabel(entry) + ' · ' + entry.title;
      pages.set(entry.path, { path: entry.path, title, type: 'file', content: '' });
    }
    searchIndex.push(...pages.values());
    buildLinkableTerms();
  }

  async function buildFullTextSearchIndex() {
    const queue = pages.values();
    async function worker() {
      for (const page of queue) {
        try {
          const text = await fetchNote(page.path);
          if (page.path.startsWith('Character Lore/Modern Characters/')) page.profile = text;
          page.content = stripMarkdown(wikiLinks(text)).toLowerCase();
        } catch (error) {
          console.warn('Search could not index', page.path, error);
        }
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    if (searchInput.value.trim().length >= 2 && document.activeElement === searchInput) {
      performSearch(searchInput.value.trim());
    }

    // Also index map settlements for "search navigates to map" feature
    if (window.MapModule && typeof MapModule.getAllSettlements === 'function') {
      const settlements = MapModule.getAllSettlements();
      settlements.forEach(s => {
        searchIndex.push({
          title: s.name,
          path: s.file || '',
          content: `${s.name} ${s.type} ${s.kingdom} ${s.description || ''}`.toLowerCase(),
          type: 'settlement',
          settlement: s
        });
      });
    }
    
    console.log('Full-text search index built with', searchIndex.length, 'items');
  }

  function stripMarkdown(text) {
    return text
      .replace(/<\/?(?:details|summary)\b[^>]*>/g, '')
      .replace(/#+\s*/g, '') // Headers
      .replace(/\*\*|__/g, '') // Bold
      .replace(/\*|_/g, '') // Italic
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
      .replace(/`[^`]+`/g, '') // Inline code
      .replace(/```[\s\S]*?```/g, '') // Code blocks
      .replace(/>\s*/g, '') // Blockquotes
      .replace(/[-*+]\s+/g, '') // List items
      .replace(/\d+\.\s+/g, ''); // Numbered lists
  }

  function performSearch(query) {
    if (query.length < 2) {
      hideSearchResults();
      return;
    }

    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/).filter(w => w.length > 1);
    
    const results = searchIndex
      .map(item => {
        let score = 0;
        const titleLower = item.title.toLowerCase();
        const pathLower = item.path.toLowerCase();
        if (item.aliases) {
          const names = item.aliases.toLowerCase().split('|');
          if (names.includes(queryLower)) score += 70;
          else if (names.some(name => name.split(' ').includes(queryLower))) score += 40;
        }
        
        // Title exact match (highest priority)
        if (titleLower === queryLower) score += 100;
        // Title contains query
        else if (titleLower.includes(queryLower)) score += 50;
        // Title contains query words
        else {
          queryWords.forEach(word => {
            if (titleLower.includes(word)) score += 20;
          });
        }
        
        // Path match
        if (pathLower.includes(queryLower)) score += 10;
        
        // Content match (full-text search)
        if (item.content) {
          if (item.content.includes(queryLower)) {
            score += 30;
          } else {
            queryWords.forEach(word => {
              if (item.content.includes(word)) score += 5;
            });
          }
        }
        
        return { ...item, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    displaySearchResults(results, query);
  }

  function displaySearchResults(results, query) {
    const resultsList = document.getElementById('results-list');
    if (!resultsList || !searchResults) return;

    if (results.length === 0) {
      resultsList.innerHTML = `<div class="result-item"><p class="text-muted">No results found for "${escapeHtml(query)}"</p></div>`;
    } else {
      resultsList.innerHTML = results.map(r => {
        const typeIcon = r.type === 'settlement' 
          ? '<i class="fas fa-map-marker-alt" style="color: var(--color-gold);"></i>' 
          : '<i class="fas fa-file-alt"></i>';
        const typeLabel = r.type === 'settlement' ? 'Map Location' : r.path;
        const snippet = r.content ? getSearchSnippet(r.content, query) : '';
        
        return `
          <div class="result-item" data-path="${escapeHtml(r.path)}" data-type="${r.type}" ${r.type === 'settlement' ? `data-settlement="${escapeHtml(r.title)}"` : ''}>
            <div class="result-header">
              ${typeIcon}
              <h3>${highlightQuery(r.title, query)}</h3>
            </div>
            <div class="result-path">${typeLabel}</div>
            ${snippet ? `<div class="result-snippet">${snippet}</div>` : ''}
          </div>
        `;
      }).join('');

      // Bind clicks
      resultsList.querySelectorAll('.result-item').forEach(item => {
        item.addEventListener('click', () => {
          const type = item.dataset.type;
          const path = item.dataset.path;
          const settlementName = item.dataset.settlement;
          
          if (type === 'settlement' && settlementName) {
            // Navigate to map and focus on settlement
            navigateToMapSettlement(settlementName);
          } else if (path) {
            loadContent(path).then(() => {
              const matches = [...contentArea.querySelectorAll('details.market')]
                .filter(row => row.textContent.toLowerCase().includes(query.toLowerCase()));
              for (const row of matches) row.open = true;
              if (matches.length === 1) matches[0].scrollIntoView({ block: 'start' });
            });
          }
          
          hideSearchResults();
          searchInput.value = '';
        });
      });
    }

    searchResults.classList.add('visible');
  }

  function getSearchSnippet(content, query) {
    const queryLower = query.toLowerCase();
    const index = content.indexOf(queryLower);
    if (index === -1) return '';
    
    const start = Math.max(0, index - 40);
    const end = Math.min(content.length, index + query.length + 60);
    let snippet = content.substring(start, end);
    
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return highlightQuery(snippet, query);
  }

  function highlightQuery(text, query) {
    const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
    return text.split(regex).map((part, i) => i % 2 ? '<mark>' + escapeHtml(part) + '</mark>' : escapeHtml(part)).join('');
  }

  function navigateToMapSettlement(settlementName) {
    // Navigate to map page
    window.location.href = 'map.html?settlement=' + encodeURIComponent(settlementName);
  }

  function hideSearchResults() {
    if (searchResults) searchResults.classList.remove('visible');
  }

  // ========================================
  // CALENDAR
  // ========================================
  let calendarState = { year: 1225, month: 2, day: 14 };

  function calendarLabel(entry) {
    const [, month, day] = entry.start.split('-').map(Number);
    const [, lastMonth, lastDay] = entry.end.split('-').map(Number);
    const range = entry.end === entry.start ? '' :
      '–' + (lastMonth === month ? '' : MONTHS[lastMonth - 1] + ' ') + lastDay;
    return MONTHS[month - 1] + ' ' + day + range + ', 1225';
  }

  function renderCalendar() {
    const { year, month, day } = calendarState;
    const container = document.getElementById('main-calendar');
    const prefix = year + '-' + String(month + 1).padStart(2, '0');
    const entries = calendarEntries.filter(e => e.start.slice(0, 7) <= prefix && e.end.slice(0, 7) >= prefix);
    // The party log fixes Tuesday, March 7, 1225 as a weekday anchor.
    const first = Date.UTC(year, month, 1);
    const offset = (first - Date.UTC(1225, 2, 7)) / 86400000;
    const weekday = ((offset + 2) % 7 + 7) % 7;
    const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    let cells = DAYS.map(d => `<div class="cal-dow">${d}</div>`).join('');
    cells += '<div></div>'.repeat(weekday);
    for (let n = 1; n <= days; n++) {
      const key = prefix + '-' + String(n).padStart(2, '0');
      const entry = entries.find(e => e.start === key && e.end === key) ||
        entries.find(e => e.start <= key && key <= e.end);
      if (!entry) {
        cells += `<div class="cal-day">${n}</div>`;
        continue;
      }
      const label = calendarLabel(entry) + ' · ' + entry.title;
      cells += `<button type="button" class="cal-day clickable has-event${day === n ? ' selected' : ''}${entry.scheduled ? ' scheduled' : ''}"
        data-date="${key}" data-note="${entry.path}" aria-label="${label}" title="${label}">${n}</button>`;
    }
    container.innerHTML = `
      <div>
        <div class="calendar-nav">
          <button type="button" class="calendar-nav-btn" data-step="-1" aria-label="Previous month">‹</button>
          <span class="calendar-month-year" aria-live="polite">${MONTHS[month]} ${year}</span>
          <button type="button" class="calendar-nav-btn" data-step="1" aria-label="Next month">›</button>
        </div>
        <div class="calendar">${cells}</div>
        <p class="calendar-hint">Shared ranges open the same account. Dashed dates are scheduled.</p>
      </div>
      <div class="event-list">
        ${entries.map(e => `<button type="button" data-note="${e.path}">
          <span>${calendarLabel(e)}${e.scheduled ? ' · Scheduled' : ''}</span>${e.title}
        </button>`).join('') || '<p>No entries this month.</p>'}
      </div>`;
    for (const button of container.querySelectorAll('[data-step]')) {
      button.onclick = () => {
        const next = new Date(Date.UTC(year, month + Number(button.dataset.step), 1));
        calendarState = {year: next.getUTCFullYear(), month: next.getUTCMonth(), day: null};
        renderCalendar();
        container.querySelector(`[data-step="${button.dataset.step}"]`).focus();
      };
    }
    for (const button of container.querySelectorAll('[data-note]')) {
      button.onclick = () => {
        calendarState.day = button.dataset.date ? Number(button.dataset.date.slice(-2)) : null;
        loadContent(button.dataset.note);
      };
    }
  }

  window.showCalendarView = function() {
    activeRequest++;
    hideLoading();
    hideSearchResults();
    recordView('?calendar');
    document.querySelectorAll('.nav-item.active').forEach(i => i.classList.remove('active'));
    document.getElementById('calendar-nav').classList.add('active');
    contentArea.innerHTML = `
      <div class="calendar-card">
        <span class="chapter-label">Campaign I · The Trinity of Balthazar</span>
        <h2>Campaign Calendar</h2>
        <div id="main-calendar"></div>
        <nav class="reading-links">
          <a href="?file=Sessions%2FThe%20Ossian%20Vault.md">Time inside the Ossian Vault →</a>
        </nav>
      </div>`;
    renderCalendar();
    setupContentLinks();
    updateBreadcrumb('Calendar');
  };

  // ========================================
  // GLOBAL EXPORTS
  // ========================================
  window.showHome = showHome;
  // Reuse public notes already fetched for search so the quiz follows the same index.
  window.getQuizSources = async () => {
    await indexReady;
    return Array.from(pages.values(), ({ path, profile, element }) => ({ path, profile, place: element?.dataset.map }));
  };
  // Journal templates share the archive dates. Existing player entries are never rewritten.
  window.getJournalHeadings = () => calendarEntries.filter(entry => !entry.scheduled)
    .map(entry => '## ' + calendarLabel(entry) + ' · ' + entry.title + '\n\n*What happened during this part of the journey?*\n')
    .join('\n---\n\n');
  window.loadContent = loadContent;

  // ========================================
  // BACKGROUND MUSIC PLAYER
  // ========================================
  function initBackgroundMusic() {
    const audio = document.getElementById('bg-music');
    const toggleBtn = document.getElementById('music-toggle');
    const nextBtn = document.getElementById('music-next');
    const volumeSlider = document.getElementById('music-volume');
    const trackName = document.getElementById('music-track-name');
    const musicToggleBtn = document.getElementById('music-toggle-btn');
    const musicDropdown = document.getElementById('music-dropdown');
    const volumeValue = document.getElementById('volume-value');

    if (!audio || !toggleBtn) {
      console.log('Music player elements not found');
      return;
    }

    // Toggle dropdown
    if (musicToggleBtn && musicDropdown) {
      musicToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Close sidebar when opening music dropdown
        if (sidebarOpen) {
          closeSidebar();
        }
        
        musicDropdown.classList.toggle('active');
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!musicDropdown.contains(e.target) && e.target !== musicToggleBtn) {
          musicDropdown.classList.remove('active');
        }
      });
    }

    // Track list - update these paths to match your files
    const tracks = [
      'static/audio/Lorien Testard - Clair Obscur- Expedition 33 (Original Soundtrack) - 129 Lettre à Maelle.mp3',
      'static/audio/Lorien Testard - Clair Obscur- Expedition 33 (Original Soundtrack) - 140 Lumière\'s Opera - Nuit sur Lumière.mp3',
      'static/audio/Lorien Testard - Clair Obscur- Expedition 33 (Original Soundtrack) - 92 World Map - Gustave\'s Legacy.mp3',
      'static/audio/Lorien Testard and Alice Duport-Percier - Clair Obscur- Expedition 33 (Original Soundtrack) - 47 Sciel.mp3',
      'static/audio/Lorien Testard and Alice Duport-Percier - Clair Obscur- Expedition 33 (Original Soundtrack) - 68 Lost Voice.mp3'
    ];

    let currentTrack = parseInt(localStorage.getItem('musicTrack')) || 0;
    let isPlaying = false;

    // Load saved preferences
    const savedVolume = localStorage.getItem('musicVolume');
    
    if (savedVolume !== null) {
      audio.volume = parseFloat(savedVolume);
      volumeSlider.value = parseFloat(savedVolume) * 100;
      if (volumeValue) volumeValue.textContent = Math.round(parseFloat(savedVolume) * 100) + '%';
    } else {
      audio.volume = 0.3;
    }

    // Extract short track name for display
    function getShortName(path) {
      const filename = path.split('/').pop();
      // Extract the descriptive part after the number
      const match = filename.match(/- \d+ (.+)\.mp3$/i);
      if (match) return match[1];
      return filename.replace('.mp3', '').substring(0, 25) + '...';
    }

    function loadTrack(index) {
      currentTrack = index % tracks.length;
      audio.src = tracks[currentTrack];
      trackName.textContent = getShortName(tracks[currentTrack]);
      localStorage.setItem('musicTrack', currentTrack);
    }

    function play() {
      audio.play().then(() => {
        isPlaying = true;
        toggleBtn.querySelector('i').classList.replace('fa-play', 'fa-pause');
        toggleBtn.classList.add('playing');
      }).catch(err => {
        console.log('Playback failed:', err);
        trackName.textContent = 'Click to play';
      });
    }

    function pause() {
      audio.pause();
      isPlaying = false;
      toggleBtn.querySelector('i').classList.replace('fa-pause', 'fa-play');
      toggleBtn.classList.remove('playing');
    }

    function nextTrack() {
      loadTrack(currentTrack + 1);
      if (isPlaying) play();
    }

    // Event listeners
    toggleBtn.addEventListener('click', () => {
      if (!audio.src || audio.src === '') {
        loadTrack(currentTrack);
      }
      if (isPlaying) {
        pause();
      } else {
        play();
      }
    });

    nextBtn.addEventListener('click', nextTrack);

    volumeSlider.addEventListener('input', (e) => {
      const volume = e.target.value / 100;
      audio.volume = volume;
      localStorage.setItem('musicVolume', volume);
      if (volumeValue) volumeValue.textContent = Math.round(volume * 100) + '%';
    });

    // Auto-play next track when current ends
    audio.addEventListener('ended', () => {
      nextTrack();
      play();
    });

    // Load initial track (but don't auto-play due to browser restrictions)
    loadTrack(currentTrack);

    console.log('🎵 Background music player initialized');
  }

  // ========================================
  // INTRO VIDEO
  // ========================================
  function initIntroVideo() {
    const overlay = document.getElementById('intro-overlay');
    const video = document.getElementById('intro-video');
    const skipBtn = document.getElementById('skip-intro');
    
    if (!overlay || !video) {
      console.log('No intro video elements found');
      return;
    }

    // Check if user has seen intro recently (session-based)
    const hasSeenIntro = sessionStorage.getItem('hasSeenIntro');
    if (hasSeenIntro) {
      overlay.classList.add('hidden');
      return;
    }

    function dismissIntro() {
      overlay.classList.add('fade-out');
      sessionStorage.setItem('hasSeenIntro', 'true');
      setTimeout(() => {
        overlay.classList.add('hidden');
      }, 800);
    }

    // When video ends, fade out
    video.addEventListener('ended', dismissIntro);

    // Skip button
    if (skipBtn) {
      skipBtn.addEventListener('click', dismissIntro);
    }

    // Also allow clicking anywhere to skip
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target === video) {
        dismissIntro();
      }
    });

    // Fallback: if video fails to load or errors out
    video.addEventListener('error', () => {
      console.log('Intro video failed to load, dismissing overlay');
      overlay.classList.add('hidden');
    });

    // Fallback: if video can't autoplay (browser policy), dismiss after timeout
    video.play().catch(() => {
      console.log('Video autoplay blocked, dismissing overlay after timeout');
      setTimeout(dismissIntro, 2000);
    });

    // Ultimate fallback: dismiss after 15 seconds regardless
    setTimeout(() => {
      if (!overlay.classList.contains('hidden') && !overlay.classList.contains('fade-out')) {
        console.log('Intro video timeout, dismissing overlay');
        dismissIntro();
      }
    }, 15000);

    console.log('🎬 Intro video initialized');
  }

  // ========================================
  // INITIALIZATION
  // ========================================
  function init() {
    console.log('🐉 Initializing Dayner Lore Website...');
    
    initIntroVideo();
    initBackgroundMusic();
    initElements();
    initTheme();
    initNavigation();
    buildBasicSearchIndex();
    initSearch();
    initRecentlyVisited();
    initRandomLore();
    renderBookmarksList();
    
    function openLocation() {
      const params = new URLSearchParams(location.search);
      if (params.has('file')) loadContent(params.get('file'));
      else if (params.has('calendar')) showCalendarView();
      else showHome();
    }
    window.addEventListener('popstate', openLocation);
    openLocation();

    console.log('✨ Dayner Lore Website ready!');
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
