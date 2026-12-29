import { phone as wetPhone } from './bathroom.js';
import { chimta } from './cooker.js';
import { Steam, puff, emit, emitSpot, WaterDrip, WaterDrop, WaterDropletCluster, WaterPuddle, WaterRipple, WaterSplash, WaterStream, WaterSurface } from '../fx/index.js';
// Props that matter to the gag: drawn large and readable (RULES 9). Origin = where the hand holds it.

const hashp = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function roundRect(ctx, x, y, w, hgt, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + hgt, r);
  ctx.arcTo(x + w, y + hgt, x, y + hgt, r);
  ctx.arcTo(x, y + hgt, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// rounded label with an optional drawn icon; returns its width
export function pill(ctx, x, y, text, { bg = 'rgba(15,12,30,0.78)', fg = '#fff', size = 34, align = 'left', icon = null } = {}) {
  ctx.font = `900 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + size * 1.1 + (icon ? size * 1.2 : 0), hh = size * 1.55;
  const x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  roundRect(ctx, x0, y - hh / 2, w, hh, hh / 2); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke();
  let tx = x0 + size * 0.55;
  if (icon) { icon(tx + size * 0.45, y, size * 0.45); tx += size * 1.2; }
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, tx, y + 2);
  return w;
}

let LIGHT = null, LIT = false; // LIGHT: soft light over the whole prop, from the upper left (CinematicFX on)
export function setPropLight(on) { LIT = on; }
function inkFill(ctx, fill, ink, lw) {
  ctx.fillStyle = fill; ctx.fill(); if (LIGHT) { ctx.fillStyle = LIGHT; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
}

function screenText(ctx, text, x, y, w, size, color = '#1d1b2a') {
  const lines = String(text || '').split('\n');
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    let s = size;
    ctx.font = `800 ${s}px ${FONT}`;
    while (ctx.measureText(ln).width > w * 0.9 && s > 4) { s *= 0.9; ctx.font = `800 ${s}px ${FONT}`; }
    if (/incorrect|wrong|no wi-?fi/i.test(ln)) ctx.fillStyle = '#e63946';
    else if (/connected|✓/i.test(ln)) ctx.fillStyle = '#2a9d8f';
    else ctx.fillStyle = color;
    ctx.fillText(ln, x, y + (i - (lines.length - 1) / 2) * size * 1.25);
  });
}

export let FONT = '"Baloo 2", "Arial Rounded MT Bold", "Arial Black", sans-serif';
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui']);
// "Baloo 2, Arial Black, sans-serif" → '"Baloo 2", "Arial Black", sans-serif' (unquoted names with digits are invalid CSS)
export function cssFont(f) {
  return String(f || 'sans-serif').split(',').map((x) => x.trim()).filter(Boolean)
    .map((x) => (/^["']/.test(x) || GENERIC.has(x) ? x : `"${x}"`)).join(', ');
}
export function setFont(f) { FONT = cssFont(f); }

// size: overall height in px of the prop at this zoom; t: seconds for little animations
// small flame tongues for props (a burning kadhai in a hand or a macro)
function miniFlames(ctx, x, y, w, hgt, t) {
  if (hgt <= 0) return;
  const n = 7;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(x, y - hgt * 0.4, 2, x, y - hgt * 0.4, Math.max(w, hgt) * 0.8);
  gl.addColorStop(0, 'rgba(255,170,60,0.45)'); gl.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = gl; ctx.fillRect(x - w * 1.5, y - hgt * 1.6, w * 3, hgt * 2);
  ctx.restore();
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, cx = x - w / 2 + u * w, edge = Math.sin(u * Math.PI);
    const th = hgt * (0.4 + 0.6 * edge) * (0.8 + 0.2 * Math.sin(t * 9 + i * 2.1)) * (pass ? 0.6 : 1), tw = (w / n) * (pass ? 0.7 : 1.1), sw = Math.sin(t * 5 + i) * th * 0.15;
    const g = ctx.createLinearGradient(0, y, 0, y - th);
    if (pass) { g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffe066'); g.addColorStop(1, 'rgba(255,170,40,0)'); } else { g.addColorStop(0, '#ffb703'); g.addColorStop(0.5, '#fb8500'); g.addColorStop(1, 'rgba(230,57,70,0)'); }
    ctx.beginPath(); ctx.moveTo(cx - tw, y); ctx.quadraticCurveTo(cx - tw * 0.6 + sw, y - th * 0.6, cx + sw, y - th); ctx.quadraticCurveTo(cx + tw * 0.6 + sw, y - th * 0.6, cx + tw, y); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); emit(ctx, (m) => { m.globalAlpha = 0.3; m.fillStyle = '#fff'; m.beginPath(); m.moveTo(cx - tw, y); m.quadraticCurveTo(cx - tw * 0.6 + sw, y - th * 0.6, cx + sw, y - th * 0.85); m.quadraticCurveTo(cx + tw * 0.6 + sw, y - th * 0.6, cx + tw, y); m.fill(); });
  }
}

// an open hand seen from above, palm up, wrist toward the bottom (macro shots of the burn paheli)
function openHand(ctx, x, y, s, fill, ink, lw, burn = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.strokeStyle = ink; ctx.lineWidth = s * 0.36 + lw * 2; ctx.beginPath(); ctx.moveTo(0, s * 1.3); ctx.lineTo(0, s * 0.45); ctx.stroke();
  ctx.strokeStyle = '#2e8b57'; ctx.lineWidth = s * 0.36; ctx.stroke();                                    // green sleeve (Chhotu's tee)
  const fingers = [[-0.27, -0.62, 0.12], [-0.09, -0.74, 0.0], [0.09, -0.72, 0.0], [0.26, -0.6, -0.12]];
  for (const [fx, fy, r] of fingers) {
    ctx.save(); ctx.rotate(r);
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.15 + lw * 2; ctx.beginPath(); ctx.moveTo(fx * s, -s * 0.1); ctx.lineTo(fx * s, fy * s); ctx.stroke();
    ctx.strokeStyle = fill; ctx.lineWidth = s * 0.15; ctx.stroke(); ctx.restore();
  }
  ctx.strokeStyle = ink; ctx.lineWidth = s * 0.16 + lw * 2; ctx.beginPath(); ctx.moveTo(-s * 0.28, s * 0.15); ctx.lineTo(-s * 0.55, -s * 0.18); ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = s * 0.16; ctx.stroke();                                           // thumb
  ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.36, s * 0.4, 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
  if (burn > 0) { // the burn: an angry red patch on the palm
    ctx.save(); ctx.globalAlpha = Math.min(1, burn) * 0.75;
    const g = ctx.createRadialGradient(s * 0.05, 0, 0, s * 0.05, 0, s * 0.38); g.addColorStop(0, '#e0242a'); g.addColorStop(1, 'rgba(255,90,72,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s * 0.05, 0, s * 0.42, s * 0.36, 0.2, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

const steam = (ctx, x, y, s, t, n = 4, alpha = 0.8) => Steam(ctx, { x, y, w: s * 0.13 * n, h: s * 0.95, density: n / 4, alpha: alpha * 0.85, speed: 1.15, seed: n, t });

function macroLabel(ctx, text, s, color = '#ffd23f', y = -0.62, size = 0.09) {
  ctx.fillStyle = color; ctx.font = `900 ${s * size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
  ctx.strokeText(text, 0, s * y); ctx.fillText(text, 0, s * y);
}

export function drawProp(ctx, kind, o = {}) {
  const before = LIGHT; if (LIT) { const s = o.size || 60, g = ctx.createLinearGradient(-s * 0.45, -s * 0.5, s * 0.45, s * 0.5); g.addColorStop(0, 'rgba(255,250,232,0.24)'); g.addColorStop(0.45, 'rgba(255,250,232,0)'); g.addColorStop(1, 'rgba(30,14,52,0.24)'); LIGHT = g; }
  try { propShape(ctx, kind, o); } finally { LIGHT = before; }
}
function propShape(ctx, kind, { size = 60, text = '', t = 0, ink = '#1f1a2e', lw = 4, accent = '#4ea8de' } = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const s = size;
  switch (kind) {
    case 'bat': { // cricket bat hanging from the fist (text 'up': held upright): grip, shoulders, blade with a red mark where the ball hit
      ctx.save(); ctx.translate(-s * 0.1, s * 0.3); ctx.rotate(text === 'up' ? Math.PI + 0.16 : -0.1); ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.roundRect(-s * 0.13, -s * 0.85, s * 0.26, s * 2.0, s * 0.1); ctx.fillStyle = '#d23a3f'; ctx.fill(); ctx.stroke(); ctx.lineWidth = lw * 0.7; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.13, -s * 0.7 + i * s * 0.2); ctx.lineTo(s * 0.13, -s * 0.62 + i * s * 0.2); ctx.stroke(); }
      ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-s * 0.13, s * 1.1); ctx.quadraticCurveTo(-s * 0.4, s * 1.2, -s * 0.4, s * 1.55); ctx.lineTo(-s * 0.42, s * 4.0); ctx.quadraticCurveTo(-s * 0.4, s * 4.3, 0, s * 4.32); ctx.quadraticCurveTo(s * 0.4, s * 4.3, s * 0.42, s * 4.0); ctx.lineTo(s * 0.4, s * 1.55); ctx.quadraticCurveTo(s * 0.4, s * 1.2, s * 0.13, s * 1.1); ctx.closePath();
      { const q = ctx.createLinearGradient(-s * 0.42, 0, s * 0.42, 0); q.addColorStop(0, '#f6dca6'); q.addColorStop(0.45, '#eac583'); q.addColorStop(1, '#b98a4c'); ctx.fillStyle = q; } ctx.fill(); ctx.stroke(); ctx.lineWidth = lw * 0.5; ctx.strokeStyle = 'rgba(120,70,30,0.45)'; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.14, s * 1.5); ctx.lineTo(i * s * 0.15, s * 4.15); ctx.stroke(); }
      ctx.fillStyle = '#2f6fd0'; ctx.fillRect(-s * 0.3, s * 1.75, s * 0.6, s * 0.5); ctx.fillStyle = 'rgba(200,40,45,0.6)'; ctx.beginPath(); ctx.ellipse(s * 0.05, s * 3.3, s * 0.16, s * 0.2, 0, 0, 7); ctx.fill(); ctx.restore(); break; }
    case 'chimta': ctx.save(); ctx.translate(0, s * 0.8); ctx.rotate(-Math.PI / 2 + 0.16); chimta(ctx, s * 3.1, 0.75, s * 0.018); ctx.restore(); break;
    case 'wetphone': wetPhone(ctx, 0, 0, s / 190, 0.12, t, 1, { blink: true }); { const a = 0.12, b = s * 0.84; WaterDrip(ctx, { x: -Math.sin(a) * b, y: Math.cos(a) * b, width: s * 0.5, count: 3, size: s * 0.06, period: 1.1, gravity: s * 14, seed: 6, t }); } break; // dripping, blinking
    case 'flute': { // bamboo bansuri, held at the right fist, hanging down at the side
      ctx.rotate(-1.38);
      roundRect(ctx, -s * 2.15, -s * 0.11, s * 2.3, s * 0.22, s * 0.1); inkFill(ctx, '#d9a441', ink, lw);
      ctx.fillStyle = '#7a4a12'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-s * 1.7 + i * s * 0.28, 0, s * 0.045, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#c4553f'; ctx.fillRect(-s * 2.1, -s * 0.11, s * 0.08, s * 0.22); ctx.fillRect(s * 0.04, -s * 0.11, s * 0.08, s * 0.22);
      break;
    }
    case 'dhanush': { // Gandiva, held upright at the middle of the grip, string toward the archer
      ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.quadraticCurveTo(-s * 0.75, 0, 0, s * 1.25); ctx.lineWidth = s * 0.16; ctx.strokeStyle = '#6b4423'; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = lw * 0.8; ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.quadraticCurveTo(-s * 0.75, 0, 0, s * 1.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.lineTo(s * 0.35, 0); ctx.lineTo(0, s * 1.25); ctx.lineWidth = 2; ctx.strokeStyle = '#efe6cf'; ctx.stroke();
      ctx.fillStyle = '#ffc83d'; ctx.fillRect(-s * 0.12, -s * 0.18, s * 0.2, s * 0.36);
      break;
    }
    case 'birdeye': { // macro: a bird on a branch, its eye a glowing target, an arrow flying in (time-driven: t = local time)
      const k = Math.max(0, Math.min(1, (t - 0.5) / 0.9));
      // branch with leaves
      const bg = ctx.createLinearGradient(0, s * 0.4, 0, s * 0.68); bg.addColorStop(0, '#a9713e'); bg.addColorStop(1, '#3d2210');
      ctx.beginPath(); ctx.moveTo(-s * 1.4, s * 0.62); ctx.quadraticCurveTo(0, s * 0.45, s * 1.4, s * 0.68); ctx.lineWidth = s * 0.15; ctx.strokeStyle = bg; ctx.stroke();
      for (let i = 0; i < 9; i++) { const lx = s * (-1.2 + i * 0.3), up = i % 2 ? 1 : -1; ctx.save(); ctx.translate(lx, s * 0.56); ctx.rotate(up * 0.9 + Math.sin(t * 2 + i) * 0.08); ctx.fillStyle = i % 3 ? '#5f8a35' : '#88a845'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.09, -up * s * 0.12, 0, -up * s * 0.28); ctx.quadraticCurveTo(-s * 0.09, -up * s * 0.12, 0, 0); ctx.fill(); ctx.restore(); }
      // bird: shaded body, wing feathers, pale breast
      ctx.save(); ctx.translate(0, -s * 0.1); ctx.rotate(Math.sin(t * 3) * 0.02);
      ctx.fillStyle = '#1d4666'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.5, s * (0.1 + i * 0.05)); ctx.lineTo(-s * (1.22 - i * 0.07), s * (0.4 + i * 0.07)); ctx.lineTo(-s * 0.45, s * (0.24 + i * 0.05)); ctx.fill(); }
      const body = () => { ctx.beginPath(); ctx.moveTo(s * 0.62, -s * 0.24); ctx.bezierCurveTo(s * 0.58, -s * 0.62, s * 0.05, -s * 0.62, -s * 0.05, -s * 0.28); ctx.bezierCurveTo(-s * 0.2, -s * 0.12, -s * 0.6, -s * 0.05, -s * 0.72, s * 0.16); ctx.bezierCurveTo(-s * 0.5, s * 0.6, s * 0.3, s * 0.66, s * 0.5, s * 0.2); ctx.bezierCurveTo(s * 0.58, 0, s * 0.62, -s * 0.1, s * 0.62, -s * 0.24); ctx.closePath(); };
      const g1 = ctx.createLinearGradient(0, -s * 0.55, s * 0.1, s * 0.6); g1.addColorStop(0, '#5fb3d4'); g1.addColorStop(0.45, '#2c7aa4'); g1.addColorStop(0.7, '#e9a45c'); g1.addColorStop(1, '#a85a26'); body(); ctx.fillStyle = g1; ctx.fill(); ctx.save(); ctx.clip();
      for (let i = 0; i < 90; i++) { const fx = -s * 0.7 + ((i * 37) % 100) / 100 * s * 1.3, fy = -s * 0.5 + ((i * 61) % 100) / 100 * s * 1.1; ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(10,30,60,0.18)'; ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.arc(fx, fy, s * 0.05, 0.3, 2.4); ctx.stroke(); } ctx.restore();
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(s * (0.12 - i * 0.12), s * (0.02 + r * 0.09 + i * 0.02)); ctx.rotate(0.45); ctx.fillStyle = ['#1c5079', '#2a6f9c', '#4d9cc0'][r]; ctx.strokeStyle = 'rgba(8,24,44,0.55)'; ctx.lineWidth = lw * 0.4; ctx.beginPath(); ctx.ellipse(-s * 0.1, 0, s * 0.17, s * 0.055, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      const g2 = ctx.createLinearGradient(0, -s * 0.28, 0, -s * 0.08); g2.addColorStop(0, '#5a5148'); g2.addColorStop(1, '#1d1712'); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(s * 0.59, -s * 0.33); ctx.quadraticCurveTo(s * 0.8, -s * 0.28, s * 0.98, -s * 0.16); ctx.quadraticCurveTo(s * 0.76, -s * 0.14, s * 0.6, -s * 0.16); ctx.closePath(); ctx.fill();
      // the eye, with target rings
      const ex = s * 0.34, ey = -s * 0.26;
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.11, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.05, 0, 7); ctx.fillStyle = ink; ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(ex, ey, s * (0.2 + i * 0.15) * (1 + 0.04 * Math.sin(t * 5 + i)), 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,${200 - i * 40},60,${0.85 - i * 0.2})`; ctx.stroke(); }
      ctx.restore();
      // the arrow, from the left edge into the eye
      const ax = -s * 2.6 + (ex + s * 2.6) * k, ay = -s * 0.36 + (ey + s * 0.1 - -s * 0.36) * k;
      if (k < 1.0) { ctx.save(); ctx.translate(ax, ay); ctx.rotate(0.12); ctx.beginPath(); ctx.moveTo(-s * 0.9, 0); ctx.lineTo(0, 0); ctx.lineWidth = s * 0.05; ctx.strokeStyle = '#e8dcc0'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -s * 0.07); ctx.lineTo(s * 0.18, 0); ctx.lineTo(0, s * 0.07); ctx.closePath(); inkFill(ctx, '#c9c9d4', ink, lw * 0.6);
        ctx.beginPath(); ctx.moveTo(-s * 0.9, 0); ctx.lineTo(-s * 1.0, -s * 0.1); ctx.lineTo(-s * 0.82, 0); ctx.lineTo(-s * 1.0, s * 0.1); ctx.closePath(); ctx.fillStyle = '#c1121f'; ctx.fill(); ctx.restore(); }
      if (k >= 1) { const f = Math.max(0, 1 - (t - 1.4) * 1.2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(s * 0.34, -s * 0.36, 2, s * 0.34, -s * 0.36, s * 1.1); g.addColorStop(0, `rgba(255,240,160,${0.9 * f})`); g.addColorStop(1, 'rgba(255,220,100,0)'); ctx.fillStyle = g; ctx.fillRect(-s * 1.5, -s * 1.5, s * 3, s * 3); ctx.restore(); }
      break;
    }
    case 'gada': { // small mace: round head up, handle in the fist
      ctx.rotate(0.12);
      roundRect(ctx, -s * 0.08, -s * 0.9, s * 0.16, s * 1.5, s * 0.06); inkFill(ctx, '#8a5a34', ink, lw);
      ctx.beginPath(); ctx.ellipse(0, -s * 1.15, s * 0.42, s * 0.5, 0, 0, 7); inkFill(ctx, '#ffc83d', ink, lw);
      ctx.fillStyle = '#e0a010'; for (const [x, y] of [[-0.16, -1.3], [0.14, -1.25], [0, -1.0], [-0.1, -0.95]]) { ctx.beginPath(); ctx.arc(x * s, y * s, s * 0.06, 0, 7); ctx.fill(); }
      break;
    }
    case 'mango': { // ripe mango; text 'bite' shows a bite taken
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.82, s * 1.05, 0.35, 0, 7);
      const gr = ctx.createLinearGradient(-s, -s, s, s); gr.addColorStop(0, '#9bc53d'); gr.addColorStop(0.45, '#ffc83d'); gr.addColorStop(1, '#f28c28'); inkFill(ctx, gr, ink, lw);
      ctx.strokeStyle = '#4a6b2a'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 1.0); ctx.lineTo(-s * 0.2, -s * 1.35); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 0.05, -s * 1.3, s * 0.3, s * 0.13, -0.5, 0, 7); inkFill(ctx, '#4f9a3a', ink, lw);
      if (text === 'bite') { ctx.fillStyle = '#ffe9a8'; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-s * 0.7, -s * 0.35 + i * s * 0.38, s * 0.3, 0, 7); ctx.fill(); ctx.stroke(); } }
      break;
    }
    case 'seedpalm': { // macro: an open palm, a mango seed glowing in it
      const sk = '#86a8d1';
      ctx.save(); ctx.translate(0, s * 0.18);
      for (const [fx, fy, fa, fl] of [[-0.3, -0.12, -0.28, 0.5], [-0.1, -0.2, -0.08, 0.58], [0.12, -0.2, 0.1, 0.55], [0.32, -0.12, 0.3, 0.45]]) { ctx.save(); ctx.translate(s * fx, s * fy); ctx.rotate(fa); roundRect(ctx, -s * 0.085, -s * fl, s * 0.17, s * fl, s * 0.085); inkFill(ctx, sk, ink, lw * 1.2); ctx.restore(); }
      ctx.save(); ctx.translate(-s * 0.42, s * 0.05); ctx.rotate(-0.9); roundRect(ctx, -s * 0.09, -s * 0.42, s * 0.18, s * 0.42, s * 0.09); inkFill(ctx, sk, ink, lw * 1.2); ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.43, s * 0.4, 0, 0, 7); inkFill(ctx, sk, ink, lw * 1.2);
      ctx.strokeStyle = 'rgba(30,50,90,0.35)'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-s * 0.25, s * 0.12); ctx.quadraticCurveTo(0, s * 0.3, s * 0.26, s * 0.1); ctx.stroke();
      ctx.restore();
      const gl = ctx.createRadialGradient(0, -s * 0.02, 4, 0, -s * 0.02, s * 0.42); gl.addColorStop(0, 'rgba(255,240,170,0.95)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = gl; ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      ctx.save(); ctx.translate(0, -s * 0.04 + Math.sin(t * 2) * s * 0.01); ctx.rotate(0.3); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.11, s * 0.17, 0, 0, 7); inkFill(ctx, '#e3c58a', ink, lw * 1.2);
      ctx.strokeStyle = '#a8814a'; ctx.lineWidth = lw * 0.7; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.03, -s * 0.13); ctx.lineTo(i * s * 0.035, s * 0.13); ctx.stroke(); } ctx.restore();
      for (let i = 0; i < 10; i++) { const k = (t * 0.5 + hashp(i)) % 1; ctx.globalAlpha = Math.sin(Math.PI * k); ctx.fillStyle = '#fff0a8'; ctx.beginPath(); ctx.arc((hashp(i + 3) - 0.5) * s * 0.9, -k * s * 0.7, s * 0.012 + hashp(i + 7) * s * 0.012, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      break;
    }
    case 'soilwater': { // macro, top-down: soil, the seed, water poured from a clay pot, a sprout (t = seconds in the shot)
      const pour = Math.min(1, t / 0.7);
      ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.62, s * 0.5, 0, 0, 7); inkFill(ctx, '#5b3a21', ink, lw * 1.3);
      ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.5, s * 0.38, 0, 0, 7); const wet = Math.min(1, Math.max(0, (t - 0.5) / 1.5)); ctx.fillStyle = `rgb(${Math.round(138 - 70 * wet)},${Math.round(90 - 45 * wet)},${Math.round(52 - 25 * wet)})`; ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = lw; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.12, -s * 0.12); ctx.lineTo(i * s * 0.12 + s * 0.04, s * 0.36); ctx.stroke(); }
      const sp = Math.min(1, Math.max(0, (t - 1.7) / 1.0));
      if (sp <= 0) { ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.07, s * 0.045, 0.3, 0, 7); inkFill(ctx, '#e3c58a', ink, lw); }
      else { ctx.strokeStyle = ink; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, s * 0.12); ctx.lineTo(0, s * 0.12 - s * 0.26 * sp); ctx.stroke(); ctx.strokeStyle = '#7bc24f'; ctx.lineWidth = s * 0.03; ctx.stroke();
        for (const sd of [-1, 1]) { ctx.save(); ctx.translate(0, s * 0.12 - s * 0.24 * sp); ctx.rotate(sd * 0.9); ctx.scale(sp, sp); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.1, -s * 0.08, s * 0.22, 0); ctx.quadraticCurveTo(s * 0.1, s * 0.07, 0, 0); inkFill(ctx, '#7bc24f', ink, lw); ctx.restore(); } }
      // the clay pot tips from the top-right; a stream of water falls on the seed
      ctx.save(); ctx.translate(s * 0.42, -s * 0.5); ctx.rotate(-0.85 - Math.sin(t * 3) * 0.02);
      ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.2); ctx.quadraticCurveTo(-s * 0.4, s * 0.0, -s * 0.2, s * 0.22); ctx.lineTo(s * 0.2, s * 0.22); ctx.quadraticCurveTo(s * 0.4, 0, s * 0.16, -s * 0.2); ctx.closePath(); inkFill(ctx, '#c4553f', ink, lw * 1.2); ctx.restore();
      const pr = Math.min(1, Math.max(0, (t - 0.35) / 1.4)); if (pr > 0) WaterPuddle(ctx, { x: 0, y: s * 0.14, rx: s * 0.3, ry: s * 0.18, seed: 5, spread: pr, alpha: 0.6 * Math.min(1, Math.max(0, (4.2 - t) / 1.6)), t }); // soaks away
      if (t < 2.4) { const end = Math.min(1, (2.4 - t) / 0.3), lands = Math.min(1, Math.max(0, (t - 0.35) * 5)); WaterStream(ctx, { x: s * 0.2, y: -s * 0.36, via: [s * 0.03, -s * 0.24], x2: 0, y2: s * 0.1, w: s * 0.075, flow: end, head: pour, seed: 3, t });
        if (pour >= 1) { WaterRipple(ctx, { x: 0, y: s * 0.12, r: s * 0.24, ratio: 0.6, width: s * 0.012, loop: true, every: 0.5, alpha: end, t }); WaterSplash(ctx, { x: 0, y: s * 0.09, loop: true, every: 0.45, dur: 0.45, count: 9, power: s * 0.75, gravity: s * 3, size: s * 0.018, alpha: end * lands, t }); } }
      break;
    }
    case 'phone': {
      const w = s * 0.52;
      roundRect(ctx, -w / 2, -s / 2, w, s, s * 0.08); inkFill(ctx, '#2b2d42', ink, lw);
      roundRect(ctx, -w / 2 + s * 0.04, -s / 2 + s * 0.08, w - s * 0.08, s * 0.8, s * 0.03);
      ctx.fillStyle = '#eaf6ff'; ctx.fill(); emitSpot(ctx, 0, 0, w * 0.62, s * 0.5, 0.35); // a lit screen
      if (text) screenText(ctx, text, 0, -s * 0.02, w - s * 0.08, s * 0.11);
      else {
        // wifi icon with searching bars
        const k = Math.floor(t * 3) % 4;
        ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = s * 0.03;
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = i < k ? 1 : 0.25;
          ctx.beginPath(); ctx.arc(0, s * 0.08, s * (0.06 + i * 0.06), -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'cup': {
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.35); ctx.lineTo(s * 0.3, -s * 0.35); ctx.lineTo(s * 0.24, s * 0.35); ctx.lineTo(-s * 0.24, s * 0.35); ctx.closePath();
      inkFill(ctx, '#fdf0d5', ink, lw);
      ctx.beginPath(); ctx.arc(s * 0.36, 0, s * 0.13, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = lw * 1.6; ctx.strokeStyle = ink; ctx.stroke();
      ctx.globalAlpha = 0.55; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.05;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        const ox = (i - 0.5) * s * 0.2;
        for (let y = 0; y < s * 0.5; y += 2) ctx.lineTo(ox + Math.sin(y / (s * 0.08) + t * 4 + i) * s * 0.05, -s * 0.45 - y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'paper': {
      ctx.rotate(-0.08);
      roundRect(ctx, -s * 0.38, -s / 2, s * 0.76, s, s * 0.03); inkFill(ctx, '#ffffff', ink, lw);
      if (text) screenText(ctx, text, 0, 0, s * 0.7, s * 0.12);
      else { ctx.strokeStyle = '#b7c0cc'; ctx.lineWidth = s * 0.025; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.32 + i * s * 0.12); ctx.lineTo(s * 0.28, -s * 0.32 + i * s * 0.12); ctx.stroke(); } }
      break;
    }
    case 'key': {
      ctx.beginPath(); ctx.arc(-s * 0.2, 0, s * 0.18, 0, Math.PI * 2); inkFill(ctx, '#f2cc8f', ink, lw);
      roundRect(ctx, -s * 0.04, -s * 0.05, s * 0.5, s * 0.1, s * 0.03); inkFill(ctx, '#f2cc8f', ink, lw);
      break;
    }
    case 'laptop': {
      roundRect(ctx, -s * 0.5, -s * 0.55, s, s * 0.62, s * 0.04); inkFill(ctx, '#3d405b', ink, lw);
      roundRect(ctx, -s * 0.45, -s * 0.5, s * 0.9, s * 0.52, s * 0.02); ctx.fillStyle = '#dff1ff'; ctx.fill();
      if (text) screenText(ctx, text, 0, -s * 0.24, s * 0.85, s * 0.1);
      roundRect(ctx, -s * 0.6, s * 0.07, s * 1.2, s * 0.1, s * 0.03); inkFill(ctx, '#8d99ae', ink, lw);
      break;
    }
    case 'router': {
      roundRect(ctx, -s * 0.5, -s * 0.15, s, s * 0.3, s * 0.06); inkFill(ctx, '#f8f9fa', ink, lw);
      for (const dx of [-0.35, 0.35]) { ctx.beginPath(); ctx.moveTo(s * dx, -s * 0.15); ctx.lineTo(s * dx * 1.1, -s * 0.6); ctx.lineWidth = lw * 2; ctx.strokeStyle = ink; ctx.stroke(); }
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-s * 0.25 + i * s * 0.15, 0, s * 0.035, 0, 7); ctx.fillStyle = Math.sin(t * 9 + i * 2) > 0 ? '#2ee59d' : '#0b6e4f'; ctx.fill(); }
      break;
    }
    case 'sign': {
      const w = s * 1.6;
      ctx.fillStyle = '#6b4f3a'; ctx.fillRect(-s * 0.04, 0, s * 0.08, s * 1.6); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.strokeRect(-s * 0.04, 0, s * 0.08, s * 1.6);
      roundRect(ctx, -w / 2, -s * 0.45, w, s * 0.5, s * 0.06); inkFill(ctx, '#fdf0d5', ink, lw);
      if (text) screenText(ctx, text, 0, -s * 0.2, w * 0.95, s * 0.17, '#3d2b1f');
      break;
    }
    case 'battery': {
      roundRect(ctx, -s * 0.55, -s * 0.38, s * 1.1, s * 0.7, s * 0.05); inkFill(ctx, '#2b2d42', ink, lw);
      roundRect(ctx, -s * 0.55, -s * 0.38, s * 1.1, s * 0.16, s * 0.04); inkFill(ctx, '#e63946', ink, lw);
      for (const [dx, col] of [[-0.33, '#e63946'], [0.33, '#8d99ae']]) { roundRect(ctx, s * dx - s * 0.08, -s * 0.5, s * 0.16, s * 0.13, s * 0.02); inkFill(ctx, col, ink, lw); }
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.2}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('12V', 0, s * 0.06); ctx.font = `900 ${s * 0.13}px ${FONT}`; ctx.fillText('+          −', 0, -s * 0.29);
      break;
    }
    case 'sack': {
      ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.42); ctx.quadraticCurveTo(-s * 0.55, -s * 0.1, -s * 0.42, s * 0.35);
      ctx.quadraticCurveTo(0, s * 0.5, s * 0.42, s * 0.35); ctx.quadraticCurveTo(s * 0.55, -s * 0.1, s * 0.12, -s * 0.42); ctx.closePath();
      inkFill(ctx, '#c8a46b', ink, lw);
      ctx.beginPath(); ctx.ellipse(0, -s * 0.44, s * 0.16, s * 0.06, 0, 0, 7); inkFill(ctx, '#8a6a3c', ink, lw);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-s * 0.25 + i * s * 0.12, -s * 0.5 - (i % 2) * s * 0.06, s * 0.06, 0, 7); inkFill(ctx, '#ffd23f', ink, lw * 0.6); }
      ctx.fillStyle = '#6b4f3a'; ctx.font = `900 ${s * 0.22}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('₹', 0, s * 0.18);
      break;
    }
    case 'lock': {
      // car door lock cylinder, smashed: housing + bent pin + flying pieces
      roundRect(ctx, -s * 0.45, -s * 0.3, s * 0.9, s * 0.6, s * 0.12); inkFill(ctx, '#e63946', ink, lw);
      ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 7); inkFill(ctx, '#adb5bd', ink, lw);
      ctx.save(); ctx.rotate(0.6 + Math.sin(t * 20) * 0.05); roundRect(ctx, -s * 0.03, -s * 0.16, s * 0.06, s * 0.32, s * 0.02); inkFill(ctx, '#495057', ink, lw * 0.7); ctx.restore();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
      ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.18); ctx.lineTo(s * 0.06, -s * 0.02); ctx.lineTo(-s * 0.02, s * 0.06); ctx.lineTo(s * 0.1, s * 0.19); ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.3, d = s * (0.5 + (t * 0.6 % 0.4)); ctx.fillStyle = '#adb5bd'; ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, s * 0.05, s * 0.05); }
      break;
    }
    case 'vent': {
      roundRect(ctx, -s * 0.55, -s * 0.4, s * 1.1, s * 0.8, s * 0.25); inkFill(ctx, '#9aa5b1', ink, lw);
      roundRect(ctx, -s * 0.47, -s * 0.32, s * 0.94, s * 0.64, s * 0.2); inkFill(ctx, '#2b2d42', ink, lw);
      ctx.strokeStyle = '#6c757d'; ctx.lineWidth = s * 0.03;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.24 + i * s * 0.1); ctx.lineTo(s * 0.42, -s * 0.24 + i * s * 0.1); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.06, 0, 7); inkFill(ctx, '#adb5bd', ink, lw * 0.7);
      // smoke curling out of the grille
      for (let k = 0; k < 7; k++) {
        const ph = (t * 0.5 + k / 7) % 1;
        puff(ctx, { x: (k - 3) * s * 0.12 + Math.sin(t * 2 + k) * s * 0.05, y: -s * 0.1 - ph * s * 0.9, r: s * (0.12 + ph * 0.26), alpha: 0.75 * (1 - ph) * Math.min(1, ph * 6), color: '#d9d9d9', seed: k, angle: ph * 0.8 });
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.12}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('AC', 0, -s * 0.33);
      break;
    }
    case 'buckle': {
      ctx.fillStyle = '#3a3a48'; ctx.fillRect(-s * 0.14, s * 0.05, s * 0.28, s * 0.7); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.strokeRect(-s * 0.14, s * 0.05, s * 0.28, s * 0.7);
      ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.08); ctx.lineTo(-s * 0.2, -s * 0.2); ctx.lineTo(-s * 0.1, -s * 0.55); ctx.lineTo(s * 0.1, -s * 0.55); ctx.lineTo(s * 0.2, -s * 0.2); ctx.lineTo(s * 0.2, s * 0.08); ctx.closePath();
      const g = ctx.createLinearGradient(-s * 0.2, 0, s * 0.2, 0); g.addColorStop(0, '#e9ecef'); g.addColorStop(0.5, '#adb5bd'); g.addColorStop(1, '#f8f9fa');
      ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      roundRect(ctx, -s * 0.07, -s * 0.38, s * 0.14, s * 0.14, s * 0.02); inkFill(ctx, '#495057', ink, lw * 0.7);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.02; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6);
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.6); ctx.lineTo(-s * 0.22, -s * 0.5); ctx.moveTo(s * 0.3, -s * 0.62); ctx.lineTo(s * 0.22, -s * 0.52); ctx.stroke(); ctx.globalAlpha = 1;
      break;
    }
    case 'hammer': {
      roundRect(ctx, -s * 0.08, -s * 0.2, s * 0.16, s * 0.75, s * 0.05); inkFill(ctx, '#e63946', ink, lw);
      roundRect(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.24, s * 0.06); inkFill(ctx, '#e63946', ink, lw);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * s * 0.42, -s * 0.38); ctx.lineTo(sd * s * 0.56, -s * 0.3); ctx.lineTo(sd * s * 0.42, -s * 0.22); ctx.closePath(); inkFill(ctx, '#ced4da', ink, lw); }
      ctx.beginPath(); ctx.arc(0, s * 0.42, s * 0.06, 0, 7); inkFill(ctx, '#ced4da', ink, lw * 0.6);
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.07}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('SOS', 0, -s * 0.28);
      break;
    }
    case 'engine': { // flooded engine: water sucked up the air intake into the cylinders (t = seconds into the shot)
      const k = Math.max(0, Math.min(1, t / 1.6));
      // water outside, rising
      const wy = s * (0.5 - 0.25 * k);
      const body = { amp: s * 0.014, wave: s * 0.3, width: s * 0.009, t }; WaterSurface(ctx, { ...body, x0: -s * 0.9, x1: s * 0.9, y: wy, bottom: s * 0.9, body: 0.75, sheen: 0.2, glints: 5, style: { tintColor: '#3a6c9c' } });
      // engine block + cylinder head
      roundRect(ctx, -s * 0.42, -s * 0.2, s * 0.84, s * 0.55, s * 0.05); inkFill(ctx, '#6c757d', ink, lw);
      roundRect(ctx, -s * 0.46, -s * 0.32, s * 0.92, s * 0.14, s * 0.04); inkFill(ctx, '#495057', ink, lw);
      for (let i = 0; i < 3; i++) { // cylinders filling with water
        const cx = -s * 0.25 + i * s * 0.25;
        roundRect(ctx, cx - s * 0.08, -s * 0.15, s * 0.16, s * 0.38, s * 0.03); inkFill(ctx, '#2b2d42', ink, lw * 0.7);
        const f = Math.max(0, Math.min(1, (t - 0.5 - i * 0.25) / 0.8));
        if (f > 0.02) WaterSurface(ctx, { ...body, x0: cx - s * 0.07, x1: cx + s * 0.07, y: s * 0.22 - s * 0.36 * f, bottom: s * 0.22, wave: s * 0.12, amp: s * 0.01, body: 0.85, glints: 2, seed: i });
      }
      // air intake pipe from the water up to the head
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pipe = () => { ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.6); ctx.lineTo(-s * 0.7, -s * 0.45); ctx.quadraticCurveTo(-s * 0.7, -s * 0.55, -s * 0.6, -s * 0.55); ctx.lineTo(-s * 0.25, -s * 0.55); ctx.lineTo(-s * 0.25, -s * 0.32); };
      pipe(); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.11; ctx.stroke(); pipe(); ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = s * 0.08; ctx.stroke();
      // water racing up the pipe, with bubbles
      for (const [c, w] of [['rgba(110,195,255,0.95)', 0.052], ['rgba(215,242,255,0.6)', 0.03]]) { ctx.save(); pipe(); ctx.strokeStyle = c; ctx.lineWidth = s * w; ctx.setLineDash([s * 2.2 * k, s * 3]); ctx.stroke(); ctx.restore(); }
      for (let i = 0; i < 8; i++) { const ph = (t * 1.4 + i / 8) % 1; WaterDrop(ctx, { x: -s * 0.7 + Math.sin(i * 3 + t * 5) * s * 0.015, y: s * 0.55 - ph * s * 0.95 * k, r: s * 0.014, kind: 'micro', seed: i }); }
      // the hit: red cross over the block
      if (t > 1.3) {
        const a = Math.min(1, (t - 1.3) / 0.2), sc2 = 1 + 0.3 * (1 - a);
        ctx.save(); ctx.translate(0, s * 0.05); ctx.scale(sc2, sc2); ctx.globalAlpha = a; ctx.lineCap = 'round';
        for (const [c, w] of [[ink, 0.11], ['#ff4d4d', 0.075]]) { ctx.strokeStyle = c; ctx.lineWidth = s * w; ctx.beginPath(); ctx.moveTo(-s * 0.28, -s * 0.28); ctx.lineTo(s * 0.28, s * 0.28); ctx.moveTo(s * 0.28, -s * 0.28); ctx.lineTo(-s * 0.28, s * 0.28); ctx.stroke(); }
        ctx.restore();
      }
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('ENGINE MEIN PAANI!', 0, -s * 0.72); ctx.fillText('ENGINE MEIN PAANI!', 0, -s * 0.72);
      break;
    }
    case 'gear': {
      roundRect(ctx, -s * 0.5, s * 0.15, s, s * 0.3, s * 0.06); inkFill(ctx, '#2b2d42', ink, lw);
      ctx.fillStyle = '#adb5bd'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ['1', '3', '5', 'R'].forEach((g, i) => ctx.fillText(g, -s * 0.36 + i * s * 0.24, s * 0.3));
      ctx.save(); ctx.rotate(-0.25 + Math.sin(t * 9) * 0.05);
      roundRect(ctx, -s * 0.05, -s * 0.45, s * 0.1, s * 0.62, s * 0.04); inkFill(ctx, '#495057', ink, lw);
      ctx.beginPath(); ctx.arc(0, -s * 0.48, s * 0.14, 0, 7); inkFill(ctx, '#1d1d2b', ink, lw);
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.12}px ${FONT}`; ctx.fillText('R', 0, -s * 0.47); ctx.restore();
      break;
    }
    case 'doorpanel': {
      roundRect(ctx, -s * 0.6, -s * 0.55, s * 1.2, s * 1.1, s * 0.06); inkFill(ctx, '#5a4a4a', ink, lw);
      // window above, outside water pressing on it
      roundRect(ctx, -s * 0.55, -s * 0.52, s * 1.1, s * 0.42, s * 0.05); ctx.fillStyle = '#1f3a5f'; ctx.fill();
      ctx.save(); roundRect(ctx, -s * 0.55, -s * 0.52, s * 1.1, s * 0.42, s * 0.05); ctx.clip();
      WaterSurface(ctx, { x0: -s * 0.6, x1: s * 0.6, y: -s * 0.32 + Math.sin(t * 3) * s * 0.02, bottom: -s * 0.05, amp: s * 0.02, wave: s * 0.4, width: s * 0.01, body: 0.8, t });
      for (let i = 0; i < 6; i++) { WaterDrop(ctx, { x: -s * 0.45 + i * s * 0.18, y: -s * 0.12 - ((t * 0.4 + i * 0.3) % 0.25) * s * 0.7, r: s * 0.018, kind: 'micro', seed: i }); }
      WaterDropletCluster(ctx, { x: 0, y: -s * 0.42, w: s * 1.1, h: s * 0.22, size: s * 0.018, density: 1.3, seed: 8, slideSpeed: s * 0.09, t });
      ctx.restore(); ctx.lineWidth = lw; ctx.strokeStyle = ink; roundRect(ctx, -s * 0.55, -s * 0.52, s * 1.1, s * 0.42, s * 0.05); ctx.stroke();
      roundRect(ctx, -s * 0.4, s * 0.02, s * 0.3, s * 0.1, s * 0.04); inkFill(ctx, '#adb5bd', ink, lw); // handle
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.11}px ${FONT}`; ctx.textAlign = 'center';
      ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000'; ctx.strokeText('NAHI KHULA!', 0, -s * 0.66); ctx.fillText('NAHI KHULA!', 0, -s * 0.66);
      break;
    }
    case 'winswitch': {
      roundRect(ctx, -s * 0.5, -s * 0.35, s, s * 0.7, s * 0.08); inkFill(ctx, '#2b2d42', ink, lw);
      for (const [dx, lit] of [[-0.22, true], [0.22, false]]) {
        roundRect(ctx, s * dx - s * 0.14, -s * 0.22, s * 0.28, s * 0.44, s * 0.06); inkFill(ctx, '#495057', ink, lw);
        ctx.fillStyle = lit && Math.sin(t * 8) > 0 ? '#7ee08a' : '#ced4da';
        ctx.beginPath(); ctx.moveTo(s * dx, s * 0.14); ctx.lineTo(s * dx - s * 0.08, s * 0.02); ctx.lineTo(s * dx + s * 0.08, s * 0.02); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ced4da'; ctx.beginPath(); ctx.moveTo(s * dx, -s * 0.14); ctx.lineTo(s * dx - s * 0.08, -s * 0.02); ctx.lineTo(s * dx + s * 0.08, -s * 0.02); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#7ee08a'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('WINDOW', 0, -s * 0.42);
      break;
    }
    case 'torch': {
      ctx.save(); ctx.rotate(-0.35);
      // beam
      const g = ctx.createRadialGradient(0, -s * 0.62, 2, 0, -s * 1.1, s * 0.6); g.addColorStop(0, 'rgba(255,255,210,0.95)'); g.addColorStop(1, 'rgba(255,255,210,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.6); ctx.lineTo(-s * 0.55, -s * 1.45); ctx.lineTo(s * 0.55, -s * 1.45); ctx.lineTo(s * 0.16, -s * 0.6); ctx.fill();
      // head + lens
      ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.62); ctx.lineTo(s * 0.2, -s * 0.62); ctx.lineTo(s * 0.14, -s * 0.38); ctx.lineTo(-s * 0.14, -s * 0.38); ctx.closePath(); inkFill(ctx, '#2b2d42', ink, lw);
      ctx.beginPath(); ctx.ellipse(0, -s * 0.62, s * 0.2, s * 0.05, 0, 0, 7); inkFill(ctx, '#fffbe0', ink, lw * 0.7); emitSpot(ctx, 0, -s * 0.66, s * 0.26, s * 0.12);
      // body with rubber grip rings
      roundRect(ctx, -s * 0.13, -s * 0.38, s * 0.26, s * 0.7, s * 0.06); inkFill(ctx, '#ffd23f', ink, lw);
      ctx.fillStyle = '#2b2d42'; for (let i = 0; i < 4; i++) ctx.fillRect(-s * 0.13, -s * 0.2 + i * s * 0.09, s * 0.26, s * 0.035);
      roundRect(ctx, -s * 0.07, -s * 0.33, s * 0.14, s * 0.08, s * 0.02); inkFill(ctx, '#e63946', ink, lw * 0.7); // power button
      // red hammer head across the tail, steel tips
      roundRect(ctx, -s * 0.3, s * 0.3, s * 0.6, s * 0.16, s * 0.05); inkFill(ctx, '#e63946', ink, lw);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * s * 0.3, s * 0.32); ctx.lineTo(sd * s * 0.42, s * 0.38); ctx.lineTo(sd * s * 0.3, s * 0.44); ctx.closePath(); inkFill(ctx, '#ced4da', ink, lw); }
      // belt-cutter hook
      ctx.beginPath(); ctx.arc(s * 0.13, s * 0.12, s * 0.07, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = lw * 2; ctx.strokeStyle = ink; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.06}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SOS', 0, s * 0.385);
      ctx.restore();
      break;
    }
    case 'laminated': {
      // windscreen cross-section: glass | plastic film | glass. The kick cracks the glass, the film holds it together.
      const k = Math.min(1, t / 0.6);
      const layers = [[-0.34, '#bfe3ff'], [-0.04, '#ffe08a'], [0.06, '#bfe3ff']];
      roundRect(ctx, -s * 0.55, -s * 0.34, s * 1.1, s * 0.3, s * 0.02); inkFill(ctx, layers[0][1], ink, lw);
      roundRect(ctx, -s * 0.55, -s * 0.04, s * 1.1, s * 0.1, s * 0.02); inkFill(ctx, layers[1][1], ink, lw);
      roundRect(ctx, -s * 0.55, s * 0.06, s * 1.1, s * 0.3, s * 0.02); inkFill(ctx, layers[2][1], ink, lw);
      ctx.strokeStyle = '#1f3a5f'; ctx.lineWidth = lw * 0.8;
      for (const [y0, sgn] of [[-0.34, 1], [0.36, -1]]) for (let i = 0; i < 7; i++) {
        const x = -s * 0.45 + i * s * 0.15;
        ctx.beginPath(); ctx.moveTo(x, s * y0); ctx.lineTo(x + s * 0.03 * (i % 2 ? 1 : -1), s * y0 + sgn * s * 0.15 * k); ctx.lineTo(x - s * 0.02, s * y0 + sgn * s * 0.29 * k); ctx.stroke();
      }
      ctx.font = `900 ${s * 0.075}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      for (const [txt, y, sz] of [['SHEESHA', -0.19, 1], ['PLASTIC PARAT', 0.01, 0.8], ['SHEESHA', 0.21, 1]]) {
        ctx.font = `900 ${s * 0.075 * sz}px ${FONT}`; ctx.lineWidth = s * 0.025; ctx.strokeStyle = '#fff'; ctx.strokeText(txt, 0, s * y); ctx.fillStyle = '#1f1a2e'; ctx.fillText(txt, 0, s * y);
      }
      break;
    }
    case 'cornerhit': {
      // side window (tempered): metal tip hits the corner at t=0.45 → whole pane crumbles into small cubes
      const hit = 0.45, d = t - hit;
      roundRect(ctx, -s * 0.6, -s * 0.5, s * 1.2, s * 1.0, s * 0.05); inkFill(ctx, '#3d405b', ink, lw);
      const gx = -s * 0.52, gy = -s * 0.42, gw = s * 1.04, gh = s * 0.84;
      if (d < 0) { ctx.fillStyle = 'rgba(170,215,255,0.6)'; ctx.fillRect(gx, gy, gw, gh); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(gx + gw * 0.2, gy, gw * 0.08, gh); }
      else {
        ctx.fillStyle = '#1b1f3a'; ctx.fillRect(gx, gy, gw, gh); // open now: night outside
        for (let i = 0; i < 160; i++) {
          const cx = gx + ((i * 37) % 26) / 26 * gw, cy = gy + Math.floor(i / 26) / 7 * gh;
          const fall = Math.max(0, d) * (0.6 + ((i * 13) % 10) / 10);
          ctx.fillStyle = 'rgba(200,235,255,0.9)';
          ctx.fillRect(cx + Math.sin(i) * fall * s * 0.1, cy + fall * fall * s * 1.6, s * 0.03, s * 0.03);
        }
        if (d < 0.25) { ctx.strokeStyle = '#fff'; ctx.lineWidth = lw; for (let a = 0; a < 8; a++) { ctx.beginPath(); ctx.moveTo(gx + gw - s * 0.05, gy + s * 0.05); ctx.lineTo(gx + gw - s * 0.05 - Math.cos(a * 0.4) * s * 0.4, gy + s * 0.05 + Math.sin(a * 0.4) * s * 0.4); ctx.stroke(); } }
      }
      // buckle tip striking the top-right corner
      const k = d < 0 ? Math.min(1, t / hit) : 1 - Math.min(1, d / 0.6) * 0.3;
      ctx.save(); ctx.translate(gx + gw - s * 0.05 + (1 - k) * s * 0.5, gy + s * 0.05 + (1 - k) * s * 0.5); ctx.rotate(-2.4);
      drawProp(ctx, 'buckle', { size: s * 0.5, t, ink, lw });
      ctx.restore();
      ctx.beginPath(); ctx.arc(gx + gw - s * 0.05, gy + s * 0.05, s * 0.05, 0, 7); ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = lw * 1.2; ctx.stroke();
      break;
    }
    case 'jhara': { // slotted frying spoon, head down into the kadhai
      ctx.fillStyle = '#868e96'; ctx.fillRect(-s * 0.03, -s * 0.25, s * 0.06, s * 0.55); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.strokeRect(-s * 0.03, -s * 0.25, s * 0.06, s * 0.55);
      ctx.beginPath(); ctx.arc(0, s * 0.45, s * 0.18, 0, 7); inkFill(ctx, '#ced4da', ink, lw);
      ctx.fillStyle = '#495057'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(Math.cos(i) * s * 0.09, s * 0.45 + Math.sin(i) * s * 0.09, s * 0.02, 0, 7); ctx.fill(); }
      break;
    }
    case 'bucket': { // steel bucket of water, sloshing
      ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.3); ctx.lineTo(s * 0.4, -s * 0.3); ctx.lineTo(s * 0.32, s * 0.45); ctx.lineTo(-s * 0.32, s * 0.45); ctx.closePath();
      const g = ctx.createLinearGradient(-s * 0.4, 0, s * 0.4, 0); g.addColorStop(0, '#adb5bd'); g.addColorStop(0.5, '#f1f3f5'); g.addColorStop(1, '#868e96');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -s * 0.3, s * 0.4, s * 0.08, 0, 0, 7); ctx.fillStyle = '#5c8fb0'; ctx.fill(); ctx.save(); ctx.clip(); WaterPuddle(ctx, { x: Math.sin(t * 5) * s * 0.01, y: -s * 0.295, rx: s * 0.4, ry: s * 0.08, seed: 3, wobble: 3, t }); WaterRipple(ctx, { x: 0, y: -s * 0.295, r: s * 0.36, ratio: 0.2, loop: true, every: 0.8, width: s * 0.012, t }); ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, -s * 0.3, s * 0.4, s * 0.08, 0, 0, 7); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -s * 0.3, s * 0.42, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = lw * 1.5; ctx.stroke();
      WaterSplash(ctx, { x: s * 0.36, y: -s * 0.32, loop: true, every: 0.6, dur: 0.6, count: 6, angle: -1, arc: 1.4, power: s * 0.9, gravity: s * 4.5, size: s * 0.03, t });
      break;
    }
    case 'cloth': { // kitchen towel wrapped on a burning kadhai's handle
      ctx.beginPath(); ctx.arc(s * 0.15, s * 0.05, s * 0.45, Math.PI * 1.05, Math.PI * 1.75); ctx.lineWidth = s * 0.12; ctx.strokeStyle = '#2b2d42'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-s * 0.32, -s * 0.12, s * 0.1, s * 0.07, 0.4, 0, 7); inkFill(ctx, '#2b2d42', ink, lw);
      ctx.save(); ctx.rotate(0.4);
      roundRect(ctx, -s * 0.55, -s * 0.22, s * 0.32, s * 0.22, s * 0.05); inkFill(ctx, '#e63946', ink, lw);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.02; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 0.16 + i * s * 0.06); ctx.lineTo(-s * 0.23, -s * 0.16 + i * s * 0.06); ctx.stroke(); }
      ctx.restore();
      for (let i = 0; i < 5; i++) { const fx = -s * 0.05 + i * s * 0.1, hh = s * (0.25 + 0.1 * Math.sin(t * 9 + i));
        ctx.beginPath(); ctx.moveTo(fx - s * 0.05, -s * 0.38); ctx.quadraticCurveTo(fx, -s * 0.38 - hh, fx + s * 0.05, -s * 0.38); ctx.fillStyle = i % 2 ? '#f77f00' : '#ffd23f'; ctx.fill(); }
      break;
    }
    case 'thali': { // big steel plate
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * 0.5, 0, 0, 7);
      const g = ctx.createRadialGradient(-s * 0.15, -s * 0.15, s * 0.05, 0, 0, s * 0.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#dee2e6'); g.addColorStop(1, '#adb5bd');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.4, 0, 0, 7); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.arc(0, 0, s * 0.3, Math.PI * 1.1 + Math.sin(t) * 0.1, Math.PI * 1.4 + Math.sin(t) * 0.1); ctx.stroke();
      break;
    }
    case 'kadhai': { // burning kadhai carried by its handles (held prop)
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s * 0.28, 0, 0, Math.PI); ctx.closePath(); inkFill(ctx, '#23253a', ink, lw);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * 0.6, s * 0.01, s * 0.09, s * 0.045, 0, 0, 7); inkFill(ctx, '#2b2d42', ink, lw); }
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.54, s * 0.08, 0, 0, 7); inkFill(ctx, '#7a3e0c', ink, lw);
      miniFlames(ctx, 0, -s * 0.02, s * 0.95, s * 0.45, t);
      break;
    }
    case 'spill': { // tilted burning kadhai, oil pouring out and catching fire on the floor (t = seconds into the shot)
      const k = Math.min(1, Math.max(0, t / 0.8));
      ctx.save(); ctx.translate(-s * 0.15, -s * 0.25); ctx.rotate(0.15 + 0.45 * k);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * 0.25, 0, 0, Math.PI); ctx.closePath(); inkFill(ctx, '#23253a', ink, lw);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.49, s * 0.07, 0, 0, 7); inkFill(ctx, '#7a3e0c', ink, lw);
      miniFlames(ctx, 0, -s * 0.02, s * 0.9, s * 0.7, t);
      ctx.restore();
      // the pour: a stream of burning oil + drops, a burning puddle that spreads
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = '#c96a12'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.05); ctx.quadraticCurveTo(s * 0.45, s * 0.15, s * 0.42, s * 0.5 * k + s * 0.02); ctx.stroke();
      for (let i = 0; i < 10; i++) { const ph = (t * 1.6 + i / 10) % 1; ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.arc(s * 0.38 + Math.sin(i * 7) * s * 0.06, -s * 0.02 + ph * s * 0.55, s * 0.018, 0, 7); ctx.fill(); }
      ctx.restore();
      const pw = s * (0.15 + 0.5 * k);
      ctx.beginPath(); ctx.ellipse(s * 0.42, s * 0.55, pw, s * 0.06, 0, 0, 7); ctx.fillStyle = '#7a3e0c'; ctx.fill();
      miniFlames(ctx, s * 0.42, s * 0.55, pw * 1.8, s * 0.45 * k, t + 3);
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('JALTA TEL GIRA!', 0, -s * 0.62); ctx.fillText('JALTA TEL GIRA!', 0, -s * 0.62);
      break;
    }
    case 'oilwater': { // cutaway: a splash of water sinks in hot oil, flashes into steam, throws burning oil up (t = seconds into the shot)
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-s * 0.62, -s * 0.15); ctx.quadraticCurveTo(-s * 0.6, s * 0.48, 0, s * 0.5); ctx.quadraticCurveTo(s * 0.6, s * 0.48, s * 0.62, -s * 0.15);
      ctx.lineWidth = s * 0.05; ctx.strokeStyle = ink; ctx.stroke(); ctx.lineWidth = s * 0.035; ctx.strokeStyle = '#3b3f55'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.05); ctx.quadraticCurveTo(-s * 0.58, s * 0.45, 0, s * 0.47); ctx.quadraticCurveTo(s * 0.58, s * 0.45, s * 0.6, -s * 0.05); ctx.closePath();
      ctx.fillStyle = '#d98c1e'; ctx.fill();
      const drop = Math.min(1, Math.max(0, t / 0.7));         // water falls in and sinks
      const boil = Math.min(1, Math.max(0, (t - 0.7) / 0.5));  // turns to steam
      const blast = Math.max(0, t - 1.1);                       // oil thrown out
      if (boil < 1) { WaterDrop(ctx, { x: 0, y: -s * 0.5 + drop * drop * s * 0.8, r: s * 0.085, seed: 2, stretch: 1 + 0.35 * drop * (1 - boil), alpha: 1 - boil }); if (drop > 0.55) WaterSplash(ctx, { x: 0, y: -s * 0.05, t: t - 0.52, dur: 0.5, count: 9, power: s * 0.9, gravity: s * 4, size: s * 0.025 }); }
      if (boil > 0) for (let i = 0; i < 9; i++) puff(ctx, { x: Math.sin(i * 2.4) * s * 0.18 * boil, y: s * 0.32 - i * s * 0.07 * boil, r: s * (0.06 + 0.16 * boil) * (0.7 + (i % 3) * 0.2), alpha: 0.9, seed: i, angle: t * 0.4 * (i % 2 ? 1 : -1) }); // boiling steam
      if (blast > 0) {
        const b = Math.min(1, blast / 0.5);
        for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i / 15 - 0.5) * 2.2, d = s * (0.2 + 0.9 * b) * (0.7 + (i % 4) * 0.12);
          ctx.fillStyle = i % 2 ? '#ffb703' : '#d98c1e'; ctx.beginPath(); ctx.arc(Math.cos(a) * d, -s * 0.05 + Math.sin(a) * d + blast * blast * s * 0.4, s * 0.03, 0, 7); ctx.fill(); }
        miniFlames(ctx, 0, -s * 0.05, s * 1.2, s * 0.55 * b, t);
      }
      ctx.restore();
      const lab = (txt, x, y, c) => { ctx.font = `900 ${s * 0.08}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000'; ctx.strokeText(txt, x, y); ctx.fillStyle = c; ctx.fillText(txt, x, y); };
      lab('PAANI', -s * 0.35, -s * 0.5, '#7ec8ff');
      if (boil > 0.3) lab('BHAAP!', s * 0.4, s * 0.15, '#ffffff');
      if (blast > 0.2) lab('JALTA TEL UCHHLA!', 0, -s * 0.68, '#ff4d4d');
      break;
    }
    case 'valve': { // top of an LPG cylinder, gas hissing out of the valve (green jets)
      ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.55, s * 0.18, 0, Math.PI, 0); ctx.lineTo(s * 0.55, s * 0.9); ctx.lineTo(-s * 0.55, s * 0.9); ctx.closePath(); inkFill(ctx, '#c1121f', ink, lw);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-s * 0.4, s * 0.3, s * 0.08, s * 0.6);
      roundRect(ctx, -s * 0.38, s * 0.0, s * 0.76, s * 0.22, s * 0.05); inkFill(ctx, '#adb5bd', ink, lw); // guard ring
      roundRect(ctx, -s * 0.1, -s * 0.12, s * 0.2, s * 0.16, s * 0.03); inkFill(ctx, '#868e96', ink, lw);   // valve
      roundRect(ctx, -s * 0.18, -s * 0.24, s * 0.36, s * 0.14, s * 0.05); inkFill(ctx, '#2b2d42', ink, lw);  // regulator
      for (let i = 0; i < 14; i++) { const ph = (t * 2.4 + i / 14) % 1, a = -Math.PI / 2 + (i % 5 - 2) * 0.35;
        ctx.globalAlpha = (1 - ph) * 0.75; ctx.fillStyle = '#9be38a'; ctx.beginPath(); ctx.arc(Math.cos(a) * ph * s * 0.7, -s * 0.2 + Math.sin(a) * ph * s * 0.7, s * (0.03 + ph * 0.12), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#9be38a'; ctx.font = `900 ${s * 0.13}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      const hiss = 'SSSSS' + 'S'.repeat(Math.floor((t * 4) % 3));
      ctx.strokeText(hiss, s * 0.1, -s * 0.72); ctx.fillText(hiss, s * 0.1, -s * 0.72);
      break;
    }
    case 'spark': { // a light switch: a tiny spark in the gas, then the imagined blast (t = seconds into the shot)
      // no switch here: just green gas and one tiny spark floating in it
      for (let i = 0; i < 9; i++) { const a = i * 0.7, r = s * (0.35 + 0.15 * Math.sin(t * 1.5 + i)); const g0 = ctx.createRadialGradient(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.25, 4, Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.25, r);
        g0.addColorStop(0, 'rgba(140,220,120,0.35)'); g0.addColorStop(1, 'rgba(140,220,120,0)'); ctx.fillStyle = g0; ctx.fillRect(-s, -s, s * 2, s * 2); }
      const B = parseFloat(text) || 0.9; // seconds into the shot when the blast hits
      if (t < B + 0.1) { const fl = 0.7 + 0.3 * Math.sin(t * 40), sr = s * 0.05 * fl * Math.min(1, Math.max(0.2, t / 0.4));
        const g1 = ctx.createRadialGradient(0, s * 0.2, 1, 0, s * 0.2, sr * 4); g1.addColorStop(0, 'rgba(255,250,210,1)'); g1.addColorStop(0.4, 'rgba(255,200,80,0.8)'); g1.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(0, s * 0.2, sr * 4, 0, 7); ctx.fill(); emitSpot(ctx, 0, s * 0.2, sr * 3);
        ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = s * 0.012; for (let i = 0; i < 8; i++) { const a = i * 0.79 + t * 25; ctx.beginPath(); ctx.moveTo(Math.cos(a) * sr, s * 0.2 + Math.sin(a) * sr); ctx.lineTo(Math.cos(a) * sr * 3.2, s * 0.2 + Math.sin(a) * sr * 3.2); ctx.stroke(); } }
      if (t > B) { // the imagined blast: flash to white + orange, fades
        const k = Math.min(1, (t - B) / 0.25), f = 1 - Math.min(1, Math.max(0, (t - B - 0.6) / 0.8));
        const g = ctx.createRadialGradient(0, s * 0.2, 5, 0, s * 0.2, s * 2.2 * k);
        g.addColorStop(0, `rgba(255,255,230,${f})`); g.addColorStop(0.4, `rgba(255,170,50,${0.9 * f})`); g.addColorStop(1, 'rgba(230,57,70,0)');
        ctx.fillStyle = g; ctx.fillRect(-s * 2.5, -s * 2.5, s * 5, s * 5);
        ctx.globalAlpha = f; ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.22}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.03; ctx.strokeStyle = '#000';
        ctx.strokeText('DHAMAKA!', 0, -s * 0.45); ctx.fillText('DHAMAKA!', 0, -s * 0.45); ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.12}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
        ctx.strokeText('EK CHINGAARI...', 0, -s * 0.6); ctx.fillText('EK CHINGAARI...', 0, -s * 0.6);
      }
      break;
    }
    case 'fanswitch': { // switch plate labelled EXHAUST FAN, red warning: a switch makes a spark
      roundRect(ctx, -s * 0.5, -s * 0.4, s, s * 0.8, s * 0.06); inkFill(ctx, '#f1f3f5', ink, lw);
      for (let i = 0; i < 2; i++) { roundRect(ctx, -s * 0.38 + i * s * 0.44, -s * 0.22, s * 0.32, s * 0.44, s * 0.04); inkFill(ctx, i ? '#dee2e6' : '#ffe8a3', ink, lw); }
      ctx.fillStyle = '#495057'; ctx.font = `900 ${s * 0.06}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('LIGHT', -s * 0.22, s * 0.32); ctx.fillText('EXHAUST FAN', s * 0.22, s * 0.32);
      if (Math.sin(t * 9) > 0) { ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = s * 0.015; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 20; ctx.beginPath(); ctx.moveTo(s * 0.22, 0); ctx.lineTo(s * 0.22 + Math.cos(a) * s * 0.12, Math.sin(a) * s * 0.12); ctx.stroke(); } }
      ctx.beginPath(); ctx.arc(s * 0.42, -s * 0.42, s * 0.16, 0, 7); ctx.fillStyle = '#e63946'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.2}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.fillText('!', s * 0.42, -s * 0.41); ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('SWITCH = CHINGAARI', 0, -s * 0.62); ctx.fillText('SWITCH = CHINGAARI', 0, -s * 0.62);
      break;
    }
    case 'regulator': { // regulator on the cylinder: knob turns OFF, the hiss stops (t = seconds into the shot)
      const k = Math.min(1, Math.max(0, (t - 0.4) / 0.5));
      ctx.beginPath(); ctx.ellipse(0, s * 0.45, s * 0.6, s * 0.2, 0, Math.PI, 0); ctx.lineTo(s * 0.6, s * 0.95); ctx.lineTo(-s * 0.6, s * 0.95); ctx.closePath(); inkFill(ctx, '#c1121f', ink, lw);
      roundRect(ctx, -s * 0.3, -s * 0.05, s * 0.6, s * 0.35, s * 0.08); inkFill(ctx, '#2b2d42', ink, lw);
      ctx.save(); ctx.translate(0, s * 0.12); ctx.rotate(-Math.PI / 2 * k);
      roundRect(ctx, -s * 0.06, -s * 0.24, s * 0.12, s * 0.3, s * 0.04); inkFill(ctx, '#ffd23f', ink, lw); ctx.restore();
      if (k < 1) for (let i = 0; i < 10; i++) { const ph = (((t * 2.4 + i / 10) % 1) + 1) % 1; ctx.globalAlpha = (1 - ph) * 0.7 * (1 - k); ctx.fillStyle = '#9be38a'; ctx.beginPath(); ctx.arc(s * 0.35 + ph * s * 0.5, -s * 0.05 - ph * s * 0.4, s * (0.03 + ph * 0.1), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.fillStyle = '#fff'; ctx.strokeText('ON', -s * 0.4, -s * 0.15); ctx.fillText('ON', -s * 0.4, -s * 0.15);
      ctx.fillStyle = k >= 1 ? '#7ee08a' : '#fff'; ctx.strokeText('OFF', s * 0.42, s * 0.2); ctx.fillText('OFF', s * 0.42, s * 0.2);
      ctx.fillStyle = '#7ee08a'; ctx.font = `900 ${s * 0.11}px ${FONT}`; ctx.strokeText('REGULATOR BAND', 0, -s * 0.62); ctx.fillText('REGULATOR BAND', 0, -s * 0.62);
      break;
    }
    case 'liftdisplay': { // floor display: 12, then it dies (t = seconds into the shot); the light above flickers out
      roundRect(ctx, -s * 0.55, -s * 0.3, s * 1.1, s * 0.6, s * 0.06); inkFill(ctx, '#adb5bd', ink, lw);
      roundRect(ctx, -s * 0.45, -s * 0.2, s * 0.9, s * 0.4, s * 0.04); inkFill(ctx, '#0b0b0f', ink, lw);
      const alive = t < 0.5 || (t < 1.1 && Math.sin(t * 40) > 0);
      if (alive) { ctx.fillStyle = '#ff4d2e'; ctx.font = `900 ${s * 0.3}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('▲ 12', 0, s * 0.01); ctx.textBaseline = 'alphabetic'; }
      else { ctx.fillStyle = '#ff4d2e'; ctx.globalAlpha = 0.25; ctx.font = `900 ${s * 0.3}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('- -', 0, s * 0.01); ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic'; }
      ctx.fillStyle = alive ? '#fff' : '#ff4d4d'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      const lab = alive ? 'LIFT CHAL RAHI HAI...' : 'LIGHT + FAN BAND!'; ctx.strokeText(lab, 0, -s * 0.5); ctx.fillText(lab, 0, -s * 0.5);
      break;
    }
    case 'doorgap': { // lift doors forced apart: the floor slab cuts across the gap, a black drop below it
      const k = Math.min(1, Math.max(0, t / 0.8)), gw = s * (0.08 + 0.32 * k);
      ctx.fillStyle = '#0b0b10'; ctx.fillRect(-gw / 2, -s * 0.7, gw, s * 1.4);
      ctx.fillStyle = '#9c9c9c'; ctx.fillRect(-gw / 2, -s * 0.45, gw, s * 0.18); ctx.fillStyle = '#ffd23f'; ctx.fillRect(-gw / 2, -s * 0.27, gw, s * 0.03);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.rect(sd < 0 ? -s * 0.75 : gw / 2, -s * 0.7, s * 0.75 - gw / 2, s * 1.4); inkFill(ctx, '#adb5bd', ink, lw); }
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * (gw / 2 + s * 0.05), 0, s * 0.06, s * 0.1, 0, 0, 7); inkFill(ctx, '#e0a07a', ink, lw); } // fingers prying
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('NEECHE KHAALI SHAFT!', 0, -s * 0.66); ctx.fillText('NEECHE KHAALI SHAFT!', 0, -s * 0.66);
      break;
    }
    case 'hatch': { // looking up at the ceiling: the escape hatch in the lift roof
      ctx.fillStyle = '#6c757d'; ctx.fillRect(-s, -s, s * 2, s * 2);
      for (let i = -3; i <= 3; i++) { ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(i * s * 0.3, -s); ctx.lineTo(i * s * 0.3, s); ctx.stroke(); }
      roundRect(ctx, -s * 0.38, -s * 0.3, s * 0.76, s * 0.6, s * 0.03); inkFill(ctx, '#495057', ink, lw * 1.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = lw; ctx.strokeRect(-s * 0.3, -s * 0.22, s * 0.6, s * 0.44);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * s * 0.3, s * 0.22, s * 0.03, 0, 7); inkFill(ctx, '#adb5bd', ink, lw * 0.6); }
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('EMERGENCY HATCH', 0, s * 0.04);
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('UPAR CHHAT PAR?', 0, -s * 0.5); ctx.fillText('UPAR CHHAT PAR?', 0, -s * 0.5);
      break;
    }
    case 'alarm': { // the ALARM bell button + intercom on the panel, pressed and glowing
      roundRect(ctx, -s * 0.5, -s * 0.45, s, s * 0.9, s * 0.06); inkFill(ctx, '#ced4da', ink, lw);
      const on = Math.sin(t * 9) > 0;
      for (const [x, col, label] of [[-s * 0.22, on ? '#ffd23f' : '#f4a261', 'ALARM'], [s * 0.22, on ? '#7ee08a' : '#2a9d8f', 'INTERCOM']]) {
        if (on) { const g = ctx.createRadialGradient(x, 0, 2, x, 0, s * 0.3); g.addColorStop(0, 'rgba(255,240,150,0.6)'); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 0.3, -s * 0.3, s * 0.6, s * 0.6); }
        ctx.beginPath(); ctx.arc(x, 0, s * 0.15, 0, 7); inkFill(ctx, col, ink, lw);
        ctx.fillStyle = '#1f1a2e'; ctx.font = `900 ${s * 0.065}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(label, x, s * 0.28);
      }
      // bell icon + speaker grille
      ctx.fillStyle = '#1f1a2e'; ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.01, s * 0.06, Math.PI, 0); ctx.lineTo(-s * 0.15, s * 0.04); ctx.lineTo(-s * 0.29, s * 0.04); ctx.closePath(); ctx.fill();
      for (let i = -2; i <= 2; i++) ctx.fillRect(s * 0.22 - s * 0.07, i * s * 0.025 - s * 0.005, s * 0.14, s * 0.01);
      ctx.fillStyle = '#7ee08a'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('DABAO AUR RUKO', 0, -s * 0.6); ctx.fillText('DABAO AUR RUKO', 0, -s * 0.6);
      break;
    }
    case 'timer5': { // a 5-second countdown, ticking (t = seconds into the shot), the ring empties
      const left = Math.max(1, 5 - Math.floor(t * 1.25)), k = Math.min(0.999, (t * 1.25) % 1);
      ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, 7); inkFill(ctx, '#1f1a2e', ink, lw);
      ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, s * 0.36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left - k) / 5); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = `900 ${s * 0.4 * (1 + 0.15 * (1 - k))}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(left), 0, s * 0.02); ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.11}px ${FONT}`; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('SIRF 5 SECOND!', 0, -s * 0.6); ctx.fillText('SIRF 5 SECOND!', 0, -s * 0.6);
      break;
    }
    case 'waterplug': { // water thrown on the floor runs to the live cord: current jumps along the puddle (t = seconds into the shot)
      const k = Math.min(1, Math.max(0, t / 1.0));
      ctx.fillStyle = '#d9c6a3'; ctx.fillRect(-s, -s * 0.3, s * 2, s * 1.2);
      WaterPuddle(ctx, { x: -s * 0.5 + k * s * 0.35, y: s * 0.35, rx: s * 0.65, ry: s * 0.2, seed: 7, spread: 0.3 + 0.7 * k, flow: { angle: 0, k: 0.5 * (1 - k) }, t });
      ctx.strokeStyle = '#2b2d42'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(s * 0.9, -s * 0.2); ctx.quadraticCurveTo(s * 0.5, s * 0.4, s * 0.1, s * 0.33); ctx.stroke();
      ctx.strokeStyle = '#d4a373'; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(s * 0.12, s * 0.33); ctx.lineTo(s * 0.06, s * 0.28); ctx.moveTo(s * 0.12, s * 0.33); ctx.lineTo(s * 0.06, s * 0.38); ctx.stroke();
      if (k > 0.6) for (let i = 0; i < 5; i++) { // current runs through the water
        ctx.save(); ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = s * 0.012; ctx.shadowColor = '#7ad7ff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(s * 0.08, s * 0.33);
        for (let j = 1; j <= 6; j++) ctx.lineTo(s * 0.08 - j * s * 0.13 + Math.sin(t * 40 + i * 2 + j) * s * 0.03, s * 0.33 + Math.sin(i * 1.7 + j * 2.3 + t * 30) * s * 0.07); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.02; ctx.strokeStyle = '#000';
      ctx.strokeText('PAANI + CURRENT = KHATRA!', 0, -s * 0.55); ctx.fillText('PAANI + CURRENT = KHATRA!', 0, -s * 0.55);
      break;
    }
    case 'chappal': { // a blue rubber chappal on the wet floor, and a hand grabbing a green shirt to pull (t = seconds)
      ctx.save(); ctx.scale(0.66, 0.66); // drawn on a wide canvas: fit it inside the 9:16 frame
      ctx.fillStyle = '#d9c6a3'; ctx.fillRect(-s, s * 0.05, s * 2, s);
      WaterPuddle(ctx, { x: -s * 0.35, y: s * 0.45, rx: s * 0.56, ry: s * 0.14, seed: 4, t });
      ctx.save(); ctx.translate(-s * 0.4, s * 0.3); ctx.rotate(-0.2);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.18, s * 0.42, Math.PI / 2, 0, 7); inkFill(ctx, '#3a86ff', ink, lw); // sole
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.13, s * 0.36, Math.PI / 2, 0, 7); ctx.fillStyle = '#8ecae6'; ctx.fill();
      ctx.strokeStyle = '#1d3557'; ctx.lineWidth = s * 0.04; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.1); ctx.lineTo(s * 0.05, 0); ctx.lineTo(-s * 0.2, s * 0.1); ctx.stroke(); // V strap
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.06}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('RUBBER', s * 0.22, s * 0.02);
      ctx.restore();
      // the shirt (green) gathered in a fist, pulled back with a little tug
      const tug = Math.sin(Math.min(1, Math.max(0, t / 0.6)) * Math.PI) * s * 0.06;
      ctx.save(); ctx.translate(s * 0.4 - tug, -s * 0.15);
      ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.4); ctx.quadraticCurveTo(s * 0.1, -s * 0.15, 0, 0); ctx.quadraticCurveTo(s * 0.15, s * 0.2, s * 0.45, s * 0.35); ctx.closePath(); inkFill(ctx, '#2e8b57', ink, lw);
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 0.12 + i * s * 0.08, s * 0.07, s * 0.045, 0.2, 0, 7); inkFill(ctx, '#e0a07a', ink, lw); }
      ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = s * 0.14; ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(-s * 0.55, s * 0.1); ctx.stroke();
      ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = s * 0.12; ctx.stroke(); // Chachi's sleeve
      ctx.restore();
      ctx.restore();
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.085}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
      ctx.strokeText('CHAPPAL + SHIRT SE KHEENCHO?', 0, -s * 0.45); ctx.fillText('CHAPPAL + SHIRT SE KHEENCHO?', 0, -s * 0.45);
      break;
    }
    case 'glass': { // option 1: a glass of water tipped up, head tilted back (t = seconds)
      ctx.save(); ctx.scale(0.8, 0.8);
      ctx.fillStyle = '#f2e3c4'; ctx.fillRect(-s, s * 0.12, s * 2, s);
      const tip = -0.35 - Math.min(1, t / 0.8) * 0.5;
      ctx.save(); ctx.translate(-s * 0.1, -s * 0.1); ctx.rotate(tip);
      ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.38); ctx.lineTo(s * 0.2, -s * 0.38); ctx.lineTo(s * 0.15, s * 0.32); ctx.lineTo(-s * 0.15, s * 0.32); ctx.closePath(); inkFill(ctx, 'rgba(190,230,250,0.75)', ink, lw);
      ctx.save(); ctx.clip(); ctx.rotate(-tip); WaterSurface(ctx, { x0: -s * 0.6, x1: s * 0.6, y: -s * 0.12, bottom: s * 0.4, amp: s * 0.015, wave: s * 0.3, width: s * 0.01, glints: 4, t }); ctx.restore(); // the water stays level while the glass tips
      ctx.restore();
      WaterStream(ctx, { x: -s * 0.36, y: -s * 0.2, via: [-s * 0.46, -s * 0.18], x2: -s * 0.48, y2: s * 0.42, w: s * 0.06, flow: Math.min(1, Math.max(0, (t - 0.5) * 3)), t }); if (t > 0.6) WaterSplash(ctx, { x: -s * 0.48, y: s * 0.4, loop: true, every: 0.5, dur: 0.5, count: 9, power: s * 0.5, gravity: s * 2.4, size: s * 0.02, t });
      ctx.restore();
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
      ctx.strokeText('PAANI + SAR PEECHE?', 0, -s * 0.55); ctx.fillText('PAANI + SAR PEECHE?', 0, -s * 0.55);
      break;
    }
    case 'fingermouth': { // option 2: wide open mouth, a lump stuck far back, a finger pushing in (t = seconds)
      ctx.save(); ctx.scale(0.82, 0.82);
      ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.55, s * 0.42, 0, 0, 7); inkFill(ctx, '#7a1f2b', ink, lw);
      ctx.beginPath(); ctx.ellipse(0, s * 0.28, s * 0.3, s * 0.12, 0, 0, 7); inkFill(ctx, '#ef7f93', ink, lw);   // tongue
      ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.15, s * 0.1, 0, 0, 7); inkFill(ctx, '#e0b46a', ink, lw);   // the roti lump
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(sx * (s * 0.1 + i * s * 0.14) - s * 0.05, -s * 0.37 + i * s * 0.015, s * 0.1, s * 0.09, 6); inkFill(ctx, '#fff', ink, lw * 0.6); }
      const push = Math.min(1, t / 0.9);
      ctx.save(); ctx.translate(s * 0.7 - push * s * 0.62, s * 0.52 - push * s * 0.6); ctx.rotate(-0.65);
      ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.moveTo(s * 0.5, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.strokeStyle = '#e0a07a'; ctx.lineWidth = s * 0.16; ctx.stroke(); ctx.restore();
      ctx.restore();
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
      ctx.strokeText('UNGLI DAAL KE NIKAALO?', 0, -s * 0.62); ctx.fillText('UNGLI DAAL KE NIKAALO?', 0, -s * 0.62);
      break;
    }
    case 'heimlich': { // option 3: from behind, a fist above the navel, thrust in and up (t = seconds)
      ctx.save(); ctx.scale(0.8, 0.8);
      ctx.beginPath(); ctx.moveTo(-s * 0.32, -s * 0.5); ctx.quadraticCurveTo(-s * 0.4, s * 0.1, -s * 0.3, s * 0.7); ctx.lineTo(s * 0.3, s * 0.7); ctx.quadraticCurveTo(s * 0.4, s * 0.1, s * 0.32, -s * 0.5); ctx.closePath(); inkFill(ctx, '#2e8b57', ink, lw);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.025, 0, 7); ctx.fill();                       // navel
      const th = Math.max(0, Math.sin(t * 5)) ;
      ctx.save(); ctx.translate(0, s * 0.02 - th * s * 0.06);
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.17; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.25); ctx.lineTo(-s * 0.08, s * 0.05); ctx.moveTo(s * 0.5, s * 0.25); ctx.lineTo(s * 0.08, s * 0.05); ctx.stroke();
      ctx.strokeStyle = '#e0a07a'; ctx.lineWidth = s * 0.13; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.13, s * 0.1, 0, 0, 7); inkFill(ctx, '#e0a07a', ink, lw); ctx.restore();
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = s * 0.03; ctx.setLineDash([s * 0.05, s * 0.04]); ctx.beginPath(); ctx.moveTo(-s * 0.15, s * 0.45); ctx.quadraticCurveTo(0, s * 0.1, s * 0.15, -s * 0.2); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.085}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
      ctx.strokeText('NAABHI KE UPAR, JHATKE?', 0, -s * 0.62); ctx.fillText('NAABHI KE UPAR, JHATKE?', 0, -s * 0.62);
      break;
    }
    case 'gapfall': { // looking down through the forced door gap: the dark shaft, a chappal tumbling away (t = seconds)
      ctx.fillStyle = '#0b0b10'; ctx.fillRect(-s * 0.32, -s * 0.8, s * 0.64, s * 1.6);
      ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = s * 0.012; for (const x of [-0.18, 0.18]) { ctx.beginPath(); ctx.moveTo(s * x, -s * 0.8); ctx.lineTo(s * x * 0.6, s * 0.8); ctx.stroke(); }
      ctx.fillStyle = '#9c9c9c'; ctx.fillRect(-s * 0.32, -s * 0.75, s * 0.64, s * 0.1);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.rect(sd < 0 ? -s * 0.7 : s * 0.32, -s * 0.8, s * 0.38, s * 1.6); inkFill(ctx, '#adb5bd', ink, lw); }
      const k = Math.min(1, Math.max(0, t / 1.4)), sz = s * 0.16 * (1 - 0.8 * k);
      ctx.save(); ctx.translate(Math.sin(t * 3) * s * 0.05, -s * 0.5 + k * k * s * 1.1); ctx.rotate(t * 5);
      ctx.beginPath(); ctx.ellipse(0, 0, sz * 0.45, sz, 0, 0, 7); inkFill(ctx, '#3a86ff', ink, lw * (1 - 0.6 * k)); ctx.restore();
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
      ctx.strokeText('CHAPPAL GAYI SHAFT MEIN!', 0, -s * 0.66); ctx.fillText('CHAPPAL GAYI SHAFT MEIN!', 0, -s * 0.66);
      break;
    }
    case 'shaftroof': { // the dark lift roof in the shaft: cables, a heavy counterweight sliding past, no light (t = seconds)
      ctx.fillStyle = '#121419'; ctx.fillRect(-s * 0.7, -s * 0.85, s * 1.4, s * 1.7);
      roundRect(ctx, -s * 0.6, s * 0.35, s * 1.2, s * 0.2, s * 0.03); inkFill(ctx, '#4a4e57', ink, lw); // cabin roof
      ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = s * 0.02; for (const x of [-0.08, 0, 0.08]) { ctx.beginPath(); ctx.moveTo(s * x, -s * 0.85); ctx.lineTo(s * x, s * 0.36); ctx.stroke(); }
      const cy = -s * 0.9 + ((t * 0.5) % 1) * s * 1.3; // counterweight sliding down past the roof
      roundRect(ctx, s * 0.35, cy, s * 0.22, s * 0.45, s * 0.02); inkFill(ctx, '#6c4a2b', ink, lw);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(s * 0.37, cy + s * 0.04 + i * s * 0.1, s * 0.18, s * 0.03); }
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 ${s * 0.05}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('COUNTERWEIGHT', s * 0.46, cy - s * 0.03);
      ctx.fillStyle = '#ff4d4d'; ctx.font = `900 ${s * 0.09}px ${FONT}`; ctx.lineWidth = s * 0.018; ctx.strokeStyle = '#000';
      ctx.strokeText('SIRF RESCUE TEAM!', 0, -s * 0.66); ctx.fillText('SIRF RESCUE TEAM!', 0, -s * 0.66);
      break;
    }
    case 'gasknob': { // stove knob panel: ON → OFF
      roundRect(ctx, -s * 0.55, -s * 0.3, s * 1.1, s * 0.6, s * 0.08); inkFill(ctx, '#2b2d42', ink, lw);
      const k = Math.min(1, Math.max(0, (t - 0.5) / 0.5));
      ctx.save(); ctx.translate(0, 0); ctx.rotate(-Math.PI / 2 * k);
      ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 7); inkFill(ctx, '#e63946', ink, lw); ctx.fillStyle = '#fff'; ctx.fillRect(-s * 0.025, -s * 0.18, s * 0.05, s * 0.14); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.font = `900 ${s * 0.1}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('ON', 0, -s * 0.24); ctx.fillText('OFF', -s * 0.36, 0);
      break;
    }
    case 'chaispill': { // frame-0 insert: a steel glass of boiling chai tips over onto the open hand (t = seconds)
      ctx.save(); ctx.scale(0.82, 0.82);
      ctx.fillStyle = '#c9a27a'; ctx.fillRect(-s, s * 0.05, s * 2, s * 1.2);                               // the counter top
      const k = Math.min(1, t / 0.6);
      openHand(ctx, s * 0.05, s * 0.42, s * 0.62, '#e0a07a', ink, lw, Math.min(1, Math.max(0, (t - 0.35) / 0.6)));
      ctx.save(); ctx.translate(-s * 0.2, -s * 0.3); ctx.rotate(-0.15 - k * 1.25);
      ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.26); ctx.lineTo(s * 0.16, -s * 0.26); ctx.lineTo(s * 0.12, s * 0.24); ctx.lineTo(-s * 0.12, s * 0.24); ctx.closePath(); inkFill(ctx, '#c8ced6', ink, lw);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-s * 0.11, -s * 0.2, s * 0.04, s * 0.38);
      ctx.restore();
      if (t > 0.3) { // the chai stream and the splash on the palm
        ctx.strokeStyle = '#9b5a2a'; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(-s * 0.02, -s * 0.36); ctx.quadraticCurveTo(s * 0.1, -s * 0.15, s * 0.06, s * 0.3); ctx.stroke();
        ctx.fillStyle = '#9b5a2a'; for (let i = 0; i < 7; i++) { const ph = (t * 1.8 + i / 7) % 1; ctx.beginPath(); ctx.arc(s * 0.06 + Math.cos(i * 2.1) * ph * s * 0.35, s * 0.3 - Math.sin(ph * Math.PI) * s * 0.18, s * 0.025 * (1 - ph * 0.6), 0, 7); ctx.fill(); }
      }
      steam(ctx, s * 0.06, s * 0.15, s, t, 5, 0.85);
      ctx.restore();
      break;
    }
    case 'toothpaste': { // option 1: a tube squeezes a white stripe of paste onto the red, burnt palm (t = seconds)
      ctx.save(); ctx.scale(0.82, 0.82);
      ctx.fillStyle = '#c9a27a'; ctx.fillRect(-s, s * 0.05, s * 2, s * 1.2);
      openHand(ctx, 0, s * 0.42, s * 0.62, '#e0a07a', ink, lw, 1);
      const k = Math.min(1, t / 1.1);
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.075 + lw * 2; ctx.beginPath(); ctx.moveTo(-s * 0.22, s * 0.34); ctx.lineTo(-s * 0.22 + k * s * 0.4, s * 0.3); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.075; ctx.stroke();
      ctx.strokeStyle = '#4ea8de'; ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.34); ctx.lineTo(-s * 0.2 + k * s * 0.36, s * 0.3); ctx.stroke(); // blue gel stripe
      ctx.save(); ctx.translate(-s * 0.22 + k * s * 0.4 + s * 0.08, s * 0.05); ctx.rotate(-0.75);                          // the tube follows the stripe
      ctx.beginPath(); ctx.moveTo(-s * 0.09, 0); ctx.lineTo(s * 0.09, 0); ctx.lineTo(s * 0.12, -s * 0.5); ctx.lineTo(-s * 0.12, -s * 0.5); ctx.closePath(); inkFill(ctx, '#ffffff', ink, lw);
      ctx.fillStyle = '#e63946'; ctx.fillRect(-s * 0.1, -s * 0.36, s * 0.2, s * 0.12);
      ctx.beginPath(); ctx.rect(-s * 0.05, 0, s * 0.1, s * 0.07); inkFill(ctx, '#4ea8de', ink, lw);
      ctx.restore();
      steam(ctx, 0, s * 0.15, s, t, 3, 0.6);
      ctx.restore();
      macroLabel(ctx, 'TOOTHPASTE LAGAO?', s);
      break;
    }
    case 'tapwater': { // option 2: the hand under a running tap, a 20 MINUTE timer ticking (t = seconds)
      ctx.save(); ctx.scale(0.82, 0.82);
      ctx.fillStyle = '#d8dee6'; ctx.fillRect(-s, s * 0.05, s * 2, s * 1.2);                               // steel sink
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = s * 0.01; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-s, s * (0.15 + i * 0.18)); ctx.lineTo(s, s * (0.15 + i * 0.18)); ctx.stroke(); }
      openHand(ctx, s * 0.05, s * 0.48, s * 0.6, '#e0a07a', ink, lw, Math.max(0.25, 1 - t / 4));
      roundRect(ctx, -s * 0.36, -s * 0.5, s * 0.5, s * 0.1, s * 0.04); inkFill(ctx, '#adb5bd', ink, lw);   // the tap
      roundRect(ctx, s * 0.04, -s * 0.5, s * 0.1, s * 0.2, s * 0.03); inkFill(ctx, '#adb5bd', ink, lw);
      WaterPuddle(ctx, { x: s * 0.09, y: s * 0.36, rx: s * 0.2, ry: s * 0.06, seed: 3, wobble: 5, alpha: 0.85, t });
      WaterStream(ctx, { x: s * 0.09, y: -s * 0.3, x2: s * 0.09, y2: s * 0.34, w: s * 0.085, seed: 2, t });
      WaterSplash(ctx, { x: s * 0.09, y: s * 0.32, loop: true, every: 0.5, dur: 0.5, count: 14, power: s * 0.8, gravity: s * 3, size: s * 0.022, arc: 2.6, t });
      const left = Math.max(0, 20 * 60 - Math.floor(t * 9)), mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
      roundRect(ctx, s * 0.32, -s * 0.42, s * 0.42, s * 0.2, s * 0.05); inkFill(ctx, '#1f1a2e', ink, lw);
      ctx.fillStyle = '#7ee08a'; ctx.font = `900 ${s * 0.11}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${mm}:${ss}`, s * 0.53, -s * 0.32);
      ctx.restore();
      macroLabel(ctx, 'NAL KA PAANI, 20 MINUTE?', s, '#ffd23f', -0.62, 0.085);
      break;
    }
    case 'icerub': { // option 3: an ice cube rubbed hard on the burnt palm, frost sparkles (t = seconds)
      ctx.save(); ctx.scale(0.82, 0.82);
      ctx.fillStyle = '#c9a27a'; ctx.fillRect(-s, s * 0.05, s * 2, s * 1.2);
      openHand(ctx, 0, s * 0.42, s * 0.62, '#e0a07a', ink, lw, 1);
      const rx = Math.sin(t * 9) * s * 0.14;
      ctx.save(); ctx.translate(rx, s * 0.32); ctx.rotate(0.2 + Math.sin(t * 9) * 0.1);
      roundRect(ctx, -s * 0.14, -s * 0.13, s * 0.28, s * 0.26, s * 0.05); inkFill(ctx, 'rgba(200,235,255,0.85)', ink, lw);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-s * 0.09, -s * 0.09, s * 0.05, s * 0.12);
      ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.012;
      for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1, px = Math.cos(i * 2.4) * s * 0.3, py = s * 0.3 + Math.sin(i * 1.9) * s * 0.18, r = s * 0.035 * Math.sin(ph * Math.PI);
        ctx.beginPath(); ctx.moveTo(px - r, py); ctx.lineTo(px + r, py); ctx.moveTo(px, py - r); ctx.lineTo(px, py + r); ctx.stroke(); }
      ctx.restore();
      macroLabel(ctx, 'BARF RAGDO?', s);
      break;
    }
    default: break;
  }
  ctx.restore();
}
