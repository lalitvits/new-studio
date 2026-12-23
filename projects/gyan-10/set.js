// Gyan #10: bathroom, water bucket and the wet phone, in the "real" look. Screen-space drawing (1080 x 1920).
import { lin, rad, rnd } from '../../js/draw/real.js';
const INK = 'rgba(48,26,32,0.9)';
const line = (c, w = 6, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function bathroom(c, t) {
  c.fillStyle = lin(c, 0, 0, 0, 1300, [0, '#8fc3c9'], [0.6, '#c4e2df'], [1, '#9fcac9']); c.fillRect(0, 0, 1080, 1920);
  for (let y = -20, r = 0; y < 1300; y += 118, r++) for (let x = -60, i = 0; x < 1140; x += 118, i++) { // glazed tiles, each a little different
    const q = rnd(r * 17 + i), band = r === 5; c.fillStyle = band ? (i % 2 ? '#2d7f8c' : '#f3b13f') : `rgba(255,255,255,${0.05 + q * 0.18})`; rr(c, x + 3, y + 3, 112, 112, 7); c.fill();
    c.strokeStyle = 'rgba(60,110,120,0.35)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 12, y + 11, 60, 5); }
  // small window with evening light
  rr(c, 60, 560, 210, 250, 12); c.fillStyle = '#f7f3ea'; c.fill(); line(c); rr(c, 80, 580, 170, 210, 6); c.fillStyle = lin(c, 0, 580, 0, 790, [0, '#ffd88a'], [1, '#ff9d6b']); c.fill(); line(c, 4); for (let i = 1; i < 5; i++) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(80, 580 + i * 42, 170, 9); }
  // mirror, shelf with bottles, towel
  rr(c, 800, 520, 230, 300, 115); c.fillStyle = '#c98f4e'; c.fill(); line(c); rr(c, 818, 538, 194, 264, 97); c.fillStyle = lin(c, 818, 538, 1012, 802, [0, '#e9f7fb'], [0.5, '#a9d3de'], [1, '#d9f0f4']); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(850, 760); c.lineTo(960, 560); c.lineTo(985, 580); c.lineTo(880, 785); c.fill();
  rr(c, 790, 930, 260, 22, 6); c.fillStyle = '#a8703c'; c.fill(); line(c, 5); for (const [x, w, h, k] of [[812, 44, 92, '#e76f51'], [868, 38, 70, '#f4d35e'], [918, 48, 108, '#6a8fd8'], [978, 40, 78, '#81b29a']]) { rr(c, x, 930 - h, w, h, 9); c.fillStyle = lin(c, x, 0, x + w, 0, [0, k], [0.3, '#ffffff'], [0.45, k], [1, k]); c.fill(); line(c, 4); rr(c, x + w * 0.25, 930 - h - 16, w * 0.5, 18, 4); c.fillStyle = '#fbfbf5'; c.fill(); line(c, 3); }
  // floor
  c.fillStyle = lin(c, 0, 1280, 0, 1920, [0, '#6f8f96'], [1, '#3c565e']); c.fillRect(0, 1280, 1080, 640); for (let i = -8; i < 9; i++) { c.beginPath(); c.moveTo(540 + i * 90, 1280); c.lineTo(540 + i * 330, 1920); line(c, 4, 'rgba(20,40,50,0.3)'); } for (const y of [1330, 1410, 1540, 1730]) { c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y); line(c, 4, 'rgba(20,40,50,0.3)'); }
  c.fillStyle = rad(c, 160, 680, 900, 'rgba(255,205,130,0.45)', 'rgba(255,205,130,0)'); c.fillRect(0, 0, 1080, 1920);
}
export function phone(c, x, y, s, a, t, wet = 1) { // a phone with a glowing, glitching screen
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); rr(c, -78, -160, 156, 320, 26); c.fillStyle = lin(c, -78, 0, 78, 0, [0, '#474c5c'], [0.5, '#1a1d28'], [1, '#555b6d']); c.fill(); line(c, 7);
  rr(c, -66, -148, 132, 296, 17); c.fillStyle = lin(c, 0, -148, 0, 148, [0, '#7a4df0'], [0.5, '#2fb7e8'], [1, '#37e0a2']); c.fill(); c.save(); c.clip();
  for (let i = 0; i < 9; i++) { const q = rnd(i + Math.floor(t * 12)); c.fillStyle = i % 3 ? `rgba(255,255,255,${0.15 + q * 0.4})` : 'rgba(10,10,30,0.55)'; c.fillRect(-70 + (q - 0.5) * 26, -148 + rnd(i * 3 + Math.floor(t * 9)) * 290, 150, 4 + q * 17); }
  c.fillStyle = '#fff'; c.font = '900 40px "Baloo 2"'; c.textAlign = 'center'; c.fillText('9:41', 0, -84); c.restore(); rr(c, -22, -140, 44, 13, 7); c.fillStyle = '#0a0a12'; c.fill();
  if (wet) for (let i = 0; i < 13; i++) { const X = -60 + rnd(i) * 120, Y = -140 + rnd(i + 20) * 270, r = 4 + rnd(i + 7) * 8; c.fillStyle = 'rgba(225,245,255,0.85)'; c.beginPath(); c.ellipse(X, Y, r, r * 1.35, 0, 0, 7); c.fill(); }
  c.restore();
}
export function bucket(c, x, y, rx, t, inside) { // y = the rim; `inside` draws what stands in the water, cut at the water line
  const ry = rx * 0.25, b = y + rx * 1.75; c.fillStyle = 'rgba(10,20,30,0.4)'; c.beginPath(); c.ellipse(x, b, rx, ry, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = '#7e1f28'; c.fill();
  const w = y + ry * 0.35; c.save(); c.beginPath(); c.ellipse(x, y, rx * 0.96, ry * 0.94, 0, 0, 7); c.clip(); c.fillStyle = lin(c, x - rx, 0, x + rx, 0, [0, '#3f95bd'], [0.45, '#b5e8f7'], [1, '#2f7ea8']); c.beginPath(); c.ellipse(x, w, rx, ry, 0, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) { const p = (t * 0.9 + i / 4) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.ellipse(x, w, rx * (0.2 + p * 0.8), ry * (0.2 + p * 0.8), 0, 0, 7); line(c, 7, '#f1fcff'); } c.globalAlpha = 1; c.restore();
  if (inside) { c.save(); c.beginPath(); c.rect(x - 2000, y - 2500, 4000, 2500 + (w - y)); c.clip(); inside(); c.restore(); }
  // crown splash: rounded fingers of water, each ending in a drop
  const N = 13, F = []; for (let i = 0; i < N; i++) { const k = i / (N - 1) * 2 - 1, h = rx * (0.36 + rnd(i + 3) * 0.3) * (1 - Math.abs(k) * 0.35), X = x + k * rx * 0.46, Y = w + Math.sqrt(1 - k * k) * ry * 0.35, bend = k * rx * 0.34, q = 19 + rnd(i) * 9;
    F.push([X, Y, h, bend, q, i]); }
  const blob = (g, col) => { c.fillStyle = col; for (const [X, Y, h, bend, q] of F) for (let n = 0; n <= 26; n++) { const u = n / 26, r = q * (1 - u * 0.72) + (u > 0.9 ? q * 0.22 : 0) + g; c.beginPath(); c.arc(X + bend * u * u, Y - h * (1.5 * u - 0.5 * u * u), Math.max(1.5, r), 0, 7); c.fill(); }
    c.beginPath(); c.ellipse(x, w + 4, rx * 0.53 + g, ry * 0.5 + g, 0, 0, Math.PI); c.fill(); };
  c.save(); c.beginPath(); c.rect(0, 0, 4000, y + ry * 0.92); c.clip(); blob(4, 'rgba(45,120,160,0.75)'); blob(0, '#a9dff2'); blob(-9, '#e6f8fe'); c.restore();
  for (const [X, Y, h, bend, q, i] of F) for (let n = 0; n < 2; n++) { const dx = X + bend * (1.35 + n * 0.5), dy = Y - h - 40 - rnd(i + n * 9) * 90, r = 7 + rnd(i * 2 + n) * 11; c.beginPath(); c.ellipse(dx, dy, r, r * 1.25, 0, 0, 7); c.fillStyle = rad(c, dx - r * 0.3, dy - r * 0.4, r * 1.5, '#ffffff', '#8fd0ea'); c.fill(); line(c, 3, 'rgba(45,120,160,0.75)'); }
  // red plastic body
  c.beginPath(); c.moveTo(x - rx, y); c.bezierCurveTo(x - rx * 0.98, y + rx * 0.5, x - rx * 0.8, b - 40, x - rx * 0.74, b); c.quadraticCurveTo(x, b + ry * 1.2, x + rx * 0.74, b); c.bezierCurveTo(x + rx * 0.8, b - 40, x + rx * 0.98, y + rx * 0.5, x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.closePath();
  c.fillStyle = lin(c, x - rx, 0, x + rx, 0, [0, '#a1242d'], [0.22, '#f0545a'], [0.36, '#ff8d8a'], [0.55, '#d93a42'], [1, '#7a1820']); c.fill(); line(c, 7); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); line(c, 26, '#8a1c26'); c.beginPath(); c.ellipse(x, y - 4, rx, ry, 0, 0.05, Math.PI - 0.05); line(c, 13, '#ff8a86');
  c.beginPath(); c.ellipse(x, y + rx * 0.42, rx * 0.95, ry, 0, 0.1, Math.PI - 0.1); line(c, 8, 'rgba(110,14,24,0.55)');
}
