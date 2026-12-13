// state.js — the whole day in one object: phase, purse, log, upgrades, timers.
export const W = 1280, H = 720, WATER_Y = 402;
export function makeRng(seed) {
  let a = (seed >>> 0) || 123456789;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function createState(seed) {
  return {
    phase: 'title', // title | aim | charging | casting | waiting | bite | reeling | caught | shop | dayend
    prevPhase: 'aim',
    rng: makeRng(seed), seed,
    time: 0, dayLeft: 180, dayLength: 180, quota: 600,
    coins: 40, earnedToday: 0, caughtCount: 0, combo: 0, bestCombo: 0,
    log: [], lastCatch: null, message: '', messageUntil: 0,
    aimX: 880, aimY: 470, power: 0, powerDir: 1,
    bobber: { x: 340, y: 330, vx: 0, vy: 0, landed: false, splash: 0 },
    castTarget: { x: 880, y: 500 },
    biteAt: 0, biteWindowUntil: 0, hooked: null,
    reel: { progress: 0, tension: 35, fishX: 900, fishY: 540, jump: 0, struggle: 0 },
    upgrades: { rod: 0, bait: 0, lure: 0 },
    shadows: [], particles: [], ripples: [], birds: [],
    weather: 'Dawn calm', weatherUntil: 45,
    keys: {}, mouseDown: false, shot: null,
  };
}
export function say(state, text, seconds = 2.6) {
  state.message = text; state.messageUntil = state.time + seconds;
  const el = document.getElementById('status'); if (el) el.textContent = text;
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
export function dayProgress(state) { return 1 - state.dayLeft / state.dayLength; }
