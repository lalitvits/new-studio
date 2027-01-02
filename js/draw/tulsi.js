// dk-11: Devi Tulsi, Riddhi, Siddhi (accessory 'saree+devi' on the human.js figure), the tulsi sprig and plant, puja thali, modak, the soft "not here" mark.
// Units as in human.js: 1 = 1/100 of the drawing height, up is negative. Everything takes t only.
import { clamp, mix, TAU, tone, has } from './human.js';
import { gold, EDGE, gem, beads, hang, crown } from './epic.js';

function leaf(ctx, x, y, a, len, w, col) { // one ovate tulsi leaf with a serrated edge, base at (x, y)
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const P = new Path2D(); P.moveTo(0, 0);
  for (const s of [-1, 1]) for (let i = 1; i <= 7; i++) { const k = s < 0 ? i / 7 : 1 - i / 7, q = Math.sin(Math.PI * Math.pow(k, 0.72)) * w * 0.5; P.lineTo(k * len, s * (q + (i % 2 ? 0.05 : 0) * w)); }
  P.closePath(); const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, tone(col, 0.26)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.34));
  ctx.fillStyle = g; ctx.fill(P); ctx.strokeStyle = tone(col, -0.6); ctx.lineWidth = Math.max(0.12, len * 0.022); ctx.stroke(P);
  ctx.strokeStyle = tone(col, 0.42); ctx.lineWidth = len * 0.024; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.92, 0); ctx.stroke(); ctx.lineWidth = len * 0.014;
  for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(len * i * 0.17, 0); ctx.lineTo(len * (i * 0.17 + 0.13), s * w * 0.3); ctx.stroke(); }
  ctx.restore();
}
// a sprig: base at (x, y), growing toward ang; pairs of leaves crosswise and a manjari (flower spike) on top
export function sprig(ctx, x, y, s, ang, t, { n = 4, spike = 1, col = '#4b9a3c' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2 + Math.sin(t * 1.7) * 0.03); ctx.scale(s, s); ctx.lineCap = 'round';
  const H = 3 + n * 3.1; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.6, -H / 2, 0, -H); ctx.stroke(); ctx.strokeStyle = '#8aa24c'; ctx.lineWidth = 0.4; ctx.stroke();
  if (spike) { for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { ctx.fillStyle = i % 2 ? '#8a5a86' : '#b487ad'; ctx.beginPath(); ctx.ellipse(q * (0.95 - i * 0.12), -H - 0.8 - i * 1.15, 0.72 - i * 0.07, 0.52, q * 0.5, 0, TAU); ctx.fill(); } }
  for (let i = 0; i < n; i++) { const y0 = -2.6 - i * 3.1, L = mix(7.4, 4.4, i / n), f = Math.sin(t * 2 + i) * 0.04; for (const q of [1, -1]) leaf(ctx, 0, y0, q > 0 ? -0.42 - i * 0.12 + f : Math.PI + 0.42 + i * 0.12 + f, L, L * 0.56, i % 2 ? tone(col, 0.05) : col); leaf(ctx, 0, y0 - 1.2, -Math.PI / 2 + (i % 2 ? 0.5 : -0.5), L * 0.62, L * 0.36, tone(col, 0.12)); }
  ctx.restore();
}
// the holy plant in its painted pot (vrindavan). grow 0..1 = the plant comes up; glow 0..1 = the blessing
export function tulsiPlant(ctx, x, y, s, t, { grow = 1, glow = 0, pot = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow) { const g = ctx.createRadialGradient(0, -58, 0, 0, -58, 52); g.addColorStop(0, `rgba(255,232,150,${0.75 * glow})`); g.addColorStop(0.5, `rgba(255,214,110,${0.32 * glow})`); g.addColorStop(1, 'rgba(255,214,110,0)'); ctx.fillStyle = g; ctx.fillRect(-52, -110, 104, 104); }
  const top = pot ? -30 : 0;
  if (grow > 0) { const G = 1 - (1 - clamp(grow, 0, 1)) ** 2; ctx.save(); ctx.translate(0, top + 1); ctx.scale(G, G); ctx.strokeStyle = '#5b3a21'; ctx.lineWidth = 1.7;
    const tips = [[-20, -23, -2.35], [20, -24, -0.8], [-15, -36, -2.1], [15, -37, -1.05], [-7, -46, -1.8], [8, -47, -1.35], [0, -52, -1.57], [-23, -12, -2.7], [23, -13, -0.45], [-9, -26, -1.95], [10, -27, -1.2]];
    for (const [a, b] of tips) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(a * 0.2, b * 0.62, a * 0.8, b * 0.84); ctx.stroke(); }
    tips.forEach(([a, b, an], i) => sprig(ctx, a * 0.72, b * 0.78, 0.98, an + Math.sin(t * 1.3 + i) * 0.03, t + i, { n: 4, spike: i % 3 !== 1, col: ['#4b9a3c', '#3f7d3a', '#5aa846'][i % 3] })); ctx.restore(); }
  if (pot) { // square altar pot, lotus on the face, a small niche with a diya
    const P = new Path2D(); P.moveTo(-15, -27); P.lineTo(15, -27); P.lineTo(12.4, -5); P.lineTo(-12.4, -5); P.closePath(); const g = ctx.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#d9713c'); g.addColorStop(0.5, '#c2542a'); g.addColorStop(1, '#7e2c18'); ctx.fillStyle = g; ctx.fill(P); ctx.strokeStyle = '#4d1a0e'; ctx.lineWidth = 0.5; ctx.stroke(P);
    for (const [y0, w, h] of [[-31, 17.6, 4.6], [-5.4, 15.4, 3.2], [-2.4, 18.6, 3.2]]) { const q = new Path2D(); q.roundRect(-w, y0, w * 2, h, 0.8); const e = ctx.createLinearGradient(-w, 0, w, 0); e.addColorStop(0, '#f6d9a4'); e.addColorStop(0.5, '#e8b867'); e.addColorStop(1, '#a86b2c'); ctx.fillStyle = e; ctx.fill(q); ctx.stroke(q); }
    ctx.fillStyle = '#fff0cf'; for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(0, -13); ctx.rotate(i * 0.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2.6, -4.4, 0, -8.6); ctx.quadraticCurveTo(2.6, -4.4, 0, 0); ctx.fill(); ctx.restore(); }
    for (let i = -6; i <= 6; i++) { ctx.fillStyle = i % 2 ? '#fff0cf' : '#7e2c18'; ctx.beginPath(); ctx.arc(i * 2.5, -28.7, 0.7, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

// a wedding garland hung between two points: roses, jasmine and marigolds, with a tassel at the lowest flower
export function varmala(ctx, ax, ay, bx, by, drop, t, s = 1) {
  const n = 34, P = (k) => { return [mix(ax, bx, k) - Math.sin(k * TAU) * drop * 0.1, mix(ay, by, k) + drop * (1 - Math.pow(Math.abs(k * 2 - 1), 2.4)) + Math.sin(t * 2 + k * 3) * 0.2]; };
  const [mx, my] = P(0.5); ctx.strokeStyle = '#e2a62e'; ctx.lineWidth = 0.4 * s; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(mx + i * 0.6, my + 3 * s, mx + i * 0.9 + Math.sin(t * 2.4) * 0.3, my + 6.2 * s); ctx.stroke(); }
  for (let i = 0; i <= n; i++) { const [x, y] = P(i / n), kind = i % 6 === 0 ? 0 : i % 3 === 0 ? 2 : 1, r = (kind === 0 ? 1.75 : kind === 2 ? 1.45 : 1.15) * s, col = ['#c5283f', '#fff6e2', '#ff9b21'][kind], q = kind === 1 ? 5 : 8;
    ctx.fillStyle = tone(col, -0.42); ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 1.08, 0, TAU); ctx.fill();
    for (let j = 0; j < q; j++) { const a = (j / q) * TAU + i; ctx.fillStyle = j % 2 ? col : tone(col, kind === 1 ? -0.08 : 0.2); ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, 0, TAU); ctx.fill(); } ctx.fillStyle = kind === 1 ? '#f4d27a' : tone(col, 0.35); ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, TAU); ctx.fill(); }
}
// a small bundle of durva grass tied with a red thread (what Ganesha ji is offered)
export function durva(ctx, x, y, s, ang, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2); ctx.scale(s, s); ctx.lineCap = 'round';
  for (let i = 0; i < 21; i++) { const q = i / 20 * 2 - 1, L = 15 - Math.abs(q) * 4 + (i % 3) * 1.3, e = q * 8 + Math.sin(t * 1.8 + i) * 0.25; for (const [w, c] of [[0.95, '#1f5a26'], [0.55, ['#5cb84a', '#7ccf58', '#3f9a3a'][i % 3]]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(q * 0.9, 4); ctx.quadraticCurveTo(q * 1.4, -L * 0.5, e, -L); ctx.stroke(); } }
  ctx.strokeStyle = '#c0182a'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-1.6, 0.4); ctx.lineTo(1.6, 0); ctx.moveTo(-1.6, 1.4); ctx.lineTo(1.6, 1.1); ctx.stroke(); ctx.restore();
}

// ----- the devi figures -----
export function deviHead(ctx, c, turn, t) { // head-local: slim mukut, maang tikka, a leaf wreath for Tulsi, flowers for Riddhi and Siddhi
  const tul = has(c, 'tulsi'), p = turn * 2.2 + 0.4;
  ctx.save(); ctx.translate(turn * 0.5, -1.5); ctx.scale(0.93, 0.86); crown(ctx, turn, tul ? 0 : 1.6, t); ctx.restore();
  if (tul) for (let i = -4; i <= 4; i++) { if (!i) continue; const q = i / 4.6, x = q * 9.1 + turn * 1.6 * (1 - q * q), y = -6.1 - (1 - q * q) * 4.4; leaf(ctx, x, y, -Math.PI / 2 + q * 1.15, 4.3, 2.5, i % 2 ? '#4b9a3c' : '#5fae4a'); leaf(ctx, x, y, -Math.PI / 2 + q * 1.15 + Math.sign(q) * 0.9, 3.2, 1.9, '#3f8a38'); }
  ctx.strokeStyle = gold(ctx, p - 1, p + 1); ctx.lineWidth = 0.42; ctx.beginPath(); ctx.moveTo(p, -9.4); ctx.lineTo(p - 0.2, -6.2); ctx.stroke(); gem(ctx, p - 0.2, -5.4, 1.05, c.gem || '#1f8a5b'); ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(p - 0.2, -3.95, 0.36, 0, TAU); ctx.fill();
}
export function deviJewels(ctx, c, turn, t, B) { // over the pallu: choker, long haar, mala, waist belt
  const cx = turn * 1.3, tul = has(c, 'tulsi');
  beads(ctx, hang(-4.6 + turn * 0.6, 5 + turn * 0.8, -91.4, 3.4, 15, cx * 0.3), 0.62, ['#ffe08a', '#e2a62e']); gem(ctx, cx * 0.7, -87.6, 1.05, c.gem || '#1f8a5b');
  beads(ctx, hang(-6.4, 7 + turn, -88.4, 14.5, 27, cx), 0.6, ['#ffe08a', '#fff6dc', '#e2a62e']); gem(ctx, cx + 0.4, -73.5, 1.35, '#c0182a');
  if (tul) beads(ctx, hang(-7.4, 8 + turn, -88, 25, 44, cx), 0.62, ['#6a3c1a', '#8a5a2c', '#5a2f14']); // a tulsi-wood mala
  const W = B.waist + 1.2; ctx.strokeStyle = EDGE; ctx.lineWidth = 3; ctx.lineCap = 'butt'; const belt = () => { ctx.beginPath(); ctx.moveTo(-W, -63.4); ctx.quadraticCurveTo(cx, -60.2, W, -63.4); ctx.stroke(); }; belt(); ctx.strokeStyle = gold(ctx, -W, W); ctx.lineWidth = 2.4; belt(); gem(ctx, cx, -61.8, 1.4, c.gem || '#1f8a5b');
  for (let i = -3; i <= 3; i++) { const x = cx * (1 - Math.abs(i) / 4) + i * 2.6, y = -60 + Math.abs(i) * -0.35; ctx.strokeStyle = '#e2a62e'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(t * 2 + i) * 0.25, y + 3); ctx.stroke(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 0.25, y + 3.4, 0.55, 0, TAU); ctx.fill(); }
}
export function thali(ctx, x, y, t) { // brass puja plate: diya, marigolds, kumkum
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = gold(ctx, -10, 10); ctx.strokeStyle = EDGE; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(-10, -0.6); ctx.quadraticCurveTo(-7, 2.8, 0, 2.8); ctx.quadraticCurveTo(7, 2.8, 10, -0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -0.6, 10, 2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  for (const [q, r, col] of [[-6, 2, '#ff9b21'], [-3.6, 1.8, '#f36d1f'], [6.4, 1.9, '#ffb43a'], [-5, 1.6, '#ffc83d']]) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.fillStyle = i % 2 ? col : tone(col, 0.2); ctx.beginPath(); ctx.arc(q + Math.cos(a) * r * 0.55, -1.8 + Math.sin(a) * r * 0.4, r * 0.42, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#b5562a'; ctx.beginPath(); ctx.moveTo(-1.2, -2.6); ctx.quadraticCurveTo(1.4, 0.8, 4, -2.6); ctx.closePath(); ctx.fill(); ctx.stroke(); const f = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17) * 0.05;
  const g = ctx.createRadialGradient(1.6, -4.8, 0, 1.6, -4.8, 8); g.addColorStop(0, 'rgba(255,214,120,0.75)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(1.6, -4.8, 8, 0, TAU); ctx.fill();
  for (const [k, col] of [[1, '#ff9a2a'], [0.62, '#ffe79a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(1.6, -2.6 - 4.6 * k * f); ctx.quadraticCurveTo(1.6 + 1.7 * k, -3.4, 1.6, -2.3); ctx.quadraticCurveTo(1.6 - 1.7 * k, -3.4, 1.6, -2.6 - 4.6 * k * f); ctx.fill(); }
  ctx.restore();
}
// "not here": a glowing vermilion cross in pixels round (x, y). Always over the leaf, never over the deity.
export function notHere(ctx, x, y, r, a, t) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.translate(x, y); const s = 1 + Math.sin(t * 5) * 0.03; ctx.scale(s, s); ctx.lineCap = 'round';
  const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.7); g.addColorStop(0, 'rgba(255,90,50,0.34)'); g.addColorStop(1, 'rgba(255,90,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, TAU); ctx.fill();
  const X = () => { ctx.beginPath(); for (const q of [1, -1]) { ctx.moveTo(-r * 0.66, -q * r * 0.66); ctx.lineTo(r * 0.66, q * r * 0.66); } ctx.stroke(); };
  ctx.shadowColor = 'rgba(255,80,40,0.9)'; ctx.shadowBlur = r * 0.35; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = r * 0.36; X(); ctx.shadowBlur = 0; ctx.strokeStyle = '#d8301e'; ctx.lineWidth = r * 0.22; X(); ctx.restore();
}
