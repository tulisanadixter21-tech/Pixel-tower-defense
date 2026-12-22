export const RARITIES = {
  Rare: {
    name: 'Rare',
    order: 1,
    color: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.35)',
    statMult: 1.0,
    maxTowerTier: 3,
    attackIntervalMult: 1.0,
    maxPlaced: 4,
    summonWeight: 62,
    dupFragments: 5
  },
  Epic: {
    name: 'Epic',
    order: 2,
    color: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.45)',
    statMult: 1.28,
    maxTowerTier: 4,
    attackIntervalMult: 1.5,
    maxPlaced: 3,
    summonWeight: 26,
    dupFragments: 10
  },
  Legendary: {
    name: 'Legendary',
    order: 3,
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.55)',
    statMult: 1.65,
    maxTowerTier: 5,
    attackIntervalMult: 2.2,
    maxPlaced: 2,
    summonWeight: 9,
    dupFragments: 20
  },
  Mythic: {
    name: 'Mythic',
    order: 4,
    color: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.65)',
    statMult: 2.15,
    maxTowerTier: 6,
    attackIntervalMult: 3.5,
    maxPlaced: 2,
    summonWeight: 2.4,
    dupFragments: 35
  },
  Secret: {
    name: 'Secret',
    order: 5,
    color: '#2dd4bf',
    glow: 'rgba(45, 212, 191, 0.75)',
    statMult: 2.65,
    maxTowerTier: 7,
    attackIntervalMult: 5.2,
    maxPlaced: 1,
    summonWeight: 0.4,
    dupFragments: 50
  },
  God: {
    name: 'God',
    order: 6,
    color: '#fef08a',
    glow: 'rgba(254, 240, 138, 0.85)',
    statMult: 3.35,
    damageMult: 1.25,
    maxTowerTier: 8,
    attackIntervalMult: 7.0,
    maxPlaced: 1,
    summonWeight: 0.2,
    dupFragments: 75
  }
};

export const ANIMES = {
  soul_blade: {
    id: 'soul_blade',
    name: 'Soul Blade',
    subtitle: 'Seireitei & Hueco Realms',
    accent: '#38bdf8',
    bgTint: '#0d1b2a',
    description: 'Spiritual swordsmen, frost maidens, and transcendent Soul Reapers.'
  },
  crimson_chakra: {
    id: 'crimson_chakra',
    name: 'Crimson Chakra',
    subtitle: 'Hidden Shinobi Valleys',
    accent: '#fb923c',
    bgTint: '#1f140e',
    description: 'Elemental ninjutsu, ocular genjutsu, and tailed-beast avatars.'
  },
  domain_curses: {
    id: 'domain_curses',
    name: 'Domain Curses',
    subtitle: 'Shibuya Cursed Academy',
    accent: '#a855f7',
    bgTint: '#160f29',
    description: 'Limitless sorcerers, black flash brawlers, and malevolent domains.'
  },
  grand_pirates: {
    id: 'grand_pirates',
    name: 'Grand Pirates',
    subtitle: 'New World Seas',
    accent: '#facc15',
    bgTint: '#0f1f2c',
    description: 'Devil fruit captains, three-sword masters, and sea emperors.'
  },
  demon_corps: {
    id: 'demon_corps',
    name: 'Demon Corps',
    subtitle: 'Wisteria & Infinity Castle',
    accent: '#34d399',
    bgTint: '#121c19',
    description: 'Breathing-style slayers, Hashira pillars, and solar blade legends.'
  }
};
