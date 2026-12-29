// Maharshi Valmiki (dk-09): what sets him apart from Vyasa and Vishwamitra. A low, wide coil of matted locks, a full wide
// beard, one drop of sandal paste, a plain cord at the waist and his palm-leaf book. Used by epic.js (accessory 'rishi+valmiki').
import { mix, TAU, tone, lock } from './human.js';

const bead = (ctx, x, y, r = 0.6, i = 0) => { ctx.fillStyle = i % 2 ? '#5a2410' : '#6a2e14'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,14,4,0.6)'; ctx.lineWidth = 0.14; ctx.stroke(); };

function rope(ctx, pts, w, col) { // one thick matted lock along a curve [x0,y0,cx0,cy0,cx1,cy1,x1,y1]
  const [a, b, c, d, e, f, g, h] = pts, line = (lw, k, o = 0) => { ctx.strokeStyle = k; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a, b + o); ctx.bezierCurveTo(c, d + o, e, f + o, g, h + o); ctx.stroke(); };
  ctx.lineCap = 'round'; line(w + 0.55, tone(col, -0.5)); line(w, tone(col, -0.12)); line(w * 0.55, tone(col, 0.12), -w * 0.14);
  ctx.strokeStyle = tone(col, -0.42); ctx.lineWidth = 0.22; ctx.globalAlpha = 0.7; // twists across the lock
  for (let i = 1; i < 9; i++) { const q = i / 9, r = 1 - q, x = r * r * r * a + 3 * r * r * q * c + 3 * r * q * q * e + q * q * q * g, y = r * r * r * b + 3 * r * r * q * d + 3 * r * q * q * f + q * q * q * h; ctx.beginPath(); ctx.moveTo(x - w * 0.34, y - w * 0.36); ctx.quadraticCurveTo(x + w * 0.1, y, x + w * 0.24, y + w * 0.4); ctx.stroke(); }
  ctx.globalAlpha = 1;
}

export function jataLow(ctx, turn, col, t, back = false, coil = false) {
  const cx = turn * 1.2, S = new Path2D(); if (!coil) { // hair combed back over the skull
  S.moveTo(-10.6 + cx * 0.3, back ? 3 : -4.4); S.bezierCurveTo(-11.6, -11, -6.4, -15.4, cx * 0.5, -15.6); S.bezierCurveTo(6.8, -15.4, 11.6, -11, 10.6 + cx * 0.3, back ? 3 : -4.4);
  if (back) S.quadraticCurveTo(0, 9, -10.6, 3); else S.bezierCurveTo(8.6, -9.4, 4, -10.6, cx * 0.9, -9.6), S.bezierCurveTo(-4, -10.6, -8.6, -9.4, -10.6 + cx * 0.3, -4.4); S.closePath();
  const g = ctx.createLinearGradient(-10, -16, 10, -3); g.addColorStop(0, tone(col, 0.1)); g.addColorStop(1, tone(col, -0.24)); ctx.fillStyle = g; ctx.fill(S);
  ctx.save(); ctx.clip(S); ctx.strokeStyle = tone(col, -0.42); ctx.globalAlpha = 0.55; ctx.lineWidth = 0.28; for (let i = -7; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(i * 1.6 + cx * 0.4, back ? 8 : -3); ctx.quadraticCurveTo(i * 1.35 + cx * 0.4, -10, cx * 0.5 + i * 0.7, -16); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1;
  ctx.strokeStyle = tone(col, -0.45); ctx.lineWidth = 0.28; ctx.stroke(S); }
  const k = cx * 0.5 + Math.sin(t * 0.9) * 0.12; // the coil: three fat ropes wound round the crown, two ends tucked over
  rope(ctx, [k - 7.4, -14.6, k - 4, -12.2, k + 4, -12.2, k + 7.4, -14.6], 3.5, col);
  rope(ctx, [k + 6.8, -16.6, k + 3, -14.6, k - 3.4, -14.8, k - 6.6, -17], 3.3, col);
  rope(ctx, [k - 5, -19, k - 2, -17.2, k + 2.6, -17.2, k + 5, -19.2], 3, col);
  rope(ctx, [k - 2.6, -20.6, k - 1, -21.6, k + 1.4, -21.4, k + 2.6, -20.4], 2.4, col);
  rope(ctx, [k + 1.6, -20.4, k + 5.4, -19, k + 6, -15.6, k + 3.4, -13.4], 2, col);
  for (let i = 0; i < 10; i++) { const q = i / 9; bead(ctx, k - 7.6 + q * 15.2, -12.5 + Math.sin(q * Math.PI) * 1.5, 0.62, i); }
}

export function valBeard(ctx, X, turn, o, sway, white, up) { // broad, ends in soft separate tips
  const by = 9.2 + o, F = new Path2D();
  F.moveTo(-9 + turn, 1.6); F.bezierCurveTo(-7.4 + turn, 6, X - 5, 7.6, X - 3.4, 9 + o * 0.4); F.quadraticCurveTo(X, by + 1.4, X + 3.2, 9 + o * 0.4); F.bezierCurveTo(X + 4.6, 7.6, 8 + turn, 6, 9.2 + turn * 0.6, 1.6);
  F.bezierCurveTo(12.6 + turn * 0.4, 10, X + 10.6, 19, X + 6 + sway, by + 18); F.quadraticCurveTo(X + sway, by + 25, X - 6 + sway, by + 18); F.bezierCurveTo(X - 11.4, 19, -12.4 + turn, 10, -9 + turn, 1.6); F.closePath();
  ctx.fillStyle = tone(white, -0.14); ctx.fill(F); ctx.strokeStyle = 'rgba(110,100,90,0.55)'; ctx.lineWidth = 0.25; ctx.stroke(F);
  for (const i of [-5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) { const q = i / 5, x = X * 1.05 + q * 7.4, w = Math.sin(i * 2.1) * 1.5, ln = 25 - Math.abs(i) * 1.9, tip = X + q * 7 + w * 0.5 + sway * 1.5;
    lock(ctx, [x - 0.9, by + 1.5 - q * q * 5.5, x - 3.2 + w, by + 6, x - 0.4 - w, by + 13, tip - 0.7, by + ln * 0.9], [x + 0.9, by + 1.5 - q * q * 5.5, x + 3 + w, by + 6, x + 2.6 - w, by + 13, tip + 0.7, by + ln * 0.9], white, 6, 500 + i * 7); }
  for (const s of [-1, 1]) { const e = s < 0 ? turn : turn * 0.6; lock(ctx, [s * 7 + e * 1.3, 0.6, s * 8 + e, 5, s * 7 + e, 9, X + s * 6.9, 16.6], [s * 9.8 + e, 0, s * 11.4 + e, 6, s * 10.4 + e, 11, X + s * 7.5, 17], white, 9, 560 + s); } // side whiskers
  for (const s of [-1, 1]) lock(ctx, [X * 1.1, 5.3, X + s * 2, 4.7 - up * 0.3, X + s * 5, 5.6 - up * 0.5, X + s * 7, 12 - up], [X * 1.1, 6.4, X + s * 1.8, 6.4, X + s * 3.8, 7.6, X + s * 6.5, 12.4 - up], white, 7, 580 + s); // long moustache parted over the lips
}

export function valBack(ctx, c, t, sway, jl) { // head from behind: ears, combed hair, locks down the back
  const col = c.hairColor;
  for (const s of [-1, 1]) { ctx.fillStyle = tone(c.skin, -0.12); ctx.strokeStyle = tone(c.skin, -0.5); ctx.lineWidth = 0.26; ctx.beginPath(); ctx.ellipse(s * 10.4, 1.4, 1.5, 2.7, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  jl(ctx, 0, col, t, true);
  for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) { const x = i * 2.35, e = i * 3 + sway * 1.5, ln = 36 - Math.abs(i) * 2.2; lock(ctx, [x * 0.75 - 1.5, -12 + Math.abs(i) * 0.9, x - 2.8, 6, e - 3, 20, e - 0.9, ln], [x * 0.75 + 1.5, -12 + Math.abs(i) * 0.9, x + 2.8, 6, e + 2.6, 20, e + 0.9, ln - 1], col, 9, 620 + i * 5); }
  jl(ctx, 0, col, t, true, true);
}

export function tears(ctx, X, turn, t) { // eyes that fill: a bright brim, then one slow tear
  for (const s of [-1, 1]) { const x = X * 1.02 + s * (s > 0 ? 4.3 - turn * 0.5 : 4.1), q = ((t * 0.32 + (s > 0 ? 0.45 : 0)) % 1), y = 2.3 + q * q * 4.4;
    ctx.strokeStyle = 'rgba(235,248,255,0.95)'; ctx.lineWidth = 0.34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 1.4, 1.2); ctx.quadraticCurveTo(x, 1.75, x + 1.4, 1.1); ctx.stroke();
    ctx.strokeStyle = 'rgba(235,248,255,0.4)'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(x + s * 0.7, 1.7); ctx.lineTo(x + s * 0.9, y); ctx.stroke();
    ctx.fillStyle = 'rgba(225,243,255,0.95)'; ctx.strokeStyle = 'rgba(90,120,150,0.6)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(x + s * 0.9, y - 0.9); ctx.quadraticCurveTo(x + s * 0.9 + 0.8, y + 0.7, x + s * 0.9, y + 0.8); ctx.quadraticCurveTo(x + s * 0.9 - 0.8, y + 0.7, x + s * 0.9, y - 0.9); ctx.fill(); ctx.stroke(); }
}

const LINE = 'सीताराम सीताराम सीताराम';
export function pothi(ctx, x, y, open, t, skin, arms) { // palm-leaf book: long narrow leaves on a cord between two wooden boards
  const leaf = (px, py, w, h, a, text) => { ctx.save(); ctx.translate(px, py); ctx.rotate(a); const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#f3dfae'); g.addColorStop(0.6, '#dfc083'); g.addColorStop(1, '#b98f50'); ctx.fillStyle = g; ctx.strokeStyle = '#6e4a20'; ctx.lineWidth = 0.24; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.5); ctx.fill(); ctx.stroke();
    if (text) { ctx.fillStyle = '#4a2a12'; ctx.font = '900 1.7px "DK Deva", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (const o of [-0.24, 0.24]) ctx.fillText(LINE, 0, h * o, w * 0.62); }
    for (const s of [-1, 1]) { ctx.fillStyle = '#6e4a20'; ctx.beginPath(); ctx.arc(s * w * 0.37, 0, 0.4, 0, TAU); ctx.fill(); } ctx.restore(); };
  const board = (px, py, w, h, a) => { ctx.save(); ctx.translate(px, py); ctx.rotate(a); const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#a5602e'); g.addColorStop(1, '#6b3417'); ctx.fillStyle = g; ctx.strokeStyle = '#3a1a0a'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.7); ctx.fill(); ctx.stroke(); ctx.restore(); };
  ctx.save(); ctx.lineCap = 'round';
  if (open) {
    const b = Math.sin(t * 1.5) * 0.3; y += b; board(x, y + 5, 28, 1.7, 0);
    for (let i = 3; i >= 0; i--) leaf(x + Math.sin(i * 3) * 0.4, y - 0.6 + i * 1.35, 27.4, 5, 0, i === 0);
    ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 0.42; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 10.1, y - 0.6); ctx.quadraticCurveTo(x + s * 11.4, y + 4, x + s * 10.4, y + 9 + Math.sin(t * 1.3 + s) * 0.5); ctx.stroke(); }
    ctx.fillStyle = tone(skin, 0.02); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.24; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 12.6, y - 0.8, 2.3, 0.95, s * 0.5, 0, TAU); ctx.fill(); ctx.stroke(); } // thumbs over the leaf
  } else {
    const a = -0.42, n = { x: Math.sin(-a), y: Math.cos(a) }; for (let i = 0; i < 5; i++) leaf(x + n.x * (i - 2) * 0.8, y + n.y * (i - 2) * 0.8, 24, 1.1, a, false);
    board(x - n.x * 2.6, y - n.y * 2.6, 25, 1.5, a); board(x + n.x * 2.6, y + n.y * 2.6, 25, 1.5, a);
    ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 0.75; for (const q of [-6.4, 6.4]) { ctx.beginPath(); ctx.moveTo(q, -3.6); ctx.lineTo(q + 0.4, 3.6); ctx.stroke(); }
    ctx.rotate(-a); const h = arms[0].h; ctx.translate(-x, -y); ctx.fillStyle = tone(skin, 0.04); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.24; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(h.x + 3 + i * 1.25, h.y - 1.6 - i * 0.55); ctx.rotate(1.15); ctx.beginPath(); ctx.roundRect(-2.6, -0.7, 5.2, 1.4, 0.65); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}
