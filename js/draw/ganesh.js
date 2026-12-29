// Seated figures for dharam.gita.gyan: Ganesha at his writing desk and the sage Vyasa (character.style 'epic', accessory 'ganesha' / 'vyasa').
// Units as in human.js: 1 = 1/100 of the drawing height, floor y = 0, up negative. Ganesha is NEVER mirrored: his right tusk
// (viewer's left) is the one that breaks, his trunk curls to his left. Timed acts come from the shot's character: fx = { break, reach, snap, dip, write, broken, fill, talk }.
import { clamp, mix, TAU, hash, tone, has, FACE, lock, limb, hand, namaste, elbow, drawFace } from './human.js';
import { gold, EDGE, gem, beads, hang, crown } from './epic.js';

const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const seg = (t, a, d) => smooth((t - a) / d);
const lerpP = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
function shade(ctx, path, col, x0, x1, edge = 0.32) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, tone(col, 0.18)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.3)); ctx.fillStyle = g; ctx.fill(path); if (edge) { ctx.strokeStyle = tone(col, -0.52); ctx.lineWidth = edge; ctx.stroke(path); } }
function glow(ctx, x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.4, `rgba(${rgb},${a * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

function asana(ctx, col) { // a folded seat with a border
  const p = new Path2D(); p.moveTo(-31, -5); p.quadraticCurveTo(0, -8, 31, -5); p.quadraticCurveTo(35, -2, 32, 0.8); p.quadraticCurveTo(0, 3.4, -32, 0.8); p.quadraticCurveTo(-35, -2, -31, -5); p.closePath(); shade(ctx, p, col, -34, 34);
  ctx.strokeStyle = '#f3cf63'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-33, -1); ctx.quadraticCurveTo(0, 1.6, 33, -1); ctx.stroke();
  for (let i = -8; i <= 8; i++) { ctx.fillStyle = '#f3cf63'; ctx.beginPath(); ctx.arc(i * 3.8, 1.9 - Math.abs(i) * 0.13, 0.55, 0, TAU); ctx.fill(); }
}

function crossedLegs(ctx, c, w, t) { // folded knees under a dhoti, one foot showing
  const col = c.pants;
  for (const s of [1, -1]) {
    const L = new Path2D(); L.moveTo(s * 5, -20); L.bezierCurveTo(s * w * 0.8, -20, s * w * 1.12, -14, s * w * 1.1, -8.4); L.bezierCurveTo(s * w * 1.04, -3.4, s * w * 0.5, -2.4, -s * 5, -3.2); L.bezierCurveTo(-s * 9, -6.8, -s * 4, -12, s * 5, -20); L.closePath(); shade(ctx, L, col, -w, w);
    ctx.save(); ctx.clip(L); for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 2 ? tone(col, -0.36) : tone(col, 0.42); ctx.globalAlpha = 0.6; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(s * (3 + i * 1.4), -21); ctx.quadraticCurveTo(s * (w * 0.55 + i * 2), -14 + i, s * (w * 0.2 - i * 3), -2.4); ctx.stroke(); } ctx.globalAlpha = 1; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(s * w * 1.04, -5.4); ctx.quadraticCurveTo(s * w * 0.5, -2.8, -s * 7, -4); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = tone(c.skin, 0.04); ctx.strokeStyle = tone(c.skin, -0.5); ctx.lineWidth = 0.28; ctx.beginPath(); ctx.ellipse(-7, -4.2, 6, 2.1, -0.06, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-12.6 + i * 0.7, -5.4 + i * 0.62, 0.62, 0, TAU); ctx.fill(); ctx.stroke(); }
}

function quill(ctx, x, y, ang, len, broken) { // nib at (x, y), feather toward ang; broken 1 = only the lower stub
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  const L = broken ? len * 0.36 : len; ctx.strokeStyle = '#5b3a18'; ctx.lineWidth = 0.95; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -0.8, L, -0.4); ctx.stroke(); ctx.strokeStyle = '#e8cf9a'; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.moveTo(-0.4, 0.2); ctx.lineTo(1.8, -0.7); ctx.lineTo(1.9, 0.5); ctx.closePath(); ctx.fill();
  if (!broken) plume(ctx, len);
  ctx.restore();
}
function plume(ctx, len) {
  const P = new Path2D(); P.moveTo(len * 0.36, -0.4); P.bezierCurveTo(len * 0.5, -4.2, len * 0.86, -4.8, len * 1.12, -1.4); P.bezierCurveTo(len * 0.95, 2.6, len * 0.6, 2.6, len * 0.36, -0.4); P.closePath();
  const g = ctx.createLinearGradient(len * 0.36, 0, len * 1.1, 0); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.7, '#f3dfb4'); g.addColorStop(1, '#c0702a'); ctx.fillStyle = g; ctx.fill(P); ctx.save(); ctx.clip(P); ctx.strokeStyle = 'rgba(110,60,20,0.35)'; ctx.lineWidth = 0.22; for (let i = 0; i < 16; i++) { const px = len * (0.38 + i * 0.045); ctx.beginPath(); ctx.moveTo(px, -0.5); ctx.lineTo(px + 2.4, -5); ctx.moveTo(px, -0.5); ctx.lineTo(px + 2.4, 3.6); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = '#7a4c1c'; ctx.lineWidth = 0.28; ctx.stroke(P); ctx.beginPath(); ctx.moveTo(len * 0.36, -0.4); ctx.lineTo(len * 1.08, -1.3); ctx.stroke();
}
function ivory(ctx) { const g = ctx.createLinearGradient(-1.5, 0, 1.8, 0); g.addColorStop(0, '#fffdf4'); g.addColorStop(0.55, '#f5e7c4'); g.addColorStop(1, '#c9a873'); return g; }
function tuskPen(ctx, x, y, ang, inked) { // the tusk used as a pen, point at (x, y)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const P = new Path2D(); P.moveTo(0, 0); P.quadraticCurveTo(5.5, -2.6, 13, -2.2); P.lineTo(12.4, 0.2); P.lineTo(13.2, 1.5); P.quadraticCurveTo(5.5, 1.5, 0, 0); P.closePath();
  const g = ctx.createLinearGradient(0, -2.4, 0, 1.6); g.addColorStop(0, '#fffdf4'); g.addColorStop(0.6, '#f3e2ba'); g.addColorStop(1, '#c3a06a'); ctx.fillStyle = g; ctx.fill(P); if (inked) { ctx.save(); ctx.clip(P); ctx.fillStyle = '#1d1226'; ctx.fillRect(-1, -3, 4.2, 6); ctx.restore(); } ctx.strokeStyle = '#8a6a38'; ctx.lineWidth = 0.32; ctx.stroke(P); ctx.fillStyle = gold(ctx, 10, 13); ctx.fillRect(9.6, -2.3, 1.2, 3.8); ctx.restore();
}
function sparkle(ctx, x, y, r, a) { ctx.fillStyle = `rgba(255,250,215,${a})`; ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.18 : r, an = (i * Math.PI) / 4; ctx.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q); } ctx.closePath(); ctx.fill(); }

const DESK = { x0: -16, x1: 15, y0: -24.6, y1: -18.4 };
function desk(ctx, fill, t, fx) { // low slanted writing desk, a palm leaf being filled, ink pot, finished leaves
  const wood = (P, a, b) => { const g = ctx.createLinearGradient(0, -27, 0, 0); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fill(P); ctx.strokeStyle = '#3c1d0a'; ctx.lineWidth = 0.4; ctx.stroke(P); };
  const front = new Path2D(); front.moveTo(-26, -16.4); front.lineTo(21, -16.4); front.lineTo(20, 0.8); front.lineTo(16.6, 0.8); front.quadraticCurveTo(15, -8.6, -2.5, -9.4); front.quadraticCurveTo(-20, -8.6, -21.6, 0.8); front.lineTo(-25, 0.8); front.closePath(); wood(front, '#a8642c', '#5d3012');
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#e9b949' : '#c84a28'; ctx.beginPath(); ctx.arc(-22 + i * 4.9, -13, 1.05, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,25,5,0.6)'; ctx.lineWidth = 0.2; ctx.stroke(); }
  const top = new Path2D(); top.moveTo(-23.6, -26.4); top.lineTo(18.6, -26.4); top.lineTo(22, -16.2); top.lineTo(-27, -16.2); top.closePath(); wood(top, '#c98544', '#8f4f20');
  ctx.strokeStyle = 'rgba(80,38,10,0.35)'; ctx.lineWidth = 0.3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-24.6 - i * 0.6, -24 + i * 2.2); ctx.bezierCurveTo(-8, -24.6 + i * 2.3, 6, -23.4 + i * 2.1, 19.4 + i * 0.7, -24 + i * 2.2); ctx.stroke(); }
  // finished leaves pile up on the right-hand corner of the desk
  // the palm leaf
  const leaf = new Path2D(); leaf.moveTo(DESK.x0 + 1, DESK.y0 - 0.6); leaf.lineTo(DESK.x1 - 0.6, DESK.y0 - 0.6); leaf.quadraticCurveTo(DESK.x1 + 1.6, DESK.y0 + 3, DESK.x1 + 1.4, DESK.y1 + 0.6); leaf.lineTo(DESK.x0 - 1, DESK.y1 + 0.6); leaf.quadraticCurveTo(DESK.x0 - 0.4, DESK.y0 + 3, DESK.x0 + 1, DESK.y0 - 0.6); leaf.closePath();
  ctx.save(); ctx.shadowColor = 'rgba(40,15,0,0.4)'; ctx.shadowBlur = 8; const lg = ctx.createLinearGradient(DESK.x0, 0, DESK.x1, 0); lg.addColorStop(0, '#f7e3ad'); lg.addColorStop(0.5, '#fdf0c8'); lg.addColorStop(1, '#e3c17c'); ctx.fillStyle = lg; ctx.fill(leaf); ctx.restore(); ctx.strokeStyle = '#8a5f26'; ctx.lineWidth = 0.28; ctx.stroke(leaf);
  ctx.save(); ctx.clip(leaf); ctx.lineCap = 'butt'; // script: a head line with letters hanging from it
  for (let r = 0; r < 4; r++) { const k = clamp(fill * 4 - r, 0, 1), y = DESK.y0 + 1 + r * 1.55, x0 = DESK.x0 + 1.4 - r * 0.2, x1 = mix(x0, DESK.x1 - 0.8, k); if (k <= 0) continue; ctx.strokeStyle = '#3a1a10'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.lineWidth = 0.19; for (let x = x0 + 0.3; x < x1 - 0.4; x += 0.82) { const h = hash(Math.round(x * 13) + r * 31); if (h < 0.12) continue; ctx.beginPath(); ctx.moveTo(x + 0.5, y); ctx.lineTo(x + 0.5, y + 0.95); ctx.moveTo(x + 0.5, y + 0.45); ctx.quadraticCurveTo(x + (h - 0.5) * 0.7, y + 0.2 + h * 0.4, x + 0.1, y + 0.75); ctx.stroke(); } }
  ctx.restore();
  // brass ink pot
  const px = -21.6, py = -19.4; ctx.fillStyle = 'rgba(40,15,0,0.35)'; ctx.beginPath(); ctx.ellipse(px + 0.6, py + 2.6, 3.6, 1, 0, 0, TAU); ctx.fill();
  const P = new Path2D(); P.moveTo(px - 1.7, py - 3); P.quadraticCurveTo(px - 4, py - 0.6, px - 2.6, py + 2.4); P.quadraticCurveTo(px, py + 3.4, px + 2.6, py + 2.4); P.quadraticCurveTo(px + 4, py - 0.6, px + 1.7, py - 3); P.closePath(); ctx.fillStyle = gold(ctx, px - 3.4, px + 3.4); ctx.fill(P); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.32; ctx.stroke(P); ctx.fillStyle = '#1a1024'; ctx.beginPath(); ctx.ellipse(px, py - 3, 2, 0.75, 0, 0, TAU); ctx.fill(); ctx.stroke();
}

function mouse(ctx, x, y, t) { // mushak with a modak, always moving a little
  ctx.save(); ctx.translate(x, y + Math.abs(Math.sin(t * 2.4)) * -0.35); const c = '#8d7f86', w = Math.sin(t * 9) * 0.12; ctx.strokeStyle = tone(c, -0.5); ctx.lineWidth = 0.28;
  ctx.save(); ctx.strokeStyle = '#d99a94'; ctx.lineWidth = 0.75; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, -1.4); ctx.bezierCurveTo(9, -0.4, 8.6 + Math.sin(t * 2) * 1.4, -7, 11 + Math.sin(t * 2) * 1.6, -7.4); ctx.stroke(); ctx.restore();
  const B = new Path2D(); B.ellipse(1, -4.4, 4.5, 4.6, 0.1, 0, TAU); shade(ctx, B, c, -4, 6); ctx.fillStyle = tone(c, 0.45); ctx.beginPath(); ctx.ellipse(-0.4, -3.6, 2.4, 3, 0, 0, TAU); ctx.fill();
  for (const s of [1, -1]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-1 + s * 2.8, -12.4, 2.2 + w, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e6aaa2'; ctx.beginPath(); ctx.arc(-1 + s * 2.8, -12.3, 1.35, 0, TAU); ctx.fill(); }
  const H = new Path2D(); H.moveTo(-4.8, -9.8); H.quadraticCurveTo(-3.6, -13.2, -0.4, -12.8); H.quadraticCurveTo(3.4, -12, 2.8, -8.8); H.quadraticCurveTo(1.6, -6.6, -1.6, -7.2); H.quadraticCurveTo(-4.4, -7.6, -5.6, -8.6); H.closePath(); shade(ctx, H, c, -5, 3);
  ctx.fillStyle = '#241318'; const bl = (t % 3.1) < 0.12 ? 0.15 : 1; ctx.beginPath(); ctx.ellipse(-2.4, -10, 0.72, 0.86 * bl, 0, 0, TAU); ctx.ellipse(0.9, -10, 0.72, 0.86 * bl, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2.6, -10.3, 0.24, 0, TAU); ctx.arc(0.7, -10.3, 0.24, 0, TAU); ctx.fill(); ctx.fillStyle = '#d9736e'; ctx.beginPath(); ctx.arc(-5.3 + w, -8.9, 0.6, 0, TAU); ctx.fill();
  modak(ctx, -2.4, -3.4, 0.62); ctx.fillStyle = tone(c, 0.2); for (const q of [-4.2, -0.6]) { ctx.beginPath(); ctx.ellipse(q, -4.6, 0.95, 0.75, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function modak(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const P = new Path2D(); P.moveTo(0, -5); P.quadraticCurveTo(1, -3.4, 3, -1.8); P.quadraticCurveTo(4, 1.6, 0, 1.8); P.quadraticCurveTo(-4, 1.6, -3, -1.8); P.quadraticCurveTo(-1, -3.4, 0, -5); P.closePath(); shade(ctx, P, '#fbe9c4', -4, 4); ctx.strokeStyle = 'rgba(150,100,40,0.5)'; ctx.lineWidth = 0.3; for (const q of [-1.8, -0.6, 0.6, 1.8]) { ctx.beginPath(); ctx.moveTo(0, -4.6); ctx.quadraticCurveTo(q * 1.4, -1.6, q, 1.6); ctx.stroke(); } ctx.restore(); }

export function drawGanesha(ctx, c, po, { x = 0, y = 0, height = 720, shadow = true } = {}) {
  const u = (height * (c.height || 1)) / 100, t = po.t, lt = po.lt ?? 99, fx = po.fx || {}, skin = c.skin, T = po.arm, aT = clamp(po.armT ?? 1, 0, 1.1);
  const wr = T === 'write', br = Math.sin(t * 1.7) * 0.45, sway = Math.sin(t * 0.9), look = clamp((po.lookX || 0) / 1.8 + (fx.look || 0), -1, 1);
  const talk = clamp(po.talk || 0, 0, 1), e = po.expr, blink = po.blink > 0 ? Math.max(0, 1 - po.blink * 1.4) : 1;
  const snapped = fx.broken || (fx.snap !== undefined && lt >= fx.snap), penBroken = fx.break !== undefined && lt >= fx.break, sinceSnap = fx.snap !== undefined ? lt - fx.snap : -1;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (shadow) { ctx.fillStyle = 'rgba(20,10,20,0.34)'; ctx.beginPath(); ctx.ellipse(0, 1.8, 40, 4.4, 0, 0, TAU); ctx.fill(); }
  // halo
  glow(ctx, 0, -68, 48 + Math.sin(t * 1.4) * 1.5, '255,214,120', 0.55 + (fx.halo || 0)); ctx.save(); ctx.translate(0, -70); ctx.rotate(t * 0.05); ctx.strokeStyle = 'rgba(255,226,140,0.5)'; ctx.lineWidth = 0.7; for (let i = 0; i < 28; i++) { ctx.rotate(TAU / 28); ctx.beginPath(); ctx.moveTo(29, 0); ctx.lineTo(i % 2 ? 34 : 37, 0); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, 28.4, 0, TAU); ctx.stroke(); ctx.restore();
  asana(ctx, c.accent);

  // ----- the two back arms: goad and noose -----
  for (const s of [-1, 1]) {
    const S0 = { x: s * 14, y: -48 }, h = { x: s * 29, y: -57 + Math.sin(t * 1.2 + s) * 0.6 }, E = { x: s * 24.5, y: -43 };
    ctx.save(); ctx.translate(h.x, h.y - 1); ctx.rotate(s * 0.16);
    if (s < 0) { ctx.strokeStyle = '#5b3008'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(0, 7); ctx.lineTo(0, -15); ctx.stroke(); ctx.strokeStyle = gold(ctx, -1, 1); ctx.lineWidth = 1.1; ctx.stroke(); const A = new Path2D(); A.moveTo(-0.9, -13); A.lineTo(0, -20); A.lineTo(0.9, -13); A.closePath(); A.moveTo(-0.8, -13.6); A.bezierCurveTo(-5.4, -15.6, -6.6, -11, -4.2, -9.2); A.bezierCurveTo(-4.8, -12, -3, -12.6, -0.8, -11.4); A.closePath(); ctx.fillStyle = '#d8dee6'; ctx.fill(A); ctx.strokeStyle = '#4d5663'; ctx.lineWidth = 0.3; ctx.stroke(A); }
    else { ctx.strokeStyle = '#6b2414'; ctx.lineWidth = 1.7; const R = () => { ctx.beginPath(); ctx.moveTo(-1, 7 + Math.sin(t * 1.6) * 0.5); ctx.quadraticCurveTo(2, 2, 0, -2); ctx.bezierCurveTo(-8, -7, -5.4, -18, 0.6, -17.6); ctx.bezierCurveTo(6.6, -17, 7, -7, 0, -2); ctx.quadraticCurveTo(-1.6, 3, 2.6, 7.4); ctx.stroke(); }; R(); ctx.strokeStyle = '#e8a63a'; ctx.lineWidth = 0.9; ctx.setLineDash([1.1, 0.7]); R(); ctx.setLineDash([]); }
    ctx.restore();
    limb(ctx, [S0, E, h], 8.6, 5, skin, -1, -0.13); ctx.save(); ctx.translate(h.x, h.y); ctx.scale(1.35, 1.35); hand(ctx, 0, 0, -Math.PI / 2 + s * 0.2, s, tone(skin, -0.05), 'hold'); ctx.restore();
    ctx.strokeStyle = gold(ctx, h.x - 3, h.x + 3); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(h.x - s * 0.9, h.y + 1.8, 2.7, 0.9, s * 0.5, 0, TAU); ctx.stroke();
  }

  // ----- ears, fanning slowly -----
  const hx = sway * 0.4 + look * 0.8, hy = -66 + br * 0.4, tilt = sway * 0.012 + (wr ? 0.035 : 0) + (po.tilt || 0) * 0.04 + (fx.snap !== undefined && lt > fx.snap - 0.35 && lt < fx.snap + 0.1 ? 0.06 * Math.sin((lt - fx.snap + 0.35) * 7) : 0);
  const headSpace = () => { ctx.translate(hx, hy + 12); ctx.rotate(tilt); ctx.translate(0, -12); };
  ctx.save(); headSpace();
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 9, -3); ctx.scale(s * (1 + Math.sin(t * 2.1 + s * 0.4) * 0.055 - s * look * 0.05), 1); ctx.rotate(Math.sin(t * 2.1) * 0.03);
    const E = new Path2D(); E.moveTo(0, -8); E.bezierCurveTo(6, -17, 19, -15, 20.6, -4); E.bezierCurveTo(21.6, 5, 15, 9.4, 12, 15); E.bezierCurveTo(9.4, 18, 4.4, 14.4, 0, 8); E.closePath(); const g = ctx.createRadialGradient(5, 0, 2, 8, 0, 18); g.addColorStop(0, tone(skin, -0.24)); g.addColorStop(0.6, tone(skin, -0.02)); g.addColorStop(1, tone(skin, 0.16)); ctx.fillStyle = g; ctx.fill(E); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.36; ctx.stroke(E);
    ctx.save(); ctx.clip(E); const I = new Path2D(); I.moveTo(1, -5.6); I.bezierCurveTo(6, -13, 15.6, -11.4, 17, -3.4); I.bezierCurveTo(17.4, 3, 12, 6.6, 9.8, 11.4); I.bezierCurveTo(7, 12.6, 4, 9, 1, 5.6); I.closePath(); ctx.fillStyle = 'rgba(232,110,100,0.38)'; ctx.fill(I); ctx.strokeStyle = 'rgba(130,45,40,0.25)'; ctx.lineWidth = 0.35; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(2, -2 + i * 1.6); ctx.quadraticCurveTo(8, -6 + i * 4, 14 - i, -8 + i * 5.6); ctx.stroke(); }
    ctx.restore();
    const dg = Math.sin(t * 2.6 + s) * 0.4; ctx.strokeStyle = gold(ctx, 8, 14); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(11 + dg, 16.6, 1.9, 0, TAU); ctx.stroke(); gem(ctx, 11 + dg, 19.2, 0.9, '#c0182a'); ctx.restore(); }
  ctx.restore();

  // ----- body -----
  crossedLegs(ctx, c, 30, t);
  const B = new Path2D(); B.moveTo(-6, -53); B.quadraticCurveTo(-15, -52, -17, -46); B.bezierCurveTo(-18.5, -40, -21.5 - br * 0.4, -32, -20.4, -24); B.bezierCurveTo(-18, -13, 18, -13, 20.4, -24); B.bezierCurveTo(21.5 + br * 0.4, -32, 18.5, -40, 17, -46); B.quadraticCurveTo(15, -52, 6, -53); B.closePath(); shade(ctx, B, skin, -20, 20);
  ctx.save(); ctx.clip(B); glow(ctx, -6, -34, 14, '255,240,220', 0.3); ctx.strokeStyle = tone(skin, -0.4); ctx.globalAlpha = 0.6; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-15, -40); ctx.quadraticCurveTo(-7, -36.4, -1, -39); ctx.moveTo(15, -40); ctx.quadraticCurveTo(7, -36.4, 1, -39); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0.4, -27, 0.7, 1, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  // sacred thread and shoulder cloth
  ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 0.55; for (const o of [0, 0.9]) { ctx.beginPath(); ctx.moveTo(12 + o, -52); ctx.bezierCurveTo(10 + o, -40, -4, -30 + o, -19, -27 + o); ctx.stroke(); }
  const D = new Path2D(); D.moveTo(9, -54); D.lineTo(20, -49); D.bezierCurveTo(18, -40, 20, -30, 22, -20); D.lineTo(14, -18); D.bezierCurveTo(13, -30, 11.6, -42, 9, -54); D.closePath(); shade(ctx, D, c.shirt, 8, 22); ctx.strokeStyle = '#f3cf63'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(9.4, -53); ctx.bezierCurveTo(12, -42, 13.4, -30, 14.4, -18); ctx.stroke(); ctx.restore();
  beads(ctx, hang(-12, 12, -51, 21, 36), 1.15, ['#ff9b21', '#ffb43a', '#f36d1f', '#fff4d8']); beads(ctx, hang(-8.6, 8.6, -51.6, 11, 21), 0.75, ['#ffe08a', '#e2a62e']); gem(ctx, 0, -40, 1.5, '#1f8a5b');

  // ----- head -----
  ctx.save(); headSpace();
  const H = new Path2D(); H.moveTo(-10.6, -6); H.bezierCurveTo(-11.8, -17, -4, -19.6, 0, -17.4); H.bezierCurveTo(4, -19.6, 11.8, -17, 10.6, -6); H.bezierCurveTo(12.6, 0, 12.4, 7, 8, 11.4); H.bezierCurveTo(4, 15, -4, 15, -8, 11.4); H.bezierCurveTo(-12.4, 7, -12.6, 0, -10.6, -6); H.closePath(); shade(ctx, H, skin, -12, 12);
  ctx.save(); ctx.clip(H); glow(ctx, -4, -9, 9, '255,244,226', 0.35); glow(ctx, -8.6, 5.4, 4.4, '226,84,70', 0.34); glow(ctx, 8.6, 5.4, 4.4, '226,84,70', 0.34); ctx.restore();
  // mouth: a warm smile that shows on both sides of the trunk
  { const sm = e === 'scared' ? 0.2 : e === 'stern' ? 0.3 : e === 'thinking' ? 0.55 : 1, o = talk * 2.6 + (e === 'scared' ? 1 : 0); ctx.fillStyle = '#7d2a26'; const M = new Path2D(); M.moveTo(-7.8, 8 - sm * 1.1); M.quadraticCurveTo(0, 12 + sm * 0.6, 7.8, 8 - sm * 1.1); M.quadraticCurveTo(5, 12.8 + o, 0, 13.2 + o); M.quadraticCurveTo(-5, 12.8 + o, -7.8, 8 - sm * 1.1); M.closePath(); if (o > 0.2) ctx.fill(M); const L = new Path2D(); L.moveTo(-7.6, 8.4 - sm); L.quadraticCurveTo(-4, 12.2 + o * 0.9, 0, 12.4 + o); L.quadraticCurveTo(4, 12.2 + o * 0.9, 7.6, 8.4 - sm); L.quadraticCurveTo(5, 14.6 + o, 0, 15 + o); L.quadraticCurveTo(-5, 14.6 + o, -7.6, 8.4 - sm); L.closePath(); ctx.fillStyle = tone(skin, -0.1); ctx.fill(L); ctx.strokeStyle = tone(skin, -0.52); ctx.lineWidth = 0.34; ctx.stroke(L); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 7.4, 8.6 - sm); ctx.quadraticCurveTo(s * 9, 7.6 - sm, s * 9.2, 6 - sm); ctx.stroke(); } }
  // tusks: his right one (s = -1) breaks to a clean stump
  for (const s of [-1, 1]) { const cut = s < 0 && snapped, P = new Path2D(); ctx.save(); ctx.translate(s * 5.6, 6.6); ctx.scale(s, 1);
    if (cut) { P.moveTo(-1.7, 0); P.quadraticCurveTo(-1.2, 2.4, 0.4, 3.6); P.lineTo(1.4, 2.9); P.lineTo(2, 3.5); P.lineTo(2.9, 2.2); P.quadraticCurveTo(1.9, 1.2, 1.7, -0.4); } else { P.moveTo(-1.7, 0); P.bezierCurveTo(-1, 5.6, 3, 10.4, 7.6, 10.8); P.bezierCurveTo(4.6, 8.2, 2.2, 4.6, 1.7, -0.4); } P.closePath(); ctx.fillStyle = ivory(ctx); ctx.fill(P); ctx.strokeStyle = '#8a6a38'; ctx.lineWidth = 0.32; ctx.stroke(P); ctx.strokeStyle = gold(ctx, -2, 2); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-1.8, 0.4); ctx.quadraticCurveTo(0, 1.4, 1.8, 0); ctx.stroke(); ctx.restore(); }
  // eyes
  const op = (e === 'happy' ? 0.82 : e === 'serene' ? 0.5 : e === 'scared' ? 1.2 : e === 'thinking' ? 0.7 : 0.95) * blink * (T === 'pranam' || T === 'dhyan' ? 0 : 1), dn = wr && e !== 'happy' ? 0.62 : 0;
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 6.3 + look * 0.4, -1.6); ctx.scale(s, 1); glow(ctx, 0, -0.4, 4.6, '130,50,40', 0.26); const up = 2.1 * op, lo = 1.1 * Math.min(1, op + 0.2);
    const S = () => { ctx.beginPath(); ctx.moveTo(-2.9, 0.6); ctx.bezierCurveTo(-1.6, -up, 1.4, -up * 1.3, 3.2, -0.4); ctx.bezierCurveTo(1.8, lo * 1.2, -1, lo * 1.5, -2.9, 0.6); ctx.closePath(); };
    if (op > 0.14) { S(); ctx.fillStyle = '#fffaf2'; ctx.fill(); ctx.save(); ctx.clip(); const ix = look * s * 0.95, iy = dn + (po.lookY || 0) * 0.12 - 0.1, g = ctx.createRadialGradient(ix, iy, 0.2, ix, iy, 1.75); g.addColorStop(0, '#2a1408'); g.addColorStop(0.6, '#6b3a18'); g.addColorStop(1, '#22100a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, 1.7, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0605'; ctx.beginPath(); ctx.arc(ix, iy, 0.8, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - 0.5 * s, iy - 0.6, 0.45, 0, TAU); ctx.arc(ix + 0.5 * s, iy + 0.5, 0.2, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = '#241009'; ctx.lineWidth = 0.6; ctx.beginPath(); if (op > 0.14) { ctx.moveTo(-2.9, 0.6); ctx.bezierCurveTo(-1.6, -up, 1.4, -up * 1.3, 3.2, -0.4); ctx.lineTo(3.8, -0.9); } else { ctx.moveTo(-2.8, 0); ctx.quadraticCurveTo(0, 1.6, 3.3, -0.2); } ctx.stroke(); ctx.strokeStyle = tone(skin, -0.45); ctx.lineWidth = 0.26; ctx.beginPath(); ctx.moveTo(-2.4, -up - 0.4); ctx.quadraticCurveTo(0.4, -up - 1.6, 3.1, -up * 0.5 - 1); ctx.stroke();
    const bl = (e === 'scared' ? -1.6 : e === 'happy' ? -0.6 : e === 'stern' ? 0.5 : 0) - (po.browPop || 0) * 0.3, inn = e === 'thinking' ? 0.8 : e === 'stern' ? 1.3 : 0; ctx.fillStyle = '#4a2415'; ctx.beginPath(); ctx.moveTo(-3, -3.6 + bl + inn); ctx.quadraticCurveTo(0.4, -5.8 + bl, 4, -3.4 + bl); ctx.quadraticCurveTo(0.4, -4.8 + bl, -3, -2.9 + bl + inn); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // trunk: from the brow down over the chest, curling to his left
  { const sw = Math.sin(t * 1.5) * 0.7 + talk * Math.sin(t * 8) * 0.5, pts = [], N = 26; const p0 = [0, -3], p1 = [-0.6, 11], p2 = [-3.6 + sw * 0.6, 23.4], p3 = [4 + sw, 24]; for (let i = 0; i <= N; i++) { const k = i / N, q = 1 - k; pts.push([q * q * q * p0[0] + 3 * q * q * k * p1[0] + 3 * q * k * k * p2[0] + k * k * k * p3[0], q * q * q * p0[1] + 3 * q * q * k * p1[1] + 3 * q * k * k * p2[1] + k * k * k * p3[1], mix(5, 2.4, Math.pow(k, 0.8))]); }
    // curled tip
    for (let i = 1; i <= 9; i++) { const a = Math.PI * 0.5 - i * 0.3; pts.push([p3[0] + Math.cos(a) * 3.4, p3[1] - 3.4 + Math.sin(a) * 3.4, 2.4 - i * 0.09]); }
    const L = [], R = []; pts.forEach(([px, py, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; L.push([px - (dy / l) * w, py + (dx / l) * w]); R.push([px + (dy / l) * w, py - (dx / l) * w]); });
    const P = new Path2D(); L.forEach(([a, b], i) => (i ? P.lineTo(a, b) : P.moveTo(a, b))); R.reverse().forEach(([a, b]) => P.lineTo(a, b)); P.closePath(); const g = ctx.createLinearGradient(-5, 0, 7, 0); g.addColorStop(0, tone(skin, -0.16)); g.addColorStop(0.4, tone(skin, 0.18)); g.addColorStop(1, tone(skin, -0.22)); ctx.save(); ctx.shadowColor = 'rgba(80,25,15,0.35)'; ctx.shadowBlur = 10; ctx.fillStyle = g; ctx.fill(P); ctx.restore();
    ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.34; ctx.beginPath(); L.slice(5).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); ctx.beginPath(); R.slice(0, R.length - 5).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); // open at the brow
    ctx.save(); ctx.clip(P); ctx.strokeStyle = tone(skin, -0.36); ctx.globalAlpha = 0.55; ctx.lineWidth = 0.32; for (let i = 6; i < pts.length - 2; i += 2) { const [px, py, w] = pts[i], b = pts[i + 1], an = Math.atan2(b[1] - py, b[0] - px); ctx.save(); ctx.translate(px, py); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(0, -w); ctx.quadraticCurveTo(0.9, 0, 0, w); ctx.stroke(); ctx.restore(); } ctx.restore(); ctx.globalAlpha = 1;
    // vermilion pattern on the upper trunk
    ctx.fillStyle = '#d8402a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 2.6 + i * 2, 0.62 - i * 0.12, 0, TAU); ctx.fill(); } }
  // tilak: three pale lines, red mark
  ctx.strokeStyle = '#fff4d6'; ctx.lineWidth = 0.75; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-3.8, -5.6 - i * 1.35); ctx.quadraticCurveTo(0, -5 - i * 1.35, 3.8, -5.6 - i * 1.35); ctx.stroke(); } ctx.fillStyle = '#c8241e'; ctx.beginPath(); ctx.ellipse(0, -6.6, 0.95, 1.8, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, -5.4); ctx.scale(1.12, 1.05); crown(ctx, 0, 3.5, t); ctx.restore();
  ctx.restore();

  // ----- desk and front arms -----
  if (!fx.noDesk) desk(ctx, fx.fillTo !== undefined ? mix(fx.fill || 0, fx.fillTo, clamp(lt / (fx.fillDur || 2), 0, 1)) : fx.fill ?? 0.4, t, fx);
  const v = fx.speed || 1, ph = (t * 0.55 * v) % 1, W = { x: mix(-13, 7, ph < 0.9 ? ph / 0.9 : 1 - (ph - 0.9) / 0.1), y: -21.4 + Math.sin(t * 13 * v) * 0.55 };
  const grip = { x: -3.4, y: -4.2 }, TUSK = { x: hx - 14.4, y: hy + 17 }, INK = { x: -21.6, y: -22.4 }; // where the point of the pen goes
  let tip = W, holdTusk = 0;
  if (fx.break !== undefined && lt >= fx.break) tip = lerpP({ x: -4, y: -21.4 }, { x: -5, y: -27 }, seg(lt, fx.break + 0.05, 0.3));
  let hR = { x: tip.x + grip.x, y: tip.y + grip.y };
  if (fx.reach !== undefined) { const st = { x: -8.4, y: -29 }; hR = lerpP(st, TUSK, seg(lt, fx.reach, 0.38)); if (lt > fx.snap - 0.3 && lt < fx.snap) { hR.x += Math.sin(lt * 46) * 0.3; hR.y += 0.5; } if (sinceSnap >= 0) { const up = { x: -25, y: -47 }, q = seg(sinceSnap, 0, 0.3); hR = lerpP(TUSK, up, q); if (fx.dip !== undefined) { const ik = { x: INK.x + grip.x, y: INK.y + grip.y }; hR = lerpP(hR, ik, seg(lt, fx.dip - 0.35, 0.35)); if (fx.write !== undefined) hR = lerpP(hR, { x: W.x + grip.x, y: W.y + grip.y }, seg(lt, fx.write - 0.3, 0.35)); } } }
  if (T === 'abhay') hR = lerpP({ x: -8.4, y: -26 }, { x: -25, y: -46 + Math.sin(t * 1.6) * 0.5 }, clamp(aT, 0, 1)); if (T === 'down') hR = { x: -12, y: -23 + br * 0.2 }; if (T === 'dhyan') hR = { x: -23.5, y: -15.5 + br * 0.15 };
  const hL = T === 'dhyan' ? { x: 23.5, y: -15.5 + br * 0.15 } : fx.modak ? { x: 13.5, y: -27 + br * 0.2 } : fx.noDesk && !fx.offer ? { x: 23.5, y: -15.5 + br * 0.15 } : fx.offer ? { x: 23, y: -34 } : { x: 14.6, y: -22.8 + br * 0.15 };
  const arm = (s, h0, mode) => { const S0 = { x: s * 14.6, y: -46.4 }, a = elbow(S0.x, S0.y, h0.x, h0.y, 15.4, 14, s, false), w = a.h, fa = Math.atan2(w.y - a.e.y, w.x - a.e.x);
    ctx.fillStyle = tone(skin, s < 0 ? 0.06 : -0.02); ctx.beginPath(); ctx.arc(S0.x, S0.y, 5, 0, TAU); ctx.fill(); limb(ctx, [S0, a.e, w], 9.8, 5.2, skin, -1, -0.1);
    const q3 = (k2) => { const q = 1 - k2, ax = a.e.x * 1.7 - (S0.x + w.x) * 0.35, ay = a.e.y * 1.7 - (S0.y + w.y) * 0.35; return { x: q * q * S0.x + 2 * q * k2 * ax + k2 * k2 * w.x, y: q * q * S0.y + 2 * q * k2 * ay + k2 * k2 * w.y }; };
    const cuff = (k0, w0) => { const p = q3(k0), r = q3(k0 + 0.08), dx = r.x - p.x, dy = r.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w0, ny = dx / l * w0; ctx.beginPath(); ctx.moveTo(p.x + nx, p.y + ny); ctx.lineTo(r.x + nx, r.y + ny); ctx.lineTo(r.x - nx, r.y - ny); ctx.lineTo(p.x - nx, p.y - ny); ctx.closePath(); ctx.fillStyle = '#edbb42'; ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.32; ctx.stroke(); gem(ctx, (p.x + r.x) / 2, (p.y + r.y) / 2, 0.9, '#c0182a'); }; cuff(0.26, 4.7); cuff(0.88, 3);
    const ang = mode === 'abhay' ? -Math.PI / 2 : mode === 'flat' ? 2.5 : mode === 'tusk' ? -0.2 : mode === 'knee' ? Math.PI / 2 - s * 0.75 : mode === 'palm' ? Math.PI + 0.12 : 0.75; ctx.save(); ctx.translate(w.x, w.y); ctx.scale(1.4, 1.4); hand(ctx, 0, 0, ang, s, tone(skin, 0.05), mode === 'abhay' || mode === 'flat' || mode === 'knee' || mode === 'palm' ? 'flat' : 'hold'); ctx.restore();
    if (mode === 'abhay') { ctx.strokeStyle = '#c8321e'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(w.x, w.y - 3.6, 1.3, 0, TAU); ctx.stroke(); ctx.fillStyle = '#c8321e'; ctx.beginPath(); ctx.arc(w.x, w.y - 3.6, 0.5, 0, TAU); ctx.fill(); } return w; };
  arm(1, hL, T === 'dhyan' || (fx.noDesk && !fx.modak && !fx.offer) ? 'knee' : fx.modak ? 'palm' : 'flat'); if (fx.modak && T !== 'dhyan') modak(ctx, hL.x - 5.6, hL.y - 3.6, 1.2);
  const wantTusk = fx.reach !== undefined && (sinceSnap < 0) && lt > fx.reach + 0.2, mode = T === 'abhay' ? 'abhay' : T === 'dhyan' ? 'knee' : T === 'down' ? 'flat' : wantTusk ? 'tusk' : 'hold';
  const pen = () => { const hx0 = hR.x, hy0 = hR.y; if (T === 'abhay' || T === 'down' || T === 'dhyan') return; const P = { x: hx0 - grip.x, y: hy0 - grip.y };
    if (po.held === 'dant' || sinceSnap >= 0) { const free = fx.dip === undefined ? 1 : 1 - seg(lt, fx.dip - 0.35, 0.35); tuskPen(ctx, mix(P.x, hx0 + 1, free), mix(P.y, hy0 - 10, free), mix(-2.3, 1.75, free), !free && (po.held === 'dant' || lt > fx.dip)); }
    else if (fx.reach === undefined && po.held === 'kalam') quill(ctx, P.x, P.y, -1.95, 24, penBroken); };
  arm(-1, hR, mode); pen();
  if (T !== 'abhay' && T !== 'down' && T !== 'dhyan' && mode === 'hold') { ctx.fillStyle = tone(skin, 0.06); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.3; const F = elbow(-14.6, -46.4, hR.x, hR.y, 15.4, 14, -1, false).h; if (fx.reach === undefined || sinceSnap >= 0) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(F.x + 2.6 - i * 0.3, F.y + 1.2 + i * 1.25, 2, 0.95, 0.75, 0, TAU); ctx.fill(); ctx.stroke(); } } // fingers wrap the pen
  // the pen snaps: the feather half flies off, splinters, a burst of light
  if (fx.break !== undefined && lt >= fx.break) { const d = lt - fx.break; ctx.save(); ctx.translate(-10 - d * 15, -34 - d * 34 + d * d * 44); ctx.rotate(-2.12 - d * 6.5); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(9, -0.3); ctx.stroke(); if (d < 1.6) plume(ctx, 21); ctx.restore(); for (let i = 0; i < 9; i++) { const a = hash(i) * TAU, r = d * (14 + hash(i + 5) * 22); ctx.fillStyle = `rgba(${i % 2 ? '60,30,80' : '190,130,60'},${clamp(1 - d * 1.5, 0, 1)})`; ctx.beginPath(); ctx.arc(-8 + Math.cos(a) * r, -30 + Math.sin(a) * r + d * d * 20, 0.8, 0, TAU); ctx.fill(); } const f = Math.max(0, 1 - d * 3); if (f) { glow(ctx, -8, -30, 26 * (1.3 - f * 0.4), '255,244,200', f * 0.9); sparkle(ctx, -8, -30, 15 * f, f); } }
  if (sinceSnap >= 0) { const f = Math.max(0, 1 - sinceSnap * 1.5); if (f) { const X = hx - 6, Y = hy + 10; glow(ctx, X - 4, Y + 3, 27 * (1.4 - f * 0.4), '255,222,120', f * 0.9); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = 6 + sinceSnap * 40; sparkle(ctx, X + Math.cos(a) * r, Y + Math.sin(a) * r, 3 * f, f); } } if (fx.dip === undefined || lt < fx.dip) sparkle(ctx, hR.x + 1, hR.y - 10, 4 + Math.sin(t * 7), 0.85); }
  if (fx.granth !== undefined) granth(ctx, t, clamp((lt - fx.granth) / 0.9, 0, 1));
  if (!fx.noMouse) mouse(ctx, 39, 1.4, t);
  ctx.restore();
  return { u, P: { headR: 15, headY: -66 }, top: y - 100 * u, headY: y - 66 * u, headR: 15 * u };
}

// the finished epic: a bound stack of palm leaves rising in light above the desk
function granth(ctx, t, k) {
  if (k <= 0) return; const s = smooth(k); ctx.save(); ctx.translate(0, mix(-24, -36, s) + Math.sin(t * 1.8) * 0.6); ctx.scale(0.7 + 0.3 * s, 0.7 + 0.3 * s); ctx.globalAlpha = clamp(k * 3, 0, 1);
  glow(ctx, 0, -2, 40, '255,226,130', 0.85); ctx.save(); ctx.rotate(t * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.fillStyle = 'rgba(255,240,180,0.22)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, -2.6); ctx.lineTo(38, 2.6); ctx.closePath(); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#f3dca0' : '#fff0c6'; ctx.strokeStyle = '#8a5f26'; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.roundRect(-20 + i * 0.12, 5.6 - i * 0.95, 40, 1.5, 0.5); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#8a1f22'; ctx.strokeStyle = EDGE; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.roundRect(-20.6, -9.6, 41.2, 10, 1.2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#f0c046'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.roundRect(-19.4, -8.5, 38.8, 7.8, 0.8); ctx.stroke();
  ctx.fillStyle = '#ffe28a'; ctx.font = '900 6.2px "DK Deva", "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('महाभारत', 0, -4.4);
  for (const q of [-15.4, 15.4]) { ctx.strokeStyle = '#e0791f'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(q, -9.8); ctx.lineTo(q, 7.2); ctx.stroke(); }
  for (let i = 0; i < 7; i++) { const a = t * 0.7 + i * 0.9; sparkle(ctx, Math.cos(a) * 25, Math.sin(a) * 13 - 2, 1.6 + Math.sin(t * 5 + i), 0.9); } ctx.restore();
}

export function drawVyasa(ctx, c, po, { x = 0, y = 0, height = 720, shadow = true } = {}) {
  const u = (height * (c.height || 1)) / 100, t = po.t, fx = po.fx || {}, skin = c.skin, turn = po.view === 'front' ? 0 : 0.62, f = FACE[po.expr] || FACE.neutral, T = po.arm, aT = clamp(po.armT ?? 1, 0, 1.1);
  const br = Math.sin(t * 1.6) * 0.4, sway = Math.sin(t * 0.8) * 0.5, white = '#ece6dc'; // hair
  if (fx.talk) po = { ...po, talk: clamp(0.35 + 0.45 * Math.sin(t * 11) + 0.25 * Math.sin(t * 17.3), 0, 0.9) }; if (T === 'pranam' && aT > 0.6) po = { ...po, blink: 1 };
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (shadow) { ctx.fillStyle = 'rgba(20,10,20,0.34)'; ctx.beginPath(); ctx.ellipse(0, 1.8, 36, 4, 0, 0, TAU); ctx.fill(); }
  ctx.scale(po.facing || 1, 1); asana(ctx, '#b9793a');
  const hx = turn * 1.8 + sway * 0.4, hy = -65 + br * 0.5, tilt = (po.tilt || 0) * 0.08 + Math.sin(t * 0.9) * 0.015 + (T === 'pranam' ? 0.07 : 0), headSpace = () => { ctx.translate(hx, hy); ctx.rotate(tilt); ctx.translate(0, 10); ctx.scale(1.12, 1.12); ctx.translate(0, -10); };
  ctx.save(); headSpace(); ctx.fillStyle = tone(white, -0.35); ctx.beginPath(); ctx.ellipse(-0.6 - turn, 4, 10, 12.4, 0, 0, TAU); ctx.fill(); for (let i = 0; i < 4; i++) { const q = i * 1.5; lock(ctx, [-6 - q * 0.4, -7, -8 - q, 3, -6.4 - q, 11, -8.6 - q + sway, 19 - q], [-9.4 - q * 0.3, -7, -12 - q * 0.6, 4, -10 - q * 0.8, 12, -11.8 - q * 0.6 + sway, 18 - q], white, 9, 200 + i * 9); lock(ctx, [5 + q * 0.4, -7, 7 + q * 0.4, 3, 6 + q * 0.4, 10, 7.4 + q * 0.4 + sway, 17 - q], [9 + q * 0.2, -7, 10.6 + q * 0.2, 4, 9.4 + q * 0.3, 11, 10.4 + q * 0.2 + sway, 16 - q], white, 8, 260 + i * 9); } ctx.restore();
  crossedLegs(ctx, c, 27, t);
  // lean chest, saffron cloth, rudraksha
  const B = new Path2D(); B.moveTo(hx - 4.6, -58); B.quadraticCurveTo(-5, -51, -8.6, -47.4); B.quadraticCurveTo(-13.6, -47, -15, -42.6); B.bezierCurveTo(-14.4, -36, -12, -30, -11.4, -18); B.lineTo(11.4, -18); B.bezierCurveTo(12, -30, 14.4, -36, 15, -42.6); B.quadraticCurveTo(13.6, -47, 8.6, -47.4); B.quadraticCurveTo(5, -51, hx + 4.6, -58); B.closePath(); shade(ctx, B, skin, -14, 14);
  ctx.save(); ctx.clip(B); { const g = ctx.createLinearGradient(0, -58, 0, -48); g.addColorStop(0, 'rgba(30,10,10,0.5)'); g.addColorStop(1, 'rgba(30,10,10,0)'); ctx.fillStyle = g; ctx.fillRect(-9, -58, 18, 10); } ctx.strokeStyle = tone(skin, -0.4); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10, -31 + i * 2.6); ctx.quadraticCurveTo(-5, -30 + i * 2.6, -2, -32 + i * 2.6); ctx.moveTo(10, -31 + i * 2.6); ctx.quadraticCurveTo(6, -30 + i * 2.6, 3, -32 + i * 2.6); ctx.stroke(); } ctx.globalAlpha = 1;
  const D = new Path2D(); D.moveTo(-17, -47); D.lineTo(-6, -50); D.bezierCurveTo(-2, -40, 6, -30, 14, -25); D.lineTo(14, -15); D.lineTo(-14, -15); D.bezierCurveTo(-15, -28, -17, -38, -17, -47); D.closePath(); shade(ctx, D, c.shirt, -16, 14); for (let i = 0; i < 8; i++) { ctx.strokeStyle = i % 2 ? tone(c.shirt, -0.38) : tone(c.shirt, 0.32); ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(-15 + i * 1.2, -48.6); ctx.bezierCurveTo(-11 + i * 1.4, -36, -4 + i * 1.6, -26 + i * 0.6, 14, -17 - i * 0.9); ctx.stroke(); } ctx.restore();
  beads(ctx, hang(-7, 8 + turn, -47.8, 20, 28, turn), 0.85, ['#7a3f1e', '#5c2b12']);

  const S = (s) => ({ x: s * 12.6, y: -43 }), g1 = Math.sin(t * 2.7), g2 = Math.sin(t * 1.9 + 1);
  const target = (s) => T === 'speak' ? (s > 0 ? { x: 21 + g1 * 1.8, y: -46 + g2 * 2.4 } : { x: -20, y: -17 + br * 0.3 }) : T === 'pranam' ? { x: s * 0.55 + 7.4, y: -32 + Math.sin(t * 1.6) * 0.25 } : { x: s * 20, y: -17 + br * 0.3 };
  const down = (s) => ({ x: s * 20, y: -17 });
  const pr = T === 'pranam', joined = (s) => { ctx.save(); ctx.translate(palm[s].x, palm[s].y); ctx.scale(1.15, 1.15); namaste(ctx, 0, 0, s, clamp(aT, 0, 1), skin, turn); ctx.restore(); }, palm = {}; // greeting: palms pressed, in front of the beard
  const arm = (s) => { const S0 = S(s), h0 = lerpP(down(s), target(s), clamp(aT, 0, 1)), a = elbow(S0.x, S0.y, h0.x, h0.y, pr ? mix(16, 13.6, aT) : 16, pr ? mix(14.6, 13, aT) : 14.6, s, false), w = a.h; palm[s] = w; if (pr && s > 0) joined(1); ctx.fillStyle = tone(skin, s < 0 ? 0.06 : -0.02); ctx.beginPath(); ctx.arc(S0.x, S0.y, 3.9, 0, TAU); ctx.fill(); limb(ctx, [S0, a.e, w], 7.4, 3.8, skin, -1, -0.13); const p = { x: mix(S0.x, a.e.x, 0.62), y: mix(S0.y, a.e.y, 0.62) }, an = Math.atan2(a.e.y - S0.y, a.e.x - S0.x) + Math.PI / 2; beads(ctx, [-2, -1, 0, 1, 2].map((q) => [p.x + Math.cos(an) * q * 1.5, p.y + Math.sin(an) * q * 1.5]), 0.85, ['#7a3f1e', '#5c2b12']);
    if (pr) return; ctx.save(); ctx.translate(w.x, w.y); ctx.scale(1.2, 1.2); hand(ctx, 0, 0, T === 'speak' && s > 0 ? -0.95 + g1 * 0.16 : T === 'pranam' ? -Math.PI / 2 : 1.3 - s * 0.1 + (s < 0 ? 0.6 : 0), s, tone(skin, 0.03), T === 'speak' && s > 0 ? 'flat' : T === 'pranam' ? 'flat' : 'soft'); ctx.restore(); if (s < 0 && T !== 'pranam') beads(ctx, Array.from({ length: 13 }, (_, i) => { const q = (i / 13) * TAU + t * 0.4; return [w.x - 0.6 + Math.cos(q) * 2.6, w.y + 6 + Math.sin(q) * 4]; }), 0.62, ['#7a3f1e', '#5c2b12']); };
  if (!pr) { arm(-1); if (T !== 'speak') arm(1); }

  ctx.save(); headSpace(); drawFace(ctx, { ...c, hairColor: '#d8d0c4' }, { ...po, browPop: (po.browPop || 0) + 3 }, { ...f, lift: f.lift + 0.35, inner: Math.max(f.inner, 0.35) }, turn, 1); const X = turn * 3.5, o = clamp(po.talk || 0, 0, 1) * 1.9;
  // wrinkles, tilak
  ctx.strokeStyle = tone(skin, -0.4); ctx.globalAlpha = 0.55; ctx.lineWidth = 0.24; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(X - 4, -5.6 - i * 1.1); ctx.quadraticCurveTo(X, -6.3 - i * 1.1, X + 3.6, -5.6 - i * 1.1); ctx.stroke(); } ctx.globalAlpha = 1; ctx.strokeStyle = '#f7e9c8'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(X - 0.8, -7.4); ctx.quadraticCurveTo(X - 0.6, -3, X, -2.6); ctx.quadraticCurveTo(X + 0.6, -3, X + 0.8, -7.4); ctx.stroke();
  // beard: side whiskers, long chin locks that leave the lips free, moustache
  const by = 9.2 + o; { const F = new Path2D(); F.moveTo(-8.8 + turn, 2); F.bezierCurveTo(-7.4 + turn, 6, X - 5, 7.6, X - 3.4, 9 + o * 0.4); F.quadraticCurveTo(X, by + 1.4, X + 3.2, 9 + o * 0.4); F.bezierCurveTo(X + 4.6, 7.6, 8 + turn, 6, 9 + turn * 0.6, 2); F.bezierCurveTo(10.4 + turn * 0.6, 12, X + 7, 20, X + 3 + sway, by + 20); F.lineTo(X - 3 + sway, by + 20); F.bezierCurveTo(X - 8, 20, -10 + turn, 12, -8.8 + turn, 2); F.closePath(); ctx.fillStyle = white; ctx.fill(F); }
  for (let i = -4; i <= 4; i++) { const q = i / 4, xx = X * 1.05 + q * 6.6, ln = 27 - Math.abs(i) * 2.6; lock(ctx, [xx - 0.6, by + 1.6 - q * q * 3, xx - 2.6, by + 6, xx - 1.6 - q + sway, by + 13, X + q * 3 - 1 + sway * 1.6, by + ln * 0.86], [xx + 0.6, by + 1.6 - q * q * 3, xx + 2.6, by + 6, xx + 1.4 - q + sway, by + 13, X + q * 3 + 1 + sway * 1.6, by + ln * 0.84], white, 7, 400 + i * 7); }
  lock(ctx, [-6.6 + turn * 1.4, 1, -7.4 + turn, 5, -6 + turn, 9, X - 5.4, 14], [-9.4 + turn, 0, -10 + turn, 6, -8.6 + turn, 11, X - 7.6, 15], white, 10, 460); lock(ctx, [8 + turn * 0.6, 1, 8.4 + turn * 0.6, 5, 7.4 + turn, 9, X + 4, 14], [9.6 + turn * 0.4, 0, 10 + turn * 0.4, 6, 9 + turn * 0.6, 11, X + 6, 15], white, 8, 470);
  for (const s of [-1, 1]) lock(ctx, [X * 1.1, 5.7, X + s * 1.8, 5.3, X + s * 4, 6.6, X + s * 6, 11.6], [X * 1.1, 6.8, X + s * 1.6, 7, X + s * 3.4, 8.4, X + s * 4.6, 12], white, 7, 480 + s);
  // hair drawn up into a topknot tied with rudraksha
  lock(ctx, [X * 0.5, -8.4, 5, -8.2, 8 + turn * 0.4, -5, 8.3 + turn * 0.5, 2], [X * 0.5, -14, 7, -15.4, 11.6, -9, 10, 3], white, 18, 500); lock(ctx, [X * 0.5, -8.4, -4.4, -8.2, -7.2 + turn, -5, -7.7 + turn, 2], [X * 0.5, -14, -8, -15.6, -12, -9, -10, 3], white, 20, 520);
  const K = new Path2D(); K.ellipse(X * 0.3 - 0.5, -17.6, 5.4, 5.2, 0, 0, TAU); shade(ctx, K, white, -6, 6); for (let i = 0; i < 7; i++) { ctx.strokeStyle = i % 2 ? 'rgba(110,95,80,0.45)' : 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.ellipse(X * 0.3 - 0.5, -17.6, 0.8 + i * 0.7, 1 + i * 0.64, 0.4 + i * 0.1, 0.3, 5.4); ctx.stroke(); } beads(ctx, hang(X * 0.3 - 5.4, X * 0.3 + 4.6, -14, 1.2, 9), 0.75, ['#7a3f1e', '#5c2b12']);
  ctx.restore(); if (T === 'speak') arm(1); if (pr) { arm(1); arm(-1); joined(-1); }
  ctx.restore();
  return { u, P: { headR: 12, headY: -65 }, top: y - 92 * u, headY: y - 65 * u, headR: 12.4 * u };
}
