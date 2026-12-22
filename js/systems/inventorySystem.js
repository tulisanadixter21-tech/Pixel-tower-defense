import { MATERIALS } from '../data/materials.js';
import { UNITS } from '../data/units.js';

export const inventorySystem = {
  getQty(state, itemId) {
    return state.inventory[itemId] || 0;
  },

  addItem(state, itemId, qty = 1) {
    if (!itemId || qty <= 0) return;
    state.inventory[itemId] = (state.inventory[itemId] || 0) + qty;
  },

  consumeItem(state, itemId, qty = 1) {
    const owned = this.getQty(state, itemId);
    if (owned < qty) return false;
    state.inventory[itemId] = owned - qty;
    if (state.inventory[itemId] <= 0) {
      delete state.inventory[itemId];
    }
    return true;
  },

  getItemMeta(itemId) {
    if (MATERIALS[itemId]) return MATERIALS[itemId];
    if (itemId.startsWith('frag_')) {
      const unitId = itemId.slice(5);
      const unit = UNITS[unitId];
      if (unit) {
        return {
          id: itemId,
          name: `${unit.name} Fragment`,
          category: 'Fragment',
          rarity: unit.baseRarity,
          color: unit.appearance?.accent || unit.appearance?.hair || '#fbbf24',
          shape: 'fragment',
          description: `Character soul fragment used to evolve ${unit.name}.`,
          farmStages: unit.raidSource ? [unit.raidSource] : [`story_${unit.anime.split('_')[0]}_5`, `legend_${unit.anime.split('_')[0]}_1`]
        };
      }
    }
    return {
      id: itemId,
      name: itemId,
      category: 'Other',
      rarity: 'Rare',
      color: '#94a3b8',
      shape: 'crystal',
      description: 'Collectible material.',
      farmStages: []
    };
  },

  listOwnedEntries(state) {
    return Object.entries(state.inventory)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ ...this.getItemMeta(id), qty }));
  }
};
