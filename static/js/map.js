/**
 * Interactive Map Module
 * Dayner D&D Website
 */
console.log('MAP.JS LOADED – VERSION WITH TRAVEL CALCULATOR');


const MapModule = (function() {
  'use strict';

  // ========================================
  // SCALE & CONSTANTS
  // ========================================
  const KM_PER_PERCENT = 8.92; // 1% of map = 8.92km (doubled for accurate travel times)

  // ========================================
  // SETTLEMENT DATA
  // ========================================
  const KINGDOMS = {
    braewood: {
      name: 'Braewood',
      color: '#e94560',
      description: 'Militaristic human-majority monarchy with the largest army',
      // Bounding box for focus view (x1, y1, x2, y2 as percentages)
      bounds: { x1: 43, y1: 0, x2: 95, y2: 90 },
      center: { x: 75, y: 45 }
    },
    islefield: {
      name: 'Islefield',
      color: '#4caf50',
      description: 'Elven-led wealthy kingdom focused on trade and diplomacy',
      bounds: { x1: 0, y1: 40, x2: 50, y2: 100 },
      center: { x: 22, y: 75 }
    },
    kluimont: {
      name: 'Kluimont',
      color: '#9c27b0',
      description: 'Secretive arcane island kingdom',
      bounds: { x1: 0, y1: 0, x2: 60, y2: 45 },
      center: { x: 25, y: 22 }
    },
    lavalto: {
      name: 'Lavalto',
      color: '#ff5722',
      description: 'Independent volcanic isle, rumored to be vampire-ruled',
      bounds: { x1: 48, y1: 45, x2: 62, y2: 68 },
      center: { x: 55, y: 55 }
    }
  };

  // Settlement data with coordinates (percentages of map image)
  // Coordinates updated from marker-tool measurements
  const SETTLEMENTS = {
    braewood: {
      capitals: [
        {
          id: 'braewood-city',
          name: 'Braewood City',
          type: 'capital',
          population: 220000,
          leader: 'King Tarvin Braeden IV',
          leaderTitle: 'King of Braewood',
          wealth: 3.5,
          military: 5,
          happiness: 3.5,
          description: 'The grand capital of Braewood, seat of King Tarvin Braeden IV. A massive walled city that serves as the military, political, and economic heart of the kingdom.',
          file: 'Kingdoms/Braewood/Capital/Braewood City.md',
          x: 80.2, y: 42.9
        }
      ],
      largeCities: [
        {
          id: 'eaveton',
          name: 'Eaveton',
          type: 'large-city',
          population: 95000,
          leader: 'Lord-Regent Hallovar Greythorne',
          leaderTitle: 'Lord-Regent',
          wealth: 4,
          military: 4.5,
          happiness: 4,
          description: 'A major administrative hub in southern Braewood, known for its merchant courts and strategic position.',
          file: 'Kingdoms/Braewood/Large Cities/Eaveton.md',
          x: 76.9, y: 66.3
        },
        {
          id: 'mortling-stronghold',
          name: 'Mortling Stronghold',
          type: 'large-city',
          population: 80000,
          leader: 'Lord-Marshal Caelric Ironward',
          leaderTitle: 'Lord-Marshal',
          wealth: 3,
          military: 5,
          happiness: 3.5,
          description: 'The military heart of Braewood, home to the War College and the kingdom\'s largest standing garrison.',
          file: 'Kingdoms/Braewood/Large Cities/Mortling Stronghold.md',
          x: 68.3, y: 40.5
        },
        {
          id: 'phine',
          name: 'Phine',
          type: 'large-city',
          population: 90000,
          leader: 'Lord-Governor Callum Westmarch',
          leaderTitle: 'Lord-Governor',
          wealth: 4,
          military: 4.5,
          happiness: 4.5,
          description: 'A prosperous bridge city controlling vital crossings, known for trade and diplomacy with Kluimont.',
          file: 'Kingdoms/Braewood/Large Cities/Phine.md',
          x: 53.8, y: 16.4
        }
      ],
      mediumCities: [
        {
          id: 'barge',
          name: 'Barge',
          type: 'medium-city',
          population: 14000,
          leader: 'Magistrate Vorn Hallas',
          leaderTitle: 'Magistrate',
          wealth: 4,
          military: 4,
          happiness: 3,
          description: 'Northern checkpoint city guarding the Iron Gate. A hard frontier town with strong dwarven influence.',
          file: 'Kingdoms/Braewood/Medium City/Barge.md',
          x: 71.5, y: 24.6
        },
        {
          id: 'sheyton',
          name: 'Sheyton',
          type: 'medium-city',
          population: 22000,
          leader: 'Lord-Mayor Vellan Harcrow',
          leaderTitle: 'Lord-Mayor',
          wealth: 4.5,
          military: 3.5,
          happiness: 3,
          description: 'Major trade crossroads between the capital and southern settlements. Home to the mysterious Red Scarves. About 14,000 people live within the walls. The larger count includes the surrounding hamlets and estates.',
          file: 'Kingdoms/Braewood/Medium City/Sheyton.md',
          x: 69.5, y: 53.3
        },
        {
          id: 'strane',
          name: 'Strane',
          type: 'medium-city',
          population: 11000,
          leader: 'Lord-Warden Cassian Velthorpe',
          leaderTitle: 'Lord-Warden',
          wealth: 3,
          military: 3,
          happiness: 3.5,
          description: 'Peninsula hub on Lake Strane with ancient Tharnic ruins. Home to the Arcanist\'s Lodge. About 11,000 live within the walls, rising to 14,000 with Vorton and the surrounding peninsula.',
          file: 'Kingdoms/Braewood/Medium City/Strane.md',
          x: 46.5, y: 4.2
        },
        {
          id: 'kadena',
          name: 'Kadena',
          type: 'medium-city',
          population: 28000,
          leader: 'Bridge-Warden Elara Thornguard',
          leaderTitle: 'Bridge-Warden',
          wealth: 5,
          military: 5,
          happiness: 3.5,
          description: 'The largest medium city, home to the Grand Span bridge. A joint Crown administration with Islefield. About 18,000 live within the walls. The full count includes the bridge towns and surrounding settlements.',
          file: 'Kingdoms/Braewood/Medium City/Kadena.md',
          x: 56.2, y: 74.3
        }
      ],
      towns: [
        {
          id: 'cleamond',
          name: 'Cleamond',
          type: 'town',
          population: 12000,
          leader: 'Warden-Mayor Lysa Thorne',
          leaderTitle: 'Warden-Mayor',
          wealth: 4,
          military: 3,
          happiness: 3.5,
          description: 'Trade crossroads on the Golden Route, known for its lantern tradition and River Vael ferries. About 9,000 live within the walls. The full count includes nearby farms and river hamlets.',
          file: 'Kingdoms/Braewood/Town/Cleamond.md',
          x: 72.6, y: 46.1
        },
        {
          id: 'borugham',
          name: 'Borugham',
          type: 'town',
          population: 3200,
          leader: 'Thane Aldric Borugh',
          leaderTitle: 'Thane',
          wealth: 2,
          military: 3,
          happiness: 3,
          description: 'Insular dwarven town with hereditary leadership. Known for xenophobia and old customs.',
          file: 'Kingdoms/Braewood/Town/Borugham.md',
          x: 75.9, y: 13.6
        },
        {
          id: 'ardismouth',
          name: 'Ardismouth',
          type: 'town',
          population: 4200,
          leader: 'Portreeve Garrett Dunholm',
          leaderTitle: 'Portreeve',
          wealth: 4,
          military: 3,
          happiness: 2,
          description: 'Inland trading town a few kilometres from the east coast. The Stone Pier serves its coastal trade.',
          file: 'Kingdoms/Braewood/Town/Ardismouth.md',
          x: 86.7, y: 32.5
        },
        {
          id: 'gitstin',
          name: 'Gitstin',
          type: 'town',
          population: 5200,
          leader: 'Reeve Arton Fellmark',
          leaderTitle: 'Reeve',
          wealth: 4,
          military: 3,
          happiness: 4.5,
          description: 'Connector town between Kadena and Eaveton. Known for its hospitality and the Seven Bells Inn. About 3,800 live in town. The wider count includes farmsteads and waypoints.',
          file: 'Kingdoms/Braewood/Town/Gitstin.md',
          x: 66.8, y: 69.6
        },
        {
          id: 'osegas',
          name: 'Osegas',
          type: 'town',
          population: 4000,
          leader: 'High Steward Merylla Davross',
          leaderTitle: 'High Steward',
          wealth: 3,
          military: 2,
          happiness: 5,
          description: 'Heart of the south, religious pilgrimage hub. Protected four nearby villages during the Plague Years. About 2,500 live in town. The wider count includes the hamlets and festival visitors.',
          file: 'Kingdoms/Braewood/Town/Osegas.md',
          x: 71.2, y: 75.5
        },
        {
          id: 'yotherdon',
          name: 'Yotherdon',
          type: 'town',
          population: 4800,
          leader: 'High Elder Korrin Steelhand',
          leaderTitle: 'High Elder',
          wealth: 3,
          military: 4,
          happiness: 4,
          description: 'Dwarven mining town with elected leadership. Rich iron and copper deposits.',
          file: 'Kingdoms/Braewood/Town/Yotherdon.md',
          x: 87.7, y: 15.3
        }
      ],
      villages: [
        {
          id: 'vorton',
          name: 'Vorton',
          type: 'village',
          population: 1200,
          leader: 'Harbormaster Edric Salthollow',
          leaderTitle: 'Harbormaster',
          wealth: 2,
          military: 1,
          happiness: 3,
          description: 'Westernmost village on the northern peninsula. Ancient Tharnic watchtower overlooks mysterious eastern lights.',
          file: 'Kingdoms/Braewood/Village/Vorton.md',
          x: 43.9, y: 3.5
        },
        {
          id: 'slada',
          name: 'Slada',
          type: 'village',
          population: 900,
          leader: 'Elder Grunhild Chainbreaker',
          leaderTitle: 'Elder',
          wealth: 2,
          military: 4,
          happiness: 5,
          description: 'Extreme dwarven republican village on the coastal heel. Seven generations of Chainbreaker leadership.',
          file: 'Kingdoms/Braewood/Village/Slada.md',
          x: 89.3, y: 6.3
        },
        {
          id: 'adaham',
          name: 'Adaham',
          type: 'village',
          population: 1100,
          leader: 'Harbor-Warden Colm Ravencroft',
          leaderTitle: 'Harbor-Warden',
          wealth: 2,
          military: 5,
          happiness: 3,
          description: 'Crown sailors at the Ghost Docks. Captain Kirk lives here. The party regrouped here after the Rimduff rescue.',
          file: 'Kingdoms/Braewood/Village/Adaham.md',
          x: 72.3, y: 36
        },
        {
          id: 'oyard',
          name: 'Oyard',
          type: 'village',
          population: 900,
          leader: 'Warden-Captain Halvard Grimstone',
          leaderTitle: 'Warden-Captain',
          wealth: 1,
          military: 4,
          happiness: 1,
          description: 'Isolated prison village holding Debourg survivors. The mad Prisoner 7 whispers of ancient horrors. About 400 prisoners are held here in addition to the 900 residents.',
          file: 'Kingdoms/Braewood/Village/Oyard.md',
          x: 91.4, y: 41
        },
        {
          id: 'ineross',
          name: 'Ineross',
          type: 'village',
          population: 1100,
          leader: 'Elder Mira Fell',
          leaderTitle: 'Elder (Compromised)',
          wealth: 2,
          military: 1,
          happiness: 0,
          description: 'Horror village with standing stones. Something ancient claims the villagers one by one. The official population is about 1,100. The actual count is unknown.',
          file: 'Kingdoms/Braewood/Village/Ineross.md',
          x: 75.7, y: 53
        },
        {
          id: 'eimgend',
          name: 'Eimgend',
          type: 'village',
          population: 950,
          leader: 'Watch-Keeper Jareth Dunwald',
          leaderTitle: 'Watch-Keeper',
          wealth: 2,
          military: 4,
          happiness: 3,
          description: 'Crown surveillance village watching Lavalto Lake. Signal fires report directly to the Queen.',
          file: 'Kingdoms/Braewood/Village/Eimgend.md',
          x: 66.4, y: 57.7
        },
        {
          id: 'ioxyhull',
          name: 'Ioxyhull',
          type: 'village',
          population: 820,
          leader: 'Knight-Commander Cedric Hallam',
          leaderTitle: 'Knight-Commander',
          wealth: 3,
          military: 5,
          happiness: 3,
          description: 'The Queen\'s Escape - a knight training village that always has a ship ready for royal evacuation.',
          file: 'Kingdoms/Braewood/Village/Ioxyhull.md',
          x: 92.9, y: 60.1
        },
        {
          id: 'olkgend',
          name: 'Olkgend',
          type: 'village',
          population: 2000,
          leader: 'Drill-Master Vance Korrath',
          leaderTitle: 'Drill-Master',
          wealth: 2,
          military: 5,
          happiness: 3,
          description: 'Military training village supplying Span Wardens for the Grand Span bridge. Roughly 1,200 residents and 800 trainees live here.',
          file: 'Kingdoms/Braewood/Village/Olkgend.md',
          x: 64.6, y: 73.7
        },
        {
          id: 'frore',
          name: 'Frore',
          type: 'village',
          population: 850,
          leader: 'Root-Mother Yseult Greenbough',
          leaderTitle: 'Root-Mother',
          wealth: 3,
          military: 1,
          happiness: 4,
          description: 'Herbalism and healing village with the Root-Mother tradition. Saved by Osegas during the Plague Years.',
          file: 'Kingdoms/Braewood/Village/Frore.md',
          x: 80.5, y: 80
        },
        {
          id: 'dalo',
          name: 'Dalo',
          type: 'village',
          population: 950,
          leader: 'Headman Cotter Marsh',
          leaderTitle: 'Headman',
          wealth: 2,
          military: 1,
          happiness: 3.5,
          description: 'Fishing and salt village on the coast. Saved by Osegas during the Plague Years.',
          file: 'Kingdoms/Braewood/Village/Dalo.md',
          x: 74.1, y: 83
        },
        {
          id: 'trares',
          name: 'Trares',
          type: 'village',
          population: 1100,
          leader: 'Elder Maeven Shawl',
          leaderTitle: 'Elder',
          wealth: 3,
          military: 1,
          happiness: 4,
          description: 'Shepherding and wool village with the Gratitude Stone commemorating Osegas\'s aid.',
          file: 'Kingdoms/Braewood/Village/Trares.md',
          x: 65, y: 81.3
        },
        {
          id: 'rens',
          name: 'Rens',
          type: 'village',
          population: 1100,
          leader: 'Harbor-Elder Brennan Cole',
          leaderTitle: 'Harbor-Elder',
          wealth: 2,
          military: 1,
          happiness: 3.5,
          description: 'Southernmost village in Braewood, end of the road. Saved by Osegas during the Plague Years.',
          file: 'Kingdoms/Braewood/Village/Rens.md',
          x: 78.3, y: 87.9
        }
      ],
      pois: [
        {
          id: 'grand-span',
          name: 'The Grand Span',
          type: 'poi',
          description: 'Ancient Tharnic bridge spanning the Vael, originally called Pontem inter Mundos. The largest bridge in Dayner.',
          file: 'Kingdoms/Braewood/POI/The Grand Span.md',
          x: 53, y: 75.1
        },
        {
          id: 'buchrior-hollows',
          name: 'Buchrior Hollows',
          type: 'poi',
          description: 'Ancient dwarven tomb complex in the northern mountains, guarded by Keeper Thana Ironvow.',
          file: 'Kingdoms/Braewood/POI/Buchrior Hollows.md',
          x: 83.4, y: 8.8
        },
        {
          id: 'debourg-grotto',
          name: 'Debourg Grotto',
          type: 'poi',
          description: 'Sealed underground complex where something terrible happened. Survivors imprisoned in Oyard.',
          file: 'Kingdoms/Braewood/POI/Debourg Grotto.md',
          x: 81.6, y: 26.1
        },
        {
          id: 'meriver-mountains',
          name: 'Meriver Mountains',
          type: 'poi',
          description: 'Northern mountain range rich in iron and precious metals. Dwarven mining heartland.',
          file: 'Kingdoms/Braewood/POI/Meriver Mountains.md',
          x: 91.8, y: 13
        },
        {
          id: 'plalisle-den',
          name: 'Plalisle Den',
          type: 'poi',
          description: 'Mysterious cavern system in the eastern hills. Rumors of strange creatures within.',
          file: 'Kingdoms/Braewood/POI/Plalisle Den.md',
          x: 62.8, y: 5.8
        },
        {
          id: 'wynlants-cavity',
          name: 'Wynlants Cavity',
          type: 'poi',
          description: 'Deep sinkhole in the central plains, said to connect to underground rivers.',
          file: 'Kingdoms/Braewood/POI/Wynlants Cavity.md',
          x: 71.3, y: 7.2
        }
      ]
    },
    islefield: {
      capitals: [
        {
          id: 'islefield-city',
          name: 'Islefield City',
          type: 'capital',
          population: 200000,
          leader: 'Queen Atheliana Aeristel',
          leaderTitle: 'Queen of Islefield',
          wealth: 5,
          military: 3,
          happiness: 4.5,
          description: 'The elegant elven capital, known for its soaring architecture, grand libraries, and diplomatic influence.',
          file: 'Kingdoms/Islefield/Capital/Islefield City.md',
          x: 22.4, y: 83.1
        }
      ],
      largeCities: [
        {
          id: 'rye',
          name: 'Rye',
          type: 'large-city',
          population: 105000,
          leader: 'Unknown',
          leaderTitle: 'Governor',
          wealth: 4,
          military: 4.5,
          happiness: 4,
          description: 'Major bridge city on the Islefield side of the Grand Span. Twin to Kadena.',
          file: 'Kingdoms/Islefield/Large Cities/Rye.md',
          x: 48.4, y: 74.5
        }
      ],
      mediumCities: [
        {
          id: 'esterhull',
          name: 'Esterhull',
          type: 'medium-city',
          population: 9800,
          leader: 'The Emeritus Circle',
          leaderTitle: 'Governing Council',
          wealth: 5,
          military: 4.5,
          happiness: 4.5,
          description: 'Dayner\'s southernmost city, a secluded and magically protected enclave for Islefield\'s retired elites.',
          file: 'Kingdoms/Islefield/Medium Cities/Esterhull.md',
          x: 26.2, y: 96.3
        },
        {
          id: 'cheling',
          name: 'Cheling',
          type: 'medium-city',
          population: 18200,
          leader: 'The Royal Prefect',
          leaderTitle: 'Capital Approach Prefect',
          wealth: 4,
          military: 4.5,
          happiness: 3.5,
          description: 'Heavily guarded southern trade city serving as the capital region\'s soft border.',
          file: 'Kingdoms/Islefield/Medium Cities/Cheling.md',
          x: 14.9, y: 86.3
        },
        {
          id: 'antstel',
          name: 'Antstel',
          type: 'medium-city',
          population: 18600,
          leader: 'The Archscribe-Governor',
          leaderTitle: 'Crown Governor',
          wealth: 4,
          military: 4,
          happiness: 3.5,
          description: 'Archive city and military reserve supporting Rye and the Grand Span.',
          file: 'Kingdoms/Islefield/Medium Cities/Antstel.md',
          x: 40.8, y: 74.6
        },
        {
          id: 'yhey',
          name: 'Yhey',
          type: 'medium-city',
          population: 28000,
          leader: 'The Divided Warden\'s Hall',
          leaderTitle: 'Joint Border Administration',
          wealth: 4,
          military: 5,
          happiness: 2.5,
          description: 'Islefield-dominant border city divided between the wealthy elven Crescent and the working Basin.',
          file: 'Kingdoms/Islefield/Medium Cities/Yhey.md',
          x: 32, y: 44.3
        }
      ],
      towns: [
        {
          id: 'beyross',
          name: 'Beyross',
          type: 'town',
          population: 5400,
          leader: 'Road Reeve and local council',
          leaderTitle: 'Local government',
          wealth: 3.5,
          military: 3,
          happiness: 4,
          description: 'The last mixed mainland town before the controlled bridge into Islefield\'s capital-side territory.',
          file: 'Kingdoms/Islefield/Town/Beyross.md',
          x: 10.9, y: 74.3
        },
        {
          id: 'halten',
          name: 'Halten',
          type: 'town',
          population: 6800,
          leader: 'Elected Mayor',
          leaderTitle: 'Local government',
          wealth: 4,
          military: 3,
          happiness: 4,
          description: 'A road stop between Praso and Antstel that grew rapidly into a prosperous hospitality town.',
          file: 'Kingdoms/Islefield/Town/Halten.md',
          x: 35.7, y: 77.9
        },
        {
          id: 'avinin',
          name: 'Avinin',
          type: 'town',
          population: 5200,
          leader: 'Royal Town Warden',
          leaderTitle: 'Local government',
          wealth: 4,
          military: 4,
          happiness: 4,
          description: 'The northern point of the planned Rye-Antstel-Avinin trade and defence triangle.',
          file: 'Kingdoms/Islefield/Town/Avinin.md',
          x: 42.8, y: 68.8
        },
        {
          id: 'slido',
          name: 'Slido',
          type: 'town',
          population: 8600,
          leader: 'Merchant Reeve',
          leaderTitle: 'Local government',
          wealth: 4.5,
          military: 4,
          happiness: 4,
          description: 'Islefield\'s largest town, a proud trading crossroads connecting much of the kingdom.',
          file: 'Kingdoms/Islefield/Town/Slido.md',
          x: 18.1, y: 58.9
        }
      ],
      villages: [
        {
          id: 'cok',
          name: 'Cok',
          type: 'village',
          population: 1350,
          leader: 'Checkpoint Captain and household Elder',
          leaderTitle: 'Local government',
          wealth: 3.5,
          military: 5,
          happiness: 3.5,
          description: 'Militarised village housing soldiers who operate Islefield\'s capital-side bridge checkpoint.',
          file: 'Kingdoms/Islefield/Village/Cok.md',
          x: 15.4, y: 81.7
        },
        {
          id: 'stanron',
          name: 'Stanron (Destroyed)',
          type: 'village',
          population: 0,
          leader: 'Royal household and burial keepers',
          leaderTitle: 'Local government',
          wealth: 0,
          military: 4,
          happiness: null,
          description: 'Destroyed royal burial village whose sealed necropolis remains under crown protection.',
          file: 'Kingdoms/Islefield/Village/Stanron.md',
          x: 25.9, y: 91.9
        },
        {
          id: 'ulsall',
          name: 'Ulsall',
          type: 'village',
          population: 1150,
          leader: 'Hospitality Council',
          leaderTitle: 'Local government',
          wealth: 5,
          military: 2,
          happiness: 4.5,
          description: 'Wealthy luxury rest village known for exceptional inns, bathhouses, and restorative care.',
          file: 'Kingdoms/Islefield/Village/Ulsall.md',
          x: 15.4, y: 93.8
        },
        {
          id: 'praso',
          name: 'Praso',
          type: 'village',
          population: 1000,
          leader: 'Village Elder',
          leaderTitle: 'Local government',
          wealth: 3,
          military: 2.5,
          happiness: 4,
          description: 'Quiet elven farming and woodland village linking Halten and Beyross.',
          file: 'Kingdoms/Islefield/Village/Praso.md',
          x: 22.8, y: 71.5
        },
        {
          id: 'eighwood',
          name: 'Eighwood',
          type: 'village',
          population: 1300,
          leader: 'Road Elder and council',
          leaderTitle: 'Local government',
          wealth: 3.5,
          military: 3,
          happiness: 4,
          description: 'Woodland road relay connecting Yhey, Avinin, and Slido.',
          file: 'Kingdoms/Islefield/Village/Eighwood.md',
          x: 32.6, y: 61
        },
        {
          id: 'wrando',
          name: 'Wrando',
          type: 'village',
          population: 1400,
          leader: 'Harbour Elder',
          leaderTitle: 'Local government',
          wealth: 4,
          military: 3,
          happiness: 4,
          description: 'River port transferring Slido cargo onto the direct water route to Islefield City.',
          file: 'Kingdoms/Islefield/Village/Wrando.md',
          x: 16.8, y: 63
        },
        {
          id: 'agosgas',
          name: 'Agosgas',
          type: 'medium-city',
          population: 16400,
          leader: 'The Coast-Warden',
          leaderTitle: 'Royal Coast-Warden',
          wealth: 4,
          military: 5,
          happiness: 4,
          description: 'Fortified coastal city trading with Kluimont and known for naval pride and bright public beaches.',
          file: 'Kingdoms/Islefield/Medium Cities/Agosgas.md',
          x: 6.6, y: 65
        },
        {
          id: 'okcaster',
          name: 'Okcaster',
          type: 'village',
          population: 1100,
          leader: 'Council of elven purity elders and human Tharnic restorationists',
          leaderTitle: 'Local government',
          wealth: 2.5,
          military: 3.5,
          happiness: 2,
          description: 'Isolated shore village dominated by elven purity circles and Tharnic restorationists.',
          file: 'Kingdoms/Islefield/Village/Okcaster.md',
          x: 7.2, y: 56.8
        },
        {
          id: 'guatpool',
          name: 'Guatpool',
          type: 'village',
          population: 850,
          leader: 'Village Elder',
          leaderTitle: 'Local government',
          wealth: 2.5,
          military: 2,
          happiness: 2.5,
          description: 'Mineral-spring village at the Iroware foothills whose residents leave offerings for a copper dragon.',
          file: 'Kingdoms/Islefield/Village/Guatpool.md',
          x: 13.2, y: 52.3
        },
        {
          id: 'resross',
          name: 'Resross',
          type: 'town',
          population: 4500,
          leader: 'Halden Cosse',
          leaderTitle: 'Warden',
          wealth: 3,
          military: 4,
          happiness: 2.5,
          description: 'River port and prison town on the route into the Iroware Heights near the Ossian Vault.',
          file: 'Kingdoms/Islefield/Town/Resross.md',
          x: 28.7, y: 41.8
        },
        {
          id: 'sable',
          name: 'Sable',
          type: 'village',
          population: 1200,
          leader: 'Gate Keepers, Birth Keepers and senior guardians',
          leaderTitle: 'Local government',
          wealth: 3.5,
          military: 5,
          happiness: 3.5,
          description: 'All-elven sacred gate whose keepers control the only lawful entrance to Shercam Woods.',
          file: 'Kingdoms/Islefield/Village/Sable.md',
          x: 39.3, y: 44.7
        }
      ],
      pois: [
        {
          id: 'prairie-kingfisher-grove',
          name: 'Prairie Kingfisher Grove',
          type: 'poi',
          description: 'Sacred grove known for its vibrant kingfisher population and elven shrines.',
          file: 'Kingdoms/Islefield/POI/Prairie Kingfisher Grove.md',
          x: 20.3, y: 91.9
        },
        {
          id: 'parrneau-hollow',
          name: 'Parrneau Hollow',
          type: 'poi',
          description: 'Mysterious hollow with ancient stone circles and druidic connections.',
          file: 'Kingdoms/Islefield/POI/Parrneau Hollow.md',
          x: 5.3, y: 74.1
        },
        {
          id: 'iroware-heights',
          name: 'Iroware Heights',
          type: 'poi',
          description: 'Vast harsh highland and desert region containing Tharnic ruins and a copper dragon.',
          file: 'Kingdoms/Islefield/POI/Iroware Heights.md',
          x: 20.6, y: 47.8
        },
        {
          id: 'shercam-woods',
          name: 'Shercam Woods',
          type: 'poi',
          description: 'Islefield\'s most sacred elven forest and protected birthplace of its recognised lineages.',
          file: 'Kingdoms/Islefield/POI/Shercam Woods.md',
          x: 39.8, y: 54
        }
      ]
    },
    kluimont: {
      capitals: [
        {
          id: 'kluimont-city',
          name: 'Kluimont City',
          type: 'capital',
          population: 180000,
          leader: 'High Archon Lysanthe Kilmora',
          leaderTitle: 'High Archon',
          wealth: 4,
          military: 3.5,
          happiness: 4,
          description: 'The secretive arcane capital, shrouded in magical mists. Home to the Archon\'s Tower.',
          file: 'Kingdoms/Kluimont/Capital/Kluimont City.md',
          x: 10.7, y: 12.9
        }
      ],
      largeCities: [
        {
          id: 'eimgend-city',
          name: 'Eimgend',
          type: 'large-city',
          population: 92000,
          leader: 'Unknown',
          leaderTitle: 'Archmage',
          wealth: 4,
          military: 4.5,
          happiness: 3,
          description: 'Major city of Kluimont, known for its arcane academies.',
          file: 'Kingdoms/Kluimont/Large Cities/Eimgend.md',
          x: 28.2, y: 35.4
        }
      ],
      mediumCities: [
        {
          id: 'qrey',
          name: 'Qrey',
          type: 'medium-city',
          population: 26500,
          leader: 'Harbour Magistry',
          leaderTitle: 'Local government',
          wealth: 5,
          military: 5,
          happiness: 4,
          description: 'Wealthy fortified harbour controlling all ordinary access to Kluimont\'s capital island.',
          file: 'Kingdoms/Kluimont/Medium Cities/Qrey.md',
          x: 7.8, y: 7
        },
        {
          id: 'slonmore',
          name: 'Slonmore',
          type: 'medium-city',
          population: 14200,
          leader: 'Mainland Warden and civic court',
          leaderTitle: 'Local government',
          wealth: 3,
          military: 3.5,
          happiness: 2.5,
          description: 'Diverse mainland border city reached first from Phine, marked by crime, trade, and uneven rule.',
          file: 'Kingdoms/Kluimont/Medium Cities/Slonmore.md',
          x: 50.9, y: 27.1
        }
      ],
      towns: [
        {
          id: 'sord',
          name: 'Sord',
          type: 'town',
          population: 7400,
          leader: 'The Crossroad Magistracy',
          leaderTitle: 'Civic authority',
          wealth: 4,
          military: 4,
          happiness: 3,
          description: 'Mainland crossroads and home of the Gilded Hand behind Rook & Ledger.',
          file: 'Kingdoms/Kluimont/Town/Sord.md',
          x: 45.3, y: 31.5
        },
        {
          id: 'tarora',
          name: 'Tarora',
          type: 'town',
          population: 4800,
          leader: 'Captain GreyHorse',
          leaderTitle: 'Harbour-Lord',
          wealth: 4,
          military: 4,
          happiness: 3.5,
          description: 'Pirate harbour covering most of a small Rimduff island and governed by a captains\' compact. The population often rises above 6,000 when pirate crews shelter in port.',
          file: 'Kingdoms/Kluimont/Town/Tarora.md',
          x: 18.5, y: 24.7
        }
      ],
      villages: [
        {
          id: 'lloy',
          name: 'Lloy (Destroyed)',
          type: 'village',
          population: 0,
          leader: 'Qrey’s island wardens',
          leaderTitle: 'Local government',
          wealth: 0,
          military: 4,
          happiness: null,
          description: 'Village destroyed during the Storm of Unbound Chains, now used for controlled military exercises.',
          file: 'Kingdoms/Kluimont/Village/Lloy.md',
          x: 20.1, y: 10.1
        },
        {
          id: 'aresphia',
          name: 'Aresphia',
          type: 'village',
          population: 1250,
          leader: 'Sailors’ council',
          leaderTitle: 'Local government',
          wealth: 3,
          military: 2,
          happiness: 4.5,
          description: 'Welcoming Rimduff harbour known for excellent food, sailors, and devotion to Valkur.',
          file: 'Kingdoms/Kluimont/Village/Aresphia.md',
          x: 9.2, y: 27.9
        },
        {
          id: 'kilson',
          name: 'Kilson',
          type: 'village',
          population: 950,
          leader: 'Temple council of Valkur',
          leaderTitle: 'Local government',
          wealth: 2.5,
          military: 2,
          happiness: 3.5,
          description: 'Isolated inland village containing one of Dayner\'s largest temples to Valkur.',
          file: 'Kingdoms/Kluimont/Village/Kilson.md',
          x: 11, y: 29.5
        },
        {
          id: 'yuosburn',
          name: 'Yuosburn',
          type: 'village',
          population: 1500,
          leader: 'Watch-Reeve',
          leaderTitle: 'Local government',
          wealth: 4,
          military: 4.5,
          happiness: 3,
          description: 'Military watch harbour employing pirates to monitor Islefield-facing waters.',
          file: 'Kingdoms/Kluimont/Village/Yuosburn.md',
          x: 29.8, y: 14.4
        },
        {
          id: 'ukrolis',
          name: 'Ukrolis',
          type: 'village',
          population: 1350,
          leader: 'Harbour Elder',
          leaderTitle: 'Local government',
          wealth: 2.5,
          military: 3.5,
          happiness: 3,
          description: 'Frequently rebuilt border harbour with Kluimont\'s highest local proportion of humans.',
          file: 'Kingdoms/Kluimont/Village/Ukrolis.md',
          x: 37.4, y: 13.6
        },
        {
          id: 'ajag',
          name: 'Ajag',
          type: 'village',
          population: 1100,
          leader: 'Dock Elder and boat-owning families',
          leaderTitle: 'Local government',
          wealth: 3,
          military: 2.5,
          happiness: 3.5,
          description: 'Inland lake port connected to the ocean by river and known for dubious water shrines.',
          file: 'Kingdoms/Kluimont/Village/Ajag.md',
          x: 39.8, y: 26.9
        },
        {
          id: 'ansdale',
          name: 'Ansdale',
          type: 'village',
          population: 1600,
          leader: 'Border Reeve',
          leaderTitle: 'Local government',
          wealth: 3.5,
          military: 3.5,
          happiness: 3,
          description: 'Large border village and first Kluimont settlement reached from Sable in Islefield.',
          file: 'Kingdoms/Kluimont/Village/Ansdale.md',
          x: 47.9, y: 40.8
        },
        {
          id: 'klovine',
          name: 'Klovine',
          type: 'village',
          population: 1450,
          leader: 'Fort Reeve',
          leaderTitle: 'Local government',
          wealth: 2,
          wealth: 3,
          military: 4,
          happiness: 3,
          description: 'Fortified border village and first Kluimont settlement reached from Mortling Stronghold.',
          file: 'Kingdoms/Kluimont/Village/Klovine.md',
          x: 56.4, y: 38.3
        }
      ],
      pois: [
        {
          id: 'tempawa-forest',
          name: 'Tempawa Forest',
          type: 'poi',
          description: 'Ancient magical forest with strange phenomena and arcane ley lines.',
          file: 'Kingdoms/Kluimont/POI/Tempawa Forest.md',
          x: 6.1, y: 12.6
        },
        {
          id: 'rimduff-isles',
          name: 'Rimduff Isles',
          type: 'poi',
          description: 'Island chain separating Kluimont\'s mainland from its tightly controlled capital island.',
          file: 'Kingdoms/Kluimont/POI/Rimduff Isles.md',
          x: 26.6, y: 25.2
        },
        {
          id: 'erymont',
          name: 'Erymont',
          type: 'poi',
          description: 'Hostile fortified island camp occupied by ruthless ogre, goblin, orc, and allied warbands.',
          file: 'Kingdoms/Kluimont/POI/Erymont.md',
          x: 26.4, y: 4.3
        },
        {
          id: 'the-flat-den',
          name: 'The Flat Den',
          type: 'poi',
          description: 'Abandoned dragon den containing fledgling remains while the mother\'s fate remains unknown.',
          file: 'Kingdoms/Kluimont/POI/The Flat Den.md',
          x: 36.6, y: 34
        },
        {
          id: 'gray-toad-woods',
          name: 'Gray Toad Woods',
          type: 'poi',
          description: 'Dense forest named for its abundant toad population, used for alchemical ingredients.',
          file: 'Kingdoms/Kluimont/POI/Gray Toad Woods.md',
          x: 65.1, y: 34.6
        },
        {
          id: 'the-graveyard-arcana',
          name: 'The Graveyard Arcana',
          type: 'poi',
          description: 'Ancient burial ground with powerful magical residue and forbidden knowledge.',
          file: 'Kingdoms/Kluimont/POI/The Graveyard Arcana.md',
          x: 16.1, y: 10.4
        }
      ]
    },
    lavalto: {
      capitals: [],
      largeCities: [
        {
          id: 'darwaeton',
          name: 'Darwaeton',
          type: 'large-city',
          population: 85000,
          leader: 'Mayor Adrian',
          leaderTitle: 'Chair of the Darwaeton Council',
          wealth: 4,
          military: 3.5,
          happiness: 2,
          description: 'Lavalto’s principal port and home of Wavecrest Hall. The final Spehlina bounty was paid here on March 14, 1225.',
          file: 'Kingdoms/Lavalto/Large Cities/Darwaeton.md',
          x: 58.8, y: 52.7
        }
      ],
      mediumCities: [
        {
          id: 'flison',
          name: 'Flison',
          type: 'medium-city',
          population: 9600,
          leader: 'The Basalt Castellan',
          leaderTitle: 'Military Governor',
          wealth: 3,
          military: 4.5,
          happiness: 2,
          description: 'Dangerous northwestern fortress city trading only with approved Kluimont vessels.',
          file: 'Kingdoms/Lavalto/Medium Cities/Flison.md',
          x: 51.7, y: 52.9
        }
      ],
      towns: [
        {
          id: 'agosron',
          name: 'Agosron',
          type: 'town',
          population: 3400,
          leader: 'The Pureblood Court',
          leaderTitle: 'Closed Ruling Council',
          wealth: 4,
          military: 5,
          happiness: 0.5,
          description: 'Hostile and isolated southern town whose guarded shore admits only pre-approved ships.',
          file: 'Kingdoms/Lavalto/Town/Agosron.md',
          x: 50, y: 62.7
        }
      ],
      villages: [],
      pois: [
        {
          id: 'lavalto-volcano',
          name: 'Lavalto Volcano',
          type: 'poi',
          description: 'Active volcano at the heart of Lavalto Island. Source of both fear and obsidian wealth.',
          file: 'Kingdoms/Lavalto/POI/Lavalto Volcano.md',
          x: 55, y: 60.1
        },
        {
          id: 'lavalto-lake',
          name: 'Lavalto Lake',
          type: 'poi',
          description: 'The final Spehlina died here in March 1225. Varin purified the lake after the death blast.',
          file: 'Kingdoms/Lavalto/POI/Lavalto Lake.md',
          x: 56.8, y: 47.1
        },
        {
          id: 'darford-cavity',
          name: 'Darford Cavity',
          type: 'poi',
          description: 'Avoided sacrificial cavity associated with hauntings, curses, and stories of an infernal portal.',
          file: 'Kingdoms/Lavalto/POI/Darford Cavity.md',
          x: 54.7, y: 50.4
        }
      ]
    }
  };

  // ========================================
  // STATE
  // ========================================
  let currentKingdom = 'all'; // Start with all kingdoms visible
  let currentSettlement = null;
  let mapScale = 1;
  let mapX = 0;
  let mapY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;

  // ========================================
  // DOM ELEMENTS
  // ========================================
  let mapContainer, mapWrapper, mapImage, settlementPanel;

  // ========================================
  // INITIALIZATION
  // ========================================
  function init() {
    mapContainer = document.getElementById('map-container');
    mapWrapper = document.getElementById('map-wrapper');
    mapImage = document.getElementById('map-image');
    settlementPanel = document.getElementById('settlement-panel');

    if (!mapContainer) return;

    setupRegionTabs();
    setupMapControls();
    setupMobileMenu();
    setupMapInteraction();
    setupTravelCalculator();
    renderSettlements();
    updateSettlementList();
    populateTravelDropdowns();
  }
  
  // ========================================
  // TRAVEL CALCULATOR
  // ========================================
  
  // Store all settlements for the travel calculator
  let travelSettlements = [];
  let stopCounter = 2; // Start at 2 (from=0, to=1)
  let currentTravelMode = 'road'; // 'road' or 'sea'
  
  function setupTravelCalculator() {
    const calcHeader = document.querySelector('.calc-header');
    const calcToggle = document.getElementById('calc-toggle');
    const calcBody = document.getElementById('calc-body');
    const calculateBtn = document.getElementById('calculate-travel');
    const addStopBtn = document.getElementById('add-stop-btn');
    
    // Header click handler to minimize/maximize
    if (calcHeader) {
      calcHeader.addEventListener('click', (e) => {
        // Don't toggle if clicking the close button
        if (e.target.closest('.calc-close')) return;
        
        const calc = document.getElementById('travel-calculator');
        if (calc) {
          calc.classList.toggle('minimized');
        }
      });
    }
    
    // Close button handler
    const calcClose = document.getElementById('calc-close');
    if (calcClose) {
      calcClose.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent header click from triggering
        const calc = document.getElementById('travel-calculator');
        if (calc) {
          calc.classList.remove('active');
          calc.classList.remove('minimized');
        }
      });
    }
    
    // Travel mode toggle buttons
    const modeToggleBtns = document.querySelectorAll('.mode-toggle-btn');
    console.log('DEBUG: Found mode toggle buttons:', modeToggleBtns.length);
    modeToggleBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const mode = btn.dataset.mode;
        console.log('DEBUG: Mode button clicked:', mode);
        setTravelMode(mode);
      });
    });
    
    // Dropdown change handlers
    const roadPaceSelect = document.getElementById('road-pace');
    const seaPaceSelect = document.getElementById('sea-pace');
    
    if (roadPaceSelect) {
      roadPaceSelect.addEventListener('change', calculateTravel);
    }
    if (seaPaceSelect) {
      seaPaceSelect.addEventListener('change', calculateTravel);
    }
    
    // Calculate button
    if (calculateBtn) {
      calculateBtn.addEventListener('click', (e) => {
        e.preventDefault();
        calculateTravel();
      });
    }
    
    // Add stop button
    if (addStopBtn) {
      addStopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        addNewStop();
      });
    }
    
    // Setup initial searchable dropdowns
    setupSearchableDropdown('from');
    setupSearchableDropdown('to');
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.searchable-select')) {
        document.querySelectorAll('.searchable-dropdown').forEach(dd => {
          dd.classList.remove('show');
        });
      }
    });
  }
  
  function setTravelMode(mode) {
    currentTravelMode = mode;
    
    // Update toggle button states
    document.querySelectorAll('.mode-toggle-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    // Show/hide pace selectors
    const roadPaceField = document.getElementById('road-pace-field');
    const seaPaceField = document.getElementById('sea-pace-field');
    const addStopBtn = document.getElementById('add-stop-btn');
    
    if (roadPaceField) roadPaceField.style.display = mode === 'road' ? 'block' : 'none';
    if (seaPaceField) seaPaceField.style.display = mode === 'sea' ? 'block' : 'none';
    
    // Hide add stop button for sea travel (direct port-to-port only)
    if (addStopBtn) addStopBtn.style.display = mode === 'road' ? 'inline-flex' : 'none';
    
    // Clear current selections
    clearTravelSelections();
    
    // Repopulate dropdowns for new mode
    setupSearchableDropdown('from');
    setupSearchableDropdown('to');
    
    // Clear results
    const resultDiv = document.getElementById('calc-result');
    const pathDiv = document.getElementById('calc-path');
    if (resultDiv) resultDiv.classList.remove('show');
    if (pathDiv) pathDiv.classList.remove('show');
    clearRouteFromMap();
  }
  
  function clearTravelSelections() {
    // Clear all search inputs and hidden values
    const fromSearch = document.getElementById('search-from');
    const toSearch = document.getElementById('search-to');
    const fromHidden = document.getElementById('travel-from');
    const toHidden = document.getElementById('travel-to');
    
    if (fromSearch) fromSearch.value = '';
    if (toSearch) toSearch.value = '';
    if (fromHidden) {
      fromHidden.value = '';
      fromHidden.dataset.name = '';
      fromHidden.dataset.x = '';
      fromHidden.dataset.y = '';
    }
    if (toHidden) {
      toHidden.value = '';
      toHidden.dataset.name = '';
      toHidden.dataset.x = '';
      toHidden.dataset.y = '';
    }
    
    // Remove additional stops
    const additionalStops = document.querySelectorAll('[data-stop]:not([data-stop="0"]):not([data-stop="1"])');
    additionalStops.forEach(stop => stop.remove());
  }
  
  function getAvailableLocations() {
    if (currentTravelMode === 'sea') {
      // Return only ports for sea travel
      if (typeof SHIP_NETWORK !== 'undefined') {
        return SHIP_NETWORK.getPortList().map(port => ({
          id: port.id,
          name: port.name,
          x: SHIP_NETWORK.PORTS[port.id].x,
          y: SHIP_NETWORK.PORTS[port.id].y,
          isPort: true
        }));
      }
      return [];
    } else {
      // Return all settlements for road travel
      return travelSettlements;
    }
  }
  
  function addNewStop() {
    const stopsContainer = document.getElementById('calc-stops');
    const toField = stopsContainer.querySelector('[data-stop="1"]');
    
    // Change "To" label to "Via" for the previous stop
    const allStops = stopsContainer.querySelectorAll('.stop-field');
    allStops.forEach((stop, idx) => {
      if (idx > 0) {
        const label = stop.querySelector('label');
        if (label && idx < allStops.length) {
          label.textContent = 'Via';
        }
      }
    });
    
    const stopId = stopCounter++;
    const newStop = document.createElement('div');
    newStop.className = 'calc-field stop-field';
    newStop.dataset.stop = stopId;
    newStop.innerHTML = `
      <label>To</label>
      <div class="stop-row">
        <div class="searchable-select">
          <input type="text" class="searchable-input" id="search-stop-${stopId}" placeholder="Type to search..." autocomplete="off">
          <div class="searchable-dropdown" id="dropdown-stop-${stopId}"></div>
          <input type="hidden" id="travel-stop-${stopId}" class="travel-stop">
        </div>
        <button type="button" class="remove-stop-btn" title="Remove stop">×</button>
      </div>
    `;
    
    // Insert before the last "To" or at the end
    stopsContainer.appendChild(newStop);
    
    // Setup dropdown for new stop
    setupSearchableDropdownGeneric(`stop-${stopId}`);
    
    // Setup remove button
    newStop.querySelector('.remove-stop-btn').addEventListener('click', (e) => {
      e.preventDefault();
      removeStop(newStop);
    });
    
    // Update labels
    updateStopLabels();
  }
  
  function removeStop(stopElement) {
    stopElement.remove();
    updateStopLabels();
  }
  
  function updateStopLabels() {
    const stopsContainer = document.getElementById('calc-stops');
    const allStops = stopsContainer.querySelectorAll('.stop-field');
    
    allStops.forEach((stop, idx) => {
      const label = stop.querySelector('label');
      if (label) {
        if (idx === 0) {
          label.textContent = 'From';
        } else if (idx === allStops.length - 1) {
          label.textContent = 'To';
        } else {
          label.textContent = 'Via';
        }
      }
    });
  }
  
  function setupSearchableDropdown(type) {
    setupSearchableDropdownGeneric(type);
  }
  
  function setupSearchableDropdownGeneric(type) {
    const input = document.getElementById(`search-${type}`);
    const dropdown = document.getElementById(`dropdown-${type}`);
    const hiddenInput = document.getElementById(`travel-${type}`);
    
    if (!input || !dropdown || !hiddenInput) return;
    
    // Show dropdown on focus
    input.addEventListener('focus', () => {
      renderDropdownOptionsGeneric(type, input.value);
      dropdown.classList.add('show');
    });
    
    // Filter on input
    input.addEventListener('input', () => {
      renderDropdownOptionsGeneric(type, input.value);
      dropdown.classList.add('show');
      // Clear selection when typing
      hiddenInput.value = '';
      hiddenInput.dataset.x = '';
      hiddenInput.dataset.y = '';
      hiddenInput.dataset.name = '';
      input.classList.remove('has-value');
    });
  }
  
  function renderDropdownOptions(type, searchText) {
    renderDropdownOptionsGeneric(type, searchText);
  }
  
  function renderDropdownOptionsGeneric(type, searchText) {
    const dropdown = document.getElementById(`dropdown-${type}`);
    if (!dropdown) return;
    
    const search = searchText.toLowerCase();
    const locations = getAvailableLocations();
    
    const filtered = locations.filter(s => 
      s.name.toLowerCase().includes(search) || 
      (s.kingdomName && s.kingdomName.toLowerCase().includes(search))
    );
    
    if (filtered.length === 0) {
      const noResultsText = currentTravelMode === 'sea' ? 'No ports found' : 'No settlements found';
      dropdown.innerHTML = `<div class="searchable-option" style="color: var(--text-secondary);">${noResultsText}</div>`;
      return;
    }
    
    dropdown.innerHTML = filtered.map(s => {
      const subtitle = currentTravelMode === 'sea' ? '<span class="kingdom">⚓ Port</span>' : 
                       (s.kingdomName ? `<span class="kingdom">${s.kingdomName}</span>` : '');
      return `
        <div class="searchable-option" 
             data-id="${s.id}" 
             data-x="${s.x}" 
             data-y="${s.y}"
             data-name="${s.name}">
          ${s.name}${subtitle}
        </div>
      `;
    }).join('');
    
    // Add click handlers
    dropdown.querySelectorAll('.searchable-option').forEach(opt => {
      opt.addEventListener('click', () => {
        selectDropdownOptionGeneric(type, opt);
      });
    });
  }
  
  function selectDropdownOption(type, option) {
    selectDropdownOptionGeneric(type, option);
  }
  
  function selectDropdownOptionGeneric(type, option) {
    const input = document.getElementById(`search-${type}`);
    const dropdown = document.getElementById(`dropdown-${type}`);
    const hiddenInput = document.getElementById(`travel-${type}`);
    
    if (!input || !dropdown || !hiddenInput) return;
    
    const id = option.dataset.id;
    const name = option.dataset.name;
    const x = option.dataset.x;
    const y = option.dataset.y;
    
    input.value = name;
    input.classList.add('has-value');
    hiddenInput.value = id;
    hiddenInput.dataset.x = x;
    hiddenInput.dataset.y = y;
    hiddenInput.dataset.name = name;
    dropdown.classList.remove('show');
    
    // Auto-calculate when selection is made
    calculateTravel();
  }
  
  function populateTravelDropdowns() {
    // Get all settlements
    travelSettlements = [];
    Object.keys(SETTLEMENTS).forEach(kingdom => {
      const kData = SETTLEMENTS[kingdom];
      ['capitals', 'largeCities', 'mediumCities', 'towns', 'villages'].forEach(type => {
        if (kData[type]) {
          kData[type].forEach(s => {
            travelSettlements.push({
              ...s,
              kingdom: kingdom,
              kingdomName: KINGDOMS[kingdom].name
            });
          });
        }
      });
    });
    
    // Sort alphabetically
    travelSettlements.sort((a, b) => a.name.localeCompare(b.name));
  }
  
  function calculateTravel() {
    const resultDiv = document.getElementById('calc-result');
    const pathDiv = document.getElementById('calc-path');
    
    if (!resultDiv || !pathDiv) return;
    
    // Handle sea travel separately
    if (currentTravelMode === 'sea') {
      calculateSeaTravel();
      return;
    }
    
    // Gather all stops
    const stops = [];
    const fromInput = document.getElementById('travel-from');
    if (fromInput && fromInput.value) {
      stops.push({
        id: fromInput.value,
        name: fromInput.dataset.name || '',
        x: parseFloat(fromInput.dataset.x),
        y: parseFloat(fromInput.dataset.y)
      });
    }
    
    const toInput = document.getElementById('travel-to');
    if (toInput && toInput.value) {
      stops.push({
        id: toInput.value,
        name: toInput.dataset.name || '',
        x: parseFloat(toInput.dataset.x),
        y: parseFloat(toInput.dataset.y)
      });
    }
    
    // Get additional stops
    const additionalStops = document.querySelectorAll('[id^="travel-stop-"]');
    additionalStops.forEach(stop => {
      if (stop.value) {
        stops.push({
          id: stop.value,
          name: stop.dataset.name || '',
          x: parseFloat(stop.dataset.x),
          y: parseFloat(stop.dataset.y)
        });
      }
    });
    
    // Sort stops by their order in the DOM
    const stopsContainer = document.getElementById('calc-stops');
    const orderedStops = [];
    const stopFields = stopsContainer.querySelectorAll('.stop-field');
    console.log('DEBUG: Found stopFields:', stopFields.length);
    stopFields.forEach((field, idx) => {
      const input = field.querySelector('input[type="hidden"]');
      console.log(`DEBUG: Field ${idx}, input:`, input, 'value:', input ? input.value : 'no input');
      if (input && input.value) {
        orderedStops.push({
          id: input.value,
          name: input.dataset.name || '',
          x: parseFloat(input.dataset.x),
          y: parseFloat(input.dataset.y)
        });
      }
    });
    console.log('DEBUG: orderedStops:', orderedStops);
    
    if (orderedStops.length < 2) {
      resultDiv.innerHTML = '<div style="color: #e94560; text-align: center;">Please select at least origin and destination</div>';
      resultDiv.classList.add('show');
      pathDiv.classList.remove('show');
      clearRouteFromMap();
      return;
    }
    
    // Get travel options from dropdowns
    const roadPaceSelect = document.getElementById('road-pace');
    
    const travelOptions = {
      pace: roadPaceSelect ? roadPaceSelect.value : 'normal'
    };
    
    // Get speed value from ROAD_NETWORK
    const roadSpeed = ROAD_NETWORK && ROAD_NETWORK.TRAVEL_SPEEDS ? 
      ROAD_NETWORK.TRAVEL_SPEEDS[travelOptions.pace] : 30;
    
    // Calculate total distance and collect all paths
    let totalDistance = 0;
    let totalTravelTime = 0;
    let allPaths = [];
    let allPathResults = []; // Store full path results for road waypoints
    let hasRoadPath = true;
    let noRouteFound = false;
    
    for (let i = 0; i < orderedStops.length - 1; i++) {
      const from = orderedStops[i];
      const to = orderedStops[i + 1];
      
      let segmentDist = null;
      let segmentPath = null;
      let pathInfo = null;
      
      if (typeof ROAD_NETWORK !== 'undefined') {
        pathInfo = ROAD_NETWORK.findPath(from.id, to.id, travelOptions);
        if (pathInfo) {
          segmentDist = pathInfo.distance;
          segmentPath = pathInfo.path;
          totalTravelTime += pathInfo.travelTime || (segmentDist / roadSpeed);
          allPathResults.push(pathInfo);
        }
      }
      
      if (segmentDist === null) {
        // No route found - show error
        noRouteFound = true;
        resultDiv.innerHTML = `
          <div style="color: #e94560; text-align: center;">
            <i class="fas fa-exclamation-triangle"></i>
            <p>No road route found between ${from.name} and ${to.name}</p>
          </div>
        `;
        resultDiv.classList.add('show');
        pathDiv.classList.remove('show');
        clearRouteFromMap();
        return;
      }
      
      totalDistance += segmentDist;
      
      // Add path nodes (avoid duplicates at junctions)
      if (segmentPath) {
        segmentPath.forEach((nodeId, idx) => {
          if (idx === 0 && allPaths.length > 0) return; // Skip first node of subsequent segments
          allPaths.push(nodeId);
        });
      }
    }
    
    // Calculate travel time display
    const fullDays = Math.floor(totalTravelTime);
    const remainingHours = Math.round((totalTravelTime - fullDays) * 8);
    
    let travelTimeStr = '';
    if (fullDays > 0) {
      travelTimeStr = fullDays + ' ' + (fullDays === 1 ? 'day' : 'days');
      if (remainingHours > 0) {
        travelTimeStr += ', ' + remainingHours + ' hours';
      }
    } else if (remainingHours > 0) {
      travelTimeStr = remainingHours + ' hours';
    } else {
      travelTimeStr = 'Less than an hour';
    }
    
    // Build pace description
    let paceDesc = '';
    if (travelOptions.pace === 'slow') {
      paceDesc = 'Slow (can use stealth)';
    } else if (travelOptions.pace === 'fast') {
      paceDesc = 'Fast (-5 passive perception)';
    } else {
      paceDesc = 'Normal';
    }
    
    // Build route string
    const routeStr = orderedStops.map(s => s.name).join(' → ');
    
    // Display result
    resultDiv.innerHTML = `
      <div class="result-header">
        <i class="fas fa-route"></i>
        <span>${routeStr}</span>
      </div>
      <div class="result-row">
        <span class="label">Distance</span>
        <span class="value">${Math.round(totalDistance)} km</span>
      </div>
      <div class="result-row">
        <span class="label">Travel Pace</span>
        <span class="value">${paceDesc}</span>
      </div>
      <div class="result-row">
        <span class="label">Speed</span>
        <span class="value">${roadSpeed} km/day</span>
      </div>
      <div class="result-highlight">
        <div class="big-number">${travelTimeStr}</div>
        <div class="unit">estimated travel time</div>
      </div>
    `;
    resultDiv.classList.add('show');
    
    // Display path - filter out junction nodes for cleaner display
    if (allPaths.length > 0) {
      // Filter out junctions for display purposes
      const displayPaths = allPaths.filter(nodeId => {
        if (ROAD_NETWORK && ROAD_NETWORK.settlements && ROAD_NETWORK.settlements[nodeId]) {
          return !ROAD_NETWORK.settlements[nodeId].isJunction;
        }
        return true;
      });
      
      let stepNum = 0;
      const pathSteps = displayPaths.map((nodeId, idx) => {
        stepNum++;
        // Get settlement name if it exists
        let nodeName = nodeId;
        if (ROAD_NETWORK && ROAD_NETWORK.settlements && ROAD_NETWORK.settlements[nodeId]) {
          nodeName = ROAD_NETWORK.settlements[nodeId].name;
        } else {
          // Try to find in travelSettlements
          const found = travelSettlements.find(s => s.id === nodeId);
          if (found) nodeName = found.name;
        }
        
        // Arrow between path steps
        let arrowType = '↓';
        
        return `
          <div class="path-step">
            <span class="step-num">${stepNum}</span>
            <span class="step-name">${nodeName}</span>
          </div>
          ${idx < displayPaths.length - 1 ? `<div class="path-arrow road">${arrowType}</div>` : ''}
        `;
      }).join('');
      
      pathDiv.innerHTML = `
        <div class="path-header">
          <i class="fas fa-map-signs"></i>
          Route (${displayPaths.length} stops)
        </div>
        <div class="path-list">
          ${pathSteps}
        </div>
      `;
      pathDiv.classList.add('show');
      
      // Draw route on map using road waypoints
      drawRouteOnMap(allPathResults);
    } else {
      pathDiv.classList.remove('show');
      clearRouteFromMap();
    }
  }
  
  function calculateSeaTravel() {
    const resultDiv = document.getElementById('calc-result');
    const pathDiv = document.getElementById('calc-path');
    
    if (!resultDiv || !pathDiv) return;
    
    const fromInput = document.getElementById('travel-from');
    const toInput = document.getElementById('travel-to');
    
    if (!fromInput?.value || !toInput?.value) {
      resultDiv.innerHTML = '<div style="color: #e94560; text-align: center;">Please select origin and destination ports</div>';
      resultDiv.classList.add('show');
      pathDiv.classList.remove('show');
      clearRouteFromMap();
      return;
    }
    
    const fromId = fromInput.value;
    const toId = toInput.value;
    const fromName = fromInput.dataset.name || fromId;
    const toName = toInput.dataset.name || toId;
    
    // Get pace
    const seaPaceSelect = document.getElementById('sea-pace');
    const pace = seaPaceSelect ? seaPaceSelect.value : 'normal';
    
    // Calculate route using SHIP_NETWORK
    if (typeof SHIP_NETWORK === 'undefined') {
      resultDiv.innerHTML = '<div style="color: #e94560; text-align: center;">Ship routing system not available</div>';
      resultDiv.classList.add('show');
      return;
    }
    
    const result = SHIP_NETWORK.calculateTravel(fromId, toId, pace);
    
    if (!result) {
      resultDiv.innerHTML = `
        <div style="color: #e94560; text-align: center;">
          <i class="fas fa-exclamation-triangle"></i>
          <p>No sea route found between ${fromName} and ${toName}</p>
        </div>
      `;
      resultDiv.classList.add('show');
      pathDiv.classList.remove('show');
      clearRouteFromMap();
      return;
    }
    
    // Build pace description
    let paceDesc = '';
    if (pace === 'slow') {
      paceDesc = 'Slow (careful sailing, bad weather)';
    } else if (pace === 'fast') {
      paceDesc = 'Fast (full sail, good winds)';
    } else {
      paceDesc = 'Normal';
    }
    
    // Display result
    resultDiv.innerHTML = `
      <div class="result-header sea">
        <i class="fas fa-ship"></i>
        <span>${fromName} → ${toName}</span>
      </div>
      <div class="result-row">
        <span class="label">Distance</span>
        <span class="value">${Math.round(result.distance)} miles</span>
      </div>
      <div class="result-row">
        <span class="label">Sailing Speed</span>
        <span class="value">${paceDesc}</span>
      </div>
      <div class="result-row">
        <span class="label">Speed</span>
        <span class="value">${result.speed} mi/day</span>
      </div>
      <div class="result-highlight sea">
        <div class="big-number">${result.daysFormatted}</div>
        <div class="unit">estimated sailing time</div>
      </div>
    `;
    resultDiv.classList.add('show');
    
    // Display path (ports only, hide nav nodes)
    const portsInPath = result.path.filter(nodeId => nodeId.startsWith('port-'));
    if (portsInPath.length > 0) {
      let stepNum = 0;
      const pathSteps = portsInPath.map((nodeId, idx) => {
        stepNum++;
        const portName = SHIP_NETWORK.PORTS[nodeId]?.name || nodeId;
        return `
          <div class="path-step sea">
            <span class="step-num">${stepNum}</span>
            <span class="step-name">${portName}</span>
          </div>
          ${idx < portsInPath.length - 1 ? '<div class="path-arrow sea">⚓</div>' : ''}
        `;
      }).join('');
      
      pathDiv.innerHTML = `
        <div class="path-header sea">
          <i class="fas fa-anchor"></i>
          Sea Route (${result.path.length} waypoints)
        </div>
        <div class="path-list">
          ${pathSteps}
        </div>
      `;
      pathDiv.classList.add('show');
      
      // Draw sea route on map
      drawSeaRouteOnMap(result.path);
    } else {
      pathDiv.classList.remove('show');
    }
  }
  
  function drawSeaRouteOnMap(pathNodeIds) {
    clearRouteFromMap();
    
    if (!pathNodeIds || pathNodeIds.length < 2) return;
    if (!mapWrapper) return;
    
    // Create SVG overlay
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'route-overlay';
    svg.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5;';
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    
    // Get all coordinates
    const allNodes = { ...SHIP_NETWORK.PORTS, ...SHIP_NETWORK.NAV_NODES };
    const coords = pathNodeIds.map(nodeId => {
      const node = allNodes[nodeId];
      return node ? { x: node.x, y: node.y, isPort: nodeId.startsWith('port-') } : null;
    }).filter(c => c);
    
    if (coords.length < 2) return;
    
    // Create dashed line for sea route
    const pathD = coords.map((p, i) => (i === 0 ? 'M' : 'L') + p.x + ' ' + p.y).join(' ');
    
    // Shadow
    const shadowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    shadowPath.setAttribute('d', pathD);
    shadowPath.setAttribute('stroke', 'rgba(0,0,0,0.5)');
    shadowPath.setAttribute('stroke-width', '0.6');
    shadowPath.setAttribute('fill', 'none');
    shadowPath.setAttribute('stroke-dasharray', '1,0.5');
    svg.appendChild(shadowPath);
    
    // Main sea route (blue dashed)
    const routePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    routePath.setAttribute('d', pathD);
    routePath.setAttribute('stroke', '#1e90ff');
    routePath.setAttribute('stroke-width', '0.4');
    routePath.setAttribute('fill', 'none');
    routePath.setAttribute('stroke-dasharray', '1,0.5');
    routePath.setAttribute('stroke-linecap', 'round');
    svg.appendChild(routePath);
    
    // Add port markers
    coords.forEach(p => {
      if (p.isPort) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', p.x);
        circle.setAttribute('cy', p.y);
        circle.setAttribute('r', '0.6');
        circle.setAttribute('fill', '#1e90ff');
        circle.setAttribute('stroke', 'white');
        circle.setAttribute('stroke-width', '0.15');
        svg.appendChild(circle);
      }
    });
    
    mapWrapper.appendChild(svg);
  }

  // ========================================
  // ROUTE DRAWING ON MAP
  // ========================================
  function drawRouteOnMap(pathResults) {
    // Clear existing route
    clearRouteFromMap();
    
    if (!pathResults || pathResults.length === 0) return;
    if (!mapWrapper) return;
    
    // Create SVG overlay for the route
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'route-overlay';
    svg.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5;';
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    
    // Collect all coordinates from all path segments
    const allCoords = [];
    const nodePositions = []; // Track settlement/junction positions for markers
    
    pathResults.forEach((pathResult, segmentIdx) => {
      // Use ROAD_NETWORK.getPathCoordinates if available
      if (typeof ROAD_NETWORK !== 'undefined' && ROAD_NETWORK.getPathCoordinates) {
        const coords = ROAD_NETWORK.getPathCoordinates(pathResult);
        coords.forEach((coord, idx) => {
          // Avoid duplicate points at segment junctions
          if (segmentIdx > 0 && idx === 0 && allCoords.length > 0) {
            const last = allCoords[allCoords.length - 1];
            if (Math.abs(last.x - coord.x) < 0.1 && Math.abs(last.y - coord.y) < 0.1) {
              return; // Skip duplicate
            }
          }
          allCoords.push(coord);
          if (coord.isNode) {
            nodePositions.push({ x: coord.x, y: coord.y, nodeId: coord.nodeId });
          }
        });
      } else {
        // Fallback: just use settlement coordinates
        const path = pathResult.path || [];
        path.forEach((nodeId, idx) => {
          let coords = null;
          if (ROAD_NETWORK && ROAD_NETWORK.settlements && ROAD_NETWORK.settlements[nodeId]) {
            coords = ROAD_NETWORK.settlements[nodeId];
          } else {
            const found = travelSettlements.find(s => s.id === nodeId);
            if (found) coords = { x: found.x, y: found.y };
          }
          if (coords) {
            // Avoid duplicates at junctions
            if (segmentIdx > 0 && idx === 0 && allCoords.length > 0) {
              const last = allCoords[allCoords.length - 1];
              if (Math.abs(last.x - coords.x) < 0.1 && Math.abs(last.y - coords.y) < 0.1) {
                return;
              }
            }
            allCoords.push({ x: coords.x, y: coords.y, isNode: true, nodeId: nodeId });
            nodePositions.push({ x: coords.x, y: coords.y, nodeId: nodeId });
          }
        });
      }
    });
    
    if (allCoords.length < 2) return;
    
    // Create path element using all coordinates (including waypoints)
    const pathD = allCoords.map((p, i) => 
      (i === 0 ? 'M' : 'L') + p.x + ' ' + p.y
    ).join(' ');
    
    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('d', pathD);
    pathEl.setAttribute('stroke', '#00d4ff');
    pathEl.setAttribute('stroke-width', '0.4');
    pathEl.setAttribute('fill', 'none');
    pathEl.setAttribute('stroke-linecap', 'round');
    pathEl.setAttribute('stroke-linejoin', 'round');
    pathEl.setAttribute('stroke-dasharray', '1,0.5');
    pathEl.classList.add('route-line');
    
    svg.appendChild(pathEl);
    
    // Add markers only at settlement/junction nodes (not waypoints)
    nodePositions.forEach((p, i) => {
      // Skip junction nodes (they have isJunction flag)
      const settlement = ROAD_NETWORK && ROAD_NETWORK.settlements && ROAD_NETWORK.settlements[p.nodeId];
      if (settlement && settlement.isJunction) return;
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', p.x);
      circle.setAttribute('cy', p.y);
      circle.setAttribute('r', '0.6');
      circle.setAttribute('fill', i === 0 ? '#4caf50' : (i === nodePositions.length - 1 ? '#e94560' : '#00d4ff'));
      circle.setAttribute('stroke', '#ffffff');
      circle.setAttribute('stroke-width', '0.15');
      circle.classList.add('route-marker');
      svg.appendChild(circle);
    });
    
    mapWrapper.appendChild(svg);
  }
  
  function clearRouteFromMap() {
    const existingRoute = document.getElementById('route-overlay');
    if (existingRoute) {
      existingRoute.remove();
    }
  }

  // ========================================
  // REGION TABS
  // ========================================
  function setupRegionTabs() {
    const tabs = document.querySelectorAll('.region-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const kingdom = tab.dataset.kingdom;
        if (kingdom === currentKingdom) return;
        
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentKingdom = kingdom;
        
        closePanel();
        renderSettlements();
        updateSettlementList();
        focusOnKingdom(kingdom);
      });
    });
  }

  // ========================================
  // FOCUS ON KINGDOM
  // ========================================
  function focusOnKingdom(kingdomId) {
    // If "all", reset to full world view
    if (kingdomId === 'all') {
      resetView();
      return;
    }
    
    const kingdom = KINGDOMS[kingdomId];
    if (!kingdom || !kingdom.bounds || !mapContainer) return;

    const bounds = kingdom.bounds;
    const containerRect = mapContainer.getBoundingClientRect();
    
    // Calculate the center of the kingdom bounds
    const centerX = (bounds.x1 + bounds.x2) / 2;
    const centerY = (bounds.y1 + bounds.y2) / 2;
    
    // Calculate the size of the kingdom region
    const boundsWidth = bounds.x2 - bounds.x1;
    const boundsHeight = bounds.y2 - bounds.y1;
    
    // Calculate scale to fit the kingdom with some padding
    const padding = 0.15; // 15% padding
    const scaleX = containerRect.width / (containerRect.width * (boundsWidth / 100) * (1 + padding));
    const scaleY = containerRect.height / (containerRect.height * (boundsHeight / 100) * (1 + padding));
    
    // Use the smaller scale to ensure the kingdom fits
    mapScale = Math.min(scaleX, scaleY, 2.5); // Cap at 2.5x zoom
    mapScale = Math.max(mapScale, 0.8); // Minimum 0.8x zoom
    
    // Calculate pan to center the kingdom
    // The map is positioned from its center, so we need to offset
    const mapWidth = mapImage ? mapImage.naturalWidth || mapImage.width : containerRect.width;
    const mapHeight = mapImage ? mapImage.naturalHeight || mapImage.height : containerRect.height;
    
    // Convert percentage center to pixel offset from map center
    const offsetX = (50 - centerX) / 100 * containerRect.width * mapScale;
    const offsetY = (50 - centerY) / 100 * containerRect.height * mapScale;
    
    mapX = offsetX;
    mapY = offsetY;
    
    updateMapTransform();
    updateZoomDisplay();
  }
  
  // Focus on a specific settlement (zoom and center)
  function centerOnSettlement(settlement) {
    if (!settlement || !mapContainer) return;
    
    // Marker positions are percentages of the image, whose size varies with the viewport.
    mapScale = 1.8;
    mapX = (50 - settlement.x) / 100 * mapWrapper.offsetWidth * mapScale;
    mapY = (50 - settlement.y) / 100 * mapWrapper.offsetHeight * mapScale;

    updateMapTransform();
    updateZoomDisplay();
  }

  // ========================================
  // MOBILE MENU
  // ========================================
  function setupMobileMenu() {
    const fab = document.getElementById('mobile-menu-fab');
    const menu = document.getElementById('mobile-map-menu');
    const overlay = document.getElementById('mobile-map-menu-overlay');
    const closeBtn = document.getElementById('menu-close');
    
    if (!fab || !menu || !overlay) return;
    
    function toggleMenu() {
      menu.classList.toggle('active');
      overlay.classList.toggle('active');
    }
    
    fab.addEventListener('click', toggleMenu);
    closeBtn.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', toggleMenu);
    
    // Menu Actions
    
    // Zoom Controls
    document.getElementById('menu-zoom-in')?.addEventListener('click', () => {
      zoom(0.2);
    });
    
    document.getElementById('menu-zoom-out')?.addEventListener('click', () => {
      zoom(-0.2);
    });
    
    document.getElementById('menu-reset')?.addEventListener('click', () => {
      resetView();
      toggleMenu();
    });
    
    document.getElementById('menu-fullscreen')?.addEventListener('click', () => {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        document.documentElement.requestFullscreen();
      }
      toggleMenu();
    });
    
    // Travel Calculator
    document.getElementById('menu-travel-calc')?.addEventListener('click', () => {
      const calc = document.getElementById('travel-calculator');
      if (calc) {
        calc.classList.add('active');
        calc.classList.remove('minimized');
        // Ensure body is expanded
        const body = document.getElementById('calc-body');
        if (body) body.classList.remove('collapsed');
      }
      toggleMenu();
    });
    
    // Settlements List
    document.getElementById('menu-settlements')?.addEventListener('click', () => {
      const list = document.getElementById('settlement-list-container');
      if (list) list.classList.add('open');
      toggleMenu();
    });
    
    // Legend
    document.getElementById('menu-legend')?.addEventListener('click', () => {
      const legendContainer = document.getElementById('mobile-legend-container');
      if (legendContainer) legendContainer.classList.add('open');
      toggleMenu();
    });
    
    // Close buttons for settlement list and legend
    document.getElementById('settlement-list-close')?.addEventListener('click', () => {
      const list = document.getElementById('settlement-list-container');
      if (list) list.classList.remove('open');
    });
    
    document.getElementById('mobile-legend-close')?.addEventListener('click', () => {
      const legendContainer = document.getElementById('mobile-legend-container');
      if (legendContainer) legendContainer.classList.remove('open');
    });
  }

  // ========================================
  // MAP CONTROLS (Zoom, Pan)
  // ========================================
  function setupMapControls() {
    const zoomIn = document.getElementById('map-zoom-in');
    const zoomOut = document.getElementById('map-zoom-out');
    const zoomReset = document.getElementById('map-zoom-reset');
    
    // Create Home button if it isn't in the HTML
    let homeBtn = document.getElementById('map-home');
    if (!homeBtn) {
      homeBtn = document.createElement('button');
      homeBtn.className = 'map-control-btn';
      homeBtn.id = 'map-home';
      homeBtn.title = 'Home';
      homeBtn.innerHTML = '<i class="fa-solid fa-house"></i>';

      // Add it to the controls (append at the end)
      document.querySelector('.map-controls')?.appendChild(homeBtn);
    }

    // Go back to site base when clicked
    homeBtn?.addEventListener('click', () => {
      window.location.href = '/';
    });


    if (zoomIn) zoomIn.addEventListener('click', () => zoom(0.2));
    if (zoomOut) zoomOut.addEventListener('click', () => zoom(-0.2));
    if (zoomReset) zoomReset.addEventListener('click', resetView);
    

    // Mouse wheel zoom
    if (mapContainer) {
      mapContainer.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        zoom(delta);
      }, { passive: false });
    }
  }

  function zoom(delta) {
    mapScale = Math.max(0.5, Math.min(3, mapScale + delta));
    updateMapTransform();
    updateZoomDisplay();
  }

  function resetView() {
    mapScale = 1;
    mapX = 0;
    mapY = 0;
    updateMapTransform();
    updateZoomDisplay();
  }

  function updateMapTransform() {
    if (mapWrapper) {
      mapWrapper.style.transform = `translate(${mapX}px, ${mapY}px) scale(${mapScale})`;
    }
  }

  function updateZoomDisplay() {
    const display = document.getElementById('zoom-level');
    if (display) {
      display.textContent = Math.round(mapScale * 100) + '%';
    }
  }

  // ========================================
  // MAP INTERACTION (Pan/Drag)
  // ========================================
  function setupMapInteraction() {
    if (!mapContainer) return;

    mapContainer.addEventListener('mousedown', startDrag);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', endDrag);

    // Touch support
    mapContainer.addEventListener('touchstart', startDrag, { passive: false });
    document.addEventListener('touchmove', drag, { passive: false });
    document.addEventListener('touchend', endDrag);
  }

  function startDrag(e) {
    if (e.target.closest('.settlement-marker') || e.target.closest('.map-control-btn')) return;
    
    isDragging = true;
    mapWrapper?.classList.add('dragging');
    
    const point = e.touches ? e.touches[0] : e;
    dragStartX = point.clientX - mapX;
    dragStartY = point.clientY - mapY;
    
    if (e.type === 'touchstart') e.preventDefault();
  }

  function drag(e) {
    if (!isDragging) return;
    
    const point = e.touches ? e.touches[0] : e;
    mapX = point.clientX - dragStartX;
    mapY = point.clientY - dragStartY;
    
    updateMapTransform();
    if (e.type === 'touchmove') e.preventDefault();
  }

  function endDrag() {
    isDragging = false;
    mapWrapper?.classList.remove('dragging');
  }

  // ========================================
  // SETTLEMENT MARKERS
  // ========================================
  function renderSettlements() {
    // Remove existing markers
    document.querySelectorAll('.settlement-marker').forEach(m => m.remove());

    if (!mapWrapper) return;

    let allSettlements = [];
    
    if (currentKingdom === 'all') {
      // Show all settlements from all kingdoms
      Object.keys(SETTLEMENTS).forEach(kingdomId => {
        const kingdomData = SETTLEMENTS[kingdomId];
        if (!kingdomData) return;
        
        const settlements = [
          ...(kingdomData.capitals || []),
          ...(kingdomData.largeCities || []),
          ...(kingdomData.mediumCities || []),
          ...(kingdomData.towns || []),
          ...(kingdomData.villages || []),
          ...(kingdomData.pois || [])
        ].map(s => ({ ...s, kingdom: kingdomId }));
        
        allSettlements = allSettlements.concat(settlements);
      });
    } else {
      const kingdomData = SETTLEMENTS[currentKingdom];
      if (!kingdomData) return;

      allSettlements = [
        ...(kingdomData.capitals || []),
        ...(kingdomData.largeCities || []),
        ...(kingdomData.mediumCities || []),
        ...(kingdomData.towns || []),
        ...(kingdomData.villages || []),
        ...(kingdomData.pois || [])
      ].map(s => ({ ...s, kingdom: currentKingdom }));
    }

    allSettlements.forEach(settlement => {
      const marker = createMarker(settlement);
      mapWrapper.appendChild(marker);
    });
  }

  function createMarker(settlement) {
    const marker = document.createElement('div');
    marker.className = 'settlement-marker';
    marker.style.left = settlement.x + '%';
    marker.style.top = settlement.y + '%';
    marker.dataset.id = settlement.id;

    const dot = document.createElement('div');
    dot.className = `marker-dot ${settlement.type}`;
    marker.appendChild(dot);

    const label = document.createElement('div');
    label.className = 'marker-label';
    label.textContent = settlement.name;
    marker.appendChild(label);

    marker.addEventListener('click', (e) => {
      e.stopPropagation();
      selectSettlement(settlement);
    });

    return marker;
  }

  // ========================================
  // SETTLEMENT LIST (Sidebar/Mobile)
  // ========================================
  function updateSettlementList() {
    const list = document.getElementById('settlement-list');
    if (!list) return;

    let allSettlements = [];
    
    if (currentKingdom === 'all') {
      // Show all settlements from all kingdoms
      Object.keys(SETTLEMENTS).forEach(kingdomId => {
        const kingdomData = SETTLEMENTS[kingdomId];
        if (!kingdomData) return;
        
        const settlements = [
          ...(kingdomData.capitals || []),
          ...(kingdomData.largeCities || []),
          ...(kingdomData.mediumCities || []),
          ...(kingdomData.towns || []),
          ...(kingdomData.villages || [])
        ].map(s => ({ ...s, kingdom: kingdomId }));
        
        allSettlements = allSettlements.concat(settlements);
      });
    } else {
      const kingdomData = SETTLEMENTS[currentKingdom];
      if (!kingdomData) return;

      allSettlements = [
        ...(kingdomData.capitals || []),
        ...(kingdomData.largeCities || []),
        ...(kingdomData.mediumCities || []),
        ...(kingdomData.towns || []),
        ...(kingdomData.villages || [])
      ].map(s => ({ ...s, kingdom: currentKingdom }));
    }

    list.innerHTML = allSettlements.map(s => `
      <div class="settlement-list-item" data-id="${s.id}" data-kingdom="${s.kingdom}">
        <div class="marker-dot ${s.type}"></div>
        <div class="settlement-list-info">
          <div class="settlement-list-name">${s.name}</div>
          <div class="settlement-list-type">${formatType(s.type)}${currentKingdom === 'all' ? ' • ' + KINGDOMS[s.kingdom].name : ''} • Pop: ${formatNumber(s.population)}</div>
        </div>
        <i class="fas fa-chevron-right" style="color: var(--text-muted);"></i>
      </div>
    `).join('');

    list.querySelectorAll('.settlement-list-item').forEach(item => {
      item.addEventListener('click', () => {
        const settlement = allSettlements.find(s => s.id === item.dataset.id);
        if (settlement) selectSettlement(settlement);
      });
    });
  }

  // ========================================
  // SETTLEMENT PANEL
  // ========================================
  function selectSettlement(settlement) {
    currentSettlement = settlement;

    // Update marker states
    document.querySelectorAll('.settlement-marker').forEach(m => {
      m.classList.toggle('active', m.dataset.id === settlement.id);
    });

    // Zoom to the settlement
    centerOnSettlement(settlement);

    // Update panel content
    updatePanel(settlement);
    openPanel();
  }

  function updatePanel(settlement) {
    if (!settlementPanel) return;

    const titleEl = settlementPanel.querySelector('.panel-title');
    const subtitleEl = settlementPanel.querySelector('.panel-subtitle');
    const contentEl = settlementPanel.querySelector('.panel-content');
    const linkEl = settlementPanel.querySelector('.panel-link');

    // Get kingdom name from settlement or current kingdom
    const settlementKingdom = settlement.kingdom || currentKingdom;
    const kingdomName = KINGDOMS[settlementKingdom] ? KINGDOMS[settlementKingdom].name : 'Unknown';

    if (titleEl) titleEl.textContent = settlement.name;
    if (subtitleEl) {
      subtitleEl.innerHTML = `
        <span class="panel-type-badge ${settlement.type}">${formatType(settlement.type)}</span>
        <span>${kingdomName}</span>
      `;
    }

    if (contentEl) {
      const isPOI = settlement.type === 'poi';
      const hasFile = !!settlement.file;
      
      // If no file exists yet, show minimal info
      if (!hasFile) {
        contentEl.innerHTML = `
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-map-marker-alt"></i> Location</div>
            <p class="panel-description">${settlement.name} is a ${formatType(settlement.type).toLowerCase()} in ${kingdomName}.</p>
          </div>
          <div class="panel-section" style="background: rgba(233, 69, 96, 0.1); border-radius: 8px; padding: 15px; border-left: 3px solid #e94560;">
            <div class="panel-section-title" style="color: #e94560;"><i class="fas fa-hourglass-half"></i> Coming Soon</div>
            <p class="panel-description" style="color: #aaa; font-style: italic;">Detailed lore for this location has not been written yet. Check back later!</p>
          </div>
        `;
      } else {
        contentEl.innerHTML = `
          ${!isPOI ? `
          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-chart-bar"></i> Statistics</div>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-value">${formatNumber(settlement.population)}</div>
                <div class="stat-label">Population</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${formatType(settlement.type)}</div>
                <div class="stat-label">Type</div>
              </div>
            </div>
          </div>

          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-star"></i> Ratings</div>
            <div class="rating-row">
              <span class="rating-label">Wealth</span>
              ${renderStars(settlement.wealth)}
            </div>
            <div class="rating-row">
              <span class="rating-label">Military</span>
              ${renderStars(settlement.military)}
            </div>
            <div class="rating-row">
              <span class="rating-label">Happiness</span>
              ${renderStars(settlement.happiness)}
            </div>
          </div>

          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-crown"></i> Leadership</div>
            <div class="leader-card">
              <div class="leader-avatar"><i class="fas fa-user"></i></div>
              <div class="leader-info">
                <div class="leader-name">${settlement.leader}</div>
                <div class="leader-title">${settlement.leaderTitle}</div>
              </div>
            </div>
          </div>
          ` : ''}

          <div class="panel-section">
            <div class="panel-section-title"><i class="fas fa-scroll"></i> Description</div>
            <p class="panel-description">${settlement.description}</p>
          </div>
        `;
      }
    }

    if (linkEl) {
      if (settlement.file) {
        linkEl.style.display = '';
        linkEl.disabled = false;
        linkEl.innerHTML = '<i class="fas fa-book-open"></i> View Full Details';
        linkEl.onclick = () => {
          // Navigate to the file using the main site's loadContent
          if (window.opener && window.opener.loadContent) {
            window.opener.loadContent(settlement.file);
          } else {
            // If standalone, redirect to main site with file parameter
            window.location.href = `index.html?file=${encodeURIComponent(settlement.file)}`;
          }
        };
      } else {
        // No file available yet
        linkEl.innerHTML = '<i class="fas fa-file-alt"></i> Lore File: N/A';
        linkEl.style.opacity = '0.5';
        linkEl.style.cursor = 'not-allowed';
        linkEl.onclick = (e) => {
          e.preventDefault();
          alert('Detailed lore for this location has not been written yet.');
        };
      }
    }
  }

  function openPanel() {
    if (settlementPanel) settlementPanel.classList.add('open');
  }

  function closePanel() {
    if (settlementPanel) settlementPanel.classList.remove('open');
    document.querySelectorAll('.settlement-marker').forEach(m => m.classList.remove('active'));
    currentSettlement = null;
  }

  // ========================================
  // UTILITIES
  // ========================================
  function formatType(type) {
    const types = {
      'capital': 'Capital',
      'large-city': 'Large City',
      'medium-city': 'Medium City',
      'town': 'Town',
      'village': 'Village',
      'poi': 'Point of Interest'
    };
    return types[type] || type;
  }

  function formatNumber(num) {
    return num == null ? '—' : num.toLocaleString('en-GB');
  }

  function renderStars(rating) {
    if (rating == null) return '<span class="rating-stars">—</span>';
    
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        stars.push('<i class="fas fa-star filled"></i>');
      } else if (rating >= i - 0.5) {
        stars.push('<i class="fas fa-star-half-alt filled"></i>');
      } else {
        stars.push('<i class="far fa-star empty"></i>');
      }
    }
    return `<div class="rating-stars">${stars.join('')}</div>`;
  }

  // ========================================
  // PUBLIC API
  // ========================================
  
  // Get all settlements as a flat array with kingdom info
  function getAllSettlements() {
    return Object.entries(SETTLEMENTS).flatMap(([kingdom, groups]) =>
      Object.values(groups).flat().map(place => ({ ...place, kingdom })));
  }

  function focusOnSettlement(place) {
    const settlement = typeof place === 'string'
      ? getAllSettlements().find(s => s.id === place) ||
        getAllSettlements().find(s => s.name.toLowerCase() === place.toLowerCase() ||
          s.file?.split('/').pop().toLowerCase() === place.toLowerCase() + '.md')
      : place;
    if (!settlement) return;
    if (settlement.kingdom && currentKingdom !== 'all' && settlement.kingdom !== currentKingdom) {
      document.querySelector('.region-tab[data-kingdom="' + settlement.kingdom + '"]')?.click();
    }
    selectSettlement(settlement);
  }

  function checkURLParams() {
    const name = new URLSearchParams(location.search).get('settlement');
    if (!name || !mapImage) return;
    if (mapImage.complete) focusOnSettlement(name);
    else mapImage.addEventListener('load', () => focusOnSettlement(name), { once: true });
  }

  return {
    init,
    closePanel,
    focusOnKingdom,
    focusOnSettlement,
    getAllSettlements,
    getKingdoms: () => KINGDOMS,
    getSettlements: () => SETTLEMENTS,
    getCurrentKingdom: () => currentKingdom,
    getCurrentSettlement: () => currentSettlement,
    checkURLParams,
    resetView: () => {
      mapScale = 1;
      mapX = 0;
      mapY = 0;
      updateMapTransform();
      updateZoomDisplay();
    }
  };

})();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  MapModule.init();
  MapModule.checkURLParams();
});
