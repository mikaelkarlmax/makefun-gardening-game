// HARVEST VALE — garden state: plots, planting, watering, harvesting,
// and the day cycle. Water carries between days; a plot left dry wilts.
import { CROPS, growthStage, sellPrice } from './crops.js';
import { DAYS_PER_SEASON, rollWeather } from './seasons.js';
import { maybeSpawnPest } from './pests.js';

export const PLOT_COUNT = 12;

/** A fresh empty plot: no crop, dry soil, no pest. */
export function emptyPlot() {
  return { crop: null, growth: 0, water: 0, wilted: false, pest: false, dryDays: 0 };
}

/** A fresh 4x3 garden of empty plots. */
export function newGarden() {
  return Array.from({ length: PLOT_COUNT }, emptyPlot);
}

/** A fresh player state at the start of Spring, day 1. */
export function createState() {
  return {
    screen: 'title',
    coins: 60,
    xp: 0,
    level: 1,
    absDay: 0,
    season: 0,
    day: 1,
    weather: 'sunny',
    plots: newGarden(),
    seeds: { carrot: 3, tomato: 2, pumpkin: 1, flower: 2 },
    harvest: { carrot: 0, tomato: 0, pumpkin: 0, flower: 0 },
    selectedSeed: 'carrot',
    tool: 'seed',
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, spent: 0, seasonEarned: 0, pestsShooed: 0 },
    message: 'Selamat datang di Harvest Vale! Pilih benih, klik petak untuk menanam.',
    fx: [],
    rainDrops: [],
    muted: false,
    startedAt: Date.now(),
  };
}

/** Plant the selected seed in a plot. Returns { ok, msg }. */
export function plantPlot(state, i) {
  const plot = state.plots[i];
  if (!plot) return { ok: false, msg: 'Petak tidak ada' };
  if (plot.crop) return { ok: false, msg: 'Petak sudah ditanami' };
  const key = state.selectedSeed;
  if ((state.seeds[key] || 0) <= 0) {
    return { ok: false, msg: `Benih ${CROPS[key].name} habis — beli di toko benih` };
  }
  state.seeds[key] -= 1;
  plot.crop = key;
  plot.growth = 0;
  plot.water = 30;
  plot.wilted = false;
  plot.dryDays = 0;
  state.stats.planted += 1;
  return { ok: true, msg: `Menanam ${CROPS[key].name} di petak ${i + 1}` };
}

/** Water a plot with the watering can. Wet soil revives a wilted crop. */
export function waterPlot(state, i) {
  const plot = state.plots[i];
  if (!plot) return { ok: false, msg: 'Petak tidak ada' };
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman untuk disiram' };
  if (plot.water >= 100) return { ok: false, msg: 'Tanah sudah basah' };
  plot.water = 100;
  plot.dryDays = 0;
  if (plot.wilted) {
    plot.wilted = false;
    state.stats.watered += 1;
    return { ok: true, msg: 'Tanaman layu terselamatkan!' };
  }
  state.stats.watered += 1;
  return { ok: true, msg: `Menyiram ${CROPS[plot.crop].name}` };
}

/** Harvest a ready crop: coins in, harvest inventory up, XP up. */
export function harvestPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || !plot.crop) return { ok: false, msg: 'Tidak ada yang bisa dipanen' };
  const crop = CROPS[plot.crop];
  if (growthStage(crop, plot.growth) < 2) {
    return { ok: false, msg: `${crop.name} belum siap panen` };
  }
  if (plot.pest) return { ok: false, msg: 'Usir hama dulu sebelum panen!' };
  const price = sellPrice(plot.crop, state.season);
  state.coins += price;
  state.harvest[plot.crop] += 1;
  state.stats.harvested += 1;
  state.stats.earned += price;
  state.stats.seasonEarned += price;
  addXp(state, 10);
  const key = plot.crop;
  state.plots[i] = emptyPlot();
  return { ok: true, msg: `Panen ${crop.name}! +${price} koin` };
}

/** Grant XP; every 100 XP is a level up with a coin bonus. */
export function addXp(state, n) {
  state.xp += n;
  while (state.xp >= state.level * 100) {
    state.xp -= state.level * 100;
    state.level += 1;
    state.coins += 20;
    state.message = `Naik ke Level ${state.level}! Bonus +20 koin`;
  }
}

/** End the day: grow crops, dry the soil, roll weather, maybe a pest. */
export function advanceDay(state, rng = Math.random) {
  const events = [];
  const raining = state.weather === 'rain';
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (raining) plot.water = 100;
    if (plot.pest) {
      // A pest eats a day of growth while it stays.
      plot.growth = Math.max(0, plot.growth - 1);
      events.push('Hama memakan tanamanmu!');
    }
    if (plot.water > 0) {
      const rate = state.season === 3 ? 0.5 : 1;
      plot.growth += rate;
      plot.water = Math.max(0, plot.water - 35);
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2 && !plot.wilted) {
        plot.wilted = true;
        events.push('Ada tanaman layu — siram segera!');
      }
    }
  }
  state.absDay += 1;
  state.day = (state.absDay % DAYS_PER_SEASON) + 1;
  const newSeason = Math.floor(state.absDay / DAYS_PER_SEASON) % 4;
  if (newSeason !== state.season) {
    state.season = newSeason;
    state.stats.seasonEarned = 0;
    events.push(`Musim baru: ${['Spring', 'Summer', 'Autumn', 'Winter'][newSeason]}!`);
  }
  state.weather = rollWeather(rng);
  if (state.weather === 'rain') events.push('Hujan turun — semua tanah tersiram gratis!');
  if (maybeSpawnPest(state, rng)) events.push('Hama muncul di kebun! Klik untuk mengusir.');
  return events;
}
