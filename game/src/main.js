// main.js — game flow: title → aim → cast → bite → reel → catch → log/shop → day end.
import { createState, say, WATER_Y } from './state.js';
import { makeCatch, updateShadows, SPECIES } from './fish.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { buyItem } from './shop.js';
import { sfx, ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '20261213', 10);
let state = createState(seed);

function burst(x, y, color, n = 22, speed = 160) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * 6.28, v = (0.3 + state.rng()) * speed;
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: 2.5 + state.rng() * 4, age: 0, life: 0.7 + state.rng() * 0.6, color });
  }
}
function ripple(x, y) { state.ripples.push({ x, y, age: 0 }); }
function resetDay() {
  const shot = state.shot;
  state = createState(seed + Math.floor(Math.random() * 100000));
  state.shot = shot; state.phase = 'aim';
  say(state, 'A new dawn — earn ' + state.quota + ' coins!', 3);
}
function startCharging() {
  if (state.phase === 'title') { state.phase = 'aim'; say(state, 'Aim, hold to charge, release to cast!'); return; }
  if (state.phase === 'caught') { state.phase = 'aim'; return; }
  if (state.phase === 'dayend') { resetDay(); return; }
  if (state.phase === 'aim') { state.phase = 'charging'; state.power = 0; state.powerDir = 1; }
  else if (state.phase === 'bite') hookFish();
}
function releaseCast() {
  if (state.phase !== 'charging') return;
  const aimX = Math.max(420, Math.min(1210, state.aimX));
  const reach = 0.35 + state.power / 100 * 0.75;
  state.castTarget = { x: 430 + (aimX - 430) * Math.min(1.15, reach), y: Math.max(438, Math.min(655, state.aimY)) };
  state.bobber = { x: 440, y: 300, vx: 0, vy: 0, landed: false, t: 0, fromX: 440, fromY: 300 };
  state.phase = 'casting'; sfx.cast();
}
function landBobber() {
  state.bobber.landed = true; state.phase = 'waiting';
  const bait = state.upgrades.bait;
  state.biteAt = state.time + Math.max(1.2, 2.2 + state.rng() * 3.4 - bait * 0.55);
  const near = state.shadows.slice().sort((a, b) =>
    Math.abs(a.x - state.bobber.x) - Math.abs(b.x - state.bobber.x)).slice(0, 2);
  state.shadows.forEach(f => { f.interested = near.includes(f); });
  ripple(state.bobber.x, state.bobber.y); burst(state.bobber.x, state.bobber.y, '#dff6ff', 18, 130);
  sfx.splash(); say(state, 'Splash! Now wait for the bite…', 2);
}
function hookFish() {
  state.hooked = makeCatch(state.rng, state.upgrades.lure, state.combo);
  state.reel = { progress: 0.08, tension: 42, fishX: state.bobber.x, fishY: state.bobber.y + 30, jump: 0, struggle: 0 };
  state.phase = 'reeling'; sfx.bite();
  say(state, 'Hooked a ' + state.hooked.species.name + '! Keep tension in the green!', 2.4);
}
function landCatch() {
  const e = state.hooked;
  state.log.push(e); state.lastCatch = e; state.caughtCount++;
  state.coins += e.value; state.earnedToday += e.value;
  state.combo++; state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.phase = 'caught'; state.hooked = null;
  burst(640, 300, '#ffd166', 34, 220); burst(state.reel.fishX, state.reel.fishY, '#dff6ff', 26, 180);
  sfx.catchFish(); setTimeout(() => sfx.coin(), 380);
  say(state, 'Caught #' + state.caughtCount + ': ' + e.species.name + ' +' + e.value + ' coins!', 3);
}
function loseFish(reason) {
  state.combo = 0; state.hooked = null; state.phase = 'aim';
  sfx.snap(); say(state, reason, 3);
}
function toggleShop() {
  if (state.phase === 'shop') { state.phase = state.prevPhase === 'shop' ? 'aim' : state.prevPhase; }
  else if (['aim', 'caught', 'title'].includes(state.phase)) { state.prevPhase = state.phase === 'title' ? 'aim' : state.phase; state.phase = 'shop'; }
}

function update(dt) {
  state.time += dt;
  updateShadows(state, dt);
  for (const p of state.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
  state.particles = state.particles.filter(p => p.age < p.life);
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter(r => r.age < 1.4);
  if (state.time > state.weatherUntil && state.phase !== 'title') {
    const weathers = ['Dawn calm', 'Soft breeze', 'Golden haze', 'Light ripple', 'Morning bright'];
    state.weather = weathers[Math.floor(state.rng() * weathers.length)];
    state.weatherUntil = state.time + 40 + state.rng() * 30;
  }
  const clockRunning = !['title', 'shop', 'dayend'].includes(state.phase) && !state.shot;
  if (clockRunning) {
    state.dayLeft -= dt;
    if (state.dayLeft <= 0) { state.dayLeft = 0; state.phase = 'dayend'; say(state, "Day's ledger closed.", 4); return; }
  }
  if (state.phase === 'charging') {
    state.power += state.powerDir * dt * 95;
    if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.phase === 'casting') {
    const b = state.bobber; b.t += dt / 0.85;
    const t = Math.min(1, b.t);
    b.x = b.fromX + (state.castTarget.x - b.fromX) * t;
    b.y = b.fromY + (state.castTarget.y - b.fromY) * t - Math.sin(t * 3.14) * 170;
    if (t >= 1) { b.y = state.castTarget.y; landBobber(); }
  } else if (state.phase === 'waiting') {
    if (state.rng() < dt * 0.7) ripple(state.bobber.x + (state.rng() - 0.5) * 60, state.bobber.y + 8);
    if (state.time >= state.biteAt) {
      state.phase = 'bite';
      state.biteWindowUntil = state.time + 1.15 + state.upgrades.bait * 0.3;
      ripple(state.bobber.x, state.bobber.y); burst(state.bobber.x, state.bobber.y, '#ffffff', 16, 150);
      sfx.bite();
    }
  } else if (state.phase === 'bite') {
    if (state.time > state.biteWindowUntil) { state.combo = 0; state.phase = 'aim'; say(state, 'Too slow — it slipped the hook!', 2.6); }
  } else if (state.phase === 'reeling' && state.hooked) {
    const holding = state.mouseDown || state.keys[' '];
    const sp = state.hooked.species;
    state.reel.struggle += dt * (2.2 + sp.strength);
    const surge = Math.max(0, Math.sin(state.reel.struggle)) * sp.strength;
    if (holding) {
      state.reel.tension += dt * (34 + surge * 30);
      if (state.reel.tension < 88) state.reel.progress += dt * (0.16 + state.upgrades.rod * 0.035);
      if (state.rng() < dt * 9) sfx.reel();
    } else {
      state.reel.tension -= dt * 42;
      state.reel.progress -= dt * 0.045;
    }
    state.reel.tension = Math.max(0, Math.min(112, state.reel.tension));
    const targetX = 430 + (1 - state.reel.progress) * 560;
    state.reel.fishX += (targetX - state.reel.fishX) * Math.min(1, dt * 2.4) + Math.sin(state.reel.struggle * 2) * 26 * dt;
    state.reel.fishY = 520 + Math.sin(state.time * 2.2) * 16;
    state.reel.jump = Math.max(0, Math.sin(state.reel.struggle * 0.9)) ** 3;
    if (state.rng() < dt * 5) ripple(state.reel.fishX, state.reel.fishY + 18);
    if (state.reel.tension >= 108) loseFish('SNAP! Tension in the red broke the line!');
    else if (state.reel.progress >= 1) landCatch();
    else if (state.reel.progress <= -0.05) loseFish('It shook free and swam away…');
  }
}

// ---- staged scenes for screenshots (?shot=cover|catch|shop|title) ----
function stageShot(name) {
  state.shot = name;
  const demo = [
    { species: SPECIES[0], kg: 0.72, value: 31, comboBonus: 0 },
    { species: SPECIES[3], kg: 1.64, value: 118, comboBonus: 6 },
    { species: SPECIES[1], kg: 2.31, value: 54, comboBonus: 12 },
    { species: SPECIES[4], kg: 3.12, value: 268, comboBonus: 18 },
  ];
  state.log = demo.slice(); state.caughtCount = 4; state.earnedToday = 471;
  state.coins = 511; state.combo = 4; state.bestCombo = 4; state.dayLeft = 96;
  state.upgrades = { rod: 1, bait: 1, lure: 0 };
  for (let i = 0; i < 7; i++) updateShadows(state, 0.016);
  if (name === 'title') { state.phase = 'title'; state.log = []; state.caughtCount = 0; state.earnedToday = 0; state.coins = 40; state.combo = 0; }
  if (name === 'cover') {
    state.phase = 'reeling';
    state.hooked = { species: SPECIES[6], kg: 4.86, value: 612, comboBonus: 24 };
    state.reel = { progress: 0.58, tension: 52, fishX: 830, fishY: 512, jump: 0.92, struggle: 2 };
    state.bobber = { x: 830, y: 470, landed: true };
    say(state, 'Hooked an Aurora Salmon! Keep tension in the green!', 99);
    burst(830, 430, '#dff6ff', 26, 190);
  }
  if (name === 'catch') {
    state.lastCatch = demo[3]; state.phase = 'caught';
    say(state, 'Caught #4: Moon Koi +268 coins!', 99);
    burst(640, 290, '#ffd166', 30, 210);
  }
  if (name === 'shop') { state.phase = 'shop'; state.prevPhase = 'aim'; }
  if (name === 'cast') {
    state.phase = 'waiting'; state.bobber = { x: 905, y: 505, landed: true };
    state.biteAt = state.time + 999;
    say(state, 'Splash! Now wait for the bite…', 99);
    ripple(905, 505); ripple(905, 505);
  }
}

attachInput(canvas, state, {
  press(p) {
    ensureAudio(); sfx.click();
    if (state.phase === 'shop') {
      // click a buy button
      for (let i = 0; i < 3; i++) {
        const y = 232 + i * 112;
        if (p.x > 646 && p.x < 768 && p.y > y + 22 && p.y < y + 74) { say(state, buyItem(state, i), 2.6); sfx.coin(); }
      }
      return;
    }
    startCharging();
  },
  release() { releaseCast(); },
  key(k) {
    ensureAudio();
    if (k === 'enter' && state.phase === 'title') startCharging();
    else if (k === ' ') { if (state.phase === 'reeling') return; startCharging(); }
    else if (k === 'b' || k === 'l' || k === 'escape') toggleShop();
    else if (k === 'r') resetDay();
    else if (state.phase === 'shop' && ['1', '2', '3'].includes(k)) { say(state, buyItem(state, Number(k) - 1), 2.6); sfx.coin(); }
    else if (k === 'arrowleft') state.aimX = Math.max(420, state.aimX - 36);
    else if (k === 'arrowright') state.aimX = Math.min(1210, state.aimX + 36);
    else if (k === 'arrowup') state.aimY = Math.max(430, state.aimY - 24);
    else if (k === 'arrowdown') state.aimY = Math.min(660, state.aimY + 24);
  },
});
window.addEventListener('keyup', (e) => { if (e.key === ' ') releaseCast(); });

const shotName = params.get('shot');
if (shotName) stageShot(shotName);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  // In shot mode keep the staged pose: animate water/particles, freeze the drama.
  if (state.shot) {
    const frozen = { phase: state.phase, reel: { ...state.reel }, hooked: state.hooked, bobber: { ...state.bobber }, dayLeft: state.dayLeft, messageUntil: state.messageUntil };
    update(dt);
    state.phase = frozen.phase; state.reel = frozen.reel; state.hooked = frozen.hooked;
    state.bobber = frozen.bobber; state.dayLeft = frozen.dayLeft; state.messageUntil = frozen.messageUntil;
  } else update(dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
