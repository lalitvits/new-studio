// Places: 3 depth layers each (bg / mid / fg), 6+ props, and something alive in every one (RULES 4.4, 6.1, 9).
// World units: floor line y = 0, up is negative, x roughly -900..900.
import { roundRect, drawProp } from './props.js';
import { hash } from '../util.js';

const INK = '#1f1a2e';

function box(ctx, x, y, w, hgt, fill, lw = 4, r = 6) {
  roundRect(ctx, x, y, w, hgt, r);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
}

function sky(ctx, x, y, w, hgt, t, night) {
  const g = ctx.createLinearGradient(0, y, 0, y + hgt);
  g.addColorStop(0, night ? '#1b2448' : '#7cc6f2');
  g.addColorStop(1, night ? '#4b3f72' : '#d6f0ff');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, hgt);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, hgt); ctx.clip();
  if (night) {
    for (let i = 0; i < 18; i++) {
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i));
      ctx.fillStyle = '#fff'; ctx.fillRect(x + hash(i) * w, y + hash(i + 9) * hgt * 0.7, 3, 3);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(x + w * 0.75, y + hgt * 0.25, 26, 0, 7); ctx.fill();
  }
  ctx.fillStyle = night ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const cx = x + ((hash(i * 3) * w + t * (18 + i * 9)) % (w + 240)) - 120;
    const cy = y + hgt * (0.2 + i * 0.2);
    ctx.beginPath(); ctx.ellipse(cx, cy, 60, 22, 0, 0, 7); ctx.ellipse(cx + 40, cy - 12, 40, 22, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function plant(ctx, x, y, s, t, pot = '#e07a5f') {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.35 + Math.sin(t * 1.4 + i) * 0.04;
    ctx.save(); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.55, s * 0.13, s * 0.45, 0, 0, 7);
    ctx.fillStyle = i % 2 ? '#3a9a6b' : '#57b884'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-s * 0.3, 0); ctx.lineTo(s * 0.3, 0); ctx.lineTo(s * 0.22, s * 0.45); ctx.lineTo(-s * 0.22, s * 0.45); ctx.closePath();
  ctx.fillStyle = pot; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

function frame(ctx, x, y, w, hgt, inner) {
  box(ctx, x, y, w, hgt, '#8a5a3c', 4, 4);
  ctx.fillStyle = inner; ctx.fillRect(x + 10, y + 10, w - 20, hgt - 20);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(x + w * 0.35, y + hgt * 0.4, Math.min(w, hgt) * 0.15, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a9a6b'; ctx.beginPath(); ctx.moveTo(x + 10, y + hgt - 10); ctx.lineTo(x + w * 0.5, y + hgt * 0.45); ctx.lineTo(x + w - 10, y + hgt - 10); ctx.fill();
}

function dust(ctx, t, x0, x1, y0, y1, n = 22, color = 'rgba(255,240,200,0.5)') {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((hash(i) * (x1 - x0) + t * (8 + hash(i + 2) * 14)) % (x1 - x0));
    const y = y0 + ((hash(i + 5) * (y1 - y0) - t * (5 + hash(i + 7) * 9)) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
    ctx.beginPath(); ctx.arc(x, y, 2 + hash(i + 3) * 3, 0, 7); ctx.fill();
  }
}

// ---------------- ROOM ----------------
function room(ctx, layer, t, o) {
  const night = o.light !== 'day';
  if (layer === 'bg') {
    ctx.fillStyle = '#f3d9b1'; ctx.fillRect(-1400, -2200, 2800, 2200);
    // wallpaper stripes
    ctx.fillStyle = 'rgba(224,122,95,0.12)';
    for (let x = -1400; x < 1400; x += 90) ctx.fillRect(x, -2200, 40, 2200);
    // window
    box(ctx, -620, -1280, 380, 460, '#fff', 8, 10);
    sky(ctx, -606, -1266, 352, 432, t, night);
    ctx.fillStyle = '#fff'; ctx.fillRect(-434, -1266, 10, 432); ctx.fillRect(-606, -1055, 352, 10);
    // curtains sway
    for (const s of [-1, 1]) {
      const sw = Math.sin(t * 1.1 + s) * 10;
      ctx.beginPath(); const cx = s < 0 ? -660 : -200;
      ctx.moveTo(cx - 40, -1320); ctx.lineTo(cx + 40, -1320); ctx.quadraticCurveTo(cx + 30 + sw, -1000, cx + 50 + sw * 1.5, -760); ctx.lineTo(cx - 30 + sw * 1.5, -760); ctx.quadraticCurveTo(cx - 40 + sw, -1000, cx - 40, -1320);
      ctx.fillStyle = '#c0485a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    }
    box(ctx, -720, -1340, 600, 24, '#8a5a3c', 4, 8);
    // frames + shelf
    frame(ctx, 120, -1380, 220, 170, '#9fd3c7');
    frame(ctx, 380, -1300, 140, 190, '#f6bd60');
    box(ctx, 100, -1050, 460, 22, '#8a5a3c', 4, 4);
    box(ctx, 130, -1140, 50, 90, '#4ea8de', 4, 4); box(ctx, 185, -1125, 40, 75, '#e63946', 4, 4); box(ctx, 230, -1135, 45, 85, '#ffd23f', 4, 4);
    ctx.save(); ctx.translate(430, -1080); drawProp(ctx, 'router', { size: 110, t, ink: INK }); ctx.restore();
    // floor lamp with warm flicker
    const fl = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 2.3);
    const g = ctx.createRadialGradient(720, -1180, 10, 720, -1180, 420);
    g.addColorStop(0, `rgba(255,214,140,${0.55 * fl})`); g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g; ctx.fillRect(300, -1600, 840, 900);
    ctx.fillStyle = '#3d405b'; ctx.fillRect(712, -1180, 14, 1180);
    ctx.beginPath(); ctx.moveTo(640, -1180); ctx.lineTo(800, -1180); ctx.lineTo(760, -1320); ctx.lineTo(680, -1320); ctx.closePath();
    ctx.fillStyle = '#ffe7b0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    // floor
    ctx.fillStyle = '#b5835a'; ctx.fillRect(-1400, -60, 2800, 1200);
    ctx.strokeStyle = 'rgba(80,40,20,0.25)'; ctx.lineWidth = 3;
    for (let x = -1400; x < 1400; x += 140) { ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x * 1.25, 1100); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-1400, -60, 2800, 16);
  } else if (layer === 'mid') {
    // sofa behind characters + rug
    ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.ellipse(0, 60, 560, 90, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = '#e07a5f'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(0, 60, 470, 62, 0, 0, 7); ctx.stroke();
    if (!o.noSofa) {
      box(ctx, -430, -520, 860, 300, '#3d6e9e', 5, 40);
      box(ctx, -500, -380, 130, 320, '#33608a', 5, 40);
      box(ctx, 370, -380, 130, 320, '#33608a', 5, 40);
      box(ctx, -380, -290, 760, 160, '#4b82b8', 5, 26);
      box(ctx, -250, -470, 150, 130, '#ffd23f', 4, 26); // cushion
    }
    dust(ctx, t, -700, 700, -1400, -100, 18);
  } else {
    // foreground: coffee table edge + cup (steam) + plant, soft blurred
    ctx.save();
    box(ctx, -900, 260, 760, 90, '#7a4a2e', 6, 18);
    ctx.translate(-380, 210); drawProp(ctx, 'cup', { size: 110, t }); ctx.restore();
    ctx.save(); plant(ctx, 760, 220, 300, t); ctx.restore();
  }
}

// ---------------- DOOR / STREET ----------------
function door(ctx, layer, t, o) {
  const night = o.light === 'night';
  if (layer === 'bg') {
    sky(ctx, -1800, -2600, 3600, 2000, t, night);
    // distant houses (back of bg)
    const cols = ['#f4a261', '#90be6d', '#f9c74f', '#577590', '#e76f51'];
    for (let i = 0; i < 9; i++) {
      const x = -1700 + i * 380, hgt = 380 + hash(i) * 260;
      box(ctx, x, -620 - hgt, 330, hgt, cols[i % 5], 4, 4);
      for (let k = 0; k < 2; k++) box(ctx, x + 40 + k * 150, -560 - hgt + 70, 90, 80, Math.sin(t * 0.8 + i + k) > 0.6 ? '#fff3b0' : '#cde7f0', 3, 4);
    }
    // road with passing cars
    ctx.fillStyle = '#6c757d'; ctx.fillRect(-1800, -640, 3600, 140);
    ctx.fillStyle = '#f8f9fa'; for (let x = -1800; x < 1800; x += 160) ctx.fillRect(x, -575, 80, 10);
    for (let i = 0; i < 2; i++) {
      const cx = ((t * (260 + i * 120) + i * 1700) % 3800) - 1900;
      const dir = i ? -1 : 1;
      ctx.save(); ctx.translate(dir * cx, -600 + i * 40); ctx.scale(dir, 1);
      box(ctx, -110, -60, 220, 60, i ? '#4ea8de' : '#e63946', 4, 18);
      box(ctx, -60, -100, 110, 48, i ? '#4ea8de' : '#e63946', 4, 14);
      ctx.fillStyle = '#cde7f0'; ctx.fillRect(-48, -92, 40, 32); ctx.fillRect(0, -92, 40, 32);
      for (const wx of [-60, 60]) { ctx.beginPath(); ctx.arc(wx, 0, 22, 0, 7); ctx.fillStyle = '#222'; ctx.fill(); }
      ctx.restore();
    }
    // the house facade (mid-depth but in bg layer)
    ctx.fillStyle = '#f1e3c8'; ctx.fillRect(-1300, -1500, 2600, 1000);
    ctx.fillStyle = 'rgba(160,110,70,0.18)';
    for (let y = -1500; y < -500; y += 60) for (let x = -1300 + ((y / 60) % 2) * 60; x < 1300; x += 120) ctx.fillRect(x, y, 110, 52);
    box(ctx, 140, -1260, 300, 760, '#7b2d43', 6, 8); // door
    box(ctx, 175, -1220, 230, 280, '#8f3a52', 4, 6); box(ctx, 175, -910, 230, 330, '#8f3a52', 4, 6);
    ctx.beginPath(); ctx.arc(390, -880, 14, 0, 7); ctx.fillStyle = '#e9c46a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    box(ctx, -760, -1220, 420, 330, '#fff', 8, 8); sky(ctx, -746, -1206, 392, 302, t * 0.6, night);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-746, -1206, 392, 302);
    box(ctx, 100, -1300, 380, 40, '#8a5a3c', 4, 6);
    // porch light
    const fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.1);
    const g = ctx.createRadialGradient(560, -1180, 5, 560, -1180, 300);
    g.addColorStop(0, `rgba(255,225,150,${0.6 * fl})`); g.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = g; ctx.fillRect(260, -1480, 600, 600);
    box(ctx, 535, -1215, 50, 70, '#ffe7b0', 4, 10);
    // floor (porch tiles)
    ctx.fillStyle = '#c9b79c'; ctx.fillRect(-1800, -500, 3600, 1700);
    ctx.strokeStyle = 'rgba(60,40,20,0.2)'; ctx.lineWidth = 3;
    for (let x = -1800; x < 1800; x += 180) { ctx.beginPath(); ctx.moveTo(x, -500); ctx.lineTo(x * 1.3, 1200); ctx.stroke(); }
    for (let y = -400; y < 1200; y += 160) { ctx.beginPath(); ctx.moveTo(-1800, y); ctx.lineTo(1800, y); ctx.stroke(); }
  } else if (layer === 'mid') {
    plant(ctx, -980, -80, 300, t, '#e07a5f');
    plant(ctx, 700, -60, 240, t + 2, '#4ea8de');
    // doormat + slippers
    box(ctx, 120, -40, 340, 70, '#a44a3f', 4, 10);
    ctx.fillStyle = '#fdf0d5'; ctx.font = `900 34px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.fillText('WELCOME', 290, 8);
    if (o.sign) { ctx.save(); ctx.translate((o.signX ?? -0.48) * 520, -400); drawProp(ctx, 'sign', { size: 210, text: o.sign, t }); ctx.restore(); }
    dust(ctx, t, -900, 900, -1400, -100, 14, 'rgba(255,255,255,0.45)');
  } else {
    ctx.save();
    // gate bars in the foreground
    for (let x = -1100; x < -540; x += 90) box(ctx, x, -300, 34, 800, '#2b2d42', 4, 12);
    box(ctx, -1100, -310, 600, 40, '#2b2d42', 4, 10);
    plant(ctx, 900, 300, 340, t, '#2a9d8f');
    ctx.restore();
  }
}

function street(ctx, layer, t, o) {
  door(ctx, layer, t, { ...o, sign: o.sign });
}

// ---------------- SHOP ----------------
function shop(ctx, layer, t) {
  if (layer === 'bg') {
    ctx.fillStyle = '#e8f1f2'; ctx.fillRect(-1600, -2400, 3200, 2400);
    const cols = ['#e63946', '#ffd23f', '#4ea8de', '#81b29a', '#f4a261', '#9d4edd'];
    for (let r = 0; r < 4; r++) {
      box(ctx, -1100, -1500 + r * 260, 2200, 24, '#8a5a3c', 4, 4);
      for (let i = 0; i < 18; i++) box(ctx, -1080 + i * 120, -1590 + r * 260, 90, 90, cols[(i + r) % 6], 3, 6);
    }
    for (let i = 0; i < 3; i++) { // hanging lights swing
      const x = -500 + i * 500, a = Math.sin(t * 1.5 + i) * 0.05;
      ctx.save(); ctx.translate(x, -2400); ctx.rotate(a);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 600); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-70, 660); ctx.lineTo(70, 660); ctx.lineTo(30, 600); ctx.lineTo(-30, 600); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#d4c4a8'; ctx.fillRect(-1600, -60, 3200, 1300);
  } else if (layer === 'mid') {
    box(ctx, -800, -380, 1600, 360, '#9c6644', 6, 10);
    box(ctx, -820, -400, 1640, 50, '#b07d56', 5, 10);
    ctx.save(); ctx.translate(500, -470); drawProp(ctx, 'laptop', { size: 150, text: 'SALE', t }); ctx.restore();
    dust(ctx, t, -800, 800, -1600, -400, 14);
  } else {
    ctx.save(); box(ctx, 600, 120, 600, 400, '#e63946', 6, 30); ctx.restore();
  }
}

// ---------------- OFFICE ----------------
function office(ctx, layer, t) {
  if (layer === 'bg') {
    ctx.fillStyle = '#dfe7fd'; ctx.fillRect(-1600, -2400, 3200, 2400);
    for (let i = 0; i < 3; i++) {
      const x = -1000 + i * 700;
      box(ctx, x, -1500, 500, 600, '#cfe8ff', 6, 6);
      ctx.strokeStyle = '#9db4c0'; ctx.lineWidth = 6;
      for (let y = -1480; y < -910; y += 26) { ctx.beginPath(); ctx.moveTo(x + 10, y + Math.sin(t + i) * 2); ctx.lineTo(x + 490, y); ctx.stroke(); }
    }
    ctx.save(); ctx.translate(900, -780); const ck = t * 0.5;
    ctx.beginPath(); ctx.arc(0, -400, 90, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(Math.sin(ck) * 70, -400 - Math.cos(ck) * 70); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#9aa5b1'; ctx.fillRect(-1600, -60, 3200, 1300);
  } else if (layer === 'mid') {
    box(ctx, -900, -330, 700, 40, '#8d99ae', 5, 6); box(ctx, 200, -330, 700, 40, '#8d99ae', 5, 6);
    ctx.save(); ctx.translate(-560, -420); drawProp(ctx, 'laptop', { size: 170, text: 'Deadline', t }); ctx.restore();
    ctx.save(); ctx.translate(560, -420); drawProp(ctx, 'laptop', { size: 170, text: 'Meeting 3pm', t }); ctx.restore();
    plant(ctx, 980, -340, 200, t);
    dust(ctx, t, -800, 800, -1600, -400, 12);
  } else {
    ctx.save(); plant(ctx, -900, 240, 320, t); ctx.translate(780, 260); drawProp(ctx, 'cup', { size: 160, t }); ctx.restore();
  }
}

const PLACES = { room, door, street, shop, office };
export function drawPlace(ctx, place, layer, t, o = {}) {
  (PLACES[place] || room)(ctx, layer, t, o);
}
