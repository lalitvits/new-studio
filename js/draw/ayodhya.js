// dharam.gita.gyan set (dk-08): Ayodhya. o.ay.scene 'ghat' (default) = the stone ghat on the Sarayu at dusk, the city across the river;
// 'sabha' = Shri Ram's royal court. o.calm 0 (tense, smoky dusk) .. 1 (soft golden light). o.lt = seconds into the shot.
// o.ay (every value a number or a timed change {from, to, at, dur}, seconds into the shot):
//   volley 0..1   glowing arrows from `from` {x, y} to `to` {x, y} (world, mid layer); each one turns into a flower on the aura
//   bloomR px     the radius round `to` where an arrow becomes a flower (default 230)
//   heap 0..1     flowers piled at the foot of the target (heapX, world x)
//   gada {x}      Hanuman ji's gada lying on the stone, unused
//   naam {x, y, s, a}  the name 'राम' in golden light
//   halo {x, y, r, a}  a golden glow behind a person;  ring 0..1 a ring of light at `to` (the aura where the arrows land)
import { gada } from './hanuman.js';

const c01 = (v) => Math.max(0, Math.min(1, v));
const sm = (x) => x * x * (3 - 2 * x);
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const px = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mx = (a, b, k, al = 1) => { const A = px(a), B = px(b); return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * c01(k))).join(',')},${al})`; };
const ev = (v, lt, d = 0) => (v === undefined || v === null ? d : typeof v === 'number' ? v : (v.from ?? 0) + ((v.to ?? 1) - (v.from ?? 0)) * sm(c01((lt - (v.at || 0)) / (v.dur || 1))));
function glow(ctx, x, y, r, col, a, sq = 1) { if (a <= 0.003) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, sq); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
function cloud(ctx, x, y, w, h, seed, lit, dark, a) { const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).join(','); for (const [dy, col, al] of [[h * 0.3, rgb(dark), a * 0.4], [-h * 0.1, rgb(lit), a * 0.5]]) for (let i = 0; i < 14; i++) { const q = i / 13 - 0.5, r = h * (1 + hash(seed + i) * 0.8) * Math.cos(q * Math.PI) ** 0.6 + 1; glow(ctx, x + q * w, y + dy - r * 0.2, r * 1.6, col, al, 0.5); } }
const INK = '#2b1a12';

// ---------- small things ----------
function diya(ctx, x, y, s, t, f) { // a clay lamp with a live flame
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(ctx, 0, -22, 90, '255,180,80', 0.35 + 0.1 * Math.sin(t * 9 + f));
  ctx.fillStyle = '#8a4422'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -10); ctx.quadraticCurveTo(0, 16, 26, -10); ctx.quadraticCurveTo(30, -16, 20, -14); ctx.lineTo(-20, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c86a34'; ctx.beginPath(); ctx.ellipse(0, -13, 21, 4, 0, 0, 7); ctx.fill();
  const fh = 26 + Math.sin(t * 11 + f) * 4, sw = Math.sin(t * 7 + f * 3) * 3;
  for (const [k, col] of [[1, '#ff8a1e'], [0.65, '#ffd25a'], [0.32, '#fff8dc']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(14 - 6 * k, -16); ctx.quadraticCurveTo(14 - 8 * k, -16 - fh * 0.5 * k, 14 + sw, -16 - fh * k); ctx.quadraticCurveTo(14 + 8 * k, -16 - fh * 0.5 * k, 14 + 6 * k, -16); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function marigold(ctx, x, y, r, rot, col = '#f28c28') { // a round flower of many petals
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (let ring = 0; ring < 3; ring++) { const rr = r * (1 - ring * 0.28), n = 12 - ring * 2; ctx.fillStyle = ring === 2 ? '#ffd23d' : ring ? mx(col, '#ffd23d', 0.4) : col; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + ring * 0.3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr * 0.55, Math.sin(a) * rr * 0.55, rr * 0.5, rr * 0.32, a, 0, 7); ctx.fill(); } }
  ctx.fillStyle = 'rgba(120,50,10,0.5)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, 7); ctx.fill(); ctx.restore();
}
function lotus(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (const [n, sc, c0, c1] of [[8, 1, '#f7a6c0', '#e0557f'], [6, 0.72, '#ffd0de', '#f07aa0']]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; ctx.save(); ctx.rotate(a); const g = ctx.createLinearGradient(0, 0, 0, -r * sc); g.addColorStop(0, c1); g.addColorStop(1, c0); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.42 * sc, -r * 0.55 * sc, 0, -r * sc); ctx.quadraticCurveTo(-r * 0.42 * sc, -r * 0.55 * sc, 0, 0); ctx.fill(); ctx.strokeStyle = 'rgba(150,40,70,0.35)'; ctx.lineWidth = r * 0.03; ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#ffd23d'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, 7); ctx.fill(); ctx.restore();
}
const FLOWER = (ctx, i, x, y, r, rot) => { const k = hash(i * 3 + 1); if (k < 0.45) marigold(ctx, x, y, r, rot); else if (k < 0.7) marigold(ctx, x, y, r * 0.9, rot, '#ffc83d'); else lotus(ctx, x, y, r * 1.1, rot); };

// ---------- the arrows that become flowers ----------
const GAP = 0.26, FLY = 0.62, FALL = 1.7;
function arrowsAndFlowers(ctx, t, lt, A) {
  const from = A.from || { x: -1200, y: -560 }, to = A.to || { x: 700, y: -480 }, R = A.bloomR ?? 230, dir = Math.sign(to.x - from.x) || 1;
  const v = (tt) => c01(ev(A.volley, lt - (t - tt), 0)); // volley amount at the moment of launch
  const i1 = Math.floor(t / GAP), i0 = i1 - Math.ceil((FLY + FALL) / GAP) - 1;
  const D = Math.hypot(to.x - from.x, to.y - from.y), qHit = 1 - R / D;
  ctx.save();
  for (let i = i0; i <= i1; i++) {
    const t0 = i * GAP + hash(i) * 0.12; if (t < t0 || v(t0) < 0.08 + hash(i + 9) * 0.9) continue;
    const ox = (hash(i + 3) - 0.5) * 120, oy = (hash(i + 4) - 0.5) * 180, tx = to.x + (hash(i + 5) - 0.5) * 60, ty = to.y + (hash(i + 6) - 0.5) * 120;
    const pt = (q) => ({ x: from.x + ox * (1 - q) + (tx - from.x - ox) * q, y: from.y + oy * (1 - q) + (ty - from.y - oy) * q - Math.sin(q * Math.PI) * (90 + hash(i + 7) * 60) });
    const age = t - t0, q = age / FLY;
    if (q < qHit) { // flying: a glowing streak with a trail
      const p = pt(q), p2 = pt(Math.max(0, q - 0.035)), ang = Math.atan2(p.y - p2.y, p.x - p2.x);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const tr = pt(Math.max(0, q - 0.16)); const g = ctx.createLinearGradient(tr.x, tr.y, p.x, p.y); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(1, 'rgba(255,240,190,0.85)'); ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.quadraticCurveTo(p2.x, p2.y, p.x, p.y); ctx.stroke(); glow(ctx, p.x, p.y, 70, '255,226,150', 0.6); ctx.restore();
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.strokeStyle = '#6a3c14'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.strokeStyle = '#f3cf63'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-150, -1); ctx.lineTo(-6, -1); ctx.stroke();
      ctx.fillStyle = '#e8eef4'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-4, -10); ctx.lineTo(2, 0); ctx.lineTo(-4, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c0232c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-148, 0); ctx.lineTo(-140, s * 12); ctx.lineTo(-112, s * 10); ctx.lineTo(-118, 0); ctx.closePath(); ctx.fill(); } ctx.restore();
    } else { // touched the aura: a flash, then a flower drifts down to the heap
      const hit = pt(qHit), fa = (age - qHit * FLY) / FALL; if (fa > 1) continue;
      if (fa < 0.22) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const k = fa / 0.22; glow(ctx, hit.x, hit.y, 60 + k * 140, '255,236,170', 0.9 * (1 - k)); ctx.strokeStyle = `rgba(255,240,190,${0.8 * (1 - k)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hit.x, hit.y, 30 + k * 120, 0, 7); ctx.stroke();
        for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283 + i; ctx.fillStyle = `rgba(255,214,120,${1 - k})`; ctx.beginPath(); ctx.arc(hit.x + Math.cos(a) * (20 + k * 110), hit.y + Math.sin(a) * (20 + k * 110), 6 * (1 - k) + 2, 0, 7); ctx.fill(); } ctx.restore(); }
      const gy = A.groundY ?? -20, fx = hit.x + dir * (hash(i + 11) * 460 - 90) * sm(fa) + Math.sin(fa * 7 + i) * 40, fy = hit.y + (gy - hit.y) * (fa * fa * 0.6 + fa * 0.4), op = fa > 0.85 ? (1 - fa) / 0.15 : 1, grow = Math.min(1, fa / 0.18);
      ctx.save(); ctx.globalAlpha = op; FLOWER(ctx, i, fx, fy, (20 + hash(i + 12) * 20) * (0.5 + 0.5 * grow), fa * 5 + i); ctx.restore();
    }
  }
  ctx.restore();
}
function heap(ctx, x, y, k, t) { if (k <= 0.01) return; const n = Math.round(46 * k); for (let i = 0; i < n; i++) { const a = hash(i + 200), b = hash(i + 300), r = 30 + hash(i + 400) * 16; FLOWER(ctx, i + 77, x + (a - 0.5) * 520 * (0.5 + k * 0.5), y - b * b * 80 * k + Math.sin(t * 1.3 + i) * 1.5, r, i * 1.7); } }
function haloAt(ctx, t, lt, H) { const a = c01(ev(H.a, lt, 1)); if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, H.x, H.y, H.r * (1 + 0.03 * Math.sin(t * 1.4)), '255,214,130', 0.55 * a); ctx.translate(H.x, H.y); ctx.rotate(t * 0.05); ctx.strokeStyle = `rgba(255,232,160,${0.4 * a})`; ctx.lineWidth = 4; for (let i = 0; i < 28; i++) { ctx.rotate(6.283 / 28); ctx.beginPath(); ctx.moveTo(H.r * 0.45, 0); ctx.lineTo(H.r * (0.75 + 0.12 * Math.sin(t * 2 + i)), 0); ctx.stroke(); } ctx.restore(); }
function ringAt(ctx, t, x, y, r, a) { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const q = ((t * 0.6 + k / 3) % 1); ctx.strokeStyle = `rgba(255,226,150,${a * 0.5 * (1 - q)})`; ctx.lineWidth = 10 * (1 - q) + 2; ctx.beginPath(); ctx.ellipse(x, y, r * (0.8 + q * 0.4), r * (0.86 + q * 0.4), 0, 0, 7); ctx.stroke(); } ctx.restore(); }

// ---------- Ayodhya on the far bank ----------
function shikhara(ctx, x, base, w, h, col, edge, flag, t) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.bezierCurveTo(x - w / 2, base - h * 0.55, x - w * 0.22, base - h * 0.92, x, base - h); ctx.bezierCurveTo(x + w * 0.22, base - h * 0.92, x + w / 2, base - h * 0.55, x + w / 2, base); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { const y = base - h * i * 0.15; ctx.beginPath(); ctx.moveTo(x - w * 0.5 * (1 - i * 0.13), y); ctx.lineTo(x + w * 0.5 * (1 - i * 0.13), y); ctx.stroke(); }
  ctx.fillStyle = edge; ctx.beginPath(); ctx.ellipse(x, base - h - 8, w * 0.08, 10, 0, 0, 7); ctx.fill(); ctx.fillRect(x - 2, base - h - 60, 4, 54);
  if (flag) { const wv = Math.sin(t * 3 + x) * 6; ctx.fillStyle = '#ff8a1e'; ctx.beginPath(); ctx.moveTo(x + 2, base - h - 60); ctx.quadraticCurveTo(x + 30, base - h - 54 + wv, x + 56, base - h - 44 + wv); ctx.lineTo(x + 2, base - h - 30); ctx.closePath(); ctx.fill(); }
}
function city(ctx, t, k, y) { // palaces, domes and temple spires of Ayodhya, warm-lit windows
  const far = mx('#6a4250', '#d79a7a', k), near = mx('#4e2e3c', '#b57a5e', k), edge = mx('#3a2030', '#8a5440', k);
  for (let i = 0; i < 16; i++) { const x = -2600 + i * 340 + hash(i) * 80, h = 140 + hash(i + 2) * 240; ctx.fillStyle = far; ctx.fillRect(x - 90, y - h * 0.5, 180, h * 0.5); shikhara(ctx, x, y - h * 0.5, 120, h * 0.6, far, edge, i % 3 === 0, t); }
  for (let i = 0; i < 9; i++) { const x = -2300 + i * 560 + hash(i + 20) * 120, h = 230 + hash(i + 21) * 200, w = 300 + hash(i + 22) * 160;
    ctx.fillStyle = near; ctx.fillRect(x - w / 2, y - h, w, h); // palace block
    ctx.fillStyle = edge; ctx.fillRect(x - w / 2 - 12, y - h - 10, w + 24, 16); ctx.fillRect(x - w / 2 - 6, y - h * 0.5, w + 12, 8);
    for (const [q, sw, sh] of [[-0.36, 0.2, 0.42], [0.36, 0.2, 0.42], [0, 0.4, 0.85]]) shikhara(ctx, x + q * w, y - h - 8, w * sw, w * sh, near, edge, q === 0, t);
    for (let r = 0; r < 3; r++) for (let j = 0; j < 5; j++) { const wx = x - w / 2 + 30 + j * (w - 60) / 4, wy = y - h + 50 + r * 60; ctx.fillStyle = `rgba(255,${190 + r * 10},110,${0.35 + 0.4 * (1 - k * 0.5) * (0.6 + 0.4 * Math.sin(t * 2 + i + j))})`; ctx.beginPath(); ctx.roundRect(wx - 8, wy - 14, 16, 26, [8, 8, 0, 0]); ctx.fill(); } }
}

// ---------- the ghat on the Sarayu ----------
function ghat(ctx, layer, t, o, A, lt) {
  const k = c01(o.calm || 0);
  if (layer === 'far') {
    const g = ctx.createLinearGradient(0, -2700, 0, -200); for (const [q, a, b] of [[0, '#2a1a3e', '#4a6aa0'], [0.4, '#7a3a52', '#e9a07a'], [0.72, '#d66a42', '#ffc888'], [1, '#f6a45a', '#ffe6b0']]) g.addColorStop(q, mx(a, b, k)); ctx.fillStyle = g; ctx.fillRect(-3800, -3400, 7600, 3500);
    const sx = 520, sy = -560 - k * 200; glow(ctx, sx, sy, 1500, '255,180,110', 0.5); glow(ctx, sx, sy, 380, '255,236,190', 0.9); ctx.fillStyle = mx('#ffcf8a', '#fff4d6', k); ctx.beginPath(); ctx.arc(sx, sy, 140, 0, 7); ctx.fill();
    for (let b = 0; b < 7; b++) { const cx = ((hash(b + 5) * 4200 + t * (12 + b * 4)) % 4200) - 2100, cy = -2300 + b * 220; cloud(ctx, cx, cy, 900 + hash(b) * 500, 120 + hash(b + 1) * 70, b * 13, mx('#e88a6a', '#fff0d8', k, 0.5), mx('#5a3048', '#d89a8a', k, 0.5), 0.55); }
    city(ctx, t, k, -250);
    const hz = ctx.createLinearGradient(0, -560, 0, -230); hz.addColorStop(0, mx('#f08a5a', '#ffd9a0', k, 0)); hz.addColorStop(1, mx('#f0a070', '#ffe8c0', k, 0.55)); ctx.fillStyle = hz; ctx.fillRect(-3800, -560, 7600, 330);
    ctx.strokeStyle = 'rgba(50,25,30,0.7)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const bx = -1500 + ((hash(i) * 3000 + t * (45 + i * 8)) % 3200), by = -1500 - hash(i + 3) * 600, w = 22 + hash(i + 8) * 10, q = Math.sin(t * 6 + i * 2) * 10; ctx.beginPath(); ctx.moveTo(bx - w, by + q); ctx.quadraticCurveTo(bx - w / 2, by - 8, bx, by); ctx.quadraticCurveTo(bx + w / 2, by - 8, bx + w, by + q); ctx.stroke(); }
  } else if (layer === 'bg') { // the far bank's trees and the wide river
    ctx.fillStyle = mx('#3a2a2a', '#7a6a4a', k); ctx.beginPath(); ctx.moveTo(-3600, -250); for (let x = -3600; x <= 3600; x += 70) ctx.lineTo(x, -262 - Math.abs(Math.sin(x * 0.011)) * 40 - hash(Math.round(x)) * 30); ctx.lineTo(3600, -236); ctx.closePath(); ctx.fill();
    const w = ctx.createLinearGradient(0, -240, 0, 0); w.addColorStop(0, mx('#6a5a7a', '#f0c49a', k)); w.addColorStop(0.3, mx('#2e5a6e', '#5aa6a8', k)); w.addColorStop(1, mx('#183a4a', '#2E8A8F', k)); ctx.fillStyle = w; ctx.fillRect(-3600, -240, 7200, 260);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 110; i++) { const q = hash(i + 2), y = -235 + q * 230, len = 20 + q * 90, x = ((hash(i + 7) * 7200 + t * (20 + q * 50)) % 7200) - 3600, near = Math.abs(x - 520 * 0.68) < 600 ? 1 : 0.35; ctx.strokeStyle = `rgba(255,${210 + q * 30},150,${(0.25 + 0.5 * near) * (0.5 + 0.5 * Math.sin(t * 3 + i))})`; ctx.lineWidth = 2 + q * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke(); } ctx.restore();
    for (let i = 0; i < 9; i++) { const x = ((hash(i + 40) * 5000 + t * (18 + hash(i) * 10)) % 5000) - 2500, y = -140 + hash(i + 41) * 120; diya(ctx, x, y + Math.sin(t * 1.5 + i) * 3, 0.9 + hash(i + 3) * 0.4, t, i); } // diyas floating on the river
    { const bx = ((t * 22) % 5200) - 2600; ctx.save(); ctx.translate(bx, -170); ctx.fillStyle = mx('#3a2418', '#6a4024', k); ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(0, 50, 160, 0); ctx.lineTo(130, -12); ctx.lineTo(-130, -12); ctx.closePath(); ctx.fill(); ctx.fillRect(-4, -150, 8, 140); ctx.fillStyle = mx('#d8c8a8', '#fff0d0', k, 0.85); ctx.beginPath(); ctx.moveTo(4, -146); ctx.quadraticCurveTo(80, -100, 70, -24); ctx.lineTo(4, -24); ctx.closePath(); ctx.fill(); ctx.restore(); }
  } else if (layer === 'mid') { // the stone ghat: steps down to the water, slabs, diyas, a peepal and a small shrine
    for (let s = 0; s < 3; s++) { const y = -60 + s * 22; ctx.fillStyle = mx('#7a5a48', '#d2a878', k * (0.7 + s * 0.1)); ctx.fillRect(-4200, y, 8400, 24); ctx.fillStyle = 'rgba(40,20,10,0.35)'; ctx.fillRect(-4200, y + 20, 8400, 4); }
    const g = ctx.createLinearGradient(0, 6, 0, 1500); g.addColorStop(0, mx('#8a6450', '#e2ba86', k)); g.addColorStop(1, mx('#4a3028', '#9a6e48', k)); ctx.fillStyle = g; ctx.fillRect(-4200, 6, 8400, 1800);
    ctx.strokeStyle = 'rgba(60,30,15,0.35)'; ctx.lineWidth = 4; for (let r = 0; r < 8; r++) { const y = 6 + Math.pow(r / 8, 1.6) * 1500; ctx.beginPath(); ctx.moveTo(-4200, y); ctx.lineTo(4200, y); ctx.stroke(); for (let i = 0; i < 26; i++) { const x = -4200 + i * 330 + (r % 2) * 165; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x * (1 + r * 0.04), 6 + Math.pow((r + 1) / 8, 1.6) * 1500); ctx.stroke(); } }
    for (let i = 0; i < 18; i++) diya(ctx, -2600 + i * 310, -36, 1.05, t, i + 30); // a row of lamps on the step edge
    // peepal tree at the left edge, a red thread round it, a bell hanging
    { const X = -2400; ctx.fillStyle = mx('#3a2216', '#6a4228', k); ctx.beginPath(); ctx.moveTo(X - 90, 20); ctx.bezierCurveTo(X - 60, -600, X - 160, -1100, X - 40, -1500); ctx.lineTo(X + 60, -1500); ctx.bezierCurveTo(X + 30, -1100, X + 110, -600, X + 120, 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c0232c'; ctx.lineWidth = 8; for (const y of [-420, -440]) { ctx.beginPath(); ctx.moveTo(X - 92, y); ctx.quadraticCurveTo(X + 10, y + 20, X + 112, y); ctx.stroke(); }
      for (let i = 0; i < 70; i++) { const a = hash(i) * 6.283, r = 260 + hash(i + 1) * 520, lx = X + Math.cos(a) * r * 1.3, ly = -1500 + Math.sin(a) * r * 0.7, sw = Math.sin(t * 1.8 + i) * 0.2; ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + sw); ctx.fillStyle = i % 3 ? mx('#24402a', '#4f8a3a', k) : mx('#1a3020', '#3F7D3A', k); ctx.beginPath(); ctx.moveTo(0, -50); ctx.quadraticCurveTo(46, -10, 0, 70); ctx.quadraticCurveTo(-46, -10, 0, -50); ctx.fill(); ctx.restore(); }
      const bs = Math.sin(t * 1.6) * 0.08; ctx.save(); ctx.translate(X + 260, -900); ctx.rotate(bs); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 160); ctx.stroke(); ctx.fillStyle = '#c99a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, 240); ctx.quadraticCurveTo(-36, 160, 0, 156); ctx.quadraticCurveTo(36, 160, 40, 240); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    // a small stone shrine (chhatri) on the right, with a saffron flag
    { const X = 2500; ctx.fillStyle = mx('#6a4a3c', '#d8b088', k); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(X - 260, -40, 520, 60); ctx.strokeRect(X - 260, -40, 520, 60); for (const s of [-1, 1]) { ctx.fillRect(X + s * 200 - 24, -560, 48, 520); ctx.strokeRect(X + s * 200 - 24, -560, 48, 520); }
      ctx.beginPath(); ctx.moveTo(X - 280, -560); ctx.lineTo(X + 280, -560); ctx.quadraticCurveTo(X + 200, -760, X, -880); ctx.quadraticCurveTo(X - 200, -760, X - 280, -560); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.arc(X, -890, 18, 0, 7); ctx.fill();
      const wv = Math.sin(t * 3) * 14; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X, -900); ctx.lineTo(X, -1120); ctx.stroke(); ctx.fillStyle = '#F28C28'; ctx.beginPath(); ctx.moveTo(X, -1120); ctx.quadraticCurveTo(X + 80, -1100 + wv, X + 170, -1070 + wv); ctx.lineTo(X, -1010); ctx.closePath(); ctx.fill();
      glow(ctx, X, -300, 260, '255,190,100', 0.4); diya(ctx, X, -60, 1.3, t, 77); }
    for (let i = 0; i < 40; i++) { const x = -2200 + hash(i + 90) * 4400, y = 40 + hash(i + 91) * 700; ctx.save(); ctx.globalAlpha = 0.85; marigold(ctx, x, y, 12 + hash(i) * 6, i); ctx.restore(); } // petals on the stone
    if (A.gada) { ctx.save(); ctx.translate(ev(A.gada.x, lt, 0), A.gada.y ?? 30); ctx.scale(6.6, 6.6); gada(ctx, -40, 0, -0.06, 1, 0.3 + 0.2 * Math.sin(t * 2)); ctx.restore(); }
    heap(ctx, A.heapX ?? 700, 30, c01(ev(A.heap, lt, 0)), t);
    if (A.halo) haloAt(ctx, t, lt, A.halo);
    // petals and golden motes fall behind the people, never across a face or the name
    const gold = Math.max(k, A.halo ? c01(ev(A.halo.a, lt, 0)) : 0);
    if (gold > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const c = 5 + hash(i) * 4, q = ((t + hash(i + 70) * c) % c) / c, x = -1000 + hash(i + 80) * 2000 + Math.sin(q * 6 + i) * 70, y = -150 - q * 1600; ctx.fillStyle = `rgba(255,226,150,${gold * Math.sin(q * Math.PI) * 0.8})`; ctx.beginPath(); ctx.arc(x, y, 4 + hash(i + 3) * 5, 0, 7); ctx.fill(); } ctx.restore(); }
    if (o.petals) for (let i = 0; i < o.petals * 26; i++) { const c = 5 + hash(i) * 3, q = ((t + hash(i + 50) * c) % c) / c, x = -1000 + hash(i + 60) * 2000 + Math.sin(q * 7 + i) * 60, y = -1800 + q * 1900; FLOWER(ctx, i + 500, x, y, 16 + hash(i + 2) * 8, q * 12 + i); }
    if (A.naam) { const n = c01(ev(A.naam.a, lt, 1)); if (n > 0.01) { ctx.save(); ctx.globalAlpha = n; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${A.naam.s || 260}px "DK Deva", "Noto Sans Devanagari", sans-serif`; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,170,40,1)'; ctx.shadowBlur = 50 + 20 * Math.sin(t * 3); ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 34; ctx.strokeText('राम', A.naam.x, A.naam.y); ctx.shadowBlur = 0; ctx.fillStyle = '#d4430f'; ctx.fillText('राम', A.naam.x, A.naam.y); ctx.restore(); } }
  } else if (layer === 'over') {
    if (A.volley !== undefined) arrowsAndFlowers(ctx, t, lt, A);
    if (A.to) ringAt(ctx, t, A.to.x, A.to.y, A.bloomR ?? 230, c01(ev(A.ring, lt, 0)));
  } else if (layer === 'fg') { // a marigold garland hanging across the top and a brass lamp stand at the bottom corner, out of focus
    ctx.strokeStyle = '#3F7D3A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-1400, -1900); ctx.quadraticCurveTo(-300, -1500, 900, -1880); ctx.stroke();
    for (let i = 0; i <= 24; i++) { const q = i / 24, x = -1400 + q * 2300, y = (1 - q) * (1 - q) * -1900 + 2 * (1 - q) * q * -1500 + q * q * -1880 + Math.sin(t * 1.2 + i) * 4; marigold(ctx, x, y, 34, i, i % 3 ? '#F28C28' : '#FFC83D'); }
    ctx.fillStyle = mx('#6a4a1a', '#c99a3a', k); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1150, 700); ctx.lineTo(1190, 300); ctx.lineTo(1230, 700); ctx.closePath(); ctx.fill(); ctx.stroke(); diya(ctx, 1190, 300, 2, t, 99);
  }
}

// ---------- the royal court ----------
function pillar(ctx, x, top, bot, w, k, t) {
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, mx('#6a4030', '#c89a6a', k)); g.addColorStop(0.4, mx('#a8784a', '#f2d2a0', k)); g.addColorStop(1, mx('#4a2a20', '#9a6a40', k)); ctx.fillStyle = g; ctx.fillRect(x - w / 2, top, w, bot - top);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x - w / 2, top, w, bot - top);
  for (const y of [top + 60, bot - 120]) { ctx.fillStyle = mx('#9a6a1a', '#f0c046', k); ctx.fillRect(x - w / 2 - 16, y, w + 32, 50); ctx.strokeRect(x - w / 2 - 16, y, w + 32, 50); for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#c0182a' : '#1f8a5b'; ctx.beginPath(); ctx.arc(x - w / 2 + (i + 0.5) * (w / 5), y + 25, 8, 0, 7); ctx.fill(); } }
  ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + i * (w / 4), top + 110); ctx.lineTo(x - w / 2 + i * (w / 4), bot - 120); ctx.stroke(); }
}
function lampChain(ctx, x, y0, len, t, f) { const sw = Math.sin(t * 1.1 + f) * 0.04; ctx.save(); ctx.translate(x, y0); ctx.rotate(sw); ctx.strokeStyle = '#6a4a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke(); diya(ctx, -14, len + 30, 1.6, t, f); ctx.restore(); }
function sabha(ctx, layer, t, o, A, lt) {
  const k = c01(o.calm || 0);
  if (layer === 'far') { // the back wall: carved arches open onto the golden evening sky over the city
    ctx.fillStyle = mx('#5a2a24', '#a8583a', k); ctx.fillRect(-3800, -3400, 7600, 3500);
    for (let i = -4; i <= 4; i++) { const x = i * 620, top = -1450, bot = -230; ctx.save(); ctx.beginPath(); ctx.moveTo(x - 220, bot); ctx.lineTo(x - 220, top + 220); ctx.quadraticCurveTo(x - 220, top, x, top - 60); ctx.quadraticCurveTo(x + 220, top, x + 220, top + 220); ctx.lineTo(x + 220, bot); ctx.closePath(); ctx.clip();
      const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, mx('#7a3a52', '#f0a878', k)); g.addColorStop(1, mx('#e0864a', '#ffe2a8', k)); ctx.fillStyle = g; ctx.fillRect(x - 230, top - 80, 460, bot - top + 80); city(ctx, t, k, bot + 20); ctx.restore();
      ctx.strokeStyle = mx('#9a6a1a', '#f0c046', k); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x - 220, bot); ctx.lineTo(x - 220, top + 220); ctx.quadraticCurveTo(x - 220, top, x, top - 60); ctx.quadraticCurveTo(x + 220, top, x + 220, top + 220); ctx.lineTo(x + 220, bot); ctx.stroke(); }
    for (let i = 0; i < 14; i++) { const x = -3500 + i * 520; ctx.fillStyle = i % 2 ? '#7a1a22' : '#F28C28'; ctx.beginPath(); ctx.moveTo(x, -1800); ctx.quadraticCurveTo(x + 260, -1640 + Math.sin(t + i) * 10, x + 520, -1800); ctx.lineTo(x + 520, -1860); ctx.lineTo(x, -1860); ctx.closePath(); ctx.fill(); } // festoons
  } else if (layer === 'bg') { // courtiers seated in rows, the throne on its dais under a royal umbrella
    ctx.fillStyle = mx('#5a3424', '#b07a52', k); ctx.fillRect(-3800, -260, 7600, 280);
    for (let r = 1; r >= 0; r--) for (let i = 0; i < 18; i++) { // seated courtiers: folded knees, shawl, face, turban
      const x = -2500 + i * 290 + r * 145, y = -50 - r * 110, n = i * 2 + r; if (Math.abs(x) < 520) continue;
      const bob = Math.sin(t * 1.2 + n * 2) * 3, col = ['#7a1a22', '#1F5F8B', '#3F7D3A', '#c8701e', '#8a6a9a'][n % 5], skin = ['#b07850', '#8a5a3a', '#c89068'][n % 3], dir = x < 0 ? 1 : -1;
      ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.fillStyle = '#eadcb8'; ctx.beginPath(); ctx.ellipse(0, -14, 92, 28, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-54, -20); ctx.bezierCurveTo(-66, -90, -50, -128, -14, -134); ctx.lineTo(16, -134); ctx.bezierCurveTo(50, -128, 62, -90, 52, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,220,130,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -128); ctx.quadraticCurveTo(10, -80, 44, -36); ctx.stroke();
      ctx.translate(4, bob); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = skin; ctx.fillRect(-11, -146, 22, 20); ctx.beginPath(); ctx.ellipse(0, -172, 29, 34, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; for (const ex of [-4, 14]) { ctx.beginPath(); ctx.ellipse(ex, -172, 3.4, 4, 0, 0, 7); ctx.fill(); ctx.fillRect(ex - 6, -183, 12, 3); } ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-7, -155); ctx.quadraticCurveTo(6, -150, 19, -156); ctx.stroke();
      ctx.fillStyle = n % 2 ? '#F28C28' : '#fff3d6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -198, 37, 22, -0.06, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-32, -190); ctx.quadraticCurveTo(4, -214, 34, -196); ctx.stroke(); ctx.fillStyle = '#c0182a'; ctx.beginPath(); ctx.arc(8, -204, 5, 0, 7); ctx.fill(); ctx.restore(); }
    { const X = 0, gd = ctx.createLinearGradient(X - 240, 0, X + 240, 0); gd.addColorStop(0, '#8a5210'); gd.addColorStop(0.3, '#f0c046'); gd.addColorStop(0.45, '#fff0a8'); gd.addColorStop(0.7, '#dba030'); gd.addColorStop(1, '#8a5210');
      ctx.strokeStyle = INK; ctx.lineWidth = 5; for (let q = 0; q < 3; q++) { ctx.fillStyle = mx(['#7a4a34', '#8a563c', '#9a6244'][q], ['#c08a5c', '#cf9a6a', '#dcaa7a'][q], k); ctx.fillRect(X - 500 + q * 50, -56 - q * 52, 1000 - q * 100, 56); ctx.strokeRect(X - 500 + q * 50, -56 - q * 52, 1000 - q * 100, 56); ctx.fillStyle = '#d8a83c'; ctx.fillRect(X - 497 + q * 50, -56 - q * 52, 994 - q * 100, 9); }
      ctx.fillStyle = '#9a1a26'; ctx.fillRect(X - 130, -160, 260, 160);
      glow(ctx, X, -560, 620, '255,214,130', 0.3 + 0.12 * k);
      ctx.fillStyle = gd; ctx.fillRect(X - 9, -1090, 18, 520); ctx.strokeRect(X - 9, -1090, 18, 520); // the umbrella's staff rises from behind the throne
      ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(X - 330, -1050); ctx.bezierCurveTo(X - 260, -1190, X - 90, -1250, X, -1256); ctx.bezierCurveTo(X + 90, -1250, X + 260, -1190, X + 330, -1050); for (let i = 6; i > 0; i--) { const x1 = X - 330 + (i - 1) * 110; ctx.quadraticCurveTo(x1 + 55, -1014, x1, -1050); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d8a83c'; ctx.lineWidth = 5; for (const q of [-220, -110, 0, 110, 220]) { ctx.beginPath(); ctx.moveTo(X, -1254); ctx.quadraticCurveTo(X + q * 0.9, -1190, X + q, -1050); ctx.stroke(); } ctx.fillStyle = '#f0c046'; ctx.beginPath(); ctx.arc(X, -1272, 18, 0, 7); ctx.fill(); for (let i = 0; i < 13; i++) { ctx.beginPath(); ctx.arc(X - 330 + i * 55, -1030 + (i % 2) * 18 + Math.sin(t * 2 + i) * 4, 8, 0, 7); ctx.fill(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 6; const Bk = new Path2D(); Bk.moveTo(X - 180, -160); Bk.lineTo(X - 200, -520); Bk.quadraticCurveTo(X - 215, -640, X - 120, -650); Bk.quadraticCurveTo(X - 50, -660, X, -760); Bk.quadraticCurveTo(X + 50, -660, X + 120, -650); Bk.quadraticCurveTo(X + 215, -640, X + 200, -520); Bk.lineTo(X + 180, -160); Bk.closePath(); ctx.fillStyle = gd; ctx.fill(Bk); ctx.stroke(Bk);
      const C = new Path2D(); C.moveTo(X - 140, -290); C.lineTo(X - 152, -510); C.quadraticCurveTo(X - 150, -590, X - 80, -596); C.quadraticCurveTo(X - 30, -600, X, -650); C.quadraticCurveTo(X + 30, -600, X + 80, -596); C.quadraticCurveTo(X + 150, -590, X + 152, -510); C.lineTo(X + 140, -290); C.closePath(); ctx.fillStyle = '#9a1a26'; ctx.fill(C); ctx.lineWidth = 4; ctx.stroke(C);
      ctx.save(); ctx.clip(C); ctx.strokeStyle = 'rgba(240,192,70,0.55)'; ctx.lineWidth = 3; for (let i = -8; i < 9; i++) for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X + i * 52 - 200, -290); ctx.lineTo(X + i * 52 + q * 370 - 200, -660); ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.translate(X, -676); ctx.fillStyle = '#ffd95e'; ctx.strokeStyle = '#8a5210'; ctx.lineWidth = 3; ctx.rotate(t * 0.1); for (let i = 0; i < 12; i++) { ctx.rotate(0.5236); ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(0, -40); ctx.lineTo(6, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); // the sun of the Raghu line
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = '#b8232e'; ctx.beginPath(); ctx.roundRect(X - 165, -300, 330, 70, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = gd; ctx.fillRect(X - 190, -236, 380, 76); ctx.strokeRect(X - 190, -236, 380, 76); for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#1f8a5b' : '#c0182a'; ctx.beginPath(); ctx.ellipse(X - 150 + i * 50, -198, 11, 14, 0, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
      for (const q of [-1, 1]) { ctx.lineWidth = 5; ctx.fillStyle = gd; ctx.beginPath(); ctx.roundRect(X + q * 200 - 34, -390, 68, 34, 17); ctx.fill(); ctx.stroke(); ctx.fillRect(X + q * 200 - 20, -356, 40, 196); ctx.strokeRect(X + q * 200 - 20, -356, 40, 196); } }
    for (let i = -3; i <= 3; i++) if (i) lampChain(ctx, i * 560, -1900, 700 + Math.abs(i) * 60, t, i);
  } else if (layer === 'mid') { // marble floor with an inlaid border and a red runner
    const g = ctx.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, mx('#c8b8a0', '#fff3d6', k)); g.addColorStop(1, mx('#8a7a68', '#d8c4a0', k)); ctx.fillStyle = g; ctx.fillRect(-4200, 0, 8400, 1800);
    ctx.strokeStyle = 'rgba(90,60,40,0.3)'; ctx.lineWidth = 3; for (let r = 0; r < 9; r++) { const y = Math.pow(r / 9, 1.6) * 1500; ctx.beginPath(); ctx.moveTo(-4200, y); ctx.lineTo(4200, y); ctx.stroke(); } for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(i * 300, 0); ctx.lineTo(i * 300 * 1.6, 1500); ctx.stroke(); }
    ctx.fillStyle = '#9a1a26'; ctx.beginPath(); ctx.moveTo(-4200, 60); ctx.lineTo(4200, 60); ctx.lineTo(4200, 260); ctx.lineTo(-4200, 260); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f0c046'; ctx.fillRect(-4200, 70, 8400, 10); ctx.fillRect(-4200, 240, 8400, 10);
    for (let i = 0; i < 28; i++) { ctx.fillStyle = 'rgba(240,192,70,0.8)'; ctx.beginPath(); ctx.arc(-4200 + i * 300 + 150, 160, 18, 0, 7); ctx.fill(); }
    for (const x of [-1700, 1700]) { ctx.fillStyle = '#c99a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 60, 0); ctx.lineTo(x - 20, -260); ctx.lineTo(x + 20, -260); ctx.lineTo(x + 60, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); diya(ctx, x, -260, 1.4, t, x); }
    for (const x of [-1200, 1200]) pillar(ctx, x, -2200, 0, 170, k, t);
    if (A.halo) haloAt(ctx, t, lt, A.halo);
  } else if (layer === 'over') { // incense smoke and dust in the light from the arches
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = -3; i <= 3; i++) { const g = ctx.createLinearGradient(i * 620, -1400, i * 620 + 500, 200); g.addColorStop(0, 'rgba(255,220,150,0)'); g.addColorStop(0.35, 'rgba(255,220,150,0.09)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(i * 620 - 200, -1400); ctx.lineTo(i * 620 + 200, -1400); ctx.lineTo(i * 620 + 700, 200); ctx.lineTo(i * 620 + 100, 200); ctx.closePath(); ctx.fill(); }
      for (let i = 0; i < 50; i++) { const c = 6 + hash(i) * 4, q = ((t + hash(i + 70) * c) % c) / c, x = -1200 + hash(i + 80) * 2400 + Math.sin(q * 5 + i) * 60, y = -100 - q * 1500; ctx.fillStyle = `rgba(255,230,170,${0.6 * Math.sin(q * Math.PI)})`; ctx.beginPath(); ctx.arc(x, y, 3 + hash(i + 2) * 4, 0, 7); ctx.fill(); } ctx.restore();
    for (const x of [-1700, 1700]) for (let j = 0; j < 8; j++) { const q = ((t * 0.15 + j / 8) % 1); ctx.fillStyle = `rgba(230,220,210,${0.18 * (1 - q)})`; ctx.beginPath(); ctx.ellipse(x + Math.sin(q * 6 + j) * 50, -300 - q * 900, 40 + q * 90, 30 + q * 50, 0, 0, 7); ctx.fill(); }
  } else if (layer === 'fg') { pillar(ctx, -1350, -2600, 400, 260, k * 0.7, t); ctx.fillStyle = 'rgba(122,26,34,0.9)'; ctx.beginPath(); ctx.moveTo(900, -2400); ctx.quadraticCurveTo(1150 + Math.sin(t) * 20, -1400, 1000, -400); ctx.lineTo(1500, -400); ctx.lineTo(1500, -2400); ctx.closePath(); ctx.fill(); }
}

export function ayodhya(ctx, layer, t, o = {}) {
  const A = o.ay || {}, lt = o.lt ?? t;
  if (A.scene === 'sabha') sabha(ctx, layer, t, o, A, lt); else ghat(ctx, layer, t, o, A, lt);
}
