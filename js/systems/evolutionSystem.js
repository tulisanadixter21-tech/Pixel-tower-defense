import { EVOLUTIONS } from '../data/evolutions.js';
import { getFragmentId } from '../data/materials.js';
import { inventorySystem } from './inventorySystem.js';
import { unitSystem } from './unitSystem.js';
import { audio } from '../core/audio.js';

export const evolutionSystem = {
  getAvailableEvolutions(state, unitId) {
    const owned = state.ownedUnits[unitId];
    const currentForm = owned ? owned.evoForm : null;
    const paths = EVOLUTIONS[unitId] || [];
    return paths.filter(e => e.fromForm === currentForm);
  },

  getAllPathsForUnit(unitId) {
    return EVOLUTIONS[unitId] || [];
  },

  checkRequirements(state, unitId, targetFormId) {
    const owned = state.ownedUnits[unitId];
    const paths = EVOLUTIONS[unitId] || [];
    const evo = paths.find(e => e.formId === targetFormId);
    if (!evo) return { canEvolve: false, reason: 'Invalid evolution form.', checks: [] };

    const checks = evo.materials.map(req => {
      const have = inventorySystem.getQty(state, req.id);
      const meta = inventorySystem.getItemMeta(req.id);
      return { id: req.id, name: meta.name, need: req.qty, have, met: have >= req.qty, meta };
    });

    if (evo.fragments > 0) {
      const fragId = getFragmentId(unitId);
      const have = inventorySystem.getQty(state, fragId);
      const meta = inventorySystem.getItemMeta(fragId);
      checks.push({ id: fragId, name: meta.name, need: evo.fragments, have, met: have >= evo.fragments, meta });
    }

    const enoughCoins = state.coins >= evo.cost;
    const matsMet = checks.every(c => c.met);
    const formMatches = Boolean(owned) && owned.evoForm === evo.fromForm;

    return {
      evo,
      checks,
      enoughCoins,
      matsMet,
      formMatches,
      canEvolve: Boolean(owned) && formMatches && matsMet && enoughCoins
    };
  },

  evolveUnit(state, unitId, targetFormId) {
    const status = this.checkRequirements(state, unitId, targetFormId);
    if (!status.canEvolve) {
      return { ok: false, reason: 'Missing evolution materials, coins, or unit ownership.' };
    }
    const { evo, checks } = status;
    state.coins -= evo.cost;
    checks.forEach(c => inventorySystem.consumeItem(state, c.id, c.need));
    state.ownedUnits[unitId].evoForm = evo.formId;
    audio.evolve();
    return { ok: true, unit: unitSystem.getEffectiveUnit(state, unitId), evo };
  }
};
