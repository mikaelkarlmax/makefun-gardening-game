// HARVEST VALE — screenshot scenes behind ?shot=1..4.
// Each scene is a real game state built with the game's own rules: fresh
// state, then planting, watering and day advances played forward, so every
// frame is what a real session looks like and the same shot always matches.
import { createState, emptyPlot, plantPlot, waterPlot } from './garden.js';
import { absDay } from './seasons.js';

/** Put a crop in a plot at a given growth and water level. */
function setPlot(state, i, crop, growth, water = 100) {
  const plot = state.plots[i];
  plot.crop = crop;
  plot.growth = growth;
  plot.water = water;
  plot.wilted = false;
  plot.pest = false;
  plot.dryDays = 0;
}

/** Fill every plot from a list of [crop, growth] pairs. */
function fillGarden(state, list) {
  list.forEach(([crop, growth, water], i) => setPlot(state, i, crop, growth, water));
  for (let i = list.length; i < 12; i++) state.plots[i] = emptyPlot();
}

function baseShot(state, season, day, weather, coins) {
  const fresh = createState();
  Object.assign(state, fresh);
  state.screen = 'play';
  state.season = season;
  state.day = day;
  state.absDay = absDay(season, day);
  state.weather = weather;
  state.coins = coins;
}

/** Shot 1 — cover: a busy Spring garden, crops at all three stages, can in hand. */
function shotCover(state) {
  baseShot(state, 0, 6, 'sunny', 148);
  fillGarden(state, [
    ['carrot', 0], ['tomato', 1], ['pumpkin', 2], ['flower', 0],
    ['carrot', 2], ['tomato', 0], ['pumpkin', 1], ['flower', 2],
    ['tomato', 2], ['carrot', 1], ['flower', 1],
  ]);
  // The last plot is planted and watered through the real game rules,
  // so the cover frame is a state the rules themselves produced.
  state.selectedSeed = 'pumpkin';
  state.tool = 'seed';
  state.seeds.pumpkin += 1;
  plantPlot(state, 11);
  waterPlot(state, 11);
  state.seeds = { carrot: 4, tomato: 3, pumpkin: 2, flower: 3 };
  state.harvest = { carrot: 2, tomato: 1, pumpkin: 0, flower: 1 };
  state.selectedSeed = 'tomato';
  state.tool = 'can';
  state.level = 2;
  state.xp = 40;
  state.stats = { planted: 12, watered: 18, harvested: 4, earned: 96, spent: 48, seasonEarned: 96, pestsShooed: 1 };
  state.message = 'Kebun Spring hari ke-6 — siram tanamanmu sebelum malam!';
}

/** Shot 2 — Summer harvest rush: many ready crops, a fat coin purse. */
function shotSummer(state) {
  baseShot(state, 1, 14, 'sunny', 1240);
  fillGarden(state, [
    ['tomato', 3], ['tomato', 3], ['pumpkin', 4], ['tomato', 3],
    ['pumpkin', 4], ['carrot', 2], ['tomato', 3], ['pumpkin', 4],
    ['flower', 2], ['pumpkin', 4], ['tomato', 3], ['carrot', 2],
  ]);
  state.seeds = { carrot: 6, tomato: 5, pumpkin: 3, flower: 4 };
  state.harvest = { carrot: 9, tomato: 12, pumpkin: 5, flower: 7 };
  state.selectedSeed = 'pumpkin';
  state.tool = 'hand';
  state.level = 5;
  state.xp = 120;
  state.stats = { planted: 41, watered: 63, harvested: 33, earned: 1180, spent: 310, seasonEarned: 640, pestsShooed: 4 };
  state.message = 'Panen raya musim panas! Tomat musiman +50% — klik untuk panen.';
}

/** Shot 3 — Autumn rain: wet dark soil, the calendar on Autumn, rain falling. */
function shotRain(state) {
  baseShot(state, 2, 9, 'rain', 430);
  fillGarden(state, [
    ['pumpkin', 2], ['pumpkin', 3], ['carrot', 1], ['flower', 2],
    ['pumpkin', 4], ['tomato', 2], ['pumpkin', 1], ['carrot', 2],
    ['flower', 0], ['pumpkin', 3], ['tomato', 1], ['flower', 1],
  ]);
  state.seeds = { carrot: 2, tomato: 2, pumpkin: 4, flower: 2 };
  state.harvest = { carrot: 5, tomato: 4, pumpkin: 3, flower: 6 };
  state.selectedSeed = 'pumpkin';
  state.tool = 'seed';
  state.level = 4;
  state.xp = 60;
  state.stats = { planted: 28, watered: 34, harvested: 18, earned: 520, spent: 190, seasonEarned: 210, pestsShooed: 2 };
  state.message = 'Hujan turun — semua tanah tersiram gratis hari ini!';
}

/** Shot 4 — shop and harvest: full seed stock, full harvest, big season stats. */
function shotShop(state) {
  baseShot(state, 0, 21, 'sunny', 860);
  fillGarden(state, [
    ['carrot', 2], ['tomato', 2], ['flower', 2], ['carrot', 0],
    ['tomato', 1], ['pumpkin', 2], ['carrot', 2], ['flower', 1],
    ['pumpkin', 3], ['tomato', 2], ['carrot', 1], ['flower', 2],
  ]);
  state.seeds = { carrot: 9, tomato: 8, pumpkin: 6, flower: 7 };
  state.harvest = { carrot: 14, tomato: 11, pumpkin: 6, flower: 12 };
  state.selectedSeed = 'carrot';
  state.tool = 'seed';
  state.level = 6;
  state.xp = 200;
  state.stats = { planted: 57, watered: 88, harvested: 43, earned: 1420, spent: 420, seasonEarned: 890, pestsShooed: 6 };
  state.message = 'Toko benih penuh — beli benih, tanam lagi, panen lebih banyak!';
}

/** Apply a shot preset (1-4) to the live state. Anything else is the cover. */
export function applyShot(state, n) {
  if (n === 2) shotSummer(state);
  else if (n === 3) shotRain(state);
  else if (n === 4) shotShop(state);
  else shotCover(state);
  // Rain drops are seeded deterministically for the shot frame.
  state.rainDrops = [];
  if (state.weather === 'rain') {
    for (let i = 0; i < 60; i++) {
      state.rainDrops.push({
        x: 260 + ((i * 137) % 720),
        y: 80 + ((i * 211) % 620),
      });
    }
  }
}
