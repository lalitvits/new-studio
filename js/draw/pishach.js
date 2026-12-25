// Places and close-ups of mohframe #1 "Pishach Gaon" (folk night look). Layers and units as places.js: floor y = 0, px, x right.
// Places: 'feast' (village square at night, bonfire, plates on the ground), 'hut' (Amma's hut, warm flashback), 'gali' (the lane to
// the temple), 'mandir' (temple hall: bell, diyas, pillars; o.door = looking out of the temple door at the night).
// Options (shot fields passed through po): o.dark 0-1 (the light dies), o.fire 0-1 (bonfire size), o.bell (seconds since the bell was hit, or null),
// o.amma (a figure stands in the door: drawn by the scene), o.crowd (pishach silhouettes outside, 0-1), o.rush (the lane streams past, 0-1).
const c01 = (v) => Math.max(0, Math.min(1, v));
const hash = (n) => { const s = Math.sin(n * 91.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
function glow(ctx, x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
const flick = (t, s = 0) => 0.85 + 0.1 * Math.sin(t * 13 + s) + 0.06 * Math.sin(t * 31 + s * 2);

function nightSky(ctx, t, moonX = 420, moonY = -1500, k = 1) {
  const g = ctx.createLinearGradient(0, -3000, 0, -300); g.addColorStop(0, '#050913'); g.addColorStop(0.55, '#0f1a30'); g.addColorStop(1, '#22324a'); ctx.fillStyle = g; ctx.fillRect(-4000, -4000, 8000, 4200);
  for (let i = 0; i < 120; i++) { const x = (hash(i) - 0.5) * 6000, y = -3000 + hash(i + 7) * 2200, a = 0.3 + 0.5 * Math.abs(Math.sin(t * (0.5 + hash(i + 3)) + i)); ctx.fillStyle = `rgba(220,230,255,${a * 0.7 * k})`; ctx.fillRect(x, y, 3 + hash(i + 1) * 3, 3 + hash(i + 1) * 3); }
  glow(ctx, moonX, moonY, 700, '170,195,235', 0.25 * k); glow(ctx, moonX, moonY, 220, '230,238,255', 0.5 * k);
  ctx.fillStyle = `rgba(238,242,250,${k})`; ctx.beginPath(); ctx.arc(moonX, moonY, 110, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(170,180,200,0.35)'; for (const [dx, dy, r] of [[-30, -20, 22], [28, 18, 16], [10, -48, 10], [-40, 38, 12]]) { ctx.beginPath(); ctx.arc(moonX + dx, moonY + dy, r, 0, 7); ctx.fill(); }
  for (let b = 0; b < 6; b++) { const cx = ((hash(b) * 4000 + t * (10 + b * 4)) % 4400) - 2200, cy = -2200 + b * 200; for (let i = 0; i < 9; i++) { const px = cx + (i - 4) * 120, py = cy + Math.sin(i * 1.7 + b) * 30, r = 120 + hash(b * 9 + i) * 90; const q = ctx.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, 'rgba(40,55,80,0.55)'); q.addColorStop(1, 'rgba(40,55,80,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); } }
}
function hutShape(ctx, x, y, w, h, seed, lit = 0, t = 0) { // mud hut with a thatch roof; lit = warm doorway
  const roofH = h * 0.55;
  const wall = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); wall.addColorStop(0, '#3b3a44'); wall.addColorStop(0.5, '#2c2b35'); wall.addColorStop(1, '#1a1a22'); ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 7; i++) ctx.fillRect(x - w / 2 + hash(seed + i) * w, y - h + hash(seed + i * 3) * h, 30 + hash(i) * 60, 6);
  ctx.fillStyle = '#1c1714'; ctx.beginPath(); ctx.moveTo(x - w / 2 - 60, y - h + 10); ctx.lineTo(x, y - h - roofH); ctx.lineTo(x + w / 2 + 60, y - h + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,100,70,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const q = i / 25, bx = x - w / 2 - 60 + q * (w + 120); ctx.beginPath(); ctx.moveTo(bx, y - h + 10 + Math.sin(i) * 4); ctx.lineTo(x + (bx - x) * 0.15, y - h - roofH + 20); ctx.stroke(); }
  const dw = w * 0.22, dh = h * 0.62; ctx.fillStyle = lit ? `rgba(255,150,60,${0.75 * lit * flick(t, seed)})` : '#0b0a0e'; ctx.fillRect(x - dw / 2 + w * 0.1, y - dh, dw, dh);
  if (lit) glow(ctx, x + w * 0.1, y - dh / 2, dw * 2.5, '255,140,50', 0.25 * lit);
}
function torch(ctx, x, y, h, t, s, k = 1) { // a pole torch with fire
  ctx.fillStyle = '#2a1c12'; ctx.fillRect(x - 7, y - h, 14, h);
  glow(ctx, x, y - h - 40, 340, '255,140,50', 0.38 * k * flick(t, s));
  flameShape(ctx, x, y - h, 46, 110 * k, t, s);
}
function flameShape(ctx, x, y, w, h, t, s) {
  for (const [sc, col] of [[1, 'rgba(255,90,20,0.85)'], [0.7, 'rgba(255,170,50,0.9)'], [0.4, 'rgba(255,240,180,0.95)']]) {
    const hh = h * sc * flick(t, s), ww = w * sc, sw = Math.sin(t * 7 + s) * ww * 0.3;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - ww, y); ctx.bezierCurveTo(x - ww, y - hh * 0.5, x + sw - ww * 0.3, y - hh * 0.7, x + sw, y - hh); ctx.bezierCurveTo(x + sw + ww * 0.3, y - hh * 0.7, x + ww, y - hh * 0.5, x + ww, y); ctx.closePath(); ctx.fill();
  }
}
function bonfire(ctx, x, y, s, t) { // logs + big flame + glow on the ground
  glow(ctx, x, y - 60 * s, 1100 * s, '255,120,40', 0.35 * flick(t)); glow(ctx, x, y, 700 * s, '255,150,60', 0.25);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(-0.9 + i * 0.3); ctx.fillStyle = i % 2 ? '#3a2416' : '#2a190f'; ctx.fillRect(-120, -14, 240, 28); ctx.fillStyle = 'rgba(255,120,30,0.6)'; ctx.fillRect(-30, -6, 60, 12); ctx.restore(); }
  ctx.fillStyle = '#4a4a4a'; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 170, Math.sin(a) * 34 + 10, 30, 18, 0, 0, 7); ctx.fill(); }
  for (let i = 0; i < 5; i++) flameShape(ctx, (i - 2) * 46, -4, 70, 260 + hash(i) * 140, t * (1 + i * 0.1), i * 3);
  ctx.restore();
}
function sparks(ctx, x, y, t, n = 40, spread = 500, hgt = 1400) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const c = 2 + hash(i) * 2.5, q = ((t + hash(i + 5) * c) % c) / c, px = x + (hash(i + 9) - 0.5) * spread + Math.sin(q * 9 + i) * 60, py = y - q * hgt; ctx.fillStyle = `rgba(255,${150 + Math.round(hash(i) * 80)},60,${(1 - q) * 0.9})`; ctx.beginPath(); ctx.arc(px, py, 3 + hash(i + 2) * 4, 0, 7); ctx.fill(); }
  ctx.restore();
}
function smoke(ctx, x, y, t, n = 10, a = 0.18) { for (let i = 0; i < n; i++) { const c = 6 + hash(i) * 4, q = ((t + hash(i + 3) * c) % c) / c, px = x + Math.sin(q * 3 + i) * 120 + q * 200, py = y - q * 1600, r = 80 + q * 300; const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(90,95,110,${a * (1 - q)})`); g.addColorStop(1, 'rgba(90,95,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); } }
export function plate(ctx, x, y, s, kind, t, seed = 0) { // brass thali on the ground: kind 'meat' | 'roti' | 'empty'
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(6, 8, 92, 24, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#e9c46a'); g.addColorStop(0.45, '#a87d2c'); g.addColorStop(0.7, '#f0d48a'); g.addColorStop(1, '#5e4210'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 90, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5a1c'; ctx.beginPath(); ctx.ellipse(0, 0, 76, 19, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,230,160,0.25)'; ctx.beginPath(); ctx.ellipse(-20, -5, 40, 8, 0, 0, 7); ctx.fill();
  if (kind === 'meat') { for (let i = 0; i < 5; i++) { const px = -42 + i * 20 + (hash(seed + i) - 0.5) * 10, py = -8 + (hash(seed + i * 2) - 0.5) * 8; ctx.fillStyle = i % 2 ? '#6e1a1a' : '#8c2a22'; ctx.beginPath(); ctx.ellipse(px, py, 22, 11, hash(seed + i) * 2, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,200,180,0.3)'; ctx.beginPath(); ctx.ellipse(px - 6, py - 3, 7, 3, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#efe6d2'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, -22); ctx.lineTo(54, -4); ctx.stroke(); ctx.fillStyle = '#efe6d2'; for (const [a, b] of [[10, -22], [54, -4]]) { ctx.beginPath(); ctx.arc(a, b, 6, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(120,10,10,0.6)'; ctx.beginPath(); ctx.ellipse(-30, 6, 18, 4, 0, 0, 7); ctx.fill(); }
  if (kind === 'roti') { const rg = ctx.createRadialGradient(-8, -8, 4, 0, -4, 46); rg.addColorStop(0, '#f2d6a0'); rg.addColorStop(1, '#c8984e'); ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, -4, 46, 13, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(90,45,15,0.55)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse((hash(i + seed) - 0.5) * 60, -4 + (hash(i + 3) - 0.5) * 14, 4, 1.6, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
}

// ---------- feast: the village square ----------
function feast(ctx, layer, t, o) {
  const dark = c01(o.dark || 0), fire = (o.blaze ?? 1) * (1 - dark);
  if (layer === 'far') { nightSky(ctx, t, 520, -1650);
    ctx.fillStyle = '#0a0e18'; ctx.beginPath(); ctx.moveTo(-4000, -300); for (let x = -4000; x <= 4000; x += 200) ctx.lineTo(x, -620 - Math.sin(x * 0.0012) * 120 - hash(x) * 60); ctx.lineTo(4000, -300); ctx.fill();
    // banyan silhouette
    ctx.fillStyle = '#070a12'; ctx.fillRect(-1580, -1100, 90, 800); for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-1540 + (hash(i) - 0.5) * 700, -1250 + (hash(i + 3) - 0.5) * 300, 160 + hash(i + 5) * 120, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#070a12'; ctx.lineWidth = 6; for (let i = 0; i < 12; i++) { const x = -1800 + i * 50; ctx.beginPath(); ctx.moveTo(x, -1150); ctx.lineTo(x + Math.sin(t + i) * 6, -350); ctx.stroke(); } }
  else if (layer === 'bg') {
    hutShape(ctx, -1300, -40, 520, 420, 3, 0.6 * (1 - dark), t); hutShape(ctx, -560, -80, 440, 360, 7, 0, t); hutShape(ctx, 620, -70, 480, 380, 11, 0.4 * (1 - dark), t); hutShape(ctx, 1380, -30, 560, 440, 13, 0, t);
    torch(ctx, -900, 0, 420, t, 1, 1 - dark); torch(ctx, 980, 0, 440, t, 2, 1 - dark);
  } else if (layer === 'mid') {
    const g = ctx.createLinearGradient(0, -120, 0, 1400); g.addColorStop(0, '#2a2420'); g.addColorStop(0.4, '#3a2e24'); g.addColorStop(1, '#16110e'); ctx.fillStyle = g; ctx.fillRect(-4000, -120, 8000, 3000);
    glow(ctx, o.fireX ?? 0, 150, 1500, '255,120,40', 0.3 * fire);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = i % 3 ? 'rgba(0,0,0,0.25)' : 'rgba(255,200,150,0.08)'; ctx.beginPath(); ctx.ellipse((hash(i) - 0.5) * 3600, -60 + hash(i + 4) * 1300, 6 + hash(i + 2) * 18, 3 + hash(i + 1) * 5, 0, 0, 7); ctx.fill(); }
    if (fire > 0.02) bonfire(ctx, o.fireX ?? 0, -40, 0.9 * fire, t);
    if (o.plates) for (const [x, y, k, s] of o.plates) plate(ctx, x, y, s || 1, k, t, x);
  } else if (layer === 'over') {
    if (fire > 0.02) { sparks(ctx, o.fireX ?? 0, -200, t, 50, 380, 1500); smoke(ctx, o.fireX ?? 0, -500, t, 8, 0.16); }
    if (dark > 0) { ctx.fillStyle = `rgba(2,3,8,${dark * 0.82})`; ctx.fillRect(-5000, -5000, 10000, 10000); }
  } else if (layer === 'fg') {
    if (o.fgPlates !== false) { plate(ctx, -620, 760, 1.9, 'meat', t, 5); plate(ctx, 720, 820, 2.1, 'meat', t, 9); }
  }
}

// ---------- hut: Amma's hut, warm firelight (flashback) ----------
function hut(ctx, layer, t, o) {
  if (layer === 'far') { const g = ctx.createLinearGradient(0, -2400, 0, 0); g.addColorStop(0, '#2a1a12'); g.addColorStop(1, '#4a3020'); ctx.fillStyle = g; ctx.fillRect(-4000, -4000, 8000, 4200); }
  else if (layer === 'bg') { // mud wall with niche, pots and herbs
    const g = ctx.createLinearGradient(-2000, 0, 2000, 0); g.addColorStop(0, '#4a3222'); g.addColorStop(0.5, '#7a5236'); g.addColorStop(1, '#3a2418'); ctx.fillStyle = g; ctx.fillRect(-3000, -2400, 6000, 2400);
    ctx.fillStyle = 'rgba(30,15,8,0.25)'; for (let i = 0; i < 60; i++) ctx.fillRect((hash(i) - 0.5) * 4000, -2200 + hash(i + 2) * 2100, 40 + hash(i + 4) * 120, 5);
    ctx.strokeStyle = 'rgba(240,220,180,0.25)'; ctx.lineWidth = 8; for (let i = 0; i < 7; i++) { const x = -1500 + i * 500; ctx.beginPath(); ctx.moveTo(x, -200); for (let k = 0; k < 6; k++) ctx.lineTo(x + (k % 2 ? 40 : -40), -200 - k * 60); ctx.stroke(); } // mandana pattern
    ctx.fillStyle = '#2a170c'; ctx.beginPath(); ctx.moveTo(-760, -900); ctx.lineTo(-760, -1180); ctx.quadraticCurveTo(-620, -1300, -480, -1180); ctx.lineTo(-480, -900); ctx.closePath(); ctx.fill();
    glow(ctx, -620, -980, 360, '255,170,70', 0.5 * flick(t, 4)); flameShape(ctx, -600, -940, 12, 40, t, 4); ctx.fillStyle = '#8a4a22'; ctx.beginPath(); ctx.ellipse(-610, -935, 30, 9, 0, 0, 7); ctx.fill();
    for (const [x, y, r, col] of [[700, -260, 120, '#8a4a26'], [880, -230, 90, '#6e3a1e'], [800, -420, 80, '#9a5a2e']]) { const pg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 4, x, y, r); pg.addColorStop(0, '#c47a42'); pg.addColorStop(1, col); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#2a170c'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.85, r * 0.4, r * 0.12, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { const x = 200 + i * 90; ctx.beginPath(); ctx.moveTo(x, -1700); ctx.lineTo(x + Math.sin(t * 0.8 + i) * 8, -1420); ctx.stroke(); ctx.fillStyle = '#4a5a2a'; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 0.8 + i) * 8, -1400, 26, 60, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2b1a0e'; ctx.fillRect(-3000, -1800, 6000, 40); // beam
  } else if (layer === 'mid') {
    const g = ctx.createLinearGradient(0, -60, 0, 1400); g.addColorStop(0, '#5a3a24'); g.addColorStop(1, '#22140c'); ctx.fillStyle = g; ctx.fillRect(-4000, -60, 8000, 3000);
    // chulha with fire, the warm key light
    ctx.fillStyle = '#5a3a26'; ctx.beginPath(); ctx.moveTo(-1300, -10); ctx.quadraticCurveTo(-1300, -240, -1100, -250); ctx.quadraticCurveTo(-900, -240, -900, -10); ctx.closePath(); ctx.fill();
    glow(ctx, -1100, -120, 900, '255,130,40', 0.45 * flick(t, 8)); flameShape(ctx, -1100, -90, 60, 140, t, 8);
    ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.ellipse(-1100, -260, 170, 30, 0, 0, 7); ctx.fill(); // tawa
    if (o.ashBowl !== false) { ctx.fillStyle = '#6a4a30'; ctx.beginPath(); ctx.ellipse(420, -20, 110, 34, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#b9b6b2'; ctx.beginPath(); ctx.ellipse(420, -34, 88, 22, 0, 0, 7); ctx.fill(); }
  } else if (layer === 'over') { sparks(ctx, -1100, -200, t, 14, 120, 700); smoke(ctx, -1100, -400, t, 6, 0.12);
    for (let i = 0; i < 30; i++) { const c = 7 + hash(i) * 5, q = ((t + hash(i + 1) * c) % c) / c; ctx.fillStyle = `rgba(255,220,170,${0.35 * Math.sin(q * Math.PI)})`; ctx.beginPath(); ctx.arc((hash(i + 4) - 0.5) * 2400 + q * 200, -1500 + q * 1300, 3, 0, 7); ctx.fill(); } }
  else if (layer === 'fg') { ctx.fillStyle = '#1a0e08'; ctx.fillRect(-3000, -2600, 520, 3600); ctx.fillRect(1900, -2600, 1200, 3600); }
}

// ---------- gali: the lane to the temple ----------
function gali(ctx, layer, t, o) {
  const rush = o.rush || 0, sc = (x, sp) => ((x - t * sp * rush) % 5200 + 5200) % 5200 - 2600;
  if (layer === 'far') { nightSky(ctx, t, -380, -1700);
    glow(ctx, 0, -560, 600, '255,150,60', 0.45); ctx.fillStyle = '#120c0a'; ctx.beginPath(); ctx.moveTo(-160, -380); ctx.lineTo(-160, -700); ctx.lineTo(0, -980); ctx.lineTo(160, -700); ctx.lineTo(160, -380); ctx.closePath(); ctx.fill(); // shikhara of the temple at the end of the lane
    ctx.fillStyle = 'rgba(255,170,80,0.9)'; ctx.fillRect(-36, -520, 72, 140); ctx.fillStyle = '#c41e1e'; ctx.beginPath(); ctx.moveTo(0, -980); ctx.lineTo(60, -1000); ctx.lineTo(0, -1030); ctx.fill(); }
  else if (layer === 'bg') { for (let i = 0; i < 6; i++) { const x = sc(-2400 + i * 900, 700); hutShape(ctx, x, -60, 600, 480, i * 5 + 2, i === 2 ? 0.3 : 0, t); } }
  else if (layer === 'mid') {
    const g = ctx.createLinearGradient(0, -100, 0, 1400); g.addColorStop(0, '#2c2a30'); g.addColorStop(1, '#100e10'); ctx.fillStyle = g; ctx.fillRect(-4000, -100, 8000, 3000);
    ctx.fillStyle = 'rgba(150,170,210,0.08)'; ctx.beginPath(); ctx.moveTo(-200, -100); ctx.lineTo(200, -100); ctx.lineTo(900, 1400); ctx.lineTo(-900, 1400); ctx.fill(); // moonlit path
    for (let i = 0; i < 60; i++) { const x = sc((hash(i) - 0.5) * 5200, 1600); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x, -40 + hash(i + 3) * 1200, 8 + hash(i) * 16, 4, 0, 0, 7); ctx.fill(); }
  } else if (layer === 'over') { // dust kicked up
    for (let i = 0; i < 26; i++) { const c = 1.5 + hash(i), q = ((t + hash(i + 2) * c) % c) / c; ctx.fillStyle = `rgba(160,150,140,${0.1 * (1 - q) * (0.3 + rush)})`; ctx.beginPath(); ctx.ellipse((hash(i + 6) - 0.5) * 1600 - q * 500 * rush, 10 - q * 90, 30 + q * 90, 12 + q * 30, 0, 0, 7); ctx.fill(); } }
  else if (layer === 'fg') { for (let i = 0; i < 4; i++) { const x = sc(-2000 + i * 1300, 2600); ctx.fillStyle = 'rgba(6,5,8,0.85)'; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x + k * 26 - 110, 1300); ctx.quadraticCurveTo(x + k * 26 - 100 + Math.sin(t * 3 + k) * 20, 1000, x + k * 30 - 140 + Math.sin(t * 2 + k) * 40, 760 + hash(k + i) * 120); ctx.lineTo(x + k * 26 - 90, 1300); ctx.fill(); } } } // grass tufts rushing past low in front
}

// ---------- mandir: temple hall (o.door: the open door with the night outside) ----------
function bell(ctx, x, y, s, t, since) {
  const sw = since === null || since === undefined || since < 0 ? Math.sin(t * 1.2) * 0.02 : Math.sin(since * 7) * 0.5 * Math.exp(-since * 0.9);
  ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
  ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(0, 0); ctx.stroke();
  const g = ctx.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#6a4a14'); g.addColorStop(0.35, '#f2d27a'); g.addColorStop(0.6, '#c49232'); g.addColorStop(1, '#4a320c'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-40, 60, -70, 150); ctx.quadraticCurveTo(-96, 190, -100, 200); ctx.lineTo(100, 200); ctx.quadraticCurveTo(96, 190, 70, 150); ctx.quadraticCurveTo(40, 60, 30, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#3a2408'; ctx.beginPath(); ctx.arc(Math.sin((since ?? 0) * 7 + 1) * 30 * (since >= 0 ? Math.exp(-(since ?? 9) * 0.9) : 0), 214, 16, 0, 7); ctx.fill();
  ctx.restore();
  if (since !== null && since !== undefined && since >= 0 && since < 2.5) { ctx.strokeStyle = `rgba(255,220,140,${0.6 * (1 - since / 2.5)})`; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const r = 120 + ((since * 300 + i * 120) % 400); ctx.beginPath(); ctx.arc(x, y + 100 * s, r, 0, 7); ctx.stroke(); } }
}
function pillar(ctx, x, y0, y1, w) { const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#3a3028'); g.addColorStop(0.4, '#7a6450'); g.addColorStop(1, '#241c16'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y1, w, y0 - y1);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < 6; i++) ctx.fillRect(x - w / 2, y1 + (y0 - y1) * (i / 6), w, 10); ctx.fillStyle = '#5a4838'; ctx.fillRect(x - w * 0.7, y1 - 40, w * 1.4, 60); ctx.fillRect(x - w * 0.7, y0 - 40, w * 1.4, 40); }
function marigold(ctx, x0, x1, y, sag, t) { for (let i = 0; i <= 24; i++) { const q = i / 24, x = x0 + (x1 - x0) * q, yy = y + Math.sin(q * Math.PI) * sag + Math.sin(t + q * 4) * 4; ctx.fillStyle = i % 3 ? '#f28c28' : '#ffc83d'; ctx.beginPath(); ctx.arc(x, yy, 16, 0, 7); ctx.fill(); } }
function mandir(ctx, layer, t, o) {
  const door = !!o.door;
  if (layer === 'far') {
    if (door) { nightSky(ctx, t, 260, -1400, 1); ctx.fillStyle = '#0c1018'; ctx.fillRect(-4000, -400, 8000, 600); }
    else { const g = ctx.createLinearGradient(0, -2600, 0, 0); g.addColorStop(0, '#1a100c'); g.addColorStop(1, '#3a2418'); ctx.fillStyle = g; ctx.fillRect(-4000, -4000, 8000, 4200); }
  } else if (layer === 'bg') {
    if (door) { // the moonlit yard outside, crouching shapes
      const g = ctx.createLinearGradient(0, -400, 0, 200); g.addColorStop(0, '#1a2030'); g.addColorStop(1, '#2a2a30'); ctx.fillStyle = g; ctx.fillRect(-4000, -400, 8000, 800);
      for (let i = 0; i < 9; i++) if (hash(i + 30) < (o.crowd ?? 0.8) + 0.2) { // crouched shapes in the yard, seen through the door, eyes catching the light
        const x = (i - 4) * 72 + (hash(i + 7) - 0.5) * 30, y = -150 + hash(i) * 150, s = 0.45 + (y + 150) / 150 * 0.35, f = x < 0 ? 1 : -1, br = Math.sin(t * 2 + i) * 4 * s;
        ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.ellipse(x, y - 60 * s + br, 80 * s, 55 * s, f * 0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + f * 62 * s, y - 112 * s + br, 34 * s, 0, 7); ctx.fill();
        ctx.lineWidth = 12 * s; ctx.strokeStyle = '#05060a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + f * 40 * s + d * 16 * s, y - 40 * s); ctx.lineTo(x + f * 80 * s + d * 22 * s, y); ctx.stroke(); }
        const ex = x + f * 70 * s, ey = y - 116 * s + br, bl = (Math.sin(t * 0.7 + i * 3) > 0.97) ? 0.2 : 1; glow(ctx, ex, ey, 50 * s, '255,200,40', 0.8); ctx.fillStyle = '#ffd23f'; for (const d of [-11, 11]) { ctx.beginPath(); ctx.ellipse(ex + d * s, ey, 6 * s, 4 * s * bl + 1, 0, 0, 7); ctx.fill(); } }
    }
    // stone wall with carvings, the door opening in the middle when o.door
    const wg = ctx.createLinearGradient(-2400, 0, 2400, 0); wg.addColorStop(0, '#2a1e16'); wg.addColorStop(0.5, '#5a4232'); wg.addColorStop(1, '#22180f'); ctx.fillStyle = wg;
    if (door) { ctx.beginPath(); ctx.rect(-4000, -2600, 8000, 2700); ctx.moveTo(-330, 60); ctx.lineTo(-330, -1050); ctx.quadraticCurveTo(0, -1300, 330, -1050); ctx.lineTo(330, 60); ctx.closePath(); ctx.fill('evenodd');
      ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-340, 60); ctx.lineTo(-340, -1055); ctx.quadraticCurveTo(0, -1310, 340, -1055); ctx.lineTo(340, 60); ctx.stroke();
      marigold(ctx, -420, 420, -1180, 120, t); }
    else { ctx.fillRect(-4000, -2600, 8000, 2700);
      ctx.fillStyle = 'rgba(255,160,70,0.12)'; ctx.beginPath(); ctx.moveTo(-260, -40); ctx.lineTo(-260, -900); ctx.quadraticCurveTo(0, -1100, 260, -900); ctx.lineTo(260, -40); ctx.closePath(); ctx.fill(); // garbhagriha door, lit within
      glow(ctx, 0, -500, 700, '255,150,60', 0.4 * flick(t, 2)); ctx.fillStyle = '#1a0a06'; ctx.beginPath(); ctx.moveTo(-200, -40); ctx.lineTo(-200, -820); ctx.quadraticCurveTo(0, -980, 200, -820); ctx.lineTo(200, -40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,170,80,0.85)'; ctx.beginPath(); ctx.ellipse(0, -400, 80, 120, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1206'; ctx.beginPath(); ctx.ellipse(0, -420, 50, 90, 0, 0, 7); ctx.fill(); // the shivling's lit outline
      marigold(ctx, -360, 360, -960, 100, t); }
    for (let r = 0; r < 3; r++) for (let i = -8; i <= 8; i++) { if (Math.abs(i) < 2) continue; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.strokeRect(i * 220 - 80, -2200 + r * 420, 160, 300); }
  } else if (layer === 'mid') {
    const g = ctx.createLinearGradient(0, -60, 0, 1400); g.addColorStop(0, '#4a3a2e'); g.addColorStop(1, '#16100c'); ctx.fillStyle = g; ctx.fillRect(-4000, 0, 8000, 3000);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4; for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(i * 120, 0); ctx.lineTo(i * 400, 1400); ctx.stroke(); } for (let r = 1; r < 8; r++) { ctx.beginPath(); ctx.moveTo(-4000, r * r * 22); ctx.lineTo(4000, r * r * 22); ctx.stroke(); }
    pillar(ctx, -1200, 0, -2000, 200); pillar(ctx, 1200, 0, -2000, 200);
    for (let i = 0; i < 14; i++) { const x = -1100 + i * 170 + (i > 6 ? 0 : 0); if (Math.abs(x) < 380 && door) continue; const y = -6, k = flick(t, i); glow(ctx, x, y - 40, 120, '255,160,60', 0.35 * k); ctx.fillStyle = '#8a4a22'; ctx.beginPath(); ctx.ellipse(x, y, 26, 9, 0, 0, 7); ctx.fill(); flameShape(ctx, x + 4, y - 8, 7, 26, t, i); }
    if (!door) bell(ctx, o.bellX ?? 430, -1180, 1.1, t, o.bell);
    if (o.ammaShadow) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(80, 0); ctx.lineTo(300, 1300); ctx.lineTo(-300, 1300); ctx.fill(); }
  } else if (layer === 'over') { for (let i = 0; i < 24; i++) { const c = 8 + hash(i) * 6, q = ((t + hash(i + 1) * c) % c) / c; ctx.fillStyle = `rgba(255,220,170,${0.3 * Math.sin(q * Math.PI)})`; ctx.beginPath(); ctx.arc((hash(i + 4) - 0.5) * 2400 + q * 120, -1700 + q * 1500, 3, 0, 7); ctx.fill(); } smoke(ctx, 0, -300, t, 5, 0.08); }
  else if (layer === 'fg') { if (o.fgPillar !== false) { ctx.fillStyle = '#0e0906'; ctx.fillRect(-2200, -2600, 420, 3800); } if (door) { glow(ctx, 900, 400, 300, '255,160,60', 0.3); } }
}

export const PISHACH_PLACES = { feast, hut, gali, mandir };

// ---------- close-ups (prop.kind), screen space around (0, 0), ~1080 wide; lt = seconds into the shot ----------
function eyeMacro(ctx, lt, o) { // one huge human eye, the diya flame close, counted 1-2-3 then a tear
  const { prop, t } = o, k = prop.diya ?? 1, tear = prop.tearAt === undefined ? 0 : c01((lt - prop.tearAt) / 1.4), dark = prop.darkAt === undefined ? 0 : c01((lt - prop.darkAt) / 0.4);
  const bg = ctx.createRadialGradient(0, 0, 50, 0, 0, 1100); bg.addColorStop(0, '#9a6a4a'); bg.addColorStop(1, '#2a1610'); ctx.fillStyle = bg; ctx.fillRect(-900, -1200, 1800, 2400);
  ctx.fillStyle = 'rgba(200,200,205,0.18)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((hash(i) - 0.5) * 1600, (hash(i + 3) - 0.5) * 1600, 20 + hash(i + 1) * 50, 10 + hash(i + 2) * 20, 0, 0, 7); ctx.fill(); } // ash on the skin
  // brow
  ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.moveTo(-460, -330); ctx.quadraticCurveTo(-60, -470, 440, -360); ctx.quadraticCurveTo(-60, -400, -460, -290); ctx.fill();
  const W = 400, up = 210, lo = 120;
  ctx.save(); ctx.beginPath(); ctx.moveTo(-W, 20); ctx.bezierCurveTo(-W * 0.6, -up, W * 0.4, -up * 1.2, W, -10); ctx.bezierCurveTo(W * 0.5, lo, -W * 0.5, lo * 1.1, -W, 20); ctx.closePath();
  ctx.fillStyle = '#efe2d6'; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(190,60,60,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-W + hash(i) * 120, (hash(i + 2) - 0.5) * 120); ctx.quadraticCurveTo(-W * 0.6, (hash(i + 3) - 0.5) * 100, -W * 0.45 + hash(i + 4) * 60, (hash(i + 5) - 0.5) * 60); ctx.stroke(); }
  const ix = 10 + Math.sin(lt * 0.7) * 6, iy = -20;
  const ig = ctx.createRadialGradient(ix, iy, 20, ix, iy, 150); ig.addColorStop(0, '#2a1408'); ig.addColorStop(0.3, '#6a3a18'); ig.addColorStop(0.8, '#4a2410'); ig.addColorStop(1, '#140804'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, 150, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(160,100,50,0.4)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * 7; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * 60, iy + Math.sin(a) * 60); ctx.lineTo(ix + Math.cos(a) * 140, iy + Math.sin(a) * 140); ctx.stroke(); }
  const turn = prop.turnAt === undefined ? 0 : c01((lt - prop.turnAt) / 1.3); // the boy's eye turns: yellow iris, slit pupil (pishach)
  const pr = (62 - k * 20) * (1 - turn); ctx.fillStyle = '#050202'; ctx.beginPath(); ctx.arc(ix, iy, pr, 0, 7); ctx.fill();
  if (turn > 0) { ctx.globalAlpha = turn; const yg = ctx.createRadialGradient(ix, iy, 10, ix, iy, 150); yg.addColorStop(0, '#fff6a0'); yg.addColorStop(0.5, '#f2c21a'); yg.addColorStop(1, '#8a5a06'); ctx.fillStyle = yg; ctx.beginPath(); ctx.arc(ix, iy, 150, 0, 7); ctx.fill();
    ctx.fillStyle = '#050202'; ctx.beginPath(); ctx.ellipse(ix, iy, 6 + 26 * (1 - turn), 120, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (k > 0 && !dark) { flameShape(ctx, ix - 40, iy - 10, 16, 60, t, 3); }
  ctx.fillStyle = 'rgba(255,255,250,0.9)'; ctx.beginPath(); ctx.arc(ix + 60, iy - 60, 18, 0, 7); ctx.fill();
  // water line, then the tear wells up
  ctx.fillStyle = `rgba(230,240,255,${0.3 + tear * 0.5})`; ctx.beginPath(); ctx.moveTo(-W, 20); ctx.bezierCurveTo(-W * 0.5, lo * 1.1 - 8 - tear * 20, W * 0.5, lo - 8 - tear * 20, W, -10); ctx.bezierCurveTo(W * 0.5, lo, -W * 0.5, lo * 1.1, -W, 20); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#120806'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-W, 20); ctx.bezierCurveTo(-W * 0.6, -up, W * 0.4, -up * 1.2, W, -10); ctx.stroke();
  for (let i = 0; i < 26; i++) { const q = i / 25, x = -W + q * W * 2, y = -Math.sin(q * Math.PI) * up * 0.98 + 10; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 40, x + 30 * (q - 0.3), y - 70); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(60,30,20,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-W * 0.9, 60); ctx.bezierCurveTo(-W * 0.4, lo * 1.4, W * 0.4, lo * 1.3, W * 0.9, 30); ctx.stroke();
  if (tear >= 1) { const fall = c01((lt - prop.tearAt - 1.4) / 1.6), ty = lo + 30 + fall * 900, tx = -160; ctx.strokeStyle = 'rgba(230,240,255,0.5)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(tx, lo + 20); ctx.lineTo(tx - 10, ty); ctx.stroke();
    const dg = ctx.createRadialGradient(tx - 14, ty - 10, 2, tx - 10, ty, 40); dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.5, 'rgba(210,230,255,0.9)'); dg.addColorStop(1, 'rgba(150,180,230,0.5)'); ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(tx - 10, ty - 60); ctx.quadraticCurveTo(tx + 30, ty + 10, tx - 10, ty + 34); ctx.quadraticCurveTo(tx - 50, ty + 10, tx - 10, ty - 60); ctx.fill(); }
  // the diya in front, out of focus at the left edge
  if (k > 0) { ctx.save(); ctx.filter = 'blur(6px)'; ctx.translate(-470, 380); ctx.scale(34, 34); ctx.restore(); glow(ctx, -470, 300, 500, '255,150,60', 0.45 * (1 - dark)); if (!dark) { ctx.save(); ctx.filter = 'blur(5px)'; flameShape(ctx, -470, 420, 70, 280, t, 5); ctx.restore(); } }
  if (turn > 0) glow(ctx, ix, iy, 420, '255,200,40', 0.45 * turn * (0.85 + 0.15 * Math.sin(lt * 6)));
  if (dark) { ctx.fillStyle = `rgba(0,0,0,${dark * 0.97})`; ctx.fillRect(-1200, -1500, 2400, 3000); }
}

function taper(ctx, x0, y0, x1, y1, w0, w1, col, dark = 0.35) { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  ctx.beginPath(); ctx.moveTo(x0 + nx * w0, y0 + ny * w0); ctx.quadraticCurveTo((x0 + x1) / 2 + nx * (w0 + w1) * 0.6, (y0 + y1) / 2 + ny * (w0 + w1) * 0.6, x1 + nx * w1, y1 + ny * w1); ctx.lineTo(x1 - nx * w1, y1 - ny * w1); ctx.quadraticCurveTo((x0 + x1) / 2 - nx * (w0 + w1) * 0.55, (y0 + y1) / 2 - ny * (w0 + w1) * 0.55, x0 - nx * w0, y0 - ny * w0); ctx.closePath();
  const g = ctx.createLinearGradient(x0 + nx * w0, y0 + ny * w0, x0 - nx * w0, y0 - ny * w0); g.addColorStop(0, col); g.addColorStop(1, shade(col, dark)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(20,10,10,0.55)'; ctx.lineWidth = 4; ctx.stroke(); }
function shade(hex, k) { const v = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k))); return `rgb(${v.join(',')})`; }
function bigHand(ctx, x, y, ang, s, col, { claws = false, curl = 0.3, side = 1 } = {}) { // wrist at (x, y), fingers toward ang, size s (~1 = 260 px long)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s * side);
  const g = ctx.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, col); g.addColorStop(1, shade(col, 0.35)); ctx.fillStyle = g; ctx.strokeStyle = 'rgba(20,10,10,0.6)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(70, -60, 120, -48); ctx.lineTo(126, 50); ctx.quadraticCurveTo(60, 62, 0, 44); ctx.closePath(); ctx.fill(); ctx.stroke(); // palm
  for (let i = 0; i < 4; i++) { const fy = -38 + i * 27, L = [96, 108, 102, 80][i] * (claws ? 1.15 : 1), bend = curl * (0.6 + i * 0.1);
    ctx.save(); ctx.translate(118, fy); ctx.rotate(bend * 0.5); ctx.beginPath(); ctx.roundRect(-6, -12, L * 0.55, 24, 12); ctx.fill(); ctx.stroke(); ctx.translate(L * 0.5, 0); ctx.rotate(bend); ctx.beginPath(); ctx.roundRect(-6, -11, L * 0.5, 22, 11); ctx.fill(); ctx.stroke();
    if (claws) { ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(L * 0.42, -9); ctx.quadraticCurveTo(L * 0.62, -4, L * 0.7, 10); ctx.lineTo(L * 0.44, 9); ctx.closePath(); ctx.fill(); ctx.fillStyle = g; }
    else { ctx.fillStyle = 'rgba(255,230,215,0.5)'; ctx.beginPath(); ctx.ellipse(L * 0.38, 0, 8, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = g; }
    ctx.restore(); }
  ctx.save(); ctx.translate(30, 40); ctx.rotate(0.9); ctx.beginPath(); ctx.roundRect(-10, -14, 80, 28, 14); ctx.fill(); ctx.stroke(); ctx.restore(); // thumb
  if (claws) { ctx.strokeStyle = 'rgba(20,10,10,0.4)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(20, -30 + i * 22); ctx.lineTo(110, -38 + i * 27); ctx.stroke(); } } // tendons
  ctx.restore(); }
function platesMacro(ctx, lt, o) { // top-down on the row of plates: meat, meat, meat ... then his roti
  const { t, prop } = o; const pan = Math.min(1, lt / (prop.dur || 4));
  const bg = ctx.createLinearGradient(0, -900, 0, 900); bg.addColorStop(0, '#2a1e16'); bg.addColorStop(1, '#14100c'); ctx.fillStyle = bg; ctx.fillRect(-1200, -1400, 2400, 2800);
  glow(ctx, 300, -500, 900, '255,130,50', 0.35 * flick(t));
  ctx.save(); ctx.translate(-pan * 700, 0);
  for (let i = 0; i < 4; i++) { const x = -200 + i * 560; plate(ctx, x, 200, 3.0, i === 3 ? 'roti' : 'meat', t, i * 7); // a grey hand reaches into each plate
    if (i < 3) { const hx = x - 60 + Math.sin(t * 2 + i) * 20, hy = -40 + Math.sin(t * 3 + i * 2) * 50; taper(ctx, hx - 260, -900, hx, hy, 52, 34, '#7d7f80'); bigHand(ctx, hx, hy, 1.25 + Math.sin(t * 3 + i) * 0.1, 0.9, '#858788', { claws: true, curl: 0.7 + Math.sin(t * 3 + i) * 0.2 }); }
    else { const hx = x - 40, hy = -90; taper(ctx, hx - 160, -900, hx, hy, 70, 46, '#d9cdb4', 0.25); bigHand(ctx, hx + 10, hy + 10, 1.2, 0.85, '#b98a68', { curl: 0.15 }); } }
  ctx.restore();
}
function kanganMacro(ctx, lt, o) { // his open palm, the silver kangan put into it (or held up, trembling, by the pujari)
  const { t, prop, cast } = o, who = cast(prop.holder || 'c_boy') || { skin: '#b98a68', shirt: '#d9cdb4' }, drop = c01(lt / 0.7), tr = prop.tremble ? Math.sin(t * 34) * 6 : 0;
  const bg = ctx.createRadialGradient(0, -200, 50, 0, 0, 1200); bg.addColorStop(0, prop.warm ? '#5a3a24' : '#1a2234'); bg.addColorStop(1, '#06080e'); ctx.fillStyle = bg; ctx.fillRect(-1200, -1400, 2400, 2800);
  glow(ctx, -300, -300, 700, prop.warm ? '255,160,70' : '150,170,220', 0.3);
  ctx.save(); ctx.translate(tr, tr * 0.6);
  ctx.strokeStyle = who.shirt || '#d9cdb4'; ctx.lineWidth = 260; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-200, 1300); ctx.lineTo(-40, 520); ctx.stroke();
  const sk = who.skin; ctx.fillStyle = sk; ctx.strokeStyle = 'rgba(40,20,10,0.6)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, 300, 260, 190, -0.1, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-150 + i * 100, 140 - Math.abs(i - 1.5) * 10); ctx.rotate(-0.15 + i * 0.08); ctx.beginPath(); ctx.roundRect(-38, -190, 76, 210, 38); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(250, 260); ctx.rotate(0.9); ctx.beginPath(); ctx.roundRect(-40, -150, 80, 190, 40); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = 'rgba(80,40,20,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-180, 260); ctx.quadraticCurveTo(0, 220, 180, 300); ctx.moveTo(-160, 360); ctx.quadraticCurveTo(0, 330, 150, 400); ctx.stroke();
  if (prop.ash) { ctx.fillStyle = 'rgba(200,200,205,0.35)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse((hash(i) - 0.5) * 400, 250 + (hash(i + 2) - 0.5) * 260, 20 + hash(i) * 30, 10, 0, 0, 7); ctx.fill(); } }
  const ky = prop.drop ? -600 + drop * 860 : 260; kangan(ctx, 10, ky, 150, t);
  if (prop.giver && drop < 1) { const gx = 120, gy = ky - 150; ctx.fillStyle = '#a97856'; ctx.beginPath(); ctx.ellipse(gx, gy, 150, 90, 0.4, 0, 7); ctx.fill(); ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(gx + 160, gy - 120, 60, 22, 1.1, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function kangan(ctx, x, y, r, t) { const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#f4f6fa'); g.addColorStop(0.45, '#9aa2b0'); g.addColorStop(0.6, '#e9edf3'); g.addColorStop(1, '#5d6470');
  glow(ctx, x, y, r * 1.8, '220,230,255', 0.18); ctx.strokeStyle = g; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.38, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,60,70,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 18; i++) { const a = i / 18 * 7; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.38, 6, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const a = 0.25 + i * 0.33, bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r * 0.38 + r * 0.2 + Math.sin(t * 6 + i) * 4; const bg = ctx.createRadialGradient(bx - 6, by - 6, 1, bx, by, 24); bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.5, '#b9c0cc'); bg.addColorStop(1, '#4b505a'); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 20, 0, 7); ctx.fill(); } }
function rotiMacro(ctx, lt, o) { // memory: Amma's hands knead dough and sprinkle a dark powder into it
  const { t } = o, k = Math.sin(t * 3);
  const bg = ctx.createRadialGradient(0, 0, 60, 0, 0, 1200); bg.addColorStop(0, '#7a4a2a'); bg.addColorStop(1, '#1a0c06'); ctx.fillStyle = bg; ctx.fillRect(-1200, -1400, 2400, 2800);
  glow(ctx, -400, -300, 800, '255,140,50', 0.4 * flick(t));
  ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.ellipse(0, 300, 520, 160, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(0, 280, 470, 130, 0, 0, 7); ctx.fill(); // parat
  const dg = ctx.createRadialGradient(-40, 160, 10, 0, 200, 260); dg.addColorStop(0, '#f6e6c4'); dg.addColorStop(1, '#d4b47e'); ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(0, 200 + k * 6, 260 - k * 10, 120 + k * 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a0c0c'; for (let i = 0; i < 30; i++) { const c = 1.2, q = ((lt + hash(i) * c) % c) / c; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.arc(120 + (hash(i + 2) - 0.5) * 80, -260 + q * 440, 6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(110,20,20,0.65)'; ctx.beginPath(); ctx.ellipse(110, 190, 70, 26, 0, 0, 7); ctx.fill(); // red-dark streak in the dough
  for (const sd of [-1, 1]) { const hx = sd * 200 + k * 30 * sd, hy = 190 - Math.abs(k) * 20;
    taper(ctx, sd * 620, 1100, hx + sd * 70, hy + 130, 80, 56, '#a97856', 0.3);
    for (let b = 0; b < 3; b++) { ctx.strokeStyle = b % 2 ? '#c9a54a' : '#2f7d3a'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(hx + sd * (110 + b * 22), hy + 190 + b * 34, 62, 24, -sd * 0.55, 0, 7); ctx.stroke(); }
    bigHand(ctx, hx + sd * 70, hy + 130, sd > 0 ? -2.4 : -0.75, 0.95, '#a97856', { curl: 0.5 + k * 0.2, side: sd > 0 ? -1 : 1 }); }
  bigHand(ctx, 260, -560, 2.1, 0.7, '#a97856', { curl: 0.9 }); // the sprinkling hand, pinched
  ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(330, -680, 50, 20, 0.5, 0, 7); ctx.stroke();
}
export const PISHACH_MACROS = { eyeclose: eyeMacro, platerow: platesMacro, kanganpalm: kanganMacro, rotimemory: rotiMacro };
