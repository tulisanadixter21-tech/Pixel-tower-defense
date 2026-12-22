export const MATERIALS = {
  evo_crystal_basic: {
    id: 'evo_crystal_basic',
    name: 'Spirit Crystal',
    category: 'Crystal',
    rarity: 'Rare',
    color: '#38bdf8',
    shape: 'crystal',
    description: 'Fundamental awakening crystal used for Rare and Epic evolutions.',
    farmStages: ['story_soul_1', 'story_chakra_1', 'legend_soul_1']
  },
  evo_crystal_star: {
    id: 'evo_crystal_star',
    name: 'Starlight Prism',
    category: 'Crystal',
    rarity: 'Epic',
    color: '#c084fc',
    shape: 'crystal',
    description: 'Refined prism required to ascend units to Legendary rank.',
    farmStages: ['legend_soul_1', 'legend_chakra_1', 'legend_curses_1']
  },
  evo_crystal_celestial: {
    id: 'evo_crystal_celestial',
    name: 'Celestial Core',
    category: 'Crystal',
    rarity: 'God',
    color: '#fef08a',
    shape: 'core',
    description: 'Radiant divine core needed for Legendary-to-God ascensions.',
    farmStages: ['legend_soul_2', 'legend_curses_2', 'raid_sukuna']
  },
  soul_essence: {
    id: 'soul_essence',
    name: 'Reiatsu Essence',
    category: 'Anime Relic',
    rarity: 'Epic',
    color: '#22d3ee',
    shape: 'orb',
    description: 'Condensed spiritual energy from Seireitei and Hueco Mundo.',
    farmStages: ['story_soul_5', 'legend_soul_1', 'legend_soul_2']
  },
  chakra_scroll: {
    id: 'chakra_scroll',
    name: 'Sage Scroll',
    category: 'Anime Relic',
    rarity: 'Epic',
    color: '#fb923c',
    shape: 'scroll',
    description: 'Forbidden shinobi scroll containing sage and tailed-beast arts.',
    farmStages: ['story_chakra_5', 'legend_chakra_1', 'legend_chakra_2']
  },
  cursed_finger: {
    id: 'cursed_finger',
    name: 'Cursed Talisman',
    category: 'Anime Relic',
    rarity: 'Epic',
    color: '#a855f7',
    shape: 'scroll',
    description: 'Sealed high-grade talisman radiating dense cursed energy.',
    farmStages: ['story_curses_5', 'legend_curses_1', 'legend_curses_2']
  },
  haki_logia: {
    id: 'haki_logia',
    name: 'Conqueror Amber',
    category: 'Anime Relic',
    rarity: 'Epic',
    color: '#facc15',
    shape: 'core',
    description: 'Crystallized supreme king haki forged in New World battles.',
    farmStages: ['story_pirates_5', 'legend_pirates_1', 'legend_pirates_2']
  },
  nichirin_ore: {
    id: 'nichirin_ore',
    name: 'Scarlet Sun Ore',
    category: 'Anime Relic',
    rarity: 'Epic',
    color: '#34d399',
    shape: 'crystal',
    description: 'Sunlight-infused ore used to forge Hashira-grade blades.',
    farmStages: ['story_demon_5', 'legend_demon_1', 'legend_demon_2']
  },
  boss_hueco_core: {
    id: 'boss_hueco_core',
    name: 'Hogyoku Shard',
    category: 'Boss Drop',
    rarity: 'Mythic',
    color: '#2dd4bf',
    shape: 'core',
    description: 'Drops from Hueco Legend Boss & Aizen Raid.',
    farmStages: ['legend_soul_2', 'raid_aizen']
  },
  boss_rinne_eye: {
    id: 'boss_rinne_eye',
    name: 'Rinnegan Jewel',
    category: 'Boss Drop',
    rarity: 'Mythic',
    color: '#c084fc',
    shape: 'core',
    description: 'Drops from Final Valley Legend Boss & Madara Raid.',
    farmStages: ['legend_chakra_2', 'raid_madara']
  },
  boss_shrine_seal: {
    id: 'boss_shrine_seal',
    name: 'Shrine Relic',
    category: 'Boss Drop',
    rarity: 'Mythic',
    color: '#f43f5e',
    shape: 'core',
    description: 'Drops from Shibuya Legend Boss & Sukuna Raid.',
    farmStages: ['legend_curses_2', 'raid_sukuna']
  },
  boss_dragon_scale: {
    id: 'boss_dragon_scale',
    name: 'Azure Dragon Scale',
    category: 'Boss Drop',
    rarity: 'Mythic',
    color: '#38bdf8',
    shape: 'core',
    description: 'Drops from Onigashima Legend Boss & Kaido Raid.',
    farmStages: ['legend_pirates_2', 'raid_kaido']
  },
  boss_sun_crest: {
    id: 'boss_sun_crest',
    name: 'Solar Hinokami Crest',
    category: 'Boss Drop',
    rarity: 'Mythic',
    color: '#fb923c',
    shape: 'core',
    description: 'Drops from Infinity Castle Legend Boss & Raids.',
    farmStages: ['legend_demon_2', 'raid_sukuna']
  },
  raid_transcendent_gem: {
    id: 'raid_transcendent_gem',
    name: 'Transcendent Soul Gem',
    category: 'Raid Material',
    rarity: 'God',
    color: '#fef08a',
    shape: 'core',
    description: 'Ultra-rare Raid Boss trophy required for Secret and God awakenings.',
    farmStages: ['raid_aizen', 'raid_madara', 'raid_sukuna', 'raid_kaido']
  }
};

export function getFragmentId(unitId) {
  return `frag_${unitId}`;
}
