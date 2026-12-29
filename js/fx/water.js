// WaterFX: the only place where water is drawn. Drops, drips, puddles, ripples, splashes, streams, water bodies, rain.
// Pure functions of time: pass `t` (seconds) or `frame` + `fps`, plus a `seed`. No Math.random, no state between frames, so scrubbing,
// re-rendering and rendering in parallel parts always give the same picture. Usage guide: RULES.md 9.1.
//
//   import { WaterDropletCluster, WaterDrip } from '../fx/index.js';
//   WaterDropletCluster(ctx, { x: 0, y: 0, w: 150, h: 310, seed: 7, wetness: 0.8, slideSpeed: 14, t });
//
// Angles are canvas radians (0 = right, PI/2 = down). x, y, w, h are in the units of the current ctx transform.

const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
const mod = (a, n) => ((a % n) + n) % n;
const time = (o) => o.t ?? (o.frame ?? 0) / (o.fps || 30);

export function rnd(seed, i = 0) { // 0..1, always the same for the same seed and index
  let h = Math.imul(Math.round(seed * 1000) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(i + 1, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// ---------- shared style ----------
export const WATER_STYLE = Object.freeze({ tintColor: '#6ec3ff', lightAngle: -0.75 * PI, outlineOpacity: 0.42, opacity: 1 }); // light from the top left
let theme = WATER_STYLE;
export function setWaterTheme(style) { theme = style ? { ...WATER_STYLE, ...style } : WATER_STYLE; } // renderFrame sets it from series.water for every frame

const PAL = new Map();
const hex = (c) => { const h = c.replace('#', ''), f = h.length === 3 ? [...h].map((q) => q + q).join('') : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
function look(style) { // resolved style + colour helpers: L(alpha) light, D(alpha) tint, E(alpha) dark edge
  const s = style ? { ...theme, ...style } : theme;
  let c = PAL.get(s.tintColor);
  if (!c) { const d = hex(s.tintColor), mix = (to, k) => d.map((v, i) => Math.round(lerp(v, to[i], k)));
    c = { light: s.tintColor === WATER_STYLE.tintColor ? [215, 242, 255] : mix([255, 255, 255], 0.74), tint: d, edge: mix([8, 44, 84], 0.72), deep: mix([12, 60, 110], 0.5) }; PAL.set(s.tintColor, c); }
  const f = (q) => (a) => `rgba(${q[0]},${q[1]},${q[2]},${a})`;
  return { ...s, L: f(c.light), D: f(c.tint), E: f(c.edge), B: f(c.deep) };
}

// Own drawing state, so the picture never depends on what was drawn before on the same canvas.
function begin(ctx) { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.filter = 'none'; }

// World-upright frame: drops hang, slide and catch the light the same way however the object under them is turned or mirrored.
function world(ctx, gravity = PI / 2) {
  const m = ctx.getTransform(), det = m.a * m.d - m.b * m.c; if (!(Math.abs(det) > 1e-9)) return null;
  const s = Math.sqrt(Math.abs(det)), a = gravity - PI / 2, c = Math.cos(a) * s, n = Math.sin(a) * s, vx = Math.cos(gravity) * s, vy = Math.sin(gravity) * s;
  return { s, turn: a, dx: (m.d * vx - m.c * vy) / det, dy: (m.a * vy - m.b * vx) / det, // "down" seen from inside the object
    at: (x, y) => ctx.setTransform(c, n, -n, c, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f) };
}

// ---------- one drop ----------
function closed(path, P) { // smooth closed curve through the points
  const n = P.length; path.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < n; i++) { const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
    path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  path.closePath(); return path;
}
// Unit silhouettes (radius 1, heavy end down). The numbers are kept, the path is traced afresh for every use: a Path2D used twice is
// rasterised slightly differently the second time, which would make parallel render parts differ.
const SHAPES = {};
function shapeOf(kind, q) {
  const v = Math.floor(q * 11.99), key = kind + v; if (SHAPES[key]) return SHAPES[key];
  const cmd = [], p = { moveTo: (...a) => cmd.push(['moveTo', a]), bezierCurveTo: (...a) => cmd.push(['bezierCurveTo', a]), closePath: () => cmd.push(['closePath', []]) }, sd = v * 17 + kind.length * 101; let tall = 1;
  if (kind === 'tear') { const lean = (rnd(sd) - 0.5) * 0.3; tall = 1.15;
    p.moveTo(lean, -1.6); p.bezierCurveTo(0.2 + lean, -0.95, 0.92, -0.45, 0.9, 0.22); p.bezierCurveTo(0.88, 0.78, 0.45, 1.02, 0, 1.02); p.bezierCurveTo(-0.45, 1.02, -0.88, 0.78, -0.9, 0.22); p.bezierCurveTo(-0.92, -0.45, -0.2 + lean, -0.95, lean, -1.6); p.closePath();
  } else { tall = kind === 'micro' ? 1 + rnd(sd) * 0.15 : 1.04 + rnd(sd) * 0.42; const wob = kind === 'micro' ? 0.1 : 0.2, wide = 0.86 + rnd(sd, 1) * 0.16;
    closed(p, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, r = 1 + (rnd(sd, i + 5) - 0.5) * wob; return [Math.cos(a) * r * wide * (1 + 0.13 * Math.sin(a)), Math.sin(a) * r * tall]; })); }
  const add = (ctx) => { for (const [m, a] of cmd) ctx[m](...a); };
  return (SHAPES[key] = { tall, trace: (ctx) => { ctx.beginPath(); add(ctx); }, outside: (ctx) => { ctx.beginPath(); ctx.rect(-6, -6, 12, 12); add(ctx); } });
}
function paint(ctx, sh, r, S, o = {}) { // body, drop shadow, rim light, highlight; the ctx origin is the middle of the drop
  const { alpha = 1, light = S.lightAngle, px = r, shadow = true } = o; if (r <= 0 || alpha <= 0) return;
  const lx = Math.cos(light), ly = Math.sin(light), H = sh.tall; begin(ctx); ctx.globalAlpha *= alpha * S.opacity; ctx.scale(r, r);
  if (shadow && px > 1.6) { ctx.save(); sh.outside(ctx); ctx.clip('evenodd'); ctx.translate(-lx * 0.1, 0.24); ctx.fillStyle = 'rgba(0,0,0,0.24)'; sh.trace(ctx); ctx.fill(); ctx.restore(); } // only outside the drop: it lifts off the surface
  const g = ctx.createRadialGradient(lx * 0.3, ly * 0.3 * H, 0.05, 0, 0, 1.25 * H); g.addColorStop(0, S.L(0.45)); g.addColorStop(0.55, S.L(0.3)); g.addColorStop(1, S.D(0.22)); ctx.fillStyle = g; sh.trace(ctx); ctx.fill();
  if (px > 2.2) { ctx.lineWidth = Math.min(0.13, 2.6 / px); ctx.strokeStyle = S.E(S.outlineOpacity); ctx.stroke(); }
  ctx.lineCap = 'round';
  if (px > 3) { const b = Math.atan2(-ly, -lx); ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 0.13; ctx.beginPath(); ctx.ellipse(0, 0.04, 0.66, 0.7 * H, 0, b - 0.72, b + 0.62); ctx.stroke(); } // light bounced off the far inner rim
  ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.beginPath(); ctx.ellipse(lx * 0.44, ly * 0.5 * H, 0.23, 0.14, light + PI / 2, 0, TAU); ctx.fill();
  if (px > 11) { ctx.beginPath(); ctx.arc(lx * 0.44 + ly * 0.34, ly * 0.5 * H - lx * 0.4, 0.07, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// A single drop: sweat, tears, a drop hanging in the air. r = radius, angle = the way it moves (its round end points there), body = extra colour so that a small one still reads
export function WaterDrop(ctx, o) {
  const { x = 0, y = 0, r = 12, seed = 1, kind = 'tear', stretch = 1, angle = PI / 2, alpha = 1, body = 0.35, shadow = false } = o, W = world(ctx); if (!W || r <= 0) return;
  const S = look(o.style), a = angle - PI / 2; begin(ctx); W.at(x, y); ctx.rotate(a); ctx.scale(1 / Math.sqrt(stretch), Math.sqrt(stretch));
  const sh = shapeOf(kind, rnd(seed)); if (body > 0) { ctx.save(); ctx.globalAlpha *= alpha * S.opacity; ctx.scale(r, r); ctx.fillStyle = S.D(body); sh.trace(ctx); ctx.fill(); ctx.restore(); }
  paint(ctx, sh, r, S, { alpha, light: S.lightAngle - a, px: r * W.s, shadow }); ctx.restore();
}

// ---------- 1. drops on glass, screens, skin, metal, bottles ----------
const LAYOUT = new Map();
function layout(seed, n, w, h, size, oval) { // even but irregular spread, few big and many small; the same every time
  const key = [seed, n, w, h, size, oval].join(); if (LAYOUT.has(key)) return LAYOUT.get(key);
  const D = [], big = []; let c = 0; const inside = (x, y) => !oval || (x / w) ** 2 + (y / h) ** 2 < 0.22;
  for (let i = 0; i < n; i++) { const r = size * (0.36 + 1.05 * Math.pow(rnd(seed, i + 9000), 2.1)); let best = null, bd = -1e9;
    for (let k = 0; k < 9; k++) { const x = (rnd(seed, c++) - 0.5) * w * 0.96, y = (rnd(seed, c++) - 0.5) * h * 0.96; if (!inside(x, y)) continue;
      const d = big.reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.y - y) - q.r - r), 1e6); if (d > bd) { bd = d; best = { x, y }; } }
    if (!best || (big.length && bd < 0)) continue;
    const d = { ...best, r, kind: rnd(seed, i + 7000) < 0.3 ? 'tear' : 'oval', q: rnd(seed, i + 6000), dry: rnd(seed, i + 5000) * (r > size * 0.8 ? 0.55 : 1) }; big.push(d); D.push(d); }
  for (const [i, b] of big.entries()) for (let j = 0, m = Math.floor(rnd(seed, i + 4000) * 3.6); j < m; j++) { const a = rnd(seed, i * 5 + j + 3000) * TAU, dist = b.r * 1.5 + size * (0.3 + rnd(seed, i * 5 + j + 2000) * 0.9), x = b.x + Math.cos(a) * dist, y = b.y + Math.sin(a) * dist * 1.1; // satellites
    if (big.every((q) => Math.hypot(q.x - x, q.y - y) > q.r * 1.45 + size * 0.15)) D.push({ x, y, r: size * (0.1 + rnd(seed, i * 5 + j + 1000) * 0.16), kind: 'micro', q: rnd(seed, i * 5 + j), dry: 0.45 + rnd(seed, i * 5 + j + 500) * 0.55 }); }
  if (LAYOUT.size > 400) LAYOUT.clear(); LAYOUT.set(key, D); return D;
}
export function WaterDropletCluster(ctx, o) {
  // area centred on x, y. density 1 = about 18 drops + micro drops; size = radius of a normal drop; slideSpeed = units per second;
  // clip: Path2D of the surface (default: the area itself), false = none; worldGravityAngle: PI/2 = down on screen, whatever the object's own turn
  const { x = 0, y = 0, w = 200, h = 200, shape = 'rect', seed = 1, density = 1, wetness = 1, slideSpeed = 0, worldGravityAngle = PI / 2 } = o, t = time(o);
  const W = wetness > 0 && density > 0 ? world(ctx, worldGravityAngle) : null; if (!W) return;
  const S = look(o.style), size = o.size || Math.sqrt(w * h) * 0.05, light = S.lightAngle - W.turn, oval = shape === 'ellipse';
  begin(ctx);
  if (o.clip instanceof Path2D) ctx.clip(o.clip); else if (o.clip !== false) { ctx.beginPath(); if (oval) ctx.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); else ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); }
  const drop = (px, py, r, kind, q, alpha = 1, st = 1) => { ctx.save(); W.at(px, py); ctx.scale(1 / Math.sqrt(st), Math.sqrt(st)); paint(ctx, shapeOf(kind, q), r, S, { alpha, light, px: r * W.s }); ctx.restore(); };
  for (const d of layout(seed, Math.round(18 * density), w, h, size, oval)) { const k = smooth((wetness * 1.4 - d.dry) / 0.4); if (k > 0.05) drop(x + d.x, y + d.y, d.r * Math.sqrt(k) * lerp(0.6, 1, clamp(wetness)), d.kind, d.q); } // drying: all shrink, small ones go first
  if (slideSpeed > 0 && wetness > 0.3) { // a few heavy drops run down and leave a thin wet trail
    const ext = Math.abs(W.dx) * w + Math.abs(W.dy) * h, lat = Math.abs(W.dy) * w + Math.abs(W.dx) * h, m = Math.max(1, Math.round(3 * density));
    for (let i = 0; i < m; i++) {
      const path = ext * 1.15, cyc = path / slideSpeed / (0.75 + rnd(seed, i + 61) * 0.5) + 0.9, T = t + rnd(seed, i + 71) * cyc, n = Math.floor(T / cyc), age = T - n * cyc, sd = seed + i * 13.7 + n * 3.1;
      const from = -0.48 + rnd(sd, 1) * 0.35, side = (((i + 0.2 + rnd(sd, 2) * 0.6) / m) - 0.5) * lat * 0.9, r = size * (0.85 + rnd(sd, 3) * 0.35) * smooth(age / 0.9) * smooth(wetness * 2 - 0.6);
      const u = clamp((age - 0.7) / (cyc - 0.7)), go = (u - Math.sin(u * TAU * 3) / (TAU * 3) * 0.8) * path * (0.62 - from) / 1.1; // stick and slip
      const wig = (s) => Math.sin(s / size * 0.5 + i * 2) * size * 0.22, pos = (s) => { const a = from * ext + s, b = side + wig(s); return [x + W.dx * a - W.dy * b, y + W.dy * a + W.dx * b]; }, tail = Math.min(go, size * 11);
      if (tail > size * 0.5) { const [hx, hy] = pos(go); ctx.save(); W.at(hx, hy); const g = ctx.createLinearGradient(0, -tail, 0, 0); g.addColorStop(0, S.L(0)); g.addColorStop(1, S.L(0.3)); ctx.fillStyle = g; ctx.beginPath(); const N = 12, off = wig(go);
        for (let k = 0; k <= N; k++) { const q = k / N; ctx.lineTo(-(wig(go - tail * (1 - q)) - off) - r * (0.12 + 0.55 * q), -tail * (1 - q)); } for (let k = N; k >= 0; k--) { const q = k / N; ctx.lineTo(-(wig(go - tail * (1 - q)) - off) + r * (0.12 + 0.55 * q), -tail * (1 - q)); } ctx.fill(); ctx.restore(); }
      for (let k = Math.ceil((go - tail) / (size * 2.3)); k * size * 2.3 < go - r * 1.6; k++) { if (k < 0) continue; const s0 = k * size * 2.3, [bx, by] = pos(s0); drop(bx, by, size * (0.1 + rnd(sd, k + 40) * 0.13), 'micro', rnd(sd, k + 80), clamp((s0 - go + tail) / (size * 3))); } // beads left behind
      const [hx, hy] = pos(go); drop(hx, hy, r, 'tear', rnd(sd, 4), 1, 1 + 0.25 * u);
    }
  }
  ctx.restore();
}

// ---------- 2. dripping: swell and neck -> fall -> impact ----------
export function WaterDrip(ctx, o) {
  // x, y = where the drop hangs; impactY = what it hits (same units); width + count: several drip points along an edge
  const { x = 0, y = 0, impactY, seed = 1, size = 12, period = 1.5, gravity = 2600, width = 0, count = 1, impact = 'both', impactScale = 1, alpha = 1, start = -Infinity } = o, t = time(o), W = world(ctx); if (!W) return;
  const S = look(o.style), px = size * W.s, drop0 = 2.05 * size, h = Math.max(size, (impactY ?? y + 620) - y - drop0), fall = Math.sqrt(2 * h / gravity), hits = impactY !== undefined && impact !== 'none';
  begin(ctx);
  for (let i = 0; i < count; i++) {
    const P = period * (0.8 + rnd(seed, i * 3 + 1) * 0.4), T = t + (rnd(seed, 2) + i * 0.618 + rnd(seed, i * 3 + 2) * 0.15) * P, n = Math.floor(T / P), u = T / P - n;
    const X = (c) => x + (count > 1 ? ((i + 0.5 + (rnd(seed, i * 3 + 3) - 0.5) * 0.7) / count - 0.5) * width : 0) + (rnd(seed + c, i + 50) - 0.5) * size * 0.3, R = (c) => size * (0.8 + rnd(seed + c, i + 70) * 0.4);
    { // 1. form and stretch
      const k = smooth(u * 0.75 + 0.25 * u * u), r = R(n) * (0.3 + 0.7 * k), len = r * (0.45 + 1.6 * k * k), lip = r * (1.2 - 0.75 * k), neck = lerp(lip, r * 0.16, smooth((k - 0.55) / 0.45));
      ctx.save(); W.at(X(n), y); ctx.globalAlpha *= alpha * S.opacity; ctx.beginPath(); ctx.moveTo(-lip, 0); ctx.bezierCurveTo(-neck, len * 0.45, -r, len * 0.5, -r, len); ctx.arc(0, len, r, PI, 0, true); ctx.bezierCurveTo(r, len * 0.5, neck, len * 0.45, lip, 0); ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, 0, len + r); g.addColorStop(0, S.L(0.3)); g.addColorStop(0.5, S.L(0.6)); g.addColorStop(1, S.D(0.5)); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(0.09 * r, 1.4 / W.s); ctx.strokeStyle = S.E(S.outlineOpacity + 0.1); ctx.stroke();
      const lx = Math.cos(S.lightAngle), ly = Math.sin(S.lightAngle), b = Math.atan2(-ly, -lx); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(0, len, r * 0.66, b - 0.7, b + 0.7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(lx * r * 0.42, len + ly * r * 0.42, r * 0.22, r * 0.14, S.lightAngle + PI / 2, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (let j = 1; (j - 1) * P < fall + 0.9; j++) { // drops already on their way (n - j let go at the start of cycle n - j + 1)
      const c = n - j, tau = T - (c + 1) * P; if (t - tau < start) break;
      if (tau < fall) { const d = 0.5 * gravity * tau * tau, st = 1 + 0.55 * clamp(gravity * tau / 1900), gone = hits ? 1 : 1 - smooth((tau / fall - 0.7) / 0.3); // 2. fall
        ctx.save(); W.at(X(c), y); ctx.translate(0, drop0 + d); ctx.scale(1 / Math.sqrt(st), Math.sqrt(st)); ctx.globalAlpha *= S.opacity * alpha * gone; const r = R(c), sh = shapeOf('tear', rnd(seed + c, i)); ctx.scale(r, r); ctx.fillStyle = S.L(0.32); sh.trace(ctx); ctx.fill(); ctx.restore(); // a little more body than a drop on a surface: it is seen against anything
        ctx.save(); W.at(X(c), y); ctx.translate(0, drop0 + d); ctx.scale(1 / Math.sqrt(st), Math.sqrt(st)); paint(ctx, sh, r, S, { alpha: alpha * gone, px, shadow: false }); ctx.restore(); }
      else if (hits && tau < fall + 0.9) { ctx.save(); W.at(X(c), y); const k = impactScale * size / 12, q = { t: tau - fall, x: 0, y: impactY - y, style: o.style, alpha }; // 3. impact
        if (impact !== 'splash') WaterRipple(ctx, { ...q, r: 62 * k, dur: 0.85, rings: 2, width: 4 * k });
        if (impact !== 'ripple') WaterSplash(ctx, { ...q, seed: seed + c * 1.7 + i, count: 6, power: 260 * k, size: 6.5 * k, dur: 0.42, gravity: 1700 * k, arc: 2.3 }); ctx.restore(); }
    }
  }
  ctx.restore();
}

// ---------- 3. puddles and spills ----------
export function WaterPuddle(ctx, o) {
  // rx, ry = half width / half height. spread 0..1: the spill grows lobe by lobe. flow {angle, k}: air or a slope pushes it that way
  const { x = 0, y = 0, rx = 200, ry = rx * 0.2, seed = 1, spread = 1, lobes = 11, alpha = 1, flow, wobble = 1, highlight = true } = o, t = time(o); if (spread <= 0 || alpha <= 0) return;
  const S = look(o.style), N = lobes * 3, wav = (sd, th, a) => a.reduce((s, [f, q], i) => s + q * Math.sin(th * f + rnd(sd, i + f * 9) * TAU), 0);
  const blob = (cx, cy, a, b, sd, k0, big = true) => closed(new Path2D(), Array.from({ length: N }, (_, i) => { const th = i / N * TAU, c = Math.cos(th), s = Math.sin(th), late = 0.1 + wav(sd + 5, th, [[2, 0.05], [3, 0.04]]), k = easeOut(k0 * 1.25 - late), soft = big ? 1 : 0.35;
    const push = flow ? 1 + flow.k * Math.max(-0.45, Math.cos(th - flow.angle)) : 1, r = (0.12 + 0.88 * k) * (0.95 + soft * wav(sd, th, [[2, 0.05], [3, 0.075], [5, 0.045]])) * push * (1 + 0.012 * wobble * Math.sin(t * 1.9 + th * 3)); return [cx + Math.sign(c) * Math.abs(c) ** 0.8 * a * r, cy + Math.sign(s) * Math.abs(s) ** 0.8 * b * r * (1 + 0.5 * (1 - k))]; }));
  begin(ctx); ctx.globalAlpha *= alpha * S.opacity * smooth(spread * 5);
  const draw = (p, cx, cy, a, b, big) => {
    ctx.save(); ctx.translate(0, Math.max(2, b * 0.06)); ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fill(p); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, b / a); const lx = Math.cos(S.lightAngle), ly = Math.sin(S.lightAngle), g = ctx.createRadialGradient(lx * a * 0.35, ly * a * 0.35, a * 0.05, 0, 0, a * 1.1); g.addColorStop(0, S.L(0.6)); g.addColorStop(0.6, S.D(0.38)); g.addColorStop(1, S.D(0.52)); ctx.restore();
    ctx.save(); ctx.clip(p); ctx.translate(cx, cy); ctx.scale(1, b / a); ctx.fillStyle = g; ctx.fillRect(-a * 2.2, -a * 2.2, a * 4.4, a * 4.4); ctx.restore();
    const lw = clamp(b * 0.05, 1.5, 6); ctx.lineWidth = lw; ctx.strokeStyle = S.E(S.outlineOpacity * 0.7); ctx.stroke(p);
    ctx.save(); ctx.clip(p); ctx.translate(0, -lw * 1.5); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = lw * 1.1; if (big) ctx.stroke(p); ctx.restore(); // the thick lip of the water catches light along the near edge
    if (highlight && big) { ctx.lineCap = 'round'; const k = clamp(spread), q = 0.03 * Math.sin(t * 1.3); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = lw * 1.6; const f = Math.cos(S.lightAngle) < 0 ? 1 : -1, arc = (rr, a0, a1) => { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const th = lerp(a0, a1, i / 12) + q; ctx.lineTo(cx + f * Math.cos(th) * a * rr * k, cy + Math.sin(th) * b * rr * k); } ctx.stroke(); };
      arc(0.62, PI * 1.08, PI * 1.4); arc(0.62, PI * 1.47, PI * 1.52); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; arc(0.52, PI * 0.12, PI * 0.36); }
  };
  draw(blob(x, y, rx, ry, seed, spread), x, y, rx, ry, true);
  for (let i = 0; i < 3; i++) { const k = smooth((spread - 0.45 - i * 0.13) / 0.25), a = rnd(seed, i + 90) * 0.7 + (i % 2 ? PI - 0.35 : -0.35), s = rx * (0.05 + rnd(seed, i + 95) * 0.06) * k; if (k > 0.02) { const sb = s * Math.max(0.42, ry / rx * 1.4), d = flow ? 1.12 + 0.5 * flow.k * Math.max(0, Math.cos(a - flow.angle)) : 1.14; const cx = x + Math.cos(a) * rx * d, cy = y + Math.sin(a) * ry * d; draw(blob(cx, cy, s, sb, seed + i + 7, 1, false), cx, cy, s, sb, false); } } // small blobs thrown clear
  ctx.restore();
}

// ---------- 4. rings ----------
export function WaterRipple(ctx, o) {
  // t = seconds since the hit; loop: a new hit every `every` seconds. ratio = height / width of the ring (0.28 on a floor, 1 from above)
  const { x = 0, y = 0, r = 120, ratio = 0.28, dur = 1, rings = 3, gap = 0.2, width = 6, loop = false, every = 1.2, alpha = 1 } = o, S = look(o.style), t0 = time(o);
  const n = loop ? Math.ceil((dur + gap * rings) / every) : 1; begin(ctx); const base = ctx.globalAlpha * alpha * S.opacity;
  for (let j = 0; j < n; j++) for (let i = 0; i < rings; i++) { const u = ((loop ? mod(t0, every) + j * every : t0) - i * gap * dur) / dur; if (u <= 0 || u >= 1) continue;
    const R = r * easeOut(u) * (1 - i * 0.16), a = Math.pow(1 - u, 1.05), lw = width * (1 - 0.7 * u) * (1 - i * 0.2);
    const ring = (dy, w, c) => { ctx.beginPath(); ctx.ellipse(x, y + dy, R, R * ratio, 0, 0, TAU); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); };
    ctx.globalAlpha = base * a; ring(lw * 0.6, lw * 1.3, S.B(0.55)); ring(0, lw, S.L(0.95)); }
  ctx.restore();
}

// ---------- 5. splashes ----------
export function WaterSplash(ctx, o) {
  // t = seconds since the hit; loop: a new burst every `every` seconds (running tap, wheels). angle = middle of the burst (-PI/2 = up), arc = its opening
  // floorY: drops end there. crown {rx, ry, h, k}: a standing crown of water around x, y (a thing dropped into a bucket), h = its height, k = how much of it stands 0..1
  const { x = 0, y = 0, seed = 1, count = 14, power = 520, size = 13, dur = 0.75, gravity = 1800, angle = -PI / 2, arc = 2.2, spread = size * 3, loop = false, every = 0.6, alpha = 1, floorY, crown } = o, t0 = time(o), S = look(o.style);
  begin(ctx); if (crown && crown.k > 0.02) crownOf(ctx, x, y, crown, seed, t0, S, alpha);
  const W = world(ctx); if (!W) return ctx.restore();
  for (let i = 0; i < count; i++) {
    let age = t0, sd = seed; if (loop) { const T = t0 + rnd(seed, i + 11) * every, n = Math.floor(T / every); age = T - n * every; sd = seed + n * 7.3; } // every particle has its own clock: no pulsing
    const life = (loop ? Math.min(dur, every) : dur) * (0.62 + 0.38 * rnd(sd, i + 21)), u = age / life; if (u <= 0 || u >= 1) continue;
    const a = angle + ((i + 0.5) / count - 0.5 + (rnd(sd, i + 31) - 0.5) / count) * arc, v = power * (0.38 + 0.8 * rnd(sd, i + 41)), vx = Math.cos(a) * v, vy = Math.sin(a) * v;
    const X = x + (rnd(sd, i + 51) - 0.5) * spread + vx * age, Y = y + vy * age + 0.5 * gravity * age * age; if (floorY !== undefined && Y > floorY) continue;
    const dir = Math.atan2(vy + gravity * age, vx), sp = Math.hypot(vx, vy + gravity * age), r = size * (0.45 + 0.75 * rnd(sd, i + 61)) * Math.pow(1 - u, 0.45) * smooth(0.12 + u * 3.6), st = 1 + 0.45 * clamp(sp / 1200), tilt = dir - PI / 2;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(tilt); ctx.scale(1 / Math.sqrt(st), Math.sqrt(st)); const sh = shapeOf(rnd(sd, i + 71) < 0.3 ? 'oval' : 'tear', rnd(sd, i + 81)), fade = alpha * smooth((1 - u) * 2.6);
    ctx.save(); ctx.globalAlpha *= fade * S.opacity; ctx.scale(r, r); ctx.fillStyle = S.L(0.34); if (r > 0) { sh.trace(ctx); ctx.fill(); } ctx.restore(); paint(ctx, sh, r, S, { alpha: fade, light: S.lightAngle - tilt, px: r * W.s, shadow: false }); ctx.restore();
  }
  ctx.restore();
}
function crownOf(ctx, x, y, { rx, ry = rx * 0.25, h = rx, k }, seed, t, S, alpha) { // a ragged sheet thrown up all around, fingers ending in round beads
  const sheet = (back) => { const H = h * k, N = back ? 6 : 7, P = new Path2D(), F = [], e = (i) => i / N * 2 - 1, base = (u) => [x + u * rx, y + (back ? -1 : 1) * Math.sqrt(Math.max(0, 1 - u * u)) * ry], lean = 0.42;
    const [sx, sy] = base(-1); P.moveTo(sx, sy);
    for (let i = 0; i < N; i++) { const a = e(i), b = e(i + 1), m = (a + b) / 2 + (rnd(seed, i + (back ? 200 : 100)) - 0.5) * 0.08, [bx, by] = base(m), hh = H * (0.58 + 0.42 * rnd(seed, i + (back ? 220 : 120))) * (1 - Math.abs(m) * 0.3) * (back ? 0.85 : 1) * (1 + 0.05 * Math.sin(t * 7 + i * 2.2));
      const tx = bx + m * rx * lean, ty = by - hh, fw = rx * 0.062, [ex, ey] = base(b), low = H * 0.27, ex2 = ex + b * rx * lean * 0.25; const p0 = i ? F[F.length - 1].end : [sx, sy];
      P.bezierCurveTo(lerp(p0[0], bx, 0.7), lerp(p0[1], by, 0.3) - hh * 0.14, tx - fw * 1.7, ty + hh * 0.45, tx - fw, ty); P.arc(tx, ty, fw, PI, 0); const end = i === N - 1 ? base(1) : [ex2, ey - low];
      P.bezierCurveTo(tx + fw * 1.7, ty + hh * 0.45, lerp(bx, end[0], 0.3), end[1] - hh * 0.1, end[0], end[1]); F.push({ tx, ty, fw, bx, by, hh, m, end }); }
    P.ellipse(x, y, rx, ry, 0, 0, PI, back); P.closePath(); // back along the near or far side of the water line
    const g = ctx.createLinearGradient(0, y - H, 0, y + ry); g.addColorStop(0, S.L(0.95)); g.addColorStop(0.55, S.D(back ? 0.62 : 0.74)); g.addColorStop(1, S.L(back ? 0.5 : 0.85)); ctx.fillStyle = g; ctx.fill(P); ctx.lineJoin = 'round'; ctx.lineWidth = rx * 0.018; ctx.strokeStyle = S.E(Math.min(1, S.outlineOpacity * (back ? 1 : 1.6))); ctx.stroke(P);
    ctx.lineCap = 'round'; for (const [i, f] of F.entries()) { ctx.strokeStyle = `rgba(255,255,255,${back ? 0.4 : 0.8})`; ctx.lineWidth = f.fw * 0.42; ctx.beginPath(); ctx.moveTo(f.tx - f.fw * 0.3, f.ty + f.fw * 0.3); ctx.quadraticCurveTo(f.tx - f.fw * 0.5 - f.m * rx * 0.1, f.ty + f.hh * 0.32, lerp(f.tx, f.bx, 0.75) - f.fw * 0.2, f.ty + f.hh * (0.52 + 0.14 * rnd(seed, i))); ctx.stroke();
      WaterDrop(ctx, { x: f.tx + f.m * rx * 0.1, y: f.ty - f.fw * (2.2 + 1.4 * rnd(seed, i + 9)) - Math.abs(Math.sin(t * 5 + i)) * f.fw, body: 0.55, r: f.fw * (0.7 + 0.5 * rnd(seed, i + 19)), seed: seed + i, kind: 'oval', style: S }); } };
  ctx.save(); ctx.globalAlpha *= alpha * S.opacity; sheet(true); sheet(false); ctx.restore();
}

// ---------- 6. running water ----------
export function WaterStream(ctx, o) {
  // from x, y to x2, y2; via [cx, cy] bends it (pouring out of a pot). w = width; flow 0..1 = how much runs; head 0..1 = how far it has come; taper [start, end] 0..1 narrows an end that is not hidden behind a tap or in a puddle
  const { x = 0, y = 0, x2 = x, y2 = y + 300, via, w = 40, flow = 1, head = 1, seed = 1, speed = 1, foam = true, flare = 0.25, taper = [0, 0], alpha = 1 } = o, t = time(o), S = look(o.style); if (flow <= 0 || head <= 0 || alpha <= 0) return;
  const N = 26, V = via || [lerp(x, x2, 0.6), lerp(y, y2, 0.4)], pt = (u) => [(1 - u) ** 2 * x + 2 * u * (1 - u) * V[0] + u * u * x2, (1 - u) ** 2 * y + 2 * u * (1 - u) * V[1] + u * u * y2];
  const nor = (u) => { const dx = 2 * (1 - u) * (V[0] - x) + 2 * u * (x2 - V[0]), dy = 2 * (1 - u) * (V[1] - y) + 2 * u * (y2 - V[1]), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const half = (u) => w * 0.5 * Math.sqrt(flow) * (1 - 0.2 * Math.sin(Math.min(1, u * 1.3) * PI * 0.5) + flare * smooth((u - 0.82) / 0.18)) * (1 - taper[0] * (1 - smooth(u / 0.22 + 0.04))) * (1 - taper[1] * smooth((u - 0.35) / 0.65)) * (head < 1 ? smooth((head - u) * 9 + 0.1) : 1), len = Math.hypot(x2 - x, y2 - y), wv = len / w * 1.1;
  const side = (u, b, sg) => { const [px, py] = pt(u), [nx, ny] = nor(u), e = half(u), c = e * 0.12 * u * Math.sin(u * wv - t * 11 * speed + b * 2.1), d = c + sg * e * [1, 0.62, 0.3][b] * (1 + 0.1 * Math.sin(u * wv * 1.7 - t * 17 * speed + sg * 1.3 + b * 1.9)) - e * [0, 0.07, 0.16][b]; return [px - nx * d, py - ny * d]; };
  const ribbon = (b) => { ctx.beginPath(); for (let i = 0; i <= N; i++) ctx.lineTo(...side(i / N * head, b, 1)); for (let i = N; i >= 0; i--) ctx.lineTo(...side(i / N * head, b, -1)); ctx.closePath(); };
  begin(ctx); ctx.globalAlpha *= alpha * S.opacity; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  [S.D(0.55), S.L(0.5), 'rgba(255,255,255,0.4)'].forEach((c, b) => { ribbon(b); ctx.fillStyle = c; ctx.fill(); if (!b) { ctx.lineWidth = clamp(w * 0.07, 1, 4.5); ctx.strokeStyle = S.E(S.outlineOpacity * 0.85); ctx.stroke(); } });
  for (let i = 0; i < 9; i++) { const q = mod(t * speed * (1.5 + 0.7 * rnd(seed, i)) + rnd(seed, i + 9), 1.25) - 0.12, L = 0.09 + 0.14 * rnd(seed, i + 19), lat = (rnd(seed, i + 29) - 0.5) * 1.35, a = clamp(q, 0, head), b = clamp(q + L, 0, head); if (b - a < 0.01) continue; // white streaks racing down
    ctx.beginPath(); for (let k = 0; k <= 6; k++) { const u = lerp(a, b, k / 6), [px, py] = pt(u), [nx, ny] = nor(u); ctx.lineTo(px - nx * half(u) * lat, py - ny * half(u) * lat); } ctx.strokeStyle = `rgba(255,255,255,${0.55 + 0.35 * rnd(seed, i + 39)})`; ctx.lineWidth = w * (0.05 + 0.06 * rnd(seed, i + 49)); ctx.stroke(); }
  if (foam && head >= 1) { const F = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2 - 1, q = 0.5 + 0.5 * Math.sin(t * (7 + 5 * rnd(seed, i + 79)) * speed + rnd(seed, i + 59) * TAU); return [x2 + a * w * 0.8, y2 - w * 0.1 * (1 - a * a) - q * w * 0.1, w * (0.1 + 0.11 * rnd(seed, i + 69)) * (0.75 + 0.35 * q) * (1.1 - 0.45 * a * a) * Math.sqrt(flow)]; }); // foam where it lands: one soft mound
    const mound = (g) => { ctx.beginPath(); for (const [a, b, c] of F) { ctx.moveTo(a + c + g, b); ctx.arc(a, b, c + g, 0, TAU); } ctx.fill(); }; ctx.fillStyle = S.B(0.32); mound(Math.max(1, w * 0.035)); ctx.fillStyle = S.L(0.95); mound(0); ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (const [a, b, c] of F) { ctx.beginPath(); ctx.arc(a - c * 0.2, b - c * 0.25, c * 0.55, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

// ---------- water with a level: floods, glasses, buckets, tanks ----------
export function WaterSurface(ctx, o) {
  // body from x0 to x1, top at y, down to bottom; clip it to a glass or a window yourself. body = how solid it is, sheen = how bright just under the surface (night floods: 0.2)
  const { x0 = -500, x1 = 500, y = 0, bottom = y + 400, amp = 10, wave = 210, width = 6, body = 0.62, seed = 1, glints = 8, speed = 1, sheen = 0.85 } = o, t = time(o), S = look(o.style), step = Math.max(2, (x1 - x0) / Math.max(24, Math.min(110, (x1 - x0) / wave * 14)));
  const Y = (x, p = 0) => y + Math.sin(x / wave * TAU * 0.4 + t * 3 * speed + p) * amp * 0.65 + Math.sin(x / wave * TAU - t * 4.6 * speed + p * 2) * amp * 0.35;
  const top = (dy, p = 0) => { for (let x = x0; x < x1 + step; x += step) ctx.lineTo(Math.min(x, x1), Y(Math.min(x, x1), p) + dy); };
  begin(ctx); ctx.globalAlpha *= S.opacity; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(0, y - amp, 0, bottom); g.addColorStop(0, S.L(body * sheen)); g.addColorStop(Math.min(0.9, 0.22), S.D(body)); g.addColorStop(1, S.B(Math.min(0.92, body * 1.25))); ctx.beginPath(); ctx.moveTo(x0, bottom); top(0); ctx.lineTo(x1, bottom); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); top(width * 1.7, 0.5); ctx.strokeStyle = S.D(0.5); ctx.lineWidth = width * 1.6; ctx.stroke(); ctx.beginPath(); top(0); ctx.strokeStyle = 'rgba(255,255,255,0.86)'; ctx.lineWidth = width; ctx.stroke();
  const deep = bottom - y; for (let i = 0; i < glints; i++) { const gx = lerp(x0, x1, rnd(seed, i)) + Math.sin(t * 0.9 + i) * wave * 0.12, dy = width * 4 + deep * 0.5 * rnd(seed, i + 20) ** 1.6, L = wave * (0.1 + 0.2 * rnd(seed, i + 40)); ctx.strokeStyle = `rgba(255,255,255,${0.16 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7))})`; ctx.lineWidth = width * 0.8; ctx.beginPath(); ctx.moveTo(Math.max(x0, gx - L), Y(gx - L) + dy); ctx.quadraticCurveTo(gx, Y(gx) + dy - amp * 0.7, Math.min(x1, gx + L), Y(gx + L) + dy); ctx.stroke(); }
  ctx.restore();
}

// ---------- rain in the air ----------
export function WaterRain(ctx, o) {
  // fills w x h from x, y. k = strength 0..2. Three depths: far thin and slow, near long and fast. slant = sideways per unit of fall
  const { x = 0, y = 0, w = 1080, h = 1920, k = 1, seed = 1, slant = -0.18, alpha = 1 } = o, t = time(o), S = look(o.style); if (k <= 0) return;
  begin(ctx); ctx.globalAlpha *= alpha * S.opacity; ctx.lineCap = 'round';
  [[120, 1250, 56, 2.4, 0.5], [90, 1750, 92, 3.4, 0.66], [28, 2400, 140, 5, 0.75]].forEach(([n, v, L, lw, a], d) => { const N = Math.round(n * k), H = h + L * 3;
    for (let i = 0; i < N; i++) { const sp = v * (0.85 + 0.3 * rnd(seed + d, i)), T = t * sp / H + rnd(seed + d, i + 300), c = Math.floor(T), yy = (T - c) * H - L * 2, xx = rnd(seed + d + c * 0.37, i + 600) * (w * 1.3) - w * 0.1 + yy * slant, len = L * (0.7 + 0.6 * rnd(seed + d, i + 900));
      const g = ctx.createLinearGradient(x + xx - len * slant, y + yy - len, x + xx, y + yy); g.addColorStop(0, S.L(0)); g.addColorStop(1, S.L(a)); ctx.strokeStyle = g; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x + xx - len * slant, y + yy - len); ctx.lineTo(x + xx, y + yy); ctx.stroke(); } });
  ctx.restore();
}
