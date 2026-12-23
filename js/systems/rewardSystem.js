import { DROP_TABLES } from '../data/drops.js';
import { UNITS } from '../data/units.js';
import { DIFFICULTIES } from '../core/scaling.js';
import { inventorySystem } from './inventorySystem.js';
import { unitSystem } from './unitSystem.js';

export const DAILY_REWARDS = [
  { day: 1, label: '300 Gems', coins: 300, gems: 300, unitExp: 100 },
  { day: 2, label: '800 Coins', coins: 800, gems: 100, unitExp: 150 },
  { day: 3, label: '3x Crystals', coins: 400, gems: 150, item: { id: 'evo_crystal_basic', qty: 3 } },
  { day: 4, label: '450 Gems', coins: 500, gems: 450, unitExp: 200 },
  { day: 5, label: '2x Star Prisms', coins: 750, gems: 200, item: { id: 'evo_crystal_star', qty: 2 } },
  { day: 6, label: '600 Unit EXP', coins: 1000, gems: 250, unitExp: 600 },
  { day: 7, label: '1x Celestial Core', coins: 1500, gems: 600, item: { id: 'evo_crystal_celestial', qty: 1 } }
];

export const progressionSystem = {
  expForNextLevel(level) {
    return 100 + (level - 1) * 55;
  },

  addPlayerExp(state, amount) {
    state.exp += amount;
    let leveledUp = false;
    while (state.exp >= this.expForNextLevel(state.level)) {
      state.exp -= this.expForNextLevel(state.level);
      state.level += 1;
      state.gems += 50;
      leveledUp = true;
    }
    return leveledUp;
  }
};

export const rewardSystem = {
  canClaimDaily(state) {
    const todayKey = new Date().toISOString().slice(0, 10);
    return state.dailyReward.lastClaimDayKey !== todayKey;
  },

  claimDaily(state) {
    if (!this.canClaimDaily(state)) return { ok: false, reason: 'Already claimed today.' };
    const todayKey = new Date().toISOString().slice(0, 10);
    const idx = state.dailyReward.streakDay % DAILY_REWARDS.length;
    const reward = DAILY_REWARDS[idx];

    state.coins += reward.coins || 0;
    state.gems += reward.gems || 0;
    state.unitExp += reward.unitExp || 0;
    if (reward.item) {
      inventorySystem.addItem(state, reward.item.id, reward.item.qty);
    }

    state.dailyReward.streakDay = (state.dailyReward.streakDay + 1) % DAILY_REWARDS.length;
    state.dailyReward.lastClaimDayKey = todayKey;
    return { ok: true, reward };
  },

  grantStageClearRewards(state, stage, difficulty = 'Normal') {
    const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.Normal;
    const prev = state.completedStages[stage.id];
    const isFirstClear = !prev;

    const coins = Math.round(stage.rewards.coins * diff.rewardMult);
    const gems = Math.round(stage.rewards.gems * diff.rewardMult) + (isFirstClear ? stage.rewards.firstClearGems : 0);
    const raidTokens = Math.round((stage.rewards.raidTokens || 0) * diff.rewardMult);
    const playerExp = Math.round(stage.rewards.playerExp * diff.rewardMult);
    const unitExp = Math.round(stage.rewards.unitExp * diff.rewardMult);

    state.coins += coins;
    state.gems += gems;
    state.raidTokens += raidTokens;
    state.unitExp += unitExp;
    const leveledUp = progressionSystem.addPlayerExp(state, playerExp);

    state.completedStages[stage.id] = {
      clears: (prev?.clears || 0) + 1,
      bestDifficulty: difficulty
    };

    // Roll Drop Table
    const table = DROP_TABLES[stage.dropTableId] || [];
    const items = [];
    const unlockedUnits = [];
    const shinyUnits = [];

    table.forEach(entry => {
      const effectiveRate = Math.min(1, entry.rate + diff.dropBonus);
      if (Math.random() <= effectiveRate) {
        if (entry.unitDrop) {
          const u = UNITS[entry.unitDrop];
          if (u) {
            if (!state.ownedUnits[u.id]) {
              state.ownedUnits[u.id] = unitSystem.createOwnedRecord(u.id);
              unlockedUnits.push(u);
            } else {
              const automaticGodForm = unitSystem.getAutomaticGodForm(u.id);
              if (automaticGodForm && !state.ownedUnits[u.id].evoForm) {
                state.ownedUnits[u.id].evoForm = automaticGodForm;
              }
              const fragId = `frag_${u.id}`;
              inventorySystem.addItem(state, fragId, 15);
              items.push({ id: fragId, name: `${u.name} Fragment`, qty: 15 });
            }
            const ownedUnit = state.ownedUnits[u.id];
            if (!ownedUnit.shiny && unitSystem.rollShiny('raid')) {
              ownedUnit.shiny = true;
              ownedUnit.shinySource = 'raid';
              shinyUnits.push(u);
            }
          }
        } else if (entry.itemId) {
          const qty = entry.min + Math.floor(Math.random() * (entry.max - entry.min + 1));
          inventorySystem.addItem(state, entry.itemId, qty);
          const meta = inventorySystem.getItemMeta(entry.itemId);
          items.push({ id: entry.itemId, name: meta.name, qty });
        }
      }
    });

    return {
      isFirstClear,
      leveledUp,
      coins,
      gems,
      raidTokens,
      playerExp,
      unitExp,
      items,
      unlockedUnits,
      shinyUnits
    };
  },

  buyRaidUnit(state, unitId) {
    const unit = UNITS[unitId];
    const tokenCost = unit?.baseRarity === 'God' ? 320 : unit?.baseRarity === 'Secret' ? 260 : 200;
    if (!unit || unit.obtainable !== 'raid') return { ok: false, reason: 'Invalid Raid unit.' };
    if (state.raidTokens < tokenCost) return { ok: false, reason: `Need ${tokenCost} Raid Tokens.` };

    state.raidTokens -= tokenCost;
    if (!state.ownedUnits[unit.id]) {
      state.ownedUnits[unit.id] = unitSystem.createOwnedRecord(unit.id);
      const shinyFound = unitSystem.rollShiny('raid');
      if (shinyFound) {
        state.ownedUnits[unit.id].shiny = true;
        state.ownedUnits[unit.id].shinySource = 'raid';
      }
      return { ok: true, isNew: true, shinyFound, unit };
    }
    const automaticGodForm = unitSystem.getAutomaticGodForm(unit.id);
    if (automaticGodForm && !state.ownedUnits[unit.id].evoForm) {
      state.ownedUnits[unit.id].evoForm = automaticGodForm;
    }
    const shinyFound = !state.ownedUnits[unit.id].shiny && unitSystem.rollShiny('raid');
    if (shinyFound) {
      state.ownedUnits[unit.id].shiny = true;
      state.ownedUnits[unit.id].shinySource = 'raid';
    }
    inventorySystem.addItem(state, `frag_${unit.id}`, 20);
    return { ok: true, isNew: false, shinyFound, unit, fragments: 20 };
  }
};
