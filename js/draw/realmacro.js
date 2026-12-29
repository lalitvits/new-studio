// Close-up inserts in the "real" look: the scalded forearm and what people want to put on it.
// Drawn around (0,0) = the picture centre, about +-540 wide; the action stays above the captions (y < 320).
import { limb, hand, across, sh, lin, rad, rnd, drawRealCharacter } from './real.js';
import { pose } from './character.js';
import { phone } from './bathroom.js';
import { holdFromBelow, holdFromSide, pressFinger, pinch } from './grip.js';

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
function helper(ctx, p, col, skin, bangles, mode = 'fist') { // somebody else's arm reaching in from the upper right, fist at p
  const f = { x: p.x + 900, y: p.y - 755 }, a = Math.atan2(p.y - f.y, p.x - f.x), w = { x: p.x - Math.cos(a) * 130, y: p.y - Math.sin(a) * 130 }, c = { x: p.x - Math.cos(a) * 330, y: p.y - Math.sin(a) * 330 };
  ctx.save(); ctx.translate(w.x, w.y); ctx.scale(6.2, 6.2); hand(ctx, { x: 0, y: 0 }, a, skin, -1, mode); ctx.restore();
  limb(ctx, f, w, 200, 140, across(ctx, f, w, 200, skin)); limb(ctx, f, c, 270, 228, across(ctx, f, c, 260, col));
  if (bangles) for (let i = 0; i < 4; i++) { const k = 170 + i * 26; ctx.strokeStyle = i % 2 ? '#c8202a' : '#f0c24a'; ctx.lineWidth = 15; ctx.beginPath(); ctx.ellipse(p.x - Math.cos(a) * k, p.y - Math.sin(a) * k, 24, 84, a, 0, 7); ctx.stroke(); }
}
const ink = (ctx, w = 7) => { ctx.strokeStyle = 'rgba(48,26,32,0.9)'; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); };

const drop = (ctx, x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r * 1.9); ctx.quadraticCurveTo(x + r * 1.15, y - r * 0.2, x + r * 0.8, y + r * 0.35); ctx.arc(x, y + r * 0.2, r * 0.82, 0.2, Math.PI - 0.2); ctx.quadraticCurveTo(x - r * 1.15, y - r * 0.2, x, y - r * 1.9); ctx.fillStyle = rad(ctx, x - r * 0.3, y - r * 0.2, r * 1.6, '#ffffff', '#7fc6e6'); ctx.fill(); ctx.strokeStyle = 'rgba(40,110,150,0.7)'; ctx.lineWidth = 2.5; ctx.stroke(); };
const drips = (ctx, x, w, y, t, n = 6, h = 420) => { for (let i = 0; i < n; i++) { const q = (t * 1.15 + rnd(i + 11)) % 1, X = x + (rnd(i + 3) - 0.5) * w; if (q < 0.3) drop(ctx, X, y, 4 + q * 34); else { const u = (q - 0.3) / 0.7; drop(ctx, X, y + u * u * h, 14); } } };
const spark = (ctx, x, y, s, t) => { ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; for (let k = 0; k < 3; k++) { const n = Math.floor(t * 14) + k * 9; if (rnd(n) < 0.4) continue; ctx.rotate(rnd(n) * 6.3); ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i < 5; i++) ctx.lineTo(i * s * 0.3, (rnd(n + i) - 0.5) * s * 0.5); ctx.strokeStyle = '#5ac8ff'; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke(); } ctx.restore(); };
function holdPhone(ctx, t, col, skin, s, a, o = {}, y = -40) { // forearm from below, phone in the hand, fingers over its left edge, thumb on the right
  if (o.v2) { ctx.save(); ctx.translate(0, y + Math.sin(t * 2.4) * 8); ctx.rotate(a); holdFromBelow(ctx, { s, skin, cloth: col, thumb: !o.noThumb }, () => phone(ctx, 0, 0, s, 0, t, o.wet ?? 1, o)); ctx.restore(); return; }
  const w = 78 * s, e = { x: 330, y: 1150 }, q = { x: 60, y: y + 150 * s }, m = { x: 60 + (e.x - 60) * 0.33, y: q.y + (e.y - q.y) * 0.33 };
  ctx.save(); ctx.translate(0, Math.sin(t * 2.4) * 8); limb(ctx, e, q, 270, 190, across(ctx, e, q, 250, skin)); limb(ctx, e, m, 340, 290, across(ctx, e, m, 320, col));
  ctx.beginPath(); ctx.ellipse(30, y + 95 * s, w * 1.12, 105 * s, 0.1, 0, 7); ctx.fillStyle = rad(ctx, 0, y + 60 * s, 170 * s, sh(skin, 0.1), sh(skin, -0.2)); ctx.fill(); ink(ctx, 5);
  phone(ctx, 0, y, s, a, t, o.wet ?? 1, o);
  ctx.save(); ctx.translate(0, y); ctx.rotate(a); for (let i = 0; i < 4; i++) limb(ctx, { x: -w - 26, y: (10 + i * 36) * s }, { x: -w + 34, y: (4 + i * 36) * s }, 33 * s, 27 * s, sh(skin, 0.03 - i * 0.03));
  if (!o.noThumb) limb(ctx, { x: w + 40, y: 120 * s }, { x: w - 34, y: 62 * s }, 48 * s, 36 * s, sh(skin, 0.02)); ctx.restore(); ctx.restore();
}
const offScreen = (k) => (c) => { // the power-off slider; k 0..1 slides the knob, then the screen goes black
  c.fillStyle = 'rgba(8,8,20,0.82)'; c.fillRect(-80, -160, 160, 320); if (k >= 1) { c.fillStyle = '#04040a'; c.fillRect(-80, -160, 160, 320); return; }
  c.beginPath(); c.roundRect(-54, -36, 108, 40, 20); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill(); c.fillStyle = '#fff'; c.font = '900 14px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 1 - k; c.fillText('POWER OFF', 14, -15); c.globalAlpha = 1;
  c.beginPath(); c.arc(-34 + k * 68, -16, 17, 0, 7); c.fillStyle = '#ff4d4d'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.beginPath(); c.arc(-34 + k * 68, -16, 8, -0.9, Math.PI + 0.9); c.moveTo(-34 + k * 68, -27); c.lineTo(-34 + k * 68, -17); c.stroke(); };

export const REAL_MACROS = {
  // wet phone in the hand: the screen blinks, water runs off, small sparks at the port
  realwetphone(ctx, t, { v2 } = {}) { holdPhone(ctx, t, '#8d99ae', '#d9a07a', 1.95, -0.08, { blink: true, v2 }); drips(ctx, -30, 250, 290, t, 7, 520); spark(ctx, -20, 268, 120, t); ctx.fillStyle = `rgba(90,200,255,${0.1 + 0.08 * Math.sin(t * 21)})`; ctx.fillRect(-700, -1100, 1400, 2300); },
  // option 1: the phone is pushed into a steel box of raw rice, more rice pours on top
  realrice(ctx, t, { v2 } = {}) { top(ctx, '#9a6a44', 330); const k = Math.min(1, t / 1.1), e = k * k * (3 - 2 * k), y = -330 + e * 235, R = 430;
    ctx.fillStyle = 'rgba(20,8,10,0.4)'; ctx.beginPath(); ctx.ellipse(0, 480, 500, 70, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 20, R, 120, 0, 0, 7); ctx.fillStyle = '#7f8b97'; ctx.fill(); ink(ctx, 6); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 24, R - 20, 108, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#efe6d2'; ctx.fillRect(-R, -120, R * 2, 300);
    const grain = (x, yy, a, i) => { ctx.save(); ctx.translate(x, yy); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 13, 4.6, 0, 0, 7); ctx.fillStyle = i % 3 ? '#fffdf5' : '#e3d6b8'; ctx.fill(); ctx.strokeStyle = 'rgba(120,96,60,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); };
    for (let i = 0; i < 520; i++) grain((rnd(i) - 0.5) * R * 2, -90 + rnd(i + 600) * 230, rnd(i + 90) * 3.1, i); ctx.restore();
    const tilt = 0.1 + Math.sin(t * 9) * 0.02, cut = () => { ctx.beginPath(); ctx.rect(-900, -1200, 1800, 1236); ctx.clip(); };
    if (v2) { ctx.save(); cut(); ctx.translate(0, y); ctx.rotate(tilt); holdFromSide(ctx, { s: 1.35, skin: '#e0a982', cloth: '#e5679a', side: 1, y: -112, from: { x: 900, y: -900 }, bangles: true }, () => phone(ctx, 0, 0, 1.35, 0, t, 1, { blink: true })); ctx.restore(); }
    else { ctx.save(); cut(); phone(ctx, 0, y, 1.35, tilt, t, 1, { blink: true }); ctx.restore(); }
    for (let i = 0; i < 130; i++) { const a = rnd(i + 70) * Math.PI, r = 40 + rnd(i + 33) * 150; grain(Math.cos(a) * r * 1.15, 44 - Math.sin(a) * 34 * e + rnd(i) * 40 - 12, rnd(i + 9) * 3, i); }
    if (!v2) { helper(ctx, { x: 118, y: y - 205 }, '#e5679a', '#e0a982', true); for (let i = 0; i < 4; i++) limb(ctx, { x: 104 - i * 6, y: y - 226 + i * 34 }, { x: 46 - i * 4, y: y - 212 + i * 34 }, 44, 36, '#e0a982'); }
    for (let i = 0; i < 46; i++) { const q = (t * 1.5 + rnd(i + 200)) % 1; grain(-250 + (rnd(i + 5) - 0.5) * 90 + q * 60, -560 + q * q * 590, rnd(i) * 6 + t * 5, i); }
    ctx.beginPath(); ctx.moveTo(-R, 20); ctx.lineTo(-R + 34, 440); ctx.quadraticCurveTo(0, 560, R - 34, 440); ctx.lineTo(R, 20); ctx.ellipse(0, 20, R, 120, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = lin(ctx, -R, 0, R, 0, [0, '#6f7a86'], [0.2, '#f6fafd'], [0.38, '#aab5c0'], [0.6, '#e6edf2'], [1, '#56606c']); ctx.fill(); ink(ctx); ctx.beginPath(); ctx.ellipse(0, 20, R, 120, 0, 0, Math.PI); ctx.strokeStyle = '#eef3f6'; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = 'rgba(48,26,32,0.8)'; ctx.lineWidth = 4; ctx.stroke(); },
  // option 2a: slide to power off, then the SIM tray comes out (prop.simAt seconds into the shot)
  realoff(ctx, t, { prop, v2 }) { const s1 = prop.simAt ?? 1.2, k = Math.max(0, Math.min(1, (t - 0.12) / Math.max(0.35, s1 * 0.55))), q = Math.max(0, Math.min(1, (t - s1) / 0.4)), S = 1.9, a = -0.05, y = -40, bob = Math.sin(t * 2.4) * 8;
    holdPhone(ctx, t, '#f2b134', '#d49a72', S, a, { screen: offScreen(k), tray: q, noThumb: !v2 || t < s1 - 0.1, wet: 1, v2 }, y);
    if (v2) { if (t < s1 - 0.1) { const L = 1 - Math.pow(1 - Math.min(1, t / 0.16), 3), O = Math.max(0, (t - s1 + 0.24) / 0.14); pressFinger(ctx, { x: (-34 + k * 68) * S + 4 + ((1 - L) + O * O) * 260, y: y + bob - 22 + ((1 - L) + O * O) * 380 }, { x: 640, y: 960 }, '#d49a72', '#f2b134'); } else { const I = 1 - Math.pow(1 - Math.min(1, (t - s1 + 0.1) / 0.18), 3); pinch(ctx, { x: 78 * S + 34 + q * 62 * S + (1 - I) * 420, y: y + bob - 52 }, { x: 1010, y: 330 }, '#d49a72', '#f2b134'); } }
    else if (t < s1 - 0.1) { const f = { x: (-34 + k * 68) * S + 6, y: y + bob - 12 }; limb(ctx, { x: f.x + 400, y: f.y + 560 }, { x: f.x + 120, y: f.y + 170 }, 230, 150, across(ctx, { x: f.x + 400, y: f.y + 560 }, f, 200, '#d49a72')); limb(ctx, { x: f.x + 96, y: f.y + 140 }, { x: f.x + 14, y: f.y + 24 }, 74, 50, sh('#d49a72', 0.05)); limb(ctx, { x: f.x + 600, y: f.y + 840 }, { x: f.x + 270, y: f.y + 380 }, 320, 270, across(ctx, { x: f.x + 600, y: f.y + 840 }, f, 260, '#f2b134')); }
    else { const f = { x: 78 * S + 30 + q * 62 * S, y: y + bob - 55 }; limb(ctx, { x: 900, y: 300 }, { x: f.x + 150, y: f.y + 60 }, 230, 150, across(ctx, { x: 900, y: 300 }, f, 200, '#d49a72')); limb(ctx, { x: f.x + 150, y: f.y + 90 }, { x: f.x + 6, y: f.y + 40 }, 66, 48, sh('#d49a72', -0.05)); limb(ctx, { x: f.x + 150, y: f.y + 10 }, { x: f.x + 6, y: f.y - 4 }, 66, 48, sh('#d49a72', 0.05)); } drips(ctx, -30, 240, 268, t, 4, 500); },
  // option 2b: port down, water runs out of it, open air flows past
  realport(ctx, t, { v2 } = {}) { const P = [[-520, 0], [520, 0]]; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (t * 0.75 + rnd(i + 2)) % 1, y = -470 + i * 96, x = -800 + q * 1500; ctx.globalAlpha = Math.sin(q * Math.PI) * 0.75; ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 90, y - 34, x + 180, y + 34, x + 280, y - 4); ctx.stroke(); } ctx.globalAlpha = 1;
    const y = (v2 ? -110 : -160) + Math.sin(t * 2.4) * 8, S = v2 ? 1.65 : 1.75, a = Math.sin(t * 9) * 0.03, k = '#d49a72';
    if (v2) { ctx.save(); ctx.translate(0, y); ctx.rotate(a); holdFromSide(ctx, { s: S, skin: k, cloth: '#f2b134', side: 1, y: -70, from: { x: 960, y: -470 } }, () => phone(ctx, 0, 0, S, 0, t, 1, { screen: offScreen(1) })); ctx.restore(); } else {
    limb(ctx, { x: 900, y: -560 }, { x: 250, y: y - 150 }, 260, 180, across(ctx, { x: 900, y: -560 }, { x: 250, y: y - 150 }, 230, k)); limb(ctx, { x: 980, y: -590 }, { x: 520, y: y - 250 }, 330, 290, across(ctx, { x: 980, y: -590 }, { x: 520, y: y - 250 }, 300, '#f2b134'));
    ctx.beginPath(); ctx.ellipse(175, y - 90, 120, 105, 0.2, 0, 7); ctx.fillStyle = sh(k, -0.08); ctx.fill(); ink(ctx, 5); phone(ctx, 0, y, S, a, t, 1, { screen: offScreen(1) }); for (let i = 0; i < 4; i++) limb(ctx, { x: 178, y: y - 170 + i * 60 }, { x: 92 + Math.abs(i - 1.5) * 9, y: y - 158 + i * 60 }, 58, 48, sh(k, 0.03 - i * 0.03)); }
    drips(ctx, 0, 46, y + 160 * S + 14, t, 7, 560); const b = Math.sin(t * 6) * 14; ctx.save(); ctx.translate(-300, -10 + b); ctx.beginPath(); ctx.moveTo(-34, -120); ctx.lineTo(34, -120); ctx.lineTo(34, 10); ctx.lineTo(84, 10); ctx.lineTo(0, 110); ctx.lineTo(-84, 10); ctx.lineTo(-34, 10); ctx.closePath(); ctx.fillStyle = '#7ee08a'; ctx.fill(); ink(ctx, 9); ctx.restore(); },
  // option 3: hot air from a hair dryer straight into the port
  realdryer(ctx, t, { v2 } = {}) { const j = Math.sin(t * 38) * 4; ctx.scale(0.8, 0.8); ctx.translate(-20, -40); ctx.save(); ctx.translate(-235, -60); ctx.rotate(-1.35 + Math.sin(t * 2.4) * 0.03); const ph = () => phone(ctx, 0, 0, 1.6, 0, t, 1, { blink: true });
    if (v2) holdFromSide(ctx, { s: 1.6, skin: '#d9a07a', cloth: '#8d99ae', side: -1, y: 6, from: { x: -1082, y: -439 } }, ph); else ph(); ctx.restore();
    if (!v2) { const e = { x: -900, y: 900 }, f = { x: -330, y: 150 }; limb(ctx, e, f, 250, 180, across(ctx, e, f, 230, '#d9a07a')); limb(ctx, { x: -1040, y: 1060 }, { x: -520, y: 420 }, 330, 280, across(ctx, { x: -860, y: 900 }, f, 300, '#8d99ae')); for (let i = 0; i < 4; i++) limb(ctx, { x: -360 + i * 62, y: 130 - i * 14 }, { x: -340 + i * 62, y: 34 - i * 14 }, 58, 48, sh('#d9a07a', 0.04 - i * 0.03)); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(300 + j, -250); ctx.lineTo(300 + j, -90); ctx.lineTo(0, -40); ctx.lineTo(0, -180); ctx.closePath(); ctx.fillStyle = lin(ctx, 300, 0, 0, 0, [0, 'rgba(255,120,40,0.75)'], [1, 'rgba(255,190,90,0.05)']); ctx.fill(); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = (t * 2.6 + rnd(i)) % 1, x = 290 - q * 300, y = -230 + i * 17 + q * 22; ctx.globalAlpha = Math.sin(q * Math.PI); ctx.strokeStyle = i % 2 ? '#ff8a3c' : '#ffe08a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 35, y - 18, x - 75, y); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = rad(ctx, 10, -112, 170, `rgba(255,90,30,${0.55 + 0.15 * Math.sin(t * 9)})`, 'rgba(255,90,30,0)'); ctx.beginPath(); ctx.arc(10, -112, 170, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(j, 0); const g = { x: 470, y: 130 }, h = { x: 720, y: 1300 }; ctx.beginPath(); ctx.moveTo(410, -80); ctx.lineTo(530, -80); ctx.lineTo(560, 330); ctx.lineTo(430, 340); ctx.closePath(); ctx.fillStyle = lin(ctx, 410, 0, 560, 0, [0, '#ff6fa3'], [0.4, '#d63a78'], [1, '#8a1c49']); ctx.fill(); ink(ctx); // handle, barrel, nozzle
    ctx.beginPath(); ctx.moveTo(360, -260); ctx.lineTo(600, -300); ctx.arc(600, -170, 130, -Math.PI / 2, Math.PI / 2); ctx.lineTo(360, -80); ctx.closePath(); ctx.fillStyle = lin(ctx, 0, -300, 0, -40, [0, '#ff9cc0'], [0.3, '#ff6fa3'], [1, '#9c2356']); ctx.fill(); ink(ctx); ctx.beginPath(); ctx.moveTo(296, -262); ctx.lineTo(372, -250); ctx.lineTo(372, -90); ctx.lineTo(296, -78); ctx.closePath(); ctx.fillStyle = lin(ctx, 0, -262, 0, -78, [0, '#5b6170'], [0.4, '#2a2d38'], [1, '#101219']); ctx.fill(); ink(ctx);
    limb(ctx, h, { x: 520, y: 300 }, 240, 170, across(ctx, h, g, 210, '#c98d68')); limb(ctx, { x: 800, y: 1500 }, { x: 585, y: 620 }, 320, 270, across(ctx, h, g, 290, '#a9b83a')); for (let i = 0; i < 4; i++) limb(ctx, { x: 560, y: 60 + i * 56 }, { x: 428, y: 54 + i * 56 }, 60, 50, sh('#c98d68', 0.04 - i * 0.03)); ctx.restore(); },

  // Part 2, option 1 wrong: a big look at the charging port, rice grains and starch dust stuck inside it
  realriceport(ctx, t) { top(ctx, '#9a6a44', 60); const S = 3.3, Y = -560, py = Y + 150 * S, k = Math.min(1, t / 0.9), e = k * k * (3 - 2 * k);
    const grain = (x, y, a, i, sc = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sc, sc); ctx.beginPath(); ctx.ellipse(0, 0, 15, 5.4, 0, 0, 7); ctx.fillStyle = i % 3 ? '#fffdf5' : '#e3d6b8'; ctx.fill(); ctx.strokeStyle = 'rgba(120,96,60,0.55)'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore(); };
    for (let i = 0; i < 160; i++) grain(-820 + rnd(i) * 1640, 90 + rnd(i + 300) * 800, rnd(i + 7) * 3.1, i); // spilled rice on the counter
    ctx.save(); ctx.translate(0, Math.sin(t * 2.2) * 6); phone(ctx, 0, Y, S, 0, t, 1, { blink: true });
    ctx.save(); ctx.beginPath(); ctx.roundRect(-17 * S, py - 4 * S - 6, 34 * S, 9 * S + 12, 12); ctx.clip(); // the grains go into the port
    for (let i = 0; i < 7; i++) { const tx = -44 + i * 15, ty = py + 4 + (i % 2) * 6, sx = tx + (rnd(i + 40) - 0.5) * 300, sy = py + 220 + rnd(i) * 120; grain(sx + (tx - sx) * e, sy + (ty - sy) * e, 0.3 + rnd(i + 3) * 0.9 + (1 - e) * 2, i, 1.25); } ctx.restore();
    for (let i = 0; i < 26; i++) { const q = (t * 0.35 + rnd(i + 90)) % 1, X = (rnd(i + 11) - 0.5) * 260, Yd = py - 40 + q * 160; ctx.globalAlpha = Math.sin(q * Math.PI) * 0.8 * e; ctx.fillStyle = '#f6efe0'; ctx.beginPath(); ctx.arc(X, Yd, 2.5 + rnd(i) * 3.5, 0, 7); ctx.fill(); } // starch dust
    ctx.globalAlpha = 1; ctx.restore();
    const r = 205, cx = 0, cy = py + 10; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = 'rgba(200,235,255,0.14)'; ctx.fill(); ctx.lineWidth = 26; ctx.strokeStyle = '#2a2d38'; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#9aa3b4'; ctx.stroke(); // magnifier
    ctx.save(); ctx.translate(cx + r * 0.72, cy + r * 0.72); ctx.rotate(0.78); ctx.beginPath(); ctx.roundRect(-26, 0, 52, 300, 18); ctx.fillStyle = lin(ctx, -26, 0, 26, 0, [0, '#3b3f4d'], [0.5, '#6b7184'], [1, '#262a35']); ctx.fill(); ink(ctx, 6); ctx.restore();
    ctx.beginPath(); ctx.arc(cx - 70, cy - 80, 46, 3.6, 4.6); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); },
  // Part 2, option 3 wrong: inside the phone, hot air pushes the water drops deeper and the rubber seal glows and cracks
  realheat(ctx, t) { ctx.fillStyle = lin(ctx, 0, -960, 0, 960, [0, '#1c2440'], [1, '#2c1828']); ctx.fillRect(-900, -1100, 1800, 2300);
    const S = 2.55, Y = -250, k = Math.min(1, t / 1.6), hot = 0.35 + 0.65 * k;
    const inside = (c) => { c.fillStyle = '#1f6b4a'; c.fillRect(-80, -160, 160, 320); c.strokeStyle = 'rgba(160,240,190,0.5)'; c.lineWidth = 1.6;
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-60 + i * 15, -150); c.lineTo(-60 + i * 15, -40 + (i % 3) * 20); c.lineTo(-40 + i * 9, 40); c.stroke(); }
      for (const [x, y, w, h] of [[-44, -110, 52, 40], [14, -96, 40, 30], [-30, -20, 60, 46], [-50, 60, 34, 28], [18, 52, 36, 36]]) { c.fillStyle = '#20232c'; c.fillRect(x, y, w, h); c.strokeStyle = '#b7bfcc'; c.lineWidth = 1.5; c.strokeRect(x, y, w, h); }
      c.fillStyle = lin(c, 0, 160, 0, -60, [0, `rgba(255,110,30,${0.75 * hot})`], [1, 'rgba(255,110,30,0)']); c.fillRect(-80, -160, 160, 320);
      for (let i = 0; i < 8; i++) { const q = Math.min(1, ((t * 0.7 + rnd(i + 4) * 0.6) % 1.2)), X = -40 + rnd(i + 9) * 80 + Math.sin(t * 3 + i) * 6, Yd = 150 - q * (150 + rnd(i) * 90), r = 5 + rnd(i + 2) * 4;
        c.beginPath(); c.ellipse(X, Yd, r, r * 1.3, 0, 0, 7); c.fillStyle = 'rgba(130,210,255,0.95)'; c.fill(); c.strokeStyle = '#e9f8ff'; c.lineWidth = 1.2; c.stroke(); } };
    phone(ctx, 0, Y, S, 0, t, 0, { screen: inside });
    ctx.save(); ctx.translate(0, Y); ctx.beginPath(); ctx.roundRect(-71 * S, -153 * S, 142 * S, 306 * S, 20 * S); ctx.lineWidth = 13; ctx.strokeStyle = `rgba(255,${Math.round(150 - 110 * k)},40,${0.45 + 0.4 * hot + 0.15 * Math.sin(t * 11)})`; ctx.setLineDash([60 - 30 * k, 10 + 26 * k]); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); // the seal
    const ny = Y + 160 * S + 110, j = Math.sin(t * 38) * 3; ctx.save(); ctx.translate(j, 0); // dryer nozzle from below, pointing up into the port
    ctx.beginPath(); ctx.moveTo(-70, ny); ctx.lineTo(70, ny); ctx.lineTo(95, ny + 120); ctx.lineTo(-95, ny + 120); ctx.closePath(); ctx.fillStyle = lin(ctx, -95, 0, 95, 0, [0, '#101219'], [0.5, '#4b5060'], [1, '#101219']); ctx.fill(); ink(ctx);
    ctx.beginPath(); ctx.roundRect(-150, ny + 116, 300, 400, 60); ctx.fillStyle = lin(ctx, -150, 0, 150, 0, [0, '#9c2356'], [0.35, '#ff6fa3'], [1, '#8a1c49']); ctx.fill(); ink(ctx); ctx.restore();
    ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const q = (t * 2.4 + rnd(i)) % 1, x = -60 + rnd(i + 3) * 120, y0 = ny - 10 - q * 150; ctx.globalAlpha = Math.sin(q * Math.PI); ctx.strokeStyle = i % 2 ? '#ff8a3c' : '#ffe08a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + 16, y0 - 22, x, y0 - 44); ctx.stroke(); }
    ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) { const yy = Y - 40 - i * 110 + Math.sin(t * 6 + i) * 10; ctx.save(); ctx.translate(-300, yy); ctx.beginPath(); ctx.moveTo(-24, 50); ctx.lineTo(24, 50); ctx.lineTo(24, -10); ctx.lineTo(52, -10); ctx.lineTo(0, -60); ctx.lineTo(-52, -10); ctx.lineTo(-24, -10); ctx.closePath(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5 - i); ctx.fillStyle = '#5ac8ff'; ctx.fill(); ink(ctx, 6); ctx.restore(); } ctx.globalAlpha = 1; },
  // Part 2: no charger until the phone is fully dry (prop.stopAt: seconds into the shot when the red sign stops it)
  realcharger(ctx, t, { prop }) { top(ctx, '#7f8b97', 140); const st = prop.stopAt ?? 1.4, k = Math.min(1, t / Math.max(0.5, st)), e = k * k * (3 - 2 * k), stop = Math.max(0, Math.min(1, (t - st) / 0.25)), back = stop * 90;
    ctx.fillStyle = 'rgba(20,8,10,0.35)'; ctx.beginPath(); ctx.ellipse(-110, 170, 430, 50, 0, 0, 7); ctx.fill();
    phone(ctx, -170, -40, 1.85, -Math.PI / 2, t, 1, { screen: offScreen(1) }); drips(ctx, -170, 420, 120, t, 5, 300);
    const px = 820 - e * 670 + back, py = -40; // plug end, moving left toward the port at x about 120
    ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px + 150, py); ctx.bezierCurveTo(px + 400, py + 20, px + 420, py + 400, px + 700, py + 520); ctx.stroke(); ctx.strokeStyle = 'rgba(48,26,32,0.5)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(px, py - 38, 150, 76, 14); ctx.fillStyle = lin(ctx, 0, py - 38, 0, py + 38, [0, '#ffffff'], [1, '#c9ced8']); ctx.fill(); ink(ctx, 6); ctx.beginPath(); ctx.roundRect(px - 40, py - 14, 44, 28, 6); ctx.fillStyle = '#b7bfcc'; ctx.fill(); ink(ctx, 4);
    helper(ctx, { x: px + 120, y: py - 20 }, '#a9b83a', '#c98d68', false);
    if (k > 0.75 && !stop) spark(ctx, 130, -40, 110, t);
    if (stop > 0) { const s = 0.6 + 0.4 * stop + Math.sin(t * 9) * 0.03; ctx.save(); ctx.translate(170, -70); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 190, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); ctx.lineWidth = 48; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.lineWidth = 34; ctx.strokeStyle = '#e8262b'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-134, -134); ctx.lineTo(134, 134); ctx.lineWidth = 48; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.lineWidth = 34; ctx.strokeStyle = '#e8262b'; ctx.stroke(); ctx.restore(); } },
  // Part 2: still dead? a small mobile service centre: sign board, glass counter, tools, the phone handed over
  realservice(ctx, t, { v2 } = {}) { ctx.fillStyle = lin(ctx, 0, -960, 0, 960, [0, '#e9dcc6'], [1, '#b99f7c']); ctx.fillRect(-900, -1100, 1800, 2300);
    ctx.fillStyle = '#5b4636'; ctx.fillRect(-900, -570, 1800, 30); for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#8a8f99' : '#9fa4ad'; ctx.fillRect(-1000, -960 + i * 24, 2000, 24); } // rolled-up shutter
    ctx.save(); ctx.translate(0, -420 + Math.sin(t * 1.6) * 3); ctx.beginPath(); ctx.roundRect(-470, -120, 940, 240, 22); ctx.fillStyle = lin(ctx, 0, -120, 0, 120, [0, '#1f4fa8'], [1, '#123476']); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffd23f'; ctx.font = '900 86px "Baloo 2", sans-serif'; ctx.fillText('MOBILE', 0, -42); ctx.fillStyle = '#ffffff'; ctx.font = '900 70px "Baloo 2", sans-serif'; ctx.fillText('SERVICE CENTRE', 0, 50); ctx.restore();
    const on = Math.sin(t * 5) > -0.3; ctx.save(); ctx.translate(380, -180); ctx.beginPath(); ctx.roundRect(-110, -44, 220, 88, 40); ctx.fillStyle = on ? '#e8262b' : '#5a1a1c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#2a1a1e'; ctx.stroke(); ctx.fillStyle = on ? '#fff' : '#bba'; ctx.font = '900 54px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OPEN', 0, 4); ctx.restore();
    ctx.save(); ctx.translate(-420, -170); ctx.rotate(-0.12); ctx.beginPath(); ctx.roundRect(-150, -80, 300, 160, 14); ctx.fillStyle = '#fff7e0'; ctx.fill(); ink(ctx, 5); ctx.fillStyle = '#2a1a1e'; ctx.font = '900 40px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WATER', 0, -18); ctx.fillText('DAMAGE ✓', 0, 34); ctx.restore();
    ctx.beginPath(); ctx.roundRect(-760, 0, 1520, 620, 20); ctx.fillStyle = 'rgba(190,230,245,0.35)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#6b5442'; ctx.stroke(); // glass counter
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-560 + i * 270, 230 + (i % 2) * 30); ctx.rotate(-0.15 + i * 0.07); phone(ctx, 0, 0, 0.55, 0, t + i, 0, { screen: i % 2 ? offScreen(1) : undefined }); ctx.restore(); }
    ctx.fillStyle = '#6b5442'; ctx.fillRect(-800, -30, 1600, 44); ctx.save(); ctx.translate(-300, -68); ctx.rotate(-0.2); ctx.fillStyle = '#e8262b'; ctx.beginPath(); ctx.roundRect(-80, -14, 110, 28, 10); ctx.fill(); ink(ctx, 4); ctx.fillStyle = '#c3cad6'; ctx.fillRect(30, -5, 140, 10); ctx.restore(); // screwdriver
    const k = Math.min(1, t / 0.9), e = k * k * (3 - 2 * k); ctx.save(); ctx.translate(120, (1 - e) * 300); holdPhone(ctx, t, '#8d99ae', '#d9a07a', 1.1, -0.06, { screen: offScreen(1), wet: 0, v2 }, 40); ctx.restore(); },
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

  // ---- burn, the right way (Gyan #8 Part 2) ----
  realwatch(ctx, t) { top(ctx, '#aeb8c4'); const k = Math.min(1, Math.max(0, t - 0.35) / 0.8), e = k * k * (3 - 2 * k), rk = Math.min(1, Math.max(0, t - 1.2) / 0.5); // watch off first, then the ring
    arm(ctx, 0.75, t); const p = on(0.88 + e * 0.5), y = p.y - e * 190, w = 96;
    ctx.globalAlpha = 1 - Math.max(0, rk - 0.6) / 0.4; ring(ctx, 262 + rk * 190, 90 - rk * 62, 1); ctx.globalAlpha = 1;
    helper(ctx, { x: p.x + 80, y: y - 120 }, '#e0a526', '#d49a72', true);
    ctx.save(); ctx.translate(p.x, y); ctx.rotate(ANG - e * 0.5); ctx.beginPath(); ctx.roundRect(-34, -w - 8, 68, w * 2 + 16, 30); ctx.fillStyle = lin(ctx, 0, -w, 0, w, [0, '#6a4630'], [0.4, '#a06c46'], [1, '#4a2e20']); ctx.fill(); ink(ctx, 6); // strap
    ctx.beginPath(); ctx.arc(0, -14, 66, 0, 7); ctx.fillStyle = lin(ctx, -60, -70, 60, 60, [0, '#fff3c0'], [0.5, '#e2b23c'], [1, '#8f661a']); ctx.fill(); ink(ctx, 6); ctx.beginPath(); ctx.arc(0, -14, 48, 0, 7); ctx.fillStyle = '#fdfdf8'; ctx.fill(); ink(ctx, 3);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#222'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -46); ctx.moveTo(0, -14); ctx.lineTo(22, -4); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 2; i++) limb(ctx, { x: p.x + 92, y: y - 96 + i * 46 }, { x: p.x + 34, y: y - 70 + i * 46 }, 44, 38, '#d49a72'); },
  realcloth(ctx, t) { top(ctx, '#6d6480'); arm(ctx, 1, t); const m = on(0.6), tug = Math.max(0, Math.sin(t * 8)) * 20;
    ctx.save(); ctx.translate(m.x, m.y - 10); ctx.rotate(ANG); ctx.beginPath(); ctx.moveTo(-150, -78); ctx.quadraticCurveTo(-40, -104, 60, -92); ctx.lineTo(180 + tug, -190 - tug); ctx.lineTo(205 + tug, -120 - tug); ctx.lineTo(120, -20); ctx.lineTo(140, 62); ctx.lineTo(60, 44); ctx.lineTo(10, 80); ctx.lineTo(-60, 52); ctx.lineTo(-140, 70); ctx.closePath();
    ctx.fillStyle = lin(ctx, -150, -100, 150, 80, [0, '#48b074'], [0.6, '#2e8b57'], [1, '#1c5c39']); ctx.fill(); ink(ctx, 6); ctx.strokeStyle = 'rgba(10,50,30,0.45)'; ctx.lineWidth = 5; for (const [a, b, c, d] of [[-90, -60, -60, 30], [-10, -70, 20, 30], [70, -80, 150 + tug, -140 - tug]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 14, (b + d) / 2, c, d); ctx.stroke(); } ctx.restore();
    helper(ctx, { x: m.x + 170 + tug, y: m.y - 232 - tug }, '#7a5a9e', '#c98d68');
    const k = Math.min(1, t / 0.25), z = 1 + (1 - k) * 0.8; ctx.save(); ctx.translate(-330, -210); ctx.scale(z, z); ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(0, 0, 112, 0, 7); ctx.fillStyle = '#e63946'; ctx.fill(); ink(ctx, 10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 32; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-46, -46); ctx.lineTo(46, 46); ctx.moveTo(46, -46); ctx.lineTo(-46, 46); ctx.stroke(); ctx.restore(); },
  realwrap(ctx, t) { top(ctx, '#aeb8c4'); arm(ctx, 0.6, t); const k = Math.min(1, t / 1.5), e = k * k * (3 - 2 * k), a = 0.3, b = a + 0.08 + 0.56 * e, L = Math.hypot(B.x - A.x, B.y - A.y), p = on(b), x0 = (a - b) * L;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ANG); ctx.beginPath(); ctx.moveTo(x0, -142); ctx.lineTo(0, -122); ctx.lineTo(0, 122); ctx.lineTo(x0, 148); ctx.closePath(); ctx.fillStyle = lin(ctx, 0, -140, 0, 140, [0, 'rgba(255,255,255,0.72)'], [0.3, 'rgba(214,238,250,0.3)'], [0.65, 'rgba(255,255,255,0.42)'], [1, 'rgba(170,205,228,0.6)']); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.clip(); for (let i = 0; i < 9; i++) { const X = x0 + 40 + i * 58; ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.abs(Math.sin(t * 2 + i))})`; ctx.lineWidth = 5 + rnd(i) * 9; ctx.beginPath(); ctx.moveTo(X, -140); ctx.quadraticCurveTo(X + 34, 0, X - 10 + rnd(i + 4) * 30, 140); ctx.stroke(); } ctx.restore();
    ctx.beginPath(); ctx.roundRect(-36, -190, 76, 380, 34); ctx.fillStyle = lin(ctx, -36, 0, 40, 0, [0, '#b9d3e2'], [0.35, '#ffffff'], [1, '#86a9bf']); ctx.fill(); ink(ctx, 6); ctx.beginPath(); ctx.ellipse(2, -186, 36, 16, 0, 0, 7); ctx.fillStyle = '#c99a5b'; ctx.fill(); ink(ctx, 5); ctx.restore();
    const h = { x: p.x + 74, y: p.y - 150 }; helper(ctx, h, '#e0a526', '#d49a72', true); for (let i = 0; i < 3; i++) limb(ctx, { x: h.x + 14, y: h.y + 6 + i * 44 }, { x: h.x - 62, y: h.y + 30 + i * 44 }, 46, 40, '#d49a72'); },

  // ---- choking (Gyan #7): real people, very close ----
  realdrink(ctx, t, o) { const k = Math.min(1, t / 0.5); kid(ctx, o, 1.65, { expr: 'shocked', tilt: -1.6 * k }, 1, -60, -60);
    const gx = 98 - k * 28, gy = 196 + (1 - k) * 60;
    helper(ctx, { x: gx + 95, y: gy - 60 }, '#3a6ea5', '#d49a72');
    ctx.save(); ctx.translate(gx + 55, gy - 45); ctx.rotate(-0.35 - k * 0.75); const w = new Path2D(); w.moveTo(-78, -120); w.lineTo(78, -120); w.lineTo(60, 130); w.lineTo(-60, 130); w.closePath();
    ctx.fillStyle = 'rgba(215,240,252,0.5)'; ctx.fill(w); ctx.save(); ctx.clip(w); ctx.rotate(0.35 + k * 0.75); ctx.fillStyle = 'rgba(96,176,230,0.75)'; ctx.fillRect(-260, -42 + Math.sin(t * 9) * 5, 520, 400); ctx.restore(); ctx.strokeStyle = 'rgba(60,90,120,0.9)'; ctx.lineWidth = 6; ctx.stroke(w); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-52, -90, 12, 170); 
    for (let i = 0; i < 4; i++) limb(ctx, { x: 88, y: -50 + i * 40 }, { x: 34, y: -46 + i * 40 }, 42, 36, '#d49a72'); ctx.restore();
    for (let i = 0; i < 12 && k === 1; i++) { const ph = (t * 1.5 + rnd(i)) % 1, X = 45 + (rnd(i + 5) - 0.4) * 120, Y = 140 + ph * 260; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#8fd0f4'; ctx.beginPath(); ctx.ellipse(X, Y, 8 + rnd(i + 8) * 7, 15 + rnd(i) * 10, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
  realfinger(ctx, t, o) { const m = kid(ctx, o, 1.85, { expr: 'scream', tilt: 0 }, 1, -60, -50), k = Math.min(1, t / 0.45), j = Math.sin(t * 11) * 14 * k, d = 178 + (1 - k) * 240 + j; helper(ctx, { x: m.x + 12 + 0.766 * d, y: m.y + 105 - 0.643 * d }, '#853c59', '#e0a982', true, 'point'); },
  realback(ctx, t0, o) { const t = Math.max(0, t0 - 0.9), bend = Math.min(1, t0 / 0.7), per = 0.44, n = Math.min(5, Math.floor(t / per) + 1), ph = t0 < 0.9 ? 0.99 : t < per * 5 ? (t % per) / per : 0.99, sw = ph < 0.4 ? 1 - (ph / 0.4) ** 2 : Math.min(1, (ph - 0.5) / 0.4), lift = Math.max(0, sw), hit = ph >= 0.36 && ph < 0.62 ? 1 : 0;
    const U = 1.2, X = -290, Y = 760, tx = 68 - lift * 130, ty = 66 - lift * 330; person(ctx, o, 'c_didi', X, Y, U, { expr: 'angry', arm: 'reach', reach: { x: (tx - X) / U, y: (ty - Y) / U }, lookX: 0.8, lookY: 1, view: 'three' });
    const u = 1.1, hx = -80, hy = 340 + hit * 8, oy = hy + 440 * u, r = 0.8 * bend * bend * (3 - 2 * bend) + hit * 0.05, po = { expr: 'scream', arm: 'throat', view: 'side' }, c = flushed(o);
    ctx.save(); ctx.beginPath(); ctx.rect(-900, hy + 6, 1800, 1600); ctx.clip(); person(ctx, o, 'c_chhotu', hx, oy, u, po, c); ctx.restore();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(r); ctx.beginPath(); ctx.rect(-900, -1500, 1800, 1532); ctx.clip(); person(ctx, o, 'c_chhotu', 0, 440 * u, u, po, c); ctx.restore();
    // the striking forearm again, over his back
    ctx.save(); ctx.beginPath(); ctx.arc(tx - 6, ty - 14, 76, 0, 7); ctx.clip(); person(ctx, o, 'c_didi', X, Y, U, { expr: 'angry', arm: 'reach', reach: { x: (tx - X) / U, y: (ty - Y) / U }, view: 'three' }); ctx.restore();
    if (hit) burst(ctx, 72, 78); if (t0 >= 0.9) count(ctx, n, 330, -300); },
  realthrust(ctx, t, o) { const per = 0.75, n = Math.min(5, Math.floor(t / per) + 1), ph = t < per * 5 ? (t % per) / per : 0.99, k = Math.sin(Math.min(1, ph / 0.5) * Math.PI), S = '#d49a72';
    const y = 850 - k * 26, f = { x: -20, y: y - 548 * 1.15 - k * 22 }, dy = 745 - k * 16, to = (x, q) => ({ x: (x - 150) / 1.2, y: (q - dy) / 1.2 });
    person(ctx, o, 'c_didi', 150, dy, 1.2, { expr: 'angry', arm: 'reach', view: 'front', lookY: 0.8, reach: to(f.x + 112, f.y + 24), reachL: to(f.x - 70, f.y + 20) }); // her arms go round him ...
    person(ctx, o, 'c_chhotu', -20, y, 1.15, { expr: 'scream', arm: 'down', view: 'front' }, flushed(o));
    for (const s of [-1, 1]) { const e = { x: f.x + s * 118, y: f.y + 24 }, h = { x: f.x + s * 44, y: f.y + s * 5 }; // ... and the forearms close over his belly
      ctx.save(); ctx.translate(h.x, h.y); ctx.scale(2.5, 2.5); hand(ctx, { x: 0, y: 0 }, s < 0 ? 0 : Math.PI, S, s < 0 ? 1 : -1, 'fist'); ctx.restore(); limb(ctx, e, h, 56, 46, across(ctx, e, h, 56, S)); }
    ctx.save(); ctx.translate(f.x + 250, f.y - 70 - k * 34); ctx.rotate(-0.5); ctx.beginPath(); for (const [x, q] of [[-24, 90], [24, 90], [24, -10], [62, -10], [0, -92], [-62, -10], [-24, -10]]) ctx.lineTo(x, q); ctx.closePath(); ctx.fillStyle = '#7ee08a'; ctx.fill(); ink(ctx, 9); ctx.restore();
    if (k > 0.8 && ph < 0.5) burst(ctx, f.x, f.y - 40, 0.8); count(ctx, n, -345, -300); },
  realpop(ctx, t, o) { const free = t > 0.35; kid(ctx, o, 1.75, { expr: free ? 'happy' : 'scream', tilt: free ? -0.3 : 0.6 }, free ? Math.max(0, 1 - (t - 0.35) / 0.8) : 1, -90, 30, free ? 'down' : 'throat');
    const k = Math.min(1, t / 0.75), X = -40 + k * 640, Y = 140 - Math.sin(k * 2.2) * 330; if (k < 1) { ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 11); ctx.beginPath(); ctx.moveTo(-58, -20); ctx.quadraticCurveTo(-20, -62, 44, -36); ctx.quadraticCurveTo(72, 10, 28, 44); ctx.quadraticCurveTo(-30, 52, -58, -20); ctx.fillStyle = rad(ctx, -10, -10, 70, '#f7dca4', '#c98f4a'); ctx.fill(); ink(ctx, 6); ctx.fillStyle = 'rgba(120,70,30,0.6)'; for (const [a, b] of [[-20, -10], [16, -18], [8, 18]]) { ctx.beginPath(); ctx.arc(a, b, 8, 0, 7); ctx.fill(); } ctx.restore(); }
    if (t < 0.5) for (let i = 0; i < 9; i++) { const q = Math.min(1, t / 0.5), a = -0.9 + i * 0.16; ctx.globalAlpha = 1 - q; ctx.fillStyle = '#dff3ff'; ctx.beginPath(); ctx.arc(-40 + Math.cos(a) * q * 420, 130 + Math.sin(a) * q * 420, 9, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; },
};

// ---- helpers for the people close-ups: u = px per body unit (a person is 1000 units tall) ----
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const flushed = (o, k = 1) => { const c = o.cast('c_chhotu'); return { ...c, skin: mix(c.skin, '#de3428', 0.5 * k) }; };
function person(ctx, o, id, x, y, u, po, ch) { const c = ch || o.cast(id); drawRealCharacter(ctx, c, pose({ t: o.t, view: 'three', ...po }), { x, y, height: (u * 1000) / ((c.height || 1) * (c.age === 'child' ? 0.74 : 1)), shadow: false }); }
function kid(ctx, o, u, po, red, x, y, arm = 'throat') { person(ctx, o, 'c_chhotu', x, y + 922 * u, u, { arm, ...po }, flushed(o, red)); return { x: x + 22 * u, y: y + 101 * u }; } // face centre at (x, y); returns the mouth
function ring(ctx, x, y, k) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(ANG); ctx.beginPath(); ctx.ellipse(0, 0, 11, 36, 0, 0, 7); ctx.strokeStyle = 'rgba(70,40,10,0.9)'; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 11; ctx.stroke(); ctx.beginPath(); ctx.arc(-4, -10, 13, 0, 7); ctx.fillStyle = '#e63965'; ctx.fill(); ink(ctx, 4); ctx.restore(); }
function burst(ctx, x, y, k = 1) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#fff4b8'; ctx.lineWidth = 11; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i * 0.698; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 72 * k, Math.sin(a) * 72 * k); ctx.lineTo(Math.cos(a) * 122 * k, Math.sin(a) * 122 * k); ctx.stroke(); } ctx.restore(); }
function count(ctx, n, x, y) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fillStyle = '#2bb673'; ctx.fill(); ink(ctx, 9); ctx.font = '900 130px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(n, 0, 10); ctx.fillStyle = '#fff'; ctx.fillText(n, 0, 10); ctx.restore(); }
