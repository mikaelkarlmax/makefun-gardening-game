// HARVEST VALE — crop definitions: price, growth time, value and best season.
// Every crop pays off on a different schedule, so the player must choose
// between a fast cheap crop now and a slow valuable one the season rewards.
export const CROPS = {
  carrot: {
    key: 'carrot', name: 'Wortel', seedCost: 5, growDays: 2, sell: 12,
    season: 0, body: '#ff7a1a', dark: '#d95d00', leaf: '#3f9e4d',
    blurb: 'Cepat panen, murah',
  },
  tomato: {
    key: 'tomato', name: 'Tomat', seedCost: 10, growDays: 3, sell: 25,
    season: 1, body: '#e33b2f', dark: '#a81f16', leaf: '#2f7d32',
    blurb: 'Manis di musim panas',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Labu', seedCost: 20, growDays: 4, sell: 55,
    season: 2, body: '#f08c00', dark: '#b96a00', leaf: '#4c7a2e',
    blurb: 'Lambat, nilai besar',
  },
  flower: {
    key: 'flower', name: 'Bunga', seedCost: 8, growDays: 2, sell: 18,
    season: -1, body: '#e85d9e', dark: '#b83a74', leaf: '#3f9e4d',
    blurb: 'Mekar di semua musim',
  },
};

export const CROP_KEYS = ['carrot', 'tomato', 'pumpkin', 'flower'];

/** Growth stage shown on screen: 0 sprout, 1 young, 2 ready to harvest. */
export function growthStage(crop, growth) {
  if (growth >= crop.growDays) return 2;
  if (growth >= Math.ceil(crop.growDays / 2)) return 1;
  return 0;
}

/** Sell price, with a 1.5x bonus when the crop is in its best season. */
export function sellPrice(key, seasonIdx) {
  const crop = CROPS[key];
  if (!crop) return 0;
  const inSeason = crop.season === -1 || crop.season === seasonIdx;
  return inSeason ? Math.round(crop.sell * 1.5) : crop.sell;
}

/** One-line season note shown in the shop, so the choice is readable. */
export function seasonNote(key, seasonIdx) {
  const crop = CROPS[key];
  if (crop.season === -1) return 'Semua musim';
  return crop.season === seasonIdx ? 'MUSIMNYA! +50%' : 'Di luar musim';
}
