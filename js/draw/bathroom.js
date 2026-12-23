// Bathroom set, water bucket and wet phone in the "real" look (first used in Gyan #10).
import { lin, rad, rnd } from './real.js';
const INK = 'rgba(48,26,32,0.9)';
const line = (c, w = 6, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function phone(c, x, y, s, a, t, wet = 1, o = {}) { // a phone with a glowing, glitching screen
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); if (o.tray !== undefined) { const q = o.tray * 62; rr(c, 60 + q, -58, 26, 62, 6); c.fillStyle = lin(c, 60, 0, 90 + q, 0, [0, '#9aa3b4'], [1, '#eef2f7']); c.fill(); line(c, 4); if (o.tray > 0.1) { rr(c, 60, -50, q, 46, 3); c.fillStyle = '#c3cad6'; c.fill(); line(c, 3); if (q > 30) { rr(c, 64 + q * 0.12, -45, q * 0.72, 36, 4); c.fillStyle = '#2f86c4'; c.fill(); line(c, 2); rr(c, 68 + q * 0.2, -36, q * 0.34, 18, 3); c.fillStyle = '#f3c64a'; c.fill(); } } }
  rr(c, -78, -160, 156, 320, 26); c.fillStyle = lin(c, -78, 0, 78, 0, [0, '#474c5c'], [0.5, '#1a1d28'], [1, '#555b6d']); c.fill(); line(c, 7);
  rr(c, -66, -148, 132, 296, 17); c.fillStyle = lin(c, 0, -148, 0, 148, [0, '#7a4df0'], [0.5, '#2fb7e8'], [1, '#37e0a2']); c.fill(); c.save(); c.clip();
  if (o.screen) o.screen(c); else {
  for (let i = 0; i < 9; i++) { const q = rnd(i + Math.floor(t * 12)); c.fillStyle = i % 3 ? `rgba(255,255,255,${0.15 + q * 0.4})` : 'rgba(10,10,30,0.55)'; c.fillRect(-70 + (q - 0.5) * 26, -148 + rnd(i * 3 + Math.floor(t * 9)) * 290, 150, 4 + q * 17); }
  c.fillStyle = '#fff'; c.font = '900 40px "Baloo 2"'; c.textAlign = 'center'; c.fillText('9:41', 0, -84);
    if (o.blink && Math.sin(t * 17) + Math.sin(t * 7.3) > 0.55) { c.fillStyle = 'rgba(4,4,14,0.86)'; c.fillRect(-80, -160, 160, 320); } }
  c.restore(); rr(c, -22, -140, 44, 13, 7); c.fillStyle = '#0a0a12'; c.fill();
  rr(c, -17, 146, 34, 9, 4); c.fillStyle = '#05050a'; c.fill(); if (wet) for (let i = 0; i < 13; i++) { const X = -60 + rnd(i) * 120, Y = -140 + rnd(i + 20) * 270, r = 4 + rnd(i + 7) * 8; c.fillStyle = 'rgba(225,245,255,0.85)'; c.beginPath(); c.ellipse(X, Y, r, r * 1.35, 0, 0, 7); c.fill(); }
  c.restore();
}
export function bucket(c, x, y, rx, t, inside, k = 1) { // y = the rim; `inside` draws what stands in the water, cut at the water line
  const ry = rx * 0.25, b = y + rx * 1.75; c.fillStyle = 'rgba(10,20,30,0.4)'; c.beginPath(); c.ellipse(x, b, rx, ry, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = '#7e1f28'; c.fill();
  const w = y + ry * 0.35; c.save(); c.beginPath(); c.ellipse(x, y, rx * 0.96, ry * 0.94, 0, 0, 7); c.clip(); c.fillStyle = lin(c, x - rx, 0, x + rx, 0, [0, '#3f95bd'], [0.45, '#b5e8f7'], [1, '#2f7ea8']); c.beginPath(); c.ellipse(x, w, rx, ry, 0, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) { const p = (t * 0.9 + i / 4) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.ellipse(x, w, rx * (0.2 + p * 0.8), ry * (0.2 + p * 0.8), 0, 0, 7); line(c, 7, '#f1fcff'); } c.globalAlpha = 1; c.restore();
  if (inside) { c.save(); c.beginPath(); c.rect(x - 2000, y - 2500, 4000, 2500 + (w - y)); c.clip(); inside(); c.restore(); }
  if (k > 0.05) { // crown splash: rounded fingers of water, each ending in a drop
  const N = 13, F = []; for (let i = 0; i < N; i++) { const e = i / (N - 1) * 2 - 1, h = k * rx * (0.36 + rnd(i + 3) * 0.3) * (1 - Math.abs(e) * 0.35), X = x + e * rx * 0.46, Y = w + Math.sqrt(1 - e * e) * ry * 0.35, bend = e * rx * 0.34, q = (19 + rnd(i) * 9) * rx / 400;
    F.push([X, Y, h, bend, q, i]); }
  const blob = (g, col) => { c.fillStyle = col; for (const [X, Y, h, bend, q] of F) for (let n = 0; n <= 60; n++) { const u = n / 60, r = q * (1 - u * 0.72) + (u > 0.9 ? q * 0.22 : 0) + g; if (r < 2.5) continue; c.beginPath(); c.arc(X + bend * u * u, Y - h * (1.5 * u - 0.5 * u * u), r, 0, 7); c.fill(); }
    c.beginPath(); c.ellipse(x, w + 4, rx * 0.53 + g, ry * 0.5 + g, 0, 0, Math.PI); c.fill(); };
  c.save(); c.beginPath(); c.rect(-4000, -4000, 8000, 4000 + y + ry * 0.92); c.clip(); blob(4 * rx / 400, 'rgba(45,120,160,0.75)'); blob(0, '#a9dff2'); blob(-9 * rx / 400, '#e6f8fe'); c.restore();
  for (const [X, Y, h, bend, q, i] of F) for (let n = 0; n < 2; n++) { const dx = X + bend * (1.35 + n * 0.5), dy = Y - h - (40 + rnd(i + n * 9) * 90) * k, r = (7 + rnd(i * 2 + n) * 11) * rx / 340; c.beginPath(); c.ellipse(dx, dy, r, r * 1.25, 0, 0, 7); c.fillStyle = rad(c, dx - r * 0.3, dy - r * 0.4, r * 1.5, '#ffffff', '#8fd0ea'); c.fill(); line(c, 3, 'rgba(45,120,160,0.75)'); }
  }
  // red plastic body
  c.beginPath(); c.moveTo(x - rx, y); c.bezierCurveTo(x - rx * 0.98, y + rx * 0.5, x - rx * 0.8, b - 40, x - rx * 0.74, b); c.quadraticCurveTo(x, b + ry * 1.2, x + rx * 0.74, b); c.bezierCurveTo(x + rx * 0.8, b - 40, x + rx * 0.98, y + rx * 0.5, x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.closePath();
  c.fillStyle = lin(c, x - rx, 0, x + rx, 0, [0, '#a1242d'], [0.22, '#f0545a'], [0.36, '#ff8d8a'], [0.55, '#d93a42'], [1, '#7a1820']); c.fill(); line(c, 7); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); line(c, 26, '#8a1c26'); c.beginPath(); c.ellipse(x, y - 4, rx, ry, 0, 0.05, Math.PI - 0.05); line(c, 13, '#ff8a86');
  c.beginPath(); c.ellipse(x, y + rx * 0.42, rx * 0.95, ry, 0, 0.1, Math.PI - 0.1); line(c, 8, 'rgba(110,14,24,0.55)');
}

// world layers for drawPlace: floor y = 0. o.bucket = [x, rimY, rx, startedAt]: the phone drops into a big bucket in front of the people
export function bathroomPlace(c, layer, t, o = {}) {
  if (layer === 'far') {
    c.fillStyle = lin(c, 0, -2600, 0, 200, [0, '#7fb8c0'], [0.55, '#c9e6e2'], [1, '#93c2c3']); c.fillRect(-2600, -3000, 5200, 3600);
    for (let y = -2600, r = 0; y < 100; y += 118, r++) for (let x = -1534, i = 0; x < 1534; x += 118, i++) { const q = rnd(r * 17 + i), band = r === 13; c.fillStyle = band ? (i % 2 ? '#2d7f8c' : '#f3b13f') : `rgba(255,255,255,${0.05 + q * 0.18})`; rr(c, x + 3, y + 3, 112, 112, 7); c.fill(); c.strokeStyle = 'rgba(60,110,120,0.35)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 12, y + 11, 60, 5); }
    rr(c, -470, -1330, 230, 300, 12); c.fillStyle = '#f7f3ea'; c.fill(); line(c); rr(c, -450, -1310, 190, 260, 6); c.fillStyle = lin(c, 0, -1310, 0, -1050, [0, '#ffd88a'], [1, '#ff9d6b']); c.fill(); line(c, 4); for (let i = 1; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(-450, -1310 + i * 42, 190, 9); }
    rr(c, 210, -1370, 230, 310, 115); c.fillStyle = '#c98f4e'; c.fill(); line(c); rr(c, 228, -1352, 194, 274, 97); c.fillStyle = lin(c, 228, -1352, 422, -1078, [0, '#e9f7fb'], [0.5, '#a9d3de'], [1, '#d9f0f4']); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(260, -1110); c.lineTo(370, -1330); c.lineTo(396, -1310); c.lineTo(290, -1090); c.fill(); c.restore();
    rr(c, 190, -940, 280, 22, 6); c.fillStyle = '#a8703c'; c.fill(); line(c, 5); for (const [x, w, h, k] of [[212, 44, 92, '#e76f51'], [268, 38, 70, '#f4d35e'], [318, 48, 108, '#6a8fd8'], [384, 40, 78, '#81b29a']]) { rr(c, x, -940 - h, w, h, 9); c.fillStyle = lin(c, x, 0, x + w, 0, [0, k], [0.3, '#ffffff'], [0.45, k], [1, k]); c.fill(); line(c, 4); rr(c, x + w * 0.25, -956 - h, w * 0.5, 18, 4); c.fillStyle = '#fbfbf5'; c.fill(); line(c, 3); }
    // towel on a rail, swaying; shower pipe and head with a slow drip
    rr(c, -500, -900, 270, 14, 7); c.fillStyle = '#dfe6ea'; c.fill(); line(c, 4); const q = Math.sin(t * 1.2) * 7; c.beginPath(); c.moveTo(-460, -896); c.lineTo(-290, -896); c.quadraticCurveTo(-284 + q, -740, -292 + q, -610); c.lineTo(-464 + q, -610); c.quadraticCurveTo(-456 + q, -740, -460, -896); c.closePath(); c.fillStyle = lin(c, -464, 0, -284, 0, [0, '#e8705f'], [0.4, '#ff9a86'], [0.7, '#d9584a'], [1, '#b8433a']); c.fill(); line(c, 5); c.fillStyle = '#fff2dc'; c.fillRect(-458 + q * 0.7, -680, 168, 16);
    c.fillStyle = lin(c, -40, 0, -16, 0, [0, '#8c98a4'], [0.4, '#ffffff'], [1, '#6f7a86']); c.fillRect(-40, -2300, 24, 700); line(c, 0.1); c.beginPath(); c.moveTo(-110, -1560); c.quadraticCurveTo(-28, -1680, 54, -1560); c.closePath(); c.fillStyle = '#cfd8dc'; c.fill(); line(c, 5); { const p = (t * 0.6) % 1; c.fillStyle = '#4a555f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-90 + i * 25, -1558, 6, 4, 0, 0, 7); c.fill(); } c.globalAlpha = 1 - p; c.fillStyle = '#e4f6ff'; c.beginPath(); c.ellipse(-28, -1545 + p * p * 700, 6, 10, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = rad(c, -355, -1180, 1100, 'rgba(255,205,130,0.5)', 'rgba(255,205,130,0)'); c.fillRect(-1600, -2600, 3200, 2700);
  } else if (layer === 'bg') {
    c.fillStyle = lin(c, 0, -50, 0, 900, [0, '#7d9da3'], [1, '#3c565e']); c.fillRect(-2600, -50, 5200, 2200); c.fillStyle = 'rgba(20,40,50,0.35)'; c.fillRect(-2600, -58, 5200, 10);
    for (let i = -16; i < 17; i++) { c.beginPath(); c.moveTo(i * 120, -48); c.lineTo(i * 420, 1400); line(c, 4, 'rgba(20,40,50,0.3)'); } for (const y of [0, 70, 180, 350, 620]) { c.beginPath(); c.moveTo(-2600, y); c.lineTo(2600, y); line(c, 4, 'rgba(20,40,50,0.3)'); }
    for (const [x, y, w] of [[-260, 90, 190], [180, 150, 260], [620, 60, 150]]) { c.fillStyle = 'rgba(200,236,245,0.28)'; c.beginPath(); c.ellipse(x, y, w, w * 0.16, 0, 0, 7); c.fill(); }
  } else if (layer === 'mid') {
    // wash basin on the right, small bucket with a mug on the left
    rr(c, 590, -300, 70, 300, 20); c.fillStyle = lin(c, 590, 0, 660, 0, [0, '#ffffff'], [1, '#b9c6cb']); c.fill(); line(c, 5); c.beginPath(); c.moveTo(440, -400); c.lineTo(810, -400); c.quadraticCurveTo(780, -270, 625, -265); c.quadraticCurveTo(470, -270, 440, -400); c.closePath(); c.fillStyle = lin(c, 440, -400, 810, -260, [0, '#ffffff'], [0.6, '#e6eef0'], [1, '#aebdc3']); c.fill(); line(c, 5);
    rr(c, 610, -480, 30, 84, 10); c.fillStyle = '#c5ced6'; c.fill(); line(c, 4); rr(c, 560, -494, 80, 26, 13); c.fillStyle = '#e4eaee'; c.fill(); line(c, 4);
    if (!o.bucket) bucket(c, -560, -190, 105, t, null, 0);
  } else if (layer === 'over' && o.bucket) {
    const [x, y, rx, lt] = o.bucket, g = Math.min(1, lt / 0.22), up = 1 - g * g, bob = Math.sin(t * 5) * 5 * g; // falls the last bit, then bobs, half sunk
    bucket(c, x, y, rx, t, () => phone(c, x - rx * 0.03, y - rx * (0.44 + up * 0.7) + bob + Math.max(0, lt - 0.5) * rx * 0.13, rx * 0.003, -0.2 + Math.sin(t * 3) * 0.04, t), lt < 0.12 ? 0.5 : 0.75 + 0.45 * Math.abs(Math.sin(lt * 3.4 + 0.5)));
  }
}
