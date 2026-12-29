// Pressure cooker on a gas stove in the "real" look (Gyan #14), drawn with CinematicFX and WaterFX. cooker(): x, y = middle of its bottom.
// cookerFront(): the stove standing in front of the people (shot.cooker = {x, y, s, lift, steam}); COOKER_MACROS: the close-ups.
import { WaterDrip, WaterDropletCluster, WaterSplash, WaterStream, contactShadow, emitSpot, fillMaterial, puff, smoothPath, softRect } from '../fx/index.js';
import { across, drawRealCharacter, hand, limb, lin, rad, sh } from './real.js';
import { pose } from './character.js';
const INK = 'rgba(36,22,30,0.92)';
const mat = (c, p, name, box, o = {}, w = 6) => { fillMaterial(c, p, name, box, o); c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(p); };
export function stove(c, x, y, s, t, o = {}) { // steel hob with one burner ring; the knob stands on OFF (o.knob 0 = off, 1 = on)
  c.save(); c.translate(x, y); c.scale(s, s); contactShadow(c, 0, 150, 620, 40, 0.5);
  mat(c, softRect(-560, 20, 1120, 130, 26), 'brushedMetal', [-560, 20, 1120, 130], { color: '#a9b1ba', size: 10 }); mat(c, softRect(-540, -6, 1080, 44, 20), 'plastic', [-540, -6, 1080, 44], { color: '#23262e', gloss: 0.35, size: 6 });
  for (const q of [-1, 1]) mat(c, smoothPath([[q * 250, 2], [q * 236, -26], [q * 120, -30], [q * 120, -14], [q * 218, -10], [q * 226, 4]]), 'plastic', [q > 0 ? 120 : -250, -30, 130, 34], { color: '#15161b', gloss: 0.3, size: 4 }, 4);
  c.save(); c.translate(330, 88); const k = new Path2D(); k.arc(0, 0, 44, 0, 7); mat(c, k, 'plastic', [-44, -44, 88, 88], { color: '#2a2d36', size: 8 }, 5); c.rotate((o.knob || 0) * 1.57); mat(c, softRect(-9, -40, 18, 80, 8), 'plastic', [-9, -40, 18, 80], { color: '#d23b3b', size: 4 }, 3); c.restore();
  c.font = '900 34px "Baloo 2"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d2028'; c.fillText('OFF', 420, 90); c.restore();
}
export function cooker(c, x, y, s, t, k = 1, o = {}) { // k = pressure 0..1: shaking, swollen rubber ring, side jets
  const j = k * 7, dx = Math.sin(t * 61) * j, dy = -Math.abs(Math.sin(t * 47)) * j * 0.9, a = Math.sin(t * 53) * 0.012 * k, lid = Math.sin(t * 71 + 1) * 0.016 * k;
  c.save(); c.translate(x + dx, y + dy); c.scale(s, s); c.rotate(a);
  mat(c, smoothPath([[-215, -300], [215, -300], [222, -270], [218, -60], [190, -8], [120, 0], [-120, 0], [-190, -8], [-218, -60], [-222, -270]]), 'brushedMetal', [-222, -300, 444, 300], { color: '#c3cad2', size: 14, round: 'x' }, 7);
  c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#6d7680'; c.lineWidth = 4; for (const q of [-246, -34]) { c.beginPath(); c.moveTo(-212, q); c.quadraticCurveTo(0, q + 14, 212, q); c.stroke(); } c.restore();
  for (const q of [-1, 1]) mat(c, softRect(q > 0 ? 208 : -300, -262, 92, 50, 20), 'plastic', [q > 0 ? 208 : -300, -262, 92, 50], { color: '#1d1e24', size: 6 }, 5); // body handles
  const b = k * 30 * (o.bulge || 1), R = smoothPath([[-228, -322], [0, -330], [228, -322], [240 + b, -312], [244 + b, -298], [226, -286], [150, -284 + k * 12], [40, -286], [-120, -286 + k * 7], [-226, -286], [-238 - b, -290 + b * 0.12], [-240 - b * 1.1, -306], [-236 - b * 0.9, -318 - b * 0.1]]); mat(c, R, 'plastic', [-260, -334, 540, 70], { color: '#1b1b21', gloss: 0.5, size: 8 }, 5); // black rubber ring, squeezed out
  c.save(); c.translate(0, -316); c.rotate(lid); c.translate(0, -k * 5);
  mat(c, smoothPath([[-232, 0], [-226, -26], [-150, -74], [-60, -98], [60, -98], [150, -74], [226, -26], [232, 0], [120, 12], [-120, 12]]), 'brushedMetal', [-232, -98, 464, 110], { color: '#d3d9df', size: 12 }, 7);
  mat(c, softRect(120, -66, 330, 54, 24), 'plastic', [120, -66, 330, 54], { color: '#1d1e24', size: 8 }, 6); // long lid handle
  mat(c, softRect(-22, -130, 44, 40, 8), 'brushedMetal', [-22, -130, 44, 40], { color: '#8f979f', size: 5 }, 5); mat(c, softRect(-40, -196, 80, 72, 18), 'brushedMetal', [-40, -196, 80, 72], { color: '#7f8890', size: 9 }, 6); mat(c, softRect(-18, -222, 36, 30, 12), 'plastic', [-18, -222, 36, 30], { color: '#17171c', size: 4 }, 5); // jammed whistle, does not lift
  mat(c, (() => { const p = new Path2D(); p.arc(-100, -84, 15, 0, 7); return p; })(), 'plastic', [-115, -99, 30, 30], { color: '#c43d3d', size: 4 }, 4); c.restore(); // safety plug
  c.restore();
  if (k > 0.1 && !o.noJet) { c.save(); c.translate(x + dx, y + dy); c.scale(s, s); for (const [q, an, L, sd] of [[-1, -2.86, 470, 3], [1, -0.3, 490, 8]]) if ((o.sides || [-1, 1]).includes(q)) jet(c, q * 262, -304, an, L * (0.7 + 0.3 * k), k, sd, t); c.restore(); }
}
export function jet(c, x, y, a, L, k, seed, t) { // steam under pressure: a sharp white core at the gap that breaks up into cloud
  c.save(); c.translate(x, y); c.rotate(a); const w = 64 * (0.9 + 0.1 * Math.sin(t * 40 + seed)), g = c.createLinearGradient(0, 0, L * 0.7, 0); g.addColorStop(0, `rgba(255,255,255,${0.95 * k})`); g.addColorStop(0.35, `rgba(246,249,255,${0.6 * k})`); g.addColorStop(1, 'rgba(240,245,255,0)');
  c.filter = 'blur(7px)'; c.fillStyle = g; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(L * 0.3, -w * 0.5, L * 0.7, -w); c.lineTo(L * 0.7, w); c.quadraticCurveTo(L * 0.3, w * 0.5, 0, 7); c.fill(); c.filter = 'none'; c.restore();
  for (let i = 0; i < 15; i++) { const q = (((t * 2.6 + i / 15 + seed * 0.13) % 1) + 1) % 1, d = 40 + q * L, r = 30 + q * 0.31 * L, wob = Math.sin(i * 2.4 + seed) * q * 46; puff(c, { x: x + Math.cos(a) * d - Math.sin(a) * wob, y: y + Math.sin(a) * d + Math.cos(a) * wob - q * q * 90, r, alpha: Math.min(1, 1.15 * k) * Math.sin(Math.PI * Math.min(1, q * 1.05 + 0.14)), angle: i * 1.7 + t, seed: seed + i }); }
}
export function steamFill(c, x, y, w, h, k, t, seed = 1) { // steam that fills the lower part of a picture, thicker toward the bottom; k 0..1
  if (k <= 0) return; for (let i = 0; i < 34; i++) { const q = (((t * (0.1 + 0.05 * Math.sin(i * 3.1)) + i * 0.137 + seed * 0.31) % 1) + 1) % 1, a = Math.sin(i * 12.9 + seed) * 0.5, X = x + a * w * 1.15 + Math.sin(t * 0.7 + i) * w * 0.03;
    puff(c, { x: X, y: y - q * h, r: w * (0.13 + 0.1 * Math.abs(Math.sin(i * 7.7))) * (0.8 + q * 0.5), alpha: 0.72 * k * Math.sin(Math.PI * Math.min(1, q * 1.05 + 0.05)), angle: i + t * 0.15 * (i % 2 ? 1 : -1), seed: i + seed }); }
}
export function chimta(c, L, open, w = 1) { // steel tongs: two long strips joined at the back end (x = 0), tips at x = L; open 0..1
  for (const q of [-1, 1]) { const g = (8 * w + open * L * 0.075) * q, P = smoothPath([[0, q * 4 * w], [L * 0.12, q * 13 * w], [L * 0.55, g * 0.9 + q * 10 * w], [L * 0.92, g + q * 9 * w], [L, g + q * 1 * w], [L * 0.94, g - q * 6 * w], [L * 0.55, g * 0.9 - q * 5 * w], [L * 0.12, q * 1 * w]]); mat(c, P, 'brushedMetal', [0, -L * 0.1, L, L * 0.2], { color: q < 0 ? '#c2cad2' : '#9ca6b0', size: 4 * w }, 4 * w); }
  const r = new Path2D(); r.arc(4 * w, 0, 15 * w, 0, 7); mat(c, r, 'brushedMetal', [-12 * w, -15 * w, 30 * w, 30 * w], { color: '#8b949d', size: 4 * w }, 4 * w);
}
export function cookerFront(c, t, o) { // the front counter with the stove, between the camera and the people
  const { x = 0, y = -262, s = 0.54, k = 0.6, lift = 0, steam = 0, sides } = o, up = lift * (46 + 9 * Math.sin(t * 23)) + lift * 6 * Math.sin(t * 41);
  contactShadow(c, x, y + 20, 1500, 26, 0.35); mat(c, softRect(-2600, y + 26, 5200, 900, 6), 'warmWood', [-2600, y + 26, 5200, 900], { color: '#8a5f45', texScale: 0.5, size: 8 }, 5); mat(c, softRect(-2600, y + 14, 5200, 26, 6), 'plastic', [-2600, y + 14, 5200, 26], { color: '#4c4660', gloss: 0.4, size: 5 }, 4);
  stove(c, x + 8, y + 16, s * 0.9, t); if (lift > 0.02) contactShadow(c, x, y + 8, 200 * s, 14, 0.5);
  if (steam > 0) steamFill(c, x, y + 120, 1100, 620, steam * 0.6, t, 5);
  c.save(); c.translate(x, y - up); c.rotate(lift * 0.035 * Math.sin(t * 17)); cooker(c, 0, 0, s, t, k, { sides }); c.restore();
  if (lift > 0.02) for (const q of [-1, 1]) jet(c, x + q * 60, y - 4, q > 0 ? -0.12 : Math.PI + 0.12, 300 * s * 1.4, lift * 0.8, 21 + q, t);
  if (steam > 0) steamFill(c, x, y + 330, 1250, 520, steam, t, 9);
}

// ---------- close-ups: 0,0 = picture centre, about +-540 wide; captions start at y 365 with the quiz cards up, 575 without ----------
const person = (c, o, id, x, y, u, po) => { const h = o.cast(id); if (h) drawRealCharacter(c, h, pose({ t: o.t, view: 'three', ...po }), { x, y, height: u * 1000 / ((h.height || 1) * (h.age === 'child' ? 0.74 : 1)), shadow: false }); };
const face = (c, o, id, x, y, u, po) => person(c, o, id, x, y + 895 * u, u, po); // face centre at x, y
function wall(c, dim = 0) { // out-of-focus kitchen wall behind a close-up
  c.fillStyle = lin(c, 0, -1100, 0, 900, [0, '#cdbb9d'], [0.55, '#f1e3c8'], [1, '#cdb794']); c.fillRect(-1000, -1300, 2000, 2700);
  c.save(); c.filter = 'blur(4px)'; c.strokeStyle = 'rgba(120,95,70,0.22)'; c.lineWidth = 7; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 230 + 40, -1300); c.lineTo(i * 230 + 40, 1300); c.stroke(); c.beginPath(); c.moveTo(-1000, i * 230 - 60); c.lineTo(1000, i * 230 - 60); c.stroke(); } c.filter = 'none'; c.restore();
  c.fillStyle = rad(c, -260, -560, 1100, 'rgba(255,236,190,0.5)', 'rgba(255,236,190,0)'); c.fillRect(-1000, -1300, 2000, 2700); if (dim) { c.fillStyle = `rgba(40,20,30,${dim})`; c.fillRect(-1000, -1300, 2000, 2700); }
}
function bench(c, x, y, s, t) { // the stove and the counter under the cooker in a close-up
  c.fillStyle = lin(c, 0, y + 40, 0, y + 900, [0, '#8a5f45'], [1, '#5b3c2c']); c.fillRect(-1000, y + 60, 2000, 1400); mat(c, softRect(-1000, y + 44, 2000, 34, 6), 'plastic', [-1000, y + 44, 2000, 34], { color: '#4c4660', gloss: 0.4, size: 6 }, 5); stove(c, x, y + 28, s * 0.9, t);
}
const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function sleeveArm(c, from, to, col, skin, w = 150, mode = 'fist', cuff = 0.36) { // arm from off screen to a hand at `to`
  const a = Math.atan2(to.y - from.y, to.x - from.x), wr = { x: to.x - Math.cos(a) * w * 0.62, y: to.y - Math.sin(a) * w * 0.62 }, L = Math.hypot(wr.x - from.x, wr.y - from.y), cu = { x: wr.x - Math.cos(a) * L * cuff, y: wr.y - Math.sin(a) * L * cuff };
  c.save(); c.translate(wr.x, wr.y); c.scale(w / 22, w / 22); hand(c, { x: 0, y: 0 }, a, skin, Math.cos(a) < 0 ? -1 : 1, mode); c.restore(); limb(c, from, wr, w * 1.45, w, across(c, from, wr, w * 1.4, skin)); limb(c, from, cu, w * 1.95, w * 1.62, across(c, from, cu, w * 1.9, col));
}
function gasFlame(c, x, y, w, h, k, t) { // ring of blue gas flames; k = how much gas
  if (k <= 0.01) return; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 13; i++) { const q = i / 12 * 2 - 1, X = x + q * w, H = h * k * (0.75 + 0.25 * Math.sin(t * 23 + i * 2.1)) * (1 - 0.25 * q * q), g = c.createLinearGradient(0, y, 0, y - H); g.addColorStop(0, 'rgba(40,110,255,0.95)'); g.addColorStop(0.55, 'rgba(70,170,255,0.75)'); g.addColorStop(1, 'rgba(160,220,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X - w * 0.075, y); c.quadraticCurveTo(X - w * 0.08, y - H * 0.5, X + Math.sin(t * 19 + i) * 6, y - H); c.quadraticCurveTo(X + w * 0.08, y - H * 0.5, X + w * 0.075, y); c.fill(); } c.restore(); emitSpot(c, x, y - h * 0.3, w * 1.1, h * 0.7, 0.7 * k);
}
function crust(c, x, y, s) { // dried daal round the vent: why the whistle is stuck
  c.save(); c.translate(x, y); c.scale(s, s); const P = smoothPath([[-46, 8], [-42, -10], [-26, -16], [-10, -10], [6, -18], [24, -12], [44, -14], [48, 6], [30, 14], [14, 30], [4, 14], [-14, 18], [-24, 40], [-34, 14]]); fillMaterial(c, P, 'ceramic', [-46, -18, 94, 58], { color: '#d9a029', size: 7, gloss: 0.4 }); c.strokeStyle = 'rgba(110,64,10,0.85)'; c.lineWidth = 4; c.stroke(P); c.restore();
}
export const COOKER_MACROS = {
  realwhistle(c, t, o) { // the whistle shakes but will not lift, Tum stares at it from behind
    wall(c); face(c, o, 'c_tum', -215, -60 + Math.sin(t * 9) * 4, 1.75, { expr: 'scared', arm: 'throat', lookX: 1.4, lookY: 1.3, talk: 0 }); const j = Math.sin(t * 57) * 5; bench(c, 90, 1010, 1.95, t); cooker(c, 90, 1010, 1.95, t, 0.55, { noJet: true }); crust(c, 90 + j * 0.4, 1010 - 418 * 1.95, 1.9);
    for (const q of [-1, 1]) { const f = (t * 3.1 + (q > 0 ? 0.5 : 0)) % 1; c.save(); c.globalAlpha = 1 - f; c.strokeStyle = '#ff5a48'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(90, 75, 130 + f * 60, q > 0 ? -0.5 : Math.PI - 0.5, q > 0 ? 0.5 : Math.PI + 0.5); c.stroke(); c.restore(); } },
  realknobcook(c, t, o) { // a hand turns the knob to OFF: the blue flame dies, the cooker keeps shaking
    const k = ease((t - 0.12) / 0.4), S = 2.3; wall(c, 0.12); cooker(c, 0, -95, 1.75, t, 0.5, { noJet: true }); gasFlame(c, 0, -52, 250, 95, 1 - k, t);
    c.save(); c.translate(-330 * S + 40, -40); mat(c, softRect(-900, 0, 3000, 1500, 30), 'brushedMetal', [-900, 0, 3000, 1500], { color: '#a9b1ba', size: 14 }, 8); mat(c, softRect(-900, -44, 3000, 72, 24), 'plastic', [-900, -44, 3000, 72], { color: '#23262e', gloss: 0.35, size: 8 }, 7); c.restore();
    const X = -40, Y = 235; c.font = '900 62px "Baloo 2"'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [s, a, on] of [['OFF', -Math.PI / 2, k > 0.7], ['ON', Math.PI - 0.12, k < 0.3]]) { c.fillStyle = on ? (s === 'OFF' ? '#d3202f' : '#1d6fd8') : 'rgba(30,32,40,0.5)'; c.fillText(s, X + Math.cos(a) * 225, Y + Math.sin(a) * 178); }
    const dial = new Path2D(); dial.arc(0, 0, 128, 0, 7); contactShadow(c, X + 8, Y + 130, 130, 26, 0.45); c.save(); c.translate(X, Y); mat(c, dial, 'plastic', [-128, -128, 256, 256], { color: '#2a2d36', size: 16, gloss: 0.4 }, 8); c.rotate(-1.45 * (1 - k)); mat(c, softRect(-27, -116, 54, 232, 22), 'plastic', [-27, -116, 54, 232], { color: '#d23b3b', size: 9, gloss: 0.5 }, 6); c.restore();
    const q = 1 - k, a = { x: X + 78 + q * 14, y: Y + 22 + q * 42 }, T = o.cast('c_tum'), out = ease((t - 1) / 0.5); sleeveArm(c, { x: 980 + out * 500, y: 900 + out * 300 }, { x: a.x + out * 560, y: a.y + out * 380 }, T.shirt, T.skin, 128, 'fist'); },
  realgasket(c, t, o) { // the black ring is squeezed out sideways, steam shoots from the gap
    const k = 0.4 + 0.6 * ease(t / 1.4), S = 2.6, x = 470, y = 850; wall(c, 0.14); const X = x - (250 + 46 * k) * S, Y = y - 304 * S; jet(c, X + 34, Y - 6, -2.5, 620 * k, k, 4, t);
    cooker(c, x, y, S, t, k, { noJet: true, bulge: 2.7 }); jet(c, X + 30, Y - 4, Math.PI - 0.12, 640 * (0.5 + 0.5 * k), k, 9, t); jet(c, X + 150, Y - 34, -2.0, 560 * k, k * 0.9, 15, t);
    const f = 0.5 + 0.5 * Math.sin(t * 11); c.save(); c.globalAlpha = 0.35 + 0.5 * f; c.strokeStyle = '#ff5a48'; c.lineWidth = 11; c.lineCap = 'round'; for (const q of [0, 1]) { c.beginPath(); c.arc(X + 40, Y, 150 + q * 40 + f * 12, 3.95, 4.6); c.stroke(); } c.restore(); },
  reallid(c, t, o) { // the lid jumps on its rim, both sides hissing; Tum's hands go up behind it
    wall(c, 0.1); face(c, o, 'c_tum', 10, -350, 1.25, { expr: 'scream', arm: 'head', lookY: 1.6, lookX: 0 }); bench(c, 0, 770, 1.55, t); c.save(); c.translate(0, 770 - Math.abs(Math.sin(t * 13)) * 16); c.rotate(Math.sin(t * 19) * 0.02); cooker(c, 0, 0, 1.55, t, 1); c.restore(); },
  realchimta(c, t, o) { // option 1: the tongs come to the whistle and close on it
    const N = o.cast('c_neta'), k = ease(t / 0.65), hold = Math.sin(t * 9) * 5, S = 1.75, W = { x: -120, y: 235 }, a = Math.atan2(0.72, -1), d = (1 - k) * 330, tip = { x: W.x - Math.cos(a) * d + hold * 0.4, y: W.y - Math.sin(a) * d + hold }, L = 470, b = { x: tip.x - Math.cos(a) * L, y: tip.y - Math.sin(a) * L };
    wall(c); cooker(c, W.x, W.y + 476 * S, S, t, 0.72, { noJet: true }); crust(c, W.x, W.y + (476 - 418) * S, 1.6); jet(c, W.x - 215 * S, W.y + 176 * S, -2.8, 260, 0.6, 5, t);
    c.save(); c.translate(b.x, b.y); c.rotate(a); chimta(c, L + 26, 1.35 - 0.35 * ease((t - 0.6) / 0.35), 1.9); c.restore(); const h = { x: b.x + Math.cos(a) * 120, y: b.y + Math.sin(a) * 120 }; sleeveArm(c, { x: h.x + 700, y: h.y - 420 }, h, N.shirt, N.skin, 128, 'fist', 0.2); },
  realbahar(c, t, o) { // option 2: out through the kitchen door
    wall(c, 0.18); const D = [-60, -470, 470, 830], day = c.createLinearGradient(0, D[1], 0, D[1] + D[3]); day.addColorStop(0, '#9fd8ff'); day.addColorStop(0.5, '#eaf7e0'); day.addColorStop(0.62, '#b9d99a'); day.addColorStop(1, '#e6cfa0');
    c.fillStyle = lin(c, 0, 330, 0, 1300, [0, '#a98f74'], [1, '#6f5a49']); c.fillRect(-1000, 330, 2000, 1300); mat(c, softRect(D[0] - 44, D[1] - 44, D[2] + 88, D[3] + 58, 10), 'warmWood', [D[0] - 44, D[1] - 44, D[2] + 88, D[3] + 58], { color: '#8b5a3a', size: 10 }, 7); c.save(); c.beginPath(); c.rect(...D); c.clip(); c.fillStyle = day; c.fillRect(...D);
    for (const [x, y, r, k] of [[-20, 60, 150, '#6fae5a'], [120, 20, 120, '#8cc46d'], [380, 50, 170, '#5d9c4e']]) { c.fillStyle = rad(c, x - r * 0.3, y - r * 0.4, r * 1.4, sh(k, 0.3), sh(k, -0.2)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = rad(c, 330, -400, 420, 'rgba(255,250,214,0.95)', 'rgba(255,250,214,0)'); c.fillRect(...D); c.restore(); emitSpot(c, 175, -120, 260, 380, 0.5);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lin(c, 0, 350, 0, 800, [0, 'rgba(255,240,190,0.45)'], [1, 'rgba(255,240,190,0)']); c.beginPath(); c.moveTo(D[0], 360); c.lineTo(D[0] + D[2], 360); c.lineTo(560, 900); c.lineTo(-240, 900); c.fill(); c.restore();
    const leaf = softRect(D[0] + D[2] + 6, D[1] - 6, 150, D[3] + 40, 8); mat(c, leaf, 'warmWood', [D[0] + D[2], D[1], 156, D[3] + 40], { color: '#a06a45', size: 9 }, 7);
    const k = Math.min(1, t / 1.7), u = 0.86 - k * 0.3, y = 560 - k * 190; contactShadow(c, 170, y, 150 * u, 20, 0.4); person(c, o, 'c_tum', 170 + Math.sin(t * 13) * 6, y - Math.abs(Math.sin(t * 13)) * 14, u, { view: 'back', walk: 1, walkPhase: t * 13, arm: 'down' });
    c.save(); c.filter = 'blur(2px)'; cooker(c, -350, 700, 0.95, t, 0.85, {}); c.filter = 'none'; c.restore(); },
  realsinkcooker(c, t, o) { // option 3: the shaking cooker in the sink, cold water on the lid
    const B = o.cast('c_bunty'), X = 0, Y = 420, S = 1.12, lid = Y - 408 * S, k = Math.min(1, t / 0.22); wall(c, 0.05); const pipe = new Path2D('M150 -900 L150 -560 Q150 -470 60 -470 L34 -470 Q-28 -470 -28 -410 L-28 -372 L44 -372 L44 -396 L70 -396 Q236 -396 236 -560 L236 -900 Z'); mat(c, pipe, 'brushedMetal', [-28, -900, 264, 530], { color: '#c9d1d8', size: 12, round: 'x' }, 7);
    mat(c, softRect(-640, 120, 1280, 60, 26), 'brushedMetal', [-640, 120, 1280, 60], { color: '#b7c0c8', size: 10 }, 7); c.fillStyle = lin(c, 0, 170, 0, 520, [0, '#59626c'], [1, '#8b959f']); c.fillRect(-560, 172, 1120, 420);
    cooker(c, X, Y, S, t, 0.8); WaterStream(c, { x: 8, y: -372, x2: 8, y2: lid - 128 * S + 14, w: 62, head: k, seed: 4, t }); if (k >= 1) { WaterSplash(c, { x: 8, y: lid - 120 * S, loop: true, every: 0.42, dur: 0.42, count: 16, power: 430, gravity: 1700, size: 13, seed: 6, t }); WaterDropletCluster(c, { x: -190, y: lid + 40, w: 380, h: 260, seed: 7, wetness: 0.9, slideSpeed: 60, t }); WaterDrip(c, { x: 0, y: Y - 290 * S, width: 420, count: 5, impactY: Y, impact: 'none', size: 13, period: 0.8, seed: 9, t }); }
    for (const q of [-1, 1]) sleeveArm(c, { x: q * 760, y: 760 }, { x: q * 285 * S, y: Y - 225 * S }, B.shirt, B.skin, 104, 'fist', 0.5);
    mat(c, softRect(-680, 500, 1360, 800, 30), 'brushedMetal', [-680, 500, 1360, 800], { color: '#aeb7bf', size: 14 }, 8); },
};
