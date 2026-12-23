// All 25 Story Stages + 10 Legend Stages + 4 Raid Encounters = 39 Playable Stages
// Grid is 20x12 (40px tiles = 800x480 canvas). Waypoints are [col, row] tile coordinates.

export const MAP_LAYOUTS = {
  serpentine: [
    [0, 2], [5, 2], [5, 8], [10, 8], [10, 2], [15, 2], [15, 9], [19, 9]
  ],
  spiral_u: [
    [0, 5], [3, 5], [3, 2], [16, 2], [16, 9], [7, 9], [7, 5], [12, 5], [12, 7], [19, 7]
  ],
  cross_bend: [
    [2, 0], [2, 9], [8, 9], [8, 3], [14, 3], [14, 8], [19, 8]
  ],
  long_march: [
    [0, 9], [4, 9], [4, 2], [9, 2], [9, 9], [14, 9], [14, 3], [19, 3]
  ],
  fortress_loop: [
    [0, 3], [15, 3], [15, 9], [4, 9], [4, 6], [11, 6], [11, 10], [19, 10]
  ]
};

export const MAP_THEMES = {
  soul_blade: {
    ground: '#162032', groundAlt: '#1b273d', path: '#2e3e5c', pathEdge: '#475f8a', decor: '#38bdf8', motif: 'spirit', name: 'Seireitei & Hueco'
  },
  crimson_chakra: {
    ground: '#1a281d', groundAlt: '#213224', path: '#544232', pathEdge: '#785e46', decor: '#fb923c', motif: 'chakra', name: 'Shinobi Valley'
  },
  domain_curses: {
    ground: '#171326', groundAlt: '#1f1933', path: '#2d2645', pathEdge: '#584785', decor: '#a855f7', motif: 'city', name: 'Shibuya Cursed District'
  },
  grand_pirates: {
    ground: '#142636', groundAlt: '#182f42', path: '#5c462e', pathEdge: '#856542', decor: '#facc15', motif: 'ocean', name: 'Onigashima Harbor'
  },
  demon_corps: {
    ground: '#1b1621', groundAlt: '#241c2c', path: '#3f2e3e', pathEdge: '#694b66', decor: '#34d399', motif: 'wisteria', name: 'Wisteria Castle'
  }
};

const STORY_CONFIGS = [
  {
    anime: 'soul_blade', layout: 'serpentine', dropTable: 'story_soul',
    enemies: ['hollow_grunt', 'hollow_runner', 'menos_tank'], boss: 'boss_ulquiorra',
    titles: ['Hollow Sighting', 'Karakura Crossroads', 'Menos Breach', 'Seireitei Gate', 'Hueco Throne']
  },
  {
    anime: 'crimson_chakra', layout: 'long_march', dropTable: 'story_chakra',
    enemies: ['rogue_genin', 'white_zetsu', 'susanoo_guard'], boss: 'boss_pain',
    titles: ['Forest Ambush', 'Mist Bridge', 'Chunin Arena', 'Akatsuki Trail', 'Rain Village Peak']
  },
  {
    anime: 'domain_curses', layout: 'cross_bend', dropTable: 'story_curses',
    enemies: ['curse_fly', 'curse_hound', 'finger_bearer'], boss: 'boss_mahito',
    titles: ['School Barrier', 'Cursed Detention', 'Kyoto Exchange', 'Shibuya Subway', 'Domain Fracture']
  },
  {
    anime: 'grand_pirates', layout: 'spiral_u', dropTable: 'story_pirates',
    enemies: ['marine_seaman', 'cp_assassin', 'pacifista'], boss: 'boss_doffy',
    titles: ['East Blue Dock', 'Enies Lobby', 'Sabaody Grove', 'Dressrosa Plaza', 'New World Clash']
  },
  {
    anime: 'demon_corps', layout: 'fortress_loop', dropTable: 'story_demon',
    enemies: ['lower_demon', 'spider_demon', 'upper_armored'], boss: 'boss_akaza',
    titles: ['Mt. Fujikasane', 'Wisteria Trail', 'Natagumo Web', 'Mugen Train', 'Infinity Corridor']
  }
];

export const STORY_STAGES = [];
STORY_CONFIGS.forEach((cfg, animeIdx) => {
  cfg.titles.forEach((title, idx) => {
    const stageNum = idx + 1;
    const globalTier = animeIdx * 2 + stageNum;
    const hasBoss = stageNum === 5 || stageNum === 3;
    STORY_STAGES.push({
      id: `story_${cfg.anime.split('_')[0]}_${stageNum}`,
      mode: 'story',
      anime: cfg.anime,
      stageIndex: globalTier,
      stageCode: `${animeIdx + 1}-${stageNum}`,
      name: title,
      layout: cfg.layout,
      waves: 5 + Math.floor(stageNum / 2),
      recLevel: Math.max(1, globalTier * 2 - 1),
      recRarity: globalTier <= 4 ? 'Rare' : globalTier <= 8 ? 'Epic' : 'Legendary',
      enemies: cfg.enemies,
      bossId: hasBoss ? cfg.boss : null,
      dropTableId: cfg.dropTable,
      startingCash: 700 + animeIdx * 90,
      baseHp: 20,
      rewards: {
        coins: 180 + globalTier * 45,
        gems: stageNum === 5 ? 60 : 25,
        playerExp: 45 + globalTier * 15,
        unitExp: 80 + globalTier * 25,
        firstClearGems: stageNum === 5 ? 160 : 80
      }
    });
  });
});

export const LEGEND_STAGES = [
  {
    id: 'legend_soul_1', mode: 'legend', anime: 'soul_blade', stageIndex: 10, stageCode: 'L-1',
    name: 'Sokyoku Execution Hill', layout: 'spiral_u', waves: 10,
    recLevel: 12, recRarity: 'Epic', enemies: ['hollow_grunt', 'hollow_runner', 'menos_tank'],
    bossId: 'boss_ulquiorra', dropTableId: 'legend_soul_1', startingCash: 950, baseHp: 20,
    rewards: { coins: 580, gems: 45, playerExp: 130, unitExp: 240, firstClearGems: 180 }
  },
  {
    id: 'legend_soul_2', mode: 'legend', anime: 'soul_blade', stageIndex: 15, stageCode: 'L-2',
    name: 'Las Noches Dome', layout: 'fortress_loop', waves: 12,
    recLevel: 18, recRarity: 'Legendary', enemies: ['hollow_runner', 'menos_tank'],
    bossId: 'boss_ulquiorra', dropTableId: 'legend_soul_2', startingCash: 1150, baseHp: 20,
    rewards: { coins: 820, gems: 60, playerExp: 190, unitExp: 350, firstClearGems: 220 }
  },
  {
    id: 'legend_chakra_1', mode: 'legend', anime: 'crimson_chakra', stageIndex: 11, stageCode: 'L-3',
    name: 'Pain Shattered Crater', layout: 'serpentine', waves: 10,
    recLevel: 13, recRarity: 'Epic', enemies: ['rogue_genin', 'white_zetsu', 'susanoo_guard'],
    bossId: 'boss_pain', dropTableId: 'legend_chakra_1', startingCash: 980, baseHp: 20,
    rewards: { coins: 610, gems: 45, playerExp: 140, unitExp: 250, firstClearGems: 180 }
  },
  {
    id: 'legend_chakra_2', mode: 'legend', anime: 'crimson_chakra', stageIndex: 16, stageCode: 'L-4',
    name: 'Final Valley Statues', layout: 'long_march', waves: 12,
    recLevel: 20, recRarity: 'Legendary', enemies: ['white_zetsu', 'susanoo_guard'],
    bossId: 'boss_pain', dropTableId: 'legend_chakra_2', startingCash: 1200, baseHp: 20,
    rewards: { coins: 860, gems: 60, playerExp: 200, unitExp: 370, firstClearGems: 220 }
  },
  {
    id: 'legend_curses_1', mode: 'legend', anime: 'domain_curses', stageIndex: 12, stageCode: 'L-5',
    name: 'B5F Shibuya Platform', layout: 'cross_bend', waves: 10,
    recLevel: 14, recRarity: 'Epic', enemies: ['curse_fly', 'curse_hound', 'finger_bearer'],
    bossId: 'boss_mahito', dropTableId: 'legend_curses_1', startingCash: 1020, baseHp: 20,
    rewards: { coins: 640, gems: 45, playerExp: 150, unitExp: 270, firstClearGems: 180 }
  },
  {
    id: 'legend_curses_2', mode: 'legend', anime: 'domain_curses', stageIndex: 17, stageCode: 'L-6',
    name: 'Cursed Culling Colony', layout: 'spiral_u', waves: 12,
    recLevel: 21, recRarity: 'Legendary', enemies: ['curse_hound', 'finger_bearer'],
    bossId: 'boss_mahito', dropTableId: 'legend_curses_2', startingCash: 1220, baseHp: 20,
    rewards: { coins: 900, gems: 65, playerExp: 210, unitExp: 390, firstClearGems: 230 }
  },
  {
    id: 'legend_pirates_1', mode: 'legend', anime: 'grand_pirates', stageIndex: 13, stageCode: 'L-7',
    name: 'Marineford Ice Bay', layout: 'long_march', waves: 10,
    recLevel: 15, recRarity: 'Epic', enemies: ['marine_seaman', 'cp_assassin', 'pacifista'],
    bossId: 'boss_doffy', dropTableId: 'legend_pirates_1', startingCash: 1050, baseHp: 20,
    rewards: { coins: 680, gems: 50, playerExp: 160, unitExp: 290, firstClearGems: 190 }
  },
  {
    id: 'legend_pirates_2', mode: 'legend', anime: 'grand_pirates', stageIndex: 18, stageCode: 'L-8',
    name: 'Onigashima Skull Roof', layout: 'fortress_loop', waves: 12,
    recLevel: 22, recRarity: 'Legendary', enemies: ['cp_assassin', 'pacifista'],
    bossId: 'boss_doffy', dropTableId: 'legend_pirates_2', startingCash: 1260, baseHp: 20,
    rewards: { coins: 940, gems: 65, playerExp: 220, unitExp: 410, firstClearGems: 240 }
  },
  {
    id: 'legend_demon_1', mode: 'legend', anime: 'demon_corps', stageIndex: 14, stageCode: 'L-9',
    name: 'Entertainment District', layout: 'serpentine', waves: 10,
    recLevel: 16, recRarity: 'Epic', enemies: ['lower_demon', 'spider_demon', 'upper_armored'],
    bossId: 'boss_akaza', dropTableId: 'legend_demon_1', startingCash: 1080, baseHp: 20,
    rewards: { coins: 710, gems: 50, playerExp: 170, unitExp: 310, firstClearGems: 200 }
  },
  {
    id: 'legend_demon_2', mode: 'legend', anime: 'demon_corps', stageIndex: 19, stageCode: 'L-10',
    name: 'Biwa Infinity Hall', layout: 'cross_bend', waves: 12,
    recLevel: 24, recRarity: 'Legendary', enemies: ['spider_demon', 'upper_armored'],
    bossId: 'boss_akaza', dropTableId: 'legend_demon_2', startingCash: 1300, baseHp: 20,
    rewards: { coins: 980, gems: 70, playerExp: 240, unitExp: 430, firstClearGems: 250 }
  }
];

export const RAID_STAGES = [
  {
    id: 'raid_aizen', mode: 'raid', anime: 'soul_blade', stageIndex: 22, stageCode: 'R-1',
    name: 'Raid: Hueco Throne', layout: 'fortress_loop', waves: 20,
    recLevel: 22, recRarity: 'Mythic', enemies: ['hollow_runner', 'menos_tank'],
    bossId: 'raid_boss_aizen', dropTableId: 'raid_aizen', startingCash: 1450, baseHp: 25,
    exclusiveUnit: 'aizen',
    bossSummary: '3-Phase Boss: Kyoka Suigetsu blink + Black Coffin stun + Menos summons.',
    rewards: { coins: 1400, gems: 120, raidTokens: 60, playerExp: 320, unitExp: 600, firstClearGems: 350 }
  },
  {
    id: 'raid_madara', mode: 'raid', anime: 'crimson_chakra', stageIndex: 24, stageCode: 'R-2',
    name: 'Raid: Ten-Tails War', layout: 'spiral_u', waves: 20,
    recLevel: 26, recRarity: 'God', enemies: ['white_zetsu', 'susanoo_guard'],
    bossId: 'raid_boss_madara', dropTableId: 'raid_madara', startingCash: 1600, baseHp: 25,
    exclusiveUnit: 'madara',
    bossSummary: '3-Phase Boss: Susanoo Armor + Tengai Shinsei meteor tower disable + Limbo Clones.',
    rewards: { coins: 1650, gems: 140, raidTokens: 75, playerExp: 380, unitExp: 700, firstClearGems: 400 }
  },
  {
    id: 'raid_kaido', mode: 'raid', anime: 'grand_pirates', stageIndex: 25, stageCode: 'R-3',
    name: 'Raid: Azure Yonko', layout: 'long_march', waves: 20,
    recLevel: 28, recRarity: 'Secret', enemies: ['cp_assassin', 'pacifista'],
    bossId: 'raid_boss_kaido', dropTableId: 'raid_kaido', startingCash: 1650, baseHp: 25,
    exclusiveUnit: 'kaido',
    bossSummary: '3-Phase Boss: Thunder Bagua tower stun + Bolo Breath speed surge + Heavy Defense.',
    rewards: { coins: 1750, gems: 150, raidTokens: 80, playerExp: 400, unitExp: 750, firstClearGems: 420 }
  },
  {
    id: 'raid_sukuna', mode: 'raid', anime: 'domain_curses', stageIndex: 27, stageCode: 'R-4',
    name: 'Raid: Malevolent Shrine', layout: 'serpentine', waves: 20,
    recLevel: 30, recRarity: 'God', enemies: ['curse_hound', 'finger_bearer'],
    bossId: 'raid_boss_sukuna', dropTableId: 'raid_sukuna', startingCash: 1800, baseHp: 25,
    exclusiveUnit: 'sukuna',
    bossSummary: '3-Phase Boss: Malevolent Cleave slows nearby towers + Regen Barrier + World Slash.',
    rewards: { coins: 2000, gems: 180, raidTokens: 100, playerExp: 450, unitExp: 850, firstClearGems: 500 }
  }
];

export const ALL_STAGES = [...STORY_STAGES, ...LEGEND_STAGES, ...RAID_STAGES];

// Sequential Unlock Rules:
// - Story: 1-1 unlocked by default; each subsequent stage requires the previous Story stage cleared.
// - Legend: L-1 unlocks after clearing Story 1-3 (story_soul_3); L-2..L-10 require previous Legend stage.
// - Raid: R-1 (raid_aizen) unlocks after clearing Story 1-5 (story_soul_5); R-2..R-4 require previous Raid.
for (let i = 0; i < STORY_STAGES.length; i++) {
  STORY_STAGES[i].unlockReq = i === 0 ? null : STORY_STAGES[i - 1].id;
}
for (let i = 0; i < LEGEND_STAGES.length; i++) {
  LEGEND_STAGES[i].unlockReq = i === 0 ? 'story_soul_3' : LEGEND_STAGES[i - 1].id;
}
for (let i = 0; i < RAID_STAGES.length; i++) {
  RAID_STAGES[i].unlockReq = i === 0 ? 'story_soul_5' : RAID_STAGES[i - 1].id;
}

export function getStageById(stageId) {
  return ALL_STAGES.find(s => s.id === stageId) || STORY_STAGES[0];
}

export function isStageUnlocked(stage, completedStages = {}) {
  if (!stage.unlockReq) return true;
  return Boolean(completedStages[stage.unlockReq]);
}
