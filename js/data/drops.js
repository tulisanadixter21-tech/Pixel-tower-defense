// Configurable Stage Drop Tables
// Used by rewardSystem and shown to players in Stage Briefings.

export const DROP_TABLES = {
  story_soul: [
    { itemId: 'evo_crystal_basic', rate: 0.72, min: 1, max: 2 },
    { itemId: 'soul_essence', rate: 0.35, min: 1, max: 1 },
    { itemId: 'frag_rukia', rate: 0.45, min: 2, max: 4 },
    { itemId: 'frag_uryu', rate: 0.4, min: 2, max: 4 },
    { itemId: 'frag_ichigo', rate: 0.25, min: 1, max: 3 }
  ],
  story_chakra: [
    { itemId: 'evo_crystal_basic', rate: 0.72, min: 1, max: 2 },
    { itemId: 'chakra_scroll', rate: 0.35, min: 1, max: 1 },
    { itemId: 'frag_sakura', rate: 0.45, min: 2, max: 4 },
    { itemId: 'frag_kakashi', rate: 0.35, min: 2, max: 3 },
    { itemId: 'frag_naruto', rate: 0.22, min: 1, max: 2 }
  ],
  story_curses: [
    { itemId: 'evo_crystal_basic', rate: 0.75, min: 1, max: 2 },
    { itemId: 'cursed_finger', rate: 0.35, min: 1, max: 1 },
    { itemId: 'frag_nobara', rate: 0.45, min: 2, max: 4 },
    { itemId: 'frag_yuji', rate: 0.42, min: 2, max: 4 },
    { itemId: 'frag_gojo', rate: 0.2, min: 1, max: 2 }
  ],
  story_pirates: [
    { itemId: 'evo_crystal_basic', rate: 0.75, min: 1, max: 2 },
    { itemId: 'haki_logia', rate: 0.35, min: 1, max: 1 },
    { itemId: 'frag_nami', rate: 0.45, min: 2, max: 4 },
    { itemId: 'frag_zoro', rate: 0.35, min: 2, max: 3 },
    { itemId: 'frag_luffy', rate: 0.2, min: 1, max: 2 }
  ],
  story_demon: [
    { itemId: 'evo_crystal_basic', rate: 0.75, min: 1, max: 2 },
    { itemId: 'nichirin_ore', rate: 0.35, min: 1, max: 1 },
    { itemId: 'frag_shinobu', rate: 0.45, min: 2, max: 4 },
    { itemId: 'frag_zenitsu', rate: 0.38, min: 2, max: 3 },
    { itemId: 'frag_tanjiro', rate: 0.35, min: 2, max: 3 }
  ],

  // Legend Farming Tables
  legend_soul_1: [
    { itemId: 'evo_crystal_basic', rate: 0.9, min: 2, max: 3 },
    { itemId: 'evo_crystal_star', rate: 0.65, min: 1, max: 2 },
    { itemId: 'soul_essence', rate: 0.8, min: 2, max: 3 },
    { itemId: 'frag_ichigo', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_byakuya', rate: 0.4, min: 2, max: 4 }
  ],
  legend_soul_2: [
    { itemId: 'evo_crystal_star', rate: 0.85, min: 2, max: 3 },
    { itemId: 'evo_crystal_celestial', rate: 0.45, min: 1, max: 1 },
    { itemId: 'soul_essence', rate: 0.95, min: 2, max: 4 },
    { itemId: 'boss_hueco_core', rate: 0.65, min: 1, max: 2 },
    { itemId: 'frag_byakuya', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_ichigo', rate: 0.55, min: 3, max: 5 }
  ],
  legend_chakra_1: [
    { itemId: 'evo_crystal_basic', rate: 0.9, min: 2, max: 3 },
    { itemId: 'evo_crystal_star', rate: 0.65, min: 1, max: 2 },
    { itemId: 'chakra_scroll', rate: 0.8, min: 2, max: 3 },
    { itemId: 'frag_kakashi', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_sasuke', rate: 0.42, min: 2, max: 4 }
  ],
  legend_chakra_2: [
    { itemId: 'evo_crystal_star', rate: 0.85, min: 2, max: 3 },
    { itemId: 'evo_crystal_celestial', rate: 0.42, min: 1, max: 1 },
    { itemId: 'chakra_scroll', rate: 0.95, min: 2, max: 4 },
    { itemId: 'boss_rinne_eye', rate: 0.65, min: 1, max: 2 },
    { itemId: 'frag_naruto', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_sasuke', rate: 0.55, min: 3, max: 5 }
  ],
  legend_curses_1: [
    { itemId: 'evo_crystal_basic', rate: 0.9, min: 2, max: 3 },
    { itemId: 'evo_crystal_star', rate: 0.65, min: 1, max: 2 },
    { itemId: 'cursed_finger', rate: 0.8, min: 2, max: 3 },
    { itemId: 'frag_yuji', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_megumi', rate: 0.45, min: 2, max: 4 }
  ],
  legend_curses_2: [
    { itemId: 'evo_crystal_star', rate: 0.85, min: 2, max: 3 },
    { itemId: 'evo_crystal_celestial', rate: 0.48, min: 1, max: 1 },
    { itemId: 'cursed_finger', rate: 0.95, min: 2, max: 4 },
    { itemId: 'boss_shrine_seal', rate: 0.65, min: 1, max: 2 },
    { itemId: 'frag_gojo', rate: 0.55, min: 3, max: 5 }
  ],
  legend_pirates_1: [
    { itemId: 'evo_crystal_basic', rate: 0.9, min: 2, max: 3 },
    { itemId: 'evo_crystal_star', rate: 0.65, min: 1, max: 2 },
    { itemId: 'haki_logia', rate: 0.8, min: 2, max: 3 },
    { itemId: 'frag_nami', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_zoro', rate: 0.48, min: 2, max: 4 }
  ],
  legend_pirates_2: [
    { itemId: 'evo_crystal_star', rate: 0.85, min: 2, max: 3 },
    { itemId: 'evo_crystal_celestial', rate: 0.45, min: 1, max: 1 },
    { itemId: 'haki_logia', rate: 0.95, min: 2, max: 4 },
    { itemId: 'boss_dragon_scale', rate: 0.65, min: 1, max: 2 },
    { itemId: 'frag_luffy', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_law', rate: 0.45, min: 2, max: 4 }
  ],
  legend_demon_1: [
    { itemId: 'evo_crystal_basic', rate: 0.9, min: 2, max: 3 },
    { itemId: 'evo_crystal_star', rate: 0.65, min: 1, max: 2 },
    { itemId: 'nichirin_ore', rate: 0.8, min: 2, max: 3 },
    { itemId: 'frag_tanjiro', rate: 0.55, min: 3, max: 5 },
    { itemId: 'frag_zenitsu', rate: 0.5, min: 2, max: 4 }
  ],
  legend_demon_2: [
    { itemId: 'evo_crystal_star', rate: 0.85, min: 2, max: 3 },
    { itemId: 'evo_crystal_celestial', rate: 0.45, min: 1, max: 1 },
    { itemId: 'nichirin_ore', rate: 0.95, min: 2, max: 4 },
    { itemId: 'boss_sun_crest', rate: 0.65, min: 1, max: 2 },
    { itemId: 'frag_rengoku', rate: 0.5, min: 2, max: 4 },
    { itemId: 'frag_tanjiro', rate: 0.55, min: 3, max: 5 }
  ],

  // Raid Tables (include Exclusive Unit drops!)
  raid_aizen: [
    { itemId: 'boss_hueco_core', rate: 1.0, min: 2, max: 3 },
    { itemId: 'raid_transcendent_gem', rate: 0.85, min: 1, max: 2 },
    { itemId: 'evo_crystal_celestial', rate: 0.65, min: 1, max: 2 },
    { itemId: 'frag_aizen', rate: 0.8, min: 4, max: 8 },
    { unitDrop: 'aizen', rate: 0.35 }
  ],
  raid_madara: [
    { itemId: 'boss_rinne_eye', rate: 1.0, min: 2, max: 3 },
    { itemId: 'raid_transcendent_gem', rate: 0.85, min: 1, max: 2 },
    { itemId: 'evo_crystal_celestial', rate: 0.7, min: 1, max: 2 },
    { itemId: 'frag_madara', rate: 0.8, min: 4, max: 8 },
    { unitDrop: 'madara', rate: 0.28 }
  ],
  raid_sukuna: [
    { itemId: 'boss_shrine_seal', rate: 1.0, min: 2, max: 3 },
    { itemId: 'raid_transcendent_gem', rate: 0.9, min: 1, max: 3 },
    { itemId: 'evo_crystal_celestial', rate: 0.75, min: 1, max: 2 },
    { itemId: 'frag_sukuna', rate: 0.8, min: 4, max: 8 },
    { unitDrop: 'sukuna', rate: 0.26 }
  ],
  raid_kaido: [
    { itemId: 'boss_dragon_scale', rate: 1.0, min: 2, max: 3 },
    { itemId: 'raid_transcendent_gem', rate: 0.88, min: 1, max: 2 },
    { itemId: 'evo_crystal_celestial', rate: 0.7, min: 1, max: 2 },
    { itemId: 'frag_kaido', rate: 0.8, min: 4, max: 8 },
    { unitDrop: 'kaido', rate: 0.3 }
  ]
};
