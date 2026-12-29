// Hands that hold things in close-ups (engine v2). Layer order for a held phone, back to front:
//   1 sleeve, forearm, palm, finger roots (one skin shape, one outline)  2 the phone  3 finger / thumb ends over its bezel.
// All skin parts of one hand share ONE fill in one coordinate frame, so a part drawn in front melts into the part behind.
import { sh, lin, across } from './real.js';

const INK = 'rgba(48,26,32,0.9)';
export function capsule(a, b, w0, w1) { // tapered limb outline as a Path2D
  const n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, C = Math.cos(n), S = Math.sin(n), p = new Path2D();
  p.arc(a.x, a.y, w0 / 2, n, n + Math.PI); p.lineTo(b.x - C * w1 / 2, b.y - S * w1 / 2); p.arc(b.x, b.y, w1 / 2, n + Math.PI, n + Math.PI * 2); p.closePath();
  return p;
}
export function union(ctx, paths, fill, lw = 6, ink = INK) { // one silhouette: outlines first, fills on top hide the inner lines
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 2;
  for (const p of paths) ctx.stroke(p);
  ctx.fillStyle = fill; for (const p of paths) ctx.fill(p);
  ctx.restore();
}
const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

// one finger lying over an edge: from the bend `a` (outside) to the tip `b` (on the glass)
function finger(ctx, a, b, w, skin, handFill) { // handFill: the finger grows out of a visible hand, so it uses that hand's fill
  const p = capsule(a, b, w, w * 0.84);
  ctx.save(); ctx.translate(5, 9); ctx.fillStyle = 'rgba(8,4,16,0.32)'; ctx.fill(p); ctx.restore();            // contact shadow
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, sh(skin, -0.2)); g.addColorStop(0.35, skin); g.addColorStop(1, sh(skin, 0.14));
  union(ctx, [p], handFill || g, 3);
  const d = Math.atan2(b.y - a.y, b.x - a.x), j = mix(a, b, 0.42);
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(d); ctx.beginPath(); ctx.ellipse(w * 0.1, -w * 0.04, w * 0.24, w * 0.27, 0, 0, 7); ctx.fillStyle = sh(skin, 0.42); ctx.fill(); ctx.strokeStyle = 'rgba(110,50,40,0.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); // nail
  ctx.save(); ctx.translate(j.x, j.y); ctx.rotate(d); ctx.strokeStyle = 'rgba(110,50,40,0.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -w * 0.24); ctx.quadraticCurveTo(w * 0.1, 0, 0, w * 0.24); ctx.stroke(); ctx.restore();   // joint crease
}
function sleeve(ctx, a, b, w0, w1, col) { // cloth from a (off screen) to the cuff b
  union(ctx, [capsule(a, b, w0, w1)], across(ctx, a, b, (w0 + w1) / 2, col), 3.5);
  const n = Math.atan2(b.y - a.y, b.x - a.x); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(n); ctx.strokeStyle = sh(col, -0.32); ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(w1 * 0.16, 0, w1 * 0.1, w1 * 0.46, 0, -1.5, 1.5); ctx.stroke(); ctx.restore();
}

// Phone upright in an open hand coming from below: fingers round the left bezel, thumb round the right one.
// Drawn in the phone's own frame (centre 0,0, scale s); drawPhone() paints the phone there. o: {s, skin, cloth, thumb, from}
export function holdFromBelow(ctx, o, drawPhone) {
  const { s, skin, cloth } = o, w = 78 * s, hh = 160 * s, e = o.from || { x: 330, y: hh + 900 }, wr = { x: 62, y: hh + 88 };
  const fill = lin(ctx, -w - 60, 0, w + 110, 0, [0, sh(skin, 0.08)], [0.55, skin], [1, sh(skin, -0.2)]);
  const dl = Math.hypot(e.x - wr.x, e.y - wr.y), d = { x: (e.x - wr.x) / dl, y: (e.y - wr.y) / dl }, edge = (sd, along) => ({ x: wr.x + d.x * along + d.y * 103 * sd, y: wr.y + d.y * along - d.x * 103 * sd });
  const L = edge(-1, 36), L0 = edge(-1, -60), R = edge(1, 36), R0 = edge(1, -60), tx = w + 58 * s + 4; // the palm meets the forearm along the arm's own edges
  const palm = new Path2D(); // heel of the hand below the little finger, wrist, ball of the thumb
  palm.moveTo(-w - 8, 96 * s); palm.bezierCurveTo(-w - 22, hh + 4, L0.x, L0.y, L.x, L.y); palm.lineTo(R.x, R.y);
  palm.bezierCurveTo(R0.x, R0.y, tx, 165 * s, tx, 122 * s); palm.quadraticCurveTo(tx - 6, 74 * s, w - 10, 66 * s); palm.lineTo(-w + 20, 66 * s); palm.closePath();
  const fy = (i) => (6 + i * 33) * s, fw = (i) => (i === 3 ? 28 : 33) * s;
  for (let i = 0; i < 4; i++) union(ctx, [capsule({ x: -w * 0.4, y: fy(i) + 14 * s }, { x: -w - 10, y: fy(i) }, fw(i), fw(i))], sh(skin, -0.2), 3.5); // roots, behind the phone
  union(ctx, [palm, capsule(e, wr, 250, 206)], fill, 3.5);
  sleeve(ctx, e, mix(wr, e, 0.34), 350, 280, cloth);
  drawPhone();
  const reach = [44, 52, 48, 34];
  for (let i = 3; i >= 0; i--) finger(ctx, { x: -w - 10, y: fy(i) }, { x: -w + reach[i], y: fy(i) - 9 * s }, fw(i), skin);
  if (o.thumb !== false) {
    const b = { x: w + 29 * s + 3, y: 122 * s }, k = { x: w + 17 * s, y: 74 * s }, t = { x: w - 26 * s, y: 32 * s }, seg = [capsule(b, k, 58 * s, 47 * s), capsule(k, t, 47 * s, 35 * s)];
    ctx.save(); ctx.beginPath(); ctx.rect(-w, -hh, 2 * w, 2 * hh); ctx.clip(); ctx.translate(-4, 12); ctx.fillStyle = 'rgba(8,4,16,0.32)'; for (const q of seg) ctx.fill(q); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-4000, -4000, 8000, 4000 + b.y); ctx.clip(); union(ctx, seg, fill, 3.5); ctx.restore(); // no outline below the base: it melts into the ball of the thumb
    ctx.save(); ctx.beginPath(); ctx.rect(w + 7, b.y - 2, 4000, 4000); ctx.clip(); ctx.fillStyle = fill; ctx.fill(seg[0]); ctx.restore();
    ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(Math.atan2(t.y - k.y, t.x - k.x)); ctx.beginPath(); ctx.ellipse(4, -2, 11 * s * 0.8, 10 * s * 0.8, 0, 0, 7); ctx.fillStyle = sh(skin, 0.42); ctx.fill(); ctx.strokeStyle = 'rgba(110,50,40,0.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
}

// Phone gripped at one long edge by a hand coming from that side: back of the hand outside, four fingers over the front.
// Phone frame again. o: {s, skin, cloth, side: 1 right / -1 left edge, y: grip centre, from: arm start (phone frame), bangles}
export function holdFromSide(ctx, o, drawPhone) {
  const { s, skin, cloth, side = 1 } = o, w = 78 * s, y = o.y ?? 0, e = { x: o.from.x * side, y: o.from.y }, k = 60 * s / 1.75 * 1.0;
  ctx.save(); ctx.scale(side, 1);
  const back = { x: w + 34 * s, y }, wr = mix(back, e, Math.min(0.4, 150 * s / 1.75 / Math.hypot(e.x - back.x, e.y - back.y)));
  const fill = lin(ctx, 0, y - 2 * k, 0, y + 2.4 * k, [0, sh(skin, 0.1)], [0.5, skin], [1, sh(skin, -0.2)]);
  const body = capsule({ x: w + 30 * s, y: y - k * 0.75 }, { x: w + 30 * s, y: y + k * 0.75 }, 2.1 * k, 1.9 * k);
  union(ctx, [body, capsule(back, wr, 3 * k, 2.6 * k), capsule(e, wr, 3.4 * k, 2.6 * k)], fill, 3.5);
  if (o.bangles) { const n = Math.atan2(e.y - wr.y, e.x - wr.x); for (let i = 0; i < 4; i++) { const q = mix(wr, e, 0.05 + i * 0.045); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(n); ctx.beginPath(); ctx.ellipse(0, 0, 0.36 * k, 1.42 * k, 0, 0, 7); ctx.strokeStyle = i % 2 ? '#e8b93c' : '#d2232c'; ctx.lineWidth = 11; ctx.stroke(); ctx.restore(); } }
  sleeve(ctx, e, mix(wr, e, o.bangles ? 0.36 : 0.3), 4.6 * k, 3.9 * k, cloth);
  ctx.scale(side, 1); drawPhone(); ctx.scale(side, 1);
  const reach = [44, 58, 54, 38];
  for (let i = 3; i >= 0; i--) { const fy = y + (i - 1.5) * k * 0.95; finger(ctx, { x: w + 16 * s, y: fy }, { x: w - reach[i] * s / 1.75, y: fy + k * 0.16 }, k * (i === 3 ? 0.86 : 0.98), skin, fill); }
  ctx.fillStyle = fill; ctx.fill(capsule({ x: w + 34 * s, y: y - k * 1.35 }, { x: w + 34 * s, y: y + k * 1.3 }, 1.15 * k, 1.05 * k));  // knuckles melt into the back of the hand
  ctx.strokeStyle = 'rgba(110,50,40,0.42)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const fy = y + (i - 1.5) * k * 0.95; ctx.beginPath(); ctx.arc(w + 30 * s, fy, k * 0.42, -1.1, 1.1); ctx.stroke(); }
  ctx.restore();
}

// Index finger pressing at `f`, arm from `from`: one silhouette from fingertip to wrist.
export function pressFinger(ctx, f, from, skin, cloth, s = 1) {
  const n = Math.atan2(from.y - f.y, from.x - f.x), at = (d, off = 0) => ({ x: f.x + Math.cos(n) * d * s - Math.sin(n) * off * s, y: f.y + Math.sin(n) * d * s + Math.cos(n) * off * s });
  const fill = across(ctx, from, f, 220 * s, skin), tip = at(16), kn = at(150, 6), palm = at(250, 30), wr = at(380, 26);
  ctx.save(); ctx.translate(8, 16); ctx.fillStyle = 'rgba(8,4,16,0.28)'; ctx.fill(capsule(tip, kn, 50 * s, 66 * s)); ctx.restore();
  union(ctx, [capsule(tip, kn, 50 * s, 66 * s), capsule(kn, palm, 80 * s, 176 * s), capsule(palm, wr, 180 * s, 160 * s), capsule(wr, from, 160 * s, 240 * s)], fill, 3.5);
  for (let i = 0; i < 3; i++) { const a = at(196 + i * 12, 34 + i * 38), b = at(140 + i * 20, 44 + i * 36); union(ctx, [capsule(a, b, 52 * s, 46 * s)], sh(skin, -0.05 - i * 0.05), 3); } // curled fingers
  ctx.fillStyle = fill; ctx.fill(capsule(at(220, 20), at(250, 84), 74 * s, 66 * s));
  ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(n); ctx.beginPath(); ctx.ellipse(6 * s, -2 * s, 17 * s, 15 * s, 0, 0, 7); ctx.fillStyle = sh(skin, 0.42); ctx.fill(); ctx.strokeStyle = 'rgba(110,50,40,0.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  sleeve(ctx, from, mix(wr, from, 0.3), 340 * s, 270 * s, cloth);
}

// Thumb and index finger pinching a small thing at `f` (the SIM tray), arm from `from`.
export function pinch(ctx, f, from, skin, cloth) {
  const n = Math.atan2(from.y - f.y, from.x - f.x), at = (d, off = 0) => ({ x: f.x + Math.cos(n) * d - Math.sin(n) * off, y: f.y + Math.sin(n) * d + Math.cos(n) * off });
  const fill = across(ctx, from, f, 220, skin), palm = at(230, 6), wr = at(350, 6);
  union(ctx, [capsule(at(8, -24), at(120, -58), 46, 60), capsule(at(120, -58), palm, 62, 150), capsule(at(6, 26), at(110, 52), 48, 62), capsule(at(110, 52), palm, 62, 150), capsule(palm, wr, 176, 158), capsule(wr, from, 158, 236)], fill, 3.5);
  for (const [d, off, r] of [[14, -26, -0.2], [12, 27, 0.2]]) { const q = at(d, off); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(n + r); ctx.beginPath(); ctx.ellipse(4, 0, 15, 13, 0, 0, 7); ctx.fillStyle = sh(skin, 0.42); ctx.fill(); ctx.strokeStyle = 'rgba(110,50,40,0.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  sleeve(ctx, from, mix(wr, from, 0.3), 330, 264, cloth);
}

// Pointer hand for buttons: the fingertip is exactly at (x, y); press 0..1 pushes it in.
export function pointerHand(ctx, x, y, { s = 1, skin = '#e0a07a', cloth = '#8d99ae', press = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.42); ctx.scale(s * (1 - press * 0.07), s * (1 - press * 0.07)); ctx.translate(0, 6);
  const fill = lin(ctx, -60, 0, 90, 0, [0, sh(skin, 0.14)], [0.5, skin], [1, sh(skin, -0.2)]);
  const fist = new Path2D(); fist.roundRect(-34, 92, 128, 122, 44);
  union(ctx, [capsule({ x: -58, y: 122 }, { x: -20, y: 176 }, 40, 50), capsule({ x: 0, y: 18 }, { x: 0, y: 130 }, 46, 54), fist, capsule({ x: 32, y: 190 }, { x: 40, y: 320 }, 104, 96)], fill, 5, '#1f1a2e');
  ctx.strokeStyle = 'rgba(70,30,30,0.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(36 + i * 28, 98); ctx.lineTo(36 + i * 28, 140); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 14, 13, 15, 0, 0, 7); ctx.fillStyle = sh(skin, 0.45); ctx.fill();
  union(ctx, [capsule({ x: 40, y: 262 }, { x: 52, y: 420 }, 128, 140)], lin(ctx, -30, 0, 120, 0, [0, sh(cloth, 0.15)], [1, sh(cloth, -0.25)]), 5, '#1f1a2e');
  ctx.restore();
}
