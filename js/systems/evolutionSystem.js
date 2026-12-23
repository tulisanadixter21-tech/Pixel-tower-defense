import { EVOLUTIONS } from '../data/evolutions.js';
import { getFragmentId } from '../data/materials.js';
import { inventorySystem } from './inventorySystem.js';
import { unitSystem } from './unitSystem.js';
import { audio } from '../core/audio.js';

export const evolutionSystem = {
  getAvailableEvolutions(state, unitId) {
    const baseUnitId = unitSystem.getBaseUnitId(unitId);
    const { shiny } = unitSystem.getVariant(unitId);
    const owned = state.ownedUnits[baseUnitId];
    const currentForm = owned ? (shiny && owned.shinyEvoForm !== undefined ? owned.shinyEvoForm : owned.evoForm) : null;
    const paths = EVOLUTIONS[baseUnitId] || [];
    return paths.filter(e => e.fromForm === currentForm);
  },

  getAllPathsForUnit(unitId) {
    return EVOLUTIONS[unitId] || [];
  },

  checkRequirements(state, unitId, targetFormId) {
    const baseUnitId = unitSystem.getBaseUnitId(unitId);
    const { shiny } = unitSystem.getVariant(unitId);
    const owned = state.ownedUnits[baseUnitId];
    const paths = EVOLUTIONS[baseUnitId] || [];
    const evo = paths.find(e => e.formId === targetFormId);
    if (!evo) return { canEvolve: false, reason: 'Invalid evolution form.', checks: [] };

    const checks = evo.materials.map(req => {
      const have = inventorySystem.getQty(state, req.id);
      const meta = inventorySystem.getItemMeta(req.id);
      return { id: req.id, name: meta.name, need: req.qty, have, met: have >= req.qty, meta };
    });

    if (evo.fragments > 0) {
      const fragId = getFragmentId(baseUnitId);
      const have = inventorySystem.getQty(state, fragId);
      const meta = inventorySystem.getItemMeta(fragId);
      checks.push({ id: fragId, name: meta.name, need: evo.fragments, have, met: have >= evo.fragments, meta });
    }

    const enoughCoins = state.coins >= evo.cost;
    const matsMet = checks.every(c => c.met);
    const currentForm = owned ? (shiny && owned.shinyEvoForm !== undefined ? owned.shinyEvoForm : owned.evoForm) : null;
    const ownsVariant = unitSystem.hasVariant(state, unitId);
    const formMatches = ownsVariant && currentForm === evo.fromForm;

    return {
      evo,
      checks,
      enoughCoins,
      matsMet,
      formMatches,
      canEvolve: ownsVariant && formMatches && matsMet && enoughCoins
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
    const baseUnitId = unitSystem.getBaseUnitId(unitId);
    const { shiny } = unitSystem.getVariant(unitId);
    if (shiny) state.ownedUnits[baseUnitId].shinyEvoForm = evo.formId;
    else state.ownedUnits[baseUnitId].evoForm = evo.formId;
    audio.evolve();
    return { ok: true, unit: unitSystem.getEffectiveUnit(state, unitId), evo };
  }
};
