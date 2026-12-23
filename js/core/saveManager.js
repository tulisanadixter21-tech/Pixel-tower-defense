import { unitSystem } from '../systems/unitSystem.js';

const SAVE_KEY = 'anime_pixel_td_save_v1';

export function createDefaultSave() {
  return {
    version: 1,
    playerName: 'ShinobiCommander',
    avatarUnitId: 'ichigo',
    level: 1,
    exp: 0,
    coins: 1500,
    gems: 1000,
    raidTokens: 0,
    unitExp: 320,
    ownedUnits: {
      ichigo: { id: 'ichigo', level: 1, evoForm: null, obtainedAt: Date.now() },
      rukia: { id: 'rukia', level: 1, evoForm: null, obtainedAt: Date.now() },
      nami: { id: 'nami', level: 1, evoForm: null, obtainedAt: Date.now() },
      tanjiro: { id: 'tanjiro', level: 1, evoForm: null, obtainedAt: Date.now() },
      nobara: { id: 'nobara', level: 1, evoForm: null, obtainedAt: Date.now() }
    },
    inventory: {
      evo_crystal_basic: 4,
      soul_essence: 1
    },
    loadouts: [
      { name: 'Main Squad', slots: ['ichigo', 'rukia', 'nami', 'tanjiro', 'nobara', null] },
      { name: 'Boss Slayers', slots: ['ichigo', 'tanjiro', 'rukia', null, null, null] },
      { name: 'Farm Team', slots: ['nami', 'ichigo', 'nobara', null, null, null] }
    ],
    activeLoadoutIndex: 0,
    keybinds: { slots: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'], cancelPlacement: 'Escape' },
    settings: { autoMaxSpeed: false },
    completedStages: {}, // stageId -> { clears: number, bestDifficulty: string }
    pity: {
      legendary: 0,
      mythic: 0
    },
    summonHistory: [],
    dailyReward: {
      streakDay: 0,
      lastClaimDayKey: null
    },
    muted: false,
    lastSavedAt: Date.now()
  };
}

export const saveManager = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const base = createDefaultSave();
      const ownedUnits = parsed.ownedUnits || base.ownedUnits;
      let migratedGodForm = false;
      let migratedUnitVariants = false;
      for (const [unitId, owned] of Object.entries(ownedUnits)) {
        const automaticGodForm = unitSystem.getAutomaticGodForm(unitId);
        if (automaticGodForm && !owned.evoForm) {
          owned.evoForm = automaticGodForm;
          migratedGodForm = true;
        }
        if (owned.normalOwned === undefined) {
          owned.normalOwned = true;
          migratedUnitVariants = true;
        }
        // Older saves stored shiny ownership as `shiny`. Keep those copies
        // when upgrading saves that already have normalOwned but predate
        // shinyOwned, and recover their old appearance source when available.
        if (owned.shinyOwned === undefined) {
          owned.shinyOwned = Boolean(owned.shiny);
          migratedUnitVariants = true;
        } else if (owned.shiny && !owned.shinyOwned) {
          // A previous partial migration could have written false before the
          // shiny flag was converted. The legacy flag is the original source
          // of truth for that save format, so restore the owned copy.
          owned.shinyOwned = true;
          migratedUnitVariants = true;
        }
        owned.shinyOwned = Boolean(owned.shinyOwned);
        if (owned.shinyOwned && !owned.shinySource) owned.shinySource = 'legacy';
        if (owned.shinyOwned && owned.shinyEvoForm === undefined) {
          owned.shinyEvoForm = owned.evoForm || null;
          migratedUnitVariants = true;
        }
        owned.dupes = Math.min(5, Math.max(0, Number(owned.dupes) || 0));
        owned.shinyDupes = Math.min(5, Math.max(0, Number(owned.shinyDupes) || 0));
      }

      const save = {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        ownedUnits,
        inventory: parsed.inventory || base.inventory,
        loadouts: Array.isArray(parsed.loadouts) && parsed.loadouts.length ? parsed.loadouts : base.loadouts,
        keybinds: {
          slots: Array.isArray(parsed.keybinds?.slots)
            ? [...base.keybinds.slots.map((code, i) => parsed.keybinds.slots[i] || code)]
            : base.keybinds.slots,
          cancelPlacement: parsed.keybinds?.cancelPlacement || base.keybinds.cancelPlacement
        },
        completedStages: parsed.completedStages || {},
        pity: { ...base.pity, ...(parsed.pity || {}) },
        summonHistory: Array.isArray(parsed.summonHistory) ? parsed.summonHistory : [],
        dailyReward: { ...base.dailyReward, ...(parsed.dailyReward || {}) }
      };
      if (migratedGodForm || migratedUnitVariants) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      return save;
    } catch {
      return createDefaultSave();
    }
  },

  save(state) {
    try {
      state.lastSavedAt = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  },

  reset() {
    const fresh = createDefaultSave();
    this.save(fresh);
    return fresh;
  }
};
