// UI-only state (not saved) + one animation loop for every live canvas on the current page.
export const state = { selShot: 0, safe: false, player: null, motion: null };

const loops = new Set();
let raf = 0;
function tick() {
  const t = performance.now() / 1000;
  for (const l of loops) {
    if (!l.el.isConnected) { loops.delete(l); continue; }
    try { l.fn(t); } catch (e) { console.error(e); loops.delete(l); }
  }
  raf = loops.size ? requestAnimationFrame(tick) : 0;
}
export function anim(el, fn) {
  loops.add({ el, fn });
  if (!raf) raf = requestAnimationFrame(tick);
}
export function stopAll() { loops.clear(); }
