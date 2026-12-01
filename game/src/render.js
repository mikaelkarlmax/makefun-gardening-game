// HARVEST VALE — canvas rendering: the garden, crops at three growth
// stages, the watering can in hand, rain, and the title/pause screens.
import { CROPS, growthStage } from './crops.js';
import { SEASONS } from './seasons.js';
import { LAYOUT, drawBottomBar, drawShopPanel, drawSidePanel, drawTopBar, plotRect } from './hud.js';

/** Draw one crop at its growth stage, centred in the plot. */
export function drawCrop(ctx, key, stage, cx, cy, wilted) {
  const crop = CROPS[key];
  ctx.save();
  ctx.translate(cx, cy);
  if (wilted) ctx.globalAlpha = 0.55;
  if (stage === 0) {
    // Sprout: two small leaves.
    ctx.strokeStyle = wilted ? '#8a7a5a' : crop.leaf;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(-12, -8, -18, -16);
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(12, -8, 18, -16);
    ctx.stroke();
    ctx.fillStyle = wilted ? '#a89a7a' : crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-14, -14, 8, 4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(14, -14, 8, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    // Young plant: stem with leaves.
    ctx.strokeStyle = wilted ? '#8a7a5a' : crop.leaf;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(2, -8, 0, -26);
    ctx.stroke();
    ctx.fillStyle = wilted ? '#a89a7a' : crop.leaf;
    for (const [dx, dy, rot] of [[-14, -6, -0.7], [14, -12, 0.7], [-10, -20, -0.5], [10, -24, 0.5]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 11, 5, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (key === 'carrot') {
    // Ready carrot: leafy top with orange shoulders showing.
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.ellipse(0, 8, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.dark;
    ctx.beginPath();
    ctx.ellipse(-6, 10, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(7, 12, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx, 0);
      ctx.quadraticCurveTo(dx - 4, -18, dx + 2, -30);
      ctx.stroke();
    }
  } else if (key === 'tomato') {
    // Ready tomato: bush with red fruit.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(-12, -6, 16, 0, Math.PI * 2);
    ctx.arc(12, -8, 16, 0, Math.PI * 2);
    ctx.arc(0, -18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.body;
    for (const [dx, dy] of [[-12, 2], [12, 0], [0, -10]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff8a7a';
      ctx.beginPath();
      ctx.arc(dx - 3, dy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.body;
    }
  } else if (key === 'pumpkin') {
    // Ready pumpkin: one big ribbed fruit.
    ctx.fillStyle = crop.body;
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(-8, 4, 0, 22);
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(8, 4, 0, 22);
    ctx.stroke();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(4, -24, 10, -26);
    ctx.stroke();
  } else {
    // Ready flower: stem, petals, bright centre.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(2, -6, 0, -20);
    ctx.stroke();
    ctx.fillStyle = crop.body;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13, -26 + Math.sin(a) * 13, 9, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(0, -26, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw a watering can held at the mouse position. */
export function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  ctx.fillStyle = '#5b8dd9';
  ctx.beginPath();
  ctx.roundRect(-26, -14, 40, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#3f6fb0';
  ctx.beginPath();
  ctx.roundRect(-26, -14, 40, 8, 6);
  ctx.fill();
  // Spout
  ctx.strokeStyle = '#5b8dd9';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(34, 8);
  ctx.stroke();
  // Handle
  ctx.strokeStyle = '#3f6fb0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-28, -1, 12, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  // Droplets
  ctx.fillStyle = '#9fd8ff';
  for (const [dx, dy] of [[36, 16], [42, 24], [30, 26]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the twelve garden plots with soil, water, crops and pests. */
export function drawGarden(ctx, state) {
  const g = LAYOUT.garden;
  const season = SEASONS[state.season];
  ctx.fillStyle = season.grass;
  ctx.fillRect(g.x, g.y, g.w, g.h);
  // Soft cloud blobs on the grass strip
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(g.x + 120, g.y + 26, 70, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(g.x + 620, g.y + 40, 90, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    const plot = state.plots[i];
    const wet = plot.water > 40;
    ctx.fillStyle = wet ? '#5a3d24' : '#8a6238';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#6b4a26';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Furrows
    ctx.strokeStyle = wet ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f++) {
      const fy = r.y + (f * r.h) / 4;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    if (plot.crop) {
      const stage = growthStage(CROPS[plot.crop], plot.growth);
      drawCrop(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h / 2 + 8, plot.wilted);
      if (plot.wilted) {
        ctx.fillStyle = '#fff3c4';
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LAYU — SIRAM!', r.x + r.w / 2, r.y + r.h - 12);
      } else if (stage === 2) {
        ctx.fillStyle = '#ffe9a8';
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SIAP PANEN', r.x + r.w / 2, r.y + r.h - 12);
      }
      if (plot.pest) {
        // The pest: a round grey bug with legs, sitting on the crop.
        const px = r.x + r.w - 34;
        const py = r.y + 30;
        ctx.fillStyle = '#5a5a5a';
        ctx.beginPath();
        ctx.arc(px, py, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        for (const a of [-0.8, 0, 0.8]) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(a + Math.PI / 2) * 20, py + Math.sin(a + Math.PI / 2) * 16);
          ctx.stroke();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(px - 4, py - 4, 3, 0, Math.PI * 2);
        ctx.arc(px + 4, py - 4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5252';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HAMA! KLIK', px, py + 30);
      }
      // Water meter
      const mw = r.w - 24;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.roundRect(r.x + 12, r.y + 10, mw, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#4db2ff';
      ctx.beginPath();
      ctx.roundRect(r.x + 12, r.y + 10, mw * (plot.water / 100), 8, 4);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Petak ${i + 1}`, r.x + r.w / 2, r.y + r.h / 2);
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('kosong', r.x + r.w / 2, r.y + r.h / 2 + 20);
    }
  }
  ctx.textAlign = 'left';
}

/** Rain streaks over the garden when the weather is rain. */
export function drawRain(ctx, drops) {
  ctx.strokeStyle = 'rgba(160,200,255,0.55)';
  ctx.lineWidth = 2;
  for (const d of drops) {
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 6, d.y + 18);
    ctx.stroke();
  }
}

/** Full frame: top bar, panels, garden, overlays, bottom bar. */
export function drawGame(ctx, state, mouse) {
  const season = SEASONS[state.season];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, 1280, 800);
  drawTopBar(ctx, state);
  drawShopPanel(ctx, state);
  drawGarden(ctx, state);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.weather === 'rain') drawRain(ctx, state.rainDrops);
  // Watering can follows the mouse when that tool is active.
  if (state.tool === 'can' && state.screen === 'play' && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y);
  }
  if (state.screen === 'title') drawTitle(ctx);
  if (state.screen === 'paused') drawPaused(ctx);
}

/** Title screen overlay. */
export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20,40,15,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARVEST VALE', 640, 260);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('Kebun empat musim — tanam, siram, panen, kaya!', 640, 320);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('12 petak • 4 tanaman • cuaca • hama • kalender musim', 640, 380);
  ctx.fillText('Tanam benih musiman untuk bonus +50% koin.', 640, 416);
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.roundRect(490, 470, 300, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('KLIK UNTUK MULAI', 640, 512);
  ctx.fillStyle = '#cfe3b8';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Mouse: tanam / siram / panen  •  1-4 benih  •  W siram  •  H panen  •  Spasi: akhir hari', 640, 590);
  ctx.textAlign = 'left';
}

/** Pause overlay. */
export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,40,15,0.65)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JEDA', 640, 360);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Tekan P atau klik untuk lanjut  •  R untuk mulai ulang', 640, 420);
  ctx.textAlign = 'left';
}
