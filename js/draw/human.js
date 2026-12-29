// Semi-realistic illustrated people (character.style === 'real'): natural proportions, shaded skin, drawn eyes/nose/lips,
// hair made of strands, cloth with folds. Same call as drawCharacter; the cartoon style of other series is not touched.
// Units: 1 = 1/100 of the drawing height; feet at y = 0, up is negative, +x is where the person faces.
import { ammaFace, pittuLeaf } from './madurai.js';
import { deviHead, deviJewels, durva, sprig, thali, varmala } from './tulsi.js';
import { WaterDrop } from '../fx/water.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => (h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number));
function tone(hex, k) { // k < 0 darker (and a little warmer), k > 0 lighter
  const [r, g, b] = rgb(hex);
  return k < 0 ? `rgb(${Math.round(r * (1 + k * 0.85))},${Math.round(g * (1 + k))},${Math.round(b * (1 + k))})`
    : `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`;
}
const has = (c, a) => String(c.accessory || '').split('+').includes(a);

const BUILD = {
  slim: { sh: 13.2, bust: 11.2, waist: 8.8, hip: 12, neck: 3.1 },
  round: { sh: 14.6, bust: 14, waist: 13.2, hip: 16, neck: 3.7 },
};
const HEAD_Y = -106, SHOULDER_Y = -87.5, WAIST_Y = -65, HIP_Y = -54;

const FACE = { // brow lift, inner brow, eye opening, mouth curve, mouth width, gaze down
  neutral: { lift: 0, inner: 0, eye: 0.95, curve: 0.1, w: 1 },
  happy: { lift: 0.35, inner: 0, eye: 0.8, curve: 1, w: 1.2, cheek: 1 },
  scared: { lift: 0.9, inner: 1, eye: 1.18, curve: -0.6, w: 0.95 },
  sad: { lift: 0.1, inner: 1, eye: 0.76, curve: -1.05, w: 0.92, down: 0.5, wet: 1 },
  weary: { lift: 0, inner: 0.8, eye: 0.52, curve: -0.5, w: 0.92, down: 0.7, wet: 1 },
  serene: { lift: 0.3, inner: 0.1, eye: 0.62, curve: 0.75, w: 1.1, cheek: 0.6 },
  stern: { lift: -0.35, inner: -0.95, eye: 1.04, curve: -0.6, w: 0.9 }, // a rishi's anger, kept dignified (dk-08)
  pain: { lift: -1.3, inner: -0.75, eye: 0, curve: -0.7, w: 1.25, grit: 1 }, // a sudden blow: eyes squeezed shut, teeth clenched (dk-10)
  tender: { lift: 0.55, inner: 0.55, eye: 0.8, curve: 0.8, w: 1.08 }, // a warm, loving smile: soft raised brows (Shri Ram, dk-08)
  resolute: { lift: -0.25, inner: -0.7, eye: 1.02, curve: -0.25, w: 0.88 }, // fierce but calm: brows drawn down, lips closed (Krishna in dk-07)
  thinking: { lift: 0.4, inner: 0.35, eye: 0.92, curve: -0.05, w: 0.9, side: 0.5, down: -0.5 },
};

// a lock of hair: the area between two cubic curves (8 numbers each), filled, then combed with strands that follow both edges
function lock(ctx, A, B, col, n, seed = 1, grey = 0) {
  ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.bezierCurveTo(A[2], A[3], A[4], A[5], A[6], A[7]);
  ctx.quadraticCurveTo((A[6] + B[6]) / 2, Math.max(A[7], B[7]) + 0.5, B[6], B[7]);
  ctx.bezierCurveTo(B[4], B[5], B[2], B[3], B[0], B[1]); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  for (let i = 0; i < n; i++) {
    const k = (i + 0.2 + hash(seed + i) * 0.6) / n, p = A.map((v, j) => mix(v, B[j], k));
    const lit = Math.exp(-(((k - 0.55) / 0.2) ** 2));
    const g = grey && hash(seed + i * 3.1) < grey;
    ctx.strokeStyle = g ? 'rgba(205,200,195,0.55)' : hash(seed + i * 1.7) < 0.5 ? `rgba(0,0,0,${0.2 + hash(i) * 0.15})` : `rgba(190,140,105,${0.12 + lit * 0.3})`;
    ctx.lineWidth = 0.12 + hash(seed + i * 2.3) * 0.2;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); ctx.stroke();
  }
}

function limb(ctx, pts, w0, w1, col, light = -1, dark = -0.3) { // tapered, softly rounded limb along 3 points
  const [a, b, d] = pts, N = 14, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, q = 1 - k;
    // pass close to the elbow: a quadratic whose control point is pushed past it
    const cx = b.x * 1.7 - (a.x + d.x) * 0.35, cy = b.y * 1.7 - (a.y + d.y) * 0.35;
    const x = q * q * a.x + 2 * q * k * cx + k * k * d.x, y = q * q * a.y + 2 * q * k * cy + k * k * d.y;
    const dx = 2 * q * (cx - a.x) + 2 * k * (d.x - cx), dy = 2 * q * (cy - a.y) + 2 * k * (d.y - cy), l = Math.hypot(dx, dy) || 1;
    const w = mix(w0, w1, k) / 2; L.push([x - (dy / l) * w, y + (dx / l) * w]); R.push([x + (dy / l) * w, y - (dx / l) * w]);
  }
  ctx.beginPath(); L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); R.reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
  const xs = L.concat(R).map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const g = ctx.createLinearGradient(light < 0 ? x0 : x1, 0, light < 0 ? x1 : x0, 0);
  g.addColorStop(0, tone(col, 0.1)); g.addColorStop(0.45, col); g.addColorStop(1, tone(col, dark));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = tone(col, -0.5); ctx.lineWidth = 0.28;
  for (const E of [L, R]) { ctx.beginPath(); E.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); } // sides only: open at the joints
}

function hand(ctx, x, y, ang, side, skin, mode) { // wrist at (x, y), fingers toward ang
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); ctx.scale(side, 1);
  ctx.fillStyle = skin; ctx.strokeStyle = tone(skin, -0.45); ctx.lineWidth = 0.24; ctx.lineCap = 'round';
  const finger = (fx, fy, len, w, a) => { ctx.save(); ctx.translate(fx, fy); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-w / 2, -0.6, w, len, w / 2); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const curl = mode === 'hold' ? 0.62 : mode === 'flat' ? 1 : 0.85;
  finger(-1.5, 1.2, 3.1, 1.15, 0.75);                                     // thumb
  for (let i = 0; i < 4; i++) finger(-1.35 + i * 0.92, 3.2, [3.3, 3.8, 3.5, 2.7][i] * curl, 1.0, (mode === 'flat' ? 0.02 : -0.05) * (i - 1.5));
  ctx.beginPath(); ctx.moveTo(-1.35, -0.5); ctx.quadraticCurveTo(-2.1, 2, -1.85, 3.9); ctx.lineTo(1.9, 3.9); ctx.quadraticCurveTo(2, 1.6, 1.35, -0.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-1.35, -0.5); ctx.quadraticCurveTo(-2.1, 2, -1.85, 3.9); ctx.moveTo(1.9, 3.9); ctx.quadraticCurveTo(2, 1.6, 1.35, -0.5); ctx.stroke();
  ctx.restore();
}

// one hand of a namaste: palms pressed together, fingers straight up. Front view: two slim edges that meet on the middle line;
// three-quarter view: the back of the near hand (s < 0) with the far hand just behind it. (x, y) = wrist, k 0..1 = arms down -> joined.
function namaste(ctx, x, y, s, k, skin, turn) {
  const a = s > 0 ? mix(Math.PI, 0, k) : mix(-Math.PI, 0, k);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const line = tone(skin, -0.5), g = ctx.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, tone(skin, 0.14)); g.addColorStop(1, tone(skin, -0.16));
  ctx.strokeStyle = line; ctx.lineWidth = 0.28; ctx.fillStyle = g;
  if (!turn) { // edge of the hand: heel, little finger, the other fingertips stepping up behind it
    ctx.scale(s, 1); // +x = outside, x = -1.45 is the middle line where the palms touch
    ctx.beginPath(); ctx.moveTo(-1.45, 0.6); ctx.lineTo(-1.45, -12.3); ctx.quadraticCurveTo(-0.5, -12.6, -0.3, -11.2); ctx.lineTo(0.35, -8.6); ctx.quadraticCurveTo(1.5, -6.4, 1.75, -3.6); ctx.quadraticCurveTo(1.8, -1.2, 1.3, 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(-0.55, -11.4); ctx.quadraticCurveTo(-0.5, -8, -0.1, -5.6); ctx.moveTo(0.35, -8.6); ctx.quadraticCurveTo(0.45, -6.8, 0.75, -5); ctx.stroke();
    ctx.fillStyle = tone(skin, -0.12); ctx.beginPath(); ctx.moveTo(1.55, -5.6); ctx.quadraticCurveTo(2.6, -6.6, 2.2, -8); ctx.quadraticCurveTo(1.3, -8.6, 0.8, -6.9); ctx.closePath(); ctx.fill(); ctx.stroke(); // thumb behind
  } else {
    if (s > 0) ctx.translate(-0.5, -0.35); else ctx.translate(0.2, 0);
    ctx.rotate(0.1);
    for (let i = 0; i < 4; i++) { const w = 1.12, fx = -1.75 + i * 1.02, top = [-11.2, -12.6, -12.2, -10.4][3 - i]; ctx.beginPath(); ctx.roundRect(fx - w / 2 + 0.2, top, w, 8.6, w / 2); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-1.5, 0.6); ctx.quadraticCurveTo(-2.5, -2.4, -2.15, -5.6); ctx.lineTo(2.05, -5.6); ctx.quadraticCurveTo(2.2, -2.2, 1.4, 0.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1.5, 0.6); ctx.quadraticCurveTo(-2.5, -2.4, -2.15, -5.6); ctx.moveTo(2.05, -5.6); ctx.quadraticCurveTo(2.2, -2.2, 1.4, 0.6); ctx.stroke();
    if (s < 0) { ctx.beginPath(); ctx.moveTo(-1.9, -2.2); ctx.quadraticCurveTo(-3.5, -4.4, -3.3, -7.3); ctx.quadraticCurveTo(-2.7, -8.3, -2.2, -7.2); ctx.quadraticCurveTo(-2.2, -5.6, -1.2, -4.2); ctx.closePath(); ctx.fill(); ctx.stroke(); // thumb, toward the chest
      ctx.lineWidth = 0.18; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-1.1 + i * 1.02, -5.5, 0.32, 0.3, 2.8); ctx.stroke(); } }
  }
  ctx.restore();
}

function elbow(sx, sy, tx, ty, l1, l2, side, up) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const m = (l1 + l2) * 0.985;
  if (d > m) { tx = sx + (dx / d) * m; ty = sy + (dy / d) * m; dx = tx - sx; dy = ty - sy; d = m; }
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx);
  const p = [a, -a].map((k) => ({ x: sx + Math.cos(b + k) * l1, y: sy + Math.sin(b + k) * l1 }));
  const pick = up ? (p[0].x * side > p[1].x * side ? p[0] : p[1]) : (p[0].y + p[0].x * side * 0.6 > p[1].y + p[1].x * side * 0.6 ? p[0] : p[1]);
  return { e: pick, h: { x: tx, y: ty } };
}

function eye(ctx, x, y, w, dir, open, f, po, skin) { // dir: +1 = outer corner toward +x
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * w, 1);
  const up = 1.55 * open, lo = 0.62 * Math.min(1, open + 0.25);
  const shape = () => { ctx.beginPath(); ctx.moveTo(-2.15, 0.35); ctx.bezierCurveTo(-1.3, -up * 0.95, 0.7, -up * 1.35, 2.25, -0.25); ctx.bezierCurveTo(1.3, lo * 1.2, -0.9, lo * 1.35, -2.15, 0.35); ctx.closePath(); };
  // soft socket shade
  const sg = ctx.createRadialGradient(0, -0.6, 0.4, 0, -0.6, 3.6); sg.addColorStop(0, 'rgba(90,45,30,0.26)'); sg.addColorStop(1, 'rgba(90,45,30,0)'); ctx.fillStyle = sg; ctx.fillRect(-4, -4.4, 8, 7.6);
  if (open > 0.12) {
    shape(); ctx.fillStyle = '#f6f0ea'; ctx.fill(); ctx.save(); ctx.clip();
    const ix = clamp(po.lookX * 0.28 * dir + (f.side || 0) * dir, -0.75, 0.75), iy = clamp((f.down || 0) * 0.45 + po.lookY * 0.18, -0.5, 0.5) - 0.1;
    const ig = ctx.createRadialGradient(ix, iy, 0.2, ix, iy, 1.3); ig.addColorStop(0, '#2a1408'); ig.addColorStop(0.55, '#5b3117'); ig.addColorStop(1, '#23110a');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, 1.24, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0c0605'; ctx.beginPath(); ctx.arc(ix, iy, 0.56, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(ix - 0.4 * dir, iy - 0.42, 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(60,25,20,0.28)'; ctx.fillRect(-3, -3, 6, 3 - up * 0.42);
    if (f.wet) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.26; ctx.beginPath(); ctx.moveTo(-1.4, lo * 0.62); ctx.quadraticCurveTo(0, lo * 0.98, 1.4, lo * 0.3); ctx.stroke(); }
    ctx.restore();
  }
  ctx.strokeStyle = '#1c0f0b'; ctx.lineCap = 'round'; ctx.lineWidth = 0.5;
  ctx.beginPath();
  if (open > 0.12) { ctx.moveTo(-2.15, 0.35); ctx.bezierCurveTo(-1.3, -up * 0.95, 0.7, -up * 1.35, 2.25, -0.25); ctx.lineTo(2.45, -0.42); }
  else { ctx.moveTo(-2.1, 0.1); ctx.quadraticCurveTo(0.1, f.curve > 0.5 ? -0.6 : 1.1, 2.4, 0); ctx.lineTo(2.5, 0); }
  ctx.stroke();
  if (f.grit) { ctx.lineWidth = 0.3; ctx.strokeStyle = tone(skin, -0.45); for (const [y, a] of [[-0.7, -1], [0.2, -0.05], [1, 0.95]]) { ctx.beginPath(); ctx.moveTo(2.5, y * 0.4); ctx.lineTo(3.8, a); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-1.9, 1.3); ctx.quadraticCurveTo(0.2, 2.3, 2.2, 1.2); ctx.stroke(); ctx.restore(); return; }
  ctx.lineWidth = 0.2; ctx.strokeStyle = tone(skin, -0.5); ctx.beginPath(); ctx.moveTo(-1.6, -up - 0.25); ctx.quadraticCurveTo(0.4, -up - 1.05, 2.2, -up * 0.5 - 0.75); ctx.stroke(); // lid crease
  if (open > 0.12) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(-1.5, lo * 0.7); ctx.quadraticCurveTo(0, lo * 1.15, 2, 0.05); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.restore();
}

function drawFace(ctx, c, po, f, turn, mature) {
  const male = c.style === 'epic' ? 1 : 0, s = c.skin, fx = turn * 3.5;                        // features slide toward the facing side
  const skull = () => { // forehead, temples, cheekbones, jaw, chin
    ctx.beginPath(); ctx.moveTo(-8.7, -2);
    ctx.bezierCurveTo(-9.2, -14.6, 9.2, -14.6, 8.7, -2);
    ctx.bezierCurveTo(8.9 + turn * 0.2, 2, 8 + turn * 0.6 + male * 0.7, 5.2 + mature * 0.5 + male, 5.2 + turn * 1.6 + mature * 0.7 + male * 0.7, 9 + male * 0.6);
    ctx.bezierCurveTo(3.4 + turn * 2.2 + male * 0.5, 11.6 + male * 0.8, -1.8 + turn * 3.2 - mature * 0.5 - male * 0.9, 12 + male * 0.7, -3.6 + turn * 2 - male * 1.4, 10.2 + male * 0.1);
    ctx.bezierCurveTo(-7.4 + turn * 0.8 - mature * 0.5 - male * 0.8, 7.6, -8.6, 3, -8.7, -2); ctx.closePath();
  };
  // ear on the near side
  ctx.fillStyle = tone(s, -0.08); ctx.strokeStyle = tone(s, -0.45); ctx.lineWidth = 0.26;
  for (const sd of turn > 0.2 ? [-1] : [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 8.6 + turn * 1.4, 1.4, 1.5, 2.7, sd * 0.12, 0, TAU); ctx.fill(); ctx.stroke(); }
  skull();
  const g = ctx.createLinearGradient(-9, -6, 9, 8); g.addColorStop(0, tone(s, 0.17)); g.addColorStop(0.45, s); g.addColorStop(1, tone(s, -0.24)); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  const blob = (x, y, rx, ry, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore(); };
  blob(0, -9.5, 11, 5, 'rgba(70,30,20,0.3)');               // shade under the hairline
  blob(-5 + fx * 0.8, 4.6, 3.6, 2.6, 'rgba(214,88,72,0.26)'); blob(5.2 + fx * 0.7, 4.6, 3, 2.4, 'rgba(200,76,64,0.24)');
  blob(-4.4 + fx * 0.8, 2.9, 2.8, 1.2, 'rgba(255,240,220,0.22)'); blob(fx * 0.9 - 1, -5.5, 4, 2.6, 'rgba(255,240,220,0.2)');
  blob(1 + turn * 2, 12, 8, 3, 'rgba(80,35,25,0.28)');      // under the jaw
  ctx.restore();
  skull(); ctx.strokeStyle = tone(s, -0.5); ctx.lineWidth = 0.3; ctx.stroke();

  // eyes and brows; the far eye is a little narrower
  const blink = po.blink > 0 ? Math.max(0, 1 - po.blink * 1.4) : 1, open = f.eye * blink, brow = tone(c.hairColor, 0.06);
  for (const sd of [-1, 1]) {
    const far = turn > 0 && sd > 0, w = far ? 1 - turn * 0.34 : 1, x = sd * 3.95 * (1 - turn * 0.12) + fx * 0.92;
    eye(ctx, x, 0.7, w, sd, open, f, po, s);
    const by = -2.6 - f.lift * 0.6 - (po.browPop || 0) * 0.15, inn = f.inner * 1.3;
    ctx.save(); ctx.translate(x, by); ctx.scale(sd * w, 1); ctx.fillStyle = brow;
    ctx.beginPath(); if (male) { ctx.scale(1.06, c.accessory === 'krishna' ? 1.15 : 1.45); if (c.accessory === 'krishna') ctx.rotate(0.17); } ctx.moveTo(-2.3, 0.35 - inn); ctx.quadraticCurveTo(0.4, -1.35 - inn * 0.3, 2.95, 0.25 + inn * 0.4); ctx.quadraticCurveTo(0.5, -0.55 - inn * 0.3, -2.25, 1.05 - inn); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // nose: bridge shade, tip, nostrils
  const nx = fx * 1.12, d = 0.5 + turn;
  ctx.strokeStyle = tone(s, -0.36); ctx.lineCap = 'round'; ctx.lineWidth = 0.3;
  ctx.beginPath(); ctx.moveTo(nx + 0.75 * d, 0.6); ctx.quadraticCurveTo(nx + 1.05 * d, 2.8, nx + 1.45 * d, 4.1); ctx.quadraticCurveTo(nx + 1.6 * d, 5.1, nx + 0.55, 5.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(nx - 1.45, 4.5); ctx.quadraticCurveTo(nx - 1.75, 5.4, nx - 0.85, 5.35); ctx.stroke();
  ctx.fillStyle = tone(s, -0.6); for (const q of [-0.72, 0.62]) { ctx.beginPath(); ctx.ellipse(nx + q, 5.25, 0.36, 0.18, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,245,230,0.35)'; ctx.beginPath(); ctx.ellipse(nx + 0.1, 3.9, 0.5, 0.65, 0, 0, TAU); ctx.fill();
  if (has(c, 'nosepin')) { ctx.fillStyle = '#ffd866'; ctx.beginPath(); ctx.arc(nx - 1.45, 4.75, 0.32, 0, TAU); ctx.fill(); }
  // lips: a real upper and lower lip, parted by the loudness of the voice
  const talk = clamp(po.talk || 0, 0, 1), mx = fx * 1.08, my = 7.55, w = 2.55 * f.w * (1 - turn * 0.12) * (1 - talk * 0.12), cu = f.curve * 0.62, o = talk * 1.9;
  const lip = c.lip || (mature ? '#a6493f' : '#b9574f');
  if (f.grit) { // clenched teeth, corners pulled wide, creases from nose to mouth
    const h = 1.5 + talk * 1.1, W = 3.5 * (1 - turn * 0.12); ctx.save(); ctx.translate(mx, my - 0.1);
    const lipP = (k) => { ctx.beginPath(); ctx.moveTo(-W * k, 0.9 * k); ctx.bezierCurveTo(-W * 0.9 * k, -0.9 * k, -W * 0.4, -1.05 * k, 0, -0.75 * k); ctx.bezierCurveTo(W * 0.4, -1.05 * k, W * 0.9 * k, -0.9 * k, W * k, 0.9 * k); ctx.bezierCurveTo(W * 0.7, h * 1.25 * k, W * 0.35, h * k, 0, h * k); ctx.bezierCurveTo(-W * 0.35, h * k, -W * 0.7, h * 1.25 * k, -W * k, 0.9 * k); ctx.closePath(); };
    lipP(1.12); ctx.fillStyle = lip; ctx.fill(); ctx.strokeStyle = '#5a1f1c'; ctx.lineWidth = 0.24; ctx.stroke(); lipP(0.86); ctx.fillStyle = '#f7f1ea'; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = '#8d5a55'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(-W, 0.35); ctx.quadraticCurveTo(0, 0.1, W, 0.35); ctx.stroke(); ctx.lineWidth = 0.13; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 0.72, -1.2); ctx.lineTo(i * 0.72, h); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = tone(s, -0.42); ctx.lineWidth = 0.28; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 2.1, -3); ctx.quadraticCurveTo(sd * 4.2, -1.8, sd * 4.5, 0.8); ctx.stroke(); } ctx.restore(); return;
  }
  ctx.save(); ctx.translate(mx, my);
  if (o > 0.15) { ctx.fillStyle = '#451218'; ctx.beginPath(); ctx.moveTo(-w * 0.9, -cu * 0.8); ctx.quadraticCurveTo(0, -0.5, w * 0.9, -cu * 0.8); ctx.quadraticCurveTo(0, o * 1.9 + 0.3, -w * 0.9, -cu * 0.8); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#f7f1ea'; ctx.fillRect(-w * 0.62, -0.6, w * 1.24, 0.95); ctx.fillStyle = '#c4626a'; ctx.beginPath(); ctx.ellipse(0, o * 1.05 + 0.4, w * 0.5, o * 0.35, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = tone(lip, -0.1); ctx.beginPath(); ctx.moveTo(-w, -cu); ctx.quadraticCurveTo(-w * 0.45, -0.72, -0.35, -0.82); ctx.quadraticCurveTo(0, -0.58, 0.35, -0.82); ctx.quadraticCurveTo(w * 0.45, -0.72, w, -cu); ctx.quadraticCurveTo(0, 0.1 + cu * 0.55, -w, -cu); ctx.fill();
  ctx.fillStyle = tone(lip, 0.1); ctx.beginPath(); ctx.moveTo(-w * 0.94, -cu * 0.9); ctx.quadraticCurveTo(0, 0.1 + cu * 0.55 + o * 1.75, w * 0.94, -cu * 0.9); ctx.quadraticCurveTo(w * 0.35, 1.25 + cu * 0.35 + o, 0, 1.25 + cu * 0.35 + o); ctx.quadraticCurveTo(-w * 0.35, 1.25 + cu * 0.35 + o, -w * 0.94, -cu * 0.9); ctx.fill();
  ctx.fillStyle = 'rgba(255,235,225,0.35)'; ctx.beginPath(); ctx.ellipse(-0.3, 0.72 + cu * 0.3 + o, w * 0.26, 0.17, 0, 0, TAU); ctx.fill();
  if (o <= 0.15) { ctx.strokeStyle = '#6a2622'; ctx.lineWidth = 0.27; ctx.beginPath(); ctx.moveTo(-w, -cu); ctx.quadraticCurveTo(0, 0.1 + cu * 0.55, w, -cu); ctx.stroke(); }
  ctx.strokeStyle = tone(s, -0.32); ctx.lineWidth = 0.22;
  if (f.cheek) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (w + 0.7), -1.5); ctx.quadraticCurveTo(sd * (w + 1.25), -0.5, sd * (w + 0.75), 0.4); ctx.stroke(); }
  if (mature) for (const sd of [-1, 1]) { ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(sd * 2, -2.6); ctx.quadraticCurveTo(sd * 3.4, -1.5, sd * 3.5, 0); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.restore();
  if (po.weep) for (const sd of [-1, 1]) { // po.weep 0..1: a wet brim, a thin track and one slow tear on each cheek (dk-10)
    const X = sd * 3.95 * (1 - turn * 0.12) + fx * 0.92 + sd * 0.7, q = ((po.t || 0) * 0.42 + (sd > 0 ? 0.5 : 0)) % 1, y = 2.5 + q * q * 5.4, fade = po.weep * Math.min(1, (1 - q) * 6);
    ctx.save(); ctx.globalAlpha *= po.weep; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 0.32; ctx.beginPath(); ctx.moveTo(X - 1.7, 1.75); ctx.quadraticCurveTo(X - 0.4 * sd, 2.35, X + 1.1, 1.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(235,248,255,0.38)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(X, 2.2); ctx.lineTo(X + sd * 0.25, Math.max(y, 6.2)); ctx.stroke(); ctx.restore();
    WaterDrop(ctx, { x: X + sd * 0.25 * q, y, r: 0.62 * Math.min(1, 0.45 + q * 3), seed: sd > 0 ? 3 : 8, stretch: 1.25, alpha: fade, body: 0.6 });
  }
  if (has(c, 'bindi')) { ctx.fillStyle = '#b3131b'; ctx.beginPath(); ctx.arc(fx * 1.02, -2.9, mature ? 0.72 : 0.46, 0, TAU); ctx.fill(); }
}

function frontHair(ctx, c, turn, mature) {
  const h = c.hairColor, p = turn * 2.2 + (mature ? 0 : 0.9), g = mature ? 0.1 : 0;
  const R = 1 - turn * 0.12;
  // two swept halves from the parting: over the temple and behind the ear
  lock(ctx, [p, -8.1, p + 3.6, -7.7, 7.6 * R + turn, -5, 8.2 * R + turn * 0.6, mature ? 0.4 : 2.8], [p, -12.9, p + 6.4, -15.2, 11.6 * R, -9.6, 9.9 * R, mature ? 0.8 : 4], h, 30, 11, g);
  lock(ctx, [p, -8.1, p - 4.4, -7.9, -7.1 + turn * 1.6, -4.6, -7.7 + turn * 1.4, mature ? 0.3 : 2.6], [p, -12.9, p - 7.8, -15.4, -12.2, -9.4, -10, mature ? 1.2 : 4.4], h, 38, 41, g);
  const single = (!mature && !has(c, 'suhag')) || has(c, 'amma'); ctx.strokeStyle = single ? tone(c.skin, -0.25) : '#b3131b'; ctx.lineWidth = single ? 0.32 : 0.55; ctx.lineCap = 'round'; // parting (sindoor for Maa)
  ctx.beginPath(); ctx.moveTo(p, -8.2); ctx.quadraticCurveTo(p - 0.1, -10.4, p - 0.3, -12.3); ctx.stroke();
}

export function drawHuman(ctx, c, po, { x = 0, y = 0, height = 720, shadow = true } = {}) {
  const u = (height * (c.height || 1)) / 100, t = po.t, B = BUILD[c.body] || BUILD.slim, mature = has(c, 'saree') ? 1 : 0, dv = has(c, 'devi'), old = dv ? 0 : mature; // mature = the saree, old = the older face and the bun (dk-11: a devi wears the saree with long open hair)
  const turn = po.view === 'three' ? 0.62 : po.view === 'side' ? 0.8 : 0, f = FACE[po.expr] || FACE.neutral, facing = po.facing || 1;
  if (po.arm === 'pranam' && (po.armT ?? 1) > 0.6) po = { ...po, blink: 1 };
  const br = Math.sin(t * 1.9) * 0.35, sway = Math.sin(t * 0.8) * 0.35, hs = sway - (po.wind || 0) * (7 + Math.sin(t * 5.3) * 2.2 + Math.sin(t * 8.9) * 1.1), k = 1 - turn * 0.16, skin = c.skin;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
  if (shadow) { ctx.fillStyle = 'rgba(20,10,20,0.28)'; ctx.beginPath(); ctx.ellipse(0, 0.4, B.hip * 1.25, 2.4, 0, 0, TAU); ctx.fill(); }
  ctx.scale(facing, 1); ctx.lineJoin = 'round';
  const headX = turn * 1.8 + sway * 0.4, headY = HEAD_Y + br * 0.5, tilt = (po.tilt || 0) * 0.12 + Math.sin(t * 0.9) * 0.015 + (f.wet ? 0.05 : 0) + (po.arm === 'pranam' && turn ? 0.07 : 0);

  // ----- hair behind the body -----
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(tilt); ctx.translate(0, 10); ctx.scale(1.12 * (c.fw || 1), 1.12 * (c.fh || 1)); ctx.translate(0, -10);
  if (dv) { // open hair to the hips: wavy locks that end in a point
    ctx.fillStyle = tone(c.hairColor, -0.3); ctx.beginPath(); ctx.ellipse(-0.5, 9, 9.6, 14, 0, 0, TAU); ctx.fill();
    for (const s of [-1, 1]) for (let i = 3; i >= 0; i--) { const q = i * 1.9, w = hs * (1 + i * 0.3), e = 46 - i * 4.2 - (s > 0 ? 3 : 0), X = 1.5 + (s > 0 ? -turn * 0.6 : turn * 0.2), wv = i % 2 ? 2.6 : -1.4; lock(ctx, [s * 2.5, -8, s * (5 + q * 0.7 + X), 6, s * (4.5 + q + wv), 22, s * (7 + q * 0.9) + w, e], [s * 8.4, -7, s * (13 + q * 0.75), 4, s * (11.5 + q + wv), 24, s * (7.6 + q * 0.9) + w, e + 0.6], c.hairColor, 20, 171 + i * 7 + s * 30); }
  } else
  if (!old) { lock(ctx, [-3, -8, -8, 2, -9, 14, -8.6 + sway, 33], [-9, -8, -13.5, 2, -15.5, 16, -10.6 + sway, 34], c.hairColor, 30, 71); lock(ctx, [2, -8, 7, 2, 8, 12, 5 + sway, 28], [8, -8, 12.4, 0, 13.2, 14, 10.5 + sway, 29], c.hairColor, 24, 91);
    ctx.fillStyle = tone(c.hairColor, -0.3); ctx.beginPath(); ctx.ellipse(-0.5, 9, 9, 13, 0, 0, TAU); ctx.fill(); }
  else { // low bun at the nape with a few jasmine flowers
    const bx = -9.6 + (1 - turn) * 2.5, by = 4.4; ctx.fillStyle = c.hairColor; ctx.beginPath(); ctx.ellipse(bx, by, 5.2, 5.6, 0.2, 0, TAU); ctx.fill();
    for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 3 ? 'rgba(190,140,105,0.3)' : 'rgba(210,205,200,0.4)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.ellipse(bx, by, 0.7 + i * 0.5, 0.9 + i * 0.54, 0.2 + i * 0.12, 0.4, 5.2); ctx.stroke(); }
  }
  ctx.restore();

  // ----- lower body -----
  const cloth = (path, col, x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, tone(col, 0.12)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.32)); ctx.fillStyle = g; ctx.fill(path); ctx.strokeStyle = tone(col, -0.55); ctx.lineWidth = 0.3; ctx.stroke(path); };
  ctx.fillStyle = tone(skin, -0.12); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 5 + turn * 2.5, -1.2, 3.4, 1.5, 0, 0, TAU); ctx.fill(); }
  const gold = '#e2b04a';
  if (mature) { // saree skirt with pleats and a border
    const sk = new Path2D(); sk.moveTo(-B.waist * k, WAIST_Y); sk.bezierCurveTo(-B.hip * 1.12, HIP_Y - 2, -B.hip, -24, -B.hip * 0.98, -1.5); sk.quadraticCurveTo(0, 0.6, B.hip * 0.98, -1.5); sk.bezierCurveTo(B.hip, -24, B.hip * 1.12, HIP_Y - 2, B.waist * k, WAIST_Y); sk.closePath();
    cloth(sk, c.shirt, -B.hip, B.hip); ctx.save(); ctx.clip(sk);
    ctx.fillStyle = c.accent; ctx.fillRect(-20, -5.6, 40, 6.5); ctx.fillStyle = gold; ctx.fillRect(-20, -5.9, 40, 0.6); ctx.fillRect(-20, -2.4, 40, 0.5);
    for (let i = 0; i < 7; i++) { const px = -2 + i * 1.5 + turn * 2; ctx.strokeStyle = i % 2 ? tone(c.shirt, -0.38) : tone(c.shirt, 0.22); ctx.lineWidth = 0.42; ctx.beginPath(); ctx.moveTo(px * 0.7 + 1, WAIST_Y + 1); ctx.quadraticCurveTo(px * 1.1, -36, px * 1.7 - 1, 0); ctx.stroke(); }
    ctx.restore();
  } else {
    for (const s of [-1, 1]) limb(ctx, [{ x: s * 5.4, y: HIP_Y }, { x: s * 5.2 + turn, y: -28 }, { x: s * 5 + turn, y: -2.5 }], 11, 8, c.pants);
  }

  // ----- neck and chest skin, then the garment -----
  const nk = new Path2D(); nk.moveTo(headX - B.neck, -98); nk.quadraticCurveTo(-B.neck, -91, -B.neck - 4.4, SHOULDER_Y + 0.6); nk.lineTo(-4.6, -78); nk.lineTo(5.6, -78); nk.lineTo(B.neck + 4.4, SHOULDER_Y + 0.6); nk.quadraticCurveTo(B.neck + 0.2, -91, headX + B.neck, -98); nk.closePath();
  { const g = ctx.createLinearGradient(0, -97, 0, -80); g.addColorStop(0, tone(skin, -0.36)); g.addColorStop(0.45, tone(skin, -0.1)); g.addColorStop(1, skin); ctx.fillStyle = g; ctx.fill(nk); }
  ctx.strokeStyle = tone(skin, -0.32); ctx.lineWidth = 0.25; ctx.beginPath(); ctx.moveTo(-5, -86); ctx.quadraticCurveTo(-2, -84.6, -0.6 + turn, -84.9); ctx.moveTo(6, -86); ctx.quadraticCurveTo(3.4, -84.6, 1.8 + turn, -84.9); ctx.stroke();
  const deep = mature ? 81.5 : 80.5, sh = B.sh * k, hem = mature ? WAIST_Y - 4 : -40;
  const top = new Path2D();
  top.moveTo(-5.6, SHOULDER_Y - 1.1); top.quadraticCurveTo(-sh * 0.85, SHOULDER_Y - 0.4, -sh, SHOULDER_Y + 3 + br * 0.2);
  top.bezierCurveTo(-sh + 0.4, -80, -B.bust * k, -78, -B.bust * k + 0.2, -75);
  top.bezierCurveTo(-B.bust * k, -70, -B.waist * k, -69, -B.waist * k, WAIST_Y);
  if (mature) top.lineTo(B.waist * k, WAIST_Y); else { top.bezierCurveTo(-B.waist * k, -60, -B.hip, -57, -B.hip - 1, hem); top.quadraticCurveTo(0, hem + 2, B.hip + 1, hem); top.bezierCurveTo(B.hip, -57, B.waist * k, -60, B.waist * k, WAIST_Y); }
  top.bezierCurveTo(B.waist * k, -69, B.bust * k + turn, -70, B.bust * k + turn, -75);
  top.bezierCurveTo(B.bust * k + turn, -78, sh - 0.4, -80, sh, SHOULDER_Y + 3 + br * 0.2);
  top.quadraticCurveTo(sh * 0.85, SHOULDER_Y - 0.4, 5.6, SHOULDER_Y - 1.1);
  top.bezierCurveTo(5, -84, 3.4 + turn, -deep, turn * 1.4, -deep); top.bezierCurveTo(-3.2 + turn, -deep, -5, -84, -5.6, SHOULDER_Y - 1.1); top.closePath();
  const topCol = mature ? c.accent : c.shirt; cloth(top, topCol, -B.sh, B.sh);
  ctx.save(); ctx.clip(top);
  const fold = (a, b2, x2, y2, x3, y3, d) => { ctx.strokeStyle = d ? 'rgba(20,10,30,0.24)' : 'rgba(255,255,255,0.16)'; ctx.lineWidth = d ? 0.55 : 0.7; ctx.beginPath(); ctx.moveTo(a, b2); ctx.quadraticCurveTo(x2, y2, x3, y3); ctx.stroke(); };
  fold(-sh + 2, -80, -6, -77, -4.5, -73, 1); fold(sh - 2, -80, 7, -77, 5.5, -73, 1); fold(-B.waist, -67, -4, -64, 1, -66, 1); fold(B.waist, -62, 4, -60, -1, -61, 1); fold(-B.waist + 1, -60, -6, -52, -7, -42, 1); fold(-5, -72, -6, -64, -5, -56, 0);
  if (!mature) { // small block print and a placket
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; for (let r = 0; r < 12; r++) for (let q = -6; q <= 6; q++) { ctx.beginPath(); ctx.ellipse(q * 2.9 + (r % 2 ? 1.45 : 0) + turn, -84 + r * 3.6, 0.3, 0.5, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = tone(topCol, -0.35); ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(turn * 1.6, -deep); ctx.lineTo(turn * 1.6 + 0.2, -deep + 9); ctx.stroke(); ctx.fillStyle = '#f3e4c4'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(turn * 1.6 + 0.7, -deep + 2 + i * 2.6, 0.34, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  ctx.strokeStyle = mature ? gold : tone(topCol, 0.4); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-5.6, SHOULDER_Y - 1.1); ctx.bezierCurveTo(-5, -84, -3.2 + turn, -deep, turn * 1.4, -deep); ctx.bezierCurveTo(3.4 + turn, -deep, 5, -84, 5.6, SHOULDER_Y - 1.1); ctx.stroke();

  // ----- arms: joints first, drawn in depth order -----
  const seatHand = { x: 0, y: 0 }, L1 = 17.5, L2 = 15.5, T = po.arm, aT = clamp(po.armT ?? 1, 0, 1.1);
  const target = (s, arm) => arm === 'type' ? (s > 0 ? { x: 7.6, y: -72.5 } : { x: 1.8, y: -71 }) : arm === 'head' ? { x: s * 11.5 + turn * (s > 0 ? 1.4 : 0), y: -100 } : arm === 'give' && s > 0 ? { x: 23, y: -71 + Math.sin(t * 2) * 0.6 } : arm === 'offer' ? (s > 0 ? { x: 31, y: -74 + Math.sin(t * 2.2) * 0.5 } : { x: 7, y: -65.5 + br * 0.3 }) : arm === 'raise' && s > 0 ? { x: 22, y: -99 + Math.sin(t * 2.6) * 0.5 } : arm === 'mala' ? (s > 0 ? { x: 27, y: -78 + Math.sin(t * 2) * 0.5 } : { x: 12, y: -75 + Math.sin(t * 2) * 0.5 }) : arm === 'heart' && s > 0 ? { x: 1.5, y: -73.5 + br * 0.6 }
    : arm === 'pranam' ? { x: s * (turn ? 0.5 : 1.45) + turn * 9, y: -75.5 + Math.sin(t * 1.6) * 0.25 } : { x: s * (sh + 1.2) + turn, y: -52.4 + br * 0.3 };
  const arms = [-1, 1].map((s) => { const a = target(s, 'down'), b = target(s, T), S0 = { x: s * (sh - 2.3), y: SHOULDER_Y + 3.2 }; const r = elbow(S0.x, S0.y, mix(a.x, b.x, aT), mix(a.y, b.y, aT), T === 'pranam' ? mix(L1, 14.6, aT) : L1, T === 'pranam' ? mix(L2, 13.6, aT) : L2, s, T === 'head'); return { s, S0, ...r }; });
  const drawArm = (a) => {
    const w = a.h, fa = Math.atan2(w.y - a.e.y, w.x - a.e.x);
    const ha = T === 'pranam' ? -Math.PI / 2 + a.s * -0.06 : T === 'head' ? -Math.PI / 2 - a.s * 0.45 : T === 'type' ? (a.s > 0 ? -Math.PI / 2 - 0.5 : -0.5) : T === 'give' && a.s > 0 ? 0.05 : T === 'offer' ? (a.s > 0 ? 0.35 : 0.1) : T === 'raise' && a.s > 0 ? -Math.PI / 2 + 0.06 : T === 'mala' ? -0.12 : T === 'heart' && a.s > 0 ? Math.PI + 0.25 : Math.PI / 2 + (fa - Math.PI / 2) * 0.4;
    if (T === 'pranam') { if (a.s > 0 || !turn) namaste(ctx, w.x, w.y, a.s, clamp(aT, 0, 1), skin, turn); } else if (T !== 'type' || a.s < 0) hand(ctx, w.x, w.y, ha, a.s, tone(skin, a.s > 0 ? -0.1 : 0.02), T === 'pranam' || T === 'give' || (T === 'raise' && a.s > 0) || (T === 'offer' && a.s < 0) ? 'flat' : T === 'offer' || T === 'mala' ? 'hold' : T === 'type' ? 'hold' : T === 'heart' && a.s > 0 ? 'flat' : 'soft');
    limb(ctx, [a.S0, a.e, w], mature ? 6 : 5, 3, skin);
    const cut = mature ? 0.4 : 0.8, qx = (k2) => { const q = 1 - k2, cx = a.e.x * 1.7 - (a.S0.x + w.x) * 0.35, cy = a.e.y * 1.7 - (a.S0.y + w.y) * 0.35; return { x: q * q * a.S0.x + 2 * q * k2 * cx + k2 * k2 * w.x, y: q * q * a.S0.y + 2 * q * k2 * cy + k2 * k2 * w.y }; };
    const end = qx(cut), mid = qx(cut / 2); ctx.fillStyle = a.s < 0 ? tone(topCol, 0.08) : tone(topCol, -0.12); ctx.beginPath(); ctx.arc(a.S0.x, a.S0.y, mature ? 3.75 : 3.45, 0, TAU); ctx.fill(); ctx.strokeStyle = tone(topCol, -0.5); ctx.lineWidth = 0.28; ctx.beginPath(); ctx.arc(a.S0.x, a.S0.y, mature ? 3.75 : 3.45, a.s < 0 ? Math.PI * 0.95 : -Math.PI * 0.62, a.s < 0 ? Math.PI * 1.62 : Math.PI * 0.05); ctx.stroke(); limb(ctx, [a.S0, { x: mid.x * 1.0, y: mid.y }, end], mature ? 7.6 : 7, mature ? 6.8 : 5.4, topCol);
    const an = qx(cut + 0.03), dx = an.x - end.x, dy = an.y - end.y, l = Math.hypot(dx, dy) || 1, hw = mature ? 3.3 : 2.6; ctx.strokeStyle = mature ? gold : tone(topCol, 0.4); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(end.x - (dy / l) * hw, end.y + (dx / l) * hw); ctx.lineTo(end.x + (dy / l) * hw, end.y - (dx / l) * hw); ctx.stroke();
    if (has(c, 'bangles')) for (let i = 0; i < (mature ? 4 : 2); i++) { const b = qx(0.95 - i * 0.03); ctx.strokeStyle = i % 2 ? '#b3131b' : gold; ctx.lineWidth = 0.42; ctx.beginPath(); ctx.ellipse(b.x, b.y, 1.85, 0.55, fa + Math.PI / 2, 0, TAU); ctx.stroke(); }
  };
  const over = T === 'head' || T === 'pranam' || T === 'type' || T === 'give' || T === 'offer' || T === 'raise' || T === 'mala' || T === 'heart';
  if (!over) arms.forEach(drawArm);
  if (mature) { // pallu: from the right hip, across the chest, over the left shoulder and down the back
    const pl = new Path2D(); pl.moveTo(-sh - 0.6, SHOULDER_Y + 5); pl.quadraticCurveTo(-sh * 0.8, SHOULDER_Y - 1.6, -5.2, SHOULDER_Y - 1.6);
    pl.bezierCurveTo(-1, -80, 6, -75, B.bust * k + turn + 0.4, -72); pl.bezierCurveTo(B.bust * k + 1, -68, B.waist * k + 0.8, -66, B.waist * k + 0.8, WAIST_Y + 2);
    pl.quadraticCurveTo(0, -60, -B.waist * k - 0.6, WAIST_Y - 1); pl.bezierCurveTo(-B.bust - 1, -72, -sh - 0.8, -78, -sh - 0.6, SHOULDER_Y + 5); pl.closePath(); cloth(pl, c.shirt, -B.sh, B.sh);
    ctx.save(); ctx.clip(pl); for (let i = 0; i < 6; i++) { ctx.strokeStyle = i % 2 ? tone(c.shirt, 0.25) : tone(c.shirt, -0.34); ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(-sh + i * 1.5, SHOULDER_Y); ctx.bezierCurveTo(-8 + i * 1.4, -78, -2, -72 + i * 1.6, 15, -69 + i * 1.8); ctx.stroke(); } ctx.restore();
    for (const [o2, wd, col] of [[0, 1.5, c.accent], [-0.75, 0.35, gold], [0.75, 0.35, gold]]) { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(-5.4, SHOULDER_Y - 0.8 + o2); ctx.bezierCurveTo(-1, -79.3 + o2, 6, -74.3 + o2, B.bust * k + turn, -71.3 + o2); ctx.stroke(); }
    if (has(c, 'amma')) { for (let i = 0; i < 13; i++) { const q = i / 12 * 2 - 1; ctx.fillStyle = i % 2 ? '#5a2410' : '#7d3a1a'; ctx.beginPath(); ctx.arc(q * 4.8 + turn * 0.4, -88.2 + (1 - q * q) * 5, 0.55, 0, TAU); ctx.fill(); } } // rudraksha, not a mangalsutra
    else if (!dv || has(c, 'suhag')) { ctx.strokeStyle = '#1b1210'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-4.4, -88.5); ctx.quadraticCurveTo(turn, -80, 5, -88.5); ctx.stroke(); ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(turn * 1.1, -83.9, 0.8, 0, TAU); ctx.fill(); }
  }

  if (dv) deviJewels(ctx, c, turn, t, B);

  // ----- head -----
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(tilt); ctx.translate(0, 10); ctx.scale(1.12 * (c.fw || 1), 1.12 * (c.fh || 1)); ctx.translate(0, -10);
  drawFace(ctx, c, po, f, turn, old); if (has(c, 'amma')) ammaFace(ctx, c, turn, f); frontHair(ctx, c, turn, old); if (dv) deviHead(ctx, c, turn, t);
  if (has(c, 'earrings')) for (const sd of turn > 0.2 ? [-1] : [-1, 1]) { const ex = sd * 8.7 + turn * 1.5, dg = Math.sin(t * 2.2) * 0.15; ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(ex, 4.3, 0.55, 0, TAU); ctx.fill(); if (mature) { ctx.beginPath(); ctx.moveTo(ex + dg - 1, 6.6); ctx.quadraticCurveTo(ex + dg, 4.2, ex + dg + 1, 6.6); ctx.closePath(); ctx.fill(); } else { ctx.strokeStyle = gold; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(ex + dg, 5.7, 1, 0, TAU); ctx.stroke(); } }
  if (!old) { // one lock falls forward over the near shoulder
    if (dv) { lock(ctx, [-7.8 + turn * 1.4, 1, -5.6, 10, -11, 20, -6.4 + hs * 0.7, 37], [-10, 0, -11.6, 9, -15.6, 21, -6 + hs * 0.7, 37.6], c.hairColor, 22, 131); lock(ctx, [-8.4 + turn * 1.4, 2, -9, 9, -13, 16, -11.4 + hs, 30], [-10.4, 1, -13.6, 9, -16.4, 17, -11 + hs, 30.5], c.hairColor, 14, 151); }
    else lock(ctx, [-7.7 + turn * 1.4, 2, -7.4, 9, -8.6, 18, -7 + sway, 31], [-10, 1, -12.4, 10, -13.4, 19, -8.8 + sway, 32], c.hairColor, 24, 131);
  }
  ctx.restore();

  // ----- phone and arms in front -----
  if (over) {
    if (T === 'pranam') { [...arms].reverse().forEach(drawArm); if (turn) namaste(ctx, arms[0].h.x, arms[0].h.y, -1, clamp(aT, 0, 1), skin, turn); } else arms.forEach(drawArm);
    if (T === 'offer') { thali(ctx, arms[0].h.x + 4, arms[0].h.y - 2.6, t); if (po.held === 'tulsi') { const h = arms[1].h; sprig(ctx, h.x + 4.4, h.y + 2.8, 1.6, -0.42, t); ctx.fillStyle = tone(skin, 0.02); ctx.strokeStyle = tone(skin, -0.45); ctx.lineWidth = 0.24; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(h.x + 4.9 - i * 1.1, h.y + 1.5 + i * 0.9, 1.7, 0.72, 0.5, 0, TAU); ctx.fill(); ctx.stroke(); } } } // the sprig sits between thumb and fingers
    if (T === 'offer' && po.held === 'durva') durva(ctx, arms[1].h.x + 3.6, arms[1].h.y + 2.2, 1.15, -0.5, t);
    if (T === 'mala' && po.held === 'mala') varmala(ctx, arms[0].h.x + 2.4, arms[0].h.y + 1, arms[1].h.x + 2.4, arms[1].h.y + 1, 25, t);
    if (po.held === 'pittu' && T === 'give') pittuLeaf(ctx, arms[1].h.x + 3, arms[1].h.y - 2.4, t, 1, po.left ?? 1);
    if (po.held === 'phone') { // she looks at the screen, we see the back and its light on her
      ctx.save(); ctx.translate(8.2, -78.5); ctx.rotate(0.16);
      ctx.fillStyle = '#1b1e2b'; ctx.beginPath(); ctx.roundRect(-3.3, -6.6, 6.6, 13.2, 1); ctx.fill(); ctx.strokeStyle = 'rgba(170,205,255,0.9)'; ctx.lineWidth = 0.4; ctx.stroke();
      ctx.fillStyle = '#0c0e16'; ctx.beginPath(); ctx.roundRect(-2.7, -6, 2.4, 2.9, 0.6); ctx.fill(); ctx.fillStyle = '#4b5878'; for (const q of [-5.2, -3.9]) { ctx.beginPath(); ctx.arc(-1.5, q, 0.45, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    if (po.held === 'phone') { ctx.fillStyle = tone(skin, -0.04); ctx.strokeStyle = tone(skin, -0.45); ctx.lineWidth = 0.24; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(9.4, -79.8 + i * 1.5); ctx.rotate(-0.12); ctx.beginPath(); ctx.roundRect(-3.6, -0.6, 5, 1.25, 0.6); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.ellipse(10.4, -75.4, 1.9, 3.3, 0.2, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  return { u, P: { headR: 11.8, headY: HEAD_Y }, top: y - 119 * u, headY: y + HEAD_Y * u, headR: 11.8 * u };
}

export { clamp, mix, TAU, hash, tone, has, FACE, lock, limb, hand, namaste, elbow, drawFace };
