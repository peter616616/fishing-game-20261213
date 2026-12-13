// audio.js — tiny WebAudio bleeps, no audio files, created on first gesture.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  const ac = ensureAudio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  cast() { tone(520, 0.28, 'sine', 0.05, 180); },
  splash() { tone(300, 0.18, 'triangle', 0.07, 90); },
  bite() { tone(880, 0.12, 'square', 0.05); setTimeout(() => tone(1174, 0.16, 'square', 0.05), 110); },
  reel() { tone(190 + Math.random() * 60, 0.07, 'triangle', 0.03); },
  catchFish() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.07), i * 95)); },
  coin() { tone(1320, 0.12, 'sine', 0.06); setTimeout(() => tone(1760, 0.18, 'sine', 0.05), 80); },
  snap() { tone(1400, 0.2, 'sawtooth', 0.05, 120); },
  click() { tone(660, 0.06, 'sine', 0.04); },
};
