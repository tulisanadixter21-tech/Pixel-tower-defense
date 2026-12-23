import { UNITS } from '../data/units.js';
import { EVOLUTIONS } from '../data/evolutions.js';
import { RARITIES } from '../data/rarities.js';
import { audio } from '../core/audio.js';

function getEvolutionPath(unitId, formId) {
  if (!formId) return [];
  const forms = EVOLUTIONS[unitId] || [];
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
      obtainedAt: Date.now()
    };
  },

  getEvolutionForm(unitId, formId) {
    if (!formId) return null;
    const list = EVOLUTIONS[unitId] || [];
    return list.find(e => e.formId === formId) || null;
  },

  getEffectiveUnit(state, unitId) {
    const base = UNITS[unitId];
    if (!base) return null;
    const owned = state.ownedUnits[unitId];
    const level = owned ? owned.level : 1;
    const evoFormId = owned ? owned.evoForm : null;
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
      unitId,
      evoFormId,
      shiny: Boolean(owned?.shiny)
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
    const damage = Math.round(base.damage * boosts.damage * levelMult * (rarityCfg.damageMult || 1));
    const rawAttackInterval = base.attackSpeed * boosts.attackSpeed * (rarityCfg.attackIntervalMult || 1);
    const attackSpeed = Number(Math.min(12, Math.max(rarity === 'God' ? 5 : 0.5, rawAttackInterval)).toFixed(2));
    const range = Math.round(base.range * boosts.range);
    const dps = Math.round(damage / Math.max(0.25, attackSpeed));

    return {
      ...base,
      owned: Boolean(owned),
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
      passives,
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
    const owned = state.ownedUnits[unitId];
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
    if (!state.ownedUnits[unitId]) return { ok: false, reason: 'Unit not owned.' };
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
