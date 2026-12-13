// input.js — mouse aim + press/hold, and every keyboard shortcut in one place.
export function toGameCoords(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return { x: (event.clientX - r.left) / r.width * 1280, y: (event.clientY - r.top) / r.height * 720 };
}
export function attachInput(canvas, state, handlers) {
  canvas.addEventListener('pointermove', (e) => {
    const p = toGameCoords(canvas, e); state.aimX = p.x; state.aimY = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGameCoords(canvas, e); state.aimX = p.x; state.aimY = p.y; state.mouseDown = true;
    handlers.press(p);
  });
  window.addEventListener('pointerup', () => { state.mouseDown = false; handlers.release(); });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    state.keys[e.key.toLowerCase()] = true;
    handlers.key(e.key.toLowerCase(), e);
    if ([' ', 'arrowup', 'arrowdown'].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { state.keys[e.key.toLowerCase()] = false; });
}
export const CONTROLS_LINE = 'Mouse aim · HOLD click/Space: charge & reel · release: cast · B: shop · L: log · R: restart';
