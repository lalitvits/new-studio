// The sea seen from a cliff (place 'sindhu', dk-09) and, with o.hm.deep, the blue water below. Sky and waves come from sagar.js.
// o.calm 0 grey .. 1 golden. o.hm = { edge: x of the cliff edge, stones: [{ x0, y0, x1, y1, at, dur, h, w, hh, seed, spin }], deep: true }
import { sky, sea, glitter, breaker, gulls, petals, glow, mx, hash, c01, HZ } from './sagar.js';
import { slab } from './himalaya.js';
const NAMES = ['श्रीराम', 'जय राम', 'सीताराम'];

function cliff(ctx, X, k, t) { // the ledge the people stand on, its broken face going down to the surf
  const P = new Path2D(), pts = [[X, -8], [X + 46, 60], [X + 12, 190], [X + 84, 330], [X + 40, 520], [X + 130, 700], [X + 96, 900], [X + 190, 1120], [X + 180, 1900]]; P.moveTo(-2700, -30); for (let x = -2600; x < X; x += 90) P.lineTo(x, -14 + Math.sin(x * 0.012) * 9 + hash(x) * 10); pts.forEach((p) => P.lineTo(...p)); P.lineTo(-2700, 1900); P.closePath();
  let g = ctx.createLinearGradient(0, -20, 0, 1300); g.addColorStop(0, mx('#a39c92', '#e0b27c', k)); g.addColorStop(0.12, mx('#837b78', '#b98760', k)); g.addColorStop(1, mx('#3a3743', '#55364a', k)); ctx.fillStyle = g; ctx.fill(P); ctx.strokeStyle = 'rgba(43,26,18,0.65)'; ctx.lineWidth = 6; ctx.stroke(P);
  ctx.save(); ctx.clip(P);
  for (let i = 0; i < 44; i++) { const x = X - 1500 + hash(i) * 1650, y = 90 + hash(i + 5) * 1200, w = 70 + hash(i + 9) * 190, h = 60 + hash(i + 2) * 160; ctx.fillStyle = i % 2 ? 'rgba(255,232,196,0.10)' : 'rgba(28,16,30,0.16)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h * 0.2); ctx.lineTo(x + w * 0.8, y + h); ctx.lineTo(x + w * 0.1, y + h * 0.8); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 16; i++) { const x = X - 1200 + hash(i + 31) * 1300, y = 70 + hash(i + 41) * 700; ctx.strokeStyle = 'rgba(38,22,28,0.42)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y + 60); ctx.lineTo(x + 4, y + 120); ctx.lineTo(x + 34, y + 200); ctx.stroke(); }
  for (let i = 0; i < 40; i++) { const x = X - 1500 + hash(i + 51) * 1480, y = 4 + hash(i + 61) * 58; ctx.fillStyle = 'rgba(48,30,34,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 12 + hash(i) * 36, 5, 0, 0, 7); ctx.fill(); } ctx.restore();
  ctx.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = X - 1450 + hash(i + 71) * 1430, y = 2 + hash(i + 81) * 46, sw = Math.sin(t * 2.4 + x * 0.01) * 10 + 8; ctx.strokeStyle = i % 3 ? mx('#5d6f56', '#8a8a3c', k) : mx('#8b9a78', '#d3b95e', k); ctx.lineWidth = 4; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x + j * 5, y); ctx.quadraticCurveTo(x + j * 7, y - 16, x + j * 10 + sw, y - 28 - hash(i + j) * 16); ctx.stroke(); } }
}

function splash(ctx, x, y, q, w) { // q = 0..1: column, crown of drops, spreading rings
  if (q <= 0 || q >= 1) return; const h = Math.sin(Math.min(1, q * 1.5) * Math.PI) * w * 1.55, a = 1 - q * q; ctx.save();
  for (let i = 0; i < 3; i++) { const r = w * (0.4 + q * 1.7 + i * 0.32); ctx.strokeStyle = `rgba(250,255,255,${a * (0.75 - i * 0.2)})`; ctx.lineWidth = 12 - i * 3; ctx.beginPath(); ctx.ellipse(x, y + 12, r, r * 0.2, 0, 0, 7); ctx.stroke(); }
  if (h > 4) for (let i = -6; i <= 6; i++) { // tongues of water that bend outward and break into drops at the tip
    const hh = h * (1 - Math.abs(i) * 0.105) * (0.62 + 0.5 * hash(i + 9)), bx = x + i * w * 0.075, lean = i * w * (0.05 + 0.09 * q), th = w * (0.07 + 0.05 * hash(i + 21)), tx = bx + lean * 1.7, ty = y - hh, g = ctx.createLinearGradient(0, ty, 0, y); g.addColorStop(0, `rgba(255,255,255,${a * 0.95})`); g.addColorStop(1, `rgba(150,215,220,${a * 0.6})`); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(bx - th * 1.5, y + 14); ctx.bezierCurveTo(bx - th * 0.6, y - hh * 0.4, bx + lean * 0.5 - th, y - hh * 0.75, tx - th * 0.45, ty); ctx.quadraticCurveTo(tx, ty - th * 1.1, tx + th * 0.45, ty); ctx.bezierCurveTo(bx + lean * 0.5 + th, y - hh * 0.7, bx + th * 0.8, y - hh * 0.35, bx + th * 1.5, y + 14); ctx.fill();
    for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(tx + lean * 0.35 * j + (hash(i * 5 + j) - 0.5) * th * 2.4, ty - j * th * 0.9 + q * q * w * 0.8, th * (0.42 - j * 0.07), 0, 7); ctx.fill(); } }
  for (let i = 0; i < 44; i++) { const an = -Math.PI * (0.12 + 0.76 * hash(i)), v = w * (1.1 + hash(i + 3) * 1.9), px = x + Math.cos(an) * v * q, py = y + Math.sin(an) * v * q * 1.7 + w * 2.6 * q * q; if (py > y + 30) continue; ctx.fillStyle = `rgba(255,255,255,${a * 0.95})`; ctx.beginPath(); ctx.arc(px, py, 5 + hash(i + 7) * 12, 0, 7); ctx.fill(); } ctx.restore();
}

function deep(ctx, layer, t, k, lt) { // under the surface: the stones go down, their letters still glowing
  if (layer === 'far') { const g = ctx.createLinearGradient(0, -2200, 0, 900); g.addColorStop(0, '#bff0e4'); g.addColorStop(0.2, '#4fb9bb'); g.addColorStop(0.6, '#1d6f86'); g.addColorStop(1, '#0d3350'); ctx.fillStyle = g; ctx.fillRect(-3600, -3600, 7200, 5600);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = -1100 + i * 280 + Math.sin(t * 0.4 + i) * 60; const q = ctx.createLinearGradient(0, -2100, 0, 300); q.addColorStop(0, `rgba(255,240,190,${0.26 + 0.08 * Math.sin(t + i * 2)})`); q.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, -2200); ctx.lineTo(x + 90, -2200); ctx.lineTo(x + 420, 500); ctx.lineTo(x + 130, 500); ctx.fill(); } ctx.restore(); }
  else if (layer === 'bg') { for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) { const x = ((t * (90 + f * 30) + f * 900 + hash(i + f * 9) * 380) % 3200) - 1600, y = -1050 + f * 330 + hash(i + f) * 170 + Math.sin(t * 2 + i) * 14; ctx.fillStyle = `rgba(12,58,80,${0.5 - f * 0.08})`; ctx.beginPath(); ctx.ellipse(x, y, 30, 11, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 48, y - 13); ctx.lineTo(x - 48, y + 13); ctx.fill(); }
    const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#1b5a70'); g.addColorStop(1, '#0a2a42'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2600, 1200); for (let x = -2600; x <= 2600; x += 60) ctx.lineTo(x, 260 + Math.sin(x * 0.003) * 90 + hash(x) * 26); ctx.lineTo(2600, 1200); ctx.fill(); }
  else if (layer === 'mid') { for (const [x, y, w, h, s, v, a] of [[-330, -560, 340, 340, 5, 130, -0.3], [330, -300, 380, 330, 37, 150, 0.26], [-10, -820, 480, 470, 23, 190, 0.08]]) { const yy = y + lt * v, a2 = a + Math.sin(t * 0.8 + s) * 0.06; glow(ctx, x, yy - h / 2, w * 1.1, '255,206,110', 0.42); slab(ctx, x + Math.sin(t * 0.9 + s) * 14, yy, w, h, s, 0.55, t, { ground: false, snow: false, rows: 3, size: w * 0.19, glow: 0.95, tilt: a2, text: NAMES });
    for (let i = 0; i < 16; i++) { const q = (t * 0.7 + hash(i + s)) % 1; ctx.strokeStyle = `rgba(235,255,255,${0.8 * (1 - q)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + (hash(i + s * 2) - 0.5) * w + Math.sin(q * 9 + i) * 12, yy - h - q * 560, 5 + hash(i) * 15, 0, 7); ctx.stroke(); } } }
  else if (layer === 'fg') for (let i = 0; i < 14; i++) { const q = (t * 0.3 + hash(i)) % 1; ctx.strokeStyle = `rgba(235,255,255,${0.5 * (1 - q)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-700 + hash(i + 4) * 1400, 500 - q * 2200, 14 + hash(i + 8) * 30, 0, 7); ctx.stroke(); }
}

export function sindhu(ctx, layer, t, o = {}) {
  const k = c01(o.calm || 0), H = o.hm || {}, lt = o.lt ?? 0, X = H.edge ?? 330;
  if (H.deep) return deep(ctx, layer, t, k, lt);
  if (layer === 'far') { sky(ctx, t, k, 300, HZ - 70 - k * 170); sea(ctx, t, k, HZ, -200, 3000, 9, 34, 1); glitter(ctx, t, k, 300, HZ + 10, -230, 1); gulls(ctx, t, 6, -1120, mx('#40505a', '#6b4a3a', k, 0.8)); }
  else if (layer === 'bg') { sea(ctx, t, k, -330, 120, 2800, 6, 90, 4); breaker(ctx, t, k, 760, 40, 330, 420, 0.3); breaker(ctx, t, k, -700, -20, 300, 420, 0.7); }
  else if (layer === 'mid') { sea(ctx, t, k, 40, 1300, 2800, 8, 90, 9); breaker(ctx, t, k, X + 420, 620, 420, 430, 0.15); breaker(ctx, t, k, X + 900, 480, 380, 430, 0.6);
    cliff(ctx, X, k, t);
    for (let i = 0; i < 40; i++) { const c = 1.3 + hash(i), q = ((t + hash(i + 4) * c) % c) / c; ctx.fillStyle = `rgba(250,255,255,${(1 - q) * 0.8})`; ctx.beginPath(); ctx.arc(X + 120 + (hash(i + 9) - 0.3) * 260 + q * 90, 760 - Math.sin(q * 3.1) * (130 + hash(i + 11) * 420), 6 + hash(i + 2) * 12, 0, 7); ctx.fill(); } }
  else if (layer === 'over') {
    for (const s of H.stones || []) { const q = (lt - s.at) / s.dur; if (q < 0) continue;
      if (q < 1.25) { const x = s.x0 + (s.x1 - s.x0) * Math.min(q, 1.04), y = s.y0 + (s.y1 - s.y0) * q * q - (s.h || 200) * Math.sin(Math.PI * Math.min(1, q)) + (q > 1 ? (q - 1) * 900 : 0); ctx.save(); ctx.beginPath(); ctx.rect(-4000, -5000, 9000, 5000 + s.y1 + 10); ctx.clip(); ctx.translate(x, y); ctx.rotate((s.tilt || 0) + (s.spin || 0) * Math.min(q, 1)); slab(ctx, 0, (s.hh || 400) / 2, s.w || 460, s.hh || 400, s.seed || 5, 0.8, t, { ground: false, snow: false, rows: s.rows || 3, size: s.size || (s.w || 460) * 0.18, glow: 0.7, text: s.text || NAMES }); ctx.restore(); }
      splash(ctx, s.x1, s.y1, (lt - s.at - s.dur) / 1.15, (s.w || 460) * 0.85); }
    petals(ctx, t, Math.round((o.petals || 0) * 60)); }
}
