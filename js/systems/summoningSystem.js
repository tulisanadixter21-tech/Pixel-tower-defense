import { UNITS, UNIT_LIST } from '../data/units.js';
import { RARITIES } from '../data/rarities.js';
import { getFragmentId } from '../data/materials.js';
import { inventorySystem } from './inventorySystem.js';
import { unitSystem } from './unitSystem.js';
import { audio } from '../core/audio.js';

export const BANNERS = [
  {
    id: 'standard',
    name: 'Five Realms Gate',
    subtitle: 'Balanced summoning across all 5 anime worlds.',
    costSingle: 100,
    costMulti: 900,
    featuredUnits: ['ichigo', 'gojo', 'naruto', 'luffy', 'yoriichi'],
    rates: { Rare: 58, Epic: 28, Legendary: 10, Mythic: 2.8, Secret: 0.7, God: 0.5 }
  },
  {
    id: 'celestial',
    name: 'Celestial Sun & Infinity',
    subtitle: 'Rate-up for God & Legendary Ascendants (Yoriichi, Gojo, Luffy, Byakuya).',
    costSingle: 150,
    costMulti: 1350,
    featuredUnits: ['yoriichi', 'gojo', 'luffy', 'byakuya', 'rengoku'],
    rates: { Rare: 48, Epic: 30, Legendary: 14.5, Mythic: 4.5, Secret: 1.5, God: 1.5 }
  }
];

const SUMMONABLE_UNITS = UNIT_LIST.filter(u => u.obtainable === 'summon');
export const MAX_SUMMON_BATCH = 100;

export function getSummonCost(banner, count) {
  const packsOfTen = Math.floor(count / 10);
  const singles = count % 10;
  return packsOfTen * banner.costMulti + singles * banner.costSingle;
}

function pickRarity(rates, pity) {
  // Pity guarantees: 20 -> Legendary+, 55 -> Mythic/God
  if (pity.mythic >= 54) {
    return Math.random() < 0.35 ? 'God' : 'Mythic';
  }
  if (pity.legendary >= 19) {
    const roll = Math.random();
    if (roll < 0.08) return 'God';
    if (roll < 0.25) return 'Mythic';
    return 'Legendary';
  }

  const total = Object.values(rates).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const [rarity, weight] of Object.entries(rates)) {
    r -= weight;
    if (r <= 0) return rarity;
  }
  return 'Rare';
}

function pickUnitForRarity(rarity, banner) {
  let pool = SUMMONABLE_UNITS.filter(u => u.baseRarity === rarity);
  // Secret base units are Raid exclusives; if Secret rolls on banner, award featured Mythic/God or Law/Sasuke pool
  if (pool.length === 0) {
    pool = SUMMONABLE_UNITS.filter(u => u.baseRarity === 'Mythic' || u.baseRarity === 'Legendary');
  }
  const featured = pool.filter(u => banner.featuredUnits.includes(u.id));
  if (featured.length > 0 && Math.random() < 0.6) {
    return featured[Math.floor(Math.random() * featured.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export const summoningSystem = {
  summon(state, bannerId, count = 1) {
    const banner = BANNERS.find(b => b.id === bannerId) || BANNERS[0];
    if (!Number.isInteger(count) || count < 1 || count > MAX_SUMMON_BATCH) {
      return { ok: false, reason: `Choose between 1 and ${MAX_SUMMON_BATCH} summons per batch.` };
    }
    const cost = getSummonCost(banner, count);
    if (state.gems < cost) {
      return { ok: false, reason: `Need ${cost} Gems.` };
    }

    state.gems -= cost;
    const results = [];
    let bestRarityOrder = 0;

    for (let i = 0; i < count; i++) {
      const rarity = pickRarity(banner.rates, state.pity);
      const unit = pickUnitForRarity(rarity, banner);

      // Update pity counters
      if (rarity === 'Mythic' || rarity === 'God' || rarity === 'Secret') {
        state.pity.mythic = 0;
        state.pity.legendary = 0;
      } else if (rarity === 'Legendary') {
        state.pity.legendary = 0;
        state.pity.mythic += 1;
      } else {
        state.pity.legendary += 1;
        state.pity.mythic += 1;
      }

      const shinyFound = unitSystem.rollShiny('summon');
      const acquired = unitSystem.acquireCopy(state, unit.id, shinyFound, shinyFound ? 'summon' : null);
      const isNew = acquired.isNewVariant;
      const dupFragments = acquired.dupeAdded ? (RARITIES[unit.baseRarity]?.dupFragments || 10) : 0;
      if (dupFragments) inventorySystem.addItem(state, getFragmentId(unit.id), dupFragments);

      bestRarityOrder = Math.max(bestRarityOrder, RARITIES[unit.baseRarity]?.order || 1);
      results.push({ unit, isNew, isNewUnit: acquired.isNewUnit, variantId: acquired.variantId, dupeLevel: acquired.dupeLevel, dupFragments, shinyFound, isShiny: shinyFound });

      state.summonHistory.unshift({
        unitId: unit.id,
        name: unit.name,
        rarity: unit.baseRarity,
        isNew,
        dupeLevel: acquired.dupeLevel,
        shiny: shinyFound,
        banner: banner.name,
        at: Date.now()
      });
    }

    state.summonHistory = state.summonHistory.slice(0, 40);
    const topRarity = Object.values(RARITIES).find(r => r.order === bestRarityOrder)?.name || 'Rare';
    audio.summon(topRarity);

    return { ok: true, results, banner };
  }
};
