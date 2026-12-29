// Shared by every effect (2D and 3D): seeded noise, colour of light, tiles, scratch canvases, and the emissive layer.
// Everything here is a pure function of (seed, time). No Math.random, no clock.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const time = (o) => o.t ?? (o.frame ?? 0) / (o.fps || 30);

export function rnd(seed, i = 0) { // 0..1, always the same for the same seed and index
  let h = Math.imul(Math.round(seed * 1000) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(i + 1, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const wrap = (a, n) => ((a % n) + n) % n;
// value noise that repeats every `per` cells (per = 0: never), and fractal noise made of it; both 0..1
export function noise2(x, y, seed = 1, per = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi), at = (a, b) => rnd(seed, (per ? wrap(a, per) : a & 4095) * 4099 + (per ? wrap(b, per) : b & 4095));
  return lerp(lerp(at(xi, yi), at(xi + 1, yi), u), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), u), v);
}
export function fbm(x, y, seed = 1, oct = 4, per = 0) { let s = 0, a = 0.5, n = 0, f = 1; for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f, seed + i * 7, per * f); n += a; a *= 0.5; f *= 2; } return s / n; }
// 1 = steady. A lamp that flickers: two slow waves and short seeded dips, the same at the same t
export function flicker(t, seed = 1, amt = 0.1) { if (!amt) return 1; const n = noise2(t * 9, 0.5, seed) * 0.6 + noise2(t * 23, 7.5, seed + 3) * 0.4, dip = rnd(seed + 5, Math.floor(t * 12)) < amt * 0.25 ? 0.5 : 0; return clamp(1 - amt * (n * 0.8 + dip), 0, 1); }

export const hexRgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const rgba = (c, a = 1) => { const [r, g, b] = typeof c === 'string' ? hexRgb(c) : c; return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`; };
export const mixRgb = (a, b, k) => { a = typeof a === 'string' ? hexRgb(a) : a; b = typeof b === 'string' ? hexRgb(b) : b; return a.map((v, i) => lerp(v, b[i], k)); };
export function kelvin(k) { // colour of a glowing body, [r, g, b] 0..255; 2700-3400 = household lamps, 6500 = daylight
  k /= 100; const c = (v) => clamp(v, 0, 255);
  return [k <= 66 ? 255 : c(329.7 * Math.pow(k - 60, -0.1332)), k <= 66 ? c(99.47 * Math.log(k) - 161.12) : c(288.12 * Math.pow(k - 60, -0.0755)), k >= 66 ? 255 : k <= 19 ? 0 : c(138.52 * Math.log(k - 10) - 305.04)];
}

export const makeCanvas = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
// A painted texture that never changes again: a fresh canvas is sampled a little differently on its first use, a bitmap always the same.
export const frozen = (c) => (c.transferToImageBitmap ? c.transferToImageBitmap() : c);
const POOL = new Map();
export function scratch(name, w, h) { // a reusable canvas, always handed over clean
  const key = `${name}:${w}x${h}`; let c = POOL.get(key); if (!c) { if (POOL.size > 90) POOL.clear(); c = makeCanvas(w, h); POOL.set(key, c); }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); return x;
}
// Own drawing state, so a picture never depends on what was drawn before on the same canvas.
export function begin(ctx) { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.filter = 'none'; }

// ---------- emissive layer: which pixels are light sources ----------
// Lamps, screens and sparks also draw their shape here (small, one per canvas). CinematicPost blooms only these pixels.
const MASKS = new WeakMap(), MW = 270;
function maskOf(ctx) { const c = ctx.canvas; let m = MASKS.get(c); const h = Math.round(MW * c.height / c.width); if (!m || m.h !== h) { m = { h, x: makeCanvas(MW, h).getContext('2d'), used: false }; MASKS.set(c, m); } return m; }
export function resetEmissive(ctx) { const m = maskOf(ctx); if (m.used) { m.x.setTransform(1, 0, 0, 1, 0, 0); m.x.clearRect(0, 0, MW, m.h); m.used = false; } }
export function emit(ctx, draw) { // draw(x) paints the glowing shape in the current units of ctx, alpha = how bright
  const m = maskOf(ctx), k = MW / ctx.canvas.width, t = ctx.getTransform(); m.used = true;
  m.x.save(); m.x.setTransform(t.a * k, t.b * k, t.c * k, t.d * k, t.e * k, t.f * k); m.x.globalAlpha = 1; m.x.globalCompositeOperation = 'lighter'; draw(m.x); m.x.restore();
}
export function coverEmissive(ctx, src) { // the picture `src` (same framing) was drawn in front: it hides the lamps behind it and brings its own
  const m = maskOf(ctx), s = MASKS.get(src);
  m.x.save(); m.x.setTransform(1, 0, 0, 1, 0, 0); m.x.globalAlpha = 1;
  if (m.used) { m.x.globalCompositeOperation = 'destination-out'; m.x.drawImage(src, 0, 0, MW, m.h); }
  if (s && s.used) { m.x.globalCompositeOperation = 'lighter'; m.x.drawImage(s.x.canvas, 0, 0, MW, m.h); m.used = true; s.x.setTransform(1, 0, 0, 1, 0, 0); s.x.clearRect(0, 0, MW, s.h); s.used = false; }
  m.x.restore();
}
export const emissiveOf = (ctx) => { const m = maskOf(ctx); return m.used ? m.x.canvas : null; };
