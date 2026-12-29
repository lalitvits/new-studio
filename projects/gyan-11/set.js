// Pressure cooker on a gas stove in the "real" look (Gyan #11), drawn with CinematicFX. x, y = middle of the cooker's bottom.
import { contactShadow, fillMaterial, puff, smoothPath, softRect } from '../../js/fx/index.js';
const INK = 'rgba(36,22,30,0.92)';
const mat = (c, p, name, box, o = {}, w = 6) => { fillMaterial(c, p, name, box, o); c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(p); };
export function stove(c, x, y, s, t, o = {}) { // steel hob with one burner ring; the knob stands on OFF (o.knob 0 = off, 1 = on)
  c.save(); c.translate(x, y); c.scale(s, s); contactShadow(c, 0, 150, 620, 40, 0.5);
  mat(c, softRect(-560, 20, 1120, 130, 26), 'brushedMetal', [-560, 20, 1120, 130], { color: '#a9b1ba', size: 10 }); mat(c, softRect(-540, -6, 1080, 44, 20), 'plastic', [-540, -6, 1080, 44], { color: '#23262e', gloss: 0.35, size: 6 });
  for (const q of [-1, 1]) mat(c, smoothPath([[q * 250, 2], [q * 236, -26], [q * 120, -30], [q * 120, -14], [q * 218, -10], [q * 226, 4]]), 'plastic', [q > 0 ? 120 : -250, -30, 130, 34], { color: '#15161b', gloss: 0.3, size: 4 }, 4);
  c.save(); c.translate(330, 88); const k = new Path2D(); k.arc(0, 0, 44, 0, 7); mat(c, k, 'plastic', [-44, -44, 88, 88], { color: '#2a2d36', size: 8 }, 5); c.rotate((o.knob || 0) * 1.57); mat(c, softRect(-9, -40, 18, 80, 8), 'plastic', [-9, -40, 18, 80], { color: '#d23b3b', size: 4 }, 3); c.restore();
  c.font = '900 34px "Baloo 2"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d2028'; c.fillText('OFF', 420, 90); c.restore();
}
export function cooker(c, x, y, s, t, k = 1) { // k = pressure 0..1: shaking, swollen rubber ring, side jets
  const j = k * 7, dx = Math.sin(t * 61) * j, dy = -Math.abs(Math.sin(t * 47)) * j * 0.9, a = Math.sin(t * 53) * 0.012 * k, lid = Math.sin(t * 71 + 1) * 0.016 * k;
  c.save(); c.translate(x + dx, y + dy); c.scale(s, s); c.rotate(a);
  mat(c, smoothPath([[-215, -300], [215, -300], [222, -270], [218, -60], [190, -8], [120, 0], [-120, 0], [-190, -8], [-218, -60], [-222, -270]]), 'brushedMetal', [-222, -300, 444, 300], { color: '#c3cad2', size: 14, round: 'x' }, 7);
  c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#6d7680'; c.lineWidth = 4; for (const q of [-246, -34]) { c.beginPath(); c.moveTo(-212, q); c.quadraticCurveTo(0, q + 14, 212, q); c.stroke(); } c.restore();
  for (const q of [-1, 1]) mat(c, softRect(q > 0 ? 208 : -300, -262, 92, 50, 20), 'plastic', [q > 0 ? 208 : -300, -262, 92, 50], { color: '#1d1e24', size: 6 }, 5); // body handles
  const b = k * 30, R = smoothPath([[-228, -322], [0, -330], [228, -322], [240 + b, -312], [244 + b, -298], [226, -286], [150, -284 + k * 12], [40, -286], [-120, -286 + k * 7], [-226, -286], [-238 - b * 0.7, -298], [-236 - b * 0.7, -312]]); mat(c, R, 'plastic', [-260, -334, 540, 70], { color: '#1b1b21', gloss: 0.5, size: 8 }, 5); // black rubber ring, squeezed out
  c.save(); c.translate(0, -316); c.rotate(lid); c.translate(0, -k * 5);
  mat(c, smoothPath([[-232, 0], [-226, -26], [-150, -74], [-60, -98], [60, -98], [150, -74], [226, -26], [232, 0], [120, 12], [-120, 12]]), 'brushedMetal', [-232, -98, 464, 110], { color: '#d3d9df', size: 12 }, 7);
  mat(c, softRect(120, -66, 330, 54, 24), 'plastic', [120, -66, 330, 54], { color: '#1d1e24', size: 8 }, 6); // long lid handle
  mat(c, softRect(-22, -130, 44, 40, 8), 'brushedMetal', [-22, -130, 44, 40], { color: '#8f979f', size: 5 }, 5); mat(c, softRect(-40, -196, 80, 72, 18), 'brushedMetal', [-40, -196, 80, 72], { color: '#7f8890', size: 9 }, 6); mat(c, softRect(-18, -222, 36, 30, 12), 'plastic', [-18, -222, 36, 30], { color: '#17171c', size: 4 }, 5); // jammed whistle, does not lift
  mat(c, (() => { const p = new Path2D(); p.arc(-100, -84, 15, 0, 7); return p; })(), 'plastic', [-115, -99, 30, 30], { color: '#c43d3d', size: 4 }, 4); c.restore(); // safety plug
  c.restore();
  if (k > 0.1) { c.save(); c.translate(x + dx, y + dy); c.scale(s, s); for (const [q, an, L, sd] of [[-1, -2.86, 430, 3], [1, -0.3, 450, 8]]) jet(c, q * 262, -304, an, L * (0.7 + 0.3 * k), k, sd, t); c.restore(); }
}
function jet(c, x, y, a, L, k, seed, t) { // steam under pressure: a sharp white core at the gap that breaks up into cloud
  c.save(); c.translate(x, y); c.rotate(a); const w = 64 * (0.9 + 0.1 * Math.sin(t * 40 + seed)), g = c.createLinearGradient(0, 0, L * 0.7, 0); g.addColorStop(0, `rgba(255,255,255,${0.95 * k})`); g.addColorStop(0.35, `rgba(246,249,255,${0.6 * k})`); g.addColorStop(1, 'rgba(240,245,255,0)');
  c.filter = 'blur(7px)'; c.fillStyle = g; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(L * 0.3, -w * 0.5, L * 0.7, -w); c.lineTo(L * 0.7, w); c.quadraticCurveTo(L * 0.3, w * 0.5, 0, 7); c.fill(); c.filter = 'none'; c.restore();
  for (let i = 0; i < 9; i++) { const q = (((t * 2.6 + i / 9 + seed * 0.13) % 1) + 1) % 1, d = 40 + q * L, r = 26 + q * 105, wob = Math.sin(i * 2.4 + seed) * q * 46; puff(c, { x: x + Math.cos(a) * d - Math.sin(a) * wob, y: y + Math.sin(a) * d + Math.cos(a) * wob - q * q * 90, r, alpha: 0.85 * k * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.08)), angle: i * 1.7 + t, seed: seed + i }); }
}
