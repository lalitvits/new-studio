// Heroes of the epics (character.style === 'epic'): the realistic drawing of human.js with crown, armour or bare chest,
// dhoti, ornaments. accessory 'krishna' or 'arjun' picks the costume. Units and call as in human.js.
import { clamp, mix, TAU, hash, tone, has, FACE, lock, limb, hand, namaste, elbow, drawFace } from './human.js';
import { jataLow, pothi, tears, valBeard, valBack } from './valmiki.js';
import { drawLimb, ringOn, goldRing, beadRing, palm } from './joints.js';
import { kneeWrap, headCloth, mudBasket, pittuLeaf, shivHead, vasuki, trishul, cane, CANE } from './madurai.js';
import { yamDanda, yamHorns } from './vasuki.js';

function gold(ctx, x0, x1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#a86a14'); g.addColorStop(0.22, '#f0c046'); g.addColorStop(0.4, '#fff0a8'); g.addColorStop(0.62, '#e2a62e'); g.addColorStop(1, '#8a5210'); return g;
}
const EDGE = '#6b3f0c';
function silver(ctx, x0, x1) { // Bhishma's kavach
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#6f7680'); g.addColorStop(0.22, '#c9d0d8'); g.addColorStop(0.4, '#f6f8fb'); g.addColorStop(0.62, '#aab2bc'); g.addColorStop(1, '#565c66'); return g;
}
function gem(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.strokeStyle = EDGE; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.35, r * 0.25, 0, TAU); ctx.fill(); }
function beads(ctx, pts, r, cols) { pts.forEach(([x, y], i) => { ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(70,30,10,0.55)'; ctx.lineWidth = 0.16; ctx.stroke(); }); }
const hang = (x0, x1, y0, sag, n, cx = 0) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = 2 * k - 1; return [mix(x0, x1, k) + cx * (1 - a * a), y0 + sag * Math.pow(1 - a * a, 0.75)]; });

function feather(ctx, x, y, ang, len) { // mor-pankh
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) { const k = i / 34, yy = -len * (0.2 + k * 0.8), w = 3.9 * Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.86)) + 0.3; for (const s of [-1, 1]) { ctx.strokeStyle = i % 3 ? (s > 0 ? '#2f8a4c' : '#246f46') : '#8fae3c'; ctx.lineWidth = 0.34; ctx.beginPath(); ctx.moveTo(0, yy + 1.4); ctx.quadraticCurveTo(s * w * 0.6, yy + 0.4, s * w, yy - 1.5); ctx.stroke(); } }
  ctx.strokeStyle = '#d8cf8a'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len); ctx.stroke();
  for (const [rx, ry, col, dy] of [[2.9, 3.7, '#a9782a', 0], [2.35, 3, '#1f9c8a', 0.25], [1.65, 2.05, '#1b49a8', 0.55], [0.9, 1.05, '#10183f', 0.9]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -len * 0.8 + dy, rx, ry, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// a broken chariot wheel (dk-07), centre (x, y), radius r in character units, turned by rot; two spokes snapped, a crack in the rim
function brokenWheel(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
  const ink = '#2b1a12', wood = '#8a5524', dark = '#4e2c12';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, br = i === 3 ? 0.45 : i === 7 ? 0.6 : 1; // spokes
    for (const [w, col] of [[3.6, ink], [2.4, wood]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); ctx.lineTo(Math.cos(a) * r * 0.86 * br, Math.sin(a) * r * 0.86 * br); ctx.stroke(); }
    if (br < 1) { ctx.strokeStyle = '#d9a35c'; ctx.lineWidth = 0.6; const e = r * 0.86 * br; ctx.beginPath(); ctx.moveTo(Math.cos(a) * e - 1, Math.sin(a) * e); ctx.lineTo(Math.cos(a) * e + 1.2, Math.sin(a) * e + 1.4); ctx.stroke(); } }
  const gap0 = 1.05, gap1 = 1.27; // the crack in the rim
  for (const [w, col] of [[8.4, ink], [6.6, wood], [2.2, '#f0c046']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r - 2.6, gap1, gap0 + TAU); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,230,170,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, r - 0.2, gap1 + 0.3, gap0 + TAU - 2.6); ctx.stroke();
  for (const a of [gap0, gap1]) { ctx.fillStyle = '#d9a35c'; ctx.beginPath(); ctx.arc(Math.cos(a) * (r - 2.6), Math.sin(a) * (r - 2.6), 2.4, 0, TAU); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.5; ctx.stroke(); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2; if (a > gap0 - 0.1 && a < gap1 + 0.1) continue; ctx.fillStyle = '#f0c046'; ctx.beginPath(); ctx.arc(Math.cos(a) * (r - 2.6), Math.sin(a) * (r - 2.6), 0.9, 0, TAU); ctx.fill(); } // gold studs
  ctx.fillStyle = gold(ctx, -6, 6); ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.6; ctx.stroke(); ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill();
  ctx.restore();
}
export { brokenWheel };

function crown(ctx, turn, tall, t) { // sits on the hairline; head-local units
  const cx = turn * 1.5, w = 9.7;
  const y0 = -5.4, lift = 2.6;               // band: lower at the temples, higher over the brow
  ctx.save(); ctx.translate(cx * 0.4, 0);
  ctx.beginPath(); ctx.moveTo(-w + 0.4, y0 - 3); // body of the crown, narrowing in tiers
  ctx.bezierCurveTo(-w, y0 - 9, -6.2, -15 - tall * 0.3, -3.6, -15.5 - tall * 0.6); ctx.quadraticCurveTo(-1.4, -17 - tall * 0.8, cx * 0.5, -18.4 - tall);
  ctx.quadraticCurveTo(1.8 + cx * 0.4, -17 - tall * 0.8, 3.8, -15.5 - tall * 0.6); ctx.bezierCurveTo(6.6, -15 - tall * 0.3, w, y0 - 9, w - 0.2, y0 - 3); ctx.quadraticCurveTo(cx, y0 - 3 - lift * 2.1, -w + 0.4, y0 - 3); ctx.closePath();
  ctx.fillStyle = gold(ctx, -w, w); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.32; ctx.stroke();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 5; i++) { const yy = -9.6 - i * (1.9 + tall * 0.16); ctx.strokeStyle = 'rgba(110,60,8,0.6)'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(-10, yy + 1.6); ctx.quadraticCurveTo(cx, yy - 1.5, 10, yy + 1.6); ctx.stroke(); ctx.strokeStyle = 'rgba(255,248,200,0.6)'; ctx.beginPath(); ctx.moveTo(-10, yy + 2); ctx.quadraticCurveTo(cx, yy - 1.1, 10, yy + 2); ctx.stroke(); }
  for (let i = -4; i <= 4; i++) { ctx.fillStyle = 'rgba(120,66,10,0.42)'; ctx.beginPath(); ctx.ellipse(i * 2.1 + cx * 0.6, -11.5 + Math.abs(i) * 0.3, 0.5, 1.2, i * 0.12, 0, TAU); ctx.fill(); }
  ctx.restore();
  // petals rising from the band
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const px = i * 2.75 + cx * (1 - Math.abs(i) * 0.12), h = i === 0 ? 7.4 : 5 - Math.abs(i) * 0.5, b = y0 - 2.8 - (1 - (i / 3.4) ** 2) * lift; ctx.beginPath(); ctx.moveTo(px - 1.7, b + 0.6); ctx.quadraticCurveTo(px - 1.8, b - h * 0.55, px, b - h); ctx.quadraticCurveTo(px + 1.8, b - h * 0.55, px + 1.7, b + 0.6); ctx.closePath(); ctx.fillStyle = gold(ctx, px - 2, px + 2); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.24; ctx.stroke(); gem(ctx, px, b - h * 0.42, i === 0 ? 1.05 : 0.6, i % 2 ? '#1f8a5b' : '#c0182a'); }
  // band
  const band = (o) => { ctx.moveTo(-w, y0 - o); ctx.quadraticCurveTo(cx, y0 - o - lift * 2, w, y0 - o); };
  ctx.beginPath(); band(0); ctx.lineTo(w, y0 - 3.1); ctx.quadraticCurveTo(cx, y0 - 3.1 - lift * 2, -w, y0 - 3.1); ctx.closePath(); ctx.fillStyle = gold(ctx, -w, w); ctx.fill(); ctx.stroke();
  for (let i = -5; i <= 5; i++) { const q = i / 5.6, px = q * w + cx * (1 - q * q) * 0.9, py = y0 - 1.55 - lift * (1 - q * q); gem(ctx, px, py, i ? 0.5 : 0.95, i % 2 ? '#fff6dc' : '#c0182a'); }
  gem(ctx, cx * 0.5, -18.8 - tall, 0.8, '#c0182a');
  // a glint that travels
  const g = (t * 0.35) % 1; ctx.fillStyle = `rgba(255,255,230,${0.8 * Math.sin(g * Math.PI)})`; const gx = mix(-6, 6, g), gy = -11 - tall * 0.2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.3 : 1.7, a = (i * Math.PI) / 4; ctx.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); } ctx.fill();
  ctx.restore();
}

function jata(ctx, turn, col, t) { // a rishi's matted hair: combed back over the scalp into a tall coiled knot, tied with a rudraksha string
  const cx = turn * 1.2, dk = tone(col, -0.38), sway = Math.sin(t * 0.9) * 0.2;
  const S = new Path2D(); S.moveTo(-10.4 + cx * 0.3, -4.6); S.bezierCurveTo(-11, -11, -6, -15.6, cx * 0.5, -15.8); S.bezierCurveTo(6.4, -15.6, 11, -11, 10.4 + cx * 0.3, -4.6);
  for (let i = 0; i <= 8; i++) { const q = i / 8, x = mix(10.4, -10.4, q) + cx * 0.3, y = -4.6 - Math.sin(q * Math.PI) * 4.4 - (i % 2) * 0.6; S.lineTo(x, y); } S.closePath();
  { const g = ctx.createLinearGradient(-10, -16, 10, -3); g.addColorStop(0, tone(col, 0.12)); g.addColorStop(1, tone(col, -0.22)); ctx.fillStyle = g; ctx.fill(S); }
  ctx.save(); ctx.clip(S); ctx.strokeStyle = dk; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.26;
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 1.7 + cx * 0.3, -4.6 - (1 - Math.abs(i) / 7) * 2.4); ctx.quadraticCurveTo(i * 1.1 + cx * 0.4, -11, cx * 0.5 + i * 0.3, -16); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1;
  ctx.strokeStyle = dk; ctx.lineWidth = 0.28; ctx.stroke(S);
  const K = new Path2D(), kx = cx * 0.5 + sway; K.moveTo(kx - 5.2, -13.6); K.bezierCurveTo(kx - 7, -19.5, kx - 5.4, -26.4, kx + 0.2, -26.6); K.bezierCurveTo(kx + 5.6, -26.4, kx + 6.8, -19.5, kx + 5.2, -13.6); K.quadraticCurveTo(kx, -12, kx - 5.2, -13.6); K.closePath();
  { const g = ctx.createLinearGradient(kx - 6, 0, kx + 6, 0); g.addColorStop(0, tone(col, 0.16)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.3)); ctx.fillStyle = g; ctx.fill(K); }
  ctx.save(); ctx.clip(K); ctx.strokeStyle = dk; ctx.lineWidth = 0.3; ctx.globalAlpha = 0.7;
  for (let i = 0; i < 6; i++) { const y = -14.6 - i * 2.4, w = 5.6 - i * 0.75; ctx.beginPath(); ctx.moveTo(kx - w, y + 0.4); ctx.bezierCurveTo(kx - w * 0.4, y - 1.4, kx + w * 0.5, y - 0.6, kx + w, y - 1.2); ctx.stroke(); }
  ctx.globalAlpha = 0.45; ctx.strokeStyle = tone(col, 0.35); for (let i = 0; i < 5; i++) { const y = -15.4 - i * 2.4, w = 4.6 - i * 0.7; ctx.beginPath(); ctx.moveTo(kx - w, y); ctx.quadraticCurveTo(kx, y - 1.4, kx + w * 0.8, y - 0.8); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1;
  ctx.strokeStyle = dk; ctx.lineWidth = 0.28; ctx.stroke(K);
  beads(ctx, Array.from({ length: 7 }, (_, i) => [kx - 4.5 + i * 1.5, -13.4 - Math.sin((i / 6) * Math.PI) * 0.5]), 0.6, ['#6a2e14', '#5a2410']);
}

function dhoti(ctx, c, k, turn, t, wind, back) {
  const col = c.pants, W = 10.6 * k, H = 12.8 * k;
  for (const s of [-1, 1]) { // calves and feet
    limb(ctx, [{ x: s * 5.6, y: -24 }, { x: s * 6.1 + turn * 0.6, y: -14 }, { x: s * 5.8 + turn * 0.4, y: -3 }], 7.6, 4.4, c.skin);
    ctx.fillStyle = tone(c.skin, -0.06); ctx.strokeStyle = tone(c.skin, -0.5); ctx.lineWidth = 0.26; const fx = s * 5.9 + turn * 2.6 + (turn ? 0 : s * 0.8);
    ctx.beginPath(); ctx.moveTo(fx - 2.6 - turn, -3.6); ctx.quadraticCurveTo(fx - 3.4 - turn, 0.7, fx, 0.8); ctx.lineTo(fx + 3.4 + turn * 1.6, 0.7); ctx.quadraticCurveTo(fx + 4.4 + turn * 1.6, -0.8, fx + 2, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!back) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(fx + (turn ? 2.2 + i * 0.8 : -1.8 + i * 1.2), 0.7); ctx.lineTo(fx + (turn ? 2 + i * 0.8 : -1.8 + i * 1.2), -0.5); ctx.stroke(); }
    if (!has(c, 'valmiki')) { ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(s * 5.8 + turn * 0.4, -4.6, 2.6, 0.8, 0, 0, Math.PI); ctx.stroke(); }
  }
  for (const s of [-1, 1]) {
    const sw = Math.sin(t * 1.7 + s) * 0.5 + wind * Math.sin(t * 5 + s) * 0.9;
    const L = new Path2D(); L.moveTo(-s * 1.5, -66); L.lineTo(s * W, -66); L.bezierCurveTo(s * (H + 2.4), -55, s * (H + 1.8) + sw, -30, s * 11.6 + sw, -13); L.quadraticCurveTo(s * 6 + sw, -9.4, s * 1.2 + sw * 0.5, -13.5); L.bezierCurveTo(s * 0.6, -26, -s * 0.6, -40, -s * 1.5, -66); L.closePath();
    const g = ctx.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, tone(col, 0.2)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.34)); ctx.fillStyle = g; ctx.fill(L);
    ctx.save(); ctx.clip(L);
    for (let i = 0; i < 11; i++) { const q = i / 10; ctx.strokeStyle = i % 2 ? tone(col, -0.4) : tone(col, 0.4); ctx.globalAlpha = 0.65; ctx.lineWidth = i % 2 ? 0.5 : 0.7; ctx.beginPath(); ctx.moveTo(s * mix(0, W, q), -66); ctx.bezierCurveTo(s * mix(2, H + 1, q), -48 + q * 5, s * mix(1, H + 1.4, q), -32, s * mix(1.6, 11.8, q) + sw, -8); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = tone(col, -0.45); ctx.globalAlpha = 0.4; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(s * 13.5, -56 + i * 9); ctx.quadraticCurveTo(s * 7, -47 + i * 9, s * 1, -52 + i * 9); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.lineWidth = 2.4; ctx.strokeStyle = c.accent; ctx.beginPath(); ctx.moveTo(s * 12.6 + sw, -14.5); ctx.quadraticCurveTo(s * 6 + sw, -10.8, s * 0.6 + sw * 0.5, -15); ctx.stroke(); ctx.lineWidth = 0.6; ctx.strokeStyle = '#f3cf63'; ctx.beginPath(); ctx.moveTo(s * 12.6 + sw, -16.4); ctx.quadraticCurveTo(s * 6 + sw, -12.7, s * 0.6 + sw * 0.5, -16.9); ctx.stroke();
    ctx.restore(); ctx.strokeStyle = tone(col, -0.6); ctx.lineWidth = 0.3; ctx.stroke(L);
  }
  // front pleats
  const sw = Math.sin(t * 1.5) * 0.8 + wind * Math.sin(t * 5) * 1.6, P = new Path2D(); P.moveTo(-3 + turn * 2, -65); P.lineTo(3 + turn * 2, -65); P.bezierCurveTo(4.4 + turn * 2, -45, 4.6 + sw, -30, 5 + sw + turn * 2, -17); P.lineTo(3.2 + sw + turn * 2, -15); P.lineTo(1.6 + sw + turn * 2, -17.4); P.lineTo(0 + sw + turn * 2, -14.6); P.lineTo(-1.8 + sw + turn * 2, -17.4); P.lineTo(-3.6 + sw + turn * 2, -15.4); P.bezierCurveTo(-3.6 + sw, -30, -3.8 + turn * 2, -45, -3 + turn * 2, -65); P.closePath();
  ctx.fillStyle = tone(col, 0.1); ctx.fill(P); ctx.save(); ctx.clip(P); for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? tone(col, -0.42) : tone(col, 0.45); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-2.4 + i * 0.8 + turn * 2, -65); ctx.quadraticCurveTo(-3 + i + turn * 2, -40, -3.6 + i * 1.4 + sw + turn * 2, -14); ctx.stroke(); } ctx.fillStyle = 'rgba(243,200,80,0.9)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-3 + i * 1.8 + sw + turn * 2, -19, 0.45, 0, TAU); ctx.fill(); } ctx.restore(); ctx.strokeStyle = tone(col, -0.55); ctx.lineWidth = 0.28; ctx.stroke(P);
}

export function drawEpic(ctx, c, po, { x = 0, y = 0, height = 720, shadow = true } = {}) {
  if (po.arm === 'pranam' && (po.armT ?? 1) > 0.6) po = { ...po, blink: 1 }; // eyes closed in the greeting
  const u = (height * (c.height || 1)) / 100, t = po.t, kr = has(c, 'krishna'), bh = has(c, 'bhishma'), ram = has(c, 'ram'), rishi = has(c, 'rishi'), val = has(c, 'valmiki'), back = val && po.view === 'back', king = has(c, 'king'), shr = has(c, 'shramik'), shiv = has(c, 'shiv'), plain = rishi || shr || shiv, bare = kr || ram || king || plain, j2 = c.joints === 2, old = bh || rishi, skin = c.skin, facing = po.facing || 1;
  const turn = po.view === 'three' ? 0.62 : po.view === 'side' ? 0.8 : 0, f = val && po.expr === 'happy' ? { ...FACE.happy, inner: 0.6, lift: 0.75, eye: 0.66, cheek: 1.5, curve: 1.9, w: FACE.happy.w * 1.15 } : FACE[po.expr] || FACE.neutral, k = 1 - turn * 0.12;
  const br = Math.sin(t * 1.8) * 0.4, sway = Math.sin(t * 0.8) * 0.4, wind = po.expr === 'weary' || po.expr === 'scared' ? 1 : 0.15, fl = sway + wind * Math.sin(t * 4.3) * 1.2;
  const sh = (j2 ? 18.2 : bare ? 16 : 17.6) * k, ch = (j2 ? 14.2 : bare ? 13.2 : 14.6) * k, wa = 10.6 * k, SY = -87.5, T = po.arm, aT = clamp(po.armT ?? 1, 0, 1.1);
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
  if (shadow) { ctx.fillStyle = 'rgba(20,10,20,0.34)'; ctx.beginPath(); ctx.ellipse(2, 0.8, 19, 2.8, 0, 0, TAU); ctx.fill(); }
  ctx.scale(back ? -facing : facing, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const headX = turn * 1.8 + sway * 0.4, headY = -106.6 + br * 0.5, tilt = (po.tilt || 0) * 0.1 + Math.sin(t * 0.9) * 0.015 + (f.wet ? 0.06 : 0) + (po.arm === 'pranam' && turn ? 0.07 : 0);
  const headSpace = () => { ctx.translate(headX, headY); ctx.rotate(tilt); ctx.translate(0, 10); ctx.scale(j2 ? 1 : 1.1, j2 ? 1 : 1.1); ctx.translate(0, -10); };

  // ----- behind the body: quiver, scarf, hair -----
  if (has(c, 'quiver')) { ctx.save(); ctx.translate(-11 * k, -84); ctx.rotate(-0.42);
    for (let i = 0; i < 6; i++) { const ax = -2.6 + i * 1.05, ay = -16 - hash(i) * 4; ctx.strokeStyle = '#8a5a2c'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(ax, 0); ctx.lineTo(ax, ay); ctx.stroke(); ctx.fillStyle = i % 2 ? '#c0232c' : '#f4ead2'; ctx.strokeStyle = 'rgba(60,20,10,0.6)'; ctx.lineWidth = 0.18; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(ax, ay - 0.4); ctx.quadraticCurveTo(ax + s * 1.5, ay + 1, ax + s * 1.2, ay + 5); ctx.lineTo(ax, ay + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    ctx.fillStyle = '#6b2a1c'; ctx.beginPath(); ctx.roundRect(-3.9, -9, 7.8, 36, 2.4); ctx.fill(); ctx.strokeStyle = '#32110a'; ctx.lineWidth = 0.3; ctx.stroke(); ctx.fillStyle = gold(ctx, -4, 4); ctx.fillRect(-4.1, -9.4, 8.2, 3.2); ctx.fillRect(-4.1, 4, 8.2, 1.4); ctx.restore(); }
  const scarf = (s, len, col) => { const X = s * (sh - 1), S = new Path2D(); S.moveTo(X - s * 3, SY); S.bezierCurveTo(X + s * 5, -76, X + s * (4 + fl), -60, X + s * 6 + fl * 1.6 - wind * 4, SY + len); S.lineTo(X - s * 0.6 + fl * 1.6 - wind * 4, SY + len + 2); S.bezierCurveTo(X - s * 1 + fl, -60, X - s * 3, -74, X - s * 6, SY + 2); S.closePath();
    const g = ctx.createLinearGradient(X - 7, 0, X + 7, 0); g.addColorStop(0, tone(col, 0.15)); g.addColorStop(1, tone(col, -0.38)); ctx.fillStyle = g; ctx.fill(S); ctx.save(); ctx.clip(S); for (let i = 0; i < 6; i++) { ctx.strokeStyle = i % 2 ? tone(col, -0.45) : tone(col, 0.3); ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(X - s * (5 - i), SY); ctx.bezierCurveTo(X + s * (i - 1), -72, X + s * i + fl, -58, X + s * (i * 1.3 - 1) + fl * 1.6 - wind * 4, SY + len + 3); ctx.stroke(); } ctx.fillStyle = '#f3cf63'; ctx.fillRect(X - 14, SY + len - 3, 28, 0.8); ctx.restore(); ctx.strokeStyle = tone(col, -0.6); ctx.lineWidth = 0.28; ctx.stroke(S); };
  const cloth = c.cloth || (kr ? '#e98a1e' : c.accent), noScarf = shr || shiv; if (!noScarf) { scarf(-1, 52, cloth); if (!turn) scarf(1, 48, cloth); }
  ctx.save(); headSpace(); // long wavy hair to the shoulders
  ctx.fillStyle = tone(c.hairColor, -0.25); ctx.beginPath(); ctx.ellipse(-0.5 - turn, 4, 10.4, 13, 0, 0, TAU); ctx.fill();
  const curl = kr || ram || shr ? 2.4 : rishi ? 0.6 : 1.4;
  for (let i = 0; i < 4; i++) { const q = i * 1.7; lock(ctx, [-6 - q * 0.4, -7, -8 - q - curl, 3, -5.4 - q + curl, 10, -8 - q + fl * 0.5, 17.4 - q], [-9.4 - q * 0.3, -7, -12 - q * 0.6 - curl, 4, -8.6 - q * 0.8 + curl, 11, -11.4 - q * 0.6 + fl * 0.5, 16 - q], c.hairColor, 9, 200 + i * 9); lock(ctx, [5 + q * 0.4, -7, 7 + q * (1 - turn) + curl, 3, 4.6 + q * (1 - turn) - curl, 10, 7 + q * (1 - turn) + fl * 0.5, 17 - q], [9 + q * 0.2, -7, 10.8 + q * 0.5 * (1 - turn) + curl, 4, 7.6 + q * 0.7 * (1 - turn) - curl, 11, 10.4 + q * 0.5 * (1 - turn) + fl * 0.5, 15.6 - q], c.hairColor, 9, 260 + i * 9); }
  ctx.restore();

  if (shiv && po.held === 'trishul') trishul(ctx, 25 + turn * 2, 1, t); else if (has(c, 'yam') && po.held === 'trishul') yamDanda(ctx, 25 + turn * 2, 1);
  if (noScarf) kneeWrap(ctx, c, k, turn, t, wind, shiv, po.step || 0); else dhoti(ctx, c, k, turn, t, wind, back);

  // ----- torso -----
  const B = new Path2D(); B.moveTo(headX - 5, -98); B.quadraticCurveTo(-5, -91.5, -9, SY - 0.8); B.quadraticCurveTo(-sh * 0.9, SY - 0.6, -sh, SY + 4 + br * 0.2); B.bezierCurveTo(-sh + 0.6, -79, -ch - 0.5, -78, -ch, -74.5 + br * 0.2); B.bezierCurveTo(-ch + 0.4, -70, -wa, -68, -wa, -62); B.lineTo(wa, -62); B.bezierCurveTo(wa, -68, ch + turn, -70, ch + turn, -74.5 + br * 0.2); B.bezierCurveTo(ch + 0.5 + turn, -78, sh - 0.6, -79, sh, SY + 4 + br * 0.2); B.quadraticCurveTo(sh * 0.9, SY - 0.6, 9, SY - 0.8); B.quadraticCurveTo(5.4, -91.5, headX + 5, -98); B.closePath();
  if (j2) { const N = new Path2D(); N.moveTo(headX - 4.3, -99); N.bezierCurveTo(-4.4, -93, -6, -90.6, -11, -89); N.bezierCurveTo(-sh + 2, -88, -sh, -86, -sh, SY + 5); N.bezierCurveTo(-sh + 1, -79, -ch - 0.6, -78, -ch, -74.5 + br * 0.2); N.bezierCurveTo(-ch + 0.6, -70, -wa, -68, -wa, -62); N.lineTo(wa, -62); N.bezierCurveTo(wa, -68, ch + turn - 0.6, -70, ch + turn, -74.5 + br * 0.2); N.bezierCurveTo(ch + 0.6 + turn, -78, sh - 1, -79, sh, SY + 5); N.bezierCurveTo(sh, -86, sh - 2, -88, 11, -89); N.bezierCurveTo(6, -90.6, 4.6, -93, headX + 4.3, -99); N.closePath(); B.j2 = N; }
  const BODY = B.j2 || B;
  { const g = ctx.createLinearGradient(-sh, 0, sh, 0); g.addColorStop(0, tone(skin, 0.16)); g.addColorStop(0.5, skin); g.addColorStop(1, tone(skin, -0.32)); ctx.fillStyle = g; ctx.fill(BODY); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.3; ctx.stroke(BODY); }
  ctx.save(); ctx.clip(BODY);
  { const g = ctx.createLinearGradient(0, -99, 0, -89); g.addColorStop(0, 'rgba(30,10,20,0.5)'); g.addColorStop(1, 'rgba(30,10,20,0)'); ctx.fillStyle = g; ctx.fillRect(-9, -99, 18, 10); }
  const cx = turn * 2.4;
  if (back) { ctx.strokeStyle = tone(skin, -0.42); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(0, -86); ctx.quadraticCurveTo(0.6, -76, 0, -64); ctx.moveTo(-10, -84); ctx.quadraticCurveTo(-5, -80, -6, -75); ctx.moveTo(10, -84); ctx.quadraticCurveTo(5, -80, 6, -75); ctx.stroke(); ctx.globalAlpha = 1; }
  else if (bare) { // bare chest: collar bones, chest and stomach modelled softly
    const dark = tone(skin, -0.42); ctx.strokeStyle = dark; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.4;
    ctx.beginPath(); ctx.moveTo(-10, -86.6); ctx.quadraticCurveTo(-4, -84.6, -1 + cx, -85); ctx.moveTo(11, -86.6); ctx.quadraticCurveTo(5, -84.6, 2 + cx, -85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-ch + 1.5, -76.5); ctx.quadraticCurveTo(-6, -72.4, -0.4 + cx, -75.4); ctx.moveTo(ch - 1, -76.5); ctx.quadraticCurveTo(7, -72.4, 0.8 + cx, -75.4); ctx.moveTo(0.2 + cx, -83); ctx.lineTo(0.2 + cx, -64); ctx.stroke();
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-4 + cx, -70.6 + i * 3.6); ctx.quadraticCurveTo(cx, -69.8 + i * 3.6, 4.4 + cx, -70.6 + i * 3.6); ctx.stroke(); }
    ctx.globalAlpha = 1; const hl = ctx.createRadialGradient(-6, -80, 0.5, -6, -80, 7); hl.addColorStop(0, 'rgba(230,245,255,0.3)'); hl.addColorStop(1, 'rgba(230,245,255,0)'); ctx.fillStyle = hl; ctx.fillRect(-14, -88, 16, 16);
  } else { // maroon tunic under a gold kavach
    ctx.beginPath(); ctx.moveTo(-6.4, -92); ctx.quadraticCurveTo(cx, -80, 6.8, -92); ctx.lineTo(22, -92); ctx.lineTo(22, -60); ctx.lineTo(-22, -60); ctx.lineTo(-22, -92); ctx.closePath(); const g = ctx.createLinearGradient(-sh, 0, sh, 0); g.addColorStop(0, tone(c.shirt, 0.16)); g.addColorStop(0.5, c.shirt); g.addColorStop(1, tone(c.shirt, -0.4)); ctx.fillStyle = g; ctx.fill();
    const A = new Path2D(); A.moveTo(-8.6, -87.5); A.quadraticCurveTo(cx, -76.6, 9, -87.5); A.quadraticCurveTo(ch - 1.4, -82, ch + turn - 1.2, -75); A.bezierCurveTo(ch - 2, -70, wa - 0.4, -68, wa - 0.4, -62); A.lineTo(-wa + 0.4, -62); A.bezierCurveTo(-wa + 0.4, -68, -ch + 2, -70, -ch + 1.2, -75); A.quadraticCurveTo(-ch + 1.4, -82, -8.6, -87.5); A.closePath();
    ctx.fillStyle = bh ? silver(ctx, -ch, ch) : gold(ctx, -ch, ch); ctx.fill(A); ctx.save(); ctx.clip(A); ctx.strokeStyle = 'rgba(105,58,8,0.65)'; ctx.lineWidth = 0.34;
    for (let r = 0; r < 5; r++) for (let i = -7; i <= 7; i++) { const sx = i * 2.2 + (r % 2) * 1.1 + cx, sy = -71.4 + r * 2.3; ctx.beginPath(); ctx.arc(sx, sy, 1.25, 0, Math.PI); ctx.stroke(); }
    ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-ch, -75.5); ctx.quadraticCurveTo(-6, -70.4, cx, -73.6); ctx.quadraticCurveTo(7, -70.4, ch + 1, -75.5); ctx.stroke(); ctx.strokeStyle = 'rgba(255,248,205,0.75)'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(-ch, -76.1); ctx.quadraticCurveTo(-6, -71, cx, -74.2); ctx.quadraticCurveTo(7, -71, ch + 1, -76.1); ctx.stroke();
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(cx, -77.2); ctx.rotate((i * TAU) / 8); ctx.fillStyle = 'rgba(150,84,14,0.55)'; ctx.beginPath(); ctx.ellipse(0, -2.3, 0.65, 1.6, 0, 0, TAU); ctx.fill(); ctx.restore(); } gem(ctx, cx, -77.2, 1.3, '#c0182a'); ctx.restore(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.45; ctx.stroke(A);
  }
  // cloth over the left shoulder, across the chest
  const D = new Path2D(); D.moveTo(-sh - 1, SY + 1); D.lineTo(-7, SY - 2); D.bezierCurveTo(-3, -80, 5, -72, wa + 1, -66); D.lineTo(wa + 1, -60); D.bezierCurveTo(2, -66, -9, -73, -sh - 1, SY + 7); D.closePath();
  if (bare && !noScarf) { const g = ctx.createLinearGradient(-sh, 0, sh, 0); g.addColorStop(0, tone(cloth, 0.2)); g.addColorStop(1, tone(cloth, -0.3)); ctx.fillStyle = g; ctx.fill(D); ctx.save(); ctx.clip(D); for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? tone(cloth, -0.4) : tone(cloth, 0.35); ctx.lineWidth = 0.42; ctx.beginPath(); ctx.moveTo(-sh + i * 1.5, SY - 1); ctx.bezierCurveTo(-8 + i * 1.3, -78 + i * 0.4, 1, -72 + i, 13, -65.5 + i * 0.8); ctx.stroke(); } ctx.restore(); ctx.strokeStyle = '#f7d774'; ctx.lineWidth = 0.7; ctx.stroke(D); }
  ctx.restore();
  // necklaces and, for Krishna, the vaijayanti garland
  if ((ram || rishi || shiv) && !back) { ctx.strokeStyle = '#fbf4e2'; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.moveTo(-sh + 3.6, SY + 0.6); ctx.bezierCurveTo(-4, -79, 4 + cx, -70, wa - 0.6, -63); ctx.stroke(); ctx.strokeStyle = 'rgba(120,100,70,0.5)'; ctx.lineWidth = 0.18; ctx.stroke(); } // janeu (sacred thread)
  if (back) { /* the mala hangs in front */ } else if (rishi || shiv) beads(ctx, hang(-6.6, 7.4 + turn, SY - 1.2, 22, 30, turn * 1.2), 0.8, ['#6a2e14', '#7d3a1a', '#5a2410']); // rudraksha mala
  else if (shr) beads(ctx, hang(-5, 5.6 + turn, SY - 1.4, 7.6, 17, turn), 0.62, ['#6a2e14', '#7d3a1a']); // one plain string
  else { beads(ctx, hang(-5.4, 6 + turn, SY - 1.4, 6.4, 17, turn), 0.55, ['#ffe08a', '#e2a62e']); gem(ctx, cx * 0.9 + 0.3, SY + 6.3, 1.2, ram ? '#c0182a' : '#1f8a5b'); }
  // waist sash and belt
  { const sw = fl * 0.8; for (const [px, len, w] of back ? [] : [[-3.4, 25, 3.2], [-6, 20, 2.8]]) { const S = new Path2D(); S.moveTo(px - w / 2 + cx, -62); S.lineTo(px + w / 2 + cx, -62); S.quadraticCurveTo(px + w + cx, -50, px + w * 0.9 + sw + cx, -62 + len); S.lineTo(px - w * 0.8 + sw + cx, -61 + len); S.quadraticCurveTo(px - w * 0.8 + cx, -50, px - w / 2 + cx, -62); ctx.fillStyle = tone(c.accent, w > 3 ? 0.08 : -0.2); ctx.fill(S); ctx.strokeStyle = tone(c.accent, -0.55); ctx.lineWidth = 0.26; ctx.stroke(S); ctx.strokeStyle = shr ? tone(c.accent, 0.35) : '#f3cf63'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(px + w * 0.9 + sw + cx, -64 + len); ctx.lineTo(px - w * 0.8 + sw + cx, -63 + len); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-wa - 0.8, -67); ctx.quadraticCurveTo(cx, -64.4, wa + 0.8, -67); ctx.lineTo(wa + 1.3, -60.4); ctx.quadraticCurveTo(cx, -57.6, -wa - 1.3, -60.4); ctx.closePath(); const g = ctx.createLinearGradient(-wa, 0, wa, 0); g.addColorStop(0, tone(c.accent, 0.2)); g.addColorStop(1, tone(c.accent, -0.4)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = tone(c.accent, -0.6); ctx.lineWidth = 0.3; ctx.stroke();
    if (val || noScarf) { ctx.lineCap = 'round'; for (const [o, col, w] of [[0, '#5b3a21', 1.5], [-0.15, '#a9824e', 0.8]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-wa - 1, -64.4 + o); ctx.quadraticCurveTo(cx, -61.8 + o, wa + 1, -64.4 + o); ctx.stroke(); } } // a plain cord
    else { ctx.beginPath(); ctx.moveTo(-wa - 1, -64.8); ctx.quadraticCurveTo(cx, -62.2, wa + 1, -64.8); ctx.strokeStyle = gold(ctx, -wa, wa); ctx.lineWidth = 2.1; ctx.lineCap = 'butt'; ctx.stroke(); ctx.lineCap = 'round'; ctx.fillStyle = gold(ctx, cx - 2.4, cx + 2.4); ctx.beginPath(); ctx.arc(cx, -63.4, 2.4, 0, TAU); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.3; ctx.stroke(); gem(ctx, cx, -63.4, 1.2, '#c0182a'); } }

  if (kr) beads(ctx, hang(-8.6, 9 + turn, SY - 0.6, 33, 42, turn * 1.6), 1.12, ['#ff9b21', '#fff4d8', '#ffb43a', '#4c9a3f', '#f36d1f']);
  if (ram) { beads(ctx, hang(-8.2, 8.6 + turn, SY - 0.6, 30, 40, turn * 1.6), 1.05, ['#fff6e6', '#e8313a', '#fff6e6', '#ffd24a']); beads(ctx, hang(-7, 7.6 + turn, SY - 1, 13, 20, turn), 0.6, ['#fffaf0', '#f2e6cc']); } // flower garland and a string of pearls

  if (shiv) vasuki(ctx, turn, SY, t);
  // ----- arms -----
  const grab = Math.sin(t * 3.1), target = (s, arm) => {
    if (arm === 'pothi') return { x: s * 11.5 + turn * 3, y: -67 + Math.sin(t * 1.5) * 0.3 }; // both hands under the open palm-leaf book
    if (po.held === 'pothi' && s < 0) return { x: -11.5 + turn * 2, y: -68 }; // the tied bundle, held against the side
    if (arm === 'reach') return s > 0 ? { x: 29 + grab * 2, y: -97 + Math.sin(t * 2.3) * 3 } : { x: turn ? 17 - grab * 2 : -29, y: -90 + Math.cos(t * 2.3) * 2.6 };
    if (arm === 'lift') return { x: s * 12.5 + turn * 2, y: -121 + Math.sin(t * 2.4) * 0.6 }; // both hands up, holding the wheel over the head
    if (arm === 'strike' && s > 0) return CANE(clamp(po.swing || 0, 0, 1)); // the king's cane (dk-10)
    if (arm === 'back') return { x: s * 12.2 + turn, y: s > 0 ? -66 : -71 + Math.sin(t * 9) * 0.5 }; // both hands go to the hurting back (dk-10)
    if (arm === 'dance') { const q = Math.sin((po.beat ?? t * 4.4)) * 0.5 + 0.5, up = s > 0 ? q : 1 - q; return { x: s * mix(27, 22, up) + turn, y: mix(-82, -114, up) }; }
    if (arm === 'cheek') return s > 0 ? { x: 13.2 + turn, y: -99 } : { x: -(sh - 1) + turn, y: -54 }; // asleep, the head on one hand
    if (arm === 'eat') { const q = Math.max(0, Math.sin(t * 5.2)); return s > 0 ? { x: mix(17, 9, q) + turn, y: mix(-82, -96, q) } : { x: 7 + turn, y: -76 }; } // from the leaf to the mouth
    if (arm === 'tip') return { x: (s > 0 ? 30 : 12) + turn, y: mix(-90, -84, clamp(po.tip || 0, 0, 1)) }; // empties the basket in front of him
    if (arm === 'hip') return s > 0 ? { x: 13 + turn, y: -119 } : { x: -13 + turn, y: -66 };
    if (arm === 'carry') return s > 0 ? { x: 13.4 + turn, y: -119 } : { x: -(sh + 1.6) + turn, y: -50.6 + br * 0.3 }; // one hand steadies the basket on the head
    if (po.held === 'trishul' && s > 0) return { x: 20.6 + turn * 2, y: -76 };
    if (po.held === 'reins' && s < 0) return { x: 3, y: -65 };
    if (arm === 'aim') return s > 0 ? { x: 35, y: -92 } : { x: 6.4, y: -94.4 };
    if (arm === 'head') return { x: s * 11.5 + turn * (s > 0 ? 1.4 : 0), y: -101 };
    if (arm === 'abhay' && s < 0) return { x: -20.5, y: -87 + Math.sin(t * 1.6) * 0.4 };
    if (arm === 'give' && s > 0) return { x: 25, y: -71 + Math.sin(t * 2) * 0.6 };
    if (arm === 'pranam') return j2 ? { x: turn * 5 + s * 1.5, y: -76 + Math.sin(t * 1.6) * 0.25 } : { x: s * (turn ? 0.55 : 1.7) + turn * 10, y: -76.5 + Math.sin(t * 1.6) * 0.25 };
    if (po.held === 'flute' && s > 0) return { x: 13 + turn, y: -66 };
    return { x: s * (sh + 1.6) + turn, y: -50.6 + br * 0.3 };
  };
  const arms = [-1, 1].map((s) => { const a = target(s, 'down'), b = target(s, T), S0 = { x: s * (sh - (j2 ? 4.4 : 2.9)), y: SY + (j2 ? 4 : 3.6) }; return { s, S0, ...elbow(S0.x, S0.y, mix(a.x, b.x, aT), mix(a.y, b.y, aT), T === 'pranam' ? mix(18.6, 15.6, aT) : 18.6, T === 'pranam' ? mix(16.8, 14.6, aT) : 16.8, s, T === 'head') }; });
  const joined = (a) => { if (j2) { ctx.save(); ctx.translate(turn * 5, a.h.y); ctx.scale(1.12, 1.12); palm(ctx, (a.h.x - turn * 5 - a.s * 1.5) / 1.12, 0, a.s, clamp(aT, 0, 1), skin, a.s > 0 && turn ? 0.8 : 1); ctx.restore(); return; } ctx.save(); ctx.translate(a.h.x, a.h.y); ctx.scale(1.15, 1.15); namaste(ctx, 0, 0, a.s, clamp(aT, 0, 1), skin, turn); ctx.restore(); };
  const drape = () => { // the uttariya lies over the left shoulder, on top of the joint
    const Q = new Path2D(); Q.moveTo(-6.4, SY - 2.6); Q.bezierCurveTo(-11, SY - 3, -sh + 1, SY - 2.2, -sh - 0.6, SY + 3); Q.quadraticCurveTo(-sh - 1.4, SY + 7, -sh + 0.2, SY + 10); Q.bezierCurveTo(-sh + 4, SY + 7, -11, SY + 8, -8.6, SY + 10.4); Q.bezierCurveTo(-6, SY + 7, -4, SY + 3, -6.4, SY - 2.6); Q.closePath();
    const g = ctx.createLinearGradient(-sh - 1, SY, -5, SY + 8); g.addColorStop(0, tone(cloth, -0.12)); g.addColorStop(0.45, tone(cloth, 0.22)); g.addColorStop(1, tone(cloth, -0.05)); ctx.fillStyle = g; ctx.fill(Q);
    ctx.save(); ctx.clip(Q); for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? tone(cloth, -0.4) : tone(cloth, 0.35); ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-sh - 1 + i * 0.5, SY + 9 - i * 0.2); ctx.bezierCurveTo(-sh + 1 + i * 0.9, SY - 1 + i * 0.9, -10 + i * 0.5, SY - 3 + i * 1.3, -5, SY - 2 + i * 2); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = tone(cloth, -0.6); ctx.lineWidth = 0.28; ctx.stroke(Q); };
  const drawArm = (a) => {
    const w = a.h, fa = Math.atan2(w.y - a.e.y, w.x - a.e.x), s = a.s, fluteHand = po.held === 'flute' && s > 0 && T !== 'pranam', bow = T === 'aim';
    const ha = T === 'dance' ? -Math.PI / 2 + s * 0.35 : T === 'cheek' && s > 0 ? -Math.PI / 2 - 0.25 : T === 'back' ? Math.PI / 2 + s * 0.9 : T === 'eat' ? (s > 0 ? -2.2 : 0.1) : T === 'tip' ? 0.3 : (T === 'carry' && s > 0) || (T === 'lift' && po.held === 'basket') ? -Math.PI / 2 - s * 0.35 : T === 'strike' && s > 0 ? CANE(clamp(po.swing || 0, 0, 1)).a + 1.35 : po.held === 'trishul' && s > 0 ? -0.12 : po.held === 'reins' && s < 0 ? 0.25 : T === 'pothi' || (po.held === 'pothi' && s < 0) ? (s < 0 ? -0.2 : Math.PI + 0.2) : T === 'pranam' ? -Math.PI / 2 - s * 0.06 : T === 'head' ? -Math.PI / 2 - s * 0.45 : T === 'abhay' && s < 0 ? -Math.PI / 2 : T === 'give' && s > 0 ? 0.05 : T === 'reach' ? fa * 0.7 - 0.15 : bow ? (s > 0 ? -0.1 : 0.15) : fluteHand ? -0.35 : Math.PI / 2 + (fa - Math.PI / 2) * 0.4;
    const grip = (T === 'strike' && s > 0) || (po.held === 'trishul' && s > 0) || (T === 'carry' && s > 0) || (po.held === 'reins' && s < 0);
    const mode = T === 'dance' ? 'flat' : T === 'tip' || grip ? 'hold' : T === 'pothi' || (po.held === 'pothi' && s < 0) ? 'hold' : T === 'lift' || po.held === 'wheel' || (j2 && po.held === 'bow' && T === 'down' && s < 0) ? 'hold' : T === 'pranam' || (T === 'give' && s > 0) || (T === 'abhay' && s < 0) ? 'flat' : bow || fluteHand || (T === 'reach' && grab * s > 0.1) ? 'hold' : 'soft';
    const sk = tone(skin, s > 0 ? -0.07 : 0.03);
    if (T === 'pranam') { if (!j2 && (s > 0 || !turn)) joined(a); } else if (!j2) { ctx.save(); ctx.translate(w.x, w.y); ctx.scale(1.18, 1.18); ctx.translate(-w.x, -w.y); hand(ctx, w.x, w.y, ha, s, sk, mode); ctx.restore(); }
    if (j2) { // one shape with the chest; ornaments follow the limb
      const P = drawLimb(ctx, a.S0, a.e, w, s, 9.6, skin, -sh, sh, T === 'down' || !front ? null : BODY);
      if (T !== 'pranam') { ctx.save(); ctx.translate(w.x, w.y); ctx.scale(1.3, 1.3); hand(ctx, 0, 0, ha, s, tone(skin, s > 0 ? -0.2 : 0.06), mode); ctx.restore(); }
      if (plain) for (const q of shr ? [0.92] : [0.3, 0.9]) ringOn(ctx, P, q, 9.6, 1, (r) => beadRing(ctx, r)); else { ringOn(ctx, P, 0.27, 9.6, 2.5, (r, h) => goldRing(ctx, r, h, true)); ringOn(ctx, P, 0.92, 9.6, 2.6, (r, h) => goldRing(ctx, r, h, false)); }
      if (s < 0 && !noScarf) drape(); return; }
    const q3 = (k2) => { const q = 1 - k2, ax = a.e.x * 1.7 - (a.S0.x + w.x) * 0.35, ay = a.e.y * 1.7 - (a.S0.y + w.y) * 0.35; return { x: q * q * a.S0.x + 2 * q * k2 * ax + k2 * k2 * w.x, y: q * q * a.S0.y + 2 * q * k2 * ay + k2 * k2 * w.y }; };
    ctx.fillStyle = tone(skin, s < 0 ? 0.06 : -0.17); ctx.beginPath(); ctx.arc(a.S0.x, a.S0.y, 4.3, 0, TAU); ctx.fill();
    limb(ctx, [a.S0, a.e, w], 8.4, 3.9, skin);
    ctx.strokeStyle = 'rgba(40,15,20,0.2)'; ctx.lineWidth = 0.5; { const p = q3(0.2), r = q3(0.42); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + r.x) / 2 + s, (p.y + r.y) / 2, r.x, r.y); ctx.stroke(); } // biceps
    const cuff = (k0, k1, w0, w1) => { const p = q3(k0), r = q3(k1), dx = r.x - p.x, dy = r.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; ctx.beginPath(); ctx.moveTo(p.x + nx * w0, p.y + ny * w0); ctx.lineTo(r.x + nx * w1, r.y + ny * w1); ctx.lineTo(r.x - nx * w1, r.y - ny * w1); ctx.lineTo(p.x - nx * w0, p.y - ny * w0); ctx.closePath(); const g = ctx.createLinearGradient(p.x + nx * w0, p.y + ny * w0, p.x - nx * w0, p.y - ny * w0); g.addColorStop(0, '#a86a14'); g.addColorStop(0.3, '#f0c046'); g.addColorStop(0.45, '#fff0a8'); g.addColorStop(0.7, '#e2a62e'); g.addColorStop(1, '#8a5210'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.3; ctx.stroke(); return { x: (p.x + r.x) / 2, y: (p.y + r.y) / 2 }; };
    if (!bare) { // short sleeve and shoulder plate
      const e = q3(0.24), m = q3(0.12); limb(ctx, [a.S0, m, e], 9.4, 9, c.shirt); ctx.save(); ctx.translate(a.S0.x, a.S0.y); ctx.rotate(Math.atan2(e.y - a.S0.y, e.x - a.S0.x) - Math.PI / 2); for (let i = 1; i >= 0; i--) { ctx.fillStyle = gold(ctx, -6, 6); ctx.beginPath(); ctx.moveTo(-5.7, -1 + i * 2.8); ctx.quadraticCurveTo(-5.4, -6 + i * 2.8, 0, -6 + i * 2.8); ctx.quadraticCurveTo(5.4, -6 + i * 2.8, 5.7, -1 + i * 2.8); ctx.quadraticCurveTo(0, 2.8 + i * 2.8, -5.7, -1 + i * 2.8); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.32; ctx.stroke(); } gem(ctx, 0, -2.6, 0.9, '#c0182a'); ctx.restore();
      cuff(0.7, 0.96, 3.2, 2.5); ctx.strokeStyle = c.accent; ctx.lineWidth = 0.7; for (const q of [0.76, 0.9]) { const p = q3(q), r = q3(q + 0.01), l = Math.hypot(r.x - p.x, r.y - p.y) || 1, nx = -(r.y - p.y) / l * 2.6, ny = (r.x - p.x) / l * 2.6; ctx.beginPath(); ctx.moveTo(p.x + nx, p.y + ny); ctx.lineTo(p.x - nx, p.y - ny); ctx.stroke(); }
    } else if (rishi) { for (const q of [0.3, 0.9]) { const p = q3(q), r2 = q3(q + 0.04); beads(ctx, Array.from({ length: 5 }, (_, i) => [mix(p.x, r2.x, 0.5) + (i - 2) * 0.9, mix(p.y, r2.y, 0.5) + Math.abs(i - 2) * 0.2]), 0.55, ['#6a2e14', '#5a2410']); } } // rudraksha bands
    else { const g1 = cuff(0.28, 0.37, 4.2, 4.1); gem(ctx, g1.x, g1.y, 1, '#c0182a'); cuff(0.86, 0.96, 2.6, 2.4); }
  };
  const flute = () => { const h = arms[1].h; ctx.save(); ctx.translate(h.x + 2.6, h.y - 1.4); ctx.rotate(-0.95); const g = ctx.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, '#f0cf86'); g.addColorStop(0.5, '#c48a3c'); g.addColorStop(1, '#7a4d1c'); ctx.fillStyle = g; ctx.strokeStyle = '#4e2c0c'; ctx.lineWidth = 0.26; ctx.beginPath(); ctx.roundRect(-15, -0.95, 32, 1.9, 0.9); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a1f08'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(4 + i * 2, -0.2, 0.36, 0, TAU); ctx.fill(); } ctx.fillStyle = '#c0182a'; for (const q of [-13.5, 15]) ctx.fillRect(q, -1.05, 1.1, 2.1); ctx.strokeStyle = '#c0182a'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-13, 0.9); ctx.quadraticCurveTo(-15 + sway, 4, -17.4 + sway, 5); ctx.stroke(); ctx.restore();
    ctx.fillStyle = tone(skin, -0.02); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.24; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(h.x + 2 + i * 0.86, h.y - 0.4 - i * 1.15); ctx.rotate(0.62); ctx.beginPath(); ctx.roundRect(-2.2, -0.62, 4.4, 1.25, 0.6); ctx.fill(); ctx.stroke(); ctx.restore(); } };
  const gandiva = () => { if (po.held !== 'bow' && po.held !== 'bowdrop') return; const drop = po.held === 'bowdrop' ? clamp((po.lt || 0) / 0.7, 0, 1) : 0, h = drop ? { x: -sh - 1.6 + turn, y: -50.6 } : arms[0].h, R = 46, bx = h.x + (j2 && !drop ? -4.6 : 1.5), by = h.y + (j2 && !drop ? 5 : 0); ctx.save(); ctx.lineCap = 'round';
    if (drop) { const e = drop * drop * (3 - 2 * drop); ctx.globalAlpha = 1 - e * 0.85; ctx.translate(bx - 6 * e, by + 34 * e); ctx.rotate(-1.25 * e); ctx.translate(-bx, -by); } // bowdrop (dk-07): Bhishma lays the bow down // Gandiva, held low in the left hand
    const lb = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx - 3, by - R); ctx.bezierCurveTo(bx + 4, by - R + 8, bx + 7, by - 20, bx + 4, by); ctx.bezierCurveTo(bx + 7, by + 20, bx + 4, by + R - 8, bx - 3, by + R); ctx.stroke(); };
    lb(2.8, '#3a1c0a'); lb(2.1, '#8f5620'); lb(0.7, '#f0c046'); ctx.strokeStyle = '#f4e8c8'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(bx - 3, by - R); ctx.lineTo(bx - 3, by + R); ctx.stroke();
    for (const q of [-30, -14, 14, 30]) { ctx.fillStyle = '#f0c046'; ctx.beginPath(); ctx.ellipse(bx + (Math.abs(q) > 20 ? 3.2 : 5.6), by + q, 1.7, 1, 0, 0, TAU); ctx.fill(); } ctx.restore(); };
  gandiva();
  const front = T !== 'down' && !(val && ['give', 'pothi', 'abhay'].includes(T));  // Valmiki's beard falls over his arms
  const order = T === 'aim' || T === 'pranam' || (T === 'reach' && turn) ? [arms[1], arms[0]] : arms;
  const book = () => { if (T === 'pothi') pothi(ctx, turn * 3, -69.5, true, t, skin, arms); else if (po.held === 'pothi' && T !== 'pranam') pothi(ctx, -9 + turn * 2, -71, false, t, skin, arms); };
  if (!front) { order.forEach(drawArm); if (po.held === 'flute') flute(); if (val) book(); }

  // ----- head -----
  if (po.held === 'wheel') { const hL = arms[0].h, hR = arms[1].h, mx2 = (hL.x + hR.x) / 2, my = (hL.y + hR.y) / 2, sp = Math.abs(hR.x - hL.x) / 2; // gripped at the rim by both hands
    const up = clamp(((po.armT ?? 1) - 0.25) / 0.5, 0, 1), side = 2 * up * up * (3 - 2 * up) - 1; // raised: over the hands; lowered: hanging below them, resting on the ground
    brokenWheel(ctx, mx2, my - side * Math.sqrt(Math.max(0, 31 * 31 - sp * sp)) + 0.5 * side, 31, 0.15 + Math.sin(t * 1.1) * 0.03); }
  if (T === 'aim') drawArm(arms[1]);
  ctx.save(); headSpace(); if (back) { valBack(ctx, c, t, sway, jataLow); ctx.restore(); ctx.restore(); return { u, P: { headR: 12, headY: -106 }, top: y - 128 * u, headY: y - 106 * u, headR: 12 * u }; }
  drawFace(ctx, c, po, f, turn, 0);
  const fx = turn * 3.5;
  if (old) { // old age: forehead lines, crow's feet, then the long white beard with a moustache that leaves the lips free
    const white = c.hairColor, o = clamp(po.talk || 0, 0, 1) * 1.9, X = fx;
    ctx.strokeStyle = tone(skin, -0.45); ctx.globalAlpha = 0.75; ctx.lineWidth = 0.3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X - 4.6 + i * 0.4, -6 - i * 1.15); ctx.quadraticCurveTo(X, -6.8 - i * 1.15, X + 4.4 - i * 0.4, -6 - i * 1.15); ctx.stroke(); }
    for (const sd of val && turn ? [-1] : [-1, 1]) for (let i = 0; i < 2; i++) { const ex = X + sd * 7.4; ctx.beginPath(); ctx.moveTo(ex, -1.2 + i * 1.2); ctx.lineTo(ex + sd * 1.6, -1.8 + i * 1.6); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (val && f.wet) tears(ctx, X, turn, t, f);
    if (val) valBeard(ctx, X, turn, o, sway, white, (f.curve || 0) > 0.5 ? 0.9 : 0); else { const by = 9.2 + o; { const F = new Path2D(); F.moveTo(-8.8 + turn, 2); F.bezierCurveTo(-7.4 + turn, 6, X - 5, 7.6, X - 3.4, 9 + o * 0.4); F.quadraticCurveTo(X, by + 1.4, X + 3.2, 9 + o * 0.4); F.bezierCurveTo(X + 4.6, 7.6, 8 + turn, 6, 9 + turn * 0.6, 2); F.bezierCurveTo(10.6 + turn * 0.6, 13, X + 7.4, 23, X + 3 + sway, by + 24); F.lineTo(X - 3 + sway, by + 24); F.bezierCurveTo(X - 8.4, 23, -10.2 + turn, 13, -8.8 + turn, 2); F.closePath(); ctx.fillStyle = white; ctx.fill(F); ctx.strokeStyle = 'rgba(120,110,100,0.5)'; ctx.lineWidth = 0.25; ctx.stroke(F); }
    for (let i = -4; i <= 4; i++) { const q = i / 4, xx = X * 1.05 + q * 6.8, ln = 31 - Math.abs(i) * 2.8; lock(ctx, [xx - 0.6, by + 1.6 - q * q * 3, xx - 2.6, by + 7, xx - 1.6 - q + sway, by + 15, X + q * 3 - 1 + sway * 1.6, by + ln * 0.86], [xx + 0.6, by + 1.6 - q * q * 3, xx + 2.6, by + 7, xx + 1.4 - q + sway, by + 15, X + q * 3 + 1 + sway * 1.6, by + ln * 0.84], white, 7, 400 + i * 7); }
    lock(ctx, [-6.6 + turn * 1.4, 1, -7.4 + turn, 5, -6 + turn, 9, X - 5.4, 14], [-9.4 + turn, 0, -10 + turn, 6, -8.6 + turn, 11, X - 7.6, 15], white, 10, 460); lock(ctx, [8 + turn * 0.6, 1, 8.4 + turn * 0.6, 5, 7.4 + turn, 9, X + 4, 14], [9.6 + turn * 0.4, 0, 10 + turn * 0.4, 6, 9 + turn * 0.6, 11, X + 6, 15], white, 8, 470);
    const up = (f.curve || 0) > 0.5 ? (val ? 2.6 : 0.9) : 0; for (const s of [-1, 1]) lock(ctx, [X * 1.1, 5.5, X + s * 1.8, 5.1 - up * 0.3, X + s * 3.8, 5.9 - up * 0.4, X + s * 5.4, 9.6 - up], [X * 1.1, 6.3, X + s * 1.6, 6.3, X + s * 3.2, 7.2, X + s * 4.4, 9.9 - up], white, 6, 480 + s); } // short moustache: the lips and the smile stay visible
  }
  if (has(c, 'mustache')) { const dr = f.curve < 0 ? 3.6 : 0.6; for (const s of [-1, 1]) lock(ctx, [fx * 1.1, 5.75, fx + s * 1.6, 5.4, fx + s * 3.4 * (s > 0 ? 1 - turn * 0.15 : 1), 6.5, fx + s * 4.9 * (s > 0 ? 1 - turn * 0.2 : 1), 5.1 + dr], [fx * 1.1, 6.75, fx + s * 1.5, 7, fx + s * 3.8 * (s > 0 ? 1 - turn * 0.15 : 1), 7.7, fx + s * 5.2 * (s > 0 ? 1 - turn * 0.2 : 1), 5 + dr], c.hairColor, 6, 300 + s); }
  if (val) { ctx.fillStyle = '#e9c98a'; ctx.beginPath(); ctx.ellipse(fx * 1.02, -4.9, 1.05, 1.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#c0232c'; ctx.beginPath(); ctx.arc(fx * 1.03, -4.5, 0.5, 0, TAU); ctx.fill(); } // one drop of sandal paste
  else if (rishi) { ctx.strokeStyle = 'rgba(250,246,236,0.95)'; ctx.lineWidth = 0.55; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx - 4.4, -7.6 + i * 1.1); ctx.quadraticCurveTo(fx, -8.2 + i * 1.1, fx + 4.4, -7.6 + i * 1.1); ctx.stroke(); } ctx.fillStyle = '#c0232c'; ctx.beginPath(); ctx.arc(fx * 1.02, -6.5, 0.55, 0, TAU); ctx.fill(); } // tripundra
  else if (kr || ram) { ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 0.62; ctx.beginPath(); ctx.moveTo(fx * 1.02 - 0.9, -7); ctx.bezierCurveTo(fx * 1.02 - 0.8, -4, fx * 1.04 - 0.5, -2.2, fx * 1.05, -2); ctx.bezierCurveTo(fx * 1.04 + 0.5, -2.2, fx * 1.02 + 0.8, -4, fx * 1.02 + 0.9, -7); ctx.stroke(); ctx.strokeStyle = '#c8321e'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(fx * 1.02, -6.8); ctx.lineTo(fx * 1.04, -3); ctx.stroke(); }
  else if (shr) { ctx.strokeStyle = 'rgba(250,246,236,0.6)'; ctx.lineWidth = 0.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fx - 3.6, -6.6 + i); ctx.quadraticCurveTo(fx, -7.1 + i, fx + 3.6, -6.6 + i); ctx.stroke(); } } // a trace of ash: the only hint
  else if (shiv) { /* shivHead draws it */ }
  else { ctx.fillStyle = '#c0232c'; ctx.beginPath(); ctx.moveTo(fx * 1.02 - 0.42, -2.6); ctx.quadraticCurveTo(fx * 1.02 - 0.7, -4.4, fx * 1.02, -6.6); ctx.quadraticCurveTo(fx * 1.02 + 0.7, -4.4, fx * 1.02 + 0.42, -2.6); ctx.closePath(); ctx.fill(); }
  // hair at the temples, falling in front of the ear
  lock(ctx, [-6.6 + turn * 1.4, -8, -8 + turn * 1.2, -4, -7.6 + turn, 0, -8.6 + turn * 0.8, 5 + curl], [-10, -8, -11.4, -3, -10.8, 2, -11.2 + turn * 0.5, 6 + curl], c.hairColor, 12, 330);
  lock(ctx, [7.4 + turn * 0.6, -8, 8.4 + turn * 0.4, -4, 8 + turn * 0.5, 0, 8.6 + turn * 0.4, 3.6 + curl], [10, -8, 11, -3, 10.2, 1, 10.6 - turn * 0.3, 4.6 + curl], c.hairColor, 9, 350);
  for (const sd of turn > 0.2 ? [-1] : [-1, 1]) { const ex = sd * 8.7 + turn * 1.5, dg = Math.sin(t * 2.1) * 0.25; if (plain) { beads(ctx, [[ex + dg, 6.4]], 0.95, ['#6a2e14']); continue; } ctx.strokeStyle = gold(ctx, ex - 2, ex + 2); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(ex + dg, 5.9, 1.65, 0, TAU); ctx.stroke(); gem(ctx, ex + dg, 7.8, 0.65, '#c0182a'); }
  if (kr) feather(ctx, 2.6 + turn * 2.4, -11.5, 0.32 + Math.sin(t * 1.3) * 0.05 + wind * 0.02, 20);
  if (val) jataLow(ctx, turn, c.hairColor, t); else if (shr) headCloth(ctx, turn, c.cloth, t); else if (rishi || shiv) { jata(ctx, turn, c.hairColor, t); if (shiv) shivHead(ctx, turn, fx, t); } else { if (has(c, 'yam')) yamHorns(ctx, turn); crown(ctx, turn, kr ? 1.5 : bh ? 0.5 : ram ? 7.5 : c.crown ?? 6, t); }
  ctx.restore();
  if (po.held === 'basket' && T === 'tip') { const q = clamp(po.tip || 0, 0, 1); ctx.save(); ctx.translate(23 + turn, -80); ctx.rotate(q * 1.95); mudBasket(ctx, 0, 6, t, 1, po.full ?? 1); ctx.restore(); arms.forEach((a) => { ctx.save(); ctx.translate(a.h.x, a.h.y); ctx.scale(1.3, 1.3); hand(ctx, 0, 0, 0.3, a.s, tone(skin, a.s > 0 ? -0.2 : 0.06), 'hold'); ctx.restore(); }); }
  else if (po.held === 'pittu' && T === 'eat') { pittuLeaf(ctx, 9 + turn, -78, t, 0.95, po.left ?? 1); drawArm(arms[1]); }
  else if (po.held === 'basket') mudBasket(ctx, headX * 0.9 + turn * 0.6, -119 + br * 0.5, t, 1, po.full ?? 1);
  if (T === 'strike') cane(ctx, { x: arms[1].h.x + 1, y: arms[1].h.y }, CANE(clamp(po.swing || 0, 0, 1)).a);

  if (T === 'aim') { // the bow, string and arrow, then the drawing arm
    const h = arms[1].h, d = arms[0].h, gx = h.x + 5, gy = h.y, R = 35, tx = gx - 13, pull = aT > 0.7; ctx.lineCap = 'round';
    const limbB = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx - 2, gy - R); ctx.bezierCurveTo(tx + 1, gy - R + 5, gx + 3.6, gy - 16, gx, gy); ctx.bezierCurveTo(gx + 3.6, gy + 16, tx + 1, gy + R - 5, tx - 2, gy + R); ctx.stroke(); };
    limbB(2.5, '#3a1c0a'); limbB(1.9, '#8f5620'); limbB(0.6, '#e6b45c'); ctx.strokeStyle = '#f4e8c8'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(tx - 2, gy - R); ctx.lineTo(pull ? d.x + 3.4 : tx - 2, pull ? d.y : gy); ctx.lineTo(tx - 2, gy + R); ctx.stroke();
    for (const q of [-19, -9, 9, 19]) { ctx.fillStyle = '#f0c046'; ctx.beginPath(); ctx.ellipse(gx + (Math.abs(q) > 10 ? -0.2 : 1), gy + q, 1.6, 0.9, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(d.x + 3, d.y); ctx.rotate(Math.atan2(gy - d.y, gx - d.x)); const L = gx - d.x + 7; ctx.strokeStyle = '#7a4a1c'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.fillStyle = '#dfe6ee'; ctx.strokeStyle = '#4a5360'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(L + 4, 0); ctx.lineTo(L - 0.6, -1.5); ctx.lineTo(L + 0.4, 0); ctx.lineTo(L - 0.6, 1.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0232c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0.4, 0); ctx.lineTo(1, s * 1.5); ctx.lineTo(5, s * 1.3); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.fillStyle = tone(skin, -0.05); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.24; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(gx - 2.1, gy - 2.4 + i * 1.35, 3.8, 1.3, 0.6); ctx.fill(); ctx.stroke(); }
    drawArm(arms[0]);
  } else if (front) { if (T === 'back') { const q = new Path2D(); q.rect(-90, -160, 180, 200); q.moveTo(-ch + 0.4, -80); q.lineTo(-wa - 0.4, -67); q.lineTo(-wa - 1.2, -56); q.lineTo(wa + 1.2, -56); q.lineTo(wa + 0.4, -67); q.lineTo(ch + turn - 0.4, -80); q.closePath(); ctx.save(); ctx.clip(q, 'evenodd'); order.forEach(drawArm); ctx.restore(); } else order.forEach(drawArm); if (T === 'pranam' && j2) { joined(arms[1]); joined(arms[0]); } else if (T === 'pranam' && turn) joined(arms[0]); if (po.held === 'flute' && T !== 'pranam') flute(); if (val) book(); }
  ctx.restore();
  return { u, P: { headR: 12, headY: -106 }, top: y - 128 * u, headY: y - 106 * u, headR: 12 * u };
}

export { gold, EDGE, gem, beads, hang, crown };
