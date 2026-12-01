// HARVEST VALE — boot and the one loop: input every frame, the day cycle
// on demand, and the renderer paints what is there. Screens: title, play,
// paused. Restart with R. ?shot=1..4 stages that scene for a screenshot
// and sets window.__shotReady once it has painted twice.
import { CROP_KEYS } from './crops.js';
import { advanceDay, createState, harvestPlot, plantPlot, waterPlot } from './garden.js';
import { buySeed } from './shop.js';
import { shooPest } from './pests.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';
import {
  buyButtonRect, endDayRect, hit, pauseRect, plotRect,
  seedRowRect, toolRect,
} from './hud.js';
import {
  ensureAudio, setMuted, sfxBuy, sfxDay, sfxError, sfxHarvest,
  sfxLevel, sfxPlant, sfxWater,
} from './audio.js';

const params = new URLSearchParams(window.location.search);
const shotParam = Number.parseInt(params.get('shot') ?? '', 10);
const shot = Number.isInteger(shotParam) ? shotParam : 0;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = createState();
const mouse = { x: 640, y: 400 };

function announce(message) {
  status.textContent = message;
  state.message = message;
}

function setMessage(message) {
  state.message = message;
}

/** Start a fresh game from the title screen. */
function startGame() {
  const fresh = createState();
  Object.assign(state, fresh);
  state.screen = 'play';
  state.rainDrops = [];
  ensureAudio();
  announce('Kebunmu menunggu! Pilih benih, klik petak untuk menanam.');
}

/** End the day: advance the calendar, grow crops, roll new weather. */
function endDay() {
  const before = state.level;
  const events = advanceDay(state);
  sfxDay();
  if (state.level > before) sfxLevel();
  const msg = events.length > 0
    ? `Hari ${state.day} ${['Spring', 'Summer', 'Autumn', 'Winter'][state.season]} — ${events[events.length - 1]}`
    : `Hari ${state.day} ${['Spring', 'Summer', 'Autumn', 'Winter'][state.season]} dimulai.`;
  announce(msg);
  if (state.weather === 'rain') seedRain();
}

/** Seed the falling rain drops for a rainy day. */
function seedRain() {
  state.rainDrops = [];
  for (let i = 0; i < 60; i++) {
    state.rainDrops.push({
      x: 260 + Math.random() * 720,
      y: 80 + Math.random() * 620,
    });
  }
}

/** One click on a garden plot: pest first, then the active tool. */
function clickPlot(i) {
  const plot = state.plots[i];
  if (plot.pest && shooPest(state, i)) {
    state.stats.pestsShooed += 1;
    sfxHarvest();
    announce('Hama diusir! Tanamanmu aman.');
    return;
  }
  if (state.tool === 'seed') {
    const res = plantPlot(state, i);
    if (res.ok) sfxPlant(); else sfxError();
    announce(res.msg);
  } else if (state.tool === 'can') {
    const res = waterPlot(state, i);
    if (res.ok) {
      sfxWater();
      spawnDroplets(i);
    } else sfxError();
    announce(res.msg);
  } else {
    const res = harvestPlot(state, i);
    if (res.ok) sfxHarvest(); else sfxError();
    announce(res.msg);
  }
}

/** A short burst of water droplets over the watered plot. */
function spawnDroplets(i) {
  const r = plotRect(i);
  for (let k = 0; k < 8; k++) {
    state.fx.push({
      x: r.x + 30 + Math.random() * (r.w - 60),
      y: r.y + 20,
      vy: 90 + Math.random() * 60,
      ttl: 0.5,
    });
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function handleClick(event) {
  ensureAudio();
  const pos = canvasPos(event);
  mouse.x = pos.x;
  mouse.y = pos.y;
  if (state.screen === 'title') {
    startGame();
    return;
  }
  if (state.screen === 'paused') {
    state.screen = 'play';
    announce('Lanjut berkebun!');
    return;
  }
  // Top bar buttons.
  if (hit(endDayRect, pos.x, pos.y)) {
    endDay();
    return;
  }
  if (hit(pauseRect, pos.x, pos.y)) {
    state.screen = 'paused';
    announce('Jeda.');
    return;
  }
  // Tool buttons.
  const tools = ['seed', 'can', 'hand'];
  for (let t = 0; t < 3; t++) {
    if (hit(toolRect(t), pos.x, pos.y)) {
      state.tool = tools[t];
      announce(`Peralatan: ${['Benih', 'Penyiram', 'Panen'][t]}`);
      return;
    }
  }
  // Seed rows: select the seed, or buy one with the BELI button.
  for (let s = 0; s < 4; s++) {
    if (hit(buyButtonRect(s), pos.x, pos.y)) {
      const res = buySeed(state, CROP_KEYS[s]);
      if (res.ok) sfxBuy(); else sfxError();
      announce(res.msg);
      return;
    }
    if (hit(seedRowRect(s), pos.x, pos.y)) {
      state.selectedSeed = CROP_KEYS[s];
      state.tool = 'seed';
      announce(`Benih dipilih: ${CROP_KEYS[s]}`);
      return;
    }
  }
  // Garden plots.
  for (let i = 0; i < 12; i++) {
    if (hit(plotRect(i), pos.x, pos.y)) {
      clickPlot(i);
      return;
    }
  }
}

function handleKey(event) {
  const k = event.key.toLowerCase();
  if (k === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    setMessage(state.muted ? 'Suara mati.' : 'Suara hidup.');
    return;
  }
  if (state.screen === 'title') {
    if (k === ' ' || k === 'enter') startGame();
    return;
  }
  if (k === 'p' || k === 'escape') {
    state.screen = state.screen === 'paused' ? 'play' : 'paused';
    announce(state.screen === 'paused' ? 'Jeda.' : 'Lanjut berkebun!');
    return;
  }
  if (k === 'r') {
    startGame();
    return;
  }
  if (state.screen !== 'play') return;
  if (k >= '1' && k <= '4') {
    state.selectedSeed = CROP_KEYS[Number(k) - 1];
    state.tool = 'seed';
    announce(`Benih dipilih: ${state.selectedSeed}`);
  } else if (k === 'w') {
    state.tool = 'can';
    announce('Peralatan: Penyiram');
  } else if (k === 'h') {
    state.tool = 'hand';
    announce('Peralatan: Panen');
  } else if (k === ' ') {
    event.preventDefault();
    endDay();
  }
}

canvas.addEventListener('click', handleClick);
canvas.addEventListener('mousemove', (event) => {
  const pos = canvasPos(event);
  mouse.x = pos.x;
  mouse.y = pos.y;
});
window.addEventListener('keydown', handleKey);

// Leaving the tab pauses a running game rather than letting a day pass unseen.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.screen === 'play') {
    state.screen = 'paused';
    announce('Jeda.');
  }
});

// Play-test and screenshot handle: the state and the real game actions.
window.__harvestVale = {
  state,
  plantPlot: (i) => plantPlot(state, i),
  waterPlot: (i) => waterPlot(state, i),
  harvestPlot: (i) => harvestPlot(state, i),
  advanceDay: () => advanceDay(state),
  buySeed: (key) => buySeed(state, key),
  startGame,
  endDay,
};

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  // Rain falls and droplets fade.
  if (state.weather === 'rain') {
    for (const d of state.rainDrops) {
      d.y += 260 * dt;
      d.x -= 40 * dt;
      if (d.y > 740) {
        d.y = 70;
        d.x = 260 + Math.random() * 720;
      }
    }
  }
  state.fx = state.fx.filter((f) => {
    f.y += f.vy * dt;
    f.ttl -= dt;
    return f.ttl > 0;
  });
  drawGame(ctx, state, mouse);
  // Droplet sparkles over the watered plot.
  ctx.fillStyle = 'rgba(120,190,255,0.8)';
  for (const f of state.fx) {
    ctx.beginPath();
    ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

if (shot) {
  // Staged screenshot: apply the preset, paint twice, signal readiness.
  applyShot(state, shot);
  state.screen = 'play';
  let painted = 0;
  function paintShot() {
    drawGame(ctx, state, { x: 700, y: 300 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  announce('Harvest Vale. Klik untuk mulai.');
  requestAnimationFrame(frame);
}
