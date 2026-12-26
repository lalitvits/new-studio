// Close-ups for dharam.gita.gyan #7 (used as prop.kind in a macro shot, like realmacro.js). Origin = centre of the picture
// (540, 0.43 H), units = pixels; t = seconds into the shot. The place behind is drawn blurred by the renderer.
import { limb, hand, tone } from './human.js';
import { brokenWheel } from './epic.js';

const c01 = (v) => Math.max(0, Math.min(1, v)), sm = (x) => x * x * (3 - 2 * x);
const KRISHNA = '#6f96c4', ARJUN = '#b9794c';
function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function dust(ctx, y, t, n, a = 0.5) { for (let i = 0; i < n; i++) { const q = ((t * 0.3 + i / n) % 1), x = -600 + ((i * 263) % 1200) + Math.sin(t + i) * 30; ctx.fillStyle = `rgba(230,190,140,${a * (1 - q)})`; ctx.beginPath(); ctx.arc(x, y - q * 400, 4 + q * 10, 0, 7); ctx.fill(); } }
function ground(ctx, y) { const g = ctx.createLinearGradient(0, y - 80, 0, y + 900); g.addColorStop(0, 'rgba(150,92,58,0.0)'); g.addColorStop(0.12, '#8a5034'); g.addColorStop(1, '#3a2016'); ctx.fillStyle = g; ctx.fillRect(-800, y - 80, 1600, 1400);
  for (let i = 0; i < 40; i++) { const x = -700 + ((i * 157) % 1400), yy = y + ((i * 89) % 600); ctx.fillStyle = 'rgba(40,20,12,0.35)'; ctx.beginPath(); ctx.ellipse(x, yy, 10 + (i % 5) * 4, 4, 0, 0, 7); ctx.fill(); } }
function bangle(ctx, x, y, r, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#a86a14'); g.addColorStop(0.45, '#fff0a8'); g.addColorStop(1, '#8a5210'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-r, -r * 0.32, 2 * r, r * 0.64, r * 0.3); ctx.fill(); ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#c0182a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, 7); ctx.fill(); ctx.restore(); }

export const DK_MACROS = {
  // 'टूटा पहिया उठाया': Krishna's hand comes down, closes on the rim of a broken wheel in the dust and lifts it (the wheel turns upright)
  dkgrab(ctx, t) {
    ground(ctx, 230);
    const reach = sm(c01(t / 0.32)), lift = sm(c01((t - 0.38) / 0.62)); // fast: the shot is ~1.1 s
    const wy = 330 - lift * 520, tilt = 0.55 + (1 - 0.55) * lift; // lying (squashed) → upright
    ctx.fillStyle = `rgba(20,10,8,${0.45 * (1 - lift * 0.7)})`; ctx.beginPath(); ctx.ellipse(0, 360, 300, 50, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(-40, wy); ctx.scale(8.6, 8.6 * tilt); brokenWheel(ctx, 0, 0, 31, 0.6 - lift * 0.5 + Math.sin(t * 1.4) * 0.02); ctx.restore();
    if (lift > 0) dust(ctx, 360, t * 3, 16, 0.6 * (1 - lift * 0.5));
    // the arm from the top right: shoulder off frame, fist on the rim (top of the wheel), one jointed drawing; bracelet at the wrist
    const K = 17, hx = 60 + (1 - reach) * 200, hy = wy - 31 * 8.6 * tilt + 30 - (1 - reach) * 420, E = { x: 15, y: -24 }, Sh = { x: 30, y: -66 };
    ctx.save(); ctx.translate(hx, hy); ctx.scale(K, K);
    limb(ctx, [Sh, E, { x: 0, y: -2 }], 10.4, 6.2, KRISHNA); ctx.scale(1.5, 1.5); hand(ctx, 0, 0, Math.PI / 2 + 0.3, 1, tone(KRISHNA, -0.05), reach > 0.85 ? 'hold' : 'soft');
    ctx.restore(); bangle(ctx, hx + E.x * K * 0.22, hy + E.y * K * 0.22, 62, Math.atan2(E.y, E.x) + Math.PI / 2);
  },
  // Arjun clasps Krishna's feet to stop him: blue feet with gold anklets under the yellow peetambar, Arjun's hands with gold bracers
  dkfeet(ctx, t) {
    ground(ctx, 300); glow(ctx, 0, 100, 760, '255,214,120', 0.34 + 0.06 * Math.sin(t * 2));
    for (const s of [-1, 1]) { // the two feet, a little apart, toes toward the camera-right
      const fx = s * 170, sk = tone(KRISHNA, s > 0 ? -0.08 : 0.04), ed = tone(KRISHNA, -0.5);
      ctx.fillStyle = 'rgba(20,10,8,0.45)'; ctx.beginPath(); ctx.ellipse(fx + 20, 330, 200, 36, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(fx, 0);
      limb(ctx, [{ x: 0, y: -320 }, { x: 6, y: -120 }, { x: 0, y: 90 }], 250, 190, sk);
      ctx.fillStyle = sk; ctx.strokeStyle = ed; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-64, 70); ctx.quadraticCurveTo(-90, 320, 20, 330); ctx.lineTo(170, 326); ctx.quadraticCurveTo(230, 300, 170, 250); ctx.quadraticCurveTo(80, 190, 62, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(96 + i * 22, 318 - i * 4, 14 - i, 11 - i * 0.8, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, 70, 74, 18, 0, 0, Math.PI); ctx.stroke(); // anklet with little bells
      for (let i = 0; i < 7; i++) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(-58 + i * 19, 88 + Math.sin(i) * 3, 7, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    { // peetambar hem, swaying, over the shins
      const sw = Math.sin(t * 1.7) * 14, top = -760, hem = -300; const P = new Path2D(); P.moveTo(-430, top); P.lineTo(430, top); P.lineTo(400 + sw, hem); P.quadraticCurveTo(0 + sw, hem + 60, -400 + sw, hem); P.closePath();
      const g = ctx.createLinearGradient(-400, 0, 400, 0); g.addColorStop(0, '#ffd45a'); g.addColorStop(0.5, '#eeb52c'); g.addColorStop(1, '#b8801a'); ctx.fillStyle = g; ctx.fill(P);
      ctx.save(); ctx.clip(P); for (let i = 0; i < 14; i++) { ctx.strokeStyle = i % 2 ? 'rgba(140,80,10,0.5)' : 'rgba(255,240,170,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-400 + i * 60, top); ctx.quadraticCurveTo(-390 + i * 60 + sw * 0.5, (top + hem) / 2, -380 + i * 58 + sw, hem + 30); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = '#d9531e'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(400 + sw, hem - 10); ctx.quadraticCurveTo(0 + sw, hem + 50, -400 + sw, hem - 10); ctx.stroke();
      ctx.strokeStyle = '#f3cf63'; ctx.lineWidth = 6; ctx.stroke();
    }
    // Arjun (kneeling, below the frame) reaches up with both hands and closes them round Krishna's ankles
    const k = sm(c01(t / 0.6)), K = 19;
    for (const s of [-1, 1]) {
      const wx = s * 175, wy = 170 + (1 - k) * 700, E = { x: s * 5, y: 30 }, Sh = { x: s * 9, y: 84 };
      ctx.save(); ctx.translate(wx, wy); ctx.scale(K, K);
      limb(ctx, [Sh, E, { x: 0, y: 2 }], 10.4, 6.4, tone(ARJUN, s > 0 ? -0.06 : 0.02));
      ctx.scale(1.7, 1.7); hand(ctx, 0, 0, -Math.PI / 2 - s * 0.1, s, tone(ARJUN, -0.04), k > 0.85 ? 'hold' : 'soft');
      ctx.restore(); bangle(ctx, wx + E.x * K * 0.3, wy + E.y * K * 0.3, 76, Math.atan2(E.y, E.x) + Math.PI / 2);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const q = ((t * 0.18 + i / 24) % 1), x = -500 + ((i * 211) % 1000); ctx.fillStyle = `rgba(255,236,170,${0.6 * (1 - q)})`; ctx.beginPath(); ctx.arc(x, 300 - q * 900, 4 + 3 * Math.sin(i + t * 3), 0, 7); ctx.fill(); } ctx.restore();
  },
};
