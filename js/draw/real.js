// "Real" character style (prototype): near-realistic proportions (7.5 heads), soft gradient shading, strand hair,
// detailed eyes. Figure space: feet at (0,0), y negative = up, total height 1000 units. Front view first.

const sh = (hex, f) => { // lighten (f>0) / darken (f<0) a #rrggbb colour
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)))).join(',')})`;
};
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

// tapered limb between two points (a thicker at start, b at end)
function limb(ctx, a, b, w0, w1, fill, line) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  ctx.beginPath();
  ctx.moveTo(a.x + nx * w0 / 2, a.y + ny * w0 / 2);
  ctx.lineTo(b.x + nx * w1 / 2, b.y + ny * w1 / 2);
  ctx.arc(b.x, b.y, w1 / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
  ctx.lineTo(a.x - nx * w0 / 2, a.y - ny * w0 / 2);
  ctx.arc(a.x, a.y, w0 / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2.2; ctx.stroke(); }
}

function drawEye(ctx, x, y, side, o) {
  const w = 21, h = 9.5 * o.open;
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); // eye white (almond)
  ctx.moveTo(-w, 1); ctx.quadraticCurveTo(0, -h * 2.1, w, 0); ctx.quadraticCurveTo(0, h * 1.5, -w, 1); ctx.closePath();
  ctx.fillStyle = '#f6efe8'; ctx.fill();
  ctx.save(); ctx.clip();
  const ix = o.lookX * 5 - side * 0, ir = 9.2;
  const g = ctx.createRadialGradient(ix, 0, 1, ix, 0, ir);
  g.addColorStop(0, '#2a1a12'); g.addColorStop(0.45, '#6b4325'); g.addColorStop(1, '#3b2415');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, 0, ir, 0, 7); ctx.fill();
  ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.arc(ix, 0, 4.2, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ix - 3, -3, 2.2, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(40,10,10,0.22)'; ctx.fillRect(-w, -h * 2.2, w * 2, h * 1.2); // upper-lid shadow
  ctx.restore();
  ctx.strokeStyle = '#2a1812'; ctx.lineWidth = 3; ctx.lineCap = 'round'; // lash line
  ctx.beginPath(); ctx.moveTo(-w - 1, 1.5); ctx.quadraticCurveTo(0, -h * 2.3, w + 1, -1); ctx.stroke();
  ctx.lineWidth = 1.6; // lashes flick out at the outer corner
  ctx.beginPath(); ctx.moveTo(side * w, -1); ctx.lineTo(side * (w + 6), -5); ctx.moveTo(side * (w - 6), -h * 1.7); ctx.lineTo(side * (w - 3), -h * 1.7 - 5); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,30,0.5)'; ctx.lineWidth = 1.4; // lower lid
  ctx.beginPath(); ctx.moveTo(-w + 3, 3); ctx.quadraticCurveTo(0, h * 1.6, w - 3, 2); ctx.stroke();
  ctx.restore();
}

function drawFace(ctx, c, o) {
  const skin = c.skin;
  // jaw/face shape (oval, narrower chin)
  const face = new Path2D();
  face.moveTo(-58, -20); face.bezierCurveTo(-60, -95, -38, -122, 0, -124);
  face.bezierCurveTo(38, -122, 60, -95, 58, -20); face.bezierCurveTo(56, 22, 28, 52, 0, 56);
  face.bezierCurveTo(-28, 52, -56, 22, -58, -20); face.closePath();
  ctx.fillStyle = grad(ctx, -60, -60, 60, 40, [[0, sh(skin, 0.14)], [0.5, skin], [1, sh(skin, -0.22)]]);
  ctx.fill(face);
  ctx.save(); ctx.clip(face);
  let g = ctx.createRadialGradient(-16, -52, 6, -10, -40, 70); // forehead / cheek highlight
  g.addColorStop(0, 'rgba(255,235,205,0.34)'); g.addColorStop(1, 'rgba(255,235,205,0)');
  ctx.fillStyle = g; ctx.fillRect(-70, -130, 140, 190);
  g = ctx.createLinearGradient(0, 30, 0, 58); g.addColorStop(0, 'rgba(90,40,30,0)'); g.addColorStop(1, 'rgba(90,40,30,0.22)');
  ctx.fillStyle = g; ctx.fillRect(-70, 30, 140, 40);
  for (const s of [-1, 1]) { // blush
    const bg = ctx.createRadialGradient(s * 33, -2, 2, s * 33, -2, 20);
    bg.addColorStop(0, 'rgba(230,110,100,0.32)'); bg.addColorStop(1, 'rgba(230,110,100,0)');
    ctx.fillStyle = bg; ctx.fillRect(s * 33 - 22, -24, 44, 44);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,30,25,0.55)'; ctx.lineWidth = 2; ctx.stroke(face);
  // ears
  for (const s of [-1, 1]) {
    ctx.fillStyle = sh(skin, -0.06); ctx.beginPath(); ctx.ellipse(s * 59, -34, 7, 14, s * 0.12, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,25,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    if (c.earrings) { ctx.fillStyle = '#f0c24a'; ctx.beginPath(); ctx.moveTo(s * 59, -18); ctx.lineTo(s * 53, -4); ctx.lineTo(s * 65, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(120,80,10,0.8)'; ctx.stroke(); }
  }
  // brows
  ctx.strokeStyle = sh(c.hair, -0.1); ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.lineWidth = 4.2; ctx.beginPath();
    ctx.moveTo(s * 12, -66 - o.brow); ctx.quadraticCurveTo(s * 30, -76 - o.brow * 1.4, s * 47, -64 - o.brow + o.browTilt * s * -1); ctx.stroke();
  }
  // eyes
  drawEye(ctx, -29, -46, -1, o); drawEye(ctx, 29, -46, 1, o);
  // nose: soft shadow on one side + nostrils
  g = ctx.createLinearGradient(-8, 0, 12, 0); g.addColorStop(0, 'rgba(120,60,40,0)'); g.addColorStop(1, 'rgba(120,60,40,0.28)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-3, -38); ctx.quadraticCurveTo(10, -10, 12, 3); ctx.lineTo(-10, 3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(100,50,35,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, 5); ctx.quadraticCurveTo(0, 12, 11, 5); ctx.stroke();
  ctx.fillStyle = 'rgba(70,30,20,0.55)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 6, 6, 2.4, 1.6, 0, 0, 7); ctx.fill(); }
  if (c.nosePin) { ctx.fillStyle = '#f0c24a'; ctx.beginPath(); ctx.arc(-11, 3, 2, 0, 7); ctx.fill(); }
  // mouth
  const my = 30, sm = o.smile;
  ctx.fillStyle = grad(ctx, 0, my - 6, 0, my + 12, [[0, c.lip], [1, sh(c.lip, -0.2)]]);
  ctx.beginPath(); ctx.moveTo(-17, my);
  ctx.quadraticCurveTo(-8, my - 5 - sm * 1, 0, my - 3); ctx.quadraticCurveTo(8, my - 5 - sm * 1, 17, my);
  ctx.quadraticCurveTo(0, my + 4 + sm * 11 + o.mouthOpen * 6, -17, my); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,25,25,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-17, my - sm * 2); ctx.quadraticCurveTo(0, my + 2 + sm * 4, 17, my - sm * 2); ctx.stroke();
  // bindi
  if (c.bindi) { ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.ellipse(0, -80, 4, 5, 0, 0, 7); ctx.fill(); }
}

function hairStrands(ctx, c, paths, n, seed) { // thin lighter/darker lines along the hair flow
  const base = c.hair;
  for (let i = 0; i < n; i++) {
    const p = paths(i / (n - 1));
    ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); ctx.bezierCurveTo(p[1].x, p[1].y, p[2].x, p[2].y, p[3].x, p[3].y);
    ctx.strokeStyle = rnd(i + seed) > 0.55 ? sh(base, 0.28 + rnd(i) * 0.2) : sh(base, -0.35);
    ctx.globalAlpha = 0.55; ctx.lineWidth = 1.4 + rnd(i + 3) * 1.2; ctx.stroke(); ctx.globalAlpha = 1;
  }
}

export const REAL_PRESETS = {
  mummy: {
    skin: '#c99468', lip: '#b85a52', hair: '#2b1a14', earrings: true, bindi: true, nosePin: false,
    top: '#9c2f35', topAcc: '#e7b94a', cloth: '#d9a83a', clothAcc: '#f2d36b', age: 40, hairStyle: 'bun',
  },
  didi: {
    skin: '#c99468', lip: '#c0625c', hair: '#3a261b', earrings: true, bindi: false, nosePin: false,
    top: '#8f86d6', topAcc: '#d8d3f4', cloth: '#8f86d6', clothAcc: '#d8d3f4', age: 17, hairStyle: 'long',
  },
};

// o: expression {open 0..1, smile -1..1, brow, browTilt, mouthOpen, lookX}
export function drawReal(ctx, c, o = {}, { x = 0, y = 0, height = 1000, t = 0 } = {}) {
  const e = { open: 1, smile: 0.4, brow: 0, browTilt: 0, mouthOpen: 0, lookX: 0, ...o };
  const sway = Math.sin(t * 1.6) * 1.2, breath = Math.sin(t * 2.1) * 1.4;
  ctx.save(); ctx.translate(x, y); ctx.scale(height / 1000, height / 1000);
  const feet = 0, headY = -850, neckY = -770, shY = -735, waistY = -520, hipY = -450;
  // soft contact shadow
  const sg = ctx.createRadialGradient(0, 0, 10, 0, 0, 150); sg.addColorStop(0, 'rgba(20,8,30,0.35)'); sg.addColorStop(1, 'rgba(20,8,30,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, 4, 150, 22, 0, 0, 7); ctx.fill();

  const saree = c.age > 30;
  // hair behind the head and shoulders
  if (c.hairStyle === 'long') {
    ctx.fillStyle = grad(ctx, -90, headY, 90, headY, [[0, sh(c.hair, -0.1)], [0.5, sh(c.hair, 0.12)], [1, sh(c.hair, -0.25)]]);
    ctx.beginPath(); ctx.moveTo(-72, headY - 70); ctx.bezierCurveTo(-110, headY + 40, -104, shY + 90, -84, shY + 210);
    ctx.lineTo(84, shY + 210); ctx.bezierCurveTo(104, shY + 90, 110, headY + 40, 72, headY - 70); ctx.closePath(); ctx.fill();
  }
  // legs / lower garment
  if (saree) { // saree: long pleated drape to the floor
    ctx.fillStyle = grad(ctx, -90, 0, 90, 0, [[0, sh(c.cloth, -0.25)], [0.35, sh(c.cloth, 0.08)], [0.7, c.cloth], [1, sh(c.cloth, -0.32)]]);
    ctx.beginPath(); ctx.moveTo(-80, waistY); ctx.bezierCurveTo(-92, -300, -104, -120, -112, feet - 6);
    ctx.lineTo(112, feet - 6); ctx.bezierCurveTo(104, -120, 92, -300, 80, waistY); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    for (let i = -5; i <= 5; i++) { // pleat folds
      ctx.strokeStyle = i % 2 ? 'rgba(90,50,10,0.28)' : 'rgba(255,245,200,0.22)'; ctx.lineWidth = 3 + (i % 3);
      ctx.beginPath(); ctx.moveTo(i * 15, waistY); ctx.quadraticCurveTo(i * 17 + sway, -250, i * 21, feet); ctx.stroke();
    }
    ctx.strokeStyle = sh(c.clothAcc, 0); ctx.lineWidth = 9; // border at the hem
    ctx.beginPath(); ctx.moveTo(-114, feet - 24); ctx.lineTo(114, feet - 24); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#3b2a22'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 38, feet - 3, 26, 7, 0, 0, 7); ctx.fill(); }
  } else { // salwar: two tapered legs + flat shoes
    for (const s of [-1, 1]) limb(ctx, { x: s * 34, y: hipY }, { x: s * 38, y: feet - 22 }, 74, 46, grad(ctx, s * 34 - 40, 0, s * 34 + 40, 0, [[0, sh(c.cloth, 0.1)], [1, sh(c.cloth, -0.3)]]));
    ctx.fillStyle = '#3b2a22'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 40, feet - 8, 30, 10, 0, 0, 7); ctx.fill(); }
  }
  
  // torso
  const tw = saree ? 78 : 72;
  const torso = new Path2D();
  const bot = saree ? waistY : -300, flare = saree ? 0 : 22;
  torso.moveTo(-tw, shY + 14); torso.bezierCurveTo(-tw - 4, -640, -60, -520, -64 - flare, bot);
  torso.lineTo(64 + flare, bot); torso.bezierCurveTo(60, -520, tw + 4, -640, tw, shY + 14);
  torso.bezierCurveTo(44, shY - 12, -44, shY - 12, -tw, shY + 14); torso.closePath();
  ctx.fillStyle = grad(ctx, -tw, 0, tw, 0, [[0, sh(c.top, 0.14)], [0.5, c.top], [1, sh(c.top, -0.3)]]);
  ctx.fill(torso);
  ctx.save(); ctx.clip(torso);
  g2(ctx, 0, -680 + breath, 40, 'rgba(255,230,200,0.16)', 'rgba(255,230,200,0)', -26, -50, 70);
  if (saree) { // pallu: diagonal drape over the shoulder with folds
    ctx.fillStyle = grad(ctx, -tw, shY, tw, waistY, [[0, sh(c.cloth, 0.12)], [1, sh(c.cloth, -0.25)]]);
    ctx.beginPath(); ctx.moveTo(-tw - 6, shY + 6); ctx.lineTo(-8, shY - 2); ctx.lineTo(tw + 8, waistY - 40); ctx.lineTo(tw + 8, waistY + 20); ctx.lineTo(-tw - 6, waistY + 20); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = i % 2 ? 'rgba(90,50,10,0.3)' : 'rgba(255,245,200,0.35)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-tw + i * 22, shY + 6 + i * 3); ctx.lineTo(-tw + 60 + i * 22, waistY + 10); ctx.stroke(); }
    ctx.strokeStyle = c.clothAcc; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-8, shY - 2); ctx.lineTo(tw + 8, waistY - 40); ctx.stroke();
  } else {
    ctx.fillStyle = c.topAcc; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, shY + 70 + i * 36, 2.6, 3.4, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = c.topAcc; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, shY + 6); ctx.quadraticCurveTo(0, shY + 50, 34, shY + 6); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,15,20,0.45)'; ctx.lineWidth = 2; ctx.stroke(torso);
  // arms (hanging, slight bend) with bangles
  for (const s of [-1, 1]) {
    const sx = s * (tw - 8), sy = shY + 22, ex = s * (tw + 14), ey = -590, hx = s * (tw + 6), hy = -450 + breath * 0.3;
    limb(ctx, { x: sx, y: sy }, { x: ex, y: ey }, 40, 32, grad(ctx, sx - 30, 0, sx + 30, 0, [[0, sh(c.top, 0.1)], [1, sh(c.top, -0.3)]]), 'rgba(40,15,20,0.4)');
    limb(ctx, { x: ex, y: ey }, { x: hx, y: hy + 10 }, 30, 22, grad(ctx, ex - 20, 0, ex + 20, 0, [[0, sh(c.skin, 0.1)], [1, sh(c.skin, -0.25)]]), 'rgba(60,30,25,0.4)');
    ctx.fillStyle = sh(c.skin, -0.05); ctx.beginPath(); ctx.ellipse(hx, hy + 24, 15, 22, s * 0.05, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,25,0.45)'; ctx.stroke();
    if (c.age > 30) for (let b = 0; b < 4; b++) { ctx.strokeStyle = b % 2 ? '#c8202a' : '#f0c24a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(hx, hy - 4 + b * 4.4, 15, 4, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  // neck + head
  ctx.save(); ctx.translate(sway * 0.5, breath * 0.4);
  limb(ctx, { x: 0, y: neckY + 20 }, { x: 0, y: headY + 60 }, 50, 44, grad(ctx, -24, 0, 24, 0, [[0, sh(c.skin, 0.06)], [1, sh(c.skin, -0.25)]]));
  ctx.fillStyle = 'rgba(70,30,25,0.28)'; ctx.beginPath(); ctx.ellipse(0, headY + 70, 34, 11, 0, 0, 7); ctx.fill(); // jaw shadow on the neck
  if (c.age > 30) { ctx.strokeStyle = '#2c2c2c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-18, shY - 6); ctx.quadraticCurveTo(0, shY + 46, 18, shY - 6); ctx.stroke(); ctx.fillStyle = '#f0c24a'; ctx.beginPath(); ctx.arc(0, shY + 40, 5, 0, 7); ctx.fill(); } // mangalsutra
  ctx.translate(0, headY); ctx.scale(1.22, 1.22);
  // back hair mass (bun) behind the head
  if (c.hairStyle === 'bun') { ctx.fillStyle = grad(ctx, -30, 0, 50, 0, [[0, sh(c.hair, 0.15)], [1, sh(c.hair, -0.2)]]); ctx.beginPath(); ctx.ellipse(-52, -30, 34, 38, 0.3, 0, 7); ctx.fill(); hairStrands(ctx, c, (k) => [{ x: -52 + Math.cos(k * 6) * 10, y: -64 }, { x: -86, y: -40 }, { x: -86, y: -10 }, { x: -52 + Math.cos(k * 6) * 10, y: 4 }], 8, 4); }
  drawFace(ctx, c, e);
  // front hair: centre parting, strands sweeping back
  ctx.fillStyle = grad(ctx, -64, -120, 64, -60, [[0, sh(c.hair, 0.1)], [0.5, sh(c.hair, -0.05)], [1, sh(c.hair, -0.3)]]);
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -128); ctx.bezierCurveTo(s * 44, -128, s * 70, -96, s * 66, -48);
    ctx.bezierCurveTo(s * 64, -62, s * 54, -84, s * 36, -96); ctx.bezierCurveTo(s * 22, -104, s * 8, -108, 0, -108); ctx.closePath(); ctx.fill();
    hairStrands(ctx, c, (k) => [{ x: s * 3, y: -126 + k * 5 }, { x: s * (40 + k * 12), y: -128 + k * 8 }, { x: s * (66 - k * 4), y: -100 + k * 30 }, { x: s * (66 - k * 4), y: -52 + k * 6 }], 9, 11 + s);
  }
  if (c.hairStyle === 'long') for (const s of [-1, 1]) { // long strands falling over the front of the shoulders
    ctx.fillStyle = grad(ctx, s * 50, 0, s * 90, 0, [[0, sh(c.hair, 0.05)], [1, sh(c.hair, -0.25)]]);
    ctx.beginPath(); ctx.moveTo(s * 62, -60); ctx.bezierCurveTo(s * 84, 20, s * 82, 120, s * 70, 215); ctx.lineTo(s * 40, 215); ctx.bezierCurveTo(s * 50, 120, s * 52, 20, s * 54, -40); ctx.closePath(); ctx.fill();
    hairStrands(ctx, c, (k) => [{ x: s * (56 + k * 6), y: -50 }, { x: s * (78 + k * 4), y: 20 }, { x: s * (76 - k * 4), y: 120 }, { x: s * (60 + k * 8), y: 212 }], 10, 31 + s);
  }
  ctx.restore();
  ctx.restore();
}

function g2(ctx, cx, cy, r, c0, c1, ox, oy, rr) { // soft radial light pool helper
  const g = ctx.createRadialGradient(cx + ox, cy + oy, 4, cx + ox, cy + oy, rr);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; ctx.fillRect(cx - 120, cy - 160, 240, 320);
}
