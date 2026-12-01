// HARVEST VALE — seed shop: buying seeds with coins.
import { CROPS } from './crops.js';

/** Buy one seed packet of a crop. Coins only, no other currency. */
export function buySeed(state, key) {
  const crop = CROPS[key];
  if (!crop) return { ok: false, msg: 'Benih tidak dikenal' };
  if (state.coins < crop.seedCost) {
    return { ok: false, msg: `Koin tidak cukup untuk ${crop.name} (${crop.seedCost})` };
  }
  state.coins -= crop.seedCost;
  state.seeds[key] = (state.seeds[key] || 0) + 1;
  state.stats.spent += crop.seedCost;
  return { ok: true, msg: `Beli benih ${crop.name} (-${crop.seedCost} koin)` };
}

/** Can the player afford at least one seed of this crop? */
export function canAfford(state, key) {
  return state.coins >= CROPS[key].seedCost;
}
