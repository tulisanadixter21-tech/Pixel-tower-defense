import { UNITS } from '../data/units.js';
import { EVOLUTIONS } from '../data/evolutions.js';
import { RARITIES } from '../data/rarities.js';
import { audio } from '../core/audio.js';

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

    const rarity = evo ? evo.newRarity : base.baseRarity;
    const rarityCfg = RARITIES[rarity] || RARITIES.Rare;
    const levelMult = 1 + (level - 1) * 0.09;

    const dmgBoost = evo?.statBoost?.damage || 1;
    const spdBoost = evo?.statBoost?.attackSpeed || 1;
    const rngBoost = evo?.statBoost?.range || 1;
    const incomeBonus = evo?.statBoost?.incomeBonus || 0;

    // Combine base appearance with all unlocked evolutions along path if any
    const appearance = {
      ...base.appearance,
      ...(evo?.appearanceOverride || {}),
      unitId,
      evoFormId
    };
    const ability = evo?.newAbility ? { ...base.ability, ...evo.newAbility } : base.ability;
    const passive = evo?.newPassive ? { ...base.passive, ...evo.newPassive } : base.passive;

    const damage = Math.round(base.damage * dmgBoost * levelMult);
    const attackSpeed = Number((base.attackSpeed * spdBoost).toFixed(2));
    const range = Math.round(base.range * rngBoost);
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
      incomePerWave: (base.incomePerWave || 0) + incomeBonus,
      ability,
      passive,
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
