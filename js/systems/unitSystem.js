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

function makeEvolutionPassive(form) {
  const rarityOrder = RARITIES[form.newRarity]?.order || 1;
  const damageBonus = 0.04 + rarityOrder * 0.02;
  const percent = Math.round(damageBonus * 100);
  return {
    id: `evo_${form.formId}`,
    name: `${form.name} Resolve`,
    desc: `Adds +${percent}% attack damage. This awakening bonus stacks with previous passives.`,
    effects: [{ type: 'damageBonus', value: damageBonus }]
  };
}

function makeEvolutionStatusEffect(base, form) {
  const rarityOrder = RARITIES[form.newRarity]?.order || 1;
  const damageType = base.damageType;
  const type = damageType === 'Cursed' ? 'poison' : damageType === 'Physical' || damageType === 'Spiritual' ? 'bleed' : 'burn';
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
      evoFormId
    };
    const rarityAbilityScale = evo ? 1 + Math.max(0, rarityCfg.order - 1) * 0.08 : 1;
    const ability = evo?.newAbility
      ? { ...base.ability, ...evo.newAbility, mult: (evo.newAbility.mult || base.ability.mult || 1) * rarityAbilityScale }
      : base.ability;
    const passives = [
      ...(base.passive ? [base.passive] : []),
      ...evolutionPath.map(form => form.newPassive || makeEvolutionPassive(form))
    ];
    const statusEffects = combineStatusEffects([
      base.statusEffect,
      ...evolutionPath.map(form => form.newStatusEffect || makeEvolutionStatusEffect(base, form))
    ]);

    const damage = Math.round(base.damage * boosts.damage * levelMult);
    const attackSpeed = Number((base.attackSpeed * boosts.attackSpeed).toFixed(2));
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
