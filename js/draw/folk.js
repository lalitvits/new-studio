// "folk" look (mohframe horror, first used in mf-01-pishach-gaon): painted night figures, moonlit cool shade + warm fire/diya rim,
// gaunt village faces, strands of hair, rough homespun cloth. character.style === 'folk'; other looks are not touched.
// Units as human.js: 1 = 1/100 of the drawing height, feet at y = 0, up is negative, +x is where the person faces.
// Kinds (c.kind): 'boy', 'amma', 'mukhiya', 'pujari', 'pishach'. Pose extras in po.fx: pose 'stand'|'sit'|'hunch'|'crawl', tear 0-1,
// glow 0-1 (eyes), rim '#hex' (warm light from the facing side), diyaLit (default true), smile 0-1 (the wrong smile), sniff 0-1.
import { clamp, mix, TAU, hash, tone, lock, limb, hand, elbow } from './human.js';

const HEAD_Y = -106, SY = -87.5;
const FACE = { // lift, inner, eye opening, mouth curve, width
  neutral: { lift: 0, inner: 0, eye: 0.95, curve: 0.05, w: 1 },
  scared: { lift: 0.95, inner: 1, eye: 1.25, curve: -0.6, w: 0.9, open: 0.35 },
  shocked: { lift: 1.1, inner: 0.6, eye: 1.35, curve: -0.3, w: 0.8, open: 0.8 },
  sad: { lift: 0.1, inner: 1, eye: 0.8, curve: -0.9, w: 0.92 },
  smile: { lift: 0.2, inner: 0, eye: 0.82, curve: 1, w: 1.25 },
  creepy: { lift: -0.1, inner: -0.4, eye: 1.05, curve: 1.15, w: 1.45, teeth: 1 },
  angry: { lift: -0.4, inner: -1, eye: 0.9, curve: -0.5, w: 1 },
  sniff: { lift: 0.5, inner: 0.2, eye: 0.08, curve: 0.2, w: 0.9, up: 1 },
  awe: { lift: 0.8, inner: 0.5, eye: 1.2, curve: 0, w: 0.85, open: 0.5 },
};
const KIND = { // build per kind
  boy: { sh: 12.6, waist: 9.2, neck: 3.2, male: 1, old: 0 },
  amma: { sh: 12.4, waist: 9.6, neck: 3, male: 0, old: 0.25 },
  mukhiya: { sh: 13.6, waist: 9.4, neck: 3.4, male: 1, old: 1 },
  pujari: { sh: 14.2, waist: 11.8, neck: 3.6, male: 1, old: 0.85 },
  pishach: { sh: 13.4, waist: 9, neck: 3.2, male: 1, old: 0.4 },
};

function grad(ctx, x0, x1, col, lo = 0.14, hi = -0.38) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, tone(col, lo)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, hi)); return g; }
function blob(ctx, x, y, rx, ry, col) { ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore(); }

// a clay diya with a living flame; (x, y) = the bottom of the bowl, s = size (units), lit 0-1
export function diya(ctx, x, y, s, t, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) { const g = ctx.createRadialGradient(0, -3.4, 0, 0, -3.4, 16); g.addColorStop(0, `rgba(255,190,90,${0.55 * lit})`); g.addColorStop(0.4, `rgba(255,140,40,${0.18 * lit})`); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -3.4, 16, 0, TAU); ctx.fill(); }
  ctx.fillStyle = grad(ctx, -3.6, 3.6, '#9a4a22', 0.2, -0.45); ctx.strokeStyle = '#3b170a'; ctx.lineWidth = 0.18;
  ctx.beginPath(); ctx.moveTo(-3.6, -1.6); ctx.quadraticCurveTo(-3.2, 0.4, 0, 0.5); ctx.quadraticCurveTo(3.2, 0.4, 4.4, -1.9); ctx.lineTo(5.2, -2.2); ctx.lineTo(3.4, -1.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a2a10'; ctx.beginPath(); ctx.ellipse(0.2, -1.65, 3.6, 0.55, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,200,90,0.6)'; ctx.beginPath(); ctx.ellipse(0.2, -1.6, 3, 0.35, 0, 0, TAU); ctx.fill();
  if (lit > 0) { const fl = 1 + Math.sin(t * 17) * 0.08 + Math.sin(t * 29) * 0.05, sw = Math.sin(t * 6.3) * 0.35;
    ctx.save(); ctx.translate(4.2, -2.2); ctx.scale(lit, lit * fl);
    ctx.fillStyle = 'rgba(255,140,40,0.85)'; ctx.beginPath(); ctx.moveTo(-1.1, 0); ctx.quadraticCurveTo(-1.3, -2.6, sw, -4.8); ctx.quadraticCurveTo(1.3, -2.6, 1.1, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.moveTo(-0.55, -0.1); ctx.quadraticCurveTo(-0.6, -1.8, sw * 0.6, -3.2); ctx.quadraticCurveTo(0.6, -1.8, 0.55, -0.1); ctx.closePath(); ctx.fill(); ctx.restore(); }
  else { ctx.strokeStyle = 'rgba(200,200,210,0.35)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(4.2, -2.4); ctx.bezierCurveTo(5 + Math.sin(t * 2) , -5, 3 + Math.sin(t * 2.6), -7, 4.6, -10); ctx.stroke(); }
  ctx.restore();
}
// silver kangan with little bells, (x, y) centre, r radius (units)
export function kangan(ctx, x, y, r, t, tilt = 0.35) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#f4f6fa'); g.addColorStop(0.45, '#9aa2b0'); g.addColorStop(0.6, '#e9edf3'); g.addColorStop(1, '#5d6470');
  ctx.strokeStyle = g; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.ellipse(0, 0, r, r * tilt, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.4, bx = Math.cos(a) * r, by = Math.sin(a) * r * tilt + r * 0.22 + Math.sin(t * 5 + i) * 0.08 * r;
    const bg = ctx.createRadialGradient(bx - r * 0.05, by - r * 0.06, 0, bx, by, r * 0.16); bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.5, '#b9c0cc'); bg.addColorStop(1, '#4b505a'); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, r * 0.14, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function eye(ctx, x, y, w, dir, open, f, po, c) {
  const pis = c.kind === 'pishach' || c.kind === 'mukhiya' || !!po.fx?.yellow, glow = po.fx?.glow ?? (pis ? 1 : 0); // fx.yellow: anyone's eyes turn
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * w, 1);
  const up = 1.5 * open, lo = 0.65 * Math.min(1, open + 0.25);
  const shape = () => { ctx.beginPath(); ctx.moveTo(-2.15, 0.35); ctx.bezierCurveTo(-1.3, -up * 0.95, 0.7, -up * 1.3, 2.25, -0.25); ctx.bezierCurveTo(1.3, lo * 1.2, -0.9, lo * 1.35, -2.15, 0.35); ctx.closePath(); };
  blob(ctx, 0, -0.4, 3.8, 3.2, `rgba(40,20,30,${0.3 + (c.old ? 0.2 : 0) + (pis ? 0.25 : 0)})`); // deep sockets
  if (open > 0.1) {
    shape(); ctx.fillStyle = pis ? '#d9c37a' : po.fx?.red ? '#f0d8d0' : '#efe7dd'; ctx.fill(); ctx.save(); ctx.clip();
    const ix = clamp(po.lookX * 0.28 * dir, -0.75, 0.75), iy = clamp(po.lookY * 0.18, -0.5, 0.5) - 0.1, ir = f.eye > 1.15 ? 1.0 : 1.22;
    if (pis) { const ig = ctx.createRadialGradient(ix, iy, 0.1, ix, iy, 1.5); ig.addColorStop(0, '#fff6a8'); ig.addColorStop(0.5, '#ffc21a'); ig.addColorStop(1, '#a35a00'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, 1.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#120806'; ctx.beginPath(); ctx.ellipse(ix, iy, 0.22, 1.05, 0, 0, TAU); ctx.fill(); }
    else { const ig = ctx.createRadialGradient(ix, iy, 0.2, ix, iy, ir); ig.addColorStop(0, '#3a1e0e'); ig.addColorStop(0.6, '#5d3418'); ig.addColorStop(1, '#1b0c06'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
      ctx.fillStyle = '#080404'; ctx.beginPath(); ctx.arc(ix, iy, f.eye > 1.15 ? 0.34 : 0.55, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,250,235,0.95)'; ctx.beginPath(); ctx.arc(ix - 0.4 * dir, iy - 0.42, 0.28, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(40,15,15,0.3)'; ctx.fillRect(-3, -3, 6, 3 - up * 0.42);
    if (po.fx?.wet || (po.fx?.tear || 0) > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(-1.5, lo * 0.6); ctx.quadraticCurveTo(0, lo * 1.0, 1.5, lo * 0.3); ctx.stroke(); }
    ctx.restore();
    if (pis && glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; blob(ctx, 0, -0.1, 3.2 * (0.8 + glow * 0.4), 2.2, `rgba(255,190,40,${0.35 * glow})`); ctx.restore(); }
  }
  ctx.strokeStyle = '#140a08'; ctx.lineCap = 'round'; ctx.lineWidth = 0.5; ctx.beginPath();
  if (open > 0.1) { ctx.moveTo(-2.15, 0.35); ctx.bezierCurveTo(-1.3, -up * 0.95, 0.7, -up * 1.3, 2.25, -0.25); ctx.lineTo(2.45, -0.4); }
  else { ctx.moveTo(-2.1, 0.1); ctx.quadraticCurveTo(0.1, 1.0, 2.4, 0); }
  ctx.stroke();
  ctx.lineWidth = 0.2; ctx.strokeStyle = 'rgba(40,20,15,0.6)'; ctx.beginPath(); ctx.moveTo(-1.6, -up - 0.3); ctx.quadraticCurveTo(0.4, -up - 1.1, 2.2, -up * 0.5 - 0.8); ctx.stroke();
  if (c.old) { ctx.beginPath(); ctx.moveTo(-1.6, lo + 0.9); ctx.quadraticCurveTo(0, lo + 1.6, 1.9, lo + 0.6); ctx.moveTo(2.6, -0.2); ctx.lineTo(3.6, 0.5); ctx.moveTo(2.6, 0.4); ctx.lineTo(3.4, 1.4); ctx.stroke(); }
  ctx.restore();
}

function face(ctx, c, po, f, turn) {
  const K = KIND[c.kind] || KIND.boy, s = c.skin, fx = turn * 3.5, m = K.male, old = c.old ?? K.old, gaunt = c.kind === 'mukhiya' || c.kind === 'pishach' ? 1 : c.kind === 'boy' ? 0.35 : 0.15;
  const skull = () => {
    ctx.beginPath(); ctx.moveTo(-8.6, -2);
    ctx.bezierCurveTo(-9.2, -15.2 - (c.bald ? 1.2 : 0), 9.2, -15.2 - (c.bald ? 1.2 : 0), 8.6, -2);
    ctx.bezierCurveTo(8.6 - gaunt * 0.9, 3, 7.4 + turn * 0.6 + m * 0.6 - gaunt * 0.6, 6, 4.8 + turn * 1.6 + m * 0.6, 9.4 + m * 0.6 + gaunt * 0.6);
    ctx.bezierCurveTo(3 + turn * 2.2, 12 + m * 0.8 + gaunt, -1.8 + turn * 3.2 - m * 0.8, 12.4 + m * 0.6 + gaunt, -3.6 + turn * 2 - m * 1.2, 10.3 + gaunt * 0.6);
    ctx.bezierCurveTo(-7.2 + turn * 0.8 + gaunt * 0.6, 7.4, -8.6 + gaunt * 0.9, 3, -8.6, -2); ctx.closePath();
  };
  ctx.fillStyle = tone(s, -0.1); ctx.strokeStyle = tone(s, -0.5); ctx.lineWidth = 0.26; // ears
  const er = c.kind === 'mukhiya' ? 1.35 : 1;
  for (const sd of turn > 0.2 ? [-1] : [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 8.6 + turn * 1.4, 1.2 - (er - 1) * 2, 1.5 * er, 2.8 * er, sd * 0.12, 0, TAU); ctx.fill(); ctx.stroke(); }
  skull();
  const g = ctx.createLinearGradient(-9, -8, 9, 9); g.addColorStop(0, tone(s, 0.16)); g.addColorStop(0.45, s); g.addColorStop(1, tone(s, -0.3)); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  if (!c.bald) blob(ctx, 0, -10, 11, 5, 'rgba(40,20,20,0.3)');
  else { blob(ctx, -3 + fx, -10, 5, 3, 'rgba(255,245,225,0.22)'); }
  blob(ctx, -5 + fx * 0.8, 4.4, 3.4, 2.4, gaunt > 0.5 ? 'rgba(30,20,30,0.3)' : 'rgba(190,80,70,0.18)'); blob(ctx, 5.2 + fx * 0.7, 4.4, 3, 2.3, gaunt > 0.5 ? 'rgba(30,20,30,0.34)' : 'rgba(180,70,60,0.16)');
  if (gaunt) { blob(ctx, -5.6 + fx, 6.2, 2.4, 2.6, `rgba(20,10,20,${0.28 * gaunt})`); blob(ctx, 6 + fx, 6.2, 2.4, 2.6, `rgba(20,10,20,${0.32 * gaunt})`); }
  blob(ctx, 1 + turn * 2, 12, 8, 3, 'rgba(40,20,25,0.32)');
  if (c.ash) { ctx.globalAlpha = 0.5 * c.ash; for (let i = 0; i < 14; i++) blob(ctx, (hash(i * 3.3) - 0.5) * 15, (hash(i * 1.7) - 0.5) * 20, 1.2 + hash(i) * 1.6, 0.8 + hash(i + 2), 'rgba(200,200,205,0.7)'); ctx.globalAlpha = 1; }
  if (old) { ctx.strokeStyle = 'rgba(40,20,15,0.4)'; ctx.lineWidth = 0.22; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-5 + fx, -7.6 + i * 1.3); ctx.quadraticCurveTo(fx, -8.4 + i * 1.3, 5 + fx, -7.6 + i * 1.3); ctx.stroke(); } }
  ctx.restore();
  skull(); ctx.strokeStyle = tone(s, -0.55); ctx.lineWidth = 0.3; ctx.stroke();

  const noBlink = c.noBlink || c.kind === 'pishach' || c.kind === 'mukhiya';
  const blink = !noBlink && po.blink > 0 ? 0 : 1, open = f.eye * blink, brow = c.bald ? tone(s, -0.3) : tone(c.hairColor, 0.05);
  for (const sd of [-1, 1]) {
    const far = turn > 0 && sd > 0, w = far ? 1 - turn * 0.34 : 1, x = sd * 3.95 * (1 - turn * 0.12) + fx * 0.92;
    eye(ctx, x, 0.7, w, sd, open, f, po, { ...c, old });
    const by = -2.7 - f.lift * 0.65, inn = f.inner * 1.3;
    ctx.save(); ctx.translate(x, by); ctx.scale(sd * w, 1); ctx.fillStyle = brow;
    ctx.beginPath(); ctx.scale(1.05, m ? 1.4 : 1); ctx.moveTo(-2.3, 0.35 - inn); ctx.quadraticCurveTo(0.4, -1.35 - inn * 0.3, 2.95, 0.25 + inn * 0.4); ctx.quadraticCurveTo(0.5, -0.55 - inn * 0.3, -2.25, 1.05 - inn); ctx.closePath(); ctx.fill();
    if (c.browWhite) { ctx.strokeStyle = '#e8e4dc'; ctx.lineWidth = 0.18; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 0.85, 0.4); ctx.lineTo(-1.6 + i * 0.85, -0.9); ctx.stroke(); } }
    ctx.restore();
  }
  // nose (longer and hooked when old or a pishach)
  const nx = fx * 1.12, d = 0.5 + turn, L = 1 + (c.kind === 'mukhiya' ? 0.35 : 0) + m * 0.1;
  ctx.strokeStyle = tone(s, -0.42); ctx.lineCap = 'round'; ctx.lineWidth = 0.32;
  ctx.beginPath(); ctx.moveTo(nx + 0.75 * d, 0.6); ctx.quadraticCurveTo(nx + 1.1 * d, 2.8 * L, nx + 1.5 * d, 4.1 * L); ctx.quadraticCurveTo(nx + 1.7 * d, 5.1 * L, nx + 0.5, 5.3 * L); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(nx - 1.45, 4.5 * L); ctx.quadraticCurveTo(nx - 1.8, 5.4 * L, nx - 0.85, 5.35 * L); ctx.stroke();
  ctx.fillStyle = tone(s, -0.62); for (const q of [-0.72, 0.62]) { ctx.beginPath(); ctx.ellipse(nx + q, 5.25 * L + (f.up ? -0.2 : 0), 0.38 + (f.up || 0) * 0.15, 0.2 + (f.up || 0) * 0.12, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,240,220,0.3)'; ctx.beginPath(); ctx.ellipse(nx + 0.1, 3.9 * L, 0.5, 0.65, 0, 0, TAU); ctx.fill();
  if (c.kind === 'pujari') { ctx.strokeStyle = '#f2efe6'; ctx.lineWidth = 0.55; for (const q of [-1.2, 0, 1.2]) { ctx.beginPath(); ctx.moveTo(fx - 3.4, -6.6 + q * 0.9); ctx.quadraticCurveTo(fx, -7.2 + q * 0.9, fx + 3.4, -6.6 + q * 0.9); ctx.stroke(); } ctx.fillStyle = '#c41e1e'; ctx.beginPath(); ctx.arc(fx, -5.6, 0.6, 0, TAU); ctx.fill(); }
  // mouth: talk from the voice, the wrong smile, open in fear
  const talk = clamp(po.talk || 0, 0, 1), smile = po.fx?.smile ?? 0, ff = smile > 0 ? { ...f, curve: mix(f.curve, FACE.creepy.curve, smile), w: mix(f.w, FACE.creepy.w, smile), teeth: smile > 0.4 ? 1 : f.teeth } : f;
  const mx = fx * 1.08, my = 7.7 + gaunt * 0.3, w = 2.5 * ff.w * (1 - turn * 0.12), cu = ff.curve * 0.62, o = Math.max(talk * 1.8, (ff.open || 0) * 2);
  const lip = c.lip || (m ? tone(s, -0.22) : '#9e4840');
  ctx.save(); ctx.translate(mx, my);
  if (o > 0.15 || ff.teeth) { ctx.fillStyle = '#2a0a0e'; ctx.beginPath(); ctx.moveTo(-w * 0.92, -cu * 0.8); ctx.quadraticCurveTo(0, -0.5, w * 0.92, -cu * 0.8); ctx.quadraticCurveTo(0, Math.max(o, ff.teeth ? 0.9 : 0) * 1.9 + 0.3, -w * 0.92, -cu * 0.8); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = c.kind === 'pishach' || c.kind === 'mukhiya' ? '#d8c99a' : '#f2ece2';
    if (ff.teeth && (c.kind === 'mukhiya' || c.kind === 'pishach')) { for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.27 - w * 0.12, -0.8); ctx.lineTo(i * w * 0.27 + w * 0.12, -0.8); ctx.lineTo(i * w * 0.27, 0.6 + (Math.abs(i) === 2 ? 0.7 : 0) + hash(i + 5) * 0.4); ctx.closePath(); ctx.fill(); } }
    else ctx.fillRect(-w * 0.65, -0.6, w * 1.3, 0.9);
    ctx.restore(); }
  ctx.fillStyle = tone(lip, -0.1); ctx.beginPath(); ctx.moveTo(-w, -cu); ctx.quadraticCurveTo(-w * 0.45, -0.7, -0.35, -0.8); ctx.quadraticCurveTo(0, -0.58, 0.35, -0.8); ctx.quadraticCurveTo(w * 0.45, -0.7, w, -cu); ctx.quadraticCurveTo(0, 0.05 + cu * 0.5, -w, -cu); ctx.fill();
  if (!(o > 0.15 || ff.teeth)) { ctx.fillStyle = tone(lip, 0.08); ctx.beginPath(); ctx.moveTo(-w * 0.9, -cu * 0.9); ctx.quadraticCurveTo(0, 0.1 + cu * 0.5, w * 0.9, -cu * 0.9); ctx.quadraticCurveTo(0, 1.2 + cu * 0.3, -w * 0.9, -cu * 0.9); ctx.fill();
    ctx.strokeStyle = '#3a1512'; ctx.lineWidth = 0.27; ctx.beginPath(); ctx.moveTo(-w, -cu); ctx.quadraticCurveTo(0, 0.1 + cu * 0.5, w, -cu); ctx.stroke(); }
  else { ctx.fillStyle = tone(lip, 0.05); ctx.beginPath(); ctx.moveTo(-w * 0.9, -cu * 0.8); ctx.quadraticCurveTo(0, Math.max(o, ff.teeth ? 0.9 : 0) * 1.9 + 0.3, w * 0.9, -cu * 0.8); ctx.quadraticCurveTo(0, Math.max(o, 0.9) * 1.9 + 1.2, -w * 0.9, -cu * 0.8); ctx.fill(); }
  ctx.strokeStyle = tone(s, -0.4); ctx.lineWidth = 0.22;
  if (ff.curve > 0.6 || old > 0.5) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * (w + 0.8), -2.4); ctx.quadraticCurveTo(sd * (w + 1.5), -0.6, sd * (w + 0.6), 0.9); ctx.stroke(); }
  ctx.restore();
  if (c.mustache) for (const sd of [-1, 1]) lock(ctx, [fx * 1.1, 6.3, fx + sd * 1.6, 6, fx + sd * 3.4, 6.9, fx + sd * 4.6, 8.2], [fx * 1.1, 7.1, fx + sd * 1.5, 7.3, fx + sd * 3.6, 7.9, fx + sd * 4.8, 8.6], c.hairColor, 6, 300 + sd);
  if (c.beard) { lock(ctx, [-6.8 + turn, 4, -6.4, 11, -3, 14.5, fx, 17.5], [-3.2 + fx, 9.4, -2.4 + fx, 11.4, 2.4 + fx, 11.4, 3.2 + fx, 9.4], c.hairColor, 14, 520); lock(ctx, [6.8 + turn, 4, 6.4 + turn, 11, 3 + turn * 2, 14.5, fx, 17.5], [3.2 + fx, 9.4, 2.6 + fx, 12, 0.5 + fx, 14, fx, 15], c.hairColor, 14, 540);
    for (const sd of [-1, 1]) lock(ctx, [fx + sd * 0.4, 6.1, fx + sd * 1.8, 5.8, fx + sd * 3.2, 6.6, fx + sd * 3.8, 9.6], [fx + sd * 0.4, 6.9, fx + sd * 1.6, 7, fx + sd * 2.8, 7.4, fx + sd * 3.2, 9.8], c.hairColor, 6, 560 + sd); }
  if (c.bindi) { ctx.fillStyle = '#a3101a'; ctx.beginPath(); ctx.arc(fx * 1.02, -3.1, 0.62, 0, TAU); ctx.fill(); }
  // a single tear that runs down the near cheek
  const tr = po.fx?.tear || 0;
  if (tr > 0) { const tx = -3.95 + fx * 0.9 - 0.6, ty = 2.2 + tr * 9; ctx.strokeStyle = 'rgba(230,240,255,0.55)'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(tx, 2.2); ctx.quadraticCurveTo(tx - 0.5, (2.2 + ty) / 2, tx - 0.3, ty); ctx.stroke();
    const dg = ctx.createRadialGradient(tx - 0.45, ty - 0.2, 0, tx - 0.3, ty, 0.9); dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.6, 'rgba(200,225,255,0.9)'); dg.addColorStop(1, 'rgba(140,170,220,0.4)'); ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(tx - 0.3, ty - 1.2); ctx.quadraticCurveTo(tx + 0.5, ty, tx - 0.3, ty + 0.75); ctx.quadraticCurveTo(tx - 1.1, ty, tx - 0.3, ty - 1.2); ctx.fill(); }
}

function hairFront(ctx, c, turn, t) {
  const h = c.hairColor, wob = Math.sin(t * 1.3) * 0.3;
  if (c.bald) { // a few wisps over the ears
    for (const sd of turn > 0.2 ? [-1] : [-1, 1]) lock(ctx, [sd * 8.2, -6, sd * 9.2, -4, sd * 9.6, -1, sd * 9.4, 1.5], [sd * 9.6, -6.6, sd * 10.6, -4, sd * 10.6, -1, sd * 10, 1.8], h, 6, 40 + sd);
    return; }
  if (c.kind === 'boy' || c.kind === 'pishach') { // messy, sweaty locks falling over the forehead
    const n = c.kind === 'boy' ? 7 : 5;
    lock(ctx, [-9.4, -1, -10.4, -10, -6, -16.6, 2, -15.6], [-8.6, 0.6, -9, -12.6, -2, -18.6, 8.6, -12], h, 34, 61);
    for (let i = 0; i < n; i++) { const x0 = -7 + i * 2.3 + turn * 2, len = 4 + hash(i * 7.1) * 4.5, sw = (hash(i * 3.3) - 0.5) * 3 + wob;
      lock(ctx, [x0 - 1.6, -12.6, x0 - 2, -10, x0 + sw - 1, -8, x0 + sw - 0.4, -12.4 + len + 2], [x0 + 1.5, -12.8, x0 + 1.2, -10, x0 + sw + 0.8, -8.5, x0 + sw + 0.4, -12.4 + len + 1.6], h, 7, 80 + i * 5); }
    for (const sd of turn > 0.2 ? [-1] : [-1, 1]) lock(ctx, [sd * 7.6, -9, sd * 8.6, -5, sd * 8.8, -2, sd * 8.6 + wob * sd, 2.5], [sd * 9.4, -9.6, sd * 10.4, -5, sd * 10.4, -2, sd * 9.6 + wob * sd, 3], h, 9, 140 + sd);
    return; }
  if (c.kind === 'pujari') { // white hair swept back to a small shikha, receding
    lock(ctx, [-8.6, -2, -9.6, -9, -6, -13.8, 0, -14.4], [-9.4, -1, -10.6, -10.4, -6.4, -15.4, 0, -15.4], h, 18, 31, 0);
    lock(ctx, [8.6, -2, 9.6, -9, 6, -13.8, 0, -14.4], [9.4, -1, 10.6, -10.4, 6.4, -15.4, 0, -15.4], h, 18, 33, 0); return; }
  // amma: centre parting, hair pulled back under the pallu
  const p = turn * 2;
  lock(ctx, [p, -8.2, p + 3.6, -7.8, 7.6, -5, 8.2, 0.6], [p, -12.9, p + 6.4, -15, 11.4, -9.6, 9.9, 1.2], h, 26, 11);
  lock(ctx, [p, -8.2, p - 4.4, -7.9, -7.1 + turn * 1.6, -4.6, -7.7 + turn * 1.4, 0.4], [p, -12.9, p - 7.8, -15.2, -12, -9.4, -10, 1.4], h, 30, 41);
  ctx.strokeStyle = '#a3101a'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(p, -8.3); ctx.lineTo(p - 0.3, -12.4); ctx.stroke();
}

// cloth with soft vertical folds
function cloth(ctx, path, col, x0, x1, folds = 0, seed = 1) {
  ctx.fillStyle = grad(ctx, x0, x1, col); ctx.fill(path);
  ctx.save(); ctx.clip(path);
  for (let i = 0; i < folds; i++) { const fx = mix(x0, x1, (i + 0.5) / folds) + (hash(seed + i) - 0.5) * 2; ctx.strokeStyle = i % 2 ? 'rgba(20,10,20,0.22)' : 'rgba(255,255,255,0.1)'; ctx.lineWidth = 0.5 + hash(seed + i * 2) * 0.4; ctx.beginPath(); ctx.moveTo(fx, -100); ctx.bezierCurveTo(fx + 1.5, -70, fx - 1.5, -40, fx + 0.5, 0); ctx.stroke(); }
  // homespun weave
  ctx.globalAlpha = 0.08; ctx.strokeStyle = '#000'; ctx.lineWidth = 0.15; for (let y = -100; y < 2; y += 1.2) { ctx.beginPath(); ctx.moveTo(x0 - 20, y); ctx.lineTo(x1 + 20, y + 0.4); ctx.stroke(); } ctx.globalAlpha = 1;
  ctx.restore(); ctx.strokeStyle = tone(col, -0.6); ctx.lineWidth = 0.3; ctx.stroke(path);
}

function crawler(ctx, c, po, t) { // on all fours, head up, limbs in a gallop; body ~ 60 units long
  const ph = (po.walkPhase || t * 9), sk = c.skin, bob = Math.sin(ph * 2) * 1.2;
  ctx.save(); ctx.translate(0, bob);
  const leg = (hx, hy, a, front) => { const fx = hx + Math.sin(a) * 9, fy = -1 - Math.max(0, Math.cos(a)) * 4; const kx = (hx + fx) / 2 + (front ? -3 : 4), ky = (hy + fy) / 2 - 2;
    limb(ctx, [{ x: hx, y: hy }, { x: kx, y: ky }, { x: fx, y: fy }], front ? 5 : 7, 3, front ? sk : tone(sk, -0.15));
    ctx.fillStyle = tone(sk, -0.25); ctx.beginPath(); ctx.ellipse(fx + 1.4, fy + 0.6, 2.4, 0.9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 0.3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(fx + 2.2 + i * 0.5, fy + 0.3); ctx.lineTo(fx + 3.4 + i * 0.6, fy + 1); ctx.stroke(); } };
  leg(-20, -26, ph + Math.PI, false); leg(16, -30, ph + Math.PI * 0.6, true);
  const B = new Path2D(); B.moveTo(-26, -30); B.bezierCurveTo(-22, -42, 8, -44, 20, -36); B.bezierCurveTo(24, -33, 22, -27, 16, -25); B.bezierCurveTo(4, -24, -14, -20, -24, -22); B.closePath();
  ctx.fillStyle = grad(ctx, -26, 22, sk, 0.12, -0.4); ctx.fill(B); ctx.strokeStyle = tone(sk, -0.55); ctx.lineWidth = 0.3; ctx.stroke(B);
  ctx.save(); ctx.clip(B); ctx.strokeStyle = 'rgba(20,10,10,0.35)'; ctx.lineWidth = 0.4; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 3.6, -40 + Math.abs(i - 4) * 0.4); ctx.quadraticCurveTo(-12 + i * 3.6, -37, -14 + i * 3.6, -34); ctx.stroke(); } // spine and ribs
  const rag = new Path2D(); rag.moveTo(-28, -34); rag.lineTo(-4, -40); rag.lineTo(-2, -20); rag.lineTo(-28, -18); rag.closePath(); ctx.fillStyle = tone(c.pants, -0.1); ctx.fill(rag); ctx.restore();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = tone(c.pants, -0.25); ctx.beginPath(); ctx.moveTo(-26 + i * 4, -20); ctx.lineTo(-24 + i * 4, -15 + hash(i) * 3); ctx.lineTo(-22 + i * 4, -20); ctx.fill(); }
  leg(-16, -24, ph, false); leg(20, -28, ph + Math.PI * 1.6, true);
  ctx.save(); ctx.translate(26, -42 + Math.sin(ph * 2 + 1) * 0.8); ctx.rotate(-0.15); ctx.scale(0.95, 0.95); ctx.translate(0, 10);
  face(ctx, c, { ...po, lookX: 1.4 }, FACE[po.expr] || FACE.angry, 0.62); hairFront(ctx, c, 0.62, t);
  ctx.restore(); ctx.restore();
}

export function drawFolk(ctx, c, po, { x = 0, y = 0, height = 720, shadow = true } = {}) {
  const K = KIND[c.kind] || KIND.boy, u = (height * (c.height || 1)) / 100, t = po.t, fx = po.fx || {}, facing = po.facing || 1;
  const pose = fx.pose || 'stand', turn = po.view === 'three' ? 0.62 : po.view === 'side' ? 0.8 : 0, k = 1 - turn * 0.16, f = FACE[po.expr] || FACE.neutral;
  const skin = c.skin, male = K.male, old = c.old ?? K.old;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
  if (shadow) { ctx.fillStyle = 'rgba(5,5,12,0.42)'; ctx.beginPath(); ctx.ellipse(pose === 'crawl' ? 0 : 0, 0.4, pose === 'crawl' ? 32 : pose === 'sit' ? 22 : 16, 2.6, 0, 0, TAU); ctx.fill(); }
  ctx.scale(facing, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (pose === 'crawl') { crawler(ctx, c, po, t); ctx.restore(); return { u, P: { headR: 11, headY: -50 }, top: y - 60 * u, headY: y - 50 * u, headR: 10 * u }; }
  const hunch = pose === 'hunch' ? 1 : c.kind === 'mukhiya' ? 0.35 : 0, sitDy = pose === 'sit' ? 40 : 0;
  const walk = po.walk ? 1 : 0, ph = po.walkPhase || 0, run = walk && fx.run ? 1 : 0;
  const br = Math.sin(t * (fx.pant ? 6 : 1.9)) * (fx.pant ? 0.9 : 0.35), sway = Math.sin(t * 0.8) * 0.35;
  const bob = walk ? -Math.abs(Math.sin(ph)) * (run ? 3 : 1.2) : 0;

  // ----- legs / lower garment -----
  ctx.save(); ctx.translate(0, bob);
  if (pose === 'sit') { // cross-legged on the ground
    ctx.translate(0, 0);
    const lap = new Path2D(); lap.moveTo(-19, -2); lap.bezierCurveTo(-21, -12, -9, -16, 0, -14); lap.bezierCurveTo(9, -16, 21, -12, 19, -2); lap.quadraticCurveTo(0, 2, -19, -2); lap.closePath();
    cloth(ctx, lap, c.kind === 'amma' ? c.shirt : c.pants, -19, 19, 6, 9);
    ctx.fillStyle = tone(skin, -0.15); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 6, -3.2, 4, 1.8, sd * 0.2, 0, TAU); ctx.fill(); }
  } else if (c.kind === 'amma') { // sari skirt with pleats
    const sk = new Path2D(); sk.moveTo(-K.waist * k, -66); sk.bezierCurveTo(-14, -56, -13.4, -24, -13.6 - walk * Math.sin(ph) * 1.5, -1); sk.quadraticCurveTo(0, 1, 13.6 + walk * Math.sin(ph) * 1.5, -1); sk.bezierCurveTo(13.4, -24, 14, -56, K.waist * k, -66); sk.closePath();
    cloth(ctx, sk, c.shirt, -14, 14, 9, 21); ctx.save(); ctx.clip(sk); ctx.fillStyle = c.accent; ctx.fillRect(-20, -5, 40, 5); ctx.fillStyle = '#c9a54a'; ctx.fillRect(-20, -5.4, 40, 0.5); ctx.restore();
  } else { // dhoti to the calf, bare shins and feet; legs stride when walking
    for (const sd of [-1, 1]) {
      const a = walk ? Math.sin(ph + (sd > 0 ? 0 : Math.PI)) : 0, sx = sd * 5 + a * (run ? 10 : 5) + turn * 1.5, lift = walk ? Math.max(0, -Math.cos(ph + (sd > 0 ? 0 : Math.PI))) * (run ? 6 : 2.5) : 0;
      limb(ctx, [{ x: sd * 5, y: -30 }, { x: (sd * 5 + sx) / 2 + (run ? 2 : 0), y: -16 - lift * 0.6 }, { x: sx, y: -3 - lift }], 6.6, 4, skin);
      ctx.fillStyle = tone(skin, -0.12); ctx.strokeStyle = tone(skin, -0.5); ctx.lineWidth = 0.26; ctx.beginPath(); ctx.ellipse(sx + 1.6 + turn * 1.5, -1.4 - lift, 3.6, 1.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (c.kind === 'pishach' || c.kind === 'mukhiya') { ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 0.3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx + 3.6 + i * 0.1, -2.3 + i * 0.6 - lift); ctx.lineTo(sx + 5.2, -2 + i * 0.7 - lift); ctx.stroke(); } }
    }
    const hemY = c.kind === 'pujari' ? -14 : c.kind === 'pishach' ? -30 : -18;
    for (const sd of [-1, 1]) { const a = walk ? Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * (run ? 5 : 2.5) : 0;
      const L = new Path2D(); L.moveTo(-sd * 1.2, -66); L.lineTo(sd * (K.waist + 1), -66); L.bezierCurveTo(sd * (K.waist + 3.5), -55, sd * (K.waist + 3) + a, -34, sd * 10.4 + a, hemY + (c.kind === 'pishach' ? hash(sd) * 3 : 0)); L.quadraticCurveTo(sd * 5 + a, hemY + 2.6, sd * 0.8 + a * 0.5, hemY - 0.5); L.bezierCurveTo(sd * 0.4, -30, -sd * 0.4, -44, -sd * 1.2, -66); L.closePath();
      cloth(ctx, L, c.pants, -14, 14, 5, 30 + sd);
      if (c.kind === 'pishach') { ctx.fillStyle = tone(c.pants, -0.3); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sd * (2 + i * 2.2) + a, hemY - 1); ctx.lineTo(sd * (3 + i * 2.2) + a, hemY + 3 + hash(i + sd) * 2.5); ctx.lineTo(sd * (4 + i * 2.2) + a, hemY - 1); ctx.fill(); } } }
  }
  ctx.restore();

  // ----- torso (lean forward when hunched) -----
  ctx.save(); ctx.translate(0, bob + (pose === 'sit' ? 41 : 0));
  if (hunch) { ctx.translate(0, -60); ctx.rotate(0.16 * hunch + (run ? 0.12 : 0)); ctx.translate(0, 60); } else if (run) { ctx.translate(0, -60); ctx.rotate(0.14); ctx.translate(0, 60); }
  const sh = K.sh * k, headX = turn * 1.8 + sway * 0.4 + hunch * 3, headY = HEAD_Y + br * 0.5 + hunch * 4, tilt = (po.tilt || 0) * 0.12 + Math.sin(t * 0.9) * 0.015 + (fx.sniff ? -0.25 * fx.sniff : 0) + hunch * 0.12;

  // hair / pallu behind
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(tilt); ctx.translate(0, 10); ctx.scale(1.1, 1.1); ctx.translate(0, -10);
  if (c.kind === 'amma') { const P = new Path2D(); P.moveTo(-11, -9); P.bezierCurveTo(-13, -18, 13, -18, 11, -9); P.bezierCurveTo(13, 2, 15, 14, 16, 26); P.lineTo(-16, 26); P.bezierCurveTo(-15, 14, -13, 2, -11, -9); P.closePath(); cloth(ctx, P, c.shirt, -16, 16, 6, 51); }
  else if (!c.bald) { ctx.fillStyle = tone(c.hairColor, c.kind === 'pujari' ? -0.35 : -0.2); ctx.beginPath(); if (c.kind === 'pujari') ctx.ellipse(-0.6, -5, 9.6, 10, 0, 0, TAU); else ctx.ellipse(-0.6, -4, 10.4, 11.4, 0, 0, TAU); ctx.fill(); if (c.kind === 'boy' || c.kind === 'pishach') lock(ctx, [-8, -6, -11, 0, -10.6, 4, -9.6, 7], [-10, -8, -13, -1, -12.6, 5, -11.4, 8], c.hairColor, 10, 77); }
  ctx.restore();

  // neck
  const nk = new Path2D(); nk.moveTo(headX - K.neck, -98); nk.quadraticCurveTo(-K.neck, -91, -K.neck - 4, SY + 0.6); nk.lineTo(K.neck + 4, SY + 0.6); nk.quadraticCurveTo(K.neck, -91, headX + K.neck, -98); nk.closePath();
  { const g = ctx.createLinearGradient(0, -98, 0, -86); g.addColorStop(0, tone(skin, -0.4)); g.addColorStop(1, tone(skin, -0.05)); ctx.fillStyle = g; ctx.fill(nk); if (old) { ctx.strokeStyle = tone(skin, -0.45); ctx.lineWidth = 0.25; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 1.4 + headX * 0.5, -97); ctx.lineTo(sd * 2.2, -89); ctx.stroke(); } } }
  // body
  const B = new Path2D(); B.moveTo(-6, SY - 1); B.quadraticCurveTo(-sh * 0.86, SY - 0.4, -sh, SY + 3 + br * 0.2); B.bezierCurveTo(-sh + 0.6, -78, -K.waist * k - 1, -74, -K.waist * k, -66); B.lineTo(K.waist * k, -66); B.bezierCurveTo(K.waist * k + 1 + turn, -74, sh - 0.6, -78, sh, SY + 3 + br * 0.2); B.quadraticCurveTo(sh * 0.86, SY - 0.4, 6, SY - 1); B.closePath();
  const bareChest = c.kind === 'mukhiya' || c.kind === 'pujari' || c.kind === 'pishach';
  if (bareChest) {
    ctx.fillStyle = grad(ctx, -sh, sh, skin, 0.14, -0.42); ctx.fill(B); ctx.strokeStyle = tone(skin, -0.55); ctx.lineWidth = 0.3; ctx.stroke(B);
    ctx.save(); ctx.clip(B); ctx.strokeStyle = tone(skin, -0.45); ctx.globalAlpha = c.kind === 'pujari' ? 0.35 : 0.65; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.moveTo(-sh + 2, -86); ctx.quadraticCurveTo(-5, -84, -1 + turn * 2, -84.6); ctx.moveTo(sh - 2, -86); ctx.quadraticCurveTo(5, -84, 1 + turn * 2, -84.6); ctx.stroke();
    if (c.kind !== 'pujari') for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 1.6 + turn * 2, -81 + i * 2.6); ctx.quadraticCurveTo(sd * 6, -82 + i * 2.6, sd * (K.waist + 1.6), -78 + i * 2.8); ctx.stroke(); } // ribs
    else { blob(ctx, turn * 2, -70, 9, 6, 'rgba(255,230,200,0.12)'); ctx.beginPath(); ctx.moveTo(-6, -70); ctx.quadraticCurveTo(turn * 2, -66, 6, -70); ctx.stroke(); } // soft belly
    ctx.globalAlpha = 1; ctx.restore();
    if (c.kind === 'pujari') { // janeu + rudraksha
      ctx.strokeStyle = '#efe9d8'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(-sh + 3, SY); ctx.bezierCurveTo(-4, -78, 4, -70, K.waist, -66); ctx.stroke();
      for (let i = 0; i <= 16; i++) { const a = i / 16, px = mix(-5.4, 5.6, a) + turn * 2, py = SY + 1 + Math.sin(a * Math.PI) * 10; ctx.fillStyle = i % 2 ? '#5a2a14' : '#7a3a1c'; ctx.beginPath(); ctx.arc(px, py, 0.62, 0, TAU); ctx.fill(); } }
  } else if (c.kind === 'boy') { // off-white kurta
    const kb = new Path2D(); kb.addPath(B); kb.moveTo(-K.waist * k, -66); kb.lineTo(-K.waist * k - 2, -48); kb.quadraticCurveTo(0, -46, K.waist * k + 2, -48); kb.lineTo(K.waist * k, -66); kb.closePath();
    cloth(ctx, B, c.shirt, -sh, sh, 5, 61); const hem = new Path2D(); hem.moveTo(-K.waist * k, -66.4); hem.lineTo(-K.waist * k - 2.2, -48); hem.quadraticCurveTo(0, -46, K.waist * k + 2.2, -48); hem.lineTo(K.waist * k, -66.4); hem.closePath(); cloth(ctx, hem, c.shirt, -12, 12, 4, 71);
    ctx.fillStyle = tone(skin, -0.1); ctx.beginPath(); ctx.moveTo(-3.4 + turn, SY - 0.6); ctx.lineTo(turn * 1.4, -81); ctx.lineTo(3.4 + turn, SY - 0.6); ctx.closePath(); ctx.fill();
    if (c.ash) { ctx.save(); ctx.clip(B); ctx.globalAlpha = 0.25 * c.ash; for (let i = 0; i < 10; i++) blob(ctx, (hash(i * 5.1) - 0.5) * 22, -84 + hash(i * 2.2) * 18, 2 + hash(i) * 2, 1.4, 'rgba(160,160,165,0.8)'); ctx.restore(); }
  } else { // amma: blouse under the pallu
    cloth(ctx, B, c.accent, -sh, sh, 3, 81);
  }

  // ----- arms -----
  const L1 = 17.2, L2 = 15.6, T = po.arm, aT = clamp(po.armT ?? 1, 0, 1.1), held = po.held || 'none';
  const tgt = (s, arm) => {
    if (arm === 'diya' || held === 'diya' && arm === 'down') return s > 0 ? { x: 9 + turn * 3, y: -78 } : { x: 5 + turn * 3, y: -74 };   // a diya held at the chest, both hands cupped
    if (arm === 'diyaFace') return s > 0 ? { x: 20, y: -97 } : { x: 14, y: -92 };                            // held out at a face
    if (arm === 'give') return s > 0 ? { x: 22, y: -71 + Math.sin(t * 2) * 0.5 } : { x: -sh - 1, y: -52 };
    if (arm === 'palm') return s > 0 ? { x: 10 + turn * 3, y: -70 } : { x: -sh - 1, y: -52 };               // open palm in front (a kangan in it)
    if (arm === 'whisper') return s > 0 ? { x: 6, y: -98 } : { x: -sh, y: -52 };
    if (arm === 'bell') return s > 0 ? { x: 12, y: -128 } : { x: -sh - 1, y: -52 };
    if (arm === 'eat') return s > 0 ? { x: 9, y: -64 + Math.sin(t * 3) * 3 } : { x: -6, y: -60 };
    if (arm === 'rub') return s > 0 ? { x: -4 + Math.sin(t * 4) * 4, y: -76 + Math.cos(t * 4) * 3 } : { x: -sh - 1, y: -52 };
    if (arm === 'tremble') return { x: s > 0 ? 12 + Math.sin(t * 31) * 0.7 : 7 + Math.sin(t * 27) * 0.7, y: -73 + Math.sin(t * 23) * 0.6 };
    if (arm === 'claw') return { x: s * 10 + 10, y: -82 + Math.sin(t * 2 + s) * 1.2 };
    if (arm === 'thali') return { x: s * 6 + 6, y: -70 };
    if (arm === 'run') { const a = Math.sin(ph + (s > 0 ? Math.PI : 0)); return { x: s * (sh * 0.6) + a * 12, y: -64 - Math.abs(a) * 6 }; }
    if (walk) { const a = Math.sin(ph + (s > 0 ? Math.PI : 0)); return { x: s * (sh + 1) + a * 7, y: -52 }; }
    return { x: s * (sh + 1.4) + turn, y: -52 + br * 0.3 };
  };
  const arms = [-1, 1].map((s) => { const a = tgt(s, 'down'), b = tgt(s, T), S0 = { x: s * (sh - 2.4), y: SY + 3.2 }; const r = elbow(S0.x, S0.y, mix(a.x, b.x, aT), mix(a.y, b.y, aT), L1, L2, s, T === 'bell' || T === 'whisper'); return { s, S0, ...r }; });
  const sleeve = c.kind === 'boy' ? c.shirt : c.kind === 'amma' ? c.accent : null;
  const drawArm = (a) => {
    const w = a.h, fa = Math.atan2(w.y - a.e.y, w.x - a.e.x);
    const cupped = T === 'diya' || T === 'diyaFace' || T === 'thali' || (held === 'diya' && T === 'down');
    const ha = cupped ? (a.s > 0 ? -0.2 : 0.2) : T === 'bell' && a.s > 0 ? -Math.PI / 2 : T === 'palm' && a.s > 0 ? -0.15 : T === 'give' && a.s > 0 ? 0.05 : T === 'claw' ? 0.2 : Math.PI / 2 + (fa - Math.PI / 2) * 0.4;
    limb(ctx, [a.S0, a.e, w], c.kind === 'pujari' ? 6 : 5, c.kind === 'mukhiya' || c.kind === 'pishach' ? 2.6 : 3, skin);
    if (c.kind === 'mukhiya' || c.kind === 'pishach') { ctx.strokeStyle = 'rgba(20,10,10,0.35)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(a.e.x, a.e.y); ctx.lineTo(mix(a.e.x, w.x, 0.7), mix(a.e.y, w.y, 0.7) - 0.5); ctx.stroke(); }
    if (sleeve) { const q = (k2) => ({ x: mix(a.S0.x, a.e.x, k2 * 2 > 1 ? 1 : k2 * 2) + (k2 > 0.5 ? (w.x - a.e.x) * (k2 - 0.5) * 2 : 0), y: mix(a.S0.y, a.e.y, k2 * 2 > 1 ? 1 : k2 * 2) + (k2 > 0.5 ? (w.y - a.e.y) * (k2 - 0.5) * 2 : 0) });
      const end = q(c.kind === 'boy' ? 0.78 : 0.4); limb(ctx, [a.S0, c.kind === 'boy' ? a.e : q(0.2), end], 7, c.kind === 'boy' ? 5 : 5.6, sleeve); }
    ctx.save(); ctx.translate(w.x, w.y); ctx.scale(1.12, 1.12); ctx.translate(-w.x, -w.y);
    hand(ctx, w.x, w.y, ha, a.s, tone(skin, a.s > 0 ? -0.06 : 0.03), cupped || T === 'palm' ? 'flat' : T === 'claw' ? 'hold' : 'soft');
    if ((c.kind === 'mukhiya' || c.kind === 'pishach') && T !== 'down') { ctx.strokeStyle = '#2c2218'; ctx.lineWidth = 0.35; const ex = w.x + Math.cos(ha) * 4.4, ey = w.y + Math.sin(ha) * 4.4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(ex - 1.2 + i * 0.8, ey); ctx.lineTo(ex - 1 + i * 0.9 + Math.cos(ha) * 1.6, ey + Math.sin(ha) * 1.6 + 0.4); ctx.stroke(); } }
    ctx.restore();
    if (c.bangles) for (let i = 0; i < 3; i++) { const bx = mix(a.e.x, w.x, 0.86 - i * 0.04), by = mix(a.e.y, w.y, 0.86 - i * 0.04); ctx.strokeStyle = i % 2 ? '#2f7d3a' : '#c9a54a'; ctx.lineWidth = 0.42; ctx.beginPath(); ctx.ellipse(bx, by, 1.8, 0.55, fa + Math.PI / 2, 0, TAU); ctx.stroke(); }
  };
  const front = T !== 'down' || held !== 'none';
  if (!front) arms.forEach(drawArm);

  // shawl / angavastram / maroon cloth over the shoulders
  if (c.kind === 'boy' || c.kind === 'mukhiya' || c.kind === 'pujari') {
    const col = c.accent, S = new Path2D();
    if (c.kind === 'boy') { S.moveTo(-sh - 1.6, SY + 7); S.quadraticCurveTo(-sh, SY - 2.6, -5, SY - 2.4); S.quadraticCurveTo(turn, -84, 5, SY - 2.4); S.quadraticCurveTo(sh, SY - 2.6, sh + 1.6, SY + 7); S.bezierCurveTo(sh + 0.6, -72, 8, -66, 3, -64); S.lineTo(-2, -76); S.lineTo(-7, -64); S.bezierCurveTo(-sh + 1, -68, -sh - 1, -74, -sh - 1.6, SY + 7); S.closePath(); }
    else { S.moveTo(-sh - 1, SY + 2); S.lineTo(-6.6, SY - 2.2); S.bezierCurveTo(-3, -80, 5, -72, K.waist + 1.6, -66); S.lineTo(K.waist + 1.2, -60); S.bezierCurveTo(2, -66, -9, -73, -sh - 1.2, SY + 9); S.closePath(); }
    cloth(ctx, S, col, -sh, sh, 6, 91);
    if (c.kind === 'boy') { ctx.save(); ctx.clip(S); ctx.fillStyle = 'rgba(230,180,90,0.35)'; for (let r = 0; r < 6; r++) for (let q = -5; q <= 5; q++) { const px = q * 3 + (r % 2) * 1.5, py = -88 + r * 4; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.lineTo(px + Math.cos(a) * 0.8, py + Math.sin(a) * 0.8); } ctx.fill(); } ctx.restore(); }
  }
  if (c.kind === 'amma') { // pallu across the chest
    const pl = new Path2D(); pl.moveTo(-sh - 0.6, SY + 5); pl.quadraticCurveTo(-sh * 0.8, SY - 1.6, -5.2, SY - 1.6); pl.bezierCurveTo(-1, -80, 6, -75, 12, -70); pl.bezierCurveTo(12.6, -68, K.waist + 0.8, -66, K.waist + 0.8, -64); pl.quadraticCurveTo(0, -60, -K.waist - 0.6, -67); pl.bezierCurveTo(-12, -72, -sh - 0.8, -78, -sh - 0.6, SY + 5); pl.closePath();
    cloth(ctx, pl, c.shirt, -sh, sh, 6, 101); ctx.strokeStyle = c.accent; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-5.4, SY - 0.8); ctx.bezierCurveTo(-1, -79.3, 6, -74.3, 12, -69.5); ctx.stroke(); }

  // ----- head -----
  ctx.save(); ctx.translate(headX, headY); ctx.rotate(tilt); ctx.translate(0, 10); ctx.scale(1.1, 1.1); ctx.translate(0, -10);
  face(ctx, c, po, f, turn); hairFront(ctx, c, turn, t);
  if (c.kind === 'amma') { // pallu over the head, framing the face
    const P = new Path2D(); P.moveTo(-10.6, 6); P.bezierCurveTo(-12.6, -6, -10, -16.8, 0, -17); P.bezierCurveTo(10, -16.8, 12.6, -6, 10.6, 6); P.bezierCurveTo(11, 0, 10, -11, 0, -12.8); P.bezierCurveTo(-10, -11, -11, 0, -10.6, 6); P.closePath(); cloth(ctx, P, c.shirt, -12, 12, 4, 111);
    ctx.strokeStyle = c.accent; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-10.6, 5); ctx.bezierCurveTo(-11, -1, -10, -11.4, 0, -13.1); ctx.bezierCurveTo(10, -11.4, 11, -1, 10.6, 5); ctx.stroke();
    if (c.earrings) { ctx.fillStyle = '#c9a54a'; ctx.beginPath(); ctx.arc(-8.6 + turn * 1.4, 4.6, 0.6, 0, TAU); ctx.fill(); } }
  ctx.restore();

  if (front) arms.forEach(drawArm);
  // held things
  if (held === 'diya' || T === 'diya' || T === 'diyaFace') { const hp = arms[1].h, hq = arms[0].h; diya(ctx, (hp.x + hq.x) / 2 + 1, Math.min(hp.y, hq.y) - 1.2, 0.95, t, fx.diyaLit ?? 1); }
  if (held === 'kangan') { const hp = arms[1].h; kangan(ctx, hp.x + 2, hp.y - 1.4, 2.6, t); }
  if (held === 'thali') { const hp = arms[1].h, hq = arms[0].h, cx = (hp.x + hq.x) / 2, cy = Math.min(hp.y, hq.y) - 0.6;
    const g = ctx.createLinearGradient(cx - 9, 0, cx + 9, 0); g.addColorStop(0, '#f2d27a'); g.addColorStop(0.5, '#b58a32'); g.addColorStop(1, '#6a4a14'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 10, 2.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a320c'; ctx.lineWidth = 0.25; ctx.stroke();
    ctx.fillStyle = '#d9a35a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(cx - 4 + i * 3, cy - 0.9 - i * 0.3, 3.2, 0.9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,40,10,0.6)'; ctx.stroke(); }
    diya(ctx, cx + 5, cy - 0.8, 0.6, t, 1); }
  ctx.restore(); // torso transform

  // rim light from the fire / diya (warm edge on the facing side)
  ctx.restore();
  const dy = pose === 'sit' ? 41 : 0; return { u, P: { headR: 11.8, headY: HEAD_Y + dy }, top: y - (119 - dy) * u, headY: y + (HEAD_Y + dy) * u, headR: 11.8 * u };
}
