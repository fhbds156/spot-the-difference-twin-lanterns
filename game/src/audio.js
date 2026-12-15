// audio.js — procedural WebAudio sound for Twin Lanterns.
// No audio files: every chime, buzz and fanfare is synthesized, and the
// find-chime climbs a pentatonic ladder as the combo streak grows.

let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() { ensureContext(); }

// One soft bell-like tone with a harmonic shimmer on top.
function bell(freq, when, dur, vol, type = 'sine') {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
  const shimmer = ctx.createOscillator();
  const shimmerGain = ctx.createGain();
  shimmer.type = 'sine';
  shimmer.frequency.setValueAtTime(freq * 2.76, t0);
  shimmerGain.gain.setValueAtTime(vol * 0.18, t0);
  shimmerGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.5);
  shimmer.connect(shimmerGain).connect(master);
  shimmer.start(t0);
  shimmer.stop(t0 + dur * 0.5 + 0.05);
}

// Pentatonic ladder: each combo step rings one note higher.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFindChime(comboStep) {
  const base = LADDER[Math.min(comboStep - 1, LADDER.length - 1)] || LADDER[0];
  bell(base, 0, 0.55, 0.32);
  bell(base * 1.5, 0.07, 0.5, 0.18);
  if (comboStep >= 3) bell(base * 2, 0.14, 0.6, 0.16);
}

export function playMisclickBuzz() {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(165, t0);
  osc.frequency.exponentialRampToValueAtTime(98, t0 + 0.22);
  gain.gain.setValueAtTime(0.14, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 700;
  osc.connect(filter).connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + 0.26);
}

export function playHintSparkle() {
  [1567.98, 2093.0, 2637.02].forEach((f, i) => bell(f, i * 0.09, 0.4, 0.12));
}

export function playTickTock() { bell(1180, 0, 0.09, 0.07, 'triangle'); }

export function playWinFanfare(stars) {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => bell(f, i * 0.13, 0.9, 0.3));
  bell(1318.51, 0.55, 1.3, 0.3);
  if (stars >= 3) [1567.98, 2093.0].forEach((f, i) => bell(f, 0.72 + i * 0.12, 1.1, 0.2));
}

export function playLoseTone() {
  [392, 349.23, 311.13].forEach((f, i) => bell(f, i * 0.2, 0.7, 0.2, 'triangle'));
}

export function playUiClick() { bell(880, 0, 0.16, 0.1, 'triangle'); }
export function playStarPop(index) { bell(LADDER[3 + index], 0, 0.7, 0.28); }
