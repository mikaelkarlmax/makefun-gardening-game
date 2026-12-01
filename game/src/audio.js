// HARVEST VALE — synthesized sounds: every effect is a small WebAudio
// oscillator phrase, no audio files, so the game stays fully offline.
let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted || !ensureAudio()) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Soft pop when a seed goes into the soil. */
export function sfxPlant() {
  tone(320, 0.12, 'triangle', 0.14);
  tone(520, 0.1, 'triangle', 0.1, 0.07);
}

/** Falling droplets when the watering can pours. */
export function sfxWater() {
  tone(880, 0.08, 'sine', 0.08);
  tone(660, 0.08, 'sine', 0.08, 0.09);
  tone(520, 0.12, 'sine', 0.08, 0.18);
}

/** Bright chime when a crop is harvested. */
export function sfxHarvest() {
  tone(523, 0.12, 'triangle', 0.14);
  tone(659, 0.12, 'triangle', 0.14, 0.08);
  tone(784, 0.18, 'triangle', 0.14, 0.16);
}

/** Coin clink when buying seeds. */
export function sfxBuy() {
  tone(988, 0.08, 'square', 0.05);
  tone(1319, 0.12, 'square', 0.05, 0.07);
}

/** Low buzz when an action cannot be done. */
export function sfxError() {
  tone(160, 0.16, 'sawtooth', 0.06);
}

/** Gentle day-change arpeggio at the end of each day. */
export function sfxDay() {
  tone(392, 0.14, 'sine', 0.09);
  tone(494, 0.14, 'sine', 0.09, 0.1);
  tone(587, 0.2, 'sine', 0.09, 0.2);
}

/** Fanfare notes on a level up. */
export function sfxLevel() {
  tone(523, 0.12, 'triangle', 0.14);
  tone(659, 0.12, 'triangle', 0.14, 0.1);
  tone(784, 0.12, 'triangle', 0.14, 0.2);
  tone(1047, 0.24, 'triangle', 0.14, 0.3);
}
