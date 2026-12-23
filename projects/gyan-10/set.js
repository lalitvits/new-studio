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
export { phone, bucket } from '../../js/draw/bathroom.js';
