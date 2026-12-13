// render.js — all painting: dawn sky, lake, dock, angler, fish, HUD, log, shop.
import { W, H, WATER_Y, formatClock, dayProgress } from './state.js';
import { rarityColor } from './fish.js';
import { SHOP_ITEMS, nextPrice, tensionZone } from './shop.js';
import { CONTROLS_LINE } from './input.js';

const INK = '#17303f', PAPER = '#fff7e6';
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(c, x, y, w, h, fill = 'rgba(18,42,56,0.88)') {
  rr(c, x, y, w, h, 16); c.fillStyle = fill; c.fill();
  c.strokeStyle = 'rgba(255,230,180,0.75)'; c.lineWidth = 2.5; c.stroke();
}
function text(c, str, x, y, size, color = PAPER, align = 'left', weight = 'bold') {
  c.font = weight + ' ' + size + 'px Georgia, "Times New Roman", serif';
  c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(str, x, y);
}
function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',') + ')';
}

export function drawFishShape(c, x, y, size, sp, flip = 1, angle = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  const L = size, Hh = size * 0.42;
  // tail
  c.fillStyle = sp.fin; c.beginPath();
  c.moveTo(-L * 0.42, 0); c.lineTo(-L * 0.72, -Hh * 0.75); c.lineTo(-L * 0.66, 0); c.lineTo(-L * 0.72, Hh * 0.75); c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -Hh, 0, Hh); g.addColorStop(0, sp.color); g.addColorStop(1, sp.belly);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, L * 0.52, Hh * 0.62, 0, 0, 6.29); c.fill();
  // dorsal + side fin
  c.fillStyle = sp.fin; c.beginPath(); c.moveTo(-L * 0.1, -Hh * 0.5); c.quadraticCurveTo(L * 0.08, -Hh * 1.05, L * 0.22, -Hh * 0.42); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(L * 0.0, Hh * 0.22, L * 0.11, Hh * 0.22, 0.6, 0, 6.29); c.fill();
  // stripes
  c.strokeStyle = 'rgba(23,48,63,0.22)'; c.lineWidth = Math.max(2, size * 0.035);
  for (const fx of [-0.2, 0.0]) { c.beginPath(); c.arc(fx * L, 0, Hh * 0.5, -1.0, 1.0); c.stroke(); }
  // eye + mouth
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.34, -Hh * 0.18, size * 0.058, 0, 6.29); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(L * 0.36, -Hh * 0.18, size * 0.03, 0, 6.29); c.fill();
  c.strokeStyle = INK; c.lineWidth = Math.max(2, size * 0.04);
  c.beginPath(); c.arc(L * 0.47, Hh * 0.12, size * 0.09, 3.6, 5.6); c.stroke();
  c.restore();
}

function drawSkyAndHills(c, s) {
  const t = dayProgress(s);
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, lerpColor('#2e5f8a', '#7ec8e8', t));
  sky.addColorStop(0.55, lerpColor('#e88ca0', '#bfe6f2', t));
  sky.addColorStop(1, lerpColor('#ffd9a0', '#fff3cf', t));
  c.fillStyle = sky; c.fillRect(0, 0, W, WATER_Y);
  // sun rising with the day
  const sunX = 930, sunY = 330 - t * 190;
  const glow = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(1, 'rgba(255,236,170,0)');
  c.fillStyle = glow; c.fillRect(sunX - 200, sunY - 200, 400, 400);
  c.fillStyle = '#fff2b8'; c.beginPath(); c.arc(sunX, sunY, 44, 0, 6.29); c.fill();
  c.fillStyle = '#ffd166'; c.beginPath(); c.arc(sunX, sunY, 36, 0, 6.29); c.fill();
  // clouds
  c.fillStyle = 'rgba(255,250,240,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 310 + s.time * (6 + i * 2)) % 1450) - 90, cy = 66 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [8, -14, 26]]) {
      c.beginPath(); c.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.62, 0, 0, 6.29); c.fill();
    }
  }
  // birds
  c.strokeStyle = 'rgba(23,48,63,0.7)'; c.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 260 + s.time * 22) % 1400) - 60, by = 96 + i * 26 + Math.sin(s.time * 2 + i) * 6;
    const flap = Math.sin(s.time * 7 + i * 2) * 6;
    c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx, by - 6, bx + 2, by);
    c.quadraticCurveTo(bx + 8, by - 6, bx + 18, by + flap); c.stroke();
  }
  // layered hills + pines
  const hills = [['#5b7f95', 300, 46], ['#3f6b5e', 348, 34], ['#2c5346', 384, 22]];
  hills.forEach(([col, base, amp], hi) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) c.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + hi * 2.1)) * amp - Math.sin(x * 0.011 + hi) * 10);
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  });
  c.fillStyle = '#1e4034';
  for (let i = 0; i < 26; i++) {
    const x = 330 + i * 37 + (i % 3) * 8, y = 392 - (i % 4) * 5, h = 34 + (i % 5) * 7;
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - 11, y); c.lineTo(x + 11, y); c.closePath(); c.fill();
  }
}

function drawWater(c, s) {
  const g = c.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, '#3d8fa8'); g.addColorStop(0.35, '#22708c'); g.addColorStop(1, '#0e4258');
  c.fillStyle = g; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  c.fillStyle = 'rgba(255,220,150,0.22)';
  for (let i = 0; i < 22; i++) {
    const y = WATER_Y + 16 + i * 13, wob = Math.sin(s.time * 2.4 + i * 1.7) * 30;
    c.fillRect(930 + wob - 22 - i * 1.2, y, 44 + i * 2.4, 3);
  }
  // wave sparkles
  c.strokeStyle = 'rgba(220,245,255,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + Math.sin(s.time + i) * 14) % W, y = WATER_Y + 18 + (i * 61) % 290;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 4, x + 34, y); c.stroke();
  }
  // underwater plants
  c.strokeStyle = 'rgba(46,140,110,0.55)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 360 + i * 58, sway = Math.sin(s.time * 1.4 + i * 1.3) * 12;
    c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x + sway, H - 60, x + sway * 1.6, H - 105 - (i % 3) * 22); c.stroke();
  }
  // fish shadows
  for (const f of s.shadows) {
    if (s.phase === 'reeling' && f === s.hookedShadow) continue;
    drawFishShape(c, f.x, f.y, f.size, f.species, f.vx >= 0 ? 1 : -1, Math.sin(f.wobble) * 0.08, 0.34);
  }
  // ripples
  for (const r of s.ripples) {
    c.strokeStyle = 'rgba(235,250,255,' + Math.max(0, 0.75 - r.age * 0.7) + ')'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(r.x, r.y, 12 + r.age * 52, (12 + r.age * 52) * 0.3, 0, 0, 6.29); c.stroke();
  }
}

function drawDockAndAngler(c, s) {
  // reeds left + right
  for (const baseX of [18, 1218]) {
    for (let i = 0; i < 9; i++) {
      const x = baseX + i * 8, sway = Math.sin(s.time * 1.6 + i) * 7, h = 120 + (i % 4) * 26;
      c.strokeStyle = i % 2 ? '#2e7d5b' : '#3d9a6d'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, H - 6); c.quadraticCurveTo(x + sway, H - h * 0.6, x + sway * 1.7, H - h); c.stroke();
      c.fillStyle = '#7a5230'; c.beginPath(); c.ellipse(x + sway * 1.7, H - h - 8, 5, 15, sway * 0.02, 0, 6.29); c.fill();
    }
  }
  // dock planks
  c.fillStyle = '#6d4a2f'; c.fillRect(0, 478, 330, 20);
  c.fillStyle = '#86603d';
  for (let i = 0; i < 7; i++) c.fillRect(6 + i * 47, 470, 42, 12);
  c.fillStyle = '#54382a'; c.fillRect(36, 498, 20, 130); c.fillRect(272, 498, 20, 130);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.strokeRect(0, 478, 330, 20);
  // bucket + tackle box + lantern
  c.fillStyle = '#c94f38'; c.beginPath(); c.moveTo(56, 440); c.lineTo(102, 440); c.lineTo(96, 472); c.lineTo(62, 472); c.closePath(); c.fill();
  c.fillStyle = '#8c3524'; c.fillRect(54, 434, 50, 9);
  drawFishShape(c, 80, 436, 44, { color: '#f2a541', belly: '#ffe3a3', fin: '#d97b29' }, 1, -0.5);
  c.fillStyle = '#2f6f6a'; rr(c, 116, 442, 62, 30, 5); c.fill();
  c.fillStyle = '#ffd166'; c.fillRect(116, 454, 62, 5);
  const flick = 0.75 + Math.sin(s.time * 9) * 0.12;
  c.fillStyle = 'rgba(255,205,110,' + flick + ')'; c.beginPath(); c.arc(308, 446, 15, 0, 6.29); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(297, 430, 22, 32);
  // rowboat bobbing right
  const by = 556 + Math.sin(s.time * 1.3) * 5;
  c.fillStyle = '#8c4a32'; c.beginPath(); c.moveTo(1052, by); c.lineTo(1196, by); c.lineTo(1168, by + 34); c.lineTo(1078, by + 34); c.closePath(); c.fill();
  c.fillStyle = '#a85f40'; c.fillRect(1052, by - 7, 144, 10);
  c.strokeStyle = '#6d4a2f'; c.lineWidth = 6; c.beginPath(); c.moveTo(1140, by + 4); c.lineTo(1196, by + 46); c.stroke();
  // angler
  const ax = 218, ay = 470, lean = s.phase === 'reeling' ? -0.14 : s.phase === 'charging' ? 0.1 : 0.03;
  c.save(); c.translate(ax, ay); c.rotate(lean);
  c.strokeStyle = '#31456b'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -62); c.lineTo(-16, 0); c.moveTo(4, -62); c.lineTo(22, 0); c.stroke(); // legs
  c.fillStyle = '#26303a'; c.fillRect(-30, -6, 28, 9); c.fillRect(12, -6, 28, 9); // boots
  c.fillStyle = '#d97742'; rr(c, -24, -128, 50, 72, 14); c.fill(); // jacket
  c.fillStyle = '#f2c14e'; c.fillRect(-24, -82, 50, 9);
  c.fillStyle = '#f0bd93'; c.beginPath(); c.arc(2, -148, 21, 0, 6.29); c.fill(); // head
  c.fillStyle = '#3a2c22'; c.beginPath(); c.arc(2, -156, 21, 3.3, 6.1); c.fill(); // hair
  c.fillStyle = '#2f6f6a'; c.beginPath(); c.ellipse(4, -164, 30, 8, 0, 0, 6.29); c.fill(); // hat brim
  c.fillRect(-14, -184, 36, 22);
  c.fillStyle = INK; c.beginPath(); c.arc(13, -148, 3, 0, 6.29); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(13, -138, 6, 0.2, 2.4); c.stroke();
  // arms to rod grip
  c.strokeStyle = '#d97742'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(14, -112); c.lineTo(52, -88); c.stroke();
  c.beginPath(); c.moveTo(10, -96); c.lineTo(44, -76); c.stroke();
  c.fillStyle = '#f0bd93'; c.beginPath(); c.arc(54, -88, 8, 0, 6.29); c.arc(46, -76, 8, 0, 6.29); c.fill();
  c.restore();
  return { x: ax + 54, y: ay - 88 };
}

export function rodTip(s, grip) {
  const bend = s.phase === 'reeling' ? 46 + s.reel.tension * 0.5 : s.phase === 'charging' ? s.power * 0.45 : 8;
  const aimLift = s.phase === 'aim' || s.phase === 'charging' ? Math.max(-30, Math.min(50, (470 - s.aimY) * 0.25)) : 26;
  return { x: grip.x + 168, y: grip.y - 96 - aimLift + bend * 0.55, bend };
}
function drawRodAndLine(c, s, grip) {
  const tip = rodTip(s, grip);
  c.strokeStyle = '#4a3220'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(grip.x - 26, grip.y + 14);
  c.quadraticCurveTo(grip.x + 80, grip.y - 74, tip.x, tip.y); c.stroke();
  c.strokeStyle = '#8a6a45'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(grip.x - 26, grip.y + 14);
  c.quadraticCurveTo(grip.x + 80, grip.y - 74, tip.x, tip.y); c.stroke();
  c.fillStyle = '#c9a227'; c.beginPath(); c.arc(grip.x + 16, grip.y - 6, 11, 0, 6.29); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(grip.x + 16, grip.y - 6, 4, 0, 6.29); c.fill();
  const active = ['casting', 'waiting', 'bite', 'reeling'].includes(s.phase);
  if (active) {
    const bx = s.phase === 'reeling' ? s.reel.fishX - 62 : s.bobber.x;
    const by = s.phase === 'reeling' ? s.reel.fishY - s.reel.jump * 120 : s.bobber.y;
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    const sag = s.phase === 'reeling' ? 6 : 42;
    c.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + sag, bx, by); c.stroke();
  }
  return tip;
}
function drawBobber(c, s) {
  if (!['casting', 'waiting', 'bite'].includes(s.phase)) return;
  const bob = s.phase === 'bite' ? Math.sin(s.time * 26) * 7 : Math.sin(s.time * 2.6) * 3;
  const { x, y } = s.bobber;
  c.fillStyle = '#e23b3b'; c.beginPath(); c.arc(x, y + bob, 11, 3.14, 6.29); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y + bob, 11, 0, 3.14); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(x, y + bob, 11, 0, 6.29); c.stroke();
  c.fillStyle = '#ffd166'; c.fillRect(x - 2, y + bob - 22, 4, 13);
  if (s.phase === 'bite') {
    text(c, '!', x, y - 58 + Math.sin(s.time * 10) * 5, 64, '#ffd166', 'center');
    text(c, 'BITE! CLICK!', x, y - 102, 30, '#ffffff', 'center');
  }
}
function drawParticles(c, s) {
  for (const p of s.particles) {
    c.globalAlpha = Math.max(0, 1 - p.age / p.life); c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1;
}
function drawAim(c, s) {
  if (s.phase !== 'aim' && s.phase !== 'charging') return;
  const tx = Math.max(420, Math.min(1210, s.aimX)), ty = Math.max(430, Math.min(660, s.aimY));
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.5; c.setLineDash([8, 8]);
  c.beginPath(); c.ellipse(tx, ty, 46, 15, 0, 0, 6.29); c.stroke(); c.setLineDash([]);
  text(c, 'cast here', tx, ty - 34, 21, '#ffffff', 'center');
  if (s.phase === 'charging') {
    panel(c, 470, 622, 340, 52);
    text(c, 'POWER', 492, 648, 22, PAPER);
    rr(c, 578, 634, 196, 28, 8); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
    const g = c.createLinearGradient(578, 0, 774, 0); g.addColorStop(0, '#57c785'); g.addColorStop(0.7, '#ffd166'); g.addColorStop(1, '#e23b3b');
    rr(c, 578, 634, 196 * s.power / 100, 28, 8); c.fillStyle = g; c.fill();
    text(c, Math.round(s.power) + '%', 796, 648, 24, '#ffd166');
  }
}
function drawReeling(c, s) {
  if (s.phase !== 'reeling' || !s.hooked) return;
  const sp = s.hooked.species, jump = s.reel.jump;
  const fx = s.reel.fishX, fy = s.reel.fishY - jump * 120;
  if (jump > 0.05) { // spray arc under the leaping fish
    c.fillStyle = 'rgba(235,250,255,0.85)';
    for (let i = 0; i < 14; i++) {
      const a = i / 13 * 3.14;
      c.beginPath(); c.arc(fx + Math.cos(a) * 74, s.reel.fishY + 16 - Math.sin(a) * 42, 4.5, 0, 6.29); c.fill();
    }
  }
  drawFishShape(c, fx, fy, 128 + s.hooked.kg * 9, sp, -1, -0.55 + jump * 0.5);
  text(c, sp.name + '  ' + s.hooked.kg.toFixed(2) + ' kg', fx, fy - 88, 30, '#ffffff', 'center');
  // tension + progress meters
  panel(c, 408, 596, 464, 96);
  const zone = tensionZone(s);
  text(c, 'TENSION', 432, 622, 21, PAPER);
  rr(c, 530, 608, 300, 27, 8); c.fillStyle = '#8c3524'; c.fill();
  rr(c, 530 + 300 * zone.low / 100, 608, 300 * (zone.high - zone.low) / 100, 27, 6); c.fillStyle = '#57c785'; c.fill();
  const nx = 530 + 300 * Math.max(0, Math.min(100, s.reel.tension)) / 100;
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(nx, 600); c.lineTo(nx - 9, 584); c.lineTo(nx + 9, 584); c.closePath(); c.fill();
  c.fillRect(nx - 2.5, 606, 5, 31);
  text(c, 'REEL-IN', 432, 664, 21, PAPER);
  rr(c, 530, 652, 300, 22, 8); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
  rr(c, 530, 652, 300 * Math.max(0, Math.min(1, s.reel.progress)), 22, 8); c.fillStyle = '#ffd166'; c.fill();
  text(c, 'HOLD to reel · ease off in the red!', 640, 574, 25, '#ffffff', 'center');
}
function drawHud(c, s) {
  panel(c, 16, 14, 1248, 76, 'rgba(16,38,52,0.92)');
  text(c, 'DAWNCATCH LEDGER', 38, 42, 34, '#ffd166');
  text(c, s.weather, 40, 70, 19, '#bfe3ef', 'left', 'normal');
  const cells = [
    ['COINS', String(s.coins), '#ffd166'],
    ['CAUGHT', String(s.caughtCount) + ' fish', '#ffffff'],
    ['DAY WORTH', s.earnedToday + ' / ' + s.quota, s.earnedToday >= s.quota ? '#7be495' : '#ffffff'],
    ['TIME LEFT', formatClock(s.dayLeft), s.dayLeft < 30 ? '#ff9a8a' : '#ffffff'],
    ['COMBO', 'x' + s.combo, '#ffb4d9'],
  ];
  cells.forEach(([label, val, col], i) => {
    const x = 478 + i * 158;
    text(c, label, x, 34, 17, '#9fc6d8', 'center');
    text(c, val, x, 64, 31, col, 'center');
  });
  // quota bar
  rr(c, 38, 96, 1204, 10, 5); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fill();
  rr(c, 38, 96, 1204 * Math.min(1, s.earnedToday / s.quota), 10, 5); c.fillStyle = '#7be495'; c.fill();
}
function drawLogPanel(c, s, big = false) {
  const x = big ? 852 : 1012, y = big ? 122 : 118, w = big ? 392 : 252, h = big ? 470 : 300;
  panel(c, x, y, w, h, 'rgba(255,247,230,0.96)');
  text(c, "CATCH LOG", x + 20, y + 30, big ? 30 : 24, INK);
  text(c, 'day worth ' + s.earnedToday + ' coins', x + 20, y + (big ? 64 : 58), big ? 22 : 18, '#8c5a2b');
  c.strokeStyle = '#d9c39a'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + 18, y + (big ? 82 : 74)); c.lineTo(x + w - 18, y + (big ? 82 : 74)); c.stroke();
  const rows = s.log.slice(-(big ? 8 : 5)).reverse();
  if (!rows.length) text(c, 'No fish yet — cast!', x + 20, y + 112, 20, '#6b7c86', 'left', 'normal');
  rows.forEach((e, i) => {
    const ry = y + (big ? 118 : 106) + i * (big ? 46 : 42);
    drawFishShape(c, x + 58, ry, big ? 54 : 44, e.species, 1, 0);
    text(c, e.species.name, x + 96, ry - 10, big ? 21 : 18, INK);
    text(c, e.kg.toFixed(2) + ' kg · +' + e.value + ' coins', x + 96, ry + 13, big ? 18 : 16, '#8c5a2b', 'left', 'normal');
  });
}
function drawMessage(c, s) {
  if (s.time < s.messageUntil && s.message) {
    panel(c, 300, 118, 680, 54, 'rgba(16,38,52,0.9)');
    text(c, s.message, 640, 145, 26, '#ffe9b8', 'center');
  }
  panel(c, 252, 678, 776, 36, 'rgba(16,38,52,0.82)');
  text(c, CONTROLS_LINE, 640, 696, 19, '#dff2fa', 'center', 'normal');
}
function drawTitle(c, s) {
  c.fillStyle = 'rgba(10,28,40,0.42)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 128, 700, 404, 'rgba(255,247,230,0.97)');
  text(c, 'DAWNCATCH', 640, 196, 76, INK, 'center');
  text(c, 'L E D G E R', 640, 254, 44, '#c94f38', 'center');
  drawFishShape(c, 640, 322, 170, { color: '#f2a541', belly: '#ffe3a3', fin: '#d97b29' }, 1, -0.08);
  text(c, 'One dawn. One dock. Earn ' + s.quota + ' coins before the sun is high.', 640, 392, 24, '#41586a', 'center', 'normal');
  text(c, 'Aim with the mouse · hold to charge · release to cast', 640, 428, 22, '#41586a', 'center', 'normal');
  text(c, 'Hook the bite, then keep tension in the green to land it.', 640, 458, 22, '#41586a', 'center', 'normal');
  rr(c, 490, 484, 300, 58, 14); c.fillStyle = '#c94f38'; c.fill();
  text(c, 'START FISHING  (Enter)', 640, 513, 27, '#ffffff', 'center');
}
function drawCaught(c, s) {
  if (s.phase !== 'caught' || !s.lastCatch) return;
  const e = s.lastCatch;
  panel(c, 372, 168, 536, 330, 'rgba(255,247,230,0.98)');
  text(c, 'CAUGHT!  #' + s.caughtCount, 640, 208, 40, '#c94f38', 'center');
  drawFishShape(c, 640, 292, 230, e.species, 1, -0.06);
  text(c, e.species.name, 640, 372, 42, INK, 'center');
  text(c, e.species.rarity + ' · ' + e.kg.toFixed(2) + ' kg · +' + e.value + ' coins', 640, 414, 27, '#8c5a2b', 'center');
  text(c, 'Day worth now ' + s.earnedToday + ' / ' + s.quota + ' coins', 640, 452, 24, '#2f6f6a', 'center');
  text(c, 'Click or press Space to cast again · B for shop', 640, 484, 20, '#6b7c86', 'center', 'normal');
}
function drawShop(c, s) {
  if (s.phase !== 'shop') return;
  c.fillStyle = 'rgba(10,28,40,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 120, 110, 700, 500, 'rgba(255,247,230,0.98)');
  text(c, 'TACKLE SHOP', 160, 152, 42, INK);
  text(c, 'Coins: ' + s.coins + '   ·   Day worth: ' + s.earnedToday + ' / ' + s.quota, 160, 192, 25, '#8c5a2b');
  SHOP_ITEMS.forEach((item, i) => {
    const y = 232 + i * 112, lvl = s.upgrades[item.key], price = nextPrice(s, item);
    rr(c, 152, y, 636, 96, 14); c.fillStyle = '#fff'; c.fill();
    c.strokeStyle = '#d9c39a'; c.lineWidth = 2; c.stroke();
    rr(c, 172, y + 18, 86, 60, 10); c.fillStyle = ['#c94f38', '#e8a13a', '#6a5acd'][i]; c.fill();
    text(c, item.icon, 215, y + 48, 22, '#fff', 'center');
    text(c, item.name + '   ' + '★'.repeat(lvl) + '☆'.repeat(3 - lvl), 278, y + 32, 27, INK);
    text(c, item.desc, 278, y + 64, 20, '#5a6e7c', 'left', 'normal');
    rr(c, 646, y + 22, 122, 52, 10);
    c.fillStyle = price === null ? '#9db3a8' : s.coins >= price ? '#2f8f5b' : '#b08a7a'; c.fill();
    text(c, price === null ? 'MAX' : price + ' coins', 707, y + 40, 21, '#fff', 'center');
    text(c, 'press ' + (i + 1), 707, y + 62, 16, '#eafff2', 'center', 'normal');
  });
  text(c, 'Keys 1 / 2 / 3 buy · B or Esc closes · the day clock pauses here', 470, 582, 21, '#6b7c86', 'center', 'normal');
  drawLogPanel(c, s, true);
}
function drawDayEnd(c, s) {
  if (s.phase !== 'dayend') return;
  c.fillStyle = 'rgba(10,28,40,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 120, 680, 470, 'rgba(255,247,230,0.98)');
  const won = s.earnedToday >= s.quota;
  text(c, won ? 'QUOTA MET!' : "DAY'S LEDGER", 640, 176, 54, won ? '#2f8f5b' : INK, 'center');
  text(c, 'The sun is high and the dock ledger closes.', 640, 222, 23, '#5a6e7c', 'center', 'normal');
  const best = s.log.reduce((a, e) => (!a || e.value > a.value ? e : a), null);
  const lines = [
    ['Fish caught', String(s.caughtCount)],
    ['Day worth', s.earnedToday + ' / ' + s.quota + ' coins'],
    ['Coins in purse', String(s.coins)],
    ['Best combo', 'x' + s.bestCombo],
    ['Finest catch', best ? best.species.name + ' (' + best.kg.toFixed(2) + ' kg, ' + best.value + ' coins)' : '—'],
  ];
  lines.forEach(([k, v], i) => {
    text(c, k, 410, 282 + i * 46, 26, '#41586a');
    text(c, v, 870, 282 + i * 46, 27, INK, 'right');
  });
  if (best) drawFishShape(c, 640, 528, 120, best.species, 1, 0);
  rr(c, 490, 556 - 14, 300, 0, 1); // spacer no-op keeps layout honest
  text(c, 'Press R or click to fish another dawn', 640, 566, 24, '#c94f38', 'center');
}
export function drawGame(c, s) {
  c.clearRect(0, 0, W, H);
  drawSkyAndHills(c, s);
  drawWater(c, s);
  const grip = drawDockAndAngler(c, s);
  drawRodAndLine(c, s, grip);
  drawBobber(c, s);
  drawAim(c, s);
  drawReeling(c, s);
  drawParticles(c, s);
  drawHud(c, s);
  if (s.phase !== 'shop') drawLogPanel(c, s, false);
  drawMessage(c, s);
  if (s.phase === 'title') drawTitle(c, s);
  drawCaught(c, s);
  drawShop(c, s);
  drawDayEnd(c, s);
  if (s.phase === 'waiting' && s.time >= s.messageUntil) text(c, 'Waiting for a bite… watch the shadows', 640, 150, 28, '#ffffff', 'center');
}
