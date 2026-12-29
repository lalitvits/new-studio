// Bathroom set, water bucket and wet phone in the "real" look (first used in Gyan #10).
import { lin, rad, rnd } from './real.js';
// Reference scene for CinematicFX: materials, a practical light, a wet floor that reflects, contact shadows (RULES.md 9.2).
import { PracticalLight, Reflection, contactShadow, emitSpot, fillMaterial, innerShadow, softRect, WaterDropletCluster, WaterDrip, WaterPuddle, WaterRipple, WaterSplash } from '../fx/index.js';
const INK = 'rgba(48,26,32,0.9)';
const line = (c, w = 6, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); };
const mat = (c, path, name, box, o, w = 5) => { fillMaterial(c, path, name, box, o); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(path); } }; // material + the ink line of the locked look
const slab = (c, x, y, w, h, r, name, o, lw) => mat(c, softRect(x, y, w, h, r), name, [x, y, w, h], o, lw);
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function phone(c, x, y, s, a, t, wet = 1, o = {}) { // a phone with a glowing, glitching screen
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); if (o.tray !== undefined) { const q = o.tray * 62; rr(c, 60 + q, -58, 26, 62, 6); c.fillStyle = lin(c, 60, 0, 90 + q, 0, [0, '#9aa3b4'], [1, '#eef2f7']); c.fill(); line(c, 4); if (o.tray > 0.1) { rr(c, 60, -50, q, 46, 3); c.fillStyle = '#c3cad6'; c.fill(); line(c, 3); if (q > 30) { rr(c, 64 + q * 0.12, -45, q * 0.72, 36, 4); c.fillStyle = '#2f86c4'; c.fill(); line(c, 2); rr(c, 68 + q * 0.2, -36, q * 0.34, 18, 3); c.fillStyle = '#f3c64a'; c.fill(); } } }
  const dark = o.blink && Math.sin(t * 17) + Math.sin(t * 7.3) > 0.55, lit = o.glow ?? (o.screen ? 0 : dark ? 0.12 : 1); // the screen is a light source: cool light on hand, face and wall
  if (lit > 0) PracticalLight(c, { x: 0, y: 0, r: 60, core: 'none', color: '#6cc4ff', radius: 330, halo: 0.34, intensity: lit, t });
  slab(c, -78, -160, 156, 320, 26, 'plastic', { color: '#2b303d', gloss: 0.25, size: 6 }, 7);
  rr(c, -66, -148, 132, 296, 17); c.fillStyle = lin(c, 0, -148, 0, 148, [0, '#7a4df0'], [0.5, '#2fb7e8'], [1, '#37e0a2']); c.fill(); c.save(); c.clip();
  if (o.screen) o.screen(c); else {
  for (let i = 0; i < 9; i++) { const q = rnd(i + Math.floor(t * 12)); c.fillStyle = i % 3 ? `rgba(255,255,255,${0.15 + q * 0.4})` : 'rgba(10,10,30,0.55)'; c.fillRect(-70 + (q - 0.5) * 26, -148 + rnd(i * 3 + Math.floor(t * 9)) * 290, 150, 4 + q * 17); }
  c.fillStyle = '#fff'; c.font = '900 40px "Baloo 2"'; c.textAlign = 'center'; c.fillText('9:41', 0, -84);
    if (dark) { c.fillStyle = 'rgba(4,4,14,0.86)'; c.fillRect(-80, -160, 160, 320); } }
  c.restore(); if (lit > 0) emitSpot(c, 0, 0, 74, 158, 0.42 * lit); rr(c, -22, -140, 44, 13, 7); c.fillStyle = '#0a0a12'; c.fill();
  rr(c, -17, 146, 34, 9, 4); c.fillStyle = '#05050a'; c.fill(); if (wet > 0) { const glass = new Path2D(); glass.roundRect(-76, -158, 152, 316, 25); WaterDropletCluster(c, { w: 150, h: 312, clip: glass, seed: 21, size: 9, density: 1.15, wetness: wet, slideSpeed: 26, t }); } // o.wet 0..1: 0.4 = nearly dry
  c.restore();
}
export function bucket(c, x, y, rx, t, inside, k = 1) { // y = the rim; `inside` draws what stands in the water, cut at the water line
  const ry = rx * 0.25, b = y + rx * 1.75; c.fillStyle = 'rgba(10,20,30,0.4)'; c.beginPath(); c.ellipse(x, b, rx, ry, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = '#7e1f28'; c.fill();
  const w = y + ry * 0.35; c.save(); c.beginPath(); c.ellipse(x, y, rx * 0.96, ry * 0.94, 0, 0, 7); c.clip(); c.fillStyle = lin(c, x - rx, 0, x + rx, 0, [0, '#2f7ea8'], [0.45, '#6fc0de'], [1, '#2b739b']); c.beginPath(); c.ellipse(x, w, rx, ry, 0, 0, 7); c.fill();
  WaterRipple(c, { x, y: w, r: rx, ratio: ry / rx, loop: true, every: k > 0.05 ? 0.6 : 1.5, dur: 1.5, width: rx * 0.022, t }); c.restore();
  if (inside) { c.save(); c.beginPath(); c.rect(x - 2000, y - 2500, 4000, 2500 + (w - y)); c.clip(); inside(); c.restore(); }
  if (k > 0.05) { c.save(); c.beginPath(); c.rect(-4000, -4000, 8000, 4000 + y + ry * 0.92); c.clip(); // crown around the thing that fell in, drops flying off it
    WaterSplash(c, { x, y: w, crown: { rx: rx * 0.55, ry: ry * 0.5, h: rx * 0.72, k }, seed: 4, loop: true, every: 0.75, dur: 0.75, count: 15, power: rx * 2.5, gravity: rx * 4.6, size: rx * 0.042, arc: 2, spread: rx * 0.7, t }); c.restore(); }
  // red plastic body
  c.beginPath(); c.moveTo(x - rx, y); c.bezierCurveTo(x - rx * 0.98, y + rx * 0.5, x - rx * 0.8, b - 40, x - rx * 0.74, b); c.quadraticCurveTo(x, b + ry * 1.2, x + rx * 0.74, b); c.bezierCurveTo(x + rx * 0.8, b - 40, x + rx * 0.98, y + rx * 0.5, x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.closePath();
  c.fillStyle = lin(c, x - rx, 0, x + rx, 0, [0, '#8f1d28'], [0.2, '#ee5057'], [0.31, '#ffaaa2'], [0.4, '#ea4c53'], [0.62, '#cf343d'], [0.9, '#6d141d'], [1, '#93303a']); c.fill(); line(c, 7); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); line(c, 26, '#8a1c26'); c.beginPath(); c.ellipse(x, y - 4, rx, ry, 0, 0.05, Math.PI - 0.05); line(c, 13, '#ff8a86');
  c.beginPath(); c.ellipse(x, y + rx * 0.42, rx * 0.95, ry, 0, 0.1, Math.PI - 0.1); line(c, 8, 'rgba(110,14,24,0.55)');
}

// world layers for drawPlace: floor y = 0. o.bucket = [x, rimY, rx, startedAt]: the phone drops into a big bucket in front of the people
export function bathroomPlace(c, layer, t, o = {}) {
  if (layer === 'far') {
    c.fillStyle = lin(c, 0, -2600, 0, 200, [0, '#7fb8c0'], [0.55, '#c9e6e2'], [1, '#93c2c3']); c.fillRect(-2600, -3000, 5200, 3600);
    for (let y = -2600, r = 0; y < 100; y += 118, r++) for (let x = -1534, i = 0; x < 1534; x += 118, i++) { const q = rnd(r * 17 + i), band = r === 13; c.fillStyle = band ? (i % 2 ? '#2d7f8c' : '#f3b13f') : `rgba(255,255,255,${0.05 + q * 0.18})`; rr(c, x + 3, y + 3, 112, 112, 7); c.fill(); c.strokeStyle = 'rgba(60,110,120,0.35)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 12, y + 11, 60, 5); }
    rr(c, -470, -1330, 230, 300, 12); c.fillStyle = '#f7f3ea'; c.fill(); line(c); rr(c, -450, -1310, 190, 260, 6); c.fillStyle = lin(c, 0, -1310, 0, -1050, [0, '#ffd88a'], [1, '#ff9d6b']); c.fill(); line(c, 4); for (let i = 1; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(-450, -1310 + i * 42, 190, 9); }
    { const fr = new Path2D(); fr.roundRect(210, -1370, 230, 310, 115); mat(c, fr, 'warmWood', [210, -1370, 230, 310], { color: '#c98f4e', size: 7 }, 6); } rr(c, 228, -1352, 194, 274, 97); c.fillStyle = lin(c, 228, -1352, 422, -1078, [0, '#e9f7fb'], [0.5, '#a9d3de'], [1, '#d9f0f4']); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(260, -1110); c.lineTo(370, -1330); c.lineTo(396, -1310); c.lineTo(290, -1090); c.fill(); c.restore(); { const gl = new Path2D(); gl.roundRect(228, -1352, 194, 274, 97); innerShadow(c, gl, { size: 16, dx: -4, dy: -5, alpha: 0.4 }); }
    slab(c, 300, -1440, 50, 34, 8, 'brushedMetal', {}, 4); { const tube = new Path2D(); tube.roundRect(235, -1424, 180, 32, 16); PracticalLight(c, { x: 325, y: -1408, r: 40, core: tube, k: 3000, radius: 430, halo: 0.3, cone: { spread: 2, length: 640, alpha: 0.2 }, flicker: 0.04, seed: 5, t }); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(tube); } // the lamp over the mirror
    contactShadow(c, 330, -905, 150, 16, 0.3); slab(c, 190, -940, 280, 22, 6, 'warmWood', { size: 4 }, 5); for (const [x, w, h, k] of [[212, 44, 92, '#e76f51'], [268, 38, 70, '#f4d35e'], [318, 48, 108, '#6a8fd8'], [384, 40, 78, '#81b29a']]) { slab(c, x, -940 - h, w, h, 9, 'plastic', { color: k, gloss: 0.9, round: 'x', size: 4 }, 4); rr(c, x + w * 0.25, -956 - h, w * 0.5, 18, 4); c.fillStyle = '#fbfbf5'; c.fill(); line(c, 3); }
    // towel on a rail, swaying; shower pipe and head with a slow drip
    slab(c, -500, -900, 270, 14, 7, 'brushedMetal', { round: 'y' }, 4); const q = Math.sin(t * 1.2) * 7; { const tw = new Path2D(`M-460 -896 L-290 -896 Q${-284 + q} -740 ${-292 + q} -610 L${-464 + q} -610 Q${-456 + q} -740 -460 -896 Z`); mat(c, tw, 'fabric', [-470, -896, 190, 286], { color: '#e8705f', seed: 2, texScale: 1.4, size: 7 }, 5); } for (const [fx, a] of [[-415, 0.16], [-350, 0.22], [-318, 0.14]]) { c.beginPath(); c.moveTo(fx, -890); c.quadraticCurveTo(fx + 8 + q, -740, fx + q, -616); line(c, 10, `rgba(90,20,30,${a})`); } c.fillStyle = '#fff2dc'; c.fillRect(-458 + q * 0.7, -680, 168, 16);
    c.fillStyle = lin(c, -40, 0, -16, 0, [0, '#8c98a4'], [0.4, '#ffffff'], [1, '#6f7a86']); c.fillRect(-40, -2300, 24, 700); line(c, 0.1); c.beginPath(); c.moveTo(-110, -1560); c.quadraticCurveTo(-28, -1680, 54, -1560); c.closePath(); mat(c, new Path2D('M-110 -1560 Q-28 -1680 54 -1560 Z'), 'brushedMetal', [-110, -1620, 164, 60], { size: 5 }, 5); { c.fillStyle = '#4a555f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-90 + i * 25, -1558, 6, 4, 0, 0, 7); c.fill(); } WaterDrip(c, { x: -28, y: -1553, size: 10, period: 1.7, seed: 3, t }); }
    c.fillStyle = rad(c, -355, -1180, 1100, 'rgba(255,205,130,0.5)', 'rgba(255,205,130,0)'); c.fillRect(-1600, -2600, 3200, 2700);
  } else if (layer === 'bg') {
    c.fillStyle = lin(c, 0, -50, 0, 900, [0, '#7d9da3'], [1, '#3c565e']); c.fillRect(-2600, -50, 5200, 2200); c.fillStyle = 'rgba(20,40,50,0.35)'; c.fillRect(-2600, -58, 5200, 10);
    for (let i = -16; i < 17; i++) { c.beginPath(); c.moveTo(i * 120, -48); c.lineTo(i * 420, 1400); line(c, 4, 'rgba(20,40,50,0.3)'); } for (const y of [0, 70, 180, 350, 620]) { c.beginPath(); c.moveTo(-2600, y); c.lineTo(2600, y); line(c, 4, 'rgba(20,40,50,0.3)'); }
    { const floor = new Path2D(); floor.rect(-2600, -48, 5200, 900); Reflection(c, { axisY: -50, depth: 460, alpha: 0.42, blur: 4, wave: 7, clip: floor, t }); } // wet tiles: the wall, the lamp and the towel upside down
    for (const [x, y, w, s] of [[-260, 90, 190, 2], [180, 150, 260, 5], [620, 60, 150, 8]]) WaterPuddle(c, { x, y, rx: w, ry: w * 0.16, seed: s, alpha: 0.62, t });
  } else if (layer === 'mid') {
    // wash basin on the right, small bucket with a mug on the left
    contactShadow(c, 640, 6, 130, 24, 0.5); slab(c, 590, -300, 70, 300, 20, 'ceramic', { round: 'x', gloss: 0.4 }, 5); mat(c, new Path2D('M452 -400 L798 -400 Q812 -400 806 -384 C782 -290 716 -262 625 -262 C534 -262 468 -290 444 -384 Q438 -400 452 -400 Z'), 'ceramic', [440, -400, 370, 138], { size: 10 }, 5);
    slab(c, 610, -480, 30, 84, 10, 'brushedMetal', { round: 'x' }, 4); slab(c, 560, -494, 80, 26, 13, 'brushedMetal', { round: 'y' }, 4);
    if (!o.bucket) bucket(c, -560, -190, 105, t, null, 0);
  } else if (layer === 'over' && o.bucket) {
    const [x, y, rx, lt] = o.bucket, g = Math.min(1, lt / 0.22), up = 1 - g * g, bob = Math.sin(t * 5) * 5 * g; // falls the last bit, then bobs, half sunk
    bucket(c, x, y, rx, t, () => phone(c, x - rx * 0.03, y - rx * (0.44 + up * 0.7) + bob + Math.max(0, lt - 0.5) * rx * 0.13, rx * 0.003, -0.2 + Math.sin(t * 3) * 0.04, t), lt < 0.12 ? 0.5 : 0.75 + 0.45 * Math.abs(Math.sin(lt * 3.4 + 0.5)));
  }
}
