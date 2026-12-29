// Arms that grow out of the body and palms that really join (dk-08; characters with `joints: 2` in cast.json).
// The arm is one soft shape (a union of circles along a rounded centre line) lit by the SAME gradient as the chest, and its outline
// fades out toward the chest, so shoulder and body read as one. Older casts keep limb()/namaste() of human.js.
import { tone, mix, clamp, TAU } from './human.js';

export function armLine(S, E, H) { // rounded at the elbow; returns P(k), k 0 shoulder .. 1 wrist
  const l1 = Math.hypot(E.x - S.x, E.y - S.y), l2 = Math.hypot(H.x - E.x, H.y - E.y), r = Math.min(l1, l2) * 0.34;
  const A = { x: mix(E.x, S.x, r / (l1 || 1)), y: mix(E.y, S.y, r / (l1 || 1)) }, B = { x: mix(E.x, H.x, r / (l2 || 1)), y: mix(E.y, H.y, r / (l2 || 1)) };
  return (k) => { if (k < 0.4) { const q = k / 0.4; return { x: mix(S.x, A.x, q), y: mix(S.y, A.y, q) }; } if (k > 0.6) { const q = (k - 0.6) / 0.4; return { x: mix(B.x, H.x, q), y: mix(B.y, H.y, q) }; }
    const q = (k - 0.4) / 0.2, u = 1 - q; return { x: u * u * A.x + 2 * u * q * E.x + q * q * B.x, y: u * u * A.y + 2 * u * q * E.y + q * q * B.y }; };
}
const PROFILE = [[0, 1], [0.12, 1.02], [0.3, 0.9], [0.5, 0.73], [0.64, 0.76], [0.85, 0.5], [1, 0.37]];
const width = (k) => { for (let i = 1; i < PROFILE.length; i++) if (k <= PROFILE[i][0]) { const [a, wa] = PROFILE[i - 1], [b, wb] = PROFILE[i], q = (k - a) / (b - a); return mix(wa, wb, q * q * (3 - 2 * q)); } return 0.37; };
const N = 64;

// w = width at the shoulder, x0..x1 = the chest's light gradient, shadow = Path2D of the chest that catches the arm's shadow
export function drawLimb(ctx, S, E, H, s, w, skin, x0, x1, shadow = null) {
  const P = armLine(S, E, H), pts = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return { k, ...P(k), r: (w * width(k)) / 2 }; });
  const union = (dx = 0, dy = 0) => { const U = new Path2D(); for (const p of pts) { U.moveTo(p.x + dx + p.r, p.y + dy); U.arc(p.x + dx, p.y + dy, p.r, 0, TAU); } return U; };
  if (shadow) { ctx.save(); ctx.clip(shadow); for (const [d, a] of [[2.2, 0.07], [1.5, 0.08], [0.9, 0.1]]) { ctx.fillStyle = `rgba(30,12,12,${a})`; ctx.fill(union(d * 0.5, d)); } ctx.restore(); }
  ctx.fillStyle = tone(skin, -0.5); // outline: only outside at the shoulder, both sides from the armpit down
  for (const p of pts) { const k = clamp((p.k - 0.14) / 0.2, 0, 1); ctx.beginPath(); ctx.arc(p.x + s * 0.2 * (1 - k), p.y - 0.2 * (1 - k), p.r + 0.3 * k + 0.02, 0, TAU); ctx.fill(); }
  const U = union(), g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, tone(skin, 0.16)); g.addColorStop(0.5, skin); g.addColorStop(1, tone(skin, -0.32));
  ctx.fillStyle = g; ctx.fill(U);
  ctx.save(); ctx.clip(U); ctx.lineCap = 'round'; // roundness: a soft dark side and a soft light, growing in below the shoulder
  ctx.lineJoin = 'round';
  for (const [off, col, a, ww] of [[0.95, '40,14,18', 0.07, 1.5], [1.05, '40,14,18', 0.07, 1.1], [1.12, '40,14,18', 0.08, 0.7], [-0.42, '255,244,225', 0.05, 0.9], [-0.42, '255,244,225', 0.06, 0.45]]) { if (off < 0 && s > 0) continue; // the far arm is in shade
    ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = w * 0.4 * ww; ctx.beginPath(); // one unbroken stroke per pass: no patches
    for (let i = 14; i <= N; i++) { const p = pts[i], o = off * p.r; ctx.lineTo(p.x + o * 0.75, p.y + o * 0.45); } ctx.stroke(); }
  ctx.restore();
  return P;
}

// a gold or bead ring that follows the limb at k
export function ringOn(ctx, P, k, w, h, paint) { const a = P(k - 0.02), b = P(k + 0.02), c = P(k); ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2); paint(w * width(k) / 2 + 0.35, h); ctx.restore(); }
export function goldRing(ctx, r, h, gem) {
  const g = ctx.createLinearGradient(-r, 0, r, 0); for (const [q, c] of [[0, '#a86a14'], [0.3, '#f0c046'], [0.45, '#fff0a8'], [0.7, '#e2a62e'], [1, '#8a5210']]) g.addColorStop(q, c);
  ctx.fillStyle = g; ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(-r, -h / 2); ctx.quadraticCurveTo(0, -h / 2 + r * 0.28, r, -h / 2); ctx.lineTo(r, h / 2); ctx.quadraticCurveTo(0, h / 2 + r * 0.28, -r, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (gem) { ctx.fillStyle = '#c0182a'; ctx.beginPath(); ctx.ellipse(0, r * 0.14, 0.8, 1, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-0.2, r * 0.14 - 0.3, 0.24, 0, TAU); ctx.fill(); }
}
export function beadRing(ctx, r) { for (let i = 0; i < 7; i++) { const q = i / 3 - 1; ctx.fillStyle = i % 2 ? '#5a2410' : '#7d3a1a'; ctx.strokeStyle = 'rgba(40,14,6,0.7)'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(q * r, (1 - q * q) * r * 0.28, 0.62, 0, TAU); ctx.fill(); ctx.stroke(); } }

// One hand of the greeting, wrist at (x, y), fingers up, seen from its little-finger edge: the palm side is the straight inner line, the
// back of the hand bulges outward. k 0 hanging .. 1 joined. squash < 1 narrows the far hand in a three-quarter view.
export function palm(ctx, x, y, s, k, skin, squash = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(mix(s * Math.PI, 0, k)); ctx.scale(s * squash, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const line = tone(skin, -0.5), base = tone(skin, s < 0 ? 0.08 : -0.1);
  ctx.strokeStyle = line; ctx.lineWidth = 0.24; ctx.fillStyle = tone(skin, s < 0 ? -0.02 : -0.2);
  const f = (x0, x1, top, y1) => { ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, top + 0.9); ctx.quadraticCurveTo(x0 + 0.05, top, x0 + (x1 - x0) * 0.42, top); ctx.quadraticCurveTo(x1 - 0.1, top + 0.3, x1, top + 1.7); ctx.quadraticCurveTo(x1 + 0.35, (top + y1) / 2, x1 + 0.5, y1); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  f(0, 1.75, -14.6, -5); // middle finger, furthest back and tallest
  ctx.fillStyle = tone(skin, s < 0 ? 0.03 : -0.15); f(0, 1.5, -13.3, -5);
  ctx.fillStyle = base; // the hand itself with the little finger in front
  ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(0, -10.6); ctx.quadraticCurveTo(0.05, -11.4, 0.6, -11.4); ctx.quadraticCurveTo(1.2, -11.2, 1.25, -10); ctx.quadraticCurveTo(1.45, -7.8, 2.25, -6.2); ctx.quadraticCurveTo(3.2, -3.8, 2.7, -1.2); ctx.quadraticCurveTo(1.9, 1.2, 0, 1.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(0, -10.6); ctx.quadraticCurveTo(0.05, -11.4, 0.6, -11.4); ctx.quadraticCurveTo(1.2, -11.2, 1.25, -10); ctx.quadraticCurveTo(1.45, -7.8, 2.25, -6.2); ctx.quadraticCurveTo(3.2, -3.8, 2.7, -1.2); ctx.quadraticCurveTo(1.9, 1.2, 0, 1.5); ctx.stroke();
  ctx.lineWidth = 0.15; ctx.globalAlpha = 0.65; for (const [yy, r] of [[-8.9, 1.1], [-6.6, 1.5]]) { ctx.beginPath(); ctx.moveTo(0.35, yy); ctx.quadraticCurveTo(r * 0.6, yy + 0.35, r, yy + 0.05); ctx.stroke(); } // finger joints
  ctx.beginPath(); ctx.moveTo(1.5, -5.6); ctx.quadraticCurveTo(2.3, -4.2, 2.1, -2.6); ctx.stroke();
  ctx.restore();
}
