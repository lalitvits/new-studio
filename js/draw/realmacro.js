// Close-up inserts in the "real" look: the scalded forearm and what people want to put on it.
// Drawn around (0,0) = the picture centre, about +-540 wide; the action stays above the captions (y < 320).
import { limb, hand, across, sh, lin, rad, rnd, LINE } from './real.js';

const SKIN = '#c98d68', A = { x: -680, y: 330 }, B = { x: 40, y: 120 }, ANG = Math.atan2(B.y - A.y, B.x - A.x);
const on = (k, off = 0) => ({ x: A.x + (B.x - A.x) * k - Math.sin(ANG) * off, y: A.y + (B.y - A.y) * k + Math.cos(ANG) * off });

function top(ctx, col, y = 250) { // counter top under the arm
  ctx.fillStyle = lin(ctx, 0, y, 0, y + 900, [0, sh(col, 0.18)], [0.12, col], [1, sh(col, -0.45)]); ctx.fillRect(-900, y, 1800, 1400);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-900, y, 1800, 7);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(20,10,20,0.14)'; ctx.beginPath(); ctx.ellipse(-850 + rnd(i) * 1700, y + 30 + rnd(i + 50) * 900, 4 + rnd(i + 9) * 9, 3 + rnd(i + 5) * 4, rnd(i) * 3, 0, 7); ctx.fill(); }
}
function smoke(ctx, x, y, t, n, a) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.55 + i / n) % 1, X = x + (i - n / 2) * 90 + Math.sin(t * 1.7 + i * 2) * 26, Y = y - ph * 330, r = 46 + ph * 80; ctx.globalAlpha = Math.sin(ph * Math.PI) * a; ctx.fillStyle = rad(ctx, X, Y, r, 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)'); ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function arm(ctx, red, t) { // Chhotu's arm lying across the frame, palm side down, the burn on the forearm
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#1a0a18'; ctx.beginPath(); ctx.ellipse(-200, 380, 620, 60, ANG * 0.6, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(B.x - 12, B.y + 4); ctx.scale(7.4, 7.4); hand(ctx, { x: 0, y: 0 }, ANG, SKIN, 1, 'open'); ctx.restore();
  ctx.save(); limb(ctx, A, B, 250, 168, across(ctx, A, B, 240, SKIN)); ctx.clip();
  const pulse = 0.9 + 0.1 * Math.sin(t * 7), m = on(0.62);
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(ANG); ctx.scale(1.9, 0.78); ctx.globalAlpha = red * pulse;
  ctx.fillStyle = rad(ctx, 0, 0, 175, '#e2301f', 'rgba(235,70,50,0)'); ctx.beginPath(); ctx.arc(0, 0, 175, 0, 7); ctx.fill(); ctx.fillStyle = rad(ctx, -10, 0, 95, '#c81f17', 'rgba(210,40,30,0)'); ctx.beginPath(); ctx.arc(-10, 0, 95, 0, 7); ctx.fill(); ctx.restore();
  for (let i = 0; i < 9; i++) { const q = on(0.42 + rnd(i + 3) * 0.4, (rnd(i + 21) - 0.5) * 110), r = 8 + rnd(i + 7) * 13; ctx.globalAlpha = red; ctx.fillStyle = rad(ctx, q.x - r * 0.3, q.y - r * 0.3, r * 1.3, '#ffd9c4', '#e8604c'); ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(150,30,24,0.6)'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.globalAlpha = 1; const h0 = on(0.1, -76), h1 = on(0.95, -52); ctx.strokeStyle = 'rgba(255,236,210,0.45)'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(h0.x, h0.y); ctx.lineTo(h1.x, h1.y); ctx.stroke(); ctx.restore();
  limb(ctx, { x: -860, y: 382 }, on(0.09), 330, 292, across(ctx, A, B, 320, '#2e8b57')); // sleeve
}
function helper(ctx, p, col, skin, bangles) { // somebody else's arm reaching in from the upper right, fist at p
  const f = { x: p.x + 900, y: p.y - 755 }, a = Math.atan2(p.y - f.y, p.x - f.x), w = { x: p.x - Math.cos(a) * 130, y: p.y - Math.sin(a) * 130 }, c = { x: p.x - Math.cos(a) * 330, y: p.y - Math.sin(a) * 330 };
  ctx.save(); ctx.translate(w.x, w.y); ctx.scale(6.2, 6.2); hand(ctx, { x: 0, y: 0 }, a, skin, -1, 'fist'); ctx.restore();
  limb(ctx, f, w, 200, 140, across(ctx, f, w, 200, skin)); limb(ctx, f, c, 270, 228, across(ctx, f, c, 260, col));
  if (bangles) for (let i = 0; i < 4; i++) { const k = 170 + i * 26; ctx.strokeStyle = i % 2 ? '#c8202a' : '#f0c24a'; ctx.lineWidth = 15; ctx.beginPath(); ctx.ellipse(p.x - Math.cos(a) * k, p.y - Math.sin(a) * k, 24, 84, a, 0, 7); ctx.stroke(); }
}
const ink = (ctx, w = 7) => { ctx.strokeStyle = 'rgba(48,26,32,0.9)'; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); };

export const REAL_MACROS = {
  realburn(ctx, t) { top(ctx, '#6d6480'); arm(ctx, 0.35 + 0.65 * Math.min(1, t / 0.9), t);
    for (let i = 0; i < 9; i++) { const q = on(0.2 + rnd(i + 40) * 0.8, 120 + rnd(i) * 150), r = 14 + rnd(i + 2) * 26; ctx.fillStyle = rad(ctx, q.x - r * 0.3, q.y - r * 0.3, r * 1.4, '#ffe08a', '#d98a14'); ctx.beginPath(); ctx.ellipse(q.x, q.y + 40, r * 1.5, r * 0.6, 0, 0, 7); ctx.fill(); }
    const m = on(0.62); smoke(ctx, m.x, m.y - 40, t, 5, 0.85); },
  realtap(ctx, t) { top(ctx, '#aeb8c4', 230);
    ctx.fillStyle = lin(ctx, 0, 300, 0, 900, [0, '#7f8b99'], [1, '#cfd8e2']); ctx.beginPath(); ctx.roundRect(-760, 300, 1520, 1100, 90); ctx.fill(); ink(ctx, 6);
    arm(ctx, Math.max(0.35, 1 - t / 5), t); const m = on(0.62), x = m.x + 10;
    ctx.fillStyle = lin(ctx, x - 40, 0, x + 40, 0, [0, 'rgba(120,195,240,0.75)'], [0.35, 'rgba(235,250,255,0.95)'], [1, 'rgba(90,170,225,0.8)']); ctx.beginPath(); ctx.moveTo(x - 32, -250);
    for (let i = 0; i <= 8; i++) ctx.lineTo(x - 28 + Math.sin(t * 22 + i) * 3.5, -250 + (m.y + 170) * i / 8); for (let i = 8; i >= 0; i--) ctx.lineTo(x + 28 + Math.sin(t * 19 + i * 1.3) * 3.5, -250 + (m.y + 170) * i / 8); ctx.closePath(); ctx.fill();
    // the water sheets over the forearm and falls off its lower edge in separate, uneven streams
    ctx.save(); ctx.translate(x, m.y - 62); ctx.rotate(ANG); ctx.fillStyle = rad(ctx, 0, 0, 230, 'rgba(225,244,255,0.75)', 'rgba(180,222,248,0)'); ctx.scale(1, 0.42); ctx.beginPath(); ctx.arc(0, 0, 230, 0, 7); ctx.fill(); ctx.restore();
    for (let i = 0; i < 9; i++) { const k = 0.4 + i * 0.058 + Math.sin(t * 3 + i * 2) * 0.006, a = on(k, -40), b = on(k, 92 - k * 12), w = 7 + rnd(i + 2) * 15, len = 150 + rnd(i + 6) * 190, wob = Math.sin(t * 13 + i) * 5;
      ctx.fillStyle = lin(ctx, 0, a.y, 0, b.y + len, [0, 'rgba(215,240,255,0.25)'], [0.35, 'rgba(205,236,255,0.8)'], [1, 'rgba(170,215,245,0)']); ctx.beginPath(); ctx.moveTo(a.x - w * 0.5, a.y); ctx.quadraticCurveTo(b.x - w, b.y, b.x - w * 0.5 + wob, b.y + len); ctx.lineTo(b.x + w * 0.5 + wob, b.y + len); ctx.quadraticCurveTo(b.x + w, b.y, a.x + w * 0.5, a.y); ctx.fill(); }
    for (let i = 0; i < 22; i++) { const ph = (t * 1.9 + rnd(i)) % 1, a = -Math.PI * rnd(i + 30), d = (90 + rnd(i + 8) * 190) * ph; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#e4f6ff'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, m.y - 80 + Math.sin(a) * d * 0.7 + ph * ph * 170, 5 + rnd(i + 3) * 9, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    const M = [[0, '#6f7a86'], [0.3, '#f6fafd'], [0.55, '#aab5c0'], [1, '#56606c']]; // chrome tap
    ctx.fillStyle = lin(ctx, 0, -440, 0, -350, ...M); ctx.beginPath(); ctx.roundRect(x - 420, -440, 470, 92, 40); ctx.fill(); ink(ctx);
    ctx.fillStyle = lin(ctx, x - 48, 0, x + 48, 0, ...M); ctx.beginPath(); ctx.roundRect(x - 48, -430, 96, 190, 24); ctx.fill(); ink(ctx);
    ctx.fillStyle = lin(ctx, 0, -540, 0, -440, ...M); ctx.beginPath(); ctx.roundRect(x - 330, -500, 60, 70, 10); ctx.fill(); ink(ctx); ctx.beginPath(); ctx.roundRect(x - 400, -545, 200, 52, 26); ctx.fill(); ink(ctx);
    const left = Math.max(0, 1200 - Math.floor(t * 9)), txt = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; // 20-minute timer
    ctx.fillStyle = lin(ctx, 0, -330, 0, -150, [0, '#33304a'], [1, '#14121f']); ctx.beginPath(); ctx.roundRect(110, -330, 370, 170, 34); ctx.fill(); ink(ctx); ctx.fillStyle = '#7ee08a'; ctx.font = '900 118px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 295, -240); },
  realice(ctx, t) { top(ctx, '#6d6480'); arm(ctx, 1, t); const m = on(0.6), dx = Math.sin(t * 9) * 95, x = m.x + dx * Math.cos(ANG), y = m.y - 74 + dx * Math.sin(ANG);
    for (let i = 0; i < 5; i++) { const q = on(0.55 + rnd(i) * 0.4, 100), ph = (t * 0.8 + rnd(i + 4)) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#d6f1ff'; ctx.beginPath(); ctx.ellipse(q.x, q.y + ph * 90, 8, 13, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    helper(ctx, { x: x + 60, y: y - 70 }, '#3a6ea5', '#d49a72');
    ctx.save(); ctx.translate(x, y); ctx.rotate(ANG + Math.sin(t * 9) * 0.08); ctx.beginPath(); ctx.roundRect(-92, -78, 184, 156, 30); ctx.fillStyle = lin(ctx, -90, -80, 90, 80, [0, 'rgba(250,254,255,0.96)'], [0.5, 'rgba(178,222,246,0.86)'], [1, 'rgba(112,178,222,0.9)']); ctx.fill(); ink(ctx, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.roundRect(-70, -58, 34, 84, 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -40); ctx.lineTo(20, 10); ctx.lineTo(8, 52); ctx.moveTo(20, 10); ctx.lineTo(62, -8); ctx.stroke();
    for (let i = 0; i < 3; i++) limb(ctx, { x: 62 - i * 44, y: -96 }, { x: 52 - i * 44, y: -34 - (i % 2) * 12 }, 42, 36, '#d49a72'); ctx.restore();
    ctx.strokeStyle = '#f2fbff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const ph = (t * 1.4 + rnd(i)) % 1, r = 26 * Math.sin(ph * Math.PI), X = m.x - 260 + rnd(i + 12) * 520, Y = m.y - 220 + rnd(i + 16) * 330; ctx.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; ctx.moveTo(X - Math.cos(a) * r, Y - Math.sin(a) * r); ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } ctx.stroke(); } },
  realpaste(ctx, t) { top(ctx, '#6d6480');
    arm(ctx, 1, t); 
    ctx.save(); ctx.translate(400, 175); ctx.beginPath(); ctx.roundRect(-120, -170, 240, 300, 46); ctx.fillStyle = lin(ctx, -120, 0, 120, 0, [0, '#fff1b0'], [0.35, '#f5c545'], [1, '#b97a16']); ctx.fill(); ink(ctx); // ghee jar
    ctx.beginPath(); ctx.roundRect(-104, -222, 208, 62, 18); ctx.fillStyle = lin(ctx, 0, -222, 0, -160, [0, '#d9473f'], [1, '#8a1f22']); ctx.fill(); ink(ctx); ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.roundRect(-92, -90, 184, 130, 16); ctx.fill(); ink(ctx, 4); ctx.fillStyle = '#8a1f22'; ctx.font = '900 54px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DESI', 0, -52); ctx.fillText('GHEE', 0, 2); ctx.restore();
    const k = Math.min(1, t / 1.3), a = on(0.4, -20), b = on(0.4 + 0.42 * k, -20);
    const line = (w, c, o = 0) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y + o); for (let i = 1; i <= 14; i++) ctx.lineTo(a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14 + Math.sin(i * 1.5) * 11 + o); ctx.stroke(); };
    line(66, 'rgba(70,40,50,0.45)', 5); line(56, '#f7fbff'); line(15, '#49a9de', -4); line(8, 'rgba(255,255,255,0.9)', -18);
    helper(ctx, { x: b.x + 180, y: b.y - 190 }, '#7d2a38', '#cf9a74', true);
    ctx.save(); ctx.translate(b.x + 8, b.y - 12); ctx.rotate(0.72); ctx.beginPath(); ctx.moveTo(-34, -52); ctx.lineTo(34, -52); ctx.lineTo(96, -112); ctx.lineTo(104, -400); ctx.lineTo(-104, -400); ctx.lineTo(-96, -112); ctx.closePath(); ctx.fillStyle = lin(ctx, -100, 0, 100, 0, [0, '#e9f0f5'], [0.3, '#ffffff'], [1, '#a9b6c4']); ctx.fill(); ink(ctx, 6);
    ctx.save(); ctx.clip(); ctx.fillStyle = '#d9333c'; ctx.fillRect(-120, -330, 240, 74); ctx.fillStyle = '#2f86c4'; ctx.fillRect(-120, -250, 240, 22); ctx.restore(); ctx.beginPath(); ctx.roundRect(-30, -58, 60, 56, 8); ctx.fillStyle = lin(ctx, -30, 0, 30, 0, [0, '#7cc4ee'], [1, '#2c78ae']); ctx.fill(); ink(ctx, 5);
    for (let i = 0; i < 4; i++) limb(ctx, { x: 118, y: -236 - i * 46 }, { x: 34 + Math.abs(i - 1.5) * 10, y: -226 - i * 46 }, 48, 42, '#cf9a74'); ctx.restore(); },
};
