// A high ledge in the Himalaya (place 'himalaya', dk-09): snow peaks, deodar slopes, a young river, and the rock faces on which
// Hanuman ji carves his Ramayana. o.calm = 0 cold blue dawn .. 1 golden light. Layers and units as in places.js (floor y = 0).
// o.hm = { carve: 0..1 or {from, to, at, dur}: how much of the verses is cut, glow: 0..1 gold light in the letters, slabs: false hides the
//   big rocks, big: true one huge rock face behind the people, snow: 0..1, chips: x,y of stone dust }
const c01 = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const s = Math.sin(n * 91.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mx = (a, b, k, al = 1) => { const A = rgb(a), B = rgb(b); return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')},${al})`; };
const INK = 'rgba(43,26,18,0.62)';
function glow(ctx, x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.45, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function mist(ctx, x, y, w, h, a, col = '255,250,242') { ctx.save(); ctx.translate(x, y); ctx.scale(w, h); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.5})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); }

function rough(a, b, n, amp, seed) { // broken line between two points
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, out = [];
  for (let i = 0; i <= n; i++) { const q = i / n, e = i && i < n ? (hash(seed + i * 1.7) - 0.5) * 2 * amp : 0; out.push([a[0] + (b[0] - a[0]) * q + nx * e, a[1] + (b[1] - a[1]) * q + ny * e]); } return out;
}
function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }

function peak(ctx, x, base, w, h, seed, k, haze) { // one snow mountain: lit left face, blue right face, spurs and dark rock ribs
  const top = [x, base - h], L = [x - w * 0.56, base], R = [x + w * 0.5, base], left = rough(L, top, 11, h * 0.035, seed), right = rough(top, R, 11, h * 0.035, seed + 40), rid = rough(top, [x + w * 0.1, base], 10, w * 0.035, seed + 80);
  poly(ctx, [...left, ...rid]); let g = ctx.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, mx('#dfeaf6', '#fff3da', k)); g.addColorStop(0.55, mx('#b9cde2', '#ffd9b0', k)); g.addColorStop(1, mx('#8fa9c6', '#d9b9ae', k)); ctx.fillStyle = g; ctx.fill();
  poly(ctx, [...right, ...rid.slice().reverse()]); g = ctx.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, mx('#8fabcc', '#a9bfe0', k)); g.addColorStop(1, mx('#6a87ab', '#8fa3c6', k)); ctx.fillStyle = g; ctx.fill();
  ctx.save(); poly(ctx, [...left, ...right]); ctx.clip();
  for (let i = 0; i < 9; i++) { // spurs falling from the ridge: a lit and a shaded side
    const q = 0.14 + i * 0.095, r = rid[Math.min(10, Math.round(q * 10))], s = i % 2 ? 1 : -1, ln = h * (0.2 + 0.16 * hash(seed + i)), ex = r[0] + s * w * (0.1 + 0.2 * q), ey = r[1] + ln;
    ctx.fillStyle = s < 0 ? mx('#8aa6c8', '#dfae9a', k, 0.55) : mx('#c9dbee', '#e6e2ee', k, 0.4); ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(ex, ey); ctx.lineTo(ex + s * w * 0.03, ey + ln * 0.5); ctx.lineTo(r[0] + s * w * 0.03, r[1] + ln * 0.75); ctx.closePath(); ctx.fill(); }
  ctx.lineCap = 'round'; for (let i = 0; i < 34; i++) { // bare rock showing through the snow: broken streaks that run down the slope, more of them lower down
    const q = 0.12 + 0.88 * Math.pow(hash(seed + i * 3.1), 0.7), py = base - h * (1 - q), px = x + (hash(seed + i * 5.7) - 0.52) * w * 0.9 * q, s = px < x + w * 0.06 * q ? -1 : 1, n = 2 + Math.floor(hash(seed + i) * 4);
    for (let j = 0; j < n; j++) { const ln = h * (0.018 + 0.035 * hash(i + j * 3)), ox = px + s * j * w * 0.011, oy = py + j * h * 0.016 * (hash(j + i) - 0.2); ctx.fillStyle = mx('#4c5f7c', '#86647a', k, 0.34 + 0.24 * hash(i + j)); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(ox + s * ln * 0.18, oy + ln * 0.5, ox + s * ln * 0.55, oy + ln); ctx.quadraticCurveTo(ox + s * ln * 0.02 , oy + ln * 0.7, ox - s * ln * 0.1, oy + ln * 0.2); ctx.closePath(); ctx.fill(); } }
  ctx.restore(); ctx.strokeStyle = mx('#5b7596', '#a5727a', k, 0.5); ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); [...left, ...right].forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
  const m = ctx.createLinearGradient(0, base - h * 0.42, 0, base); m.addColorStop(0, mx('#cfdcea', '#ffe6c6', k, 0)); m.addColorStop(1, mx('#cfdcea', '#ffe6c6', k, haze)); ctx.fillStyle = m; ctx.fillRect(x - w, base - h * 0.42, w * 2, h * 0.44);
}

function deodar(ctx, x, y, h, seed, t, k, d) { // layered drooping branches, snow on the upper sides. d = 0 near .. 1 far
  const sw = Math.sin(t * 0.9 + seed) * h * 0.007, dk = mx(mx1('#17342f', '#5d7f92', d), mx1('#2c4326', '#a8a48c', d), k), lt = mx(mx1('#2d5a49', '#7b9caa', d), mx1('#5f7a34', '#c9bf94', d), k);
  ctx.fillStyle = mx('#33241f', '#5b3a21', k); ctx.fillRect(x - h * 0.016, y - h * 0.2, h * 0.032, h * 0.21);
  for (let i = 0; i < 9; i++) { const q = i / 8, yy = y - h * (0.13 + 0.74 * q), w = h * 0.25 * Math.pow(1 - q, 0.85) + h * 0.022, dr = h * 0.075, o = sw * (1 + q * 3);
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(x + o, yy - h * 0.13); ctx.quadraticCurveTo(x - w * 0.45 + o, yy - dr * 0.4, x - w + o, yy + dr * 0.5); for (let j = 1; j < 9; j++) { const v = j / 9; ctx.lineTo(x - w + 2 * w * v + o, yy + dr * (j % 2 ? 0.02 : 0.44) - Math.sin(v * Math.PI) * dr * 0.1); } ctx.lineTo(x + w + o, yy + dr * 0.5); ctx.quadraticCurveTo(x + w * 0.45 + o, yy - dr * 0.4, x + o, yy - h * 0.13); ctx.fill();
    ctx.fillStyle = lt; ctx.beginPath(); ctx.moveTo(x + o, yy - h * 0.12); ctx.quadraticCurveTo(x - w * 0.5 + o, yy - dr * 0.4, x - w * 0.92 + o, yy + dr * 0.36); ctx.quadraticCurveTo(x - w * 0.4 + o, yy - dr * 0.02, x + o, yy - h * 0.06); ctx.fill();
    ctx.strokeStyle = `rgba(250,252,255,${0.8 - d * 0.35})`; ctx.lineWidth = h * 0.011; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w * 0.2 + o, yy - dr * 0.72); ctx.quadraticCurveTo(x - w * 0.55 + o, yy - dr * 0.24, x - w * 0.88 + o, yy + dr * 0.26); ctx.stroke(); }
}
function mx1(a, b, k) { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }

// The verses on the stones: only the holy name and the well-known Ram-naam mantra, so nothing false is shown as scripture.
const V = ['श्रीराम जय राम जय जय राम', 'सीताराम सीताराम', 'जय सियाराम'];
function verses(ctx, x, y, w, h, rows, size, carve, gl, t, seed, text) { // cut into the stone: dark groove, light lower edge, gold when it glows
  ctx.save(); ctx.font = `900 ${size}px "DK Deva", "Noto Sans Devanagari", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const n = rows * carve;
  for (let r = 0; r < rows; r++) { const q = c01(n - r); if (q <= 0) break; const yy = y + (r + 0.5) * (h / rows), s = text ? text[r % text.length] : V[(r + seed) % (w / size > 9 ? 2 : 3)]; let W = ctx.measureText(s).width; const f = Math.min(1, w / W); W *= f;
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 - 10, yy - size, 10 + (w - W) / 2 + W * q + (q >= 1 ? 40 : 0), size * 2.1); ctx.clip(); ctx.translate(x, yy); ctx.scale(f, 1);
    ctx.fillStyle = 'rgba(255,244,220,0.5)'; ctx.fillText(s, size * 0.035, size * 0.05); ctx.fillStyle = 'rgba(38,24,26,0.86)'; ctx.fillText(s, 0, 0);
    if (gl > 0) { ctx.globalAlpha = gl * (0.9 + 0.1 * Math.sin(t * 2.2 + r)); ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,170,40,0.9)'; ctx.shadowBlur = size * 0.4; ctx.strokeStyle = 'rgba(84,34,8,0.95)'; ctx.lineWidth = size * 0.16; ctx.strokeText(s, 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = '#ffe9a0'; ctx.fillText(s, 0, 0); }
    ctx.restore();
    if (q < 1) { const ex = x - W / 2 + W * q; glow(ctx, ex, yy, size * 1.3, '255,214,120', 0.7); } }
  ctx.restore();
}

export function slab(ctx, x, y, w, h, seed, k, t, o = {}) { // a standing rock with one smooth face: top edge, side face, snow cap, verses. Also used in flight and in the sea (tilt)
  const { carve = 1, glow: gl = 0, rows = 6, size = 44, tilt = 0, snow = true, ground = true } = o, d = w * 0.17;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  if (ground) { ctx.fillStyle = 'rgba(40,28,40,0.32)'; ctx.beginPath(); ctx.ellipse(w * 0.08, 6, w * 0.68, 34, 0, 0, 7); ctx.fill(); }
  const a = [-w * 0.5, ground ? 14 : 0], b = [-w * 0.46, -h * 0.84], c = [-w * 0.16, -h], e = [w * 0.33, -h * 0.95], f = [w * 0.47, -h * 0.72], g0 = [w * 0.5, ground ? 14 : 0], face = [...rough(a, b, 6, w * 0.022, seed), ...rough(b, c, 4, w * 0.02, seed + 9).slice(1), ...rough(c, e, 4, w * 0.018, seed + 19).slice(1), ...rough(e, f, 4, w * 0.02, seed + 29).slice(1), ...rough(f, g0, 6, w * 0.02, seed + 39).slice(1)];
  const side = [e, [e[0] + d * 0.8, e[1] + h * 0.05], [f[0] + d, f[1] + h * 0.05], [g0[0] + d, g0[1] - 4], g0, f]; poly(ctx, side); let g = ctx.createLinearGradient(w * 0.4, 0, w * 0.7, 0); g.addColorStop(0, mx('#46505f', '#6e5148', k)); g.addColorStop(1, mx('#2f3644', '#4a3636', k)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  poly(ctx, face); g = ctx.createLinearGradient(-w * 0.5, -h, w * 0.5, 0); g.addColorStop(0, mx('#b3bcc8', '#e8c49a', k)); g.addColorStop(0.5, mx('#8c96a5', '#c29a78', k)); g.addColorStop(1, mx('#66707f', '#8f6b5a', k)); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 70; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,248,232,0.13)' : 'rgba(40,28,40,0.11)'; ctx.beginPath(); ctx.ellipse((hash(seed + i) - 0.5) * w, -hash(seed + i * 2.3) * h, 5 + hash(i) * w * 0.05, 3 + hash(i + 4) * 9, hash(i) * 3, 0, 7); ctx.fill(); }
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, px = s * w * (0.5 - 0.03 * i), py = -h * (0.12 + 0.17 * i); ctx.strokeStyle = 'rgba(45,32,40,0.45)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - s * w * 0.05, py - h * 0.03); ctx.lineTo(px - s * w * 0.075, py - h * 0.075); ctx.lineTo(px - s * w * 0.055, py - h * 0.12); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { ctx.fillStyle = mx('#5f7a5a', '#8a8f4a', k, 0.4); ctx.beginPath(); ctx.ellipse((hash(seed + i * 7) - 0.5) * w, -hash(i + seed) * h * 0.1, 16 + hash(i) * 26, 9 + hash(i + 2) * 10, 0, 0, 7); ctx.fill(); }
  ctx.restore(); poly(ctx, face); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  if (ground) for (let i = 0; i < 7; i++) { const x0 = -w * 0.52 + i * w * 0.19, rr = w * (0.09 + 0.05 * hash(seed + i)); ctx.fillStyle = i % 3 === 1 ? mx('#6d8478', '#a59a55', k) : mx('#e6eff8', '#fff3e2', k); ctx.beginPath(); ctx.ellipse(x0, 16, rr, rr * 0.3, 0, Math.PI, 0); ctx.fill(); }
  verses(ctx, 0, -h * 0.8, w * 0.78, h * 0.68, rows, size, carve, gl, t, seed, o.text);
  if (snow) { const T = [...rough(b, c, 4, w * 0.02, seed + 9), ...rough(c, e, 4, w * 0.018, seed + 19).slice(1)], S = new Path2D(); T.forEach(([px, py], i) => (i ? S.lineTo(px, py - 14 - 10 * Math.sin((i / (T.length - 1)) * Math.PI)) : S.moveTo(px - 8, py + 6))); S.lineTo(e[0] + d * 0.8, e[1] + h * 0.05); for (let i = T.length - 1; i >= 0; i--) S.lineTo(T[i][0], T[i][1] + 12 + (i % 2) * 16 * hash(seed + i)); S.closePath(); g = ctx.createLinearGradient(0, -h - 20, 0, -h + 60); g.addColorStop(0, '#ffffff'); g.addColorStop(1, mx('#c5d8ec', '#f3d9c6', k)); ctx.fillStyle = g; ctx.fill(S); ctx.strokeStyle = mx('#6d86a4', '#a5806e', k, 0.55); ctx.lineWidth = 3; ctx.stroke(S); }
  ctx.restore();
}

function river(ctx, t, k) { // from a fall at the back, winding to the front left
  const P = new Path2D(); P.moveTo(250, -560); P.bezierCurveTo(330, -470, 40, -420, -80, -340); P.bezierCurveTo(-280, -230, -700, -240, -1500, -80); P.lineTo(-900, -30); P.bezierCurveTo(-360, -150, 130, -210, 190, -340); P.bezierCurveTo(230, -430, 380, -470, 300, -560); P.closePath();
  const g = ctx.createLinearGradient(0, -560, 0, -40); g.addColorStop(0, mx('#cfe4ee', '#fff0cf', k)); g.addColorStop(0.5, mx('#5f9cb0', '#6fb7b4', k)); g.addColorStop(1, mx('#2f7389', '#2e8a8f', k)); ctx.fillStyle = g; ctx.fill(P); ctx.strokeStyle = 'rgba(250,253,255,0.75)'; ctx.lineWidth = 7; ctx.stroke(P);
  ctx.save(); ctx.clip(P); ctx.lineCap = 'round'; for (let i = 0; i < 60; i++) { const q = (hash(i) + t * 0.09) % 1, y = -550 + q * 500, x = 270 - Math.pow(q, 1.5) * 1250 + (hash(i + 7) - 0.5) * (60 + q * 420), l = 14 + q * 74; ctx.strokeStyle = `rgba(255,255,255,${0.25 + 0.45 * Math.abs(Math.sin(t * 2 + i))})`; ctx.lineWidth = 2 + q * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - l * 0.5, y + 6, x - l, y + 3); ctx.stroke(); } ctx.restore();
}

export function himalaya(ctx, layer, t, o = {}) {
  const k = c01(o.calm ?? 1), H = o.hm || {}, lt = o.lt ?? t, cv = H.carve ?? 1, carve = typeof cv === 'object' ? cv.from + (cv.to - cv.from) * c01((lt - (cv.at || 0)) / cv.dur) : cv, gl = H.glow || 0;
  if (layer === 'far') {
    const g = ctx.createLinearGradient(0, -2700, 0, -350); for (const [q, a, b] of [[0, '#3d5f93', '#3f8fd6'], [0.5, '#7ea3cc', '#a9d8f2'], [0.8, '#b9cfe2', '#ffeccb'], [1, '#d8e4ee', '#ffcf98']]) g.addColorStop(q, mx(a, b, k)); ctx.fillStyle = g; ctx.fillRect(-3600, -3600, 7200, 4200);
    glow(ctx, -470, -1330, 1000, '255,242,214', 0.16 + 0.42 * k); glow(ctx, -470, -1330, 200, '255,252,228', 0.3 + 0.65 * k);
    for (let i = 0; i < 6; i++) { const x = ((hash(i) * 4400 + t * (9 + i * 3)) % 4600) - 2300, y = -1900 + i * 130; for (let j = 0; j < 6; j++) mist(ctx, x + (j - 2.5) * 110, y + Math.sin(j * 2 + i) * 22, 190, 60 + hash(i + j) * 34, 0.34); }
    peak(ctx, -1250, -400, 1150, 620, 3, k, 0.8); peak(ctx, 1180, -400, 1200, 680, 17, k, 0.8); peak(ctx, -330, -390, 900, 560, 29, k, 0.8); peak(ctx, 620, -380, 860, 600, 41, k, 0.75); peak(ctx, -640, -370, 900, 760, 66, k, 0.7); peak(ctx, 130, -360, 1120, 960, 58, k, 0.7);
    for (let i = 0; i < 9; i++) mist(ctx, -1800 + i * 450 + Math.sin(t * 0.15 + i) * 90, -470 + (i % 3) * 40, 460, 110, 0.55, k > 0.5 ? '255,240,216' : '226,236,246');
    ctx.strokeStyle = mx('#42536a', '#6b4a3a', k, 0.75); ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = -500 + ((hash(i) * 1000 + t * (28 + i * 6)) % 1300), y = -1330 + i * 60 + Math.sin(t * 0.7 + i) * 24, q = Math.sin(t * 3 + i * 2) * 8; ctx.beginPath(); ctx.moveTo(x - 34, y - 6 + q); ctx.quadraticCurveTo(x - 14, y - 14, x, y); ctx.quadraticCurveTo(x + 14, y - 14, x + 34, y - 6 + q); ctx.stroke(); }
  } else if (layer === 'bg') {
    for (const [y0, amp, a, b, s, d] of [[-560, 130, '#6e8ca3', '#b7a890', 5, 0.75], [-400, 110, '#456a70', '#8a8f5a', 13, 0.35]]) { // two wooded ridges
      const Y = (x) => y0 - amp * (0.6 * Math.sin(x * 0.0021 + s) + 0.4 * Math.sin(x * 0.0053 + s * 2)) - Math.abs(x) * 0.12;
      for (let i = 0; i < 34; i++) { const x = -1900 + i * 115 + hash(i + s) * 70; if (Math.abs(x - 260) < 90) continue; deodar(ctx, x, Y(x) + 40, 210 + hash(i * 3 + s) * 150 - d * 70, i + s, t, k, d); }
      const g = ctx.createLinearGradient(0, y0 - 200, 0, y0 + 460); g.addColorStop(0, mx(a, b, k)); g.addColorStop(1, mx('#a9bccb', '#d9c79a', k)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2600, 700); for (let x = -2600; x <= 2600; x += 40) ctx.lineTo(x, Y(x)); ctx.lineTo(2600, 700); ctx.fill();
      for (let i = 0; i < 30; i++) { const x = -1900 + hash(i + s * 3) * 3800, y = Y(x) + 26 + hash(i + 40) * 130; ctx.fillStyle = 'rgba(250,253,255,0.6)'; ctx.beginPath(); ctx.ellipse(x, y, 40 + hash(i) * 80, 7 + hash(i + 1) * 12, 0.05, 0, 7); ctx.fill(); }
      if (d > 0.5) { const f = ctx.createLinearGradient(0, -760, 0, -500); f.addColorStop(0, 'rgba(255,255,255,0.95)'); f.addColorStop(1, mx('#cfe4ee', '#fff0cf', k)); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(246, Y(260) - 4); ctx.lineTo(296, Y(280) - 4); ctx.lineTo(318, -440); ctx.lineTo(226, -440); ctx.fill(); ctx.strokeStyle = mx('#8fb4c8', '#d9b98a', k, 0.7); ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const q = (t * 0.9 + hash(i)) % 1, x = 240 + hash(i + 3) * 62, y = Y(270) + q * 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y + 34); ctx.stroke(); } }
      for (let i = 0; i < 6; i++) mist(ctx, -1500 + i * 600 + Math.sin(t * 0.2 + i + s) * 120, y0 + 60, 420, 70, 0.4);
    }
    river(ctx, t, k); for (let i = 0; i < 4; i++) mist(ctx, 275 + Math.sin(t * 0.5 + i * 2) * 50, -560 + i * 8, 170, 52, 0.75); // the river comes out of the mist
  } else if (layer === 'mid') {
    if (H.big) slab(ctx, H.bigX || 0, -60, 2300, 1900, 71, k, t, { carve, glow: gl, rows: 12, size: 104 });
    else if (H.wall) { const w = H.wall; slab(ctx, w.x, -50, w.w || 620, w.h || 980, w.seed || 23, k, t, { carve, glow: gl, rows: w.rows || 8, size: w.size || 64 }); }
    else if (H.slabs !== false) { slab(ctx, -800, -50, 520, 760, 5, k, t, { carve: c01(carve * 2), glow: gl, rows: 7, size: 56 }); slab(ctx, 820, -40, 600, 900, 23, k, t, { carve: c01(carve * 2 - 0.5), glow: gl, rows: 8, size: 62 }); slab(ctx, 1450, -60, 480, 640, 37, k, t, { carve: c01(carve * 2 - 1), glow: gl, rows: 6, size: 52 }); slab(ctx, -1420, -70, 560, 940, 51, k, t, { carve: c01(carve * 2 - 1), glow: gl, rows: 8, size: 58 }); }
    // the ledge: stone and short grass under old snow
    const Y = (x) => -52 + Math.sin(x * 0.004) * 14 + Math.sin(x * 0.013 + 2) * 6, g = ctx.createLinearGradient(0, -70, 0, 800); g.addColorStop(0, mx('#93a59a', '#c9b878', k)); g.addColorStop(0.25, mx('#7a8b88', '#b3965f', k)); g.addColorStop(1, mx('#5d6a76', '#96704f', k)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2700, 1700); for (let x = -2700; x <= 2700; x += 40) ctx.lineTo(x, Y(x)); ctx.lineTo(2700, 1700); ctx.fill();
    for (let i = 0; i < 30; i++) { const x = -1900 + hash(i + 3) * 3800, y = -20 + Math.pow(hash(i + 21), 1.3) * 620, w = 70 + hash(i + 8) * 200 * (0.6 + y / 500); ctx.fillStyle = mx('#8fa9c4', '#c79f86', k, 0.45); ctx.beginPath(); ctx.ellipse(x + 6, y + 9, w, w * 0.15, 0, 0, 7); ctx.fill(); ctx.fillStyle = mx('#e8f1fa', '#fff6e8', k, 0.94); ctx.beginPath(); for (let j = 0; j <= 14; j++) { const a = (j / 14) * Math.PI * 2, r = 0.82 + 0.26 * hash(i * 5 + (j % 14)); ctx.lineTo(x + Math.cos(a) * w * r, y + Math.sin(a) * w * 0.15 * r); } ctx.fill(); }
    for (let i = 0; i < 34; i++) { const x = -1700 + hash(i + 60) * 3400, y = -10 + hash(i + 77) * 560, r = 12 + hash(i + 5) * 34; ctx.fillStyle = 'rgba(50,34,40,0.25)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 3, r * 1.2, r * 0.3, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.7, y - r * 0.6); ctx.lineTo(x + r * 0.1, y - r * 0.85); ctx.lineTo(x + r * 0.8, y - r * 0.4); ctx.lineTo(x + r, y); ctx.closePath(); ctx.fillStyle = mx('#87919f', '#b08d70', k); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = -1700 + hash(i + 130) * 3400, y = 0 + hash(i + 150) * 560, sw = Math.sin(t * 1.6 + x * 0.01) * 7; ctx.strokeStyle = i % 3 ? mx('#4f6f5e', '#8a8a3c', k) : mx('#7f9a80', '#cdb760', k); ctx.lineWidth = 4; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x + j * 5, y); ctx.quadraticCurveTo(x + j * 7, y - 16, x + j * 11 + sw, y - 26 - hash(i + j) * 14); ctx.stroke(); } if (i % 6 === 0) { ctx.fillStyle = ['#6d8fd6', '#f2a7c0', '#ffd45e'][i % 9 / 3 | 0] || '#6d8fd6'; ctx.beginPath(); ctx.arc(x + sw, y - 38, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(x + sw, y - 38, 3, 0, 7); ctx.fill(); } }
  } else if (layer === 'over') {
    const n = Math.round((H.snow ?? 0.5) * 90); for (let i = 0; i < n; i++) { const c = 5 + hash(i) * 5, q = ((t + hash(i + 40) * c) % c) / c, x = -1100 + hash(i + 60) * 2200 + Math.sin(q * 8 + i) * 50 + q * 160, y = -1900 + q * 2300; ctx.fillStyle = `rgba(255,255,255,${0.75 * Math.sin(q * Math.PI)})`; ctx.beginPath(); ctx.arc(x, y, 3 + hash(i + 9) * 5, 0, 7); ctx.fill(); }
    if (gl > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const c = 4 + hash(i) * 3, q = ((t + hash(i + 2) * c) % c) / c, x = (i % 2 ? 820 : -800) + (hash(i + 5) - 0.5) * 520, y = -60 - q * 1100; ctx.fillStyle = `rgba(255,205,100,${gl * 0.7 * Math.sin(q * Math.PI)})`; ctx.beginPath(); ctx.arc(x + Math.sin(q * 6 + i) * 30, y, 3 + hash(i) * 5, 0, 7); ctx.fill(); } ctx.restore(); }
    if (H.chips) for (let i = 0; i < 26; i++) { const q = (t * 1.5 + hash(i)) % 1, a = -2.6 + hash(i + 4) * 2.1, v = 90 + hash(i + 6) * 190; ctx.fillStyle = i % 3 ? `rgba(120,96,84,${1 - q})` : `rgba(255,214,120,${1 - q})`; ctx.beginPath(); ctx.arc(H.chips.x + Math.cos(a) * v * q, H.chips.y + Math.sin(a) * v * q + 260 * q * q, 3 + hash(i + 9) * 6, 0, 7); ctx.fill(); }
  } else if (layer === 'fg') { // a near deodar branch above, a snowy boulder below
    ctx.save(); ctx.translate(-1150, -1330); ctx.rotate(0.1 + Math.sin(t * 0.8) * 0.012); ctx.lineCap = 'round';
    const B = (q) => [q * 900, 30 * q + 120 * q * q]; for (let i = 0; i < 40; i++) { ctx.strokeStyle = mx('#1d1a1c', '#3f2718', k); ctx.lineWidth = 30 * (1 - i / 42) + 3; ctx.beginPath(); ctx.moveTo(...B(i / 40)); ctx.lineTo(...B((i + 1) / 40)); ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const q = 0.1 + i * 0.036, [x, y] = B(q), L = (210 - q * 120) * (0.8 + 0.4 * hash(i)), a = 1.35 - q * 0.5 + (hash(i + 4) - 0.5) * 0.7 + Math.sin(t * 1.1 + i) * 0.03, col = i % 2 ? mx('#16302b', '#33491f', k) : mx('#28524a', '#566f33', k); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.lineWidth = 5; for (let j = 0; j < 13; j++) { const u = j / 13, n = 46 * (1 - u * 0.75); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(L * u, 0); ctx.lineTo(L * u + n * 0.75, s * n * 0.6); ctx.stroke(); } } ctx.restore(); }
    ctx.fillStyle = 'rgba(250,253,255,0.95)'; for (let i = 0; i < 9; i++) { const [x, y] = B(0.06 + i * 0.09); ctx.beginPath(); ctx.ellipse(x, y - 16 + i, 62 - i * 5, 17 - i, 0.12, 0, 7); ctx.fill(); } ctx.restore();
    for (const [x, y, w, h, s] of [[-800, 900, 700, 300, 91], [860, 940, 620, 260, 97]]) { const T = rough([x - w / 2, y], [x + w / 2, y], 8, 0, s).map(([a], i) => [a, y - h * Math.sin(Math.PI * (0.06 + (i / 8) * 0.88)) * (0.75 + 0.3 * hash(s + i))]); poly(ctx, [[x - w * 0.56, y + 900], ...T, [x + w * 0.56, y + 900]]); ctx.fillStyle = mx('#3a4350', '#5b4038', k); ctx.fill(); ctx.strokeStyle = 'rgba(248,252,255,0.95)'; ctx.lineWidth = 34; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); T.slice(1, -1).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); }
  }
}

// Close-up (prop.kind 'dkcarve'): Hanuman ji's fingernail cuts "राम" into the rock. Origin = picture centre (540, 0.43 H), px; t = shot time.
export function dkcarve(ctx, t, { cast, prop } = {}) {
  ctx.translate(-70, 0); const q0 = c01((t - 0.05) / ((prop && prop.dur) || 1.5)), k = 0.45, skin = (cast && cast('c_hanuman')?.skin) || '#d8964a', S = 470;
  let g = ctx.createLinearGradient(-540, -830, 540, 1100); g.addColorStop(0, '#dcc3a4'); g.addColorStop(0.5, '#b3957c'); g.addColorStop(1, '#6f5850'); ctx.fillStyle = g; ctx.fillRect(-800, -1000, 1800, 2300);
  for (let i = 0; i < 150; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,246,228,0.13)' : 'rgba(48,30,36,0.12)'; ctx.beginPath(); ctx.ellipse((hash(i) - 0.5) * 1500, -950 + hash(i + 3) * 2200, 12 + hash(i + 5) * 80, 5 + hash(i + 7) * 22, hash(i) * 3, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(50,32,36,0.4)'; ctx.lineWidth = 7; for (const [x, y, s] of [[-540, 260, 1], [470, -760, -1], [-430, 700, 1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70 * s, y + 60); ctx.lineTo(x + 90 * s, y + 170); ctx.lineTo(x + 150 * s, y + 230); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const cut = (s, x, y, size, a) => { ctx.font = `900 ${size}px "DK Deva", sans-serif`; ctx.fillStyle = 'rgba(255,244,222,0.75)'; ctx.fillText(s, x + size * 0.02, y + size * 0.028); ctx.fillStyle = '#3a2226'; ctx.fillText(s, x, y); if (a) { ctx.save(); ctx.shadowColor = 'rgba(255,170,40,0.95)'; ctx.shadowBlur = size * 0.14; ctx.strokeStyle = `rgba(255,205,100,${a})`; ctx.lineWidth = size * 0.018; ctx.strokeText(s, x, y); ctx.restore(); } };
  cut('श्रीराम जय राम', 70, -620, 136, 0.35);
  ctx.font = `900 ${S}px "DK Deva", sans-serif`; const W = ctx.measureText('राम').width, x0 = -W / 2, tx = x0 + W * q0, ty = -190 + Math.sin(t * 15) * 105 * (q0 < 1 ? 1 : 0.15);
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 60, -700, 60 + W * q0 + (q0 >= 1 ? 80 : 0), 1000); ctx.clip(); cut('राम', 0, -190, S, 0.9); ctx.restore();
  glow(ctx, tx, ty, 210, '255,214,120', 0.85);
  for (let i = 0; i < 40; i++) { const q = (t * 1.6 + hash(i)) % 1, a = -2.9 + hash(i + 4) * 2.6, v = 120 + hash(i + 6) * 330; ctx.fillStyle = i % 3 ? `rgba(105,78,70,${(1 - q) * 0.9})` : `rgba(255,226,140,${1 - q})`; ctx.beginPath(); ctx.arc(tx + Math.cos(a) * v * q, ty + Math.sin(a) * v * q + 520 * q * q, 4 + hash(i + 9) * 9, 0, 7); ctx.fill(); }
  // the hand: fingertip at (0, 0), forearm from the lower right, furred, gold bracelet
  const sh = (c, a) => { const A = rgb(c); return `rgb(${A.map((v) => Math.round(Math.max(0, Math.min(255, a > 0 ? v + (255 - v) * a : v * (1 + a))))).join(',')})`; }, E = sh(skin, -0.55);
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.sin(t * 15) * 0.035); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(40,22,26,0.25)'; ctx.beginPath(); ctx.ellipse(250, 330, 230, 150, 0.8, 0, 7); ctx.fill();
  const tube = (pts, w, c) => { for (const [lw, col] of [[w + 9, E], [w, c]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...pts[0]); if (pts.length > 2) ctx.quadraticCurveTo(...pts[1], ...pts[2]); else ctx.lineTo(...pts[1]); ctx.stroke(); } };
  tube([[330, 420], [640, 1000], [1080, 1900]], 210, sh(skin, -0.06)); ctx.strokeStyle = sh(skin, 0.16); ctx.lineWidth = 66; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(296, 470); ctx.quadraticCurveTo(600, 1020, 1030, 1890); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.strokeStyle = sh(skin, -0.3); ctx.lineWidth = 5; for (let i = 0; i < 30; i++) { const q = 0.18 + hash(i) * 0.75, x = 330 + q * 390 + (hash(i + 3) - 0.5) * 130, y = 420 + q * 760; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y + 16, x + 20, y + 32); ctx.stroke(); }
  tube([[96, 300], [96, 356], [190, 420]], 66, sh(skin, -0.12)); // thumb
  ctx.fillStyle = skin; ctx.strokeStyle = E; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(120, 190); ctx.bezierCurveTo(210, 110, 330, 170, 372, 270); ctx.bezierCurveTo(430, 390, 420, 470, 350, 500); ctx.bezierCurveTo(250, 500, 170, 440, 130, 350); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 2; i >= 0; i--) tube([[238 + i * 52, 196 + i * 44], [130 + i * 62, 214 + i * 52], [186 + i * 58, 322 + i * 36]], 60 - i * 3, sh(skin, 0.05 - i * 0.05)); // three folded fingers
  tube([[14, 20], [72, 120], [182, 218]], 60, sh(skin, 0.07)); ctx.strokeStyle = sh(skin, -0.32); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(80, 118, 26, 2.2, 4.2); ctx.stroke(); // the pointing finger
  ctx.save(); ctx.rotate(0.98); ctx.fillStyle = '#ffe9d2'; ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(4, -24, 48, -19); ctx.quadraticCurveTo(60, 0, 48, 17); ctx.quadraticCurveTo(4, 20, -22, 0); ctx.fill(); ctx.stroke(); ctx.restore(); // the nail
  ctx.save(); ctx.translate(378, 540); ctx.rotate(1.08 + Math.PI / 2); g = ctx.createLinearGradient(-125, 0, 125, 0); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.4, '#e2a62e'); g.addColorStop(1, '#8a5210'); ctx.fillStyle = g; ctx.strokeStyle = '#6b3f0c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-122, -34, 244, 68, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0182a'; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}
