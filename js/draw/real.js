// "Real" character style: near-realistic proportions, soft gradient shading, strand hair, detailed eyes and hands.
// Same call and same return value as drawCharacter (character.js), so the renderer can swap it in (series.look === 'real').
// Figure space: feet at (0,0), y negative = up, body about 1000 units tall.
import { drawProp } from './props.js';
import { Steam, WaterDrop } from '../fx/index.js';
import { clamp, lerp } from '../util.js';

const rgb = (hex) => { const n = parseInt(hex.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const sh = (hex, f) => `rgb(${rgb(hex).map((v) => clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255)).join(',')})`;
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const has = (c, a) => (c.accessory || '').split('+').includes(a);
export const lin = (ctx, x0, y0, x1, y1, ...st) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
export const rad = (ctx, x, y, r, a, b) => { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const vol = (ctx, x, w, col) => lin(ctx, x - w, 0, x + w, 0, [0, sh(col, -0.06)], [0.3, sh(col, 0.13)], [0.6, col], [1, sh(col, -0.32)]); // cylinder shading
export const LINE = 'rgba(48,22,24,0.62)';

const EX = { // lid opening, smile, brow lift, inner-brow (+ = angry), mouth opening
  neutral: { open: 0.9, smile: 0.5, brow: 2 }, happy: { open: 0.8, smile: 1, brow: 3 }, angry: { open: 0.75, smile: -0.7, brow: -4, inner: 9 },
  shocked: { open: 1.4, smile: 0, brow: 13, mouth: 17, small: 1 }, sad: { open: 0.7, smile: -0.8, brow: 2, inner: -8 },
  smug: { open: 0.55, smile: 0.8, brow: 3, side: 1 }, scared: { open: 1.25, smile: -0.5, brow: 9, inner: -8, mouth: 7, sweat: 1, small: 1 },
  terror: { open: 1.4, smile: -1.5, brow: 1, inner: -13, mouth: 29, small: 1, sweat: 1 }, // scream with the mouth corners pulled down (reads as fear, not joy)
  scream: { open: 1.15, smile: -0.4, brow: 8, inner: -11, mouth: 30, small: 1, sweat: 1 },
  fit: { open: 0.62, smile: -0.5, brow: 7, inner: -7, mouth: 7, up: 8, small: 1 }, // seizure: eyes rolled up, teeth clenched
  thinking: { open: 0.8, smile: -0.1, brow: 5, side: 1, lx: 0.5, ly: -0.7 }, laugh: { open: 0.08, smile: 1.1, brow: 6, mouth: 15 },
};

export function limb(ctx, a, b, w0, w1, fill, joined = false) { // joined: no outline around the start cap, so it melts into the body
  const n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, C = Math.cos(n), S = Math.sin(n);
  ctx.beginPath(); ctx.arc(a.x, a.y, w0 / 2, n, n + Math.PI);
  ctx.lineTo(b.x - C * w1 / 2, b.y - S * w1 / 2); ctx.arc(b.x, b.y, w1 / 2, n + Math.PI, n + Math.PI * 2); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6;
  if (joined) { const q = 0.16, L = (w0r, k) => ({ x: lerp(a.x, b.x, k) + C * w0r, y: lerp(a.y, b.y, k) + S * w0r }); ctx.beginPath();
    for (const m of [1, -1]) { const p = L(m * lerp(w0, w1, q) / 2, q), e = L(m * w1 / 2, 1); ctx.moveTo(p.x, p.y); ctx.lineTo(e.x, e.y); } }
  ctx.stroke();
}
// shading across a limb, whatever its angle
export const across = (ctx, a, b, w, col) => { const n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; let C = Math.cos(n), S = Math.sin(n); if (C < 0) { C = -C; S = -S; }
  return lin(ctx, a.x - C * w / 2, a.y - S * w / 2, a.x + C * w / 2, a.y + S * w / 2, [0, sh(col, 0.12)], [0.5, col], [1, sh(col, -0.28)]); };

function ik(s, t, l1, l2, side, up) {
  let dx = t.x - s.x, dy = t.y - s.y, d = Math.hypot(dx, dy) || 1; const m = Math.min(d, l1 + l2 - 1); dx *= m / d; dy *= m / d; d = Math.max(m, Math.abs(l1 - l2) + 1);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx);
  const e = [b + a, b - a].map((k) => ({ x: s.x + Math.cos(k) * l1, y: s.y + Math.sin(k) * l1 }));
  const outer = e[0].x * side > e[1].x * side ? e[0] : e[1], low = e[0].y > e[1].y ? e[0] : e[1];
  return { e: up ? outer : low, h: { x: s.x + dx, y: s.y + dy } };
}

export function hand(ctx, p, ang, skin, side, mode) { // palm, thumb, four fingers; mode: open | point | fist | thumb
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.scale(1, side); if (mode === 'thumb') ctx.scale(1.45, 1.45); // a gesture to be read on a phone
 
  const f = (x, y, l, a, w) => limb(ctx, { x, y }, { x: x + Math.cos(a) * l, y: y + Math.sin(a) * l }, w, w * 0.8, skin);
  if (mode === 'thumb') f(8, -12, 30, -Math.PI / 2, 12); else f(4, -10, mode === 'fist' ? 12 : 22, -0.75, 10);
  for (let i = 0; i < 4; i++) f(24, -10 + i * 7, mode === 'fist' || mode === 'thumb' || (mode === 'point' && i) ? 7 : 25 - Math.abs(i - 1.3) * 4, (i - 1.5) * 0.09, 8.5);
  ctx.beginPath(); ctx.ellipse(12, 0, 19, 15.5, 0, 0, 7); ctx.fillStyle = skin; ctx.fill();
  ctx.restore();
}

function eye(ctx, x, y, s, e, c, look, k) {
  const w = 18 * k, h = 10 * e.open;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  if (h < 2) { ctx.strokeStyle = '#2a1812'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, e.smile > 0.9 ? -9 : 6, w, 0); ctx.stroke(); ctx.restore(); return; }
  const lid = new Path2D(); lid.moveTo(-w, s < 0 ? -1 : 3); lid.quadraticCurveTo(0, -h * 1.75, w, s < 0 ? 3 : -1); lid.quadraticCurveTo(0, h * 1.25, -w, s < 0 ? -1 : 3);
  ctx.fillStyle = '#fbf5ee'; ctx.fill(lid);
  ctx.save(); ctx.clip(lid);
  const r = e.small ? 7.6 : 9.6, ix = look.x * 5, iy = look.y * 3 - 1 - (e.up || 0);
  ctx.fillStyle = rad(ctx, ix, iy + 3, r * 1.2, '#8a5630', '#2c170c'); ctx.beginPath(); ctx.arc(ix, iy, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#100804'; ctx.beginPath(); ctx.arc(ix, iy, r * 0.45, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - 3, iy - 3.5, 2.6, 0, 7); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, -h * 1.2, 0, 0, [0, 'rgba(40,14,14,0.45)'], [1, 'rgba(40,14,14,0)']); ctx.fillRect(-w, -h * 1.4, w * 2, h * 1.4);
  ctx.restore();
  ctx.strokeStyle = '#24130e'; ctx.lineWidth = c.fem ? 4 : 3;
  ctx.beginPath(); ctx.moveTo(-w, s < 0 ? -1 : 3); ctx.quadraticCurveTo(0, -h * 1.75, w, s < 0 ? 3 : -1); if (c.fem) { ctx.moveTo(s * w, -1); ctx.lineTo(s * (w + 5), -5); } ctx.stroke();
  ctx.strokeStyle = 'rgba(80,40,30,0.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-w * 0.8, -h - 4); ctx.quadraticCurveTo(0, -h * 1.75 - 3, w * 0.8, -h - 4); ctx.moveTo(-w * 0.7, h * 0.6); ctx.quadraticCurveTo(0, h * 1.1, w * 0.7, h * 0.6); ctx.stroke();
  ctx.restore();
}

function strands(ctx, col, n, seed, fn) { // fine hair lines; fn(k 0..1) gives a bezier [x0,y0, x1,y1, x2,y2, x3,y3]
  for (let i = 0; i < n; i++) { const b = fn((i + 0.5) / n);
    ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.bezierCurveTo(b[2], b[3], b[4], b[5], b[6], b[7]);
    ctx.strokeStyle = rnd(i + seed) > 0.45 ? sh(col, 0.14 + rnd(i * 3 + seed) * 0.2) : sh(col, -0.45); ctx.globalAlpha = 0.7; ctx.lineWidth = 1.4 + rnd(i + seed * 2) * 1.6; ctx.stroke(); }
  ctx.globalAlpha = 1;
}

function head(ctx, c, e, po, turn) {
  const skin = c.skin, hair = c.hairColor, fx = turn * 15, t = po.t;
  if (po.view !== 'back') for (const s of turn ? [-1] : [-1, 1]) { // ears (the far one is hidden when turned)
    ctx.fillStyle = sh(skin, -0.1); ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(s * 60, -32, 10, 17, s * 0.15, 0, 7); ctx.fill(); ctx.stroke();
    if (c.fem) { ctx.fillStyle = '#f0c24a'; ctx.beginPath(); ctx.arc(s * 61, -11, 4.5, 0, 7); ctx.moveTo(s * 61, -8); ctx.lineTo(s * 61 - 8, 6); ctx.lineTo(s * 61 + 8, 6); ctx.fill(); }
  }
  const jw = c.fem ? 0 : c.child ? 3 : 9, chin = c.child ? 48 : 56, f = new Path2D();
  f.moveTo(-60, -40); f.bezierCurveTo(-62, 8 + jw, -40 - jw + fx * 0.4, chin - 8, fx * 0.7 - 10, chin); f.quadraticCurveTo(fx * 0.7, chin + 3, fx * 0.7 + 10, chin);
  f.bezierCurveTo(40 + jw + fx * 0.3, chin - 8, 62, 8 + jw, 60, -40); f.bezierCurveTo(60, -100, 40, -126, 0, -126); f.bezierCurveTo(-40, -126, -60, -100, -60, -40);
  ctx.fillStyle = lin(ctx, -60, -60, 62, 10, [0, sh(skin, 0.12)], [0.55, skin], [1, sh(skin, -0.24)]); ctx.fill(f);
  if (po.view !== 'back') {
    ctx.save(); ctx.clip(f);
    ctx.fillStyle = rad(ctx, fx - 14, -72, 62, 'rgba(255,236,205,0.38)', 'rgba(255,236,205,0)'); ctx.fillRect(-90, -150, 180, 220);
    for (const s of [-1, 1]) { ctx.fillStyle = rad(ctx, fx + s * 34, 0, 24, 'rgba(226,92,80,0.30)', 'rgba(226,92,80,0)'); ctx.fillRect(-90, -30, 180, 60); }
    ctx.fillStyle = lin(ctx, 0, 24, 0, chin, [0, 'rgba(90,36,26,0)'], [1, 'rgba(90,36,26,0.26)']); ctx.fillRect(-90, 24, 180, 40);
    ctx.restore();
  }
  ctx.strokeStyle = LINE; ctx.lineWidth = 2.4; ctx.stroke(f);
  if (po.view !== 'back') {
    const open = e.open * (1 - (po.blink || 0)), look = { x: clamp((po.lookX || 0) / 2 + (e.lx || 0), -1.2, 1.2), y: clamp((po.lookY || 0) / 2 + (e.ly || 0), -1.2, 1.2) };
    for (const s of [-1, 1]) {
      const ex = fx + s * (28 - (turn && s > 0 ? 3 : 0)), k = turn && s > 0 ? 0.86 : 1;
      eye(ctx, ex, -30, s, { ...e, open }, c, look, k);
      const bl = (e.brow || 0) + (po.browPop || 0) * 6 + (e.side && s > 0 ? 7 : 0), inn = e.inner || 0; // brow: a tapered shape
      ctx.fillStyle = c.child || c.fem ? sh(hair, 0.08) : sh(hair, -0.2); const bw = (c.fem ? 5 : 8);
      ctx.beginPath(); ctx.moveTo(ex - s * 18 * k, -54 - bl + inn); ctx.quadraticCurveTo(ex + s * 4, -66 - bl, ex + s * 23 * k, -54 - bl - inn * 0.3);
      ctx.quadraticCurveTo(ex + s * 4, -66 - bl + bw * 1.1, ex - s * 18 * k, -54 - bl + inn + bw); ctx.closePath(); ctx.fill();
    }
    const nx = fx * 1.35; // nose
    ctx.fillStyle = lin(ctx, nx - 4, 0, nx + 13, 0, [0, 'rgba(120,54,34,0)'], [1, 'rgba(120,54,34,0.34)']); ctx.beginPath(); ctx.moveTo(nx + 1, -30); ctx.quadraticCurveTo(nx + 9, -8, nx + 13, 3); ctx.quadraticCurveTo(nx + 4, 9, nx - 4, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,215,0.45)'; ctx.beginPath(); ctx.ellipse(nx - 1, -2, 3.6, 5.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(96,42,28,0.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(nx - 11, 3); ctx.quadraticCurveTo(nx - 7, 9, nx, 7.5); ctx.quadraticCurveTo(nx + 7, 9, nx + 11, 3); ctx.stroke();
    const mx = fx * 1.1, my = 27, sm = e.smile || 0, mo = Math.max(e.mouth || 0, (po.talk || 0) * 17), mw = (c.child ? 15 : 18) * (e.mouth > 25 ? 1.05 : e.mouth > 15 ? 0.7 : 1), cy = my - sm * 5; // mouth
    const lip = c.fem ? '#b9474a' : sh(skin, -0.36);
    if (mo > 1.5) {
      const m = new Path2D(); m.moveTo(mx - mw, cy); m.quadraticCurveTo(mx, cy - 5 + sm * 3, mx + mw, cy); m.quadraticCurveTo(mx + mw * 0.6, my + mo + 3, mx, my + mo + 3); m.quadraticCurveTo(mx - mw * 0.6, my + mo + 3, mx - mw, cy);
      ctx.fillStyle = '#4c1519'; ctx.fill(m); ctx.save(); ctx.clip(m); ctx.fillStyle = '#fdf8f2'; ctx.fillRect(mx - mw, cy - 6, mw * 2, 8.5); ctx.fillStyle = '#d4656a'; ctx.beginPath(); ctx.ellipse(mx, my + mo + 4, mw * 0.6, mo * 0.45, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = lip; ctx.lineWidth = c.fem ? 4.5 : 3; ctx.stroke(m);
    } else {
      ctx.fillStyle = c.fem ? lip : sh(skin, -0.2); ctx.beginPath(); ctx.moveTo(mx - mw, cy); ctx.quadraticCurveTo(mx - 6, my - 6 + sm, mx, my - 3 + sm); ctx.quadraticCurveTo(mx + 6, my - 6 + sm, mx + mw, cy); ctx.quadraticCurveTo(mx, my + 9 + sm * 5, mx - mw, cy); ctx.fill();
      ctx.strokeStyle = 'rgba(82,22,22,0.85)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(mx - mw - 1, cy); ctx.quadraticCurveTo(mx, my + 1 + sm * 5, mx + mw + 1, cy - (e.side ? 4 : 0)); ctx.stroke();
    }
    if (c.fem && !c.child && has(c, 'bindi')) { ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.arc(fx + (po.bindi?.x || 0), -66 + (po.bindi?.y || 0), 4.6, 0, 7); ctx.fill(); } // po.bindi {x, y}: knocked out of place
    if (has(c, 'twirl')) for (const s of [1, -1]) { const M = new Path2D(); M.moveTo(nx, 9); M.bezierCurveTo(nx + s * 14, 4, nx + s * 28, 20, nx + s * 42, 12); M.bezierCurveTo(nx + s * 50, 7, nx + s * 50, -3, nx + s * 43, -4); M.bezierCurveTo(nx + s * 58, -6, nx + s * 58, 14, nx + s * 42, 22); M.bezierCurveTo(nx + s * 26, 30, nx + s * 10, 25, nx, 20); M.closePath(); ctx.fillStyle = sh(c.hairColor, 0.08); ctx.fill(M); ctx.strokeStyle = LINE; ctx.lineWidth = 1.4; ctx.stroke(M); } // big curled moustache
    if (has(c, 'mustache')) { const M = new Path2D(); M.moveTo(nx, 11); for (const s of [1, -1]) { M.moveTo(nx, 11); M.bezierCurveTo(nx + s * 12, 6, nx + s * 24, 14, nx + s * 31, 23); M.bezierCurveTo(nx + s * 18, 25, nx + s * 8, 22, nx, 19); }
      ctx.fillStyle = sh(hair, -0.15); ctx.fill(M); ctx.save(); ctx.clip(M); strands(ctx, hair, 22, 5, (k) => { const q = (k - 0.5) * 2; return [nx + q * 6, 9, nx + q * 14, 12, nx + q * 24, 15, nx + q * 32, 25]; }); ctx.restore(); }
    if (c.age === 'old') { // wrinkles: forehead, eye corners, cheek folds
      ctx.strokeStyle = 'rgba(98,48,34,0.42)'; ctx.lineWidth = 1.8; ctx.beginPath();
      for (let i = 0; i < 2; i++) { ctx.moveTo(fx - 20, -79 - i * 8); ctx.quadraticCurveTo(fx, -83 - i * 8, fx + 20, -79 - i * 8); }
      for (const s of [-1, 1]) { ctx.moveTo(nx + s * 13, 7); ctx.quadraticCurveTo(mx + s * 27, 18, mx + s * 26, 36); for (let i = 0; i < 3; i++) { ctx.moveTo(fx + s * 48, -30 + i * 4); ctx.lineTo(fx + s * 55, -35 + i * 8); }
        ctx.moveTo(fx + s * 16, -14); ctx.quadraticCurveTo(fx + s * 29, -8, fx + s * 42, -15); } ctx.stroke(); }
    if (has(c, 'roundglasses')) { ctx.strokeStyle = '#b98a2e'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(fx + s * 28, -29, 22, 0, 7); ctx.fillStyle = 'rgba(230,245,255,0.16)'; ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(fx - 6, -31); ctx.quadraticCurveTo(fx, -35, fx + 6, -31); ctx.moveTo(fx - 50, -31); ctx.lineTo(-60, -34); ctx.stroke(); }
    if (has(c, 'glasses')) { ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 3.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(fx + s * 28 - 24, -48, 48, 37, 13); ctx.fillStyle = 'rgba(220,240,255,0.14)'; ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(fx - 4, -34); ctx.lineTo(fx + 4, -34); ctx.moveTo(fx - 52, -34); ctx.lineTo(-61, -37); ctx.stroke(); }
    if (e.sweat) for (const [i, sx] of [[0, 52], [1, -50]]) { const q = (t * 0.55 + i * 0.47) % 1; WaterDrop(ctx, { x: sx + i * 4 - q * 3, y: -66 + q * q * 62, body: 0.75, r: (11 - i * 2) * Math.min(1, q * 6), seed: i + 2, stretch: 1 + q * 0.35, alpha: Math.min(1, (1 - q) * 5), shadow: true }); }
  }
  // hair over the forehead: one mass with a hairline, then strands clipped to it
  const H = new Path2D(), px = fx * 0.9, low = c.fem ? -14 : -34, back = po.view === 'back';
  H.moveTo(-64, low); H.bezierCurveTo(-76, -100, -48, -146, 0, -146); H.bezierCurveTo(48, -146, 76, -100, 64, low);
  if (back) { H.bezierCurveTo(64, 6, 52, 28, 36, 34); H.quadraticCurveTo(0, 42, -36, 34); H.bezierCurveTo(-52, 28, -64, 6, -64, low); } // hair down to the nape
  else if (c.fem) { H.bezierCurveTo(60, -56, 48 + fx * 0.5, -84, px, -104); H.bezierCurveTo(-48 + fx * 0.5, -84, -58, -56, -64, low); }
  else { H.lineTo(57, -56); H.bezierCurveTo(56, -84, 40 + fx * 0.4, -92, px + 16, -90); H.quadraticCurveTo(px - 18, -96, -34 + fx * 0.4, -80); H.quadraticCurveTo(-52, -76, -56, -54); }
  H.closePath(); ctx.fillStyle = lin(ctx, -66, -140, 66, -50, [0, sh(hair, 0.14)], [0.5, hair], [1, sh(hair, -0.35)]); ctx.fill(H);
  ctx.save(); ctx.clip(H);
  if (back) strands(ctx, hair, 46, 13, (k) => { const q = (k - 0.5) * 2; return [q * 10, -148, q * 74, -128, q * 76, -30, q * 40, 40]; });
  else if (c.fem) for (const s of [-1, 1]) strands(ctx, hair, 20, 11 + s, (k) => [px, -146 + k * 42, px + s * (20 + 30 * (1 - k)), -148 + k * 44, s * (74 - k * 14), -116 + k * 34, s * (72 - k * 12), low + 6]);
  else strands(ctx, hair, 34, 7, (k) => [-62 + k * 60, -150 + Math.abs(k - 0.5) * 30, -40 + k * 90, -140, -30 + k * 100, -110, -58 + k * 122, -72 + Math.abs(k - 0.5) * 60]);
  ctx.fillStyle = rad(ctx, -20, -122, 44, 'rgba(255,225,180,0.24)', 'rgba(255,225,180,0)'); ctx.fillRect(-90, -170, 180, 110); ctx.restore();
  ctx.strokeStyle = 'rgba(20,8,8,0.5)'; ctx.lineWidth = 2; ctx.stroke(H);
  if (c.fem && has(c, 'bindi') && !back) { ctx.strokeStyle = '#c8202a'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(px, -107); ctx.lineTo(px * 0.8, -130); ctx.stroke(); } // sindoor
  if (c.hair === 'curly') { // a thick cap of curls over the short cut
    for (let i = 0; i < 46; i++) { const q = i < 17 ? i / 16 : rnd(i + 3), an = Math.PI * (1.06 - q * 1.12), r = i < 17 ? 1 : 0.5 + rnd(i * 5) * 0.42, X = Math.cos(an) * 66 * r, Y = -84 - Math.sin(an) * 66 * r - (i < 17 ? 0 : 4), R = 15 + rnd(i * 7) * 6;
      ctx.fillStyle = rad(ctx, X - 5, Y - 6, R * 1.3, sh(hair, 0.2), sh(hair, -0.25)); ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(15,6,4,0.55)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(X, Y, R * 0.98, 2.6, 5.9); ctx.moveTo(X + R * 0.4, Y); ctx.arc(X, Y, R * 0.45, 0, 4); ctx.stroke(); } }
  if (c.hair === 'cap') { const k = c.accent, C = new Path2D(); C.moveTo(-68, -72); C.bezierCurveTo(-74, -132, -40, -158, 2, -158); C.bezierCurveTo(46, -158, 74, -130, 68, -72); C.quadraticCurveTo(0, -92, -68, -72);
    ctx.fillStyle = lin(ctx, -68, -140, 70, -70, [0, sh(k, 0.22)], [0.5, k], [1, sh(k, -0.35)]); ctx.fill(C); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.stroke(C);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(2, -158); ctx.quadraticCurveTo(-26, -120, -24, -83); ctx.moveTo(2, -158); ctx.quadraticCurveTo(34, -120, 30, -83); ctx.stroke();
    if (!back) { ctx.fillStyle = lin(ctx, 0, -92, 0, -60, [0, sh(k, 0.05)], [1, sh(k, -0.4)]); ctx.beginPath(); ctx.moveTo(-46 + fx * 2, -80); ctx.quadraticCurveTo(fx * 2, -100, 60 + fx * 1.4, -78); ctx.quadraticCurveTo(70 + fx * 2.6, -64, 54 + fx * 2.4, -62); ctx.quadraticCurveTo(fx * 2, -80, -46 + fx * 2, -66); ctx.closePath(); ctx.fill(); ctx.strokeStyle = LINE; ctx.stroke(); } }
  if (has(c, 'helmet')) { const k = c.helmet || '#2f6fd0', C = new Path2D(); // open-face helmet: the face stays free
    if (back) { C.moveTo(-74, -20); C.bezierCurveTo(-88, -120, -50, -166, 0, -166); C.bezierCurveTo(50, -166, 88, -120, 74, -20); C.quadraticCurveTo(60, 22, 0, 22); C.quadraticCurveTo(-60, 22, -74, -20); }
    else { ctx.strokeStyle = '#1b1b22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-62, 0); ctx.quadraticCurveTo(-48, 60, fx * 0.7, 66); ctx.quadraticCurveTo(50, 60, 62, 0); ctx.stroke();
      C.moveTo(-70, 14); C.bezierCurveTo(-88, -20, -90, -120, -44, -154); C.bezierCurveTo(-18, -170, 18, -170, 44, -154); C.bezierCurveTo(90, -120, 88, -20, 70, 14); C.quadraticCurveTo(58, 12, 55 + fx * 0.2, -4); C.bezierCurveTo(62, -40, 60, -72, 46 + fx * 0.4, -80); C.quadraticCurveTo(fx, -94, -46 + fx * 0.4, -80); C.bezierCurveTo(-60, -72, -62, -40, -55 + fx * 0.2, -4); C.quadraticCurveTo(-58, 12, -70, 14); }
    C.closePath(); ctx.fillStyle = lin(ctx, -80, -150, 84, -10, [0, sh(k, 0.3)], [0.45, k], [1, sh(k, -0.42)]); ctx.fill(C); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke(C);
    ctx.save(); ctx.clip(C); ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-84, back ? -60 : -84); ctx.quadraticCurveTo(fx, back ? -84 : -140, 84, back ? -60 : -84); ctx.stroke(); ctx.fillStyle = rad(ctx, -30, -136, 34, 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)'); ctx.fillRect(-90, -175, 120, 90); ctx.restore();
    if (!back) { ctx.fillStyle = '#1b1b22'; ctx.beginPath(); ctx.moveTo(-50 + fx, -92); ctx.quadraticCurveTo(fx * 1.6, -114, 52 + fx, -92); ctx.quadraticCurveTo(58 + fx * 1.6, -78, 44 + fx * 1.4, -78); ctx.quadraticCurveTo(fx * 1.6, -94, -44 + fx, -78); ctx.quadraticCurveTo(-58 + fx, -80, -50 + fx, -92); ctx.fill(); } }
}

export function drawRealCharacter(ctx, ch, po, { x = 0, y = 0, height = 720, shadow = true } = {}) {
  const c = { ...ch, child: ch.age === 'child', fem: ['long', 'braid', 'bun'].includes(ch.hair) || has(ch, 'sash') || has(ch, 'bindi') };
  const back = po.view === 'back', saree = has(c, 'sash'), stocky = c.body === 'stocky' || c.body === 'round', t = po.t || 0, e = { ...(EX[po.expr] || EX.neutral) };
  const u = (height * (c.height || 1) * (c.child ? 0.74 : 1)) / 1000, turn = po.view === 'three' ? 0.6 : po.view === 'side' ? 1 : 0;
  const hs = c.child ? 1.62 : 1.34, chinY = -778, hy = chinY - 54 * hs, shY = -738, waist = -505, hip = -440;
  const tw = c.child ? 74 : c.fem ? 80 : stocky ? 108 : 95, breath = po.rig ? 0 : Math.sin(t * 2.2) * 2.4, wp = po.walkPhase || 0, wk = po.walk || 0;
  const cloth = c.shirt, blouse = c.blouse || (saree ? sh(c.shirt, -0.42) : c.shirt), trim = c.accent || '#ffd23f';
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
  if (shadow) { ctx.save(); ctx.scale(1, 0.14); ctx.fillStyle = rad(ctx, 0, 0, 190, 'rgba(20,8,30,0.5)', 'rgba(20,8,30,0)'); ctx.beginPath(); ctx.arc(0, 0, 190, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.scale(po.facing || 1, 1); const sq = po.squash || 0; ctx.scale(1 + sq * 0.5, 1 - sq);
  ctx.translate(0, wk ? -Math.abs(Math.sin(wp)) * 14 * wk : 0); ctx.rotate((po.lean || 0) * 0.1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const headAt = (fn) => { ctx.save(); ctx.translate(turn * 8, hy + breath * 0.5); ctx.translate(0, 54 * hs); ctx.rotate((po.tilt || 0) * 0.12); ctx.translate(0, -54 * hs); ctx.scale(hs, hs); fn(); ctx.restore(); };
  ctx.translate(0, (po.crouch || 0) * 250);
  // sit 0-1 (saree): seated towards the viewer, the seat 262 units above the floor. hip: pelvis pushed sideways (units), the upper body leans the other way
  const sit = saree ? po.sit || 0 : 0, sd = sit * 130, hipX = po.hip || 0, sway = () => { if (hipX) { ctx.translate(hipX * 0.8, waist); ctx.rotate(-hipX * 0.0017); ctx.translate(0, -waist); } }; ctx.translate(0, sd);
  // hair behind the body
  const longHair = () => headAt(() => { const s = Math.sin(t * 1.3) * 4, L = new Path2D(); L.moveTo(-60, -110); if (back) { L.moveTo(60, -110); L.bezierCurveTo(44, -154, -44, -154, -60, -110); } L.bezierCurveTo(-92, -20, -84, 90, -70 + s, 190); L.quadraticCurveTo(s, 206, 62 + s, 188); L.bezierCurveTo(80, 90, 88, -20, 60, -110); L.closePath();
    ctx.fillStyle = lin(ctx, -80, 0, 80, 0, [0, sh(c.hairColor, 0.12)], [0.5, sh(c.hairColor, -0.35)], [1, sh(c.hairColor, -0.3)]); ctx.fill(L); ctx.save(); ctx.clip(L); strands(ctx, c.hairColor, 44, 21, (k) => { const q = (k - 0.5) * 2; return [q * 58, -110, q * 88, -20, q * 84, 90, q * 68 + s, 200]; }); ctx.restore(); if (back) { ctx.strokeStyle = 'rgba(20,8,8,0.5)'; ctx.lineWidth = 2; ctx.stroke(L); } });
  if (c.hair === 'long' && !back) { ctx.save(); sway(); longHair(); ctx.restore(); }
  const bun = (bx, by, br) => headAt(() => { ctx.fillStyle = rad(ctx, bx - 2, by - 8, br * 1.25, sh(c.hairColor, 0.2), sh(c.hairColor, -0.3)); ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); if (back) { ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = sh(c.hairColor, -0.25); for (const q of [0.72, 0.42]) { ctx.beginPath(); ctx.arc(bx + 2, by, br * q, 0.6, 5.2); ctx.stroke(); } } });
  if (c.hair === 'bun' && !back) bun(-58, -22, 32);
  // lower body
  const st = Math.sin(wp) * 70 * wk, cr = (po.crouch || 0) * 250; // crouch: the body sinks, the feet stay, the knees go out
  if (saree) {
    for (const s of [-1, 1]) { ctx.fillStyle = '#5a3524'; ctx.beginPath(); ctx.ellipse(s * 40 + st * s * 0.6 + turn * 14, -8 - sd, 30, 11, 0, 0, 7); ctx.fill(); }
    const S = new Path2D(), sw = st * 0.3; if (sit || hipX) { const g = -14 - sd, kx = 30 * sit, h = hipX; S.moveTo(-60 + h * 0.8, waist - 14); S.bezierCurveTo(-120 - kx + h * 1.3, hip - 10, -108 - kx + h * 0.6, -250 - sd * 0.3, -100 - kx * 0.3 + sw, g); S.quadraticCurveTo(0, g + 18, 104 + kx * 0.3 + sw, g); S.bezierCurveTo(108 + kx + h * 0.6, -250 - sd * 0.3, 120 + kx + h * 1.3, hip - 10, 60 + h * 0.8, waist - 14); S.closePath(); } else { S.moveTo(-60, waist - 14); S.bezierCurveTo(-120, hip - 10, -104, -220, -102 + sw, -14); S.quadraticCurveTo(0, 4, 106 + sw, -14); S.bezierCurveTo(104, -220, 120, hip - 10, 60, waist - 14); S.closePath(); }
    ctx.fillStyle = vol(ctx, 0, 112, cloth); ctx.fill(S); ctx.save(); ctx.clip(S);
    for (let i = 0; i < 7; i++) { const a = -12 + i * 11, b = -30 + i * 20 + sw; ctx.strokeStyle = i % 2 ? sh(cloth, 0.3) : sh(cloth, -0.38); ctx.globalAlpha = 0.6; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(a + hipX * 0.8, waist); ctx.quadraticCurveTo(a + hipX * 1.2, -260, b, -10 - sd); ctx.stroke(); }
    if (sit) { ctx.globalAlpha = sit; const lap = new Path2D(); lap.moveTo(-84, -470); lap.bezierCurveTo(-140, -450, -152, -372, -136, -322); lap.quadraticCurveTo(0, -286, 136, -322); lap.bezierCurveTo(152, -372, 140, -450, 84, -470); lap.closePath(); ctx.fillStyle = lin(ctx, 0, -470, 0, -296, [0, sh(cloth, -0.16)], [0.7, sh(cloth, 0.12)], [1, sh(cloth, 0.02)]); ctx.fill(lap); ctx.save(); ctx.clip(lap); ctx.lineWidth = 3.4; for (let q = 0; q < 5; q++) { ctx.strokeStyle = q % 2 ? sh(cloth, 0.3) : sh(cloth, -0.3); ctx.beginPath(); ctx.moveTo(-150, -448 + q * 26); ctx.bezierCurveTo(-50, -418 + q * 30, 60, -404 + q * 28, 160, -430 + q * 22); ctx.stroke(); } ctx.restore(); /* the lap: one drape of cloth across the knees */ ctx.fillStyle = lin(ctx, 0, -330, 0, -190, [0, 'rgba(60,10,40,0)'], [0.35, 'rgba(60,10,40,0.42)'], [1, 'rgba(60,10,40,0)']); ctx.fillRect(-170, -330, 340, 140); } // the lap and the shade under it
    ctx.globalAlpha = 1; ctx.strokeStyle = trim; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(-120 + sw, -30 - sd); ctx.quadraticCurveTo(0, -12 - sd, 124 + sw, -30 - sd); ctx.stroke(); ctx.restore(); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.stroke(S);
  } else for (const s of [-1, 1]) {
    const hx = s * (stocky ? 48 : 38), fx = hx + st * s + turn * 10, ly = -Math.max(0, Math.sin(wp + (s > 0 ? 0 : Math.PI))) * 34 * wk - cr, kn = { x: (hx + fx) / 2 + wk * 12 + s * cr * 0.42, y: -228 + ly * 0.5 - cr * 0.3 }, w = stocky ? 92 : 78;
    ctx.fillStyle = lin(ctx, 0, -26 + ly, 0, ly, [0, '#5b4034'], [1, '#241712']); ctx.beginPath(); ctx.ellipse(fx + 8 + turn * 12, -13 + ly, 39, 15, 0, 0, 7); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.stroke();
    const Lg = new Path2D(); Lg.moveTo(hx - w / 2, hip - 10); Lg.quadraticCurveTo(kn.x - w * 0.46, kn.y, fx - w * 0.33, -22 + ly); Lg.quadraticCurveTo(fx, -12 + ly, fx + w * 0.33, -22 + ly); Lg.quadraticCurveTo(kn.x + w * 0.46, kn.y, hx + w / 2, hip - 10); Lg.closePath();
    ctx.fillStyle = vol(ctx, hx, w * 0.55, c.pants); ctx.fill(Lg); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.stroke(Lg);
    ctx.strokeStyle = 'rgba(10,6,20,0.22)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(kn.x - w * 0.3, kn.y - 6); ctx.quadraticCurveTo(kn.x, kn.y + 8, kn.x + w * 0.22, kn.y); ctx.moveTo(fx - w * 0.25, -52 + ly); ctx.quadraticCurveTo(fx, -42 + ly, fx + w * 0.22, -54 + ly); ctx.stroke();
  }
  // torso, head and arms breathe together over planted legs (engine v2: po.rig, see idleRig in motion.js)
  ctx.save(); sway(); if (po.rig) { ctx.translate(0, waist + po.rig.bodyY / u); ctx.scale(1, po.rig.bodyScaleY); ctx.translate(0, -waist); }
  const T = new Path2D(), bot = saree ? waist : c.fem ? -300 : c.kurta ? -290 : hip + 26, bw = saree ? 70 : c.fem ? 98 : c.kurta ? 124 : stocky ? 106 : 80, wst = c.fem ? 60 : stocky ? 116 : 80;
  T.moveTo(-30, shY - 22); T.quadraticCurveTo(-tw + 12, shY - 12, -tw, shY + 34); T.bezierCurveTo(-tw + 6, shY + 120, -wst, waist - 60, -wst, waist); if (bot > waist) T.quadraticCurveTo(-bw, bot - 60, -bw, bot);
  T.quadraticCurveTo(0, bot + 12, bot > waist ? bw : wst, bot); if (bot > waist) T.quadraticCurveTo(bw, bot - 60, wst, waist); T.bezierCurveTo(wst, waist - 60, tw - 6, shY + 120, tw, shY + 34); T.quadraticCurveTo(tw - 12, shY - 12, 30, shY - 22); T.closePath();
  ctx.fillStyle = saree ? lin(ctx, -tw, 0, tw, 0, [0, blouse], [1, c.blouse ? sh(c.blouse, -0.35) : sh(c.shirt, -0.6)]) : vol(ctx, 0, tw + 8, cloth); ctx.fill(T);
  ctx.save(); ctx.clip(T);
  ctx.strokeStyle = 'rgba(30,10,30,0.20)'; ctx.lineWidth = 5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * (tw - 8), shY + 96); ctx.quadraticCurveTo(s * 50, shY + 150, s * 34, shY + 146); ctx.moveTo(s * wst, waist - 34); ctx.quadraticCurveTo(s * 40, waist - 8, s * 18, waist - 16); ctx.stroke(); } // cloth folds
  if (back) { // no front opening, buttons or drape: a soft spine fold, and for a saree the pallu over the shoulder
    if (saree) { const D = new Path2D(); D.moveTo(-tw - 10, shY - 30); D.lineTo(-6, shY - 30); D.bezierCurveTo(8, shY + 60, 10, waist - 60, 18, waist + 20); D.lineTo(-tw - 10, waist + 20); D.closePath(); ctx.fillStyle = vol(ctx, 0, tw + 8, cloth); ctx.fill(D); ctx.save(); ctx.clip(D);
      for (let i = 0; i < 5; i++) { ctx.strokeStyle = i % 2 ? sh(cloth, 0.32) : sh(cloth, -0.36); ctx.globalAlpha = 0.6; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22 - i * 13, shY - 30); ctx.quadraticCurveTo(-10 - i * 15, waist - 120, -4 - i * 15, waist + 20); ctx.stroke(); } ctx.globalAlpha = 1; ctx.restore();
      ctx.strokeStyle = trim; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-6, shY - 30); ctx.bezierCurveTo(8, shY + 60, 10, waist - 60, 18, waist + 20); ctx.stroke(); }
    else { if (c.child) { ctx.strokeStyle = sh(cloth, 0.35); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-120, shY + 128); ctx.lineTo(120, shY + 128); ctx.stroke(); }
      if (!c.vest) { ctx.strokeStyle = 'rgba(30,10,30,0.16)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(4, shY + 90); ctx.quadraticCurveTo(-5, waist - 90, 2, waist - 10); ctx.stroke(); } }
  } else if (saree) {
    const D = new Path2D(); D.moveTo(-tw - 10, shY - 30); D.lineTo(-22, shY - 30); D.bezierCurveTo(10, shY + 70, 60, shY + 140, tw + 20, shY + 150); D.lineTo(tw + 20, waist + 20); D.lineTo(-tw - 10, waist + 20); D.closePath();
    ctx.fillStyle = vol(ctx, 0, tw + 8, cloth); ctx.fill(D); ctx.save(); ctx.clip(D); for (let i = 0; i < 8; i++) { ctx.strokeStyle = i % 2 ? sh(cloth, 0.32) : sh(cloth, -0.36); ctx.globalAlpha = 0.6; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30 - i * 8, shY - 30); ctx.bezierCurveTo(-6 - i * 9, shY + 80 + i * 10, 50 - i * 6, shY + 160 + i * 12, tw + 20, shY + 164 + i * 15); ctx.stroke(); } ctx.globalAlpha = 1; ctx.restore();
    ctx.strokeStyle = trim; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-22, shY - 30); ctx.bezierCurveTo(10, shY + 70, 60, shY + 140, tw + 20, shY + 150); ctx.stroke();
  } else if (c.plain) { ctx.strokeStyle = 'rgba(40,30,60,0.10)'; ctx.lineWidth = 4; ctx.beginPath(); for (const q of [-60, -20, 24, 64]) { ctx.moveTo(q, shY + 60); ctx.quadraticCurveTo(q * 1.15, waist - 60, q, bot); } ctx.stroke(); }
  else if (!c.child) { ctx.strokeStyle = 'rgba(20,10,30,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(turn * 14, shY); ctx.lineTo(turn * 12, c.fem ? waist - 90 : bot + 10); ctx.stroke(); ctx.fillStyle = '#f4ecdc'; for (let i = 0; i < (c.fem ? 3 : 5); i++) { ctx.beginPath(); ctx.arc(turn * 13 + 7, shY + 40 + i * 48, 4, 0, 7); ctx.fill(); } }
  else { ctx.strokeStyle = sh(cloth, 0.35); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-120, shY + 128); ctx.lineTo(120, shY + 128); ctx.stroke(); }
  if (c.vest) { // sleeveless jacket over the kurta, open below the last button
    const V = new Path2D(), vb = hip + 34; V.moveTo(-tw - 20, shY - 40); V.lineTo(tw + 20, shY - 40); V.lineTo(tw + 30, vb); if (po.view === 'back') V.quadraticCurveTo(0, vb + 16, -tw - 30, vb); else { V.quadraticCurveTo(60, vb + 14, 26 + turn * 12, vb - 6); V.lineTo(turn * 12, vb - 70); V.lineTo(-26 + turn * 12, vb - 6); V.quadraticCurveTo(-70, vb + 14, -tw - 30, vb); } V.closePath();
    ctx.fillStyle = vol(ctx, 0, tw + 8, c.vest); ctx.fill(V); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke(V); if (po.view !== 'back') { ctx.beginPath(); ctx.moveTo(turn * 12, shY); ctx.lineTo(turn * 12, vb - 70); ctx.stroke();
    ctx.fillStyle = trim; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(turn * 12 + 9, shY + 44 + i * 46, 5, 0, 7); ctx.fill(); }
    ctx.fillStyle = sh(c.vest, -0.3); ctx.beginPath(); ctx.roundRect(36, shY + 96, 46, 9, 3); ctx.fill(); ctx.fillStyle = '#f6f1e6'; ctx.beginPath(); ctx.moveTo(42, shY + 97); ctx.lineTo(52, shY + 76); ctx.lineTo(62, shY + 90); ctx.lineTo(72, shY + 78); ctx.lineTo(76, shY + 97); ctx.closePath(); ctx.fill(); } }
  ctx.restore(); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.stroke(T);
  // neck, neckline
  const nw = c.fem || c.child ? 25 : 34; ctx.fillStyle = vol(ctx, turn * 5, nw, c.skin); ctx.beginPath(); ctx.moveTo(-nw + turn * 6, chinY - 30); ctx.quadraticCurveTo(-nw + 2, shY - 34, -nw - 16, shY - 18); ctx.quadraticCurveTo(turn * 6, shY + (c.fem ? 62 : 26), nw + 16, shY - 18); ctx.quadraticCurveTo(nw, shY - 34, nw + turn * 6, chinY - 30); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = lin(ctx, 0, chinY - 10, 0, shY + 4, [0, 'rgba(70,24,20,0.5)'], [1, 'rgba(70,24,20,0)']); ctx.fillRect(-80, chinY - 30, 160, 90); ctx.restore();
  if (back) { const cw = nw + (c.fem || c.child ? 15 : 17), top = shY - (c.fem || c.child ? 22 : 42), B = new Path2D(); B.moveTo(-cw, shY - 8); B.lineTo(-cw + 5, top); B.quadraticCurveTo(0, top + 9, cw - 5, top); B.lineTo(cw, shY - 8); B.quadraticCurveTo(0, shY + 12, -cw, shY - 8); B.closePath(); // collar band around the neck
    ctx.fillStyle = vol(ctx, 0, cw, c.fem ? blouse : c.vest || cloth); ctx.fill(B); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.stroke(B); if (c.fem || c.child) { ctx.strokeStyle = c.fem ? trim : sh(cloth, -0.35); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-cw + 4, top); ctx.quadraticCurveTo(0, top + 9, cw - 4, top); ctx.stroke(); } }
  else if (c.plain) { const d = c.plain === 'vest' ? 64 : 14; ctx.fillStyle = c.skin; ctx.beginPath(); ctx.moveTo(-nw - 18, shY - 20); ctx.quadraticCurveTo(0, shY + d * 2, nw + 18, shY - 20); ctx.quadraticCurveTo(0, shY - 40, -nw - 18, shY - 20); if (c.plain === 'vest') ctx.fill(); ctx.strokeStyle = sh(cloth, c.plain === 'vest' ? -0.25 : 0.25); ctx.lineWidth = c.plain === 'vest' ? 6 : 20; ctx.beginPath(); ctx.moveTo(-nw - 18, shY - 20); ctx.quadraticCurveTo(0, shY + d * 2, nw + 18, shY - 20); ctx.stroke();
    if (c.plain === 'back') { ctx.fillStyle = '#fbf7ee'; ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.save(); ctx.translate(0, shY + 8); ctx.rotate(Math.sin(t * 5) * 0.12); ctx.beginPath(); ctx.rect(-17, 0, 34, 46); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c8202a'; ctx.font = '800 26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('L', 0, 33); ctx.restore(); } } // the size label shows at the front
  else if (!c.fem && !c.child) for (const s of [-1, 1]) { ctx.fillStyle = sh(c.vest || cloth, s < 0 ? 0.2 : -0.1); ctx.strokeStyle = LINE; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(s * (nw + 14), shY - 32); ctx.lineTo(turn * 12, shY + 12); ctx.lineTo(s * 34 + turn * 8, shY + 32); ctx.lineTo(s * (nw + 26), shY - 14); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else { ctx.strokeStyle = c.fem ? trim : sh(cloth, -0.35); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-nw - 16, shY - 18); ctx.quadraticCurveTo(turn * 6, shY + (c.fem ? 62 : 26), nw + 16, shY - 18); ctx.stroke(); }
  headAt(() => head(ctx, c, e, po, turn));
  if (back && c.hair === 'long') longHair(); if (back && c.hair === 'bun') bun(0, 4, 40);
  if (c.hair === 'long' && po.view !== 'back') headAt(() => { const L = new Path2D(), s = Math.sin(t * 1.3 + 0.6) * 3; L.moveTo(-60, -70); L.bezierCurveTo(-82, 0, -76, 70, -60 + s, 156); L.quadraticCurveTo(-46 + s, 150, -40 + s, 130); L.bezierCurveTo(-52, 60, -64, 0, -58, -50); L.closePath(); ctx.fillStyle = sh(c.hairColor, 0.02); ctx.fill(L); ctx.save(); ctx.clip(L); strands(ctx, c.hairColor, 14, 51, (k) => [-60, -70, -84 + k * 26, 0, -78 + k * 28, 70, -62 + k * 24 + s, 160]); ctx.restore(); });
  if (c.hair === 'braid') { const bx = back ? 0 : -tw * 0.62; for (let i = 0; i < 9; i++) { const by = chinY + 6 + i * 31, w = 21 - i; for (const s of [-1, 1]) { ctx.fillStyle = lin(ctx, bx - 24, by, bx + 24, by, [0, sh(c.hairColor, 0.24)], [1, sh(c.hairColor, -0.3)]); ctx.strokeStyle = 'rgba(10,4,4,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx + s * w * 0.5, by, w * 0.85, 20, s * 0.6, 0, 7); ctx.fill(); ctx.stroke(); } } ctx.fillStyle = trim; ctx.beginPath(); ctx.roundRect(bx - 11, chinY + 274, 22, 14, 5); ctx.fill(); }
  // arms: two-bone reach to the target of the gesture
  const hcY = hy - 35 * hs, R = 66 * hs, A = po.arm || 'down', k = po.armT ?? 1, L1 = 152, L2 = 142; let grip = null;
  const target = (s) => { const down = { x: s * (tw + 26), y: hip + 16 + breath }; switch (A) {
    case 'phone': return s > 0 ? { x: R * 1.12, y: hcY + 84 } : down;
    case 'point': return s > 0 ? { x: tw + 235, y: shY + 26 + Math.sin(t * 5) * 5 } : down;
    case 'wave': return s > 0 ? { x: tw + 110 + Math.sin(t * 13) * 34, y: hcY - 30 } : down;
    case 'knock': return s > 0 ? { x: tw + 180 + Math.max(0, Math.sin(t * 16)) * 30, y: shY } : down;
    case 'carry': return s > 0 ? { x: tw + 90, y: shY + 60 } : down;
    case 'head': return { x: s * R * 0.98, y: hcY - R * 0.35 };
    case 'throat': return { x: s * 32, y: chinY + 36 + Math.sin(t * 9) * 5 };
    case 'reach': { const q = s > 0 ? po.reach : po.reachL; return q || down; } // hand to a given point, in body units (floor 0, chin -778)
    case 'shrug': return { x: s * (tw + 130), y: shY + 110 };
    case 'stiff': return { x: s * (64 + Math.sin(t * 37 + s) * 7), y: shY + 92 + Math.sin(t * 41 + s * 2) * 9 }; // seizure: arms bent hard, fists at the chest
    case 'type': return { x: s * 40 + 30, y: shY + 150 };
    case 'burn': return s > 0 ? { x: tw + 130 + Math.sin(t * 21) * 7, y: shY + 110 } : { x: tw + 40, y: shY + 130 };
    default: return down; } };
  const arms = {}; if (A !== 'none') for (const s of [-1, 1]) { // 'none': the scene draws its own 3D arms
    const S = { x: s * (tw - 16) + turn * 5, y: shY + 30 + breath * 0.4 + (A === 'shrug' ? -18 : 0) }, dn = { x: s * (tw + 26) + (wk ? Math.sin(wp + (s > 0 ? Math.PI : 0)) * 60 * wk : 0), y: hip + 16 }, tg = A === 'down' ? dn : target(s);
    const up = A === 'head' || A === 'down' || (s < 0 && ['point', 'phone', 'wave', 'knock', 'carry'].includes(A)), j = ik(S, { x: lerp(dn.x, tg.x, k), y: lerp(dn.y, tg.y, k) }, L1, L2, s, up || po.elbowsOut), aw = c.fem || c.child ? 46 : 56;
    if (A === 'throat' || A === 'type' || A === 'stiff' || (A === 'phone' && s > 0)) j.e = { x: lerp(j.e.x, S.x + s * 48, k), y: lerp(j.e.y, S.y + 128, k) }; // forearm comes toward the camera: elbow stays low and out
    const ang = Math.atan2(j.h.y - j.e.y, j.h.x - j.e.x), red = A === 'burn' && s > 0, skin = red ? '#ef6a52' : c.skin, pointing = A === 'point' && s > 0 && k > 0.5;
    hand(ctx, j.h, ang, sh(skin, -0.02), Math.cos(ang) * s >= 0 ? 1 : -1, po.held !== 'none' && po.held && s > 0 ? 'fist' : pointing ? 'point' : A === 'stiff' ? 'fist' : (s < 0 && po.handModeL) || po.handMode || 'open');
    limb(ctx, j.e, j.h, aw * 0.74, aw * 0.52, across(ctx, j.e, j.h, aw * 0.74, c.skin));
    if (red) { // scalded forearm: a red patch with small blisters and steam
      ctx.save(); ctx.globalAlpha = 0.85; limb(ctx, { x: lerp(j.e.x, j.h.x, 0.3), y: lerp(j.e.y, j.h.y, 0.3) }, { x: lerp(j.e.x, j.h.x, 0.98), y: lerp(j.e.y, j.h.y, 0.98) }, aw * 0.62, aw * 0.48, '#ee4b38', true);
      ctx.fillStyle = 'rgba(255,190,170,0.85)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(lerp(j.e.x, j.h.x, 0.42 + i * 0.14), lerp(j.e.y, j.h.y, 0.42 + i * 0.14) + (i % 2 ? 5 : -4), 3.6, 0, 7); ctx.fill(); }
      ctx.restore(); if (!po.cool) Steam(ctx, { x: lerp(j.e.x, j.h.x, 0.62), y: lerp(j.e.y, j.h.y, 0.62) - 14, w: 96, h: 170, alpha: 0.62, speed: 1.2, seed: 4, t: po.t ?? 0 }); }
    const slv = { x: lerp(j.e.x, j.h.x, 0.1), y: lerp(j.e.y, j.h.y, 0.1) }, col = saree ? (s < 0 ? c.shirt : c.shirt) : c.sleeve || cloth, sc2 = c.blouse ? c.blouse : saree ? '#' + rgb(col).map((v) => Math.round(v * 0.58).toString(16).padStart(2, '0')).join('') : col;
    limb(ctx, j.e, slv, aw * 0.88, aw * 0.84, across(ctx, j.e, slv, aw, sc2)); limb(ctx, S, j.e, aw * 1.12, aw * 0.9, across(ctx, S, j.e, aw * 1.1, sc2), !c.vest); // a sleeveless jacket: the sleeve starts at the armhole, with its own line
    if (c.fem && !c.child && (saree || has(c, 'bangles'))) for (let b = 0; b < 4; b++) { const q = 0.7 + b * 0.055; ctx.strokeStyle = b % 2 ? '#c8202a' : '#f0c24a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(lerp(j.e.x, j.h.x, q), lerp(j.e.y, j.h.y, q), 6, aw * 0.33, ang, 0, 7); ctx.stroke(); }
    if (s > 0) grip = { ...j.h, ang }; arms[s] = { s: S, e: j.e, h: j.h, ang };
  }
  if (po.held && po.held !== 'none' && grip) { // prop in the fist, then the fingers wrap over its edge
    const big = ['paper', 'sign', 'laptop', 'sack', 'thali', 'bucket', 'kadhai'].includes(po.held), px = grip.x + Math.cos(grip.ang) * 20, py = grip.y + Math.sin(grip.ang) * 20;
    ctx.save(); ctx.translate(px + (big ? 60 : 12), py - (big ? 40 : 26)); ctx.scale((big ? 9 : 6.2) / (po.facing || 1), big ? 9 : 6.2); drawProp(ctx, po.held, { size: big ? 26 : 15, text: po.heldText, t, ink: '#2a1a1e', lw: 0.5 }); ctx.restore();
    for (let i = 0; i < 4; i++) limb(ctx, { x: px - 26, y: py - 16 + i * 10 }, { x: px - 4, y: py - 18 + i * 10 }, 11, 9, sh(c.skin, -0.02));
  }
  if (po.over) po.over(ctx, { arms, headAt, hy, hs, shY, turn, t, c }); // a scene's own drawing on top, in body units (a shirt stuck over the head ...)
  ctx.restore();
  ctx.restore();
  return { u: u * 10, top: y + (hy - 158 * hs) * u, headY: y + hcY * u, headR: R * u };
}
