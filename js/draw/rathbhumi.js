// dharam.gita.gyan set (dk-06): Arjun's chariot on the field of Kurukshetra at the end of the war, at sunset.
// o.calm 0 (smoky dusk) .. 1 (soft golden light). o.lt = seconds into the shot. o.rath = what the chariot does; every value is a
// number or a timed change {from, to, at, dur} (seconds into the shot):
//   x       world x of the chariot (car centre), default 0;  none: true = no chariot
//   burn    0..1 flames on the chariot;  ash 0..1 the chariot falls into a heap of ash (embers stay)
//   han     0..1 Hanuman ji on the flag (fades into golden light when it goes to 0);  hanGlow 0..1 his aura
//   shield  0..1 the golden shield round the chariot;  astras 0..1 divine arrows streaking in and breaking on the shield
//   foe     {x} Bhishma's chariot (dk-07), facing left, white flag with the golden palm, horses yoked;  volley 0..1 glowing arrows from it to Arjun's car
//   tremble px: Arjun's car shakes (hit);  gwheel {x, a} a broken wheel lying on the ground (world x), a 0..1
//   glow    0..1 golden light on the chariot;  horses 0/1 two white horses in the yoke (battle);  halo {x, y, r, a} a golden glow behind a person
import { wheel, horse } from './kurukshetra.js';
import { drawCharacter, pose } from './character.js';
import { brokenWheel } from './epic.js';

const c01 = (v) => Math.max(0, Math.min(1, v));
const sm = (x) => x * x * (3 - 2 * x);
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const px = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mx = (a, b, k, al = 1) => { const A = px(a), B = px(b); return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * c01(k))).join(',')},${al})`; };
export const ev = (v, lt, d = 0) => (v === undefined || v === null ? d : typeof v === 'number' ? v : (v.from ?? 0) + ((v.to ?? 1) - (v.from ?? 0)) * sm(c01((lt - (v.at || 0)) / (v.dur || 1))));
function glow(ctx, x, y, r, col, a, sq = 1) { if (a <= 0.003) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, sq); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
function puff(ctx, x, y, r, c0, c1, sq = 0.62) { ctx.save(); ctx.translate(x, y); ctx.scale(1, sq); const g = ctx.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.05, 0, 0, r); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c1.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore(); }
function goldG(ctx, x0, x1, dk = 0) { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, mx('#9a5f16', '#3a2a22', dk)); g.addColorStop(0.35, mx('#ffe596', '#5a4a3a', dk)); g.addColorStop(0.6, mx('#e6aa36', '#4a3a2c', dk)); g.addColorStop(1, mx('#80500f', '#2a1e18', dk)); return g; }

// the locked Hanuman ji of dk-05 (cast.json), small and seated on top of the flag
const HANUMAN = { age: 'adult', eyes: 'normal', head: 'round', hair: 'short', style: 'epic', id: 'c_hanuman', name: 'Hanuman', body: 'round', height: 1.0, skin: '#d8964a', lip: '#efae84', hairColor: '#8a4a20', shirt: '#e8841f', pants: '#ee8a22', accent: '#c22a1c', accessory: 'hanuman' };

// an offscreen copy of the canvas, so the chariot can be charred (darkened) as one picture
let OFF = null;
function offLayer(ctx) {
  const c = ctx.canvas; if (!OFF || OFF.width !== c.width || OFF.height !== c.height) { OFF = document.createElement('canvas'); OFF.width = c.width; OFF.height = c.height; }
  const o = OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, OFF.width, OFF.height); o.setTransform(ctx.getTransform()); return o;
}

// one tongue of flame standing at (x, y), height h, width w; f = seed
function flame(ctx, x, y, h, w, t, f, a = 1) {
  if (h < 4 || a <= 0) return;
  const sway = Math.sin(t * 7 + f * 3) * w * 0.35 + Math.sin(t * 13.3 + f) * w * 0.15, hh = h * (0.82 + 0.18 * Math.sin(t * 11 + f * 5) + 0.1 * Math.sin(t * 23 + f * 2));
  for (const [k, col] of [[1, `rgba(214,52,18,${0.85 * a})`], [0.72, `rgba(255,128,24,${0.9 * a})`], [0.45, `rgba(255,214,90,${0.95 * a})`], [0.22, `rgba(255,250,214,${a})`]]) {
    const W2 = w * k, H2 = hh * (0.35 + 0.65 * k); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - W2, y);
    ctx.bezierCurveTo(x - W2 * 1.35, y - H2 * 0.38, x + sway * 0.5 - W2 * 0.7, y - H2 * 0.62, x + sway, y - H2);
    ctx.bezierCurveTo(x + sway * 0.2 + W2 * 0.35, y - H2 * 0.78, x + W2 * 1.3, y - H2 * 0.42, x + W2, y); ctx.quadraticCurveTo(x, y + W2 * 0.35, x - W2, y); ctx.fill();
  }
}

// the chariot itself (side view, facing right); dk = 0..1 how charred; horses in the yoke when `yoke`
function car(ctx, t, o) {
  const { dk, wind, glowK, yoke, wr } = o, red = mx('#b8262a', '#2a1a16', dk), red2 = mx('#7a1a1c', '#1c120e', dk), ink = mx('#3a1408', '#120c0a', dk);
  // flag pole at the back (behind everything)
  ctx.strokeStyle = ink; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-330, -560); ctx.lineTo(-330, -1930); ctx.stroke(); ctx.strokeStyle = goldG(ctx, -340, -320, dk); ctx.lineWidth = 14; ctx.stroke();
  for (const yy of [-900, -1300, -1700]) { ctx.fillStyle = goldG(ctx, -352, -308, dk); ctx.beginPath(); ctx.ellipse(-330, yy, 20, 11, 0, 0, 7); ctx.fill(); }
  // the far wheel, darker, a little behind
  ctx.save(); ctx.globalAlpha = 0.9; wheel(ctx, 40, -236, 232, 0.55 * (1 - dk)); ctx.restore();
  // canopy pillars and inner shade
  ctx.fillStyle = mx('#3a1210', '#0e0a08', dk, 0.6); ctx.fillRect(-300, -1235, 620, 640);
  for (const q of [-290, -90, 110, 300]) { ctx.fillStyle = goldG(ctx, q - 15, q + 15, dk); ctx.fillRect(q - 14, -1240, 28, 650); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(q - 14, -1240, 28, 650); for (const yy of [-1180, -930, -680]) { ctx.beginPath(); ctx.ellipse(q, yy, 23, 12, 0, 0, 7); ctx.fill(); ctx.stroke(); } }
  // canopy dome with gold ribs, a kalash on top, tassels below
  const C = new Path2D(); C.moveTo(-370, -1225); C.bezierCurveTo(-330, -1330, -120, -1360, -60, -1440); C.quadraticCurveTo(10, -1510, 80, -1440); C.bezierCurveTo(140, -1360, 350, -1330, 390, -1225); C.closePath();
  { const g = ctx.createLinearGradient(-370, 0, 390, 0); g.addColorStop(0, mx('#c93c30', '#2a1814', dk)); g.addColorStop(0.42, mx('#f06a3c', '#3a2218', dk)); g.addColorStop(1, mx('#741a1c', '#1a100c', dk)); ctx.fillStyle = g; ctx.fill(C); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke(C); ctx.strokeStyle = goldG(ctx, -370, 390, dk); ctx.lineWidth = 6; for (const q of [-240, -120, 10, 140, 260]) { ctx.beginPath(); ctx.moveTo(q, -1228); ctx.quadraticCurveTo(q * 0.7 + 3, -1340, 10 + q * 0.08, -1440); ctx.stroke(); } }
  ctx.fillStyle = goldG(ctx, -16, 36, dk); ctx.beginPath(); ctx.ellipse(10, -1505, 26, 34, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-6, -1534); ctx.lineTo(10, -1585); ctx.lineTo(26, -1534); ctx.fill();
  ctx.fillStyle = goldG(ctx, -380, 400, dk); ctx.fillRect(-382, -1250, 784, 36); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(-382, -1250, 784, 36);
  for (let i = 0; i < 26; i++) { const fx = -378 + i * 30, sw = Math.sin(t * (2 + wind * 4) + i) * (3 + wind * 6); ctx.fillStyle = i % 2 ? red : mx('#f5c64e', '#3a2c20', dk); ctx.beginPath(); ctx.moveTo(fx, -1214); ctx.lineTo(fx + 30, -1214); ctx.lineTo(fx + 15 + sw, -1172); ctx.closePath(); ctx.fill(); }
  // yoke pole forward to the horses (or resting on the ground)
  ctx.strokeStyle = ink; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(300, -380); if (yoke) ctx.quadraticCurveTo(700, -420, 1060, -470); else ctx.quadraticCurveTo(640, -300, 980, -24); ctx.stroke();
  ctx.strokeStyle = mx('#9a5a22', '#2a1c14', dk); ctx.lineWidth = 16; ctx.stroke(); ctx.lineCap = 'butt';
  // the car: a deep, carved body, curling up at the front
  const B = new Path2D(); B.moveTo(-370, -610); B.quadraticCurveTo(-160, -575, 60, -585); B.quadraticCurveTo(260, -590, 360, -700); B.quadraticCurveTo(420, -560, 360, -330); B.lineTo(-340, -330); B.quadraticCurveTo(-400, -470, -370, -610); B.closePath();
  { const g = ctx.createLinearGradient(0, -700, 0, -330); g.addColorStop(0, red); g.addColorStop(1, red2); ctx.fillStyle = g; ctx.fill(B); ctx.save(); ctx.clip(B);
    for (let i = 0; i < 6; i++) { const lx = -270 + i * 112; for (let j = 0; j < 8; j++) { ctx.save(); ctx.translate(lx, -455); ctx.rotate(j * 0.785); ctx.fillStyle = mx('#eeb742', '#3a2c20', dk); ctx.beginPath(); ctx.ellipse(0, -26, 9, 19, 0, 0, 7); ctx.fill(); ctx.restore(); } ctx.fillStyle = mx('#fff0b0', '#4a3a2c', dk); ctx.beginPath(); ctx.arc(lx, -455, 12, 0, 7); ctx.fill(); }
    ctx.fillStyle = goldG(ctx, -380, 380, dk); ctx.fillRect(-400, -372, 800, 22); ctx.fillRect(-400, -560, 800, 12);
    if (glowK > 0) { ctx.fillStyle = `rgba(255,224,140,${0.25 * glowK})`; ctx.fillRect(-420, -720, 840, 400); } ctx.restore();
    ctx.strokeStyle = goldG(ctx, -370, 400, dk); ctx.lineWidth = 16; ctx.stroke(B); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke(B); }
  // front ornament: a gold curl
  ctx.strokeStyle = goldG(ctx, 340, 420, dk); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(360, -700); ctx.quadraticCurveTo(400, -780, 350, -790); ctx.quadraticCurveTo(310, -785, 330, -745); ctx.stroke(); ctx.lineCap = 'butt';
  // the near wheel, turning when the horses run
  ctx.save(); ctx.translate(-20, -232); ctx.rotate(wr); ctx.translate(20, 232); wheel(ctx, -20, -232, 232, 1 - dk * 0.85); ctx.restore();
}

function banner(ctx, t, wind, dk) { // a saffron pennant on the pole, below Hanuman ji
  const w = (q) => Math.sin(t * (2.2 + wind * 4) - q * 4.5) * (10 + wind * 26) * q, F = new Path2D(); F.moveTo(-322, -1830);
  for (let i = 1; i <= 14; i++) { const q = i / 14; F.lineTo(-322 + q * 360, -1830 + q * 70 + w(q)); } for (let i = 14; i >= 0; i--) { const q = i / 14; F.lineTo(-322 + q * 360, -1610 - q * 90 + w(q)); } F.closePath();
  const g = ctx.createLinearGradient(-322, 0, 40, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i % 2 ? mx('#ff9a2a', '#3a2a20', dk) : mx('#e5631a', '#2a1e18', dk)); ctx.fillStyle = g; ctx.fill(F);
  ctx.strokeStyle = mx('#a3202a', '#1a1210', dk); ctx.lineWidth = 6; ctx.stroke(F);
}

function hanumanOnFlag(ctx, t, lt, han, hanGlow, dk) {
  // a small lotus seat on top of the pole
  ctx.fillStyle = goldG(ctx, -400, -260, dk); ctx.beginPath(); ctx.ellipse(-330, -1930, 82, 16, 0, 0, 7); ctx.fill(); for (let i = 0; i < 7; i++) { ctx.fillStyle = mx(i % 2 ? '#f26d8a' : '#ffb3c0', '#3a2a24', dk); ctx.beginPath(); ctx.ellipse(-330 + (i - 3) * 23, -1918, 13, 24, (i - 3) * 0.22, 0, 7); ctx.fill(); }
  const a = c01(han); glow(ctx, -330, -2080, 340 + 60 * Math.sin(t * 1.7), '255,214,120', 0.55 * Math.max(hanGlow, a * 0.35) + (1 - a) * 0.6 * c01(han * 4)); // the light he goes into
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  const po = pose({ view: 'front', facing: 1, expr: 'serene', arm: 'pranam', armT: 1, held: 'none', talk: 0, blink: (t % 4.1) < 0.12 ? 1 : 0, lookX: 0, lookY: 0, tilt: 0, lean: 0, walk: 0, walkPhase: 0, squash: 0, browPop: 0, t });
  po.fx = { pose: 'sit', noRock: true, aura: 0.35 + 0.65 * hanGlow, gadaRest: true }; po.lt = lt;
  drawCharacter(ctx, HANUMAN, po, { x: -330, y: -1934, height: 400, ink: '#2b1a12', outline: 5, shadow: false });
  ctx.restore();
  if (a < 0.98) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const q = ((t * 0.6 + hash(i)) % 1), x = -330 + (hash(i + 3) - 0.5) * 300 + Math.sin(t * 2 + i) * 20, y = -1960 - q * 520; ctx.fillStyle = `rgba(255,230,150,${(1 - a) * (1 - q) * 0.9})`; ctx.beginPath(); ctx.arc(x, y, 5 + hash(i + 9) * 8, 0, 7); ctx.fill(); } ctx.restore(); }
}

// a mass of fire along [x0, x1] standing on yBase, up to h tall: a ragged sheet of tongues, licking and splitting, dark red to white-yellow
// a mass of fire along [x0, x1] standing on yBase, up to h tall: a glowing bed with broad, overlapping tongues of different heights
function fireMass(ctx, x0, x1, yBase, h, t, seed, a) {
  if (a <= 0.01 || h < 5) return;
  const n = Math.max(2, Math.round((x1 - x0) / 75)), sp = (x1 - x0) / n, lean = Math.sin(t * 0.9 + seed) * 0.08 + 0.1;
  { const g = ctx.createLinearGradient(0, yBase, 0, yBase - h * 0.32); g.addColorStop(0, `rgba(255,236,150,${a})`); g.addColorStop(0.6, `rgba(255,150,40,${0.9 * a})`); g.addColorStop(1, `rgba(220,60,16,0)`); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x0 - sp * 0.3, yBase + 4); for (let i = 0; i <= 12; i++) { const q = i / 12; ctx.lineTo(x0 + q * (x1 - x0), yBase - h * 0.3 * (0.6 + 0.4 * Math.sin(t * 6 + i * 2 + seed)) * Math.sin(Math.PI * (0.1 + q * 0.8))); } ctx.lineTo(x1 + sp * 0.3, yBase + 4); ctx.closePath(); ctx.fill(); }
  const order = Array.from({ length: n + 1 }, (_, i) => i).sort((p, q) => hash(p + seed) - hash(q + seed));
  for (const i of order) { const q = i / n, edge = 0.45 + 0.55 * Math.sin(Math.PI * (0.08 + q * 0.84)), hh = h * edge * (0.55 + 0.6 * hash(i * 3 + seed)) * (0.85 + 0.15 * Math.sin(t * 3 + i));
    flame(ctx, x0 + i * sp + Math.sin(t * 4 + i * 1.3 + seed) * sp * 0.12 + hh * lean * 0.3, yBase + 4, hh, sp * (0.62 + 0.3 * hash(i + seed * 5)), t, i * 1.7 + seed, a); }
  for (let i = 0; i < 5; i++) { const c = 0.9 + hash(i + seed) * 0.5, q = ((t + hash(i + seed * 3) * c) % c) / c, x = x0 + hash(i * 7 + seed) * (x1 - x0) + Math.sin(t * 6 + i) * 14 + q * 40, y = yBase - h * (0.75 + q * 0.6); // tongues that break free and rise
    flame(ctx, x, y, 110 * (1 - q), 24 * (1 - q), t, i + seed, a * (1 - q) * 0.9); }
}

function fireOn(ctx, t, burn, ash) { // the chariot on fire (car-local coordinates); regions catch one after another
  if (burn <= 0.01) return;
  const a = c01(burn * 1.6) * (1 - ash * 0.7), top = 1 - sm(c01(ash / 0.8)) * 0.75, on = (d) => c01((burn - d) * 2.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -620 * top - 150, 1400, '255,110,40', 0.45 * a, 0.85); ctx.restore();
  if (ash < 0.6) { fireMass(ctx, -380, 400, -1215 * top - 20 * (1 - top), 360 * on(0.25), t, 3, a * on(0.25)); // the canopy
    fireMass(ctx, -372, -288, -1450 * top, 300 * on(0.4), t, 9, a * on(0.4)); } // the flag pole
  const fall = sm(c01(ash / 0.8)); fireMass(ctx, -400 + fall * 80, 410 - fall * 60, -140 - 440 * (1 - fall), 560 * on(0) * (1 - fall * 0.72), t, 1, a * on(0)); // the body, sinking onto the heap
  fireMass(ctx, -300, 260, -20, 330 * on(0.12) * (1 - ash * 0.4), t, 5, a * on(0.12)); // the wheel
  for (const q of [-290, 110]) if (ash < 0.5) fireMass(ctx, q - 40, q + 40, -700 * top, 300 * on(0.18), t, 7 + q, a * on(0.18)); // pillars
}

function ashHeap(ctx, t, ash) { // what is left: a low heap of grey ash with live embers, a fallen, charred wheel, a bent gold kalash
  const a = c01((ash - 0.25) / 0.6); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,12,10,0.4)'; ctx.beginPath(); ctx.ellipse(20, 10, 640, 70, 0, 0, 7); ctx.fill();
  // the fallen wheel, flat on its side behind the heap
  ctx.save(); ctx.translate(-250, -80); ctx.scale(1, 0.32); ctx.lineWidth = 34; ctx.strokeStyle = '#1e1714'; ctx.beginPath(); ctx.arc(0, 0, 230, 0, 7); ctx.stroke(); ctx.lineWidth = 10; for (let i = 0; i < 12; i++) { const an = i * 0.52; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 40, Math.sin(an) * 40); ctx.lineTo(Math.cos(an) * 220, Math.sin(an) * 220); ctx.stroke(); } ctx.restore();
  const H = new Path2D(); H.moveTo(-600, 20); for (let i = 0; i <= 24; i++) { const q = i / 24, x = -600 + q * 1250, y = -Math.pow(Math.sin(Math.PI * q), 0.8) * (190 + 60 * Math.sin(q * 17)) - 10; H.lineTo(x, y); } H.lineTo(650, 20); H.closePath();
  { const g = ctx.createLinearGradient(0, -260, 0, 20); g.addColorStop(0, '#8d8580'); g.addColorStop(0.5, '#5a524e'); g.addColorStop(1, '#2c2522'); ctx.fillStyle = g; ctx.fill(H); ctx.save(); ctx.clip(H);
    for (let i = 0; i < 60; i++) { const x = -580 + hash(i) * 1200, y = -220 + hash(i + 7) * 230, f = 0.5 + 0.5 * Math.sin(t * (2 + hash(i + 3) * 3) + i); ctx.fillStyle = i % 3 ? `rgba(255,${90 + 80 * f | 0},30,${0.35 + 0.55 * f})` : 'rgba(40,32,30,0.6)'; ctx.beginPath(); ctx.ellipse(x, y, 6 + hash(i + 2) * 14, 3 + hash(i + 5) * 6, hash(i) * 3, 0, 7); ctx.fill(); }
    ctx.restore(); }
  for (let i = 0; i < 6; i++) { const x = -420 + i * 160 + hash(i) * 40; ctx.strokeStyle = '#1a1412'; ctx.lineWidth = 14 + hash(i + 2) * 10; ctx.beginPath(); ctx.moveTo(x, -90); ctx.lineTo(x + (hash(i + 4) - 0.5) * 160, -190 - hash(i + 1) * 120); ctx.stroke(); } // charred beams
  ctx.fillStyle = goldG(ctx, 120, 190, 0.45); ctx.beginPath(); ctx.ellipse(160, -170, 30, 22, 0.6, 0, 7); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -100, 620, '255,110,40', 0.32 * (0.8 + 0.2 * Math.sin(t * 3)), 0.5); ctx.restore();
  ctx.restore();
}

function palmFlag(ctx, t, wind) { // Bhishma's banner: a white pennant and, on top of the pole, a golden palm tree with five stars (tala-dhvaja)
  const w = (q) => Math.sin(t * (2.2 + wind * 4) - q * 4.5) * (10 + wind * 26) * q, F = new Path2D(); F.moveTo(-322, -1800);
  for (let i = 1; i <= 14; i++) { const q = i / 14; F.lineTo(-322 + q * 340, -1800 + q * 60 + w(q)); } for (let i = 14; i >= 0; i--) { const q = i / 14; F.lineTo(-322 + q * 340, -1600 - q * 80 + w(q)); } F.closePath();
  ctx.fillStyle = '#f4efe2'; ctx.fill(F); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 8; ctx.stroke(F);
  ctx.save(); ctx.translate(-330, -1930); ctx.lineCap = 'round';
  ctx.strokeStyle = goldG(ctx, -14, 14); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -90, 0, -180); ctx.stroke();
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36, L = 150 - Math.abs(i - 4) * 10, sw = Math.sin(t * 1.6 + i) * 0.04; ctx.strokeStyle = goldG(ctx, -L, L); ctx.lineWidth = 16 - Math.abs(i - 4);
    ctx.beginPath(); ctx.moveTo(0, -180); ctx.quadraticCurveTo(Math.cos(a + sw) * L * 0.6, -180 + Math.sin(a + sw) * L * 0.6 - 30, Math.cos(a + sw + 0.3 * Math.sign(i - 4)) * L, -180 + Math.sin(a + sw + 0.4 * Math.sign(i - 4)) * L + 40); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.62, x = Math.cos(a) * 200, y = -200 + Math.sin(a) * 160, f = 0.7 + 0.3 * Math.sin(t * 3 + i); ctx.fillStyle = `rgba(255,248,214,${f})`; ctx.beginPath();
    for (let j = 0; j < 10; j++) { const r = j % 2 ? 7 : 18, b = (j * Math.PI) / 5 - Math.PI / 2; ctx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } ctx.fill(); }
  ctx.restore();
}

function foeCar(ctx, t, lt, F, wind) { // Bhishma's chariot, drawn as Arjun's mirrored: it faces left, toward Arjun
  const X = ev(F.x, lt, 1400);
  ctx.save(); ctx.translate(X, Math.sin(t * 9 + 1) * 5); ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(20,10,8,0.35)'; ctx.beginPath(); ctx.ellipse(400, 6, 900, 46, 0, 0, 7); ctx.fill();
  car(ctx, t, { dk: 0, wind, glowK: 0, yoke: true, wr: t * 5 }); palmFlag(ctx, t, wind);
  horse(ctx, 980, -10, 1.25, 1, t, 0.6, 0.9); horse(ctx, 1150, 30, 1.32, 1, t, 2.2, 0.9);
  ctx.restore();
}

function volley(ctx, t, k, x0, x1) { // glowing arrows from Bhishma's car (x0) arriving at Arjun's (x1), each breaking in sparks
  if (k <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const period = 0.85 + hash(i) * 0.4, ph = ((t + hash(i + 9) * 3) % period) / period, y0 = -1000 - hash(i + 2) * 260, y1 = -560 - hash(i + 4) * 420, ax = x0 - 120, bx = x1 + 120 + hash(i + 6) * 260;
    if (ph < 0.7) { const q = ph / 0.7, x = ax + (bx - ax) * q, y = y0 + (y1 - y0) * q - Math.sin(Math.PI * q) * 160, dx = bx - ax, dy = (y1 - y0) - Math.cos(Math.PI * q) * 160 * Math.PI, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, L = 300;
      const g = ctx.createLinearGradient(x - ux * L, y - uy * L, x, y); g.addColorStop(0, 'rgba(255,200,90,0)'); g.addColorStop(1, `rgba(255,248,214,${k})`);
      ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x - ux * L, y - uy * L); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,240,${k})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - ux * 90, y - uy * 90); ctx.lineTo(x + ux * 26, y + uy * 26); ctx.stroke();
      glow(ctx, x, y, 90, '255,214,130', 0.8 * k);
    } else { const q = (ph - 0.7) / 0.3; glow(ctx, bx, y1, 120 + 160 * q, '255,200,120', 0.85 * k * (1 - q));
      for (let j = 0; j < 10; j++) { const a2 = (j / 10) * 6.28 + i, r = 20 + 200 * q; ctx.fillStyle = `rgba(255,230,150,${k * (1 - q)})`; ctx.beginPath(); ctx.arc(bx + Math.cos(a2) * r, y1 + Math.sin(a2) * r * 0.8, 6 * (1 - q) + 2, 0, 7); ctx.fill(); } }
  }
  ctx.restore();
}

function shieldDome(ctx, t, k, cy) { // a dome of golden light over the chariot, centred at (0, cy)
  if (k <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = 1150, sq = 0.92, p = 1 + 0.015 * Math.sin(t * 3);
  ctx.translate(0, cy); ctx.scale(p, p * sq);
  const g = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R); g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(0.85, `rgba(255,214,110,${0.18 * k})`); g.addColorStop(0.97, `rgba(255,236,170,${0.55 * k})`); g.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  ctx.strokeStyle = `rgba(255,244,200,${0.5 * k})`; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const an = t * 0.25 + i * 0.7; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, R * (0.25 + 0.75 * Math.abs(Math.sin(an))), 0, Math.PI, 2 * Math.PI); ctx.stroke(); }
  for (let i = 0; i < 40; i++) { const an = Math.PI + hash(i) * Math.PI, f = 0.5 + 0.5 * Math.sin(t * 4 + i * 2); ctx.fillStyle = `rgba(255,250,220,${0.7 * k * f})`; ctx.beginPath(); ctx.arc(Math.cos(an) * R * 0.97, Math.sin(an) * R * 0.97, 5 + 5 * f, 0, 7); ctx.fill(); }
  ctx.restore();
}

function astraVolley(ctx, t, k, cy) { // divine arrows of fire from both sides; each breaks on the shield in a ring of sparks
  if (k <= 0.01) return;
  const R = 1150 * 0.97, period = 1.15;
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, ph = ((t + hash(i) * period * 3) % period) / period, th = Math.PI * (side > 0 ? 1.55 + hash(i + 2) * 0.35 : 1.1 + hash(i + 2) * 0.35);
    const ix = Math.cos(th) * R, hy = cy + Math.sin(th) * R * 0.92, sx = side * 1600, sy = hy - 600 - hash(i + 5) * 500; // from far off to a point on the dome
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (ph < 0.62) { const q = ph / 0.62, x = sx + (ix - sx) * q, y = sy + (hy - sy) * q, dx = ix - sx, dy = hy - sy, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, L = 520;
      const g = ctx.createLinearGradient(x - ux * L, y - uy * L, x, y); g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(0.7, `rgba(255,150,40,${0.6 * k})`); g.addColorStop(1, `rgba(255,250,210,${k})`);
      ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(x - ux * L, y - uy * L); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = `rgba(255,255,235,${k})`; ctx.beginPath(); ctx.moveTo(x - ux * 160, y - uy * 160); ctx.lineTo(x, y); ctx.stroke();
      glow(ctx, x, y, 200, '255,200,110', 0.9 * k); flame(ctx, x, y + 20, 70, 26, t * 2, i, k);
    } else { const q = (ph - 0.62) / 0.38; glow(ctx, ix, hy, 260 + 200 * q, '255,226,150', 0.9 * k * (1 - q));
      for (let j = 0; j < 14; j++) { const a2 = (j / 14) * 6.28 + i, r = 40 + 320 * q; ctx.fillStyle = `rgba(255,${200 + 50 * hash(j) | 0},120,${k * (1 - q)})`; ctx.beginPath(); ctx.arc(ix + Math.cos(a2) * r, hy + Math.sin(a2) * r * 0.8, 9 * (1 - q) + 2, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
}

export function rathbhumi(ctx, layer, t, o = {}) {
  const k = c01(o.calm || 0), lt = o.lt ?? t, R = o.rath || {}, X = ev(R.x, lt, 0), wind = 0.45 - k * 0.3;
  const burn = c01(ev(R.burn, lt, 0)), ash = c01(ev(R.ash, lt, 0)), smoke = 1 - k * 0.8;
  if (layer === 'far') {
    const g = ctx.createLinearGradient(0, -2700, 0, -250); for (const [q, a, b] of [[0, '#2c1436', '#6a4a7a'], [0.35, '#7a2e3c', '#d8865a'], [0.65, '#d4603c', '#ffc27a'], [0.88, '#f8a050', '#ffe0a0'], [1, '#ffc87a', '#fff0c0']]) g.addColorStop(q, mx(a, b, k)); ctx.fillStyle = g; ctx.fillRect(-3600, -3400, 7200, 3500);
    const sx = -380, sy = -520 - k * 260; glow(ctx, sx, sy, 1500, '255,190,120', 0.55, 1); glow(ctx, sx, sy, 420, '255,236,190', 0.9, 1); ctx.fillStyle = mx('#ffd690', '#fff6d8', k); ctx.beginPath(); ctx.arc(sx, sy, 150, 0, 7); ctx.fill();
    for (let b = 0; b < 6; b++) { const cx = ((hash(b + 5) * 3400 + t * (14 + b * 5)) % 3400) - 1700, cy = -2200 + b * 230; for (let i = 0; i < 9; i++) { const q = i / 8 - 0.5; puff(ctx, cx + q * 1100, cy + Math.sin(i * 2 + b) * 40, (220 + hash(b * 9 + i) * 200) * (1 - Math.abs(q) * 0.7), mx('#e88a6a', '#ffe2c0', k, 0.4), mx('#7a3848', '#f0b08a', k, 0.3), 0.32); } }
    for (const [i, a, b, base, amp] of [[0, '#7a3a44', '#d89a7a', -560, 220], [1, '#5a2a3a', '#b07a62', -430, 150], [2, '#3e1e2e', '#8a5a48', -330, 90]]) { const q = ctx.createLinearGradient(0, base - amp, 0, -220); q.addColorStop(0, mx(a, b, k)); q.addColorStop(1, mx('#a85a48', '#f2c08a', k)); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(-3600, 0); for (let x = -3600; x <= 3600; x += 40) ctx.lineTo(x, base - amp * (0.5 + 0.3 * Math.sin(x * 0.0021 + i * 2) + 0.15 * Math.sin(x * 0.0067 + i * 5))); ctx.lineTo(3600, 0); ctx.closePath(); ctx.fill(); }
    // smoke rising from the quiet battlefield, far away
    for (let s = 0; s < 6; s++) { const bx = -1700 + s * 640 + hash(s) * 200; for (let i = 0; i < 9; i++) { const q = ((t * 0.05 + i / 9) % 1); puff(ctx, bx + q * 260 + Math.sin(q * 6 + s) * 60, -320 - q * 1500, 80 + q * 260, `rgba(70,50,60,${0.32 * (1 - q) * smoke})`, `rgba(60,40,50,${0.22 * (1 - q) * smoke})`, 0.8); } }
    // broken chariots, fallen banners and spears on the horizon
    const sil = mx('#2a1420', '#6a3e30', k);
    for (let i = 0; i < 12; i++) { const x = -1900 + i * 330 + hash(i) * 120; ctx.fillStyle = sil; ctx.strokeStyle = sil; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, -282, 40, 0, 7); ctx.stroke(); ctx.fillRect(x - 60, -330, 110, 26); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 40, -320); ctx.lineTo(x + 40 + (hash(i + 3) - 0.5) * 140, -420 - hash(i + 4) * 90); ctx.stroke();
      if (i % 3 === 0) { ctx.fillStyle = mx('#6a1a22', '#b8322c', k, 0.9); ctx.beginPath(); ctx.moveTo(x + 40 + (hash(i + 3) - 0.5) * 140, -420 - hash(i + 4) * 90); ctx.lineTo(x + 100, -400); ctx.lineTo(x + 50, -380); ctx.closePath(); ctx.fill(); } }
    for (let i = 0; i < 70; i++) { const x = -1900 + i * 56 + hash(i + 40) * 30; ctx.strokeStyle = sil; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -262); ctx.lineTo(x + (hash(i) - 0.5) * 40, -320 - hash(i + 3) * 40); ctx.stroke(); }
    const hz = ctx.createLinearGradient(0, -520, 0, -240); hz.addColorStop(0, mx('#f08a5a', '#ffd9a0', k, 0)); hz.addColorStop(1, mx('#f0a070', '#ffe0b0', k, 0.7)); ctx.fillStyle = hz; ctx.fillRect(-3600, -520, 7200, 290);
    // birds going home
    ctx.strokeStyle = 'rgba(50,25,30,0.7)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const bx = -1200 + ((hash(i) * 2400 + t * (40 + i * 7)) % 2600), by = -1500 - hash(i + 3) * 500, w = 20 + hash(i + 8) * 10, q = Math.sin(t * 6 + i * 2) * 9; ctx.beginPath(); ctx.moveTo(bx - w, by + q); ctx.quadraticCurveTo(bx - w * 0.4, by - 8, bx, by); ctx.quadraticCurveTo(bx + w * 0.4, by - 8, bx + w, by + q); ctx.stroke(); }
  } else if (layer === 'bg') {
    const g = ctx.createLinearGradient(0, -280, 0, 0); g.addColorStop(0, mx('#8a4a3c', '#e0a878', k)); g.addColorStop(1, mx('#5e3428', '#c08c5a', k)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-3200, 200); for (let x = -3200; x <= 3200; x += 60) ctx.lineTo(x, -258 + Math.sin(x * 0.004) * 14); ctx.lineTo(3200, 200); ctx.closePath(); ctx.fill();
    if (!R.horses) { ctx.save(); ctx.globalAlpha = 0.85; horse(ctx, -1350, -150, 0.5, 0.7 + k * 0.3, t, 0.4, 0.05); horse(ctx, -1080, -130, 0.52, 0.75 + k * 0.25, t, 2.1, 0.05); ctx.restore(); } // the four white horses, unyoked, resting
    for (let i = 0; i < 8; i++) { const x = -1500 + i * 420 + hash(i + 60) * 150, y = -200 + hash(i + 61) * 120; ctx.strokeStyle = mx('#3a2018', '#7a4a2c', k); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y - 90); ctx.stroke(); ctx.fillStyle = mx('#4a2a1e', '#8a5a34', k); ctx.beginPath(); ctx.ellipse(x - 60, y + 6, 46, 16, 0.2, 0, 7); ctx.fill(); }
  } else if (layer === 'mid') {
    const g = ctx.createLinearGradient(0, -60, 0, 1200); g.addColorStop(0, mx('#9a5a3c', '#dba868', k)); g.addColorStop(0.2, mx('#7a4430', '#c08a50', k)); g.addColorStop(1, mx('#3a2018', '#7a4d28', k)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-3200, 1800); for (let x = -3200; x <= 3200; x += 50) ctx.lineTo(x, -52 + Math.sin(x * 0.006) * 8); ctx.lineTo(3200, 1800); ctx.closePath(); ctx.fill();
    for (const q of [130, 210]) { ctx.strokeStyle = mx('#4a2818', '#7a4a24', k, 0.4); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-1700, q); ctx.bezierCurveTo(-500, q - 40, 400, q + 30, 1700, q - 20); ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const x = -1500 + hash(i + 20) * 3000, y = -30 + hash(i + 21) * 560; ctx.strokeStyle = mx('#3a2016', '#6a4024', k); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (hash(i) - 0.5) * 50, y - 70 - hash(i + 2) * 40); ctx.stroke(); ctx.fillStyle = mx('#e8e0d0', '#fff6e0', k); ctx.beginPath(); ctx.moveTo(x + (hash(i) - 0.5) * 50, y - 70 - hash(i + 2) * 40); ctx.lineTo(x + (hash(i) - 0.5) * 50 - 8, y - 92 - hash(i + 2) * 40); ctx.lineTo(x + (hash(i) - 0.5) * 50 + 8, y - 92 - hash(i + 2) * 40); ctx.fill(); } // spent arrows in the earth
    for (let i = 0; i < 40; i++) { const x = -1600 + i * 82 + hash(i) * 50, y = -20 + hash(i + 7) * 360, h = 22 + hash(i + 5) * 30; for (let j = 0; j < 4; j++) { const ln = (j - 1.5) * 7 + (16 + Math.sin(t * 3 + i) * 8) * wind; ctx.strokeStyle = j % 2 ? mx('#6a5a2a', '#a9a94e', k) : mx('#4a3a1e', '#6f7f36', k); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + (j - 2) * 3, y); ctx.quadraticCurveTo(x + ln * 0.3, y - h * 0.6, x + ln, y - h); ctx.stroke(); } }
    if (R.none) { if (R.halo) haloAt(ctx, t, lt, R.halo); return; }
    const han = c01(ev(R.han, lt, 1)), hanGlow = c01(ev(R.hanGlow, lt, 0)), shield = c01(ev(R.shield, lt, 0)), astras = c01(ev(R.astras, lt, 0)), glowK = c01(ev(R.glow, lt, 0));
    const run = R.horses ? 1 : 0, bob = run ? Math.sin(t * 9) * 6 : 0, dk = c01(burn * 1.15 - 0.1) * 0.85 + ash * 0.15;
    const trem = R.tremble ? ev(R.tremble, lt, 0) * (Math.sin(t * 47) * 0.7 + Math.sin(t * 31) * 0.3) : 0;
    if (R.foe) foeCar(ctx, t, lt, R.foe, wind);
    if (R.gwheel) { const a = c01(ev(R.gwheel.a, lt, 1)); if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; ctx.translate(ev(R.gwheel.x, lt, 0), -60); ctx.scale(7.2, 7.2 * 0.5); brokenWheel(ctx, 0, 0, 31, 0.6); ctx.restore(); } }
    ctx.save(); ctx.translate(X + trem, bob);
    ctx.fillStyle = 'rgba(20,10,8,0.35)'; ctx.beginPath(); ctx.ellipse(40, 6, 560, 46, 0, 0, 7); ctx.fill();
    if (glowK > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, -900, 1300, '255,214,120', 0.35 * glowK, 1); ctx.restore(); }
    if (ash < 0.999) {
      const L = offLayer(ctx); const fall = sm(c01(ash / 0.8));
      L.save(); L.translate(0, 0); L.transform(1, 0, 0.12 * fall, 1 - 0.75 * fall, 0, 0); // the car sags and folds down onto the ground
      car(L, t, { dk: 0, wind, glowK, yoke: !!R.horses, wr: run ? t * 5 : 0 }); banner(L, t, wind, 0); if (fall < 0.05) hanumanOnFlag(L, t, lt, han, hanGlow, 0);
      L.restore();
      if (dk > 0.01) { L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-atop'; L.fillStyle = `rgba(28,18,14,${dk})`; L.fillRect(0, 0, OFF.width, OFF.height); L.restore(); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - c01((ash - 0.45) / 0.45); ctx.drawImage(OFF, 0, 0); ctx.restore();
      if (fall < 0.05 && dk > 0.01) hanumanOnFlag(ctx, t, lt, han, hanGlow, 0); // he is never charred
    }
    ashHeap(ctx, t, ash);
    fireOn(ctx, t, burn, ash);
    if (run) { horse(ctx, 980, -10, 1.25, 1, t, 0, 0.9); horse(ctx, 1150, 30, 1.32, 1, t, 1.7, 0.9); }
    shieldDome(ctx, t, shield, -560); astraVolley(ctx, t, astras, -560);
    ctx.restore();
    if (R.foe && R.volley) volley(ctx, t, c01(ev(R.volley, lt, 0)), ev(R.foe.x, lt, 1400), X);
    if (R.halo) haloAt(ctx, t, lt, R.halo);
  } else if (layer === 'over') {
    // fire light on everyone in front, embers and smoke going up, golden motes in the calm light
    const lit = burn * (1 - ash * 0.6);
    if (lit > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, X, -600, 1600, '255,120,50', 0.16 * lit, 0.8); ctx.restore(); }
    const em = Math.max(c01(lit * 2.2), ash * 0.7); if (em > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const c = 2.2 + hash(i) * 2.4, q = ((t + hash(i + 50) * c) % c) / c, x = X - 600 + hash(i + 60) * 1200 + Math.sin(q * 9 + i) * 90 + q * 260, y = -200 - q * 1900; ctx.fillStyle = `rgba(255,${150 + 90 * hash(i) | 0},60,${em * (1 - q) * 0.95})`; ctx.beginPath(); ctx.arc(x, y, 3 + hash(i + 3) * 6, 0, 7); ctx.fill(); } ctx.restore();
      for (let i = 0; i < 12; i++) { const q = ((t * 0.12 + i / 12) % 1); puff(ctx, X - 100 + q * 500 + Math.sin(q * 5 + i) * 120, -900 * (1 - ash * 0.7) - q * 1800, 160 + q * 420, `rgba(60,44,46,${0.42 * em * (1 - q)})`, `rgba(40,30,34,${0.3 * em * (1 - q)})`, 0.8); } }
    const gold = Math.max(k, c01(ev(R.glow, lt, 0)), c01(ev(R.shield, lt, 0)) * 0.7, R.halo ? c01(ev(R.halo.a, lt, 0)) : 0);
    if (gold > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const c = 5 + hash(i) * 4, q = ((t + hash(i + 70) * c) % c) / c, x = -900 + hash(i + 80) * 1800 + Math.sin(q * 6 + i) * 70, y = -200 - q * 1700; ctx.fillStyle = `rgba(255,226,150,${gold * Math.sin(q * Math.PI) * 0.8})`; ctx.beginPath(); ctx.arc(x, y, 3 + hash(i + 4) * 5, 0, 7); ctx.fill(); } ctx.restore(); }
    if (o.petals) for (let i = 0; i < o.petals * 30; i++) { const c = 4.5 + hash(i) * 3, q = ((t + hash(i + 50) * c) % c) / c, x = -900 + hash(i + 60) * 1800 + Math.sin(q * 7 + i) * 60, y = -1700 + q * 1800; ctx.save(); ctx.translate(x, y); ctx.rotate(q * 12 + i * 2); ctx.scale(1, 0.55 + 0.4 * Math.sin(q * 20 + i)); ctx.fillStyle = ['#ff9a1f', '#ffc83d', '#f2701f', '#fff0c8'][i % 4]; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-4, -13, 14, -5); ctx.quadraticCurveTo(13, 9, -14, 0); ctx.fill(); ctx.restore(); }
  } else if (layer === 'fg') {
    for (let i = 0; i < 22; i++) { const x = -900 + i * 86 + hash(i + 80) * 40, h = 120 + hash(i + 81) * 170, ln = (24 + Math.sin(t * 3 + i) * 12) * wind + (hash(i) - 0.5) * 50; ctx.beginPath(); ctx.moveTo(x - 9, 720); ctx.quadraticCurveTo(x + ln * 0.3, 720 - h * 0.6, x + ln, 720 - h); ctx.quadraticCurveTo(x + ln * 0.4 + 9, 720 - h * 0.5, x + 9, 720); ctx.closePath(); ctx.fillStyle = mx('#2a1810', i % 2 ? '#4a4a1e' : '#6a5a24', k, 0.92); ctx.fill(); }
    for (const [x, a] of [[-620, -0.5], [560, 0.4]]) { ctx.strokeStyle = mx('#2a160e', '#5a3a1c', k); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + Math.sin(a) * 420, 720 - Math.cos(a) * 420); ctx.stroke(); }
  }
}

function haloAt(ctx, t, lt, h) { // the same golden light as the shield, now round one person
  const a = c01(ev(h.a, lt, 0)); if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = (h.r || 520) * (1 + 0.03 * Math.sin(t * 2));
  glow(ctx, h.x || 0, h.y ?? -600, r, '255,214,120', 0.5 * a, 1);
  ctx.strokeStyle = `rgba(255,240,190,${0.45 * a})`; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(h.x || 0, h.y ?? -600, r * (0.7 + i * 0.1), r * (0.78 + i * 0.1), 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
  ctx.restore();
}
