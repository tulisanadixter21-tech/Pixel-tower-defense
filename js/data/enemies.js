// Enemy archetypes & Boss definitions across all 5 anime worlds + 4 Multi-Phase Raid Bosses

export const ENEMIES = {
  // === SOUL BLADE ===
  hollow_grunt: {
    id: 'hollow_grunt', name: 'Lesser Hollow', kind: 'hollow', anime: 'soul_blade',
    baseHp: 95, speed: 52, defense: 2, baseDamage: 1, reward: 16,
    color: '#e2e8f0', color2: '#0f172a', eyeColor: '#facc15'
  },
  hollow_runner: {
    id: 'hollow_runner', name: 'Shriek Shrieker', kind: 'fast', anime: 'soul_blade',
    baseHp: 75, speed: 84, defense: 0, baseDamage: 1, reward: 18,
    color: '#94a3b8', color2: '#1e1b4b', eyeColor: '#38bdf8'
  },
  menos_tank: {
    id: 'menos_tank', name: 'Menos Grande', kind: 'tank', anime: 'soul_blade',
    baseHp: 280, speed: 34, defense: 14, baseDamage: 3, reward: 35,
    color: '#1e293b', color2: '#020617', eyeColor: '#ef4444'
  },
  boss_ulquiorra: {
    id: 'boss_ulquiorra', name: 'Murcielago Espada', kind: 'boss', anime: 'soul_blade', isBoss: true,
    baseHp: 1850, speed: 36, defense: 18, baseDamage: 10, reward: 220,
    color: '#f8fafc', color2: '#0f172a', eyeColor: '#22c55e', aura: '#10b981',
    bossAbilities: ['cero_dash']
  },

  // === CRIMSON CHAKRA ===
  rogue_genin: {
    id: 'rogue_genin', name: 'Rogue Shinobi', kind: 'ninja', anime: 'crimson_chakra',
    baseHp: 105, speed: 60, defense: 3, baseDamage: 1, reward: 17,
    color: '#475569', color2: '#1e293b', eyeColor: '#ef4444'
  },
  white_zetsu: {
    id: 'white_zetsu', name: 'Spore Clone', kind: 'fast', anime: 'crimson_chakra',
    baseHp: 85, speed: 88, defense: 1, baseDamage: 1, reward: 18,
    color: '#f1f5f9', color2: '#4ade80', eyeColor: '#facc15'
  },
  susanoo_guard: {
    id: 'susanoo_guard', name: 'Armored Anbu', kind: 'armored', anime: 'crimson_chakra',
    baseHp: 310, speed: 38, defense: 16, baseDamage: 3, reward: 38,
    color: '#f97316', color2: '#1e1b4b', eyeColor: '#ef4444'
  },
  boss_pain: {
    id: 'boss_pain', name: 'Deva Six-Path', kind: 'boss', anime: 'crimson_chakra', isBoss: true,
    baseHp: 2150, speed: 38, defense: 20, baseDamage: 10, reward: 240,
    color: '#fb923c', color2: '#111827', eyeColor: '#c084fc', aura: '#a855f7',
    bossAbilities: ['almighty_push']
  },

  // === DOMAIN CURSES ===
  curse_fly: {
    id: 'curse_fly', name: 'Grade-3 Curse', kind: 'curse', anime: 'domain_curses',
    baseHp: 115, speed: 55, defense: 4, baseDamage: 1, reward: 19,
    color: '#7c3aed', color2: '#1e1b4b', eyeColor: '#fb7185'
  },
  curse_hound: {
    id: 'curse_hound', name: 'Transfigured Runner', kind: 'fast', anime: 'domain_curses',
    baseHp: 90, speed: 92, defense: 1, baseDamage: 1, reward: 20,
    color: '#a855f7', color2: '#0f172a', eyeColor: '#fef08a'
  },
  finger_bearer: {
    id: 'finger_bearer', name: 'Finger Bearer', kind: 'tank', anime: 'domain_curses',
    baseHp: 360, speed: 36, defense: 20, baseDamage: 4, reward: 44,
    color: '#fbbf24', color2: '#312e81', eyeColor: '#ef4444'
  },
  boss_mahito: {
    id: 'boss_mahito', name: 'Idle Soul Curse', kind: 'boss', anime: 'domain_curses', isBoss: true,
    baseHp: 2450, speed: 40, defense: 22, baseDamage: 12, reward: 260,
    color: '#93c5fd', color2: '#1e1b4b', eyeColor: '#f43f5e', aura: '#6366f1',
    bossAbilities: ['soul_shield']
  },

  // === GRAND PIRATES ===
  marine_seaman: {
    id: 'marine_seaman', name: 'Marine Trooper', kind: 'grunt', anime: 'grand_pirates',
    baseHp: 120, speed: 54, defense: 5, baseDamage: 1, reward: 20,
    color: '#f8fafc', color2: '#1d4ed8', eyeColor: '#111827'
  },
  cp_assassin: {
    id: 'cp_assassin', name: 'Soru Agent', kind: 'fast', anime: 'grand_pirates',
    baseHp: 95, speed: 96, defense: 2, baseDamage: 1, reward: 22,
    color: '#1e293b', color2: '#020617', eyeColor: '#facc15'
  },
  pacifista: {
    id: 'pacifista', name: 'Cyborg Pacifista', kind: 'armored', anime: 'grand_pirates',
    baseHp: 400, speed: 35, defense: 24, baseDamage: 4, reward: 48,
    color: '#ef4444', color2: '#334155', eyeColor: '#38bdf8'
  },
  boss_doffy: {
    id: 'boss_doffy', name: 'Heavenly Demon', kind: 'boss', anime: 'grand_pirates', isBoss: true,
    baseHp: 2700, speed: 41, defense: 24, baseDamage: 12, reward: 280,
    color: '#f472b6', color2: '#7c2d12', eyeColor: '#facc15', aura: '#fb7185',
    bossAbilities: ['birdcage_slow']
  },

  // === DEMON CORPS ===
  lower_demon: {
    id: 'lower_demon', name: 'Night Stalker', kind: 'curse', anime: 'demon_corps',
    baseHp: 125, speed: 58, defense: 5, baseDamage: 1, reward: 21,
    color: '#34d399', color2: '#064e3b', eyeColor: '#ef4444'
  },
  spider_demon: {
    id: 'spider_demon', name: 'Thread Demon', kind: 'fast', anime: 'demon_corps',
    baseHp: 100, speed: 98, defense: 2, baseDamage: 1, reward: 23,
    color: '#e2e8f0', color2: '#4c1d95', eyeColor: '#fb7185'
  },
  upper_armored: {
    id: 'upper_armored', name: 'Blood Moon Brute', kind: 'tank', anime: 'demon_corps',
    baseHp: 430, speed: 37, defense: 25, baseDamage: 4, reward: 52,
    color: '#dc2626', color2: '#1e1b4b', eyeColor: '#fef08a'
  },
  boss_akaza: {
    id: 'boss_akaza', name: 'Destructive Compass', kind: 'boss', anime: 'demon_corps', isBoss: true,
    baseHp: 2950, speed: 44, defense: 26, baseDamage: 14, reward: 300,
    color: '#fb7185', color2: '#1e293b', eyeColor: '#38bdf8', aura: '#38bdf8',
    bossAbilities: ['regen_pulse']
  },

  // === MULTI-PHASE RAID BOSSES ===
  raid_boss_aizen: {
    id: 'raid_boss_aizen', name: 'Aizen: Hogyoku Throne', kind: 'boss', anime: 'soul_blade', isBoss: true, isRaidBoss: true,
    baseHp: 24000, speed: 30, defense: 42, baseDamage: 25, reward: 900,
    color: '#ffffff', color2: '#1e1b4b', eyeColor: '#2dd4bf', aura: '#c084fc',
    phases: [
      { threshold: 0.66, name: 'Phase 2: Chrysalis Awakening', speedMult: 1.15, spawnMinion: 'menos_tank', spawnCount: 2 },
      { threshold: 0.33, name: 'Phase 3: Transcendent Butterfly', speedMult: 1.3, spawnMinion: 'hollow_runner', spawnCount: 4 }
    ],
    bossAbilities: ['kyoka_blink', 'black_coffin_stun']
  },
  raid_boss_madara: {
    id: 'raid_boss_madara', name: 'Madara: Ten-Tails Sage', kind: 'boss', anime: 'crimson_chakra', isBoss: true, isRaidBoss: true,
    baseHp: 29000, speed: 29, defense: 50, baseDamage: 25, reward: 950,
    color: '#991b1b', color2: '#0f172a', eyeColor: '#c084fc', aura: '#a855f7',
    phases: [
      { threshold: 0.66, name: 'Phase 2: Perfect Susanoo', speedMult: 1.1, spawnMinion: 'susanoo_guard', spawnCount: 2 },
      { threshold: 0.33, name: 'Phase 3: Infinite Limbo', speedMult: 1.28, spawnMinion: 'white_zetsu', spawnCount: 5 }
    ],
    bossAbilities: ['meteor_stun', 'susanoo_shield']
  },
  raid_boss_sukuna: {
    id: 'raid_boss_sukuna', name: 'Sukuna: Malevolent Shrine', kind: 'boss', anime: 'domain_curses', isBoss: true, isRaidBoss: true,
    baseHp: 33000, speed: 32, defense: 48, baseDamage: 30, reward: 1050,
    color: '#f8fafc', color2: '#7f1d1d', eyeColor: '#ef4444', aura: '#dc2626',
    phases: [
      { threshold: 0.66, name: 'Phase 2: Open Furnace', speedMult: 1.18, spawnMinion: 'finger_bearer', spawnCount: 2 },
      { threshold: 0.33, name: 'Phase 3: Domain Expansion', speedMult: 1.35, spawnMinion: 'curse_hound', spawnCount: 5 }
    ],
    bossAbilities: ['malevolent_cleave', 'regen_pulse']
  },
  raid_boss_kaido: {
    id: 'raid_boss_kaido', name: 'Kaido: Azure Dragon', kind: 'boss', anime: 'grand_pirates', isBoss: true, isRaidBoss: true,
    baseHp: 31500, speed: 31, defense: 56, baseDamage: 28, reward: 1000,
    color: '#38bdf8', color2: '#312e81', eyeColor: '#facc15', aura: '#f97316',
    phases: [
      { threshold: 0.66, name: 'Phase 2: Hybrid Conqueror', speedMult: 1.15, spawnMinion: 'pacifista', spawnCount: 2 },
      { threshold: 0.33, name: 'Phase 3: Flaming Drum Dragon', speedMult: 1.3, spawnMinion: 'cp_assassin', spawnCount: 5 }
    ],
    bossAbilities: ['thunder_bagua', 'bolo_surge']
  }
};
