// shop.js — the tackle stall: three upgrade ladders bought with catch coins.
export const SHOP_ITEMS = [
  { key: 'rod',  name: 'Sturdy Rod',   icon: 'ROD',  desc: 'Wider safe tension zone, faster reel-in.', prices: [80, 160, 300] },
  { key: 'bait', name: 'Golden Bait',  icon: 'BAIT', desc: 'Fish bite sooner and linger longer.',      prices: [60, 130, 240] },
  { key: 'lure', name: 'Prism Lure',   icon: 'LURE', desc: 'Rare and legendary fish visit more often.', prices: [100, 210, 380] },
];
export function nextPrice(state, item) {
  const lvl = state.upgrades[item.key];
  return lvl >= item.prices.length ? null : item.prices[lvl];
}
export function buyItem(state, index) {
  const item = SHOP_ITEMS[index]; if (!item) return 'No such item.';
  const price = nextPrice(state, item);
  if (price === null) return item.name + ' is already at its best.';
  if (state.coins < price) return 'Not enough coins for ' + item.name + ' (needs ' + price + ').';
  state.coins -= price; state.upgrades[item.key]++;
  return item.name + ' upgraded to level ' + state.upgrades[item.key] + '!';
}
export function tensionZone(state) {
  const half = 17 + state.upgrades.rod * 5;
  return { low: 50 - half, high: 50 + half };
}
