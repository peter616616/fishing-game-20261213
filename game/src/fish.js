// fish.js — species table, weighted rolls, shadow swimmers under the surface.
export const SPECIES = [
  { name: 'Sun Perch',    rarity: 'Common',    color: '#f2a541', belly: '#ffe3a3', fin: '#d97b29', minKg: 0.2, maxKg: 0.9,  base: 18,  strength: 0.7,  chance: 34 },
  { name: 'Moss Carp',    rarity: 'Common',    color: '#7fa653', belly: '#d8e6b0', fin: '#55763a', minKg: 0.8, maxKg: 2.6,  base: 30,  strength: 1.0,  chance: 26 },
  { name: 'Silver Dace',  rarity: 'Uncommon',  color: '#b9cdd6', belly: '#f4fbfc', fin: '#7d9aa8', minKg: 0.3, maxKg: 1.1,  base: 46,  strength: 0.9,  chance: 16 },
  { name: 'Ember Trout',  rarity: 'Uncommon',  color: '#e0654a', belly: '#ffd9b8', fin: '#a83e2c', minKg: 0.7, maxKg: 2.2,  base: 72,  strength: 1.25, chance: 11 },
  { name: 'Moon Koi',     rarity: 'Rare',      color: '#f6ead2', belly: '#ffffff', fin: '#d94f30', minKg: 1.2, maxKg: 3.8,  base: 150, strength: 1.45, chance: 7 },
  { name: 'Glass Eel',    rarity: 'Rare',      color: '#6fd3c9', belly: '#d9fffa', fin: '#2f8f96', minKg: 0.5, maxKg: 1.8,  base: 185, strength: 1.6,  chance: 4 },
  { name: 'Aurora Salmon',rarity: 'Legendary', color: '#8f7fe8', belly: '#ffe6f4', fin: '#4c3fa3', minKg: 2.4, maxKg: 6.5,  base: 420, strength: 1.9,  chance: 2 },
];
export function rollSpecies(rng, lureLevel) {
  const weights = SPECIES.map((s, i) => s.chance * (1 + lureLevel * 0.35 * Math.max(0, i - 2)));
  let total = weights.reduce((a, b) => a + b, 0), roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}
export function makeCatch(rng, lureLevel, combo) {
  const sp = rollSpecies(rng, lureLevel);
  const kg = +(sp.minKg + rng() * (sp.maxKg - sp.minKg)).toFixed(2);
  const sizeBonus = Math.round((kg - sp.minKg) / Math.max(0.1, sp.maxKg - sp.minKg) * sp.base * 0.8);
  const comboBonus = Math.min(combo, 5) * 6;
  return { species: sp, kg, value: sp.base + sizeBonus + comboBonus, comboBonus };
}
export function spawnShadow(state) {
  const sp = rollSpecies(state.rng, state.upgrades.lure);
  const fromLeft = state.rng() < 0.5;
  return {
    species: sp, x: fromLeft ? 330 : 1260, y: 470 + state.rng() * 190,
    vx: (fromLeft ? 1 : -1) * (28 + state.rng() * 46), size: 34 + state.rng() * 46,
    wobble: state.rng() * 6.28, interested: false,
  };
}
export function updateShadows(state, dt) {
  while (state.shadows.length < 7) state.shadows.push(spawnShadow(state));
  for (const f of state.shadows) {
    f.wobble += dt * 3;
    if (state.phase === 'waiting' && f.interested) {
      const dx = state.bobber.x - f.x, dy = (state.bobber.y + 26) - f.y;
      f.x += Math.sign(dx) * Math.min(Math.abs(dx), 95 * dt);
      f.y += Math.sign(dy) * Math.min(Math.abs(dy), 55 * dt);
      f.vx = Math.sign(dx) * 40;
    } else {
      f.x += f.vx * dt; f.y += Math.sin(f.wobble) * 7 * dt;
    }
    if (f.x < 300 || f.x > 1300) Object.assign(f, spawnShadow(state));
  }
}
export function rarityColor(rarity) {
  return { Common: '#cfe3c0', Uncommon: '#9fd8e8', Rare: '#ffd166', Legendary: '#e8b4ff' }[rarity] || '#fff';
}
