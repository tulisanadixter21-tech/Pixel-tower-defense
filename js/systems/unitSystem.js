import { UNITS } from '../data/units.js';
import { EVOLUTIONS } from '../data/evolutions.js';
import { RARITIES } from '../data/rarities.js';
import { audio } from '../core/audio.js';

function getEvolutionPath(unitId, formId) {
  if (!formId) return [];
  const baseUnitId = parseVariantId(unitId).unitId;
  const forms = EVOLUTIONS[baseUnitId] || [];
  const byId = new Map(forms.map(form => [form.formId, form]));
  const path = [];
  let form = byId.get(formId);
  const seen = new Set();
  while (form && !seen.has(form.formId)) {
    seen.add(form.formId);
    path.unshift(form);
    form = form.fromForm ? byId.get(form.fromForm) : null;
  }
  return path;
}

// Signature techniques are based on official character profiles and in-series
// techniques. Their gameplay translations stay intentionally readable and
// balanced; every evolved form adds a stack of its unit's signature effect.
const EVOLUTION_SIGNATURES = {
  rukia:   { type: 'controlBurst', signature: 'Sode no Shirayuki: Hakka no Togame', status: 'slow' },
  uryu:    { type: 'chainPulse', signature: 'Licht Regen: Quincy Arrow Rain', status: 'armorBreak' },
  ichigo:  { type: 'extraStrike', signature: 'Getsuga Tensho Afterimage', status: 'bleed' },
  byakuya: { type: 'areaBurst', signature: 'Senbonzakura Petal Storm', status: 'bleed' },
  aizen:   { type: 'rangeAura', signature: 'Overwhelming Reiatsu Field', status: 'slow' },
  sakura:  { type: 'supportPulse', signature: 'Creation Rebirth Rally', status: 'none' },
  kakashi: { type: 'chainPulse', signature: 'Kamui Raikiri Warp', status: 'armorBreak' },
  naruto:  { type: 'areaBurst', signature: 'Shadow Clone Rasengan Assault', status: 'burn' },
  sasuke:  { type: 'chainPulse', signature: 'Amaterasu and Kagutsuchi', status: 'burn' },
  madara:  { type: 'areaBurst', signature: 'Limbo: Border Jail', status: 'slow' },
  nobara:  { type: 'dotBurst', signature: 'Straw Doll Resonance', status: 'bleed' },
  yuji:    { type: 'extraStrike', signature: 'Divergent Fist: Black Flash', status: 'bleed' },
  megumi:  { type: 'areaBurst', signature: 'Ten Shadows: Chimera Shadow Garden', status: 'slow' },
  gojo:    { type: 'controlBurst', signature: 'Unlimited Void', status: 'slow' },
  sukuna:  { type: 'extraStrike', signature: 'Cleave and Dismantle', status: 'bleed' },
  nami:    { type: 'chainPulse', signature: 'Sorcery Clima-Tact: Zeus Thunderbolt', status: 'burn' },
  zoro:    { type: 'extraStrike', signature: 'Three Sword Style: Asura', status: 'bleed' },
  luffy:   { type: 'areaBurst', signature: 'Gear 5: Bajrang Impact', status: 'none' },
  law:     { type: 'dotBurst', signature: 'ROOM: Gamma Knife', status: 'armorBreak' },
  kaido:   { type: 'areaBurst', signature: 'Azure Dragon: Boro Breath', status: 'burn' },
  shinobu: { type: 'dotBurst', signature: 'Insect Breathing: Wisteria Poison', status: 'poison' },
  zenitsu: { type: 'chainPulse', signature: 'Thunder Breathing: Godspeed', status: 'slow' },
  tanjiro: { type: 'extraStrike', signature: 'Hinokami Kagura: Sun Halo', status: 'burn' },
  rengoku: { type: 'areaBurst', signature: 'Flame Breathing: Rengoku', status: 'burn' },
  yoriichi: { type: 'extraStrike', signature: 'Sun Breathing: Thirteenth Form', status: 'burn' }
};

const MAX_DUPE_LEVEL = 5;
const DUPE_DAMAGE_PER_LEVEL = 0.1;
const DUPE_VALUE_PER_LEVEL = 0.05;
const MAX_DUPE_PASSIVES = {
  rukia: { name: 'Hakka no Togame', desc: 'Her Bankai releases a freezing field. Every 5 attacks, a wide ice burst damages and slows enemies.', type: 'controlBurst', signature: 'Hakka no Togame', status: 'slow', every: 5, mult: 1.05, radius: 106 },
  uryu: { name: 'Licht Regen', desc: 'A Quincy arrow barrage rains across the field. Every 5 attacks, his shot chains to 5 extra enemies.', type: 'chainPulse', signature: 'Licht Regen', status: 'armorBreak', every: 5, mult: 0.72, count: 5 },
  ichigo: { name: 'Getsuga Jujisho', desc: 'Ichigo crosses two Getsuga Tensho slashes. Every 4 attacks, he fires 2 extra heavy strikes.', type: 'extraStrike', signature: 'Getsuga Jujisho', status: 'bleed', every: 4, mult: 0.75, count: 2 },
  byakuya: { name: 'Senbonzakura Kageyoshi', desc: 'A field of countless blades sweeps the area. Every 5 attacks, a petal storm strikes nearby enemies.', type: 'areaBurst', signature: 'Senbonzakura Kageyoshi', status: 'bleed', every: 5, mult: 0.88, radius: 106 },
  aizen: { name: 'Complete Hypnosis', desc: 'Kyoka Suigetsu disorients every enemy in range. Every 6 attacks, an illusion pulse damages and slows them.', type: 'controlBurst', signature: 'Kyoka Suigetsu', status: 'slow', every: 6, mult: 0.82, radius: 114 },
  sakura: { name: 'Creation Rebirth', desc: 'Sakura draws on her stored chakra to rally nearby allies, increasing their damage and attack speed.', type: 'supportPulse', status: 'none', dmgBonus: 0.14, spdBonus: 0.08 },
  kakashi: { name: 'Kamui Raikiri', desc: 'Kakashi warps his lightning blade through space. Every 5 attacks, a focused Kamui strike hits a target hard.', type: 'extraStrike', signature: 'Kamui Raikiri', status: 'armorBreak', every: 5, mult: 1.25, count: 1 },
  naruto: { name: 'Six Paths: Ultra-Big Ball Rasenshuriken', desc: 'A shadow-clone assisted Rasenshuriken detonates in a wide area every 5 attacks.', type: 'areaBurst', signature: 'Six Paths Rasenshuriken', status: 'burn', every: 5, mult: 1.0, radius: 112 },
  sasuke: { name: 'Amaterasu: Kagutsuchi', desc: 'Black flames spread between enemies. Every 5 attacks, Sasuke chains an Amaterasu strike to 5 targets.', type: 'chainPulse', signature: 'Amaterasu', status: 'burn', every: 5, mult: 0.76, count: 5 },
  madara: { name: 'Tengai Shinsei', desc: 'Madara calls down a meteor. Every 6 attacks, it crashes into a large area for heavy damage.', type: 'areaBurst', signature: 'Tengai Shinsei', status: 'burn', every: 6, mult: 1.35, radius: 124 },
  nobara: { name: 'Resonance', desc: 'A straw-doll link sends cursed damage through the target. Every 4 attacks, nearby enemies suffer a resonance burst.', type: 'dotBurst', signature: 'Resonance', status: 'bleed', every: 4, mult: 0.78, radius: 94 },
  yuji: { name: 'Black Flash', desc: 'Yuji lands a perfectly timed Black Flash. Every 4 attacks, he adds 2 powerful follow-up blows.', type: 'extraStrike', signature: 'Black Flash', status: 'bleed', every: 4, mult: 0.68, count: 2 },
  megumi: { name: 'Chimera Shadow Garden', desc: 'Megumi floods the area with his incomplete domain. Every 6 attacks, a shadow burst damages and slows enemies.', type: 'controlBurst', signature: 'Chimera Shadow Garden', status: 'slow', every: 6, mult: 0.92, radius: 108 },
  gojo: { name: 'Unlimited Void', desc: 'Gojo overwhelms nearby enemies with boundless information. Every 6 attacks, a domain pulse damages and slows them.', type: 'controlBurst', signature: 'Unlimited Void', status: 'slow', every: 6, mult: 0.95, radius: 118 },
  sukuna: { name: 'Malevolent Shrine', desc: 'Sukuna’s open domain repeatedly cleaves its victims. Every 5 attacks, a wide slash burst hits nearby enemies.', type: 'areaBurst', signature: 'Malevolent Shrine Cleave', status: 'bleed', every: 5, mult: 1.1, radius: 116 },
  nami: { name: 'Zeus: Thunderbolt Tempo', desc: 'Nami commands Zeus to send lightning through the enemy line. Every 5 attacks, lightning chains to 5 targets.', type: 'chainPulse', signature: 'Zeus Thunderbolt', status: 'burn', every: 5, mult: 0.7, count: 5 },
  zoro: { name: 'Asura: Ichibugin', desc: 'Zoro’s Asura technique unleashes a sudden multi-blade assault. Every 4 attacks, he adds 3 strikes.', type: 'extraStrike', signature: 'Asura', status: 'bleed', every: 4, mult: 0.62, count: 3 },
  luffy: { name: 'Bajrang Gun', desc: 'Luffy forms an enormous Haki-coated fist. Every 6 attacks, it crashes down in a huge area.', type: 'areaBurst', signature: 'Bajrang Gun', status: 'none', every: 6, mult: 1.35, radius: 128 },
  law: { name: 'Gamma Knife', desc: 'Inside ROOM, Law strikes with a Gamma Knife that disrupts the target from within. Every 5 attacks, it hits nearby foes.', type: 'dotBurst', signature: 'Gamma Knife', status: 'armorBreak', every: 5, mult: 0.88, radius: 92 },
  kaido: { name: 'Bolo Breath', desc: 'Kaido unleashes a devastating dragon breath. Every 5 attacks, a wide blast burns enemies in its path.', type: 'areaBurst', signature: 'Bolo Breath', status: 'burn', every: 5, mult: 1.05, radius: 118 },
  shinobu: { name: 'Dance of the Centipede: Hundred-Legged Zigzag', desc: 'Shinobu darts through the enemy line with a rapid poison thrust every 5 attacks.', type: 'chainPulse', signature: 'Hundred-Legged Zigzag', status: 'poison', every: 5, mult: 0.62, count: 4 },
  zenitsu: { name: 'Thunderclap and Flash: Godlike Speed', desc: 'Zenitsu blurs between enemies. Every 5 attacks, his lightning strike chains through 5 targets.', type: 'chainPulse', signature: 'Godlike Speed', status: 'slow', every: 5, mult: 0.78, count: 5 },
  tanjiro: { name: 'Sun Halo Dragon Head Dance', desc: 'Tanjiro’s flowing Sun Breathing forms a blazing dragon. Every 5 attacks, it sweeps nearby enemies.', type: 'areaBurst', signature: 'Sun Halo Dragon Head Dance', status: 'burn', every: 5, mult: 0.92, radius: 108 },
  rengoku: { name: 'Ninth Form: Rengoku', desc: 'Rengoku charges with a blazing Ninth Form. Every 5 attacks, he adds a powerful flame strike.', type: 'extraStrike', signature: 'Rengoku', status: 'burn', every: 5, mult: 1.1, count: 1 },
  yoriichi: { name: 'Thirteenth Form', desc: 'Yoriichi links all twelve Sun Breathing forms into one sequence. Every 6 attacks, he unleashes 4 extra strikes.', type: 'extraStrike', signature: 'Thirteenth Form', status: 'burn', every: 6, mult: 0.72, count: 4 }
};

function parseVariantId(variantId) {
  const shiny = String(variantId || '').endsWith('::shiny');
  return { unitId: shiny ? String(variantId).slice(0, -7) : variantId, shiny };
}

function makeMaxDupePassive(unitId) {
  const config = MAX_DUPE_PASSIVES[unitId];
  if (!config) return null;
  const { name, desc, ...effect } = config;
  effect.rarityOrder = 3;
  effect.radius ??= 104;
  effect.count ??= 1;
  effect.isMaxDupe = true;
  return { id: `dupe5_${unitId}`, name, desc, effects: [effect] };
}

function makeEvolutionPassive(base, form) {
  const rarityOrder = RARITIES[form.newRarity]?.order || 1;
  const signatureData = EVOLUTION_SIGNATURES[base.id] || { type: 'extraStrike', signature: 'Awakening Strike', status: 'none' };
  let { type, signature } = signatureData;
  if (base.id === 'nami' && /Economy/i.test(form.branchLabel || '')) {
    type = 'economyBurst';
    signature = 'Clima-Tact Treasure Forecast';
  }
  const every = Math.max(2, 8 - rarityOrder);
  const count = Math.max(1, 1 + Math.floor((rarityOrder - 2) / 2));
  const mult = 0.38 + rarityOrder * 0.07;
  const radius = 44 + rarityOrder * 8;
  const effect = { type, every, count, mult, radius, rarityOrder };
  if (type === 'supportPulse') {
    effect.dmgBonus = 0.012 * rarityOrder;
    effect.spdBonus = 0.006 * rarityOrder;
  }
  if (type === 'rangeAura') {
    effect.damagePercent = 0.025 + rarityOrder * 0.01;
    effect.interval = 1;
  }
  if (type === 'economyBurst') effect.coins = 20 * rarityOrder;
  const details = {
    extraStrike: `Every ${every} attacks, fires ${count} extra ${signature} hit(s) at ${Math.round(mult * 100)}% power each.`,
    chainPulse: `Every ${every} attacks, ${signature} chains to ${count + rarityOrder} extra enemies at ${Math.round(mult * 100)}% power.`,
    areaBurst: `Every ${every} attacks, ${signature} blasts a ${radius}px area for ${Math.round(mult * 100)}% power.`,
    controlBurst: `Every ${every} attacks, ${signature} pulses in a ${radius}px area, dealing ${Math.round(mult * 100)}% power and slowing enemies.`,
    dotBurst: `Every ${every} attacks, ${signature} detonates nearby status effects in a ${radius}px area.`,
    supportPulse: `Each awakening strengthens nearby allies by +${Math.round(effect.dmgBonus * 100)}% damage and +${Math.round(effect.spdBonus * 100)}% attack speed.`,
    rangeAura: `Every second, enemies inside Aizen's range take ${Math.round(effect.damagePercent * 100)}% of his damage per stack.`,
    economyBurst: `Every ${every} attacks, ${signature} strikes nearby enemies and earns ${effect.coins} Yen.`
  };
  return {
    id: `evo_${form.formId}`,
    name: `${form.name}: ${signature}`,
    desc: `${details[type]} Its proc rate and power scale with ${form.newRarity} rarity. Awakening passives stack.`,
    effects: [effect]
  };
}

function makeEvolutionStatusEffect(base, form) {
  const rarityOrder = RARITIES[form.newRarity]?.order || 1;
  const type = EVOLUTION_SIGNATURES[base.id]?.status || 'none';
  if (type === 'none') return null;
  return {
    type,
    value: 0.04 + rarityOrder * 0.02,
    duration: 2.4 + rarityOrder * 0.35,
    sourceFormId: form.formId
  };
}

function combineStatusEffects(effects) {
  const grouped = new Map();
  for (const effect of effects.filter(Boolean)) {
    const current = grouped.get(effect.type) || { ...effect, value: 0, duration: 0 };
    current.value += effect.value || 0;
    current.duration = Math.max(current.duration, effect.duration || 0);
    grouped.set(effect.type, current);
  }
  return [...grouped.values()].map(effect => ({
    ...effect,
    value: ['burn', 'bleed', 'poison'].includes(effect.type) ? Math.min(0.95, effect.value) : Math.min(0.8, effect.value)
  }));
}

export const unitSystem = {
  shinyRates: { summon: 0.01, raid: 0.05 },

  rollShiny(source) {
    return Math.random() < (this.shinyRates[source] || 0);
  },

  getAutomaticGodForm(unitId) {
    const base = UNITS[unitId];
    if (!base || base.baseRarity !== 'God' || !['summon', 'raid'].includes(base.obtainable)) return null;

    const forms = EVOLUTIONS[unitId] || [];
    const godForms = forms.filter(form => form.newRarity === 'God');
    const finalGodForms = godForms.filter(form => !godForms.some(next => next.fromForm === form.formId));
    return (finalGodForms.at(-1) || godForms.at(-1))?.formId || null;
  },

  createOwnedRecord(unitId, level = 1) {
    return {
      id: unitId,
      level,
      evoForm: this.getAutomaticGodForm(unitId),
      normalOwned: true,
      shinyOwned: false,
      dupes: 0,
      shinyDupes: 0,
      obtainedAt: Date.now()
    };
  },

  getVariantId(unitId, shiny = false) {
    return shiny ? `${unitId}::shiny` : unitId;
  },

  getBaseUnitId(variantId) {
    return parseVariantId(variantId).unitId;
  },

  getVariant(variantId) {
    return parseVariantId(variantId);
  },

  hasVariant(state, variantId) {
    const { unitId, shiny } = parseVariantId(variantId);
    const owned = state.ownedUnits[unitId];
    if (!owned) return false;
    return shiny ? Boolean(owned.shinyOwned || owned.shiny) : owned.normalOwned !== false;
  },

  getOwnedVariants(state, unitId) {
    const owned = state.ownedUnits[unitId];
    if (!owned) return [];
    const ids = [];
    if (owned.normalOwned !== false) ids.push(unitId);
    if (owned.shinyOwned || owned.shiny) ids.push(`${unitId}::shiny`);
    return ids;
  },

  getPreferredVariantId(state, unitId) {
    const variants = this.getOwnedVariants(state, unitId);
    return variants[0] || unitId;
  },

  acquireCopy(state, unitId, shiny = false, source = null) {
    const variantId = this.getVariantId(unitId, shiny);
    if (!state.ownedUnits[unitId]) {
      const owned = this.createOwnedRecord(unitId);
      owned.normalOwned = !shiny;
      owned.shinyOwned = shiny;
      if (shiny) {
        owned.shinySource = source;
        owned.shinyEvoForm = owned.evoForm;
      }
      state.ownedUnits[unitId] = owned;
      return { isNewUnit: true, isNewVariant: true, dupeLevel: 0, variantId };
    }

    const owned = state.ownedUnits[unitId];
    if (shiny && !owned.shinyOwned) {
      owned.shinyOwned = true;
      owned.shinySource = source;
      owned.shinyDupes = 0;
      owned.shinyEvoForm = owned.evoForm || null;
      return { isNewUnit: false, isNewVariant: true, dupeLevel: 0, variantId };
    }
    if (!shiny && owned.normalOwned === false) {
      owned.normalOwned = true;
      owned.dupes = 0;
      return { isNewUnit: false, isNewVariant: true, dupeLevel: 0, variantId };
    }

    const field = shiny ? 'shinyDupes' : 'dupes';
    const previousDupeLevel = Math.min(MAX_DUPE_LEVEL, Math.max(0, Number(owned[field]) || 0));
    owned[field] = Math.min(MAX_DUPE_LEVEL, previousDupeLevel + 1);
    return { isNewUnit: false, isNewVariant: false, dupeLevel: owned[field], dupeAdded: owned[field] > previousDupeLevel, variantId };
  },

  getEvolutionForm(unitId, formId) {
    if (!formId) return null;
    const list = EVOLUTIONS[parseVariantId(unitId).unitId] || [];
    return list.find(e => e.formId === formId) || null;
  },

  getEffectiveUnit(state, unitId) {
    const { unitId: baseUnitId, shiny: isShiny } = parseVariantId(unitId);
    const base = UNITS[baseUnitId];
    if (!base) return null;
    const rootOwned = state.ownedUnits[baseUnitId];
    if (isShiny && rootOwned && !(rootOwned.shinyOwned || rootOwned.shiny)) return null;
    if (!isShiny && rootOwned?.normalOwned === false) return null;
    const owned = rootOwned;
    const dupeLevel = Math.min(MAX_DUPE_LEVEL, Math.max(0, Number(isShiny ? owned?.shinyDupes : owned?.dupes) || 0));
    const level = owned ? owned.level : 1;
    const evoFormId = owned
      ? (isShiny && owned.shinyEvoForm !== undefined ? owned.shinyEvoForm : owned.evoForm)
      : null;
    const evo = this.getEvolutionForm(unitId, evoFormId);
    const evolutionPath = getEvolutionPath(unitId, evoFormId);

    const rarity = evo ? evo.newRarity : base.baseRarity;
    const rarityCfg = RARITIES[rarity] || RARITIES.Rare;
    const levelMult = 1 + (level - 1) * 0.09;

    const boosts = evolutionPath.reduce((total, form) => {
      total.damage *= form.statBoost?.damage || 1;
      total.attackSpeed *= form.statBoost?.attackSpeed || 1;
      total.range *= form.statBoost?.range || 1;
      total.incomeBonus += form.statBoost?.incomeBonus || 0;
      return total;
    }, { damage: 1, attackSpeed: 1, range: 1, incomeBonus: 0 });

    // Combine base appearance with all unlocked evolutions along path if any
    const appearance = {
      ...base.appearance,
      ...evolutionPath.reduce((merged, form) => ({ ...merged, ...(form.appearanceOverride || {}) }), {}),
      unitId: baseUnitId,
      evoFormId,
      shiny: isShiny,
      shinyVariant: isShiny
    };
    const rarityAbilityScale = evo ? 1 + Math.max(0, rarityCfg.order - 1) * 0.08 : 1;
    const ability = evo
      ? { ...base.ability, ...(evo.newAbility || {}), mult: (evo.newAbility?.mult ?? base.ability.mult ?? 1) * rarityAbilityScale }
      : base.ability;
    const passives = [
      ...(base.passive ? [base.passive] : []),
      ...evolutionPath.map(form => form.newPassive || makeEvolutionPassive(base, form))
    ];
    const statusEffects = combineStatusEffects([
      base.statusEffect,
      ...evolutionPath.map(form => form.newStatusEffect || makeEvolutionStatusEffect(base, form))
    ]);

    // God rarity is limited to one placement and attacks slowly, so give it a
    // clear damage reward that applies to base and evolved God units alike.
    const damage = Math.round(base.damage * boosts.damage * levelMult * (rarityCfg.damageMult || 1) * (1 + dupeLevel * DUPE_DAMAGE_PER_LEVEL));
    const rawAttackInterval = base.attackSpeed * boosts.attackSpeed * (rarityCfg.attackIntervalMult || 1);
    const attackSpeed = Number(Math.min(12, Math.max(rarity === 'God' ? 5 : 0.5, rawAttackInterval)).toFixed(2));
    const range = Math.round(base.range * boosts.range);
    const dps = Math.round(damage / Math.max(0.25, attackSpeed));
    const maxDupePassive = dupeLevel >= MAX_DUPE_LEVEL ? makeMaxDupePassive(baseUnitId) : null;
    const dupeValueMultiplier = 1 + dupeLevel * DUPE_VALUE_PER_LEVEL;
    const unitValue = Math.round(base.cost * dupeValueMultiplier);

    return {
      ...base,
      id: isShiny ? `${baseUnitId}::shiny` : baseUnitId,
      baseUnitId,
      variantId: isShiny ? `${baseUnitId}::shiny` : baseUnitId,
      isShiny,
      owned: Boolean(owned),
      dupeLevel,
      maxDupeLevel: MAX_DUPE_LEVEL,
      dupeDamageBonus: dupeLevel * DUPE_DAMAGE_PER_LEVEL,
      dupeValueMultiplier,
      unitValue,
      level,
      evoFormId,
      displayName: evo ? evo.name : base.name,
      displayTitle: evo ? evo.title : base.title,
      rarity,
      rarityColor: rarityCfg.color,
      maxPlaced: rarityCfg.maxPlaced,
      maxTowerTier: rarityCfg.maxTowerTier || 5,
      maxUpgradeAttack: {
        name: evo ? `${evo.name} Finisher` : `${base.name} Final Art`,
        interval: Math.max(2, 8 - Math.floor(rarityCfg.order / 2)),
        count: Math.max(1, rarityCfg.order - 1),
        power: 0.55 + rarityCfg.order * 0.1,
        rarityOrder: rarityCfg.order
      },
      damage,
      attackSpeed,
      range,
      dps,
      incomePerWave: (base.incomePerWave || 0) + boosts.incomeBonus,
      ability,
      passive: base.passive || passives[0] || null,
      passives: maxDupePassive ? [...passives, maxDupePassive] : passives,
      statusEffects,
      appearance
    };
  },

  getLevelUpCost(level) {
    return {
      unitExp: Math.round(45 + level * 28),
      coins: Math.round(75 + level * 45)
    };
  },

  levelUpUnit(state, unitId) {
    const { unitId: baseUnitId } = parseVariantId(unitId);
    const owned = state.ownedUnits[baseUnitId];
    if (!owned) return { ok: false, reason: 'Unit not owned.' };
    if (owned.level >= 50) return { ok: false, reason: 'Max level (50) reached.' };
    const cost = this.getLevelUpCost(owned.level);
    if (state.unitExp < cost.unitExp) return { ok: false, reason: `Need ${cost.unitExp} Unit EXP.` };
    if (state.coins < cost.coins) return { ok: false, reason: `Need ${cost.coins} Coins.` };

    state.unitExp -= cost.unitExp;
    state.coins -= cost.coins;
    owned.level += 1;
    audio.upgrade();
    return { ok: true, newLevel: owned.level };
  },

  getActiveLoadout(state) {
    return state.loadouts[state.activeLoadoutIndex] || state.loadouts[0];
  },

  setActiveLoadoutIndex(state, idx) {
    if (idx >= 0 && idx < state.loadouts.length) {
      state.activeLoadoutIndex = idx;
    }
  },

  equipUnit(state, unitId, targetSlot = null) {
    if (!this.hasVariant(state, unitId)) return { ok: false, reason: 'Unit not owned.' };
    const loadout = this.getActiveLoadout(state);
    const existingIdx = loadout.slots.indexOf(unitId);
    if (existingIdx !== -1) {
      if (targetSlot !== null && targetSlot !== existingIdx) {
        const swap = loadout.slots[targetSlot];
        loadout.slots[targetSlot] = unitId;
        loadout.slots[existingIdx] = swap;
        return { ok: true };
      }
      return { ok: false, reason: 'Already equipped in this loadout.' };
    }
    const emptyIdx = targetSlot !== null ? targetSlot : loadout.slots.findIndex(s => s === null);
    const idx = emptyIdx !== -1 ? emptyIdx : 5;
    loadout.slots[idx] = unitId;
    audio.click();
    return { ok: true };
  },

  unequipSlot(state, slotIdx) {
    const loadout = this.getActiveLoadout(state);
    const filledCount = loadout.slots.filter(Boolean).length;
    if (filledCount <= 1 && loadout.slots[slotIdx]) {
      return { ok: false, reason: 'At least 1 unit must remain equipped.' };
    }
    loadout.slots[slotIdx] = null;
    audio.click();
    return { ok: true };
  }
};
