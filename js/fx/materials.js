// Surfaces with depth, 2D: gradient by light direction + a fine procedural texture + inner shadow + bevel + gloss. Never one flat colour.
import { TAU, begin, clamp, coverEmissive, fbm, frozen, makeCanvas, mixRgb, noise2, rgba, rnd, scratch } from './core.js';
import { bevel, innerShadow } from './geometry.js';
import { lightingOf } from './lighting.js';

// ---------- seamless texture tiles: white and black specks with low alpha, so they work on any colour ----------
const T = 256, TILES = new Map();
const KIND = { // value -1 .. 1 at pixel x, y
  grain: (x, y, s) => rnd(s, y * T + x) * 2 - 1,
  plaster: (x, y, s) => (fbm(x / 32, y / 32, s, 4, 8) - 0.5) * 3 + (rnd(s, y * T + x) - 0.5) * 0.7,
  brushed: (x, y, s) => (noise2(x / 64, y / 1, s, 0) * 0.7 + rnd(s + 1, y) * 0.3 - 0.5) * 2.2 * (0.6 + 0.4 * Math.sin((x / T) * TAU) ** 2),
  wood: (x, y, s) => Math.sin((y / T) * TAU * 9 + fbm(x / 128, y / 32, s, 3, 0) * 9 * Math.sin((x / T) * Math.PI)) * 0.75 + (rnd(s, y * T + (x >> 4)) - 0.5) * 0.7,
  fabric: (x, y, s) => (((x >> 1) + (y >> 1)) % 2 ? 0.55 : -0.55) * (0.6 + 0.4 * rnd(s, (y >> 1) * T + (x >> 1))) + (rnd(s + 2, y * T + x) - 0.5) * 0.4,
  asphalt: (x, y, s) => { const q = noise2(x / 2.2, y / 2.2, s, 0); return (q > 0.74 ? 1.1 : q < 0.25 ? -1.1 : 0) + (rnd(s, y * T + x) - 0.5) * 0.8; },
};
export function tile(kind = 'grain', seed = 1) {
  const key = kind + seed; let c = TILES.get(key); if (c) return c; c = makeCanvas(T, T); const x = c.getContext('2d'), im = x.createImageData(T, T), f = KIND[kind];
  for (let i = 0; i < T * T; i++) { const v = clamp(f(i % T, Math.floor(i / T), seed), -1, 1), o = i * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = v > 0 ? 255 : 0; im.data[o + 3] = Math.abs(v) * 255; }
  x.putImageData(im, 0, 0); c = frozen(c); TILES.set(key, c); return c;
}
// A fine texture over an area. It is glued to the current transform, so it moves with the wall and never swims. amt 0.02 - 0.06
export function surfaceGrain(ctx, x, y, w, h, { amt = 0.035, kind = 'plaster', seed = 1, scale = 2 } = {}) {
  begin(ctx); const p = ctx.createPattern(tile(kind, seed), 'repeat'); p.setTransform(new DOMMatrix([scale, 0, 0, scale, 0, 0])); ctx.globalAlpha *= amt; ctx.fillStyle = p; ctx.fillRect(x, y, w, h); ctx.restore();
}

// ---------- presets ----------
// stops: how the base colour changes from the lit side (0) to the far side (1), -1 black .. 1 white; gloss: sharp streak of light
export const MATERIALS = {
  ceramic: { color: '#eef3f4', stops: [0.55, 0.12, 0, -0.2, -0.3], tex: 'grain', amt: 0.02, gloss: 0.75, bevel: 1, shade: 0.24 },
  plastic: { color: '#d8434a', stops: [0.4, 0.1, 0, -0.18, -0.34], tex: 'grain', amt: 0.025, gloss: 0.55, bevel: 0.9, shade: 0.3 },
  brushedMetal: { color: '#b9c2cb', stops: [0.1, 0.55, -0.12, 0.28, -0.36], tex: 'brushed', amt: 0.1, gloss: 0.6, bevel: 1, shade: 0.26 },
  warmWood: { color: '#a8703c', stops: [0.26, 0.08, 0, -0.14, -0.32], tex: 'wood', amt: 0.13, gloss: 0.12, bevel: 0.8, shade: 0.34 },
  fabric: { color: '#e06a58', stops: [0.2, 0.08, 0, -0.12, -0.28], tex: 'fabric', amt: 0.07, gloss: 0, bevel: 0.35, shade: 0.34 },
  frostedGlass: { color: '#dff1f6', stops: [0.6, 0.2, 0, 0.1, -0.14], tex: 'grain', amt: 0.045, gloss: 0.5, bevel: 0.9, shade: 0.12, alpha: 0.62 },
  wetAsphalt: { color: '#3a4152', stops: [0.2, 0.04, -0.1, -0.24, -0.4], tex: 'asphalt', amt: 0.1, gloss: 0.35, bevel: 0, shade: 0.3 },
  plaster: { color: '#d9c6a8', stops: [0.18, 0.06, 0, -0.08, -0.2], tex: 'plaster', amt: 0.05, gloss: 0, bevel: 0, shade: 0.2 },
};
// Paints `path` (Path2D) with a preset. box = [x, y, w, h] of the shape; color overrides the preset's; size = bevel width; round: 'x' for a standing tube
export function fillMaterial(ctx, path, name, box, o = {}) {
  const m = { ...MATERIALS[name], ...o }, [x, y, w, h] = box, light = o.light ?? -0.75 * Math.PI, lx = Math.cos(light), ly = Math.sin(light), S = Math.min(w, h);
  const cx = x + w / 2, cy = y + h / 2, r = Math.hypot(w, h) / 2, d = m.round === 'x' ? [x, 0, x + w, 0] : m.round === 'y' ? [0, y, 0, y + h] : [cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r];
  begin(ctx); ctx.save(); ctx.globalAlpha *= m.alpha ?? 1; const g = ctx.createLinearGradient(...d); m.stops.forEach((k, i) => g.addColorStop(i / (m.stops.length - 1), rgba(mixRgb(m.color, k > 0 ? [255, 252, 244] : [24, 10, 40], Math.abs(k))))); ctx.fillStyle = g; ctx.fill(path); ctx.restore();
  ctx.save(); ctx.clip(path); surfaceGrain(ctx, x, y, w, h, { amt: m.amt, kind: m.tex, seed: o.seed || 1, scale: o.texScale || Math.max(0.6, S / 300) });
  if (m.gloss > 0) { const gx = m.round === 'y' ? 0 : w * 0.2, q = ctx.createLinearGradient(x + gx, 0, x + gx + w * 0.16, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, `rgba(255,255,255,${m.gloss * 0.6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = q; if (m.round !== 'y') ctx.fillRect(x, y + h * 0.06, w, h * 0.82); }
  ctx.restore();
  if (m.shade > 0) innerShadow(ctx, path, { size: S * 0.16, dx: lx * S * 0.05, dy: ly * S * 0.05, alpha: m.shade });
  if (m.bevel > 0) bevel(ctx, path, { size: o.size ?? clamp(S * 0.05, 2, 12), light, hi: 0.5 * m.bevel, lo: 0.34 * m.bevel });
  ctx.restore();
}

// ---------- people and hero props: drawn on their own layer, then shaded as one body ----------
// draw(layerCtx) paints the subject in the units of ctx. box = [x, y, w, h] that surely holds it, size = its height (sets rim width). Returns what draw returned.
let depth = 0; // a lit prop may be drawn inside a lit person: every level has its own layer
export function litSubject(ctx, draw, { box, size = 700, mood = 'day', rim = 1, shade = 1, before } = {}) {
  const cw = ctx.canvas.width, ch = ctx.canvas.height, m = ctx.getTransform(), L = lightingOf(mood), lx = Math.cos(L.light), ly = Math.sin(L.light), px = size * Math.hypot(m.a, m.b);
  let X0 = 0, Y0 = 0, X1 = cw, Y1 = ch;
  if (box) { const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => [box[0] + a * box[2], box[1] + b * box[3]]).map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]); X0 = clamp(Math.floor(Math.min(...c.map((q) => q[0]))), 0, cw); X1 = clamp(Math.ceil(Math.max(...c.map((q) => q[0]))), 0, cw); Y0 = clamp(Math.floor(Math.min(...c.map((q) => q[1]))), 0, ch); Y1 = clamp(Math.ceil(Math.max(...c.map((q) => q[1]))), 0, ch); }
  const w = X1 - X0, h = Y1 - Y0, A = scratch('subject' + depth, cw, ch); A.setTransform(m); let out; depth++; try { out = draw(A); } finally { depth--; } if (w < 2 || h < 2) return out;
  A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1;
  // the silhouette moved by (dx, dy); where the picture edge cuts the body, the body goes on, so no false edge appears there
  const moved = (e, f, dx, dy) => { const X = X0 + dx, Y = Y0 + dy, D = (sx, sy, sw, sh, x, y, ww, hh) => e.drawImage(A.canvas, sx, sy, sw, sh, x / f, y / f, ww / f, hh / f); D(X0, Y0, w, h, X, Y, w, h);
    if (Y1 === ch && dy < 0) D(X0, ch - 1, w, 1, X, Y + h - 1, w, 2 - dy); if (Y0 === 0 && dy > 0) D(X0, 0, w, 1, X, -1, w, dy + 2); if (X1 === cw && dx < 0) D(cw - 1, Y0, 1, h, X + w - 1, Y, 2 - dx, h); if (X0 === 0 && dx > 0) D(0, Y0, 1, h, -1, Y, dx + 2, h); };
  const edge = (name, f, steps, color) => { // a strip along one side of the silhouette; several steps = a gradient; f = drawn that much smaller
    const e = scratch(name + depth, Math.ceil(cw / f), Math.ceil(ch / f)); e.drawImage(A.canvas, X0, Y0, w, h, X0 / f, Y0 / f, w / f, h / f); e.globalCompositeOperation = 'destination-out';
    for (const [d, a] of steps) { e.globalAlpha = a; moved(e, f, lx * d, ly * d); } e.globalAlpha = 1; e.globalCompositeOperation = 'source-atop'; e.fillStyle = color; e.fillRect(X0 / f, Y0 / f, w / f, h / f); return e.canvas; };
  const D = clamp(px * 0.06, 5, 90), R = clamp(px * 0.007, 1.3, 9), put = (c, f, a) => { if (a <= 0) return; A.globalAlpha = Math.min(1, a); A.drawImage(c, X0 / f, Y0 / f, w / f, h / f, X0, Y0, w, h); };
  A.globalCompositeOperation = 'source-atop'; A.imageSmoothingQuality = 'low'; // bilinear is enough for a soft strip and three times faster
  if (shade > 0) put(edge('subject-shade', 10, [0.12, 0.3, 0.5, 0.75, 1, 1.35, 1.75].map((k) => [D * k, 0.3]), L.shade[0]), 10, L.shade[1] * 1.25 * shade); // the far side of the body turns away from the light
  if (rim > 0) put(edge('subject-rim', 2, [[-R * 0.55, 0.55], [-R, 1]], L.rim[0]), 2, L.rim[1] * rim); // thin line of light on the near side
  A.globalAlpha = 1; A.globalCompositeOperation = 'source-over';
  if (before) before(A.canvas); // e.g. the reflection on a wet floor, which lies under the person
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(A.canvas, X0, Y0, w, h, X0, Y0, w, h); ctx.restore(); coverEmissive(ctx, A.canvas); return out;
}
