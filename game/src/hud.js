// HARVEST VALE — HUD layout and panels: top bar, seed shop, calendar,
// harvest inventory and season stats. All hit-test rectangles live here
// so the input code and the drawing code can never drift apart.
import { CROP_KEYS, CROPS, seasonNote } from './crops.js';
import { DAYS_PER_SEASON, SEASONS, WEATHER_LABEL } from './seasons.js';

export const W = 1280;
export const H = 800;

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  shop: { x: 0, y: 64, w: 244, h: 672 },
  garden: { x: 244, y: 64, w: 756, h: 672 },
  side: { x: 1000, y: 64, w: 280, h: 672 },
  bottomBar: { x: 0, y: 736, w: 1280, h: 64 },
  plotGap: 14,
  plotW: 172,
  plotH: 196,
};

export function plotRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  const g = LAYOUT.garden;
  const x = g.x + 16 + col * (LAYOUT.plotW + LAYOUT.plotGap);
  const y = g.y + 18 + row * (LAYOUT.plotH + LAYOUT.plotGap);
  return { x, y, w: LAYOUT.plotW, h: LAYOUT.plotH };
}

export function seedRowRect(i) {
  return { x: 12, y: 178 + i * 86, w: 220, h: 78 };
}

export function toolRect(i) {
  return { x: 12 + i * 74, y: 96, w: 68, h: 62 };
}

export function buyButtonRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 62, y: r.y + 44, w: 54, h: 26 };
}

export const endDayRect = { x: 1080, y: 12, w: 118, h: 40 };
export const pauseRect = { x: 1210, y: 12, w: 56, h: 40 };

export function hit(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.92)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Top bar: title, coins, level/XP, day + season, weather, End Day. */
export function drawTopBar(ctx, state) {
  const season = SEASONS[state.season];
  ctx.fillStyle = '#2e4a22';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('HARVEST VALE', 16, 33);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`Koin ${state.coins}`, 250, 33);
  ctx.fillStyle = '#bfe3ff';
  ctx.fillText(`Lv ${state.level}  XP ${state.xp}/${state.level * 100}`, 400, 33);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Hari ${state.day}  •  ${season.name}`, 620, 33);
  ctx.fillStyle = state.weather === 'rain' ? '#9fd8ff' : '#fff2b0';
  ctx.fillText(`Cuaca: ${WEATHER_LABEL[state.weather]}`, 830, 33);
  // End Day button
  ctx.fillStyle = '#ffb703';
  roundRect(ctx, endDayRect.x, endDayRect.y, endDayRect.w, endDayRect.h, 9);
  ctx.fill();
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Akhir Hari ▶', endDayRect.x + endDayRect.w / 2, endDayRect.y + 21);
  // Pause button
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, pauseRect.x, pauseRect.y, pauseRect.w, pauseRect.h, 9);
  ctx.fill();
  ctx.fillStyle = '#2e4a22';
  ctx.fillText('II', pauseRect.x + pauseRect.w / 2, pauseRect.y + 21);
  ctx.textAlign = 'left';
}

/** Left panel: tools, then the seed shop with prices and stock. */
export function drawShopPanel(ctx, state) {
  const p = LAYOUT.shop;
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#2e4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PERALATAN', 16, 84);
  const tools = [
    { id: 'seed', label: 'Benih', key: '1-4' },
    { id: 'can', label: 'Siram', key: 'W' },
    { id: 'hand', label: 'Panen', key: 'H' },
  ];
  tools.forEach((t, i) => {
    const r = toolRect(i);
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#2e7d32' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd94d' : 'rgba(60,40,20,0.3)';
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = active ? '#ffffff' : '#2e4a22';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.label, r.x + r.w / 2, r.y + 24);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = active ? '#d8ffd8' : '#7a6a55';
    ctx.fillText(`[${t.key}]`, r.x + r.w / 2, r.y + 45);
  });
  ctx.fillStyle = '#2e4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOKO BENIH', 16, 168);
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key];
    const r = seedRowRect(i);
    const selected = state.tool === 'seed' && state.selectedSeed === key;
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb703' : 'rgba(60,40,20,0.25)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    // Crop colour dot
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.arc(r.x + 20, r.y + 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e4a22';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 38, r.y + 16);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#6b5a44';
    ctx.fillText(`${crop.seedCost} koin  •  panen ${crop.growDays} hari`, r.x + 38, r.y + 36);
    ctx.fillStyle = crop.season === state.season || crop.season === -1 ? '#2e7d32' : '#9a8a74';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(seasonNote(key, state.season), r.x + 38, r.y + 56);
    ctx.fillStyle = '#2e4a22';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`x${state.seeds[key] || 0}`, r.x + r.w - 72, r.y + 16);
    const b = buyButtonRect(i);
    ctx.fillStyle = state.coins >= crop.seedCost ? '#2e7d32' : '#b0a894';
    roundRect(ctx, b.x, b.y, b.w, b.h, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BELI', b.x + b.w / 2, b.y + 14);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6b5a44';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Klik benih lalu klik petak', 16, 540);
  ctx.fillText('untuk menanam. Siram tiap', 16, 560);
  ctx.fillText('hari agar tanaman tumbuh.', 16, 580);
  ctx.fillText('Panen saat tanaman siap —', 16, 600);
  ctx.fillText('tanaman musiman bayar +50%.', 16, 620);
}

/** Right panel: 28-day season calendar, harvest inventory, season stats. */
export function drawSidePanel(ctx, state) {
  const p = LAYOUT.side;
  const season = SEASONS[state.season];
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#2e4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KALENDER MUSIM', 1016, 84);
  // Calendar card
  panel(ctx, 1012, 100, 256, 218);
  ctx.fillStyle = season.accent;
  roundRect(ctx, 1012, 100, 256, 34, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season.name}  •  Hari ${state.day} / 28`, 1140, 118);
  ctx.textAlign = 'left';
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = 1022 + col * 35;
    const y = 142 + row * 42;
    const isToday = d === state.day;
    ctx.fillStyle = isToday ? '#2e7d32' : '#eef3e6';
    roundRect(ctx, x, y, 31, 36, 6);
    ctx.fill();
    ctx.fillStyle = isToday ? '#ffffff' : '#4a5a3a';
    ctx.font = (isToday ? 'bold ' : '') + '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 15, y + 19);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2e4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('HASIL PANEN', 1016, 344);
  panel(ctx, 1012, 360, 256, 150);
  let hy = 384;
  CROP_KEYS.forEach((key) => {
    const crop = CROPS[key];
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.arc(1030, hy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e4a22';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(crop.name, 1048, hy);
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`x${state.harvest[key] || 0}`, 1252, hy);
    ctx.textAlign = 'left';
    hy += 32;
  });
  ctx.fillStyle = '#2e4a22';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('STATISTIK MUSIM', 1016, 536);
  panel(ctx, 1012, 552, 256, 132);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#4a5a3a';
  ctx.fillText(`Ditanam: ${state.stats.planted}`, 1028, 578);
  ctx.fillText(`Disiram: ${state.stats.watered}`, 1028, 604);
  ctx.fillText(`Dipanen: ${state.stats.harvested}`, 1028, 630);
  ctx.fillStyle = '#2e7d32';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`Koin musim ini: ${state.stats.seasonEarned}`, 1028, 660);
}

/** Bottom bar: the latest message, and the controls reminder. */
export function drawBottomBar(ctx, state) {
  ctx.fillStyle = '#2e4a22';
  ctx.fillRect(0, 736, W, 64);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message || '', 16, 768);
  ctx.fillStyle = '#cfe3b8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('1-4 benih  •  W siram  •  H panen  •  Spasi akhir hari  •  P jeda  •  R ulang  •  M suara', 1264, 768);
  ctx.textAlign = 'left';
}
