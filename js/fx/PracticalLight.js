// A lamp you can see, 2D: bright core + soft halo + a cone and a pool of light on what is near it. The core also goes to the emissive layer,
// so only it blooms in CinematicPost.
import { TAU, begin, emit, flicker, kelvin, mixRgb, rgba, time } from './core.js';

// x, y; r = size of the core; core: 'bulb' | 'none' | Path2D | (ctx) => draws the glowing shape itself (screen, tube, neon letters)
// color or k (kelvin, default 3000); intensity 0..; radius = reach of the halo; flicker 0..1 (seeded);
// cone { angle, spread, length, alpha } (canvas radians, PI/2 = down); pool { x, y, rx, ry, alpha } = light lying on a floor, table or wall
export function PracticalLight(ctx, o) {
  const { x = 0, y = 0, r = 18, core = 'bulb', intensity = 1, radius = r * 9, seed = 1, cone, pool, halo = 0.55, bloom = 1 } = o, t = time(o), k = intensity * flicker(t, seed, o.flicker || 0); if (k <= 0) return;
  const c = o.color || kelvin(o.k || 3000), hot = mixRgb(c, [255, 255, 250], 0.72), A = (a) => Math.min(1, a * k);
  begin(ctx); ctx.globalCompositeOperation = 'screen'; // additive, but a bright wall never burns out to flat white
  if (cone) { const { angle = Math.PI / 2, spread = 0.7, length = radius * 1.6, alpha = 0.26 } = cone; const N = 14; for (let i = 0; i < N; i++) { const w = 1 - (i / N) * 0.85, q = 1.5 / N; // many thin cones inside each other: no visible edge
    const s = spread * w / 2, g = ctx.createRadialGradient(x, y, r * 0.5, x, y, length); g.addColorStop(0, rgba(c, A(alpha * q))); g.addColorStop(0.5, rgba(c, A(alpha * q * 0.4))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, length, angle - s, angle + s); ctx.closePath(); ctx.fill(); } }
  if (pool) { const { rx = radius, ry = rx * 0.25, alpha = 0.3 } = pool; ctx.save(); ctx.translate(pool.x ?? x, pool.y ?? y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(c, A(alpha))); g.addColorStop(0.55, rgba(c, A(alpha * 0.35))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); }
  if (halo > 0) { const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, radius); g.addColorStop(0, rgba(c, A(halo))); g.addColorStop(0.18, rgba(c, A(halo * 0.45))); g.addColorStop(0.5, rgba(c, A(halo * 0.12))); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2); }
  ctx.restore();
  const paint = (q, mask) => { if (core === 'bulb') { const g = q.createRadialGradient(x - r * 0.15, y - r * 0.15, 0, x, y, r); g.addColorStop(0, rgba([255, 255, 252], Math.min(1, k))); g.addColorStop(0.6, rgba(hot, Math.min(1, k))); g.addColorStop(1, rgba(c, Math.min(1, k) * (mask ? 1 : 0.9))); q.fillStyle = g; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } else if (core instanceof Path2D) { q.fillStyle = rgba(hot, Math.min(1, k)); q.fill(core); } else if (typeof core === 'function') core(q, mask); };
  if (core !== 'none') { begin(ctx); paint(ctx, false); ctx.restore(); if (bloom > 0) emit(ctx, (m) => { m.globalAlpha = Math.min(1, bloom * k); paint(m, true); }); }
}
// For light that a scene draws itself (flames, sparks, a moon, a lit window): tells CinematicPost "this spot is a light source".
export { emit } from './core.js';
export function emitSpot(ctx, x, y, rx, ry = rx, k = 1) { if (k <= 0) return; emit(ctx, (m) => { m.translate(x, y); m.scale(1, ry / rx); const g = m.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(255,255,255,${Math.min(1, k)})`); g.addColorStop(0.7, `rgba(255,255,255,${Math.min(1, k) * 0.8})`); g.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = g; m.fillRect(-rx, -rx, rx * 2, rx * 2); }); }
