// The people of dk-10 (Madurai, the 61st leela): Mahadev, Mahadev as a young labourer, Raja Arimardana Pandya on his horse, Vanthi amma.
// Pieces used by epic.js (accessory 'shiv', 'shramik', 'king') and human.js (accessory 'amma'). Units as there: 1 = 1/100 of the drawing height, feet at y = 0.
import { clamp, mix, TAU, tone, lock, limb } from './human.js';
import { WaterStream } from '../fx/index.js';

const hash = (n) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };

// ---------- lower body to the knee: a labourer's cotton wrap or Mahadev's tiger skin; bare legs, no anklets ----------
export function kneeWrap(ctx, c, k, turn, t, wind, tiger, step = 0) {
  const col = c.pants, W = 10.6 * k, sk = c.skin;
  for (const s of [-1, 1]) { const st = s * step * 5; // legs, a small stride
    limb(ctx, [{ x: s * 5.4, y: -56 }, { x: s * 6.2 + turn * 1.2 + st * 0.5, y: -30 }, { x: s * 5.9 + turn * 0.6 + st, y: -3 }], 11.6, 4.7, s > 0 ? tone(sk, -0.06) : sk);
    ctx.strokeStyle = tone(sk, -0.4); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.arc(s * 6.2 + turn * 1.2 + st * 0.5, -27, 2.2, 0.4, 2.6); ctx.stroke(); ctx.globalAlpha = 1; // knee
    ctx.fillStyle = tone(sk, -0.05); ctx.strokeStyle = tone(sk, -0.5); ctx.lineWidth = 0.26; const fx = s * 5.9 + turn * 2.6 + st + (turn ? 0 : s * 0.8);
    ctx.beginPath(); ctx.moveTo(fx - 2.6 - turn, -3.8); ctx.quadraticCurveTo(fx - 3.4 - turn, 0.7, fx, 0.8); ctx.lineTo(fx + 3.4 + turn * 1.6, 0.7); ctx.quadraticCurveTo(fx + 4.4 + turn * 1.6, -0.8, fx + 2, -3.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(fx + (turn ? 2.2 + i * 0.8 : -1.8 + i * 1.2), 0.7); ctx.lineTo(fx + (turn ? 2 + i * 0.8 : -1.8 + i * 1.2), -0.5); ctx.stroke(); } }
  const sw = Math.sin(t * 1.7) * 0.5 + wind * Math.sin(t * 5) * 1.1, hem = tiger ? -33 : -31, L = new Path2D();
  L.moveTo(-W, -66); L.bezierCurveTo(-14.6, -56, -14.8 + sw, -44, -13.8 + sw, hem);
  if (tiger) { L.lineTo(-10 + sw, hem + 3.4); L.lineTo(-7 + sw, hem + 0.6); L.lineTo(-3 + sw, hem + 4.6); L.lineTo(1 + sw, hem + 1); L.lineTo(5 + sw, hem + 5.4); L.lineTo(9 + sw, hem + 0.8); L.lineTo(13.8 + sw, hem + 2.4); }
  else L.bezierCurveTo(-8 + sw, hem + 2.6, 6 + sw, hem + 3, 13.8 + sw, hem);
  L.bezierCurveTo(14.8 + sw, -44, 14.6, -56, W, -66); L.closePath();
  const g = ctx.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, tone(col, 0.2)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.34)); ctx.fillStyle = g; ctx.fill(L);
  ctx.save(); ctx.clip(L);
  if (tiger) { ctx.lineCap = 'round'; ctx.fillStyle = 'rgba(255,240,214,0.55)'; ctx.beginPath(); ctx.ellipse(sw, -50, 4.4, 20, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2b1508'; for (let r = 0; r < 7; r++) for (const s of [-1, 1]) { const y = -62 + r * 5 + hash(r + s) * 1.6, x0 = s * 15.4 + sw, x1 = s * (3.4 + hash(r * 3 + s) * 3.6) + sw; ctx.beginPath(); ctx.moveTo(x0, y - 1.3); ctx.quadraticCurveTo((x0 + x1) / 2, y + 0.2, x1, y + 2.6); ctx.quadraticCurveTo((x0 + x1) / 2, y + 2.1, x0, y + 1.1); ctx.closePath(); ctx.fill(); }
  } else {
    for (let i = 0; i < 13; i++) { const q = i / 12 * 2 - 1; ctx.strokeStyle = i % 2 ? tone(col, -0.36) : tone(col, 0.4); ctx.globalAlpha = 0.6; ctx.lineWidth = i % 2 ? 0.5 : 0.7; ctx.beginPath(); ctx.moveTo(q * W * 0.9, -66); ctx.quadraticCurveTo(q * 14 + 1, -50, q * 13.4 + sw, hem + 3); ctx.stroke(); }
    ctx.globalAlpha = 0.45; ctx.strokeStyle = tone(col, -0.45); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-14, -60 + i * 7); ctx.quadraticCurveTo(-3, -50 + i * 7, 13, -61 + i * 7.5); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-15 + sw, hem - 1.8); ctx.bezierCurveTo(-8 + sw, hem + 0.9, 6 + sw, hem + 1.3, 15 + sw, hem - 1.8); ctx.stroke();
    ctx.fillStyle = 'rgba(96,62,34,0.35)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.ellipse(-13 + hash(i) * 26, hem - 1 - hash(i + 9) * 11, 0.5 + hash(i + 4) * 1.3, 0.4 + hash(i + 6) * 0.7, hash(i) * 3, 0, TAU); ctx.fill(); } } // splashes of river mud
  ctx.restore(); ctx.strokeStyle = tone(col, -0.6); ctx.lineWidth = 0.3; ctx.stroke(L);
}

// ---------- labourer: head cloth with a coiled pad, and the basket of wet earth ----------
export function headCloth(ctx, turn, col, t) { // head-local units
  const cx = turn * 1.4, S = new Path2D(); S.moveTo(-10.5 + cx * 0.2, -3.6); S.bezierCurveTo(-11.8, -10.5, -7, -15.4, cx * 0.4, -15.6); S.bezierCurveTo(7, -15.4, 11.8, -10.5, 10.5 + cx * 0.2, -3.6); S.bezierCurveTo(7.6, -7.4, 4, -8.7, cx, -8.8); S.bezierCurveTo(-4, -8.7, -7.6, -7.4, -10.5 + cx * 0.2, -3.6); S.closePath();
  const g = ctx.createLinearGradient(-11, -14, 11, -4); g.addColorStop(0, tone(col, 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.3)); 
  const fl = Math.sin(t * 2.2) * 0.8; ctx.fillStyle = tone(col, -0.12); ctx.strokeStyle = tone(col, -0.55); ctx.lineWidth = 0.28; // the loose end behind the ear
  ctx.beginPath(); ctx.moveTo(-9.6, -6); ctx.bezierCurveTo(-13, -4, -13.6 + fl, 2, -14.6 + fl, 8); ctx.lineTo(-10.6 + fl, 8.6); ctx.bezierCurveTo(-10.4 + fl * 0.5, 2, -9.6, -1, -8.6, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = g; ctx.fill(S); ctx.save(); ctx.clip(S); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 2 ? tone(col, -0.4) : tone(col, 0.42); ctx.globalAlpha = 0.7; ctx.lineWidth = i % 2 ? 0.45 : 0.6; ctx.beginPath(); ctx.moveTo(-12, -4.5 - i * 1.25); ctx.quadraticCurveTo(cx - 1, -10.2 - i * 0.9, 12, -3 - i * 1.5); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1; ctx.stroke(S);
  for (let i = 0; i < 2; i++) { ctx.fillStyle = tone(col, i ? 0.1 : -0.14); ctx.beginPath(); ctx.ellipse(cx * 0.5, -14.4 - i * 1.7, 8.4 - i * 0.9, 2.1, 0, 0, TAU); ctx.fill(); ctx.stroke(); } // the pad (summadu)
}
export function mudBasket(ctx, x, y, t, s = 1, full = 1) { // y = underside, on the pad
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const R = 19, B = 12.5, H = 14.5, M = new Path2D(); // earth heaped over the rim
  M.moveTo(-R + 1, -H); M.quadraticCurveTo(0, -H + 6, R - 1, -H); M.lineTo(-R + 1, -H); M.bezierCurveTo(-R + 4, -H - 5, -9, -H - 6.5, -5, -H - 9.5); M.quadraticCurveTo(0, -H - 12.5, 5, -H - 9); M.bezierCurveTo(9, -H - 7.4, R - 4, -H - 4.4, R - 1, -H); M.closePath();
  if (full > 0) { ctx.save(); ctx.translate(0, -H); ctx.scale(1, full); ctx.translate(0, H); const g = ctx.createLinearGradient(-R, -H - 10, R, -H); g.addColorStop(0, '#9a6a44'); g.addColorStop(0.5, '#6f4526'); g.addColorStop(1, '#432613'); ctx.fillStyle = g; ctx.fill(M); ctx.save(); ctx.clip(M);
    for (let i = 0; i < 26; i++) { const a = hash(i) * 34 - 17, b = -H - hash(i + 40) * 10, r = 0.8 + hash(i + 80) * 1.9; ctx.fillStyle = i % 3 ? 'rgba(45,22,8,0.35)' : 'rgba(214,160,112,0.35)'; ctx.beginPath(); ctx.ellipse(a, b, r, r * 0.62, 0.3, 0, TAU); ctx.fill(); } ctx.restore(); ctx.strokeStyle = '#2f190b'; ctx.lineWidth = 0.4; ctx.stroke(M); ctx.restore(); }
  const K = new Path2D(); K.moveTo(-R, -H); K.quadraticCurveTo(0, -H + 5.4, R, -H); K.bezierCurveTo(R - 0.6, -7, B + 1.6, -1, B - 1, 0); K.quadraticCurveTo(0, 2.6, -B + 1, 0); K.bezierCurveTo(-B - 1.6, -1, -R + 0.6, -7, -R, -H); K.closePath();
  { const g = ctx.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, '#e0b06c'); g.addColorStop(0.45, '#bd8443'); g.addColorStop(1, '#74481f'); ctx.fillStyle = g; ctx.fill(K); }
  ctx.save(); ctx.clip(K); ctx.lineWidth = 0.42; // weave
  for (let r = 0; r < 7; r++) for (let i = -11; i <= 11; i++) { const q = r / 6, y0 = -H + 1 + q * H, w = mix(R, B, q), xx = (i + (r % 2) * 0.5) / 11 * w, bow = 4.6 * (1 - (xx / w) ** 2) * (1 - q * 0.5); ctx.strokeStyle = (i + r) % 2 ? 'rgba(72,40,14,0.6)' : 'rgba(255,226,164,0.5)'; ctx.beginPath(); ctx.moveTo(xx, y0 + bow); ctx.quadraticCurveTo(xx + 0.9, y0 + bow + 1, xx + 1.7, y0 + bow + 0.1); ctx.stroke(); }
  ctx.restore(); ctx.strokeStyle = '#4b2a10'; ctx.lineWidth = 0.42; ctx.stroke(K);
  ctx.lineCap = 'round'; for (const [w, col] of [[2.7, '#4b2a10'], [2, '#cf9850'], [0.6, '#f0cf90']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-R, -H); ctx.quadraticCurveTo(0, -H + 5.4, R, -H); ctx.stroke(); }
  ctx.restore();
}

// ---------- Mahadev ----------
export function shivHead(ctx, turn, fx, t) { // over the jata, head-local: crescent, Ganga, tripundra, third eye
  const k = turn * 0.6; ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(252,250,244,0.92)'; ctx.lineWidth = 0.62; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx - 4.7, -6.9 + i * 1.15); ctx.quadraticCurveTo(fx, -7.6 + i * 1.15, fx + 4.7, -6.9 + i * 1.15); ctx.stroke(); }
  ctx.fillStyle = '#fbf3e2'; ctx.strokeStyle = '#7a3a24'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(fx, -8.3); ctx.quadraticCurveTo(fx + 1.15, -6, fx, -3.7); ctx.quadraticCurveTo(fx - 1.15, -6, fx, -8.3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b5461e'; ctx.beginPath(); ctx.ellipse(fx, -6, 0.4, 0.9, 0, 0, TAU); ctx.fill();
  ctx.translate(k + 5.4, -19.6); ctx.rotate(0.5); // crescent moon in the hair
  const gl = ctx.createRadialGradient(0, 0, 1, 0, 0, 9); gl.addColorStop(0, 'rgba(255,250,214,0.6)'); gl.addColorStop(1, 'rgba(255,250,214,0)'); ctx.fillStyle = gl; ctx.fillRect(-9, -9, 18, 18);
  ctx.fillStyle = '#fffbe6'; ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 0.24; ctx.beginPath(); ctx.arc(0, 0, 4.6, -0.15, Math.PI + 0.15); ctx.bezierCurveTo(-3.6, 3.2, 3.6, 3.2, 4.55, -0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.scale(0.1, 0.1); WaterStream(ctx, { x: k * 10 - 4, y: -258, x2: k * 10 - 128, y2: -120, via: [k * 10 - 100, -345], w: 19, flow: 1, taper: [0.5, 0.6], foam: false, seed: 4, t }); ctx.restore(); // Ganga
}
export function vasuki(ctx, turn, SY, t) { // the snake round the neck, its head lifted over his left shoulder
  const cx = turn * 1.4, sw = Math.sin(t * 1.3) * 0.6, body = (w, col, dash) => { ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(-8.4, SY - 0.6); ctx.bezierCurveTo(-7.4 + cx, SY + 9, 6 + cx, SY + 9.6, 8.8 + cx, SY + 0.4); ctx.bezierCurveTo(10.4 + cx, SY - 5, 13 + cx, SY - 5.4, 13.4 + cx + sw, SY - 10); ctx.stroke(); ctx.setLineDash([]); };
  ctx.save(); ctx.lineCap = 'round'; body(3.7, '#2c2413'); body(3, '#7d6a34'); body(1.9, '#a8934f', [0.9, 1.1]); body(0.5, 'rgba(255,244,196,0.6)');
  ctx.translate(13.4 + cx + sw, SY - 10.6); ctx.fillStyle = '#8f7a3c'; ctx.strokeStyle = '#2c2413'; ctx.lineWidth = 0.34; ctx.beginPath(); ctx.moveTo(-1.7, 1); ctx.bezierCurveTo(-5, -1.6, -3.6, -6.6, 0, -7.8); ctx.bezierCurveTo(3.6, -6.6, 5, -1.6, 1.7, 1); ctx.closePath(); ctx.fill(); ctx.stroke(); // hood
  ctx.strokeStyle = 'rgba(250,236,180,0.8)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(-1.2, -2.6, 0.9, 0.6, 5); ctx.moveTo(2.1, -2.6); ctx.arc(1.2, -2.6, 0.9, 0, 4.4); ctx.stroke();
  ctx.fillStyle = '#9c8644'; ctx.beginPath(); ctx.ellipse(0, -6.5, 1.7, 2, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a0f06'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.85, -6.9, 0.3, 0, TAU); ctx.fill(); } ctx.restore();
}
export function trishul(ctx, x, y0, t) { // staff on the ground at y0, with the damru
  const top = -131, line = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, top); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(2.5, '#5a3a10'); line(1.8, '#d9a53c'); line(0.5, '#fff0b8');
  const g = ctx.createLinearGradient(x - 9, 0, x + 9, 0); g.addColorStop(0, '#a86a14'); g.addColorStop(0.35, '#ffe9a0'); g.addColorStop(0.6, '#e8b23c'); g.addColorStop(1, '#8a5210'); ctx.fillStyle = g; ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 0.36;
  ctx.beginPath(); ctx.moveTo(x - 1, top + 3); ctx.lineTo(x - 1.1, top - 11); ctx.lineTo(x - 2.4, top - 12); ctx.lineTo(x, top - 23); ctx.lineTo(x + 2.4, top - 12); ctx.lineTo(x + 1.1, top - 11); ctx.lineTo(x + 1, top + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, top + 3); ctx.bezierCurveTo(x + s * 9, top + 2.6, x + s * 9.6, top - 6, x + s * 7.6, top - 11); ctx.lineTo(x + s * 9.2, top - 11); ctx.lineTo(x + s * 8.6, top - 19); ctx.lineTo(x + s * 4.4, top - 11.4); ctx.lineTo(x + s * 5.8, top - 11); ctx.bezierCurveTo(x + s * 7.2, top - 6, x + s * 6, top - 0.6, x, top + 0.2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#c0182a'; ctx.fillRect(x - 1.7, top + 8, 3.4, 2.2); const a = Math.sin(t * 1.6) * 0.12; ctx.translate(x + 0.6, top + 10); ctx.rotate(a); ctx.strokeStyle = '#c0182a'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3.6, 5); ctx.stroke();
  ctx.translate(4, 8.6); ctx.rotate(0.3); ctx.fillStyle = '#7a3a18'; ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 0.34; ctx.beginPath(); ctx.moveTo(-4, -4.4); ctx.lineTo(4, -4.4); ctx.lineTo(0.9, 0); ctx.lineTo(4, 4.4); ctx.lineTo(-4, 4.4); ctx.lineTo(-0.9, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f3e4c4'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0, s * 4.4, 4, 1, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ---------- Vanthi amma: age lines, ash on the forehead (she lives alone: no bindi, no sindoor), and her leaf of pittu ----------
export function ammaFace(ctx, c, turn, f) {
  const fx = turn * 3.5, ln = tone(c.skin, -0.42); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = ln; ctx.globalAlpha = 0.62; ctx.lineWidth = 0.28;
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(fx - 4, -4.2 - i * 1.1); ctx.quadraticCurveTo(fx, -4.9 - i * 1.1, fx + 3.8, -4.2 - i * 1.1); ctx.stroke(); }
  for (const s of turn ? [-1] : [-1, 1]) for (let i = 0; i < 3; i++) { const ex = fx + s * 7; ctx.beginPath(); ctx.moveTo(ex, 0.2 + i * 0.8); ctx.lineTo(ex + s * 1.5, -0.5 + i * 1.3); ctx.stroke(); }
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + s * 2.1, 2.9); ctx.quadraticCurveTo(fx + s * 4.6, 4.8, fx + s * 4.2, 8.2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx + s * 2.2, 2.4 - 0.2); ctx.quadraticCurveTo(fx + s * 4, 3.4, fx + s * 5.8, 2.2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(fx - 1.4, 10.6); ctx.quadraticCurveTo(fx, 11.2, fx + 1.6, 10.5); ctx.stroke();
  ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(250,247,240,0.95)'; ctx.lineWidth = 0.42; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx - 2.8, -7.4 + i * 0.85); ctx.quadraticCurveTo(fx, -7.8 + i * 0.85, fx + 2.8, -7.4 + i * 0.85); ctx.stroke(); }
  ctx.restore();
}
export function pittuLeaf(ctx, x, y, t, s = 1, left = 1) { // steamed rice cake crumbs with jaggery on a banana leaf; left 1 .. 0 = eaten
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.fillStyle = '#4f9a3c'; ctx.strokeStyle = '#1f4a1a'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(-11, -1.4); ctx.quadraticCurveTo(-5, -4, 0, -3.4); ctx.quadraticCurveTo(7, -4.4, 11.6, -1.8); ctx.quadraticCurveTo(6, 2.6, 0, 2.4); ctx.quadraticCurveTo(-7, 2.4, -11, -1.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#a7d480'; ctx.beginPath(); ctx.moveTo(-10, -1); ctx.quadraticCurveTo(0, 0.8, 10.8, -1.4); ctx.stroke();
  if (left > 0) { ctx.scale(mix(0.5, 1, left), mix(0.3, 1, left)); const g = ctx.createLinearGradient(-6, -9, 6, 0); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.6, '#f1dfbf'); g.addColorStop(1, '#c9a878'); ctx.fillStyle = g; ctx.strokeStyle = '#8a6236'; ctx.beginPath(); ctx.moveTo(-6.6, -0.6); ctx.bezierCurveTo(-6.4, -5, -3, -8.6, 0.2, -8.8); ctx.bezierCurveTo(3.6, -8.6, 6.6, -5, 6.6, -0.6); ctx.quadraticCurveTo(0, 1.6, -6.6, -0.6); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 18; i++) { ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.85)' : '#8a4a1c'; const a = hash(i) * TAU, r = Math.sqrt(hash(i + 7)) * 5; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, -3.8 + Math.sin(a) * r * 0.65, 0.6, 0.42, a, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

// ---------- the king's cane, and the king on his horse ----------
export const CANE = (sw) => ({ x: mix(22, 34, sw), y: mix(-112, -80, sw) - Math.sin(sw * Math.PI) * 6, a: mix(-2.0, 0.55, sw) }); // hand and cane angle; sw 0 raised behind the shoulder .. 1 struck
export function cane(ctx, h, a, L = 44) {
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a); ctx.lineCap = 'round'; const b = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(L * 0.5, -1.6, L, 0.6); ctx.stroke(); };
  b(2.1, '#4a2a0c'); b(1.5, '#d7a24a'); b(0.4, '#ffeab0'); ctx.strokeStyle = '#7a4a18'; ctx.lineWidth = 0.5; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * L / 6, -1.7); ctx.lineTo(i * L / 6, 0.6); ctx.stroke(); }
  ctx.fillStyle = '#f0c046'; ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(-6.6, 0, 1.7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
}
// draw(ctx, {x, y, height}) paints the king standing; he is cut at the hip and sat in the saddle. (x, y) = the ground under the horse, facing right.
export function mounted(ctx, c, t, { x = 0, y = 0, height = 720, facing = 1, wind = 0.2, rear = 0, gait = 0 }, draw) {
  const u = height / 100; ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1); 
  ctx.fillStyle = 'rgba(20,10,20,0.3)'; ctx.beginPath(); ctx.ellipse(0, 2, 62 * u, 6 * u, 0, 0, TAU); ctx.fill();
  ctx.translate(-38 * u, 0); ctx.rotate(-rear * 0.35); ctx.translate(38 * u, 0);
  royalHorse(ctx, u * 0.4, t, wind, gait);
  const lift = 46 * u, seat = -4 * u, hip = -102 * u;
  ctx.save(); ctx.beginPath(); ctx.rect(-140 * u, -330 * u, 330 * u, 330 * u + hip + 1.5 * u); ctx.clip(); draw(ctx, { x: seat, y: -lift, height, shadow: false }); ctx.restore();
  ctx.translate(seat, 0); ctx.scale(u, u); // the near leg over the saddle cloth, foot in the stirrup
  const G = '#f0c046'; ctx.strokeStyle = '#7a4a18'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1, -96); ctx.lineTo(13, -56); ctx.stroke();
  limb(ctx, [{ x: 13, y: -82 }, { x: 11, y: -72 }, { x: 9.5, y: -57 }], 7, 4.6, c.skin);
  ctx.fillStyle = tone(c.skin, -0.1); ctx.strokeStyle = tone(c.skin, -0.5); ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(7, -58); ctx.quadraticCurveTo(6.4, -53, 10, -53); ctx.lineTo(17, -53.4); ctx.quadraticCurveTo(18, -55.6, 12, -58); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = G; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(9.4, -60, 2.7, 0.9, 0, 0, Math.PI); ctx.stroke(); ctx.beginPath(); ctx.arc(12.6, -54.5, 3.7, 0.1, Math.PI - 0.1); ctx.stroke();
  const T = new Path2D(); T.moveTo(-10, -109); T.bezierCurveTo(-13, -101, -9, -93, 1, -90); T.bezierCurveTo(6, -86, 7, -78, 7.6, -71.6); T.lineTo(18.6, -73); T.bezierCurveTo(21, -84, 19, -95, 12, -100); T.quadraticCurveTo(10, -104, 9.6, -109); T.closePath();
  const g = ctx.createLinearGradient(-12, -105, 18, -80); g.addColorStop(0, tone(c.pants, 0.2)); g.addColorStop(0.5, c.pants); g.addColorStop(1, tone(c.pants, -0.32)); ctx.fillStyle = g; ctx.fill(T); ctx.save(); ctx.clip(T);
  for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 2 ? tone(c.pants, -0.4) : tone(c.pants, 0.4); ctx.globalAlpha = 0.65; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-9 + i * 2, -110); ctx.bezierCurveTo(-8 + i * 2.6, -98, 4 + i * 1.7, -92, 7 + i * 1.3, -70); ctx.stroke(); } ctx.globalAlpha = 1; ctx.strokeStyle = c.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(6, -73); ctx.lineTo(20, -74.6); ctx.stroke(); ctx.strokeStyle = G; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(6, -75); ctx.lineTo(20, -76.6); ctx.stroke(); ctx.restore(); ctx.strokeStyle = tone(c.pants, -0.6); ctx.lineWidth = 0.32; ctx.stroke(T);
  ctx.strokeStyle = tone(c.accent, 0.1); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-10.6, -107.6); ctx.quadraticCurveTo(0, -104.6, 10.6, -107.6); ctx.stroke(); ctx.strokeStyle = G; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = '#8a1a24'; ctx.lineWidth = 0.9; for (const o of [0, 1.6]) { ctx.beginPath(); ctx.moveTo(6.4, -111 + o); ctx.quadraticCurveTo(38, -108 + o, 92.6, -126.5); ctx.stroke(); } // reins to the bit
  ctx.restore();
}
// white royal horse, side view, facing right, feet at y = 0 (units of the Kurukshetra horses: withers about -262); gait = walk phase, 0 = stands
function royalHorse(ctx, s, t, wind, gait) {
  ctx.save(); ctx.scale(s, s); ctx.lineJoin = 'round'; const nod = Math.sin(t * 1.4 + 0.4) * 0.03, hi = '#fffaf0', mid = '#eadfca', dk = '#c4ae90', ln = '#6a4c34', H = nod * 80;
  const leg = (x, front, far, ph) => { const sw = gait ? Math.sin(gait + ph) * 24 : 0, up = gait ? Math.max(0, Math.cos(gait + ph)) * 16 : 0, kx = x + (front ? 6 : -9) + sw * 0.55, ky = -88 - up * 0.4, fx = x + (front ? 2 : -4) + sw, fy = -up; // hip, knee/hock, hoof
    const P = new Path2D(); P.moveTo(x - 29, -196); P.bezierCurveTo(x - 31, -150, kx - 17, -122, kx - 10, ky); P.lineTo(fx - 8.5, fy - 28); P.lineTo(fx - 11, fy - 13); P.lineTo(fx + 12, fy - 13); P.lineTo(fx + 7, fy - 30); P.lineTo(kx + 9.5, ky - 2); if (front) P.bezierCurveTo(kx + 15, -118, x + 24, -144, x + 19, -172); else P.bezierCurveTo(kx + 17, -118, x + 31, -150, x + 31, -196);
    const g = ctx.createLinearGradient(x - 26, 0, x + 28, 0); g.addColorStop(0, far ? '#bda688' : '#f6eddc'); g.addColorStop(1, far ? '#9c8468' : '#cdb99a'); const v = ctx.createLinearGradient(0, -172, 0, -104); v.addColorStop(0, far ? '#b59d7e' : '#dbccb2'); v.addColorStop(1, 'rgba(219,204,178,0)');
    ctx.fillStyle = g; ctx.fill(P); if (!far) { ctx.fillStyle = v; ctx.fill(P); }
    ctx.strokeStyle = ln; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - 28, front ? -150 : -171); ctx.bezierCurveTo(x - 25, -138, kx - 16, -118, kx - 10, ky); ctx.lineTo(fx - 8.5, fy - 28); ctx.lineTo(fx - 11, fy - 13); ctx.moveTo(fx + 12, fy - 13); ctx.lineTo(fx + 7, fy - 30); ctx.lineTo(kx + 9.5, ky - 2); if (front) ctx.bezierCurveTo(kx + 15, -118, x + 24, -144, x + 19, -172); else ctx.bezierCurveTo(kx + 16, -118, x + 27, -138, x + 29, -150); ctx.stroke();
    ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(kx - 5, ky - 10); ctx.quadraticCurveTo(kx + 2, ky - 2, kx + 6, ky - 12); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#4a3322'; ctx.beginPath(); ctx.moveTo(fx - 11, fy - 14); ctx.lineTo(fx + 12, fy - 14); ctx.lineTo(fx + 17, fy); ctx.lineTo(fx - 14, fy); ctx.closePath(); ctx.fill(); ctx.stroke(); if (!far) { ctx.strokeStyle = '#e2a62e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx - 8, fy - 32); ctx.lineTo(fx + 7, fy - 33); ctx.stroke(); } };
  leg(-84, 0, 1, 2.4); leg(80, 1, 1, 0.4);
  const tl = Math.sin(t * 2 + 0.4) * 8 + wind * (20 + Math.sin(t * 5) * 16); // tail in strands
  for (let i = 0; i < 9; i++) { const q = i / 8; ctx.fillStyle = i % 2 ? '#d9c8a8' : '#b9a283'; ctx.strokeStyle = 'rgba(106,76,52,0.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-122 - q * 4, -238 + q * 30); ctx.bezierCurveTo(-176 + q * 26, -240 + q * 24, -186 - tl + q * 34, -150, -176 - tl + q * 44, -58 - q * 34 + Math.sin(i * 2) * 10); ctx.bezierCurveTo(-164 - tl + q * 36, -130, -152 + q * 24, -190, -116 - q * 4, -226 + q * 32); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  leg(-104, 0, 0, 0); leg(100, 1, 0, 3.4);
  const B = new Path2D(); B.moveTo(-130, -214); B.bezierCurveTo(-134, -262, -84, -268, -40, -254); B.bezierCurveTo(0, -244, 40, -256, 62, -270); B.bezierCurveTo(92, -306, 112, -350, 142, -380 + H); B.lineTo(184, -352 + H); B.bezierCurveTo(172, -300, 160, -260, 132, -216); B.bezierCurveTo(130, -190, 126, -172, 112, -160); B.bezierCurveTo(96, -148, 78, -148, 62, -147); B.bezierCurveTo(0, -130, -44, -134, -74, -150); B.bezierCurveTo(-88, -146, -108, -148, -122, -162); B.bezierCurveTo(-130, -180, -131, -196, -130, -214); B.closePath();
  const g = ctx.createLinearGradient(0, -310, 0, -128); g.addColorStop(0, hi); g.addColorStop(0.55, mid); g.addColorStop(1, dk); 
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -600, 700, 432); ctx.rect(-72, -170, 132, 60); ctx.clip(); ctx.strokeStyle = ln; ctx.lineWidth = 5.6; ctx.save(); ctx.beginPath(); ctx.rect(-300, -600, 700, 408); ctx.rect(-300, -200, 380, 100); ctx.clip(); ctx.stroke(B); ctx.restore(); ctx.restore(); ctx.strokeStyle = ln; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(131, -206); ctx.bezierCurveTo(130.4, -194, 128, -186, 125, -179); ctx.stroke(); ctx.lineCap = 'butt'; // outline, open where the legs grow out
  ctx.save(); ctx.clip(B); const soft = ctx.createLinearGradient(0, -170, 0, -146); ctx.fillStyle = g; ctx.fillRect(-300, -600, 700, 430); ctx.globalAlpha = 1; soft.addColorStop(0, '#d8c8ac'); soft.addColorStop(1, 'rgba(216,200,172,0)'); ctx.fillStyle = g; ctx.fillRect(-72, -171, 134, 60);
  for (const [bx, by, br, al] of [[-92, -222, 56, 0.7], [92, -214, 50, 0.6], [-10, -232, 60, 0.4], [128, -300, 40, 0.4]]) { const q = ctx.createRadialGradient(bx, by, 4, bx, by, br); q.addColorStop(0, `rgba(255,255,255,${al})`); q.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = q; ctx.fillRect(bx - br, by - br, br * 2, br * 2); }
  ctx.strokeStyle = 'rgba(106,76,52,0.3)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-72, -244); ctx.quadraticCurveTo(-52, -200, -74, -156); ctx.moveTo(66, -240); ctx.quadraticCurveTo(48, -196, 68, -152); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(158, -366 + H); ctx.rotate(nod * 2 + 0.05); ctx.fillStyle = mid; ctx.strokeStyle = ln; ctx.lineWidth = 3; // head
  for (const o of [10, 0]) { ctx.beginPath(); ctx.moveTo(-14 + o, -20); ctx.lineTo(-10 + o, -50); ctx.quadraticCurveTo(3 + o, -42, 6 + o, -26); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const hg = ctx.createLinearGradient(0, -30, 20, 60); hg.addColorStop(0, hi); hg.addColorStop(1, '#dccdb2'); ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(-18, -12); ctx.quadraticCurveTo(4, -40, 30, -18); ctx.quadraticCurveTo(62, 14, 82, 42); ctx.quadraticCurveTo(90, 60, 74, 66); ctx.quadraticCurveTo(58, 70, 48, 54); ctx.quadraticCurveTo(30, 42, 12, 42); ctx.quadraticCurveTo(-18, 36, -18, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(106,76,52,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, 18, 20, -0.4, 1.6); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2a1810'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(17, 1); ctx.quadraticCurveTo(26, -8, 35, 3); ctx.quadraticCurveTo(26, 8, 17, 1); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1a1010'; ctx.beginPath(); ctx.arc(27, 0, 4.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(28.4, -1.6, 1.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7a5a4c'; ctx.beginPath(); ctx.ellipse(76, 52, 3.8, 2.6, 0.8, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60, 62); ctx.quadraticCurveTo(68, 58, 78, 62); ctx.stroke();
  for (const [col, w] of [['#5f1018', 6.6], ['#b01c28', 5], ['#f0c258', 1.2]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(38, -12); ctx.moveTo(44, 52); ctx.lineTo(62, 16); ctx.moveTo(4, 40); ctx.quadraticCurveTo(22, 24, 34, -10); ctx.moveTo(4, 40); ctx.lineTo(53, 36); ctx.stroke(); }
  ctx.fillStyle = '#f0c046'; ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 1.6; for (const [a, b, r] of [[8, -20, 7], [53, 36, 5], [36, -11, 4]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  const pl = Math.sin(t * 2.6) * 5 - wind * 14; for (const [a, col] of [[-0.35, '#d9641c'], [0.1, '#f08a20'], [0.45, '#ffb43a']]) { ctx.save(); ctx.translate(2, -40); ctx.rotate(a); ctx.fillStyle = col; ctx.strokeStyle = 'rgba(110,40,10,0.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14 + pl, -28, 2 + pl, -52); ctx.quadraticCurveTo(12 + pl * 0.6, -28, 4, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  for (let i = 0; i < 17; i++) { const q = i / 16, x0 = 146 - q * 86, y0 = -388 + q * 116 + H * (1 - q), w2 = Math.sin(t * (2 + wind * 4) + i * 0.6) * (5 + wind * 10) + wind * 20, l = 52 + hash(i) * 16; ctx.fillStyle = ['#fff6e4', '#e2d3b6', '#cdb996'][i % 3]; ctx.strokeStyle = 'rgba(106,76,52,0.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0 + 7, y0 - 4); ctx.bezierCurveTo(x0 - 16 - w2 * 0.4, y0 - 4, x0 - 30 - w2 * 0.8, y0 + 20, x0 - 26 - w2, y0 + l); ctx.bezierCurveTo(x0 - 14 - w2 * 0.6, y0 + 34, x0 - 2, y0 + 26, x0 + 11, y0 + 12); ctx.closePath(); ctx.fill(); ctx.stroke(); } // mane
  ctx.fillStyle = '#a81d2c'; ctx.strokeStyle = '#f0c258'; ctx.lineWidth = 6; const C = new Path2D('M-62 -258 Q-10 -246 36 -253 L46 -184 Q-10 -168 -68 -184 Z'); ctx.fill(C); ctx.save(); ctx.clip(C); ctx.fillStyle = 'rgba(240,194,88,0.55)'; for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(-60 + i * 15 + (r % 2) * 7, -240 + r * 18, 2.6, 4, 0, 0, TAU); ctx.fill(); } ctx.restore(); ctx.stroke(C);
  ctx.fillStyle = '#f0c258'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-58 + i * 17, -172 + Math.sin(i / 6 * Math.PI) * 4, 4.4, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(38, -226); ctx.quadraticCurveTo(92, -190, 140, -226); ctx.stroke(); ctx.strokeStyle = '#f0c258'; ctx.lineWidth = 4.6; ctx.stroke(); for (let i = 0; i < 5; i++) { const q = (i + 0.7) / 5.4; ctx.beginPath(); ctx.arc(mix(42, 136, q), -224 + Math.sin(q * Math.PI) * 18 + 8, 4.6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 1.4; ctx.stroke(); }
  ctx.restore();
}
export { clamp, lock };
