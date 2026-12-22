// Evolution Paths for all 25 units
// Includes standard progressions, branching forms, Legendary -> God, Mythic -> Secret, and God awakenings.

export const EVOLUTIONS = {
  // === SOUL BLADE ===
  rukia: [
    {
      formId: 'rukia_1',
      fromForm: null,
      name: 'Hakuren Maiden',
      title: 'Sode no Shirayuki',
      newRarity: 'Epic',
      cost: 800,
      statBoost: { damage: 1.45, attackSpeed: 0.9, range: 1.15 },
      newAbility: { name: 'Second Dance: Hakuren', desc: 'Wide avalanche freezing foes for 2.2s.', mult: 2.8 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'soul_essence', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { outfit: '#e0f2fe', outfit2: '#0284c7', accent: '#7dd3fc', aura: '#38bdf8', auraStyle: 'water' }
    },
    {
      formId: 'rukia_2',
      fromForm: 'rukia_1',
      name: 'Absolute Zero Bankai',
      title: 'Hakka no Togame',
      newRarity: 'Legendary',
      cost: 2000,
      statBoost: { damage: 1.95, attackSpeed: 0.84, range: 1.28 },
      newAbility: { name: 'Hakka no Togame', desc: 'Flash-freezes the entire lane radius for 2.8s.', mult: 3.6 },
      materials: [
        { id: 'evo_crystal_star', qty: 4 },
        { id: 'soul_essence', qty: 5 }
      ],
      fragments: 20,
      appearanceOverride: { hair: '#e0f2fe', outfit: '#f8fafc', outfit2: '#7dd3fc', accent: '#ffffff', aura: '#e0f2fe', auraStyle: 'celestial', back: 'halo' }
    }
  ],
  uryu: [
    {
      formId: 'uryu_1',
      fromForm: null,
      name: 'Letzt Stil Archer',
      title: 'Sanrei Glove Unleashed',
      newRarity: 'Epic',
      cost: 850,
      statBoost: { damage: 1.5, attackSpeed: 0.88, range: 1.15 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'soul_essence', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { outfit: '#ffffff', accent: '#38bdf8', aura: '#38bdf8', auraStyle: 'celestial', back: 'wings' }
    },
    {
      formId: 'uryu_2a',
      fromForm: 'uryu_1',
      branchLabel: 'Antithesis Path',
      name: 'Antithesis Vollstandig',
      title: 'Sternritter A',
      newRarity: 'Legendary',
      cost: 2200,
      statBoost: { damage: 2.05, attackSpeed: 0.8, range: 1.25 },
      newAbility: { name: 'Federzwinger', desc: 'Fires 10 True-piercing holy arrows.', mult: 4.0 },
      materials: [
        { id: 'evo_crystal_star', qty: 5 },
        { id: 'soul_essence', qty: 4 }
      ],
      fragments: 20,
      appearanceOverride: { outfit: '#f8fafc', accent: '#22d3ee', eyeStyle: 'glow', aura: '#22d3ee', auraStyle: 'celestial', back: 'wings' }
    }
  ],
  ichigo: [
    {
      formId: 'ichigo_1',
      fromForm: null,
      name: 'Hollow Mask Blade',
      title: 'Vizard Bankai',
      newRarity: 'Legendary',
      cost: 1600,
      statBoost: { damage: 1.55, attackSpeed: 0.85, range: 1.15 },
      newAbility: { name: 'Black Getsuga', desc: 'Crimson-black spiritual slash piercing all targets.', mult: 4.0 },
      materials: [
        { id: 'evo_crystal_star', qty: 3 },
        { id: 'soul_essence', qty: 4 }
      ],
      fragments: 15,
      appearanceOverride: { mask: 'hollow', accent: '#ef4444', weaponColor: '#09090b', aura: '#ef4444', auraStyle: 'cursed' }
    },
    {
      formId: 'ichigo_2',
      fromForm: 'ichigo_1',
      name: 'Mugetsu Final',
      title: 'Final Getsuga Tensho',
      newRarity: 'God',
      cost: 5000,
      statBoost: { damage: 2.85, attackSpeed: 0.72, range: 1.4 },
      newAbility: { name: 'Mugetsu', desc: 'Final pitch-black slash obliterating the entire lane with True damage.', mult: 6.2 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 3 },
        { id: 'boss_hueco_core', qty: 3 },
        { id: 'soul_essence', qty: 6 }
      ],
      fragments: 30,
      appearanceOverride: { hair: '#09090b', hairStyle: 'long', outfit: '#09090b', accent: '#64748b', mask: 'none', eyeStyle: 'glow', aura: '#fef08a', auraStyle: 'celestial', back: 'cloak' }
    }
  ],
  byakuya: [
    {
      formId: 'byakuya_1',
      fromForm: null,
      name: 'Hakuteiken Seraph',
      title: 'Royal Palace Bankai',
      newRarity: 'God',
      cost: 4600,
      statBoost: { damage: 2.2, attackSpeed: 0.78, range: 1.32 },
      newAbility: { name: 'Ikka Senjinka', desc: 'Summons winged white-blade tempest shredding all foes.', mult: 5.5 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 2 },
        { id: 'boss_hueco_core', qty: 2 },
        { id: 'soul_essence', qty: 5 }
      ],
      fragments: 25,
      appearanceOverride: { outfit: '#ffffff', accent: '#f472b6', aura: '#fef08a', auraStyle: 'petal', back: 'wings' }
    }
  ],
  aizen: [
    {
      formId: 'aizen_1',
      fromForm: null,
      name: 'Hogyoku Transcendent',
      title: 'Muken Seal Unleashed',
      newRarity: 'Secret',
      cost: 4800,
      statBoost: { damage: 1.95, attackSpeed: 0.8, range: 1.25 },
      newAbility: { name: 'Fragor Ultra-Cero', desc: 'Detonates transcendent sphere dealing massive True AOE + 30% ally buff.', mult: 5.8 },
      materials: [
        { id: 'boss_hueco_core', qty: 4 },
        { id: 'raid_transcendent_gem', qty: 2 }
      ],
      fragments: 25,
      appearanceOverride: { hair: '#1e1b4b', hairStyle: 'long', outfit: '#ffffff', accent: '#2dd4bf', eyeStyle: 'glow', aura: '#2dd4bf', auraStyle: 'celestial', back: 'wings' }
    }
  ],

  // === CRIMSON CHAKRA ===
  sakura: [
    {
      formId: 'sakura_1',
      fromForm: null,
      name: 'Hundred Seal Brawler',
      title: 'Byakugo Unleashed',
      newRarity: 'Epic',
      cost: 800,
      statBoost: { damage: 1.5, attackSpeed: 0.88, range: 1.15 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'chakra_scroll', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { outfit: '#e11d48', accent: '#c084fc', aura: '#f472b6', auraStyle: 'petal' }
    },
    {
      formId: 'sakura_2',
      fromForm: 'sakura_1',
      name: 'Katsuyu Grand Medic',
      title: 'Sannin Successor',
      newRarity: 'Legendary',
      cost: 2100,
      statBoost: { damage: 2.0, attackSpeed: 0.82, range: 1.3 },
      newAbility: { name: 'Crimson Tsunade Slam', desc: 'Stuns area for 2s and grants +30% aura buff.', mult: 3.5 },
      materials: [
        { id: 'evo_crystal_star', qty: 4 },
        { id: 'chakra_scroll', qty: 5 }
      ],
      fragments: 20,
      appearanceOverride: { outfit: '#f43f5e', accent: '#fef08a', aura: '#fef08a', auraStyle: 'celestial', back: 'cloak' }
    }
  ],
  kakashi: [
    {
      formId: 'kakashi_1',
      fromForm: null,
      name: 'Kamui Master',
      title: 'Double Mangekyo',
      newRarity: 'Legendary',
      cost: 1700,
      statBoost: { damage: 1.65, attackSpeed: 0.84, range: 1.2 },
      materials: [
        { id: 'evo_crystal_star', qty: 3 },
        { id: 'chakra_scroll', qty: 4 }
      ],
      fragments: 15,
      appearanceOverride: { eyeStyle: 'sharingan', accent: '#38bdf8', aura: '#38bdf8', auraStyle: 'lightning', back: 'susanoo' }
    },
    {
      formId: 'kakashi_2',
      fromForm: 'kakashi_1',
      name: 'Sixth Hokage Susanoo',
      title: 'Perfect Susanoo',
      newRarity: 'Mythic',
      cost: 3400,
      statBoost: { damage: 2.35, attackSpeed: 0.78, range: 1.32 },
      newAbility: { name: 'Kamui Shuriken', desc: 'Warps away bosses HP with True-piercing critical strikes.', mult: 5.0 },
      materials: [
        { id: 'boss_rinne_eye', qty: 2 },
        { id: 'chakra_scroll', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { outfit: '#f8fafc', accent: '#38bdf8', aura: '#38bdf8', auraStyle: 'celestial', back: 'susanoo' }
    }
  ],
  naruto: [
    {
      formId: 'naruto_1',
      fromForm: null,
      name: 'Baryon Avatar',
      title: 'Seventh Sun Hokage',
      newRarity: 'God',
      cost: 4800,
      statBoost: { damage: 2.3, attackSpeed: 0.76, range: 1.3 },
      newAbility: { name: 'Baryon Rasengan', desc: 'Radiant nuclear chakra explosion burning & knocking back.', mult: 5.8 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 2 },
        { id: 'boss_rinne_eye', qty: 2 },
        { id: 'chakra_scroll', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { outfit: '#f97316', outfit2: '#09090b', accent: '#fef08a', eyeStyle: 'glow', aura: '#ef4444', auraStyle: 'celestial', back: 'cloak' }
    }
  ],
  sasuke: [
    {
      formId: 'sasuke_1',
      fromForm: null,
      name: 'Rinnegan Susanoo',
      title: 'Shadow Hokage',
      newRarity: 'Mythic',
      cost: 2400,
      statBoost: { damage: 1.65, attackSpeed: 0.85, range: 1.18 },
      materials: [
        { id: 'evo_crystal_star', qty: 4 },
        { id: 'chakra_scroll', qty: 5 }
      ],
      fragments: 20,
      appearanceOverride: { outfit: '#1e1b4b', accent: '#a855f7', aura: '#a855f7', auraStyle: 'lightning', back: 'susanoo' }
    },
    {
      formId: 'sasuke_2_god',
      fromForm: 'sasuke_1',
      branchLabel: 'Path of Indra (God)',
      name: 'Indra Arrow Avatar',
      title: 'Celestial Thunder',
      newRarity: 'God',
      cost: 5200,
      statBoost: { damage: 2.6, attackSpeed: 0.74, range: 1.35 },
      newAbility: { name: 'Indra Arrow', desc: 'Fires divine lightning chaining 10 enemies with True impact.', mult: 6.0 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 3 },
        { id: 'boss_rinne_eye', qty: 3 }
      ],
      fragments: 30,
      appearanceOverride: { accent: '#38bdf8', eyeStyle: 'glow', aura: '#fef08a', auraStyle: 'celestial', back: 'susanoo' }
    },
    {
      formId: 'sasuke_2_secret',
      fromForm: 'sasuke_1',
      branchLabel: 'Path of Eclipse (Secret)',
      name: 'Amaterasu Sovereign',
      title: 'Eternal Black Flame',
      newRarity: 'Secret',
      cost: 4600,
      statBoost: { damage: 2.35, attackSpeed: 0.76, range: 1.28 },
      newAbility: { name: 'Kagutsuchi Inferno', desc: 'Engulfs enemies in inextinguishable black flames.', mult: 5.4 },
      materials: [
        { id: 'boss_rinne_eye', qty: 3 },
        { id: 'raid_transcendent_gem', qty: 1 }
      ],
      fragments: 25,
      appearanceOverride: { outfit: '#09090b', accent: '#2dd4bf', eyeStyle: 'sharingan', aura: '#09090b', auraStyle: 'cursed', back: 'wings' }
    }
  ],
  madara: [
    {
      formId: 'madara_1',
      fromForm: null,
      name: 'Ten-Tails Jinchuriki',
      title: 'Infinite Tsukuyomi',
      newRarity: 'God',
      cost: 5500,
      statBoost: { damage: 1.65, attackSpeed: 0.82, range: 1.2 },
      newAbility: { name: 'Limbo Meteor Storm', desc: 'Rains celestial truth-seeking meteors across the map.', mult: 6.2 },
      materials: [
        { id: 'boss_rinne_eye', qty: 4 },
        { id: 'raid_transcendent_gem', qty: 3 }
      ],
      fragments: 30,
      appearanceOverride: { hair: '#f8fafc', outfit: '#f8fafc', accent: '#2dd4bf', aura: '#fef08a', auraStyle: 'celestial', back: 'halo' }
    }
  ],

  // === DOMAIN CURSES ===
  nobara: [
    {
      formId: 'nobara_1',
      fromForm: null,
      name: 'Hairpin Resonance',
      title: 'Grade-1 Exorcist',
      newRarity: 'Epic',
      cost: 780,
      statBoost: { damage: 1.55, attackSpeed: 0.86, range: 1.18 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'cursed_finger', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { accent: '#fb7185', aura: '#fb7185', auraStyle: 'cursed' }
    }
  ],
  yuji: [
    {
      formId: 'yuji_1',
      fromForm: null,
      name: 'Black Flash Master',
      title: 'Zone Awakened',
      newRarity: 'Epic',
      cost: 820,
      statBoost: { damage: 1.5, attackSpeed: 0.88, range: 1.1 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'cursed_finger', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { accent: '#f43f5e', aura: '#ef4444', auraStyle: 'cursed' }
    },
    {
      formId: 'yuji_2',
      fromForm: 'yuji_1',
      name: 'Shrine Awakening',
      title: 'Eightfold Black Flash',
      newRarity: 'Legendary',
      cost: 2200,
      statBoost: { damage: 2.15, attackSpeed: 0.78, range: 1.25 },
      newAbility: { name: 'Soul Dismantle Flash', desc: 'Chains critical soul punches ignoring defense.', mult: 4.5 },
      materials: [
        { id: 'evo_crystal_star', qty: 4 },
        { id: 'cursed_finger', qty: 5 }
      ],
      fragments: 20,
      appearanceOverride: { eyeStyle: 'glow', accent: '#ef4444', aura: '#fbbf24', auraStyle: 'flame', back: 'blades' }
    }
  ],
  megumi: [
    {
      formId: 'megumi_1',
      fromForm: null,
      name: 'Chimera Garden',
      title: 'Domain Shadow',
      newRarity: 'Legendary',
      cost: 1750,
      statBoost: { damage: 1.65, attackSpeed: 0.86, range: 1.2 },
      materials: [
        { id: 'evo_crystal_star', qty: 3 },
        { id: 'cursed_finger', qty: 4 }
      ],
      fragments: 15,
      appearanceOverride: { accent: '#6366f1', aura: '#4338ca', auraStyle: 'shadow' }
    },
    {
      formId: 'megumi_2',
      fromForm: 'megumi_1',
      name: 'Mahoraga General',
      title: 'Eight-Handled Wheel',
      newRarity: 'Mythic',
      cost: 3500,
      statBoost: { damage: 2.35, attackSpeed: 0.8, range: 1.3 },
      newAbility: { name: 'Divine Adaptation', desc: 'Crushes enemies with adaptive True waves and 50% slow.', mult: 4.8 },
      materials: [
        { id: 'boss_shrine_seal', qty: 2 },
        { id: 'cursed_finger', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { hair: '#f8fafc', outfit: '#f8fafc', accent: '#fbbf24', aura: '#fef08a', auraStyle: 'celestial', back: 'halo' }
    }
  ],
  gojo: [
    {
      formId: 'gojo_1',
      fromForm: null,
      name: 'Hollow Purple Awakened',
      title: 'Infinite Void Sovereign',
      newRarity: 'God',
      cost: 4900,
      statBoost: { damage: 2.35, attackSpeed: 0.76, range: 1.32 },
      newAbility: { name: 'Unlimited Void 200%', desc: 'Freezes enemies in Infinite Void and fires 200% Hollow Purple.', mult: 6.0 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 2 },
        { id: 'boss_shrine_seal', qty: 2 },
        { id: 'cursed_finger', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { eyeStyle: 'sixeyes', outfit: '#1e1b4b', accent: '#c084fc', aura: '#38bdf8', auraStyle: 'celestial', back: 'halo' }
    }
  ],
  sukuna: [
    {
      formId: 'sukuna_1',
      fromForm: null,
      name: 'Heian Calamity',
      title: 'World-Cutting Shrine',
      newRarity: 'God',
      cost: 5600,
      statBoost: { damage: 1.7, attackSpeed: 0.8, range: 1.2 },
      newAbility: { name: 'World Cutting Slash', desc: 'Spatial dismantle ignoring all defense across the entire arena.', mult: 6.5 },
      materials: [
        { id: 'boss_shrine_seal', qty: 4 },
        { id: 'raid_transcendent_gem', qty: 3 }
      ],
      fragments: 30,
      appearanceOverride: { outfit: '#09090b', accent: '#fef08a', aura: '#ef4444', auraStyle: 'celestial', back: 'blades' }
    }
  ],

  // === GRAND PIRATES ===
  nami: [
    {
      formId: 'nami_1a',
      fromForm: null,
      branchLabel: 'Storm Empress (AOE)',
      name: 'Zeus Clima-Tact',
      title: 'Thundercloud Master',
      newRarity: 'Epic',
      cost: 820,
      statBoost: { damage: 1.75, attackSpeed: 0.85, range: 1.2 },
      newAbility: { name: 'Zeus Breeze Tempo', desc: 'Strikes 6 enemies with storm lightning + bonus gold.', mult: 3.3 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'haki_logia', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { accent: '#38bdf8', aura: '#fde047', auraStyle: 'lightning', back: 'clouds' }
    },
    {
      formId: 'nami_1b',
      fromForm: null,
      branchLabel: 'Treasure Tactician (Economy)',
      name: 'Treasure Empress',
      title: 'Grand Line Quartermaster',
      newRarity: 'Epic',
      cost: 820,
      statBoost: { damage: 1.35, attackSpeed: 0.9, range: 1.15, incomeBonus: 140 },
      newAbility: { name: 'Mirage Jackpot', desc: 'Generates +250 battle gold instantly on activation.', mult: 2.2 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'haki_logia', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { outfit: '#eab308', accent: '#fef08a', aura: '#fbbf24', auraStyle: 'sun' }
    }
  ],
  zoro: [
    {
      formId: 'zoro_1',
      fromForm: null,
      name: 'Enma King of Hell',
      title: 'Conqueror Swordsman',
      newRarity: 'Legendary',
      cost: 1750,
      statBoost: { damage: 1.65, attackSpeed: 0.84, range: 1.2 },
      materials: [
        { id: 'evo_crystal_star', qty: 3 },
        { id: 'haki_logia', qty: 4 }
      ],
      fragments: 15,
      appearanceOverride: { outfit: '#09090b', accent: '#22c55e', weaponColor: '#a855f7', aura: '#a855f7', auraStyle: 'flame' }
    },
    {
      formId: 'zoro_2',
      fromForm: 'zoro_1',
      name: 'Dragon Damnation',
      title: 'World Greatest Blade',
      newRarity: 'Mythic',
      cost: 3500,
      statBoost: { damage: 2.35, attackSpeed: 0.78, range: 1.32 },
      newAbility: { name: '103 Mercies Dragon', desc: 'Unleashes emerald Conqueror haki tornado.', mult: 5.1 },
      materials: [
        { id: 'boss_dragon_scale', qty: 2 },
        { id: 'haki_logia', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { eyeStyle: 'glow', accent: '#4ade80', aura: '#22c55e', auraStyle: 'celestial', back: 'blades' }
    }
  ],
  luffy: [
    {
      formId: 'luffy_1',
      fromForm: null,
      name: 'Sun God Gear Five',
      title: 'Warrior of Liberation',
      newRarity: 'God',
      cost: 4950,
      statBoost: { damage: 2.35, attackSpeed: 0.75, range: 1.32 },
      newAbility: { name: 'Bajrang Gun', desc: 'Giant celestial fist smashes the path with massive AOE stun.', mult: 6.1 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 2 },
        { id: 'boss_dragon_scale', qty: 2 },
        { id: 'haki_logia', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { hair: '#f8fafc', outfit: '#f8fafc', accent: '#fef08a', eyeStyle: 'glow', aura: '#fef08a', auraStyle: 'celestial', back: 'clouds' }
    }
  ],
  law: [
    {
      formId: 'law_1',
      fromForm: null,
      name: 'K-Room Awakening',
      title: 'Puncture Wille',
      newRarity: 'Secret',
      cost: 4600,
      statBoost: { damage: 1.95, attackSpeed: 0.82, range: 1.26 },
      newAbility: { name: 'Puncture Wille', desc: 'Pierces all defenses in giant ROOM dealing True shockwaves.', mult: 5.6 },
      materials: [
        { id: 'boss_dragon_scale', qty: 3 },
        { id: 'raid_transcendent_gem', qty: 2 }
      ],
      fragments: 25,
      appearanceOverride: { outfit: '#09090b', accent: '#2dd4bf', aura: '#2dd4bf', auraStyle: 'celestial', back: 'cloak' }
    }
  ],
  kaido: [
    {
      formId: 'kaido_1',
      fromForm: null,
      name: 'Flaming Drum Dragon',
      title: 'Blazing Bagua Emperor',
      newRarity: 'God',
      cost: 5400,
      statBoost: { damage: 1.75, attackSpeed: 0.82, range: 1.24 },
      newAbility: { name: 'Flame Bagua', desc: 'Engulfs the lane in molten dragon fire with True burn.', mult: 6.2 },
      materials: [
        { id: 'boss_dragon_scale', qty: 4 },
        { id: 'raid_transcendent_gem', qty: 3 }
      ],
      fragments: 30,
      appearanceOverride: { outfit: '#ea580c', accent: '#fef08a', aura: '#f97316', auraStyle: 'flame', back: 'clouds' }
    }
  ],

  // === DEMON CORPS ===
  shinobu: [
    {
      formId: 'shinobu_1',
      fromForm: null,
      name: 'Wisteria Butterfly',
      title: 'Hundred-Legged Zigzag',
      newRarity: 'Epic',
      cost: 800,
      statBoost: { damage: 1.5, attackSpeed: 0.82, range: 1.15 },
      materials: [
        { id: 'evo_crystal_basic', qty: 4 },
        { id: 'nichirin_ore', qty: 2 }
      ],
      fragments: 10,
      appearanceOverride: { accent: '#e879f9', aura: '#c084fc', auraStyle: 'petal', back: 'wings' }
    },
    {
      formId: 'shinobu_2',
      fromForm: 'shinobu_1',
      name: 'Toxic Empress',
      title: 'Wisteria Bloom',
      newRarity: 'Legendary',
      cost: 2100,
      statBoost: { damage: 2.0, attackSpeed: 0.75, range: 1.28 },
      newAbility: { name: 'Wisteria Eclipse', desc: 'Inflicts lethal stacking poison and 50% slow.', mult: 3.6 },
      materials: [
        { id: 'evo_crystal_star', qty: 4 },
        { id: 'nichirin_ore', qty: 5 }
      ],
      fragments: 20,
      appearanceOverride: { outfit: '#7e22ce', accent: '#fef08a', aura: '#e879f9', auraStyle: 'celestial', back: 'wings' }
    }
  ],
  zenitsu: [
    {
      formId: 'zenitsu_1',
      fromForm: null,
      name: 'Godspeed Seventh Form',
      title: 'Flaming Thunder God',
      newRarity: 'Legendary',
      cost: 1700,
      statBoost: { damage: 1.68, attackSpeed: 0.82, range: 1.2 },
      materials: [
        { id: 'evo_crystal_star', qty: 3 },
        { id: 'nichirin_ore', qty: 4 }
      ],
      fragments: 15,
      appearanceOverride: { eyeStyle: 'glow', accent: '#fef08a', aura: '#fbbf24', auraStyle: 'lightning' }
    },
    {
      formId: 'zenitsu_2',
      fromForm: 'zenitsu_1',
      name: 'Thunder Dragon Hashira',
      title: 'Awakened Flash',
      newRarity: 'Mythic',
      cost: 3400,
      statBoost: { damage: 2.35, attackSpeed: 0.72, range: 1.3 },
      newAbility: { name: 'Honoikazuchi Dragon', desc: 'Golden thunder dragon chains across 9 targets.', mult: 5.0 },
      materials: [
        { id: 'boss_sun_crest', qty: 2 },
        { id: 'nichirin_ore', qty: 6 }
      ],
      fragments: 25,
      appearanceOverride: { outfit: '#fef08a', outfit2: '#111827', accent: '#38bdf8', aura: '#fef08a', auraStyle: 'celestial' }
    }
  ],
  tanjiro: [
    {
      formId: 'tanjiro_1',
      fromForm: null,
      name: 'Transparent World',
      title: 'Sun-Marked Slayer',
      newRarity: 'Legendary',
      cost: 1650,
      statBoost: { damage: 1.62, attackSpeed: 0.85, range: 1.15 },
      materials: [
        { id: 'evo_crystal_star', qty: 3 },
        { id: 'nichirin_ore', qty: 4 }
      ],
      fragments: 15,
      appearanceOverride: { accent: '#fb923c', eyeStyle: 'glow', weaponColor: '#ef4444', aura: '#f97316', auraStyle: 'sun' }
    },
    {
      formId: 'tanjiro_2',
      fromForm: 'tanjiro_1',
      name: 'Thirteenth Sun Form',
      title: 'Heir of the Sun',
      newRarity: 'God',
      cost: 5000,
      statBoost: { damage: 2.8, attackSpeed: 0.74, range: 1.35 },
      newAbility: { name: 'Sun Halo Dragon Head', desc: 'Sweeps radiant solar dragon fire across the entire arena.', mult: 6.0 },
      materials: [
        { id: 'evo_crystal_celestial', qty: 3 },
        { id: 'boss_sun_crest', qty: 3 },
        { id: 'nichirin_ore', qty: 6 }
      ],
      fragments: 30,
      appearanceOverride: { outfit: '#dc2626', accent: '#fef08a', weaponColor: '#fef08a', aura: '#fef08a', auraStyle: 'sun', back: 'halo' }
    }
  ],
  rengoku: [
    {
      formId: 'rengoku_1',
      fromForm: null,
      name: 'Purgatory Ninth Form',
      title: 'Eternal Flame Hashira',
      newRarity: 'Mythic',
      cost: 3200,
      statBoost: { damage: 1.85, attackSpeed: 0.82, range: 1.24 },
      newAbility: { name: 'Blazing Universe', desc: 'Massive solar eruption scorching and armor-breaking all foes.', mult: 5.1 },
      materials: [
        { id: 'boss_sun_crest', qty: 2 },
        { id: 'nichirin_ore', qty: 6 }
      ],
      fragments: 20,
      appearanceOverride: { accent: '#fef08a', eyeStyle: 'glow', aura: '#ef4444', auraStyle: 'sun', back: 'cloak' }
    }
  ],
  yoriichi: [
    {
      formId: 'yoriichi_1',
      fromForm: null,
      name: 'Crimson Sun Incarnate',
      title: 'Transcendent Breath Zero',
      newRarity: 'God',
      cost: 5500,
      statBoost: { damage: 1.65, attackSpeed: 0.8, range: 1.22 },
      newAbility: { name: 'Eternal Solar Eclipse', desc: 'Cuts all enemies on field with incandescent True solar slashes.', mult: 6.4 },
      materials: [
        { id: 'boss_sun_crest', qty: 4 },
        { id: 'raid_transcendent_gem', qty: 3 }
      ],
      fragments: 30,
      appearanceOverride: { accent: '#ffffff', weaponColor: '#fef08a', aura: '#fef08a', auraStyle: 'celestial', back: 'halo' }
    }
  ]
};
