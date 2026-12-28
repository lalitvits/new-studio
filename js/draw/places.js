// Places: 3 depth layers each (bg / mid / fg), 6+ props, and something alive in every one (RULES 4.4, 6.1, 9).
// World units: floor line y = 0, up is negative, x roughly -900..900.
import { kurukshetra } from './kurukshetra.js';
import { rathbhumi } from './rathbhumi.js';
import { ayodhya } from './ayodhya.js';
import { ashram } from './ashram.js';
import { sagar, gagan } from './sagar.js';
import { himalaya } from './himalaya.js';
import { sindhu } from './sindhu.js';
import { roundRect, drawProp } from './props.js';
import { hash, noise1 } from '../util.js';
import { bathroomPlace as bathroom } from './bathroom.js';

const INK = '#1f1a2e';
let SOFT = false; // set per drawPlace call: series.look === 'real'

function box(ctx, x, y, w, hgt, fill, lw = 4, r = 6) {
  roundRect(ctx, x, y, w, hgt, r);
  ctx.fillStyle = fill; ctx.fill();
  if (SOFT) { // "real" look: every solid gets light from the upper left and a brown, softer outline
    const g = ctx.createLinearGradient(x, y, x + w, y + hgt); g.addColorStop(0, 'rgba(255,240,205,0.22)'); g.addColorStop(0.45, 'rgba(255,240,205,0)'); g.addColorStop(1, 'rgba(45,16,40,0.30)');
    ctx.fillStyle = g; ctx.fill();
  }
  ctx.lineWidth = SOFT ? lw * 0.75 : lw; ctx.strokeStyle = SOFT ? 'rgba(62,34,32,0.85)' : INK; ctx.stroke();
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

// ================= Agyani Paheli set: night house, village street, car =================
function stars(ctx, x0, y0, w, hgt, t, n = 26) {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 1.7));
    ctx.fillStyle = '#fff';
    const x = x0 + hash(i + 40) * w, y = y0 + hash(i + 90) * hgt;
    ctx.beginPath(); ctx.arc(x, y, 2 + hash(i) * 2.5, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function nightSky(ctx, x, y, w, hgt, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + hgt);
  g.addColorStop(0, '#1b1f5e'); g.addColorStop(0.7, '#3a2f8f'); g.addColorStop(1, '#6a4fb0');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, hgt);
  stars(ctx, x, y, w, hgt * 0.6, t, 40);
}

function clock(ctx, x, y, r, hh, mm) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, 4, 0, 7); ctx.fill(); }
  const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
  ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ma) * r * 0.75, y - Math.cos(ma) * r * 0.75); ctx.stroke();
}

function house(ctx, layer, t, o) {
  if (layer === 'bg') {
    ctx.fillStyle = '#86d3c8'; ctx.fillRect(-1600, -2400, 3200, 2400);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = -2400; y < 0; y += 120) ctx.fillRect(-1600, y, 3200, 3);
    // ceiling beams
    for (let x = -1600; x < 1600; x += 120) box(ctx, x, -2400, 100, 260, '#b07d56', 4, 4);
    // hanging bulb, flickers
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(200, -2140); ctx.lineTo(200, -1820); ctx.stroke();
    const fl = 0.75 + 0.25 * Math.sin(t * 11) * Math.sin(t * 3.3);
    const g = ctx.createRadialGradient(200, -1790, 5, 200, -1790, 650); g.addColorStop(0, `rgba(255,230,150,${0.55 * fl})`); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; ctx.fillRect(-500, -2400, 1400, 1400);
    ctx.beginPath(); ctx.arc(200, -1790, 30, 0, 7); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.stroke();
    // wall plates
    ['#f4a261', '#4ea8de', '#e76f51', '#90be6d'].forEach((c, i) => { ctx.beginPath(); ctx.arc(-200 + i * 190, -1500, 70, 0, 7); ctx.fillStyle = '#fdf0d5'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(-200 + i * 190, -1500, 42, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    // shelf with brass pots
    box(ctx, -1150, -1180, 640, 26, '#8a5a3c', 4, 4);
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-1100 + i * 120, -1222, 45, 42, 0, 0, 7); ctx.fillStyle = '#f4b942'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); box(ctx, -1125 + i * 120, -1282, 50, 22, '#e0a12f', 4, 4); }
    clock(ctx, -800, -1500, 110, 2, 0);
    // calendar
    box(ctx, 520, -1350, 220, 260, '#fff', 5, 6); box(ctx, 520, -1350, 220, 70, '#e63946', 5, 6);
    ctx.fillStyle = '#9aa5b1'; for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 5; c2++) ctx.fillRect(540 + c2 * 38, -1260 + r * 40, 26, 26);
    // door: the frame stays, the panel is smashed on o.doorBreak (seconds since the hit)
    box(ctx, -280, -950, 420, 950, '#5c3a21', 8, 4);
    nightSky(ctx, -250, -920, 360, 920, t);
    const db = o.doorBreak;
    if (db === null || db === undefined || db < 0) {
      box(ctx, -250, -920, 360, 920, '#8b5a2b', 6, 4);
      for (let i = 0; i < 4; i++) ctx.fillRect(-240, -880 + i * 220, 340, 6);
      ctx.beginPath(); ctx.arc(70, -470, 16, 0, 7); ctx.fillStyle = '#e9c46a'; ctx.fill();
    } else {
      ctx.save(); ctx.translate(-250, 0); ctx.rotate(-Math.min(1.25, db * 5)); box(ctx, 0, -920, 70, 920, '#8b5a2b', 6, 4); ctx.restore();
      for (let i = 0; i < 14; i++) { // splinters fly
        const k = Math.min(1, db / 0.9);
        const a = hash(i) * Math.PI - Math.PI, sp = 400 + hash(i + 3) * 700;
        ctx.save(); ctx.translate(-70 + Math.cos(a) * sp * k, -500 + Math.sin(a) * sp * k + 900 * k * k); ctx.rotate(i + db * 8);
        ctx.fillStyle = '#8b5a2b'; ctx.fillRect(-30, -8, 60, 16); ctx.restore();
      }
    }
    // window with moon
    box(ctx, 800, -1000, 320, 380, '#5c3a21', 8, 6); nightSky(ctx, 815, -985, 290, 350, t);
    ctx.beginPath(); ctx.arc(1030, -900, 40, 0, 7); ctx.fillStyle = '#fff6c9'; ctx.fill();
    ctx.fillStyle = '#b5533c'; ctx.fillRect(-1600, -60, 3200, 1300);
    ctx.fillStyle = 'rgba(0,0,0,0.1)'; for (let x = -1600; x < 1600; x += 160) ctx.fillRect(x, -60, 6, 1300);
  } else if (layer === 'mid') {
    // rolled bedding + steel trunk
    for (let i = 0; i < 2; i++) box(ctx, -1250, -320 + i * 150, 520, 140, i ? '#f6a33a' : '#4ea8de', 5, 60);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 10; for (let x = -1200; x < -760; x += 60) { ctx.beginPath(); ctx.moveTo(x, -310); ctx.lineTo(x, -190); ctx.stroke(); }
    box(ctx, 780, -300, 420, 300, '#5a6b8c', 6, 10); box(ctx, 780, -300, 420, 70, '#44526e', 6, 10);
    dust(ctx, t, -900, 900, -1500, -100, 14);
  } else if (layer === 'fg') {
    // diya glow bottom-left + blanket edge
    const fl = 0.8 + 0.2 * Math.sin(t * 9);
    const g = ctx.createRadialGradient(-650, 260, 5, -650, 260, 260); g.addColorStop(0, `rgba(255,190,90,${0.6 * fl})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.fillRect(-950, -50, 600, 600);
    ctx.beginPath(); ctx.ellipse(-650, 330, 90, 35, 0, 0, Math.PI); ctx.fillStyle = '#c1502e'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-650, 330); ctx.quadraticCurveTo(-620 + Math.sin(t * 12) * 8, 250, -650, 200); ctx.quadraticCurveTo(-680, 250, -650, 330); ctx.fillStyle = '#ffd23f'; ctx.fill();
    box(ctx, 450, 300, 900, 260, '#e63946', 6, 80);
  }
}

function hay(ctx, x, t, fire) {
  ctx.save(); ctx.translate(x, 0);
  ctx.beginPath(); ctx.moveTo(-330, 0); ctx.quadraticCurveTo(-300, -380, 0, -420); ctx.quadraticCurveTo(300, -380, 330, 0); ctx.closePath();
  ctx.fillStyle = '#e9b949'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#b8862b'; ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const a = hash(i) * 520 - 260, b = -hash(i + 7) * 360; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + 40 - hash(i + 2) * 80, b + 30); ctx.stroke(); }
  if (fire > 0) {
    const k = Math.min(1, fire);
    const g = ctx.createRadialGradient(0, -300, 20, 0, -300, 900 * k + 100); g.addColorStop(0, `rgba(255,150,40,${0.55 * k})`); g.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = g; ctx.fillRect(-1100, -1300, 2200, 1500);
    for (let i = 0; i < 9; i++) {
      const fx = -250 + i * 62, hh = (200 + hash(i) * 260) * k * (0.8 + 0.2 * Math.sin(t * 9 + i * 1.7));
      for (const [col, sc] of [['#e63946', 1], ['#f77f00', 0.75], ['#ffd23f', 0.45]]) {
        ctx.beginPath(); ctx.moveTo(fx - 55 * sc, -200 - (i % 3) * 40);
        ctx.quadraticCurveTo(fx - 40 * sc + Math.sin(t * 7 + i) * 20, -200 - hh * sc * 0.6, fx + Math.sin(t * 5 + i) * 25, -200 - hh * sc - (i % 3) * 40);
        ctx.quadraticCurveTo(fx + 40 * sc, -200 - hh * sc * 0.5, fx + 55 * sc, -200 - (i % 3) * 40); ctx.closePath();
        ctx.fillStyle = col; ctx.fill();
      }
    }
    for (let i = 0; i < 16; i++) { // sparks
      const ph = (t * 0.8 + hash(i)) % 1;
      ctx.globalAlpha = (1 - ph) * k; ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(-200 + hash(i + 5) * 400 + Math.sin(t * 3 + i) * 40, -350 - ph * 700, 6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawDog(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = '#d9a25f';
  ctx.beginPath(); ctx.ellipse(0, -90, 70, 95, 0, 0, 7); ctx.fill(); ctx.stroke(); // body (sitting)
  ctx.beginPath(); ctx.ellipse(-35, -5, 30, 14, 0, 0, 7); ctx.ellipse(35, -5, 30, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
  const wag = Math.sin(t * 10) * 0.5;
  ctx.save(); ctx.translate(60, -40); ctx.rotate(-0.6 + wag); ctx.beginPath(); ctx.ellipse(0, -40, 12, 45, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(0, -210); ctx.rotate(Math.sin(t * 1.3) * 0.08);
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 55, 0, 0, 7); ctx.fill(); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30, -40); ctx.lineTo(sd * 55, -95); ctx.lineTo(sd * 62, -30); ctx.closePath(); ctx.fillStyle = '#b07d3c'; ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 20, 30, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = INK; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 22, -8, 7, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, 12, 10, 7, 0, 0, 7); ctx.fill();
  ctx.restore(); ctx.restore();
}

// Car, side view, facing right. Interior ('mid', behind the people) and body ('over', in front of them).
export function drawCar(ctx, layer, x, t, o = {}) {
  ctx.save(); ctx.translate(x, 0);
  const RED = '#e63946';
  if (layer === 'mid') {
    ctx.fillStyle = '#3b2a35'; ctx.fillRect(-500, -760, 900, 320);
    for (const sx of [-330, -150, 90, 260]) { box(ctx, sx - 70, -700, 140, 250, '#c9a27e', 4, 30); box(ctx, sx - 45, -770, 90, 70, '#b88e66', 4, 20); }
    ctx.restore(); return;
  }
  // body with window holes (even-odd)
  const body = new Path2D();
  body.moveTo(-650, -170); body.lineTo(-650, -430); body.quadraticCurveTo(-640, -470, -560, -480);
  body.lineTo(-500, -770); body.quadraticCurveTo(-480, -800, -420, -800); body.lineTo(300, -800);
  body.quadraticCurveTo(340, -800, 360, -770); body.lineTo(460, -490); body.lineTo(600, -470);
  body.quadraticCurveTo(660, -460, 660, -400); body.lineTo(660, -170); body.closePath();
  const rear = new Path2D(); rear.moveTo(-470, -740); rear.lineTo(-460, -480); rear.lineTo(-100, -480); rear.lineTo(-100, -760); rear.lineTo(-430, -760); rear.closePath();
  const front = new Path2D(); front.moveTo(-50, -760); front.lineTo(-50, -480); front.lineTo(420, -480); front.lineTo(330, -750); front.quadraticCurveTo(320, -760, 300, -760); front.closePath();
  const shell = new Path2D(); shell.addPath(body); shell.addPath(rear); shell.addPath(front);
  ctx.fillStyle = RED; ctx.fill(shell, 'evenodd');
  ctx.save(); ctx.clip(shell, 'evenodd');
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-700, -300, 1400, 140);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-700, -460, 1400, 22);
  ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(body); ctx.lineWidth = 6; ctx.stroke(rear); ctx.stroke(front);
  // glass: tint, smoke inside, reflections
  for (const win of [rear, front]) {
    if (win === front && o.shatter !== null && o.shatter !== undefined && o.shatter >= 0) { // glass gone: show the hole + falling pieces
      ctx.save(); ctx.clip(win); ctx.fillStyle = 'rgba(20,20,40,0.15)'; ctx.fillRect(-60, -780, 500, 320); ctx.restore();
      if (o.shatter < 1.6) for (let i = 0; i < 90; i++) {
        const px = -40 + hash(i) * 440, py = -760 + hash(i + 3) * 280, d = o.shatter * (0.7 + hash(i + 7) * 0.6);
        ctx.fillStyle = 'rgba(210,240,255,0.9)'; ctx.fillRect(px + (hash(i + 1) - 0.3) * 300 * d, py + 900 * d * d, 12, 12);
      }
      continue;
    }
    ctx.save(); ctx.clip(win);
    if (win === front && o.winDown > 0) { // power window rolling down: only the glass below its top edge is left
      const gy = -770 + 290 * o.winDown;
      ctx.beginPath(); ctx.rect(-700, gy, 1400, 400); ctx.clip();
      ctx.strokeStyle = 'rgba(230,245,255,0.95)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-60, gy + 4); ctx.lineTo(440, gy + 4); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(170,215,255,0.16)'; ctx.fillRect(-700, -820, 1400, 360);
    const sm = o.smoke || 0;
    if (sm > 0) {
      ctx.fillStyle = `rgba(190,190,195,${0.08 + sm * 0.3})`; ctx.fillRect(-700, -820, 1400, 360);
      for (let i = 0; i < 12; i++) {
        const px = -480 + ((hash(i) * 900 + t * 30 * (1 + hash(i + 1))) % 900), py = -740 + hash(i + 4) * 260;
        ctx.globalAlpha = 0.22 * sm; ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(px, py + Math.sin(t + i) * 15, 60 + hash(i + 9) * 50, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (o.cracked) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = i * 0.7; ctx.beginPath(); ctx.moveTo(180, -620); ctx.lineTo(180 + Math.cos(a) * 160, -620 + Math.sin(a) * 120); ctx.stroke(); } }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-420 + 400 * ((t * 0.1) % 1), -760); ctx.lineTo(-500 + 400 * ((t * 0.1) % 1), -480); ctx.stroke();
    ctx.restore();
  }
  // door lines, handles, mirror, lights, bumpers
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-75, -470); ctx.lineTo(-75, -180); ctx.moveTo(-480, -470); ctx.lineTo(-480, -190); ctx.moveTo(400, -470); ctx.lineTo(400, -190); ctx.stroke();
  for (const hx of [-170, 300]) box(ctx, hx, -420, 70, 22, '#c1121f', 4, 8);
  box(ctx, 330, -560, 70, 50, RED, 5, 12);
  box(ctx, 600, -420, 60, 60, '#fff3b0', 5, 12); box(ctx, -660, -420, 40, 70, '#ff6b6b', 5, 10);
  box(ctx, -680, -220, 180, 50, '#adb5bd', 5, 14); box(ctx, 520, -220, 170, 50, '#adb5bd', 5, 14);
  // bonnet opens around the windscreen base (battery stolen)
  if (o.bonnet > 0) {
    ctx.save(); ctx.translate(420, -480); ctx.rotate(-o.bonnet * 1.0);
    box(ctx, 0, -30, 250, 40, RED, 6, 10); ctx.restore();
    box(ctx, 440, -470, 200, 120, '#2b2d42', 5, 10);
  }
  if (o.lights) { // headlight beams through the rain
    const g = ctx.createLinearGradient(640, -400, 1500, -300); g.addColorStop(0, 'rgba(255,250,200,0.55)'); g.addColorStop(1, 'rgba(255,250,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(640, -430); ctx.lineTo(1600, -620); ctx.lineTo(1600, -80); ctx.lineTo(640, -370); ctx.fill();
  }
  if (o.splash) for (let i = 0; i < 18; i++) { // spray from the wheels while driving through water
    const ph = (t * 2 + hash(i)) % 1, wx = i % 2 ? -420 : 430;
    ctx.globalAlpha = (1 - ph) * o.splash; ctx.fillStyle = '#d0e8ff';
    ctx.beginPath(); ctx.arc(wx - 120 - ph * 260 * (0.5 + hash(i + 3)), -60 - Math.sin(ph * Math.PI) * 260 * hash(i + 5), 10 + hash(i) * 10, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const wx of [-420, 430]) { // wheels
    ctx.beginPath(); ctx.arc(wx, -125, 125, 0, 7); ctx.fillStyle = '#2b2d42'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(wx, -125, 70, 0, 7); ctx.fillStyle = '#e9ecef'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = 10; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + (o.wheelRot || 0); ctx.beginPath(); ctx.moveTo(wx, -125); ctx.lineTo(wx + Math.cos(a) * 60, -125 + Math.sin(a) * 60); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(20,10,30,0.3)'; ctx.beginPath(); ctx.ellipse(0, 5, 760, 30, 0, 0, 7); ctx.fill();
  if (o.tumX !== undefined) { // "TUM" marker over the driver
    const bob = Math.sin(t * 4) * 10;
    ctx.save(); ctx.translate(o.tumX, -900 + bob);
    box(ctx, -80, -50, 160, 70, '#ffd23f', 5, 30);
    ctx.fillStyle = INK; ctx.font = `900 46px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TUM', 0, -14);
    ctx.beginPath(); ctx.moveTo(-18, 22); ctx.lineTo(18, 22); ctx.lineTo(0, 50); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function village(ctx, layer, t, o) {
  if (layer === 'bg') {
    nightSky(ctx, -2000, -2600, 4000, 2000, t);
    ctx.beginPath(); ctx.arc(900, -2150, 110, 0, 7); ctx.fillStyle = '#fff6c9'; ctx.fill();
    ctx.beginPath(); ctx.arc(860, -2180, 25, 0, 7); ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fill();
    const cols = ['#e86fa0', '#8e7cc3', '#48cae4', '#f9c74f', '#9b5de5', '#f15bb5'];
    for (let i = 0; i < 9; i++) {
      const x = -1900 + i * 430, hgt = 900 + hash(i + 3) * 500;
      box(ctx, x, -600 - hgt, 400, hgt, cols[i % 6], 5, 4);
      box(ctx, x + 120, -600 - hgt - 90, 150, 90, '#5c6b7a', 4, 6); // water tank
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
        const lit = Math.sin(t * 0.4 + i * 3 + r + k) > 0.2;
        box(ctx, x + 60 + k * 170, -540 - hgt + 120 + r * 260, 110, 140, lit ? '#ffe59a' : '#3a3f7a', 4, 6);
      }
    }
    // electric pole + wires, tree
    box(ctx, -1050, -1900, 34, 1500, '#6b6b6b', 4, 4);
    ctx.strokeStyle = '#222'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-2000, -1800 + k * 40); ctx.quadraticCurveTo(-1030, -1700 + k * 40 + Math.sin(t) * 6, 2000, -1820 + k * 40); ctx.stroke(); }
    ctx.fillStyle = '#2d6a4f'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(1250 + Math.cos(k) * 160, -1350 + Math.sin(k) * 120 + Math.sin(t * 1.2 + k) * 6, 190, 0, 7); ctx.fill(); }
    box(ctx, 1230, -1250, 50, 650, '#6b4f3a', 4, 4);
    // clothesline
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-800, -1350); ctx.quadraticCurveTo(0, -1260, 800, -1350); ctx.stroke();
    const sway = Math.sin(t * 1.5) * 8;
    box(ctx, -620, -1330, 220, 300 + sway, '#f8f9fa', 5, 10);
    box(ctx, -300, -1300, 420, 420 + sway, '#ffd23f', 5, 6);
    ctx.fillStyle = '#f15bb5'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(-270 + hash(i) * 360, -1260 + hash(i + 1) * 360, 10, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f15bb5'; ctx.fillRect(-300, -920 + sway, 420, 40);
    box(ctx, 220, -1320, 230, 330 + sway, '#fff', 5, 6); ctx.fillStyle = '#e63946'; for (let k = 0; k < 4; k++) ctx.fillRect(220, -1290 + k * 80 + sway, 230, 24);
    // street lamp
    box(ctx, 1500, -1500, 30, 1450, '#495057', 4, 4); box(ctx, 1420, -1530, 140, 40, '#495057', 4, 8);
    const g = ctx.createRadialGradient(1480, -1480, 5, 1480, -1480, 500); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g; ctx.fillRect(980, -1980, 1000, 1000);
    // brick ground
    ctx.fillStyle = '#c4553f'; ctx.fillRect(-2000, -600, 4000, 1900);
    ctx.strokeStyle = 'rgba(80,20,10,0.45)'; ctx.lineWidth = 4;
    for (let y = -600, r = 0; y < 1300; y += 70, r++) { ctx.beginPath(); ctx.moveTo(-2000, y); ctx.lineTo(2000, y); ctx.stroke(); for (let x = -2000 + (r % 2) * 80; x < 2000; x += 160) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 70); ctx.stroke(); } }
  } else if (layer === 'mid') {
    if (o.hay !== false) hay(ctx, o.hayX ?? -700, t, o.fire || 0);
    if (o.car) drawCar(ctx, 'mid', o.carX ?? 250, t, o);
    dust(ctx, t, -900, 900, -1600, -200, 12, 'rgba(255,255,200,0.4)');
  } else if (layer === 'over') {
    if (o.car) drawCar(ctx, 'over', o.carX ?? 250, t, o);
  } else if (layer === 'fg') {
    if (o.dog) drawDog(ctx, o.dogX ?? 700, 260, 1.1, t);
    box(ctx, -1300, 260, 700, 260, '#a63d2a', 6, 6);
  }
}

function carside(ctx, layer, t, o) {
  village(ctx, layer, t, { ...o, car: true, carX: 0, hay: o.hay ?? false });
}


// ================= Agyani Paheli #48 set: flooded underpass in the rain =================
export function waterY(level) { return -(level || 0) * 8.2; } // level 0-100 → world y of the water surface

// outside water pressing the car's front door shut: big arrows pushing in, pulsing, drawn over the water
function pressureArrows(ctx, x, t) {
  const pu = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.save(); ctx.translate(x, 0); ctx.fillStyle = '#7ec8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  for (const [ax, ay, ang] of [[-290, -360, 0], [-290, -220, 0], [620, -360, Math.PI], [620, -220, Math.PI], [110, 20, -Math.PI / 2], [260, 20, -Math.PI / 2]]) {
    ctx.save(); ctx.translate(ax + Math.cos(ang) * pu * 35, ay + Math.sin(ang) * pu * 35); ctx.rotate(ang); ctx.scale(1.5, 1.5);
    ctx.beginPath(); ctx.moveTo(-60, -16); ctx.lineTo(10, -16); ctx.lineTo(10, -36); ctx.lineTo(60, 0); ctx.lineTo(10, 36); ctx.lineTo(10, 16); ctx.lineTo(-60, 16); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.font = `900 64px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = INK;
  ctx.strokeText('PAANI KA DABAAV', 0, -960); ctx.fillStyle = '#7ec8ff'; ctx.fillText('PAANI KA DABAAV', 0, -960);
  ctx.restore();
}

function water(ctx, level, t, x0 = -2200, x1 = 2200) {
  if (!level) return;
  const y = waterY(level);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x0, 1600);
  for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, y + Math.sin(x / 90 + t * 3) * 10 + Math.sin(x / 37 - t * 5) * 5);
  ctx.lineTo(x1, 1600); ctx.closePath();
  ctx.fillStyle = 'rgba(52,96,140,0.62)'; ctx.fill();
  ctx.strokeStyle = 'rgba(200,230,255,0.8)'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 26; i++) { // rain rings on the surface
    const ph = (t * 1.7 + hash(i)) % 1, x = x0 + hash(i + 11) * (x1 - x0);
    ctx.globalAlpha = 1 - ph; ctx.strokeStyle = '#d0e8ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 12, 10 + ph * 50, 3 + ph * 10, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}

function underpass(ctx, layer, t, o) {
  if (layer === 'bg') {
    nightSky(ctx, -2200, -2700, 4400, 1500, t);
    // city skyline far away
    for (let i = 0; i < 12; i++) { const x = -2200 + i * 380, hh = 500 + hash(i + 7) * 600; ctx.fillStyle = '#2a2550'; ctx.fillRect(x, -1200 - hh, 330, hh); ctx.fillStyle = '#ffe59a';
      for (let k = 0; k < 6; k++) if (Math.sin(t * 0.3 + i + k) > 0.3) ctx.fillRect(x + 40 + (k % 3) * 90, -1150 - hh + 90 + Math.floor(k / 3) * 160, 40, 60); }
    // flyover deck above + pillars
    box(ctx, -2300, -1450, 4600, 230, '#8d99ae', 6, 0);
    ctx.fillStyle = '#ffd23f'; for (let x = -2300; x < 2300; x += 160) ctx.fillRect(x, -1240, 80, 22);
    for (const px of [-1400, -300, 800, 1900]) { box(ctx, px, -1220, 170, 1220, '#a3acbb', 6, 0); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(px + 110, -1220, 60, 1220); ctx.fillStyle = 'rgba(40,60,80,0.35)'; ctx.fillRect(px, -380, 170, 380); }
    // sign
    ctx.save(); ctx.translate(o.signX ?? -850, -1130);
    box(ctx, -230, -60, 460, 130, '#2a9d8f', 6, 10);
    ctx.fillStyle = '#fff'; ctx.font = `900 70px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNDERPASS', 0, 6);
    ctx.restore();
    // orange street lights under the deck
    for (const lx of [-850, 250, 1350]) {
      const fl = 0.8 + 0.2 * Math.sin(t * 13 + lx) * Math.sin(t * 2.3);
      const g = ctx.createRadialGradient(lx, -1190, 5, lx, -1190, 700); g.addColorStop(0, `rgba(255,170,70,${0.45 * fl})`); g.addColorStop(1, 'rgba(255,170,70,0)');
      ctx.fillStyle = g; ctx.fillRect(lx - 700, -1900, 1400, 1900);
      box(ctx, lx - 50, -1215, 100, 30, '#ffcf7a', 4, 8);
    }
    // road + dip, wet reflections
    ctx.fillStyle = '#3d4250'; ctx.fillRect(-2300, -40, 4600, 1700);
    ctx.fillStyle = 'rgba(255,170,70,0.15)'; for (const lx of [-850, 250, 1350]) ctx.fillRect(lx - 60, -40, 120, 900);
    ctx.fillStyle = '#f8f9fa'; for (let x = -2300; x < 2300; x += 300) ctx.fillRect(x, 120, 150, 16);
  } else if (layer === 'mid') {
    if (o.car) drawCar(ctx, 'mid', o.carX ?? 0, t, o);
  } else if (layer === 'over') {
    if (o.car) drawCar(ctx, 'over', o.carX ?? 0, t, o);
    water(ctx, o.water, t);
    if (o.pressure) pressureArrows(ctx, o.carX ?? 0, t);
  } else if (layer === 'fg') {
    // guard rail with hazard stripes in front
    box(ctx, -2300, 330, 4600, 70, '#ffd23f', 6, 0);
    ctx.fillStyle = '#1f1a2e'; for (let x = -2300; x < 2300; x += 120) { ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x + 50, 330); ctx.lineTo(x + 100, 400); ctx.lineTo(x + 50, 400); ctx.fill(); }
    if (o.water) water(ctx, Math.max(o.water - 10, 0), t + 1.3);
  }
}

function carflood(ctx, layer, t, o) {
  underpass(ctx, layer, t, { ...o, car: true, carX: o.carX ?? 0 });
}

// ================= Gyan ChorDas: kitchen fire =================
export function flames(ctx, x, y, w, hgt, t, k = 1) {
  // layered fire: soft glow, gradient tongues that flicker on their own, a hot core, rising embers
  if (k <= 0 || hgt <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(x, y - hgt * 0.35, 10, x, y - hgt * 0.35, Math.max(w, hgt) * 0.9);
  gl.addColorStop(0, `rgba(255,170,60,${0.45 * k})`); gl.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - w * 1.5, y - hgt * 1.6, w * 3, hgt * 2);
  ctx.restore();
  const n = Math.max(6, Math.round(w / 38));
  const tongue = (cx, base, tw, th, sway, cols, a) => {
    const g = ctx.createLinearGradient(0, base, 0, base - th);
    cols.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.beginPath(); ctx.moveTo(cx - tw, base);
    ctx.bezierCurveTo(cx - tw * 1.1, base - th * 0.35, cx - tw * 0.35 + sway * 0.6, base - th * 0.7, cx + sway, base - th);
    ctx.bezierCurveTo(cx + tw * 0.35 + sway * 0.6, base - th * 0.7, cx + tw * 1.1, base - th * 0.35, cx + tw, base);
    ctx.closePath(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fill();
  };
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, cx = x - w / 2 + u * w + noise1(t * 2 + i * 3.1, i) * w * 0.04;
    const edge = Math.sin(u * Math.PI);                                // taller in the middle
    const th = hgt * (0.45 + 0.55 * edge) * (0.78 + 0.22 * noise1(t * 6.5 + i * 7.3, i + 9)) * (pass ? 0.62 : 1);
    const sway = noise1(t * 3.2 + i * 1.7, i + 20) * th * 0.18;
    const tw = (w / n) * (pass ? 0.75 : 1.15);
    tongue(cx, y, tw, th, sway, pass
      ? [[0, '#fffbe0'], [0.35, '#ffe066'], [0.8, 'rgba(255,170,40,0.6)'], [1, 'rgba(255,140,0,0)']]
      : [[0, '#ffb703'], [0.3, '#fb8500'], [0.65, '#e63946'], [1, 'rgba(160,20,20,0)']], k * (pass ? 0.95 : 0.9));
  }
  for (let i = 0; i < 22; i++) { // embers with short trails
    const ph = (t * (0.6 + hash(i) * 0.6) + hash(i + 4)) % 1;
    const ex = x - w / 2 + hash(i + 5) * w + noise1(t * 2 + i, i) * 40, ey = y - hgt * 0.25 - ph * hgt * 1.3;
    ctx.globalAlpha = (1 - ph) * k; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - noise1(t + i, 3) * 6, ey + 14); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function kitchen(ctx, layer, t, o) {
  const fire = clampK(o.fire || 0);
  // thali dropped onto the kadhai (o.coverAt = seconds since the drop): lands in 0.35 s, the flames die over 0.6 s
  const cov = o.coverAt === null || o.coverAt === undefined ? (o.covered ? 1 : -1) : clampK(o.coverAt / 0.35);
  const FH = (o.noKadhai ? 0 : fire) * (cov < 0 ? 1 : o.coverAt === null || o.coverAt === undefined ? 0 : 1 - clampK((o.coverAt - 0.35) / 0.6));
  const flick = 0.85 + 0.15 * noise1(t * 7, 11);                       // firelight flicker
  if (layer === 'far') {
    // back wall, lit from the window on the left, darker toward the ceiling
    const wg = ctx.createLinearGradient(-2600, 0, 2600, 0); wg.addColorStop(0, '#fff4df'); wg.addColorStop(0.45, '#f3e6cf'); wg.addColorStop(1, '#dccbb0');
    ctx.fillStyle = wg; ctx.fillRect(-2600, -3000, 5200, 3000);
    const vg = ctx.createLinearGradient(0, -3000, 0, -330); vg.addColorStop(0, 'rgba(60,40,30,0.28)'); vg.addColorStop(0.35, 'rgba(60,40,30,0)'); vg.addColorStop(1, 'rgba(60,40,30,0.05)');
    ctx.fillStyle = vg; ctx.fillRect(-2600, -3000, 5200, 2700);
    // tiles with a little colour variation + grout
    for (let y = -2400; y < -330; y += 120) for (let x = -2600; x < 2600; x += 120) {
      ctx.fillStyle = `rgba(255,255,255,${0.05 + hash(x * 0.37 + y * 0.11) * 0.08})`; ctx.fillRect(x + 3, y + 3, 114, 114);
    }
    ctx.strokeStyle = 'rgba(120,100,80,0.18)'; ctx.lineWidth = 3;
    for (let x = -2600; x < 2600; x += 120) { ctx.beginPath(); ctx.moveTo(x, -2400); ctx.lineTo(x, -330); ctx.stroke(); }
    for (let y = -2400; y < -330; y += 120) { ctx.beginPath(); ctx.moveTo(-2600, y); ctx.lineTo(2600, y); ctx.stroke(); }
    // mosaic backsplash band behind the counter
    for (let x = -2600; x < 2600; x += 60) for (let r = 0; r < 3; r++) { ctx.fillStyle = ['#5fb3a8', '#e9f5f2', '#3d8c80'][(Math.floor(x / 60) + r * 2) % 3]; ctx.fillRect(x + 2, -560 + r * 60 + 2, 56, 56); }
    // ceiling band + tube light
    ctx.fillStyle = '#e8dcc6'; ctx.fillRect(-2600, -3000, 5200, 600);
    box(ctx, -350, -2420, 700, 40, '#fffdf0', 4, 20);
    const tl = ctx.createLinearGradient(0, -2380, 0, -1700); tl.addColorStop(0, 'rgba(255,255,230,0.35)'); tl.addColorStop(1, 'rgba(255,255,230,0)');
    ctx.fillStyle = tl; ctx.beginPath(); ctx.moveTo(-350, -2380); ctx.lineTo(350, -2380); ctx.lineTo(700, -1700); ctx.lineTo(-700, -1700); ctx.fill();
    // window with an evening sky, city silhouette and swaying curtains
    box(ctx, -1500, -1650, 640, 560, '#ffffff', 10, 10);
    const sg = ctx.createLinearGradient(0, -1636, 0, -1104); sg.addColorStop(0, '#ff8a5b'); sg.addColorStop(0.6, '#ffc58a'); sg.addColorStop(1, '#ffe3b3');
    ctx.fillStyle = sg; ctx.fillRect(-1486, -1636, 612, 532);
    ctx.beginPath(); ctx.arc(-1080, -1260, 60, 0, 7); ctx.fillStyle = '#fff1c1'; ctx.fill();
    ctx.fillStyle = '#7d5a7a'; for (let i = 0; i < 7; i++) { const hh = 90 + hash(i + 2) * 170; ctx.fillRect(-1486 + i * 88, -1104 - hh, 80, hh); }
    ctx.fillStyle = '#fff'; ctx.fillRect(-1186, -1636, 12, 532); ctx.fillRect(-1486, -1376, 612, 12);
    for (const [cx, sd] of [[-1560, 1], [-810, -1]]) {
      const sw = Math.sin(t * 1.2 + cx) * 12;
      ctx.beginPath(); ctx.moveTo(cx - 70, -1700); ctx.lineTo(cx + 70, -1700); ctx.quadraticCurveTo(cx + 60 + sw, -1350, cx + 80 * sd + sw * 1.5, -1060); ctx.lineTo(cx - 40 * sd + sw * 1.5, -1060); ctx.quadraticCurveTo(cx - 60 + sw, -1350, cx - 70, -1700);
      ctx.fillStyle = '#e07a5f'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    }
    box(ctx, -1600, -1720, 840, 26, '#8a5a3c', 4, 8); box(ctx, -1530, -1100, 700, 26, '#d9c7a8', 4, 6);
    // window light falling across the wall
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lb = ctx.createLinearGradient(-1500, -1600, -300, -400); lb.addColorStop(0, 'rgba(255,200,140,0.18)'); lb.addColorStop(1, 'rgba(255,200,140,0)');
    ctx.fillStyle = lb; ctx.beginPath(); ctx.moveTo(-1490, -1640); ctx.lineTo(-870, -1640); ctx.lineTo(-100, -340); ctx.lineTo(-900, -340); ctx.fill(); ctx.restore();
    // upper cabinets with a soft shadow under them
    for (let i = 0; i < 4; i++) { box(ctx, 420 + i * 280, -1980, 270, 520, '#b98b6a', 6, 10); box(ctx, 440 + i * 280, -1960, 230, 480, '#c79b78', 4, 8); box(ctx, 540 + i * 280, -1520, 40, 14, '#6d4c41', 3, 4); }
    const sh = ctx.createLinearGradient(0, -1460, 0, -1330); sh.addColorStop(0, 'rgba(40,25,15,0.25)'); sh.addColorStop(1, 'rgba(40,25,15,0)');
    ctx.fillStyle = sh; ctx.fillRect(420, -1460, 1120, 130);
    // clock + calendar
    clock(ctx, 120, -1750, 90, 7, 10);
    box(ctx, -560, -1900, 200, 240, '#fff', 5, 6); box(ctx, -560, -1900, 200, 60, '#e63946', 5, 6);
    ctx.fillStyle = '#adb5bd'; for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 4; c2++) ctx.fillRect(-540 + c2 * 45, -1820 + r * 40, 30, 26);
    // firelight on the wall
    if (FH > 0) { const fg = ctx.createRadialGradient(0, -800, 30, 0, -800, 600 + FH * 1400); fg.addColorStop(0, `rgba(255,140,40,${0.42 * FH * flick})`); fg.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = fg; ctx.fillRect(-2600, -3000, 5200, 3000); }
  } else if (layer === 'bg') {
    // floor: perspective tiles + a warm reflection of the fire
    ctx.fillStyle = '#cfc2b0'; ctx.fillRect(-2600, -40, 5200, 1800);
    for (let r = 0; r < 9; r++) for (let c2 = -14; c2 < 14; c2++) {
      const y0 = -40 + r * r * 22 + r * 40, y1 = -40 + (r + 1) * (r + 1) * 22 + (r + 1) * 40;
      const sx0 = 1 + r * 0.12, sx1 = 1 + (r + 1) * 0.12;
      if ((r + c2) % 2) { ctx.fillStyle = 'rgba(90,70,50,0.12)'; ctx.beginPath(); ctx.moveTo(c2 * 180 * sx0, y0); ctx.lineTo((c2 + 1) * 180 * sx0, y0); ctx.lineTo((c2 + 1) * 180 * sx1, y1); ctx.lineTo(c2 * 180 * sx1, y1); ctx.fill(); }
    }
    if (FH > 0) { const rf = ctx.createRadialGradient(0, 120, 20, 0, 120, 900); rf.addColorStop(0, `rgba(255,150,50,${0.35 * FH * flick})`); rf.addColorStop(1, 'rgba(255,130,40,0)');
      ctx.fillStyle = rf; ctx.beginPath(); ctx.ellipse(0, 160, 1100, 260, 0, 0, 7); ctx.fill(); }
    // fridge on the left
    box(ctx, -1700, -1450, 420, 1450, '#e3f2ef', 7, 24); box(ctx, -1700, -1450, 420, 520, '#d3ebe6', 6, 24);
    box(ctx, -1340, -1300, 26, 220, '#9aa5b1', 4, 10); box(ctx, -1340, -820, 26, 300, '#9aa5b1', 4, 10);
    ['#e63946', '#ffd23f', '#4ea8de'].forEach((c, i) => { ctx.beginPath(); ctx.arc(-1600 + i * 70, -1200 + (i % 2) * 40, 18, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-1290, -1450, 30, 1450);
    // counter: base cabinets, slab with a lit front edge, open door showing the gas cylinder
    box(ctx, -1280, -300, 3600, 300, '#a8746d', 6, 0);
    for (let x = -1260; x < 2300; x += 290) { box(ctx, x, -280, 270, 260, '#bf8a82', 4, 8); box(ctx, x + 115, -170, 40, 14, '#5d4037', 3, 4); }
    box(ctx, 450, -280, 270, 260, '#4a3630', 4, 8);                    // open cabinet with the gas cylinder
    box(ctx, 500, -250, 160, 230, '#d62828', 5, 40); box(ctx, 550, -275, 60, 30, '#adb5bd', 4, 8); // gas cylinder
    ctx.strokeStyle = '#ff8c42'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(580, -275); ctx.quadraticCurveTo(420, -320, 260, -345); ctx.stroke(); // pipe up to the stove
    box(ctx, -1300, -345, 3640, 50, '#5c5470', 6, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-1300, -345, 3640, 10);
    const ao = ctx.createLinearGradient(0, -300, 0, -230); ao.addColorStop(0, 'rgba(30,20,20,0.35)'); ao.addColorStop(1, 'rgba(30,20,20,0)');
    ctx.fillStyle = ao; ctx.fillRect(-1280, -300, 3600, 70);
    // sink with a dripping tap + dish rack + utensil stand
    ctx.beginPath(); ctx.ellipse(780, -340, 210, 34, 0, 0, 7); ctx.fillStyle = '#9aa5b1'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(780, -336, 180, 24, 0, 0, 7); ctx.fillStyle = '#6c757d'; ctx.fill();
    ctx.strokeStyle = '#ced4da'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(780, -360); ctx.lineTo(780, -470); ctx.quadraticCurveTo(780, -520, 840, -520); ctx.lineTo(860, -490); ctx.stroke();
    const dp = (t * 1.4) % 1; ctx.fillStyle = '#7ec8ff'; ctx.beginPath(); ctx.arc(860, -480 + dp * 130, 7, 0, 7); ctx.fill();
    if (o.tap) { // tap running full into the sink (o.tap), with a splash
      ctx.save(); ctx.strokeStyle = 'rgba(126,200,255,0.95)'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(860, -485); ctx.lineTo(860 + Math.sin(t * 20) * 3, -350); ctx.stroke();
      ctx.fillStyle = 'rgba(200,235,255,0.9)'; for (let i = 0; i < 6; i++) { const ph = (t * 3 + i / 6) % 1; ctx.beginPath(); ctx.arc(860 + (i - 2.5) * 14 * ph * 3, -350 - Math.sin(ph * Math.PI) * 40, 6, 0, 7); ctx.fill(); }
      ctx.restore(); }
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(1150 + i * 34, -420, 12, 70, 0.15, 0, 7); ctx.fillStyle = ['#ffffff', '#e9ecef', '#ffd6a5'][i % 3]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    box(ctx, 1120, -360, 210, 20, '#868e96', 4, 6);
    box(ctx, 420, -470, 120, 130, '#8d6e63', 5, 12);
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = ['#adb5bd', '#8d6e63', '#ced4da', '#adb5bd'][i]; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(445 + i * 22, -470); ctx.lineTo(430 + i * 30, -600 + (i % 2) * 30); ctx.stroke(); }
  } else if (layer === 'mid') {
    // chimney hood + duct above the stove (catches fire when the flames reach it)
    box(ctx, -90, -2700, 180, 1380, '#b8c0c8', 6, 0); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-70, -2700, 30, 1380);
    ctx.beginPath(); ctx.moveTo(-320, -1150); ctx.lineTo(320, -1150); ctx.lineTo(160, -1330); ctx.lineTo(-160, -1330); ctx.closePath();
    const hg = ctx.createLinearGradient(-320, 0, 320, 0); hg.addColorStop(0, '#dee2e6'); hg.addColorStop(0.4, '#f8f9fa'); hg.addColorStop(1, '#adb5bd');
    ctx.fillStyle = hg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#495057'; ctx.fillRect(-280, -1172, 560, 22);
    if (FH > 0.6) { ctx.fillStyle = `rgba(40,30,30,${(FH - 0.6) * 1.4})`; ctx.fillRect(-280, -1330, 560, 180); } // soot
    // gas stove on the counter + knob (turns off on o.knobOff)
    box(ctx, -270, -385, 540, 42, '#2b2d42', 6, 10);
    ctx.fillStyle = '#495057'; ctx.fillRect(-240, -392, 480, 8);
    const ka = o.knobOff ? -Math.PI / 2 * Math.min(1, o.knobOff / 0.4) : 0;
    ctx.save(); ctx.translate(-180, -364); ctx.rotate(ka);
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fillStyle = '#e63946'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-4, -18, 8, 14); ctx.restore();
    // kadhai sitting on the burner, with poori (gone when someone carries it off)
    ctx.save(); ctx.translate(0, -420); if (o.noKadhai) ctx.globalAlpha = 0;
    ctx.beginPath(); ctx.ellipse(0, 0, 160, 62, 0, 0, Math.PI); ctx.closePath();
    const kg = ctx.createLinearGradient(-160, 0, 160, 0); kg.addColorStop(0, '#1b1d2a'); kg.addColorStop(0.35, '#3b3f55'); kg.addColorStop(1, '#14151f');
    ctx.fillStyle = kg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 172, 2, 24, 11, 0, 0, 7); ctx.fillStyle = '#2b2d42'; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 158, 22, 0, 0, 7); ctx.fillStyle = fire > 0 ? '#7a3e0c' : '#d9a441'; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-80 + i * 80, -5 + Math.sin(t * 4 + i) * 3, 34, 13, 0, 0, 7); ctx.fillStyle = fire > 0.3 ? '#5c300c' : '#e9b949'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    if (!fire) for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-120 + i * 48, -10 - ph * 40, 4, 0, 7); ctx.fill(); } // bubbling oil
    ctx.globalAlpha = 1;
    if (cov >= 0) { ctx.save(); ctx.translate(0, -420 * (1 - cov * cov)); ctx.beginPath(); ctx.ellipse(0, -8, 190, 34, 0, 0, 7); const tg = ctx.createLinearGradient(-190, 0, 190, 0); tg.addColorStop(0, '#dee2e6'); tg.addColorStop(0.5, '#fff'); tg.addColorStop(1, '#adb5bd'); ctx.fillStyle = tg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    ctx.restore();
    if (FH > 0) {
      flames(ctx, 0, -425, 260 + FH * 120, 170 + FH * 830, t, Math.min(1, FH * 3));
      if (FH > 0.72) flames(ctx, 0, -1330, 520, 80 + 300 * (FH - 0.72) / 0.28, t + 1.7, (FH - 0.72) / 0.28);
    }
    // fireball: water thrown on burning oil (o.fireball = seconds since): a ball of fire to the ceiling, then it falls back
    if (o.fireball !== null && o.fireball !== undefined && o.fireball >= 0 && o.fireball < 2.2) {
      const fb = o.fireball, up = clampK(fb / 0.35), fade = 1 - clampK((fb - 0.9) / 1.3);
      const R = 250 + 900 * (1 - Math.pow(1 - up, 3));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const bg2 = ctx.createRadialGradient(0, -420 - R * 0.6, 20, 0, -420 - R * 0.6, R);
      bg2.addColorStop(0, `rgba(255,250,210,${0.95 * fade})`); bg2.addColorStop(0.35, `rgba(255,190,60,${0.85 * fade})`); bg2.addColorStop(0.7, `rgba(240,90,30,${0.6 * fade})`); bg2.addColorStop(1, 'rgba(200,40,20,0)');
      ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(0, -420 - R * 0.6, R, 0, 7); ctx.fill(); ctx.restore();
      flames(ctx, 0, -420, 500 + 700 * up, 1700 * up * fade + 100, t, fade);
      for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + (hash(i) - 0.5) * 2.6, d = (300 + hash(i + 3) * 900) * up; // burning drops thrown out
        ctx.globalAlpha = fade; ctx.fillStyle = i % 2 ? '#ffb703' : '#fb8500'; ctx.beginPath(); ctx.arc(Math.cos(a) * d, -420 + Math.sin(a) * d * 0.8 + fb * fb * 300, 16, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // fire spreading through the kitchen (o.spread 0-1): floor puddle, the curtains, the counter
    if (o.spread > 0) for (const [fx2, fy, fw, fh] of [[-700, 0, 380, 420], [600, 0, 420, 380], [-1180, -1060, 260, 520], [1050, -345, 300, 320]])
      flames(ctx, fx2, fy, fw * 1.3, fh * 1.7 * o.spread, t + fx2, Math.min(1, o.spread * 1.5));

    dust(ctx, t, -900, 900, -1700, -450, 10, 'rgba(255,220,150,0.45)');
  } else if (layer === 'over') {
    if (o.oilTip) { // a kadhai of hot oil tipping over: [panX, panY, hitX, hitY, seconds since the tip]
      const [px, py, hx, hy, ago = 1] = o.oilTip, k = clampK(ago / 0.25);
      ctx.save(); ctx.lineCap = 'round';
      const pour = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px - 58, py + 80); ctx.bezierCurveTo(px - 105, py + 96, hx + 16, hy - 70, hx + (1 - k) * 60, hy - (1 - k) * 60); ctx.stroke(); };
      pour(25, 'rgba(110,60,10,0.9)'); pour(19, '#f0a21c'); pour(6, 'rgba(255,240,170,0.85)');
      for (let i = 0; i < 16; i++) { const ph = (t * 1.7 + hash(i + 2)) % 1, a = -Math.PI * (0.1 + 0.8 * hash(i + 11)), d = (50 + hash(i) * 120) * ph; ctx.globalAlpha = (1 - ph) * k; ctx.fillStyle = i % 3 ? '#f5b02e' : '#fff0b8';
        ctx.beginPath(); ctx.arc(hx + Math.cos(a) * d, hy + Math.sin(a) * d + ph * ph * 90, 5 + hash(i + 5) * 9, 0, 7); ctx.fill(); }
      for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; const sx = px - 60 + i * 34 + Math.sin(t * 2 + i) * 14, sy = py - 70 - ph * 170, sr = 40 + ph * 50, sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr); sg.addColorStop(0, 'rgba(255,255,255,0.6)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.7; ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.translate(px, py); ctx.rotate(-0.95 * k); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,26,30,0.95)';
      const kg = ctx.createLinearGradient(-110, 0, 110, 0); kg.addColorStop(0, '#6f7078'); kg.addColorStop(0.35, '#3b3b42'); kg.addColorStop(1, '#17171c');
      for (const q of [-1, 1]) { ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(q * 118, 4, 20, 0, 7); ctx.stroke(); }
      ctx.lineWidth = 6; ctx.fillStyle = kg; ctx.beginPath(); ctx.moveTo(-112, 0); ctx.bezierCurveTo(-96, 120, 96, 120, 112, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d98a14'; ctx.beginPath(); ctx.ellipse(0, 0, 112, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,235,160,0.6)'; ctx.beginPath(); ctx.ellipse(-30, -5, 40, 7, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    const sm = Math.max(fire, o.covered ? 0.3 : 0);
    if (sm > 0) {
      for (let i = 0; i < 18; i++) {
        const px = -1700 + ((hash(i) * 3400 + t * (25 + hash(i + 1) * 20)) % 3400), py = -2500 + hash(i + 4) * (500 + sm * 1300) + noise1(t * 0.5 + i, i) * 40;
        ctx.globalAlpha = 0.3 * sm; ctx.fillStyle = i % 3 ? '#5c5c66' : '#3d3d46'; ctx.beginPath(); ctx.arc(px, py, 240 + hash(i + 9) * 180, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(255,120,40,${0.13 * FH * flick})`; ctx.fillRect(-2600, -3000, 5200, 4600);
    }
  } else if (layer === 'fg') {
    // kitchen table edge with a vegetable basket + hanging towel: depth in the bottom of the frame
    box(ctx, -1900, 300, 1300, 600, '#8d6e63', 8, 20); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-1900, 300, 1300, 22);
    ctx.beginPath(); ctx.ellipse(-1100, 300, 230, 70, 0, Math.PI, 0); ctx.fillStyle = '#c49a6c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    [['#e63946', -1230, 250], ['#f4a261', -1120, 230], ['#9b2226', -1010, 255], ['#2d6a4f', -1150, 265]].forEach(([c, x, y]) => { ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); });
    if (!o.fgClear) { box(ctx, 1250, -700, 160, 420, '#ffd23f', 6, 14); ctx.fillStyle = '#e63946'; for (let i = 0; i < 4; i++) ctx.fillRect(1250, -650 + i * 90, 160, 26); } // hanging towel
  }
}
const clampK = (v) => Math.max(0, Math.min(1, v));

// ================= Gyan #4 set: a dark flat at night with a gas leak =================
// o.gas 0-1 (fumes), o.doorOpen (seconds since the front door opens, or true), o.dark 0-1, o.leak (cylinder hissing)
function gasCloud(ctx, t, k, x0, x1, y0, y1, n = 22) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const px = x0 + ((hash(i) * (x1 - x0) + t * (18 + hash(i + 1) * 30) * (i % 2 ? 1 : -1)) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    const py = y1 - hash(i + 4) * (y1 - y0) * (0.35 + 0.65 * k) + noise1(t * 0.4 + i, i) * 60;
    const r = 180 + hash(i + 9) * 220;
    const g = ctx.createRadialGradient(px, py, 10, px, py, r);
    g.addColorStop(0, `rgba(140,220,120,${0.32 * k})`); g.addColorStop(1, 'rgba(140,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
  }
}

function flat(ctx, layer, t, o) {
  const gas = clampK(o.gas || 0);
  const open = o.doorOpen === true ? 1 : o.doorOpen === null || o.doorOpen === undefined ? 1 : clampK(o.doorOpen / 1.1);
  if (layer === 'far') {
    // back wall: deep blue night, wallpaper stripes, window with the moon, framed photos, clock
    const wg = ctx.createLinearGradient(0, -3000, 0, 0); wg.addColorStop(0, '#1d2340'); wg.addColorStop(1, '#2e3760');
    ctx.fillStyle = wg; ctx.fillRect(-2600, -3000, 5200, 3000);
    ctx.fillStyle = 'rgba(255,255,255,0.035)'; for (let x = -2600; x < 2600; x += 90) ctx.fillRect(x, -3000, 40, 3000);
    box(ctx, -300, -1900, 620, 640, '#11152b', 10, 10);
    nightSky(ctx, -290, -1890, 600, 620, t);
    ctx.beginPath(); ctx.arc(160, -1700, 60, 0, 7); ctx.fillStyle = '#fff6c9'; ctx.fill();
    ctx.fillStyle = '#3a4270'; ctx.fillRect(4, -1890, 12, 620); ctx.fillRect(-290, -1590, 600, 12);
    const ow = o.windowsOpen ? 1 : 0; // curtains: drawn closed, pulled open when the windows are opened
    for (const sd of [-1, 1]) { const cx = 10 + sd * (330 - 140 * (1 - ow)); ctx.fillStyle = '#7b2d42'; ctx.beginPath(); ctx.moveTo(cx - 120, -1960); ctx.lineTo(cx + 120, -1960); ctx.quadraticCurveTo(cx + 100 + Math.sin(t + sd) * 10, -1500, cx + 130, -1180); ctx.lineTo(cx - 130, -1180); ctx.quadraticCurveTo(cx - 100, -1500, cx - 120, -1960); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    box(ctx, -360, -1985, 740, 26, '#4a3b30', 4, 8);
    for (const [x, y, w, h, c] of [[-1250, -1800, 220, 170, '#e9c46a'], [-980, -1700, 160, 200, '#e76f51'], [700, -1820, 260, 190, '#8ecae6']]) { box(ctx, x, y, w, h, '#5c4033', 5, 6); ctx.fillStyle = c; ctx.globalAlpha = 0.55; ctx.fillRect(x + 18, y + 18, w - 36, h - 36); ctx.globalAlpha = 1; }
    clock(ctx, 1250, -1850, 85, 11, 40);
    // the kitchen doorway on the right, cylinder inside, exhaust fan on its wall
    box(ctx, 1450, -1700, 900, 1700, '#141a2e', 8, 4);
    ctx.fillStyle = '#20284a'; ctx.fillRect(1470, -1680, 860, 1680);
    box(ctx, 1500, -420, 820, 60, '#4a4e69', 5, 4); box(ctx, 1500, -360, 820, 360, '#3a3f5c', 5, 4);
    ctx.beginPath(); ctx.arc(2100, -1300, 140, 0, 7); ctx.fillStyle = '#9aa5b1'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.translate(2100, -1300); ctx.rotate(o.fanOn ? t * 12 : 0.3); ctx.fillStyle = '#5c677d'; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -60, 30, 60, 0, 0, 7); ctx.fill(); } ctx.restore();
    box(ctx, 1640, -700, 200, 300, '#c1121f', 6, 50); box(ctx, 1695, -735, 90, 40, '#adb5bd', 5, 10); // cylinder
    if (o.leak) for (let i = 0; i < 8; i++) { const ph = (t * 1.8 + i / 8) % 1; ctx.globalAlpha = (1 - ph) * 0.7; ctx.fillStyle = '#9be38a'; ctx.beginPath(); ctx.arc(1740 + Math.sin(i * 2 + t * 3) * 40 * ph, -740 - ph * 260, 14 + ph * 50, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    gasCloud(ctx, t, gas, 1470, 2330, -1650, -300, 10);
  } else if (layer === 'bg') {
    // floor: dark wooden boards
    ctx.fillStyle = '#3b2f2a'; ctx.fillRect(-2600, -40, 5200, 1800);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; for (let y = 20, r = 0; y < 1700; y += 70 + r * 6, r++) { ctx.beginPath(); ctx.moveTo(-2600, y); ctx.lineTo(2600, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-2600, -60, 5200, 40); // skirting
    // sofa, side table with a lamp (off), TV unit
    box(ctx, -650, -620, 900, 260, '#5e548e', 7, 30); box(ctx, -700, -420, 1000, 330, '#6d62a3', 7, 30);
    box(ctx, -720, -560, 120, 470, '#5e548e', 6, 30); box(ctx, 200, -560, 120, 470, '#5e548e', 6, 30);
    box(ctx, -400, -520, 200, 150, '#f4a261', 5, 20); box(ctx, -120, -520, 200, 150, '#2a9d8f', 5, 20); // cushions
    box(ctx, 450, -420, 260, 380, '#6b4f3a', 6, 8); ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.moveTo(500, -640); ctx.lineTo(660, -640); ctx.lineTo(620, -520); ctx.lineTo(540, -520); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#495057'; ctx.fillRect(575, -520, 10, 100);
    box(ctx, 800, -380, 560, 340, '#4a3b30', 6, 8); box(ctx, 850, -900, 460, 300, '#111', 8, 10);
    ctx.fillStyle = '#2b2d42'; ctx.fillRect(1060, -600, 40, 220);
  } else if (layer === 'mid') {
    // front door on the left: corridor light pours in as it swings open
    const dx = -1500, dw = 520, dy = -1500;
    ctx.fillStyle = '#ffdc8a'; ctx.fillRect(dx, dy, dw, 1500); // lit corridor behind
    ctx.fillStyle = 'rgba(160,110,40,0.35)'; ctx.fillRect(dx, dy + 1100, dw, 400);
    box(ctx, dx - 40, dy - 40, dw + 80, 1540, 'rgba(0,0,0,0)', 10, 2);
    ctx.save(); ctx.translate(dx + dw, dy); ctx.scale(Math.max(0.08, 1 - open * 0.92), 1);
    box(ctx, -dw, 0, dw, 1500, '#7f4f24', 8, 4); box(ctx, -dw + 60, 80, dw - 120, 560, '#6f4518', 5, 4); box(ctx, -dw + 60, 760, dw - 120, 620, '#6f4518', 5, 4);
    ctx.beginPath(); ctx.arc(-dw + 70, 760, 22, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.stroke();
    ctx.restore();
    // switchboard by the door
    const sbY = -700; // switchboard at hand height, so a hand can hover over it
    box(ctx, -800, sbY, 150, 190, '#e9ecef', 5, 10);
    for (let i = 0; i < 4; i++) { box(ctx, -788 + (i % 2) * 66, sbY + 14 + Math.floor(i / 2) * 82, 56, 72, '#f8f9fa', 3, 8); ctx.fillStyle = '#adb5bd'; ctx.fillRect(-774 + (i % 2) * 66, sbY + 28 + Math.floor(i / 2) * 82, 28, 26); }
    ctx.beginPath(); ctx.arc(-725, sbY + 176, 7, 0, 7); ctx.fillStyle = '#e63946'; ctx.fill();
    dust(ctx, t, -1500, -900, -1400, -100, 10, 'rgba(255,230,160,0.6)');
  } else if (layer === 'over') {
    // darkness with the corridor beam, then the gas haze on top
    const dark = o.dark ?? 0.45;
    ctx.fillStyle = `rgba(8,10,30,${dark})`; // everything dark except the lit corridor (a hole in the darkness)
    ctx.beginPath(); ctx.rect(-2600, -3000, 5200, 4600); if (open > 0) ctx.rect(-1500, -1500, 520 * Math.min(1, open * 1.2), 1500); ctx.fill('evenodd');
    if (open > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const bg2 = ctx.createLinearGradient(-1500, 0, 600, 0); bg2.addColorStop(0, `rgba(255,210,130,${0.35 * open})`); bg2.addColorStop(1, 'rgba(255,210,130,0)');
      ctx.fillStyle = bg2; ctx.beginPath(); ctx.moveTo(-980, -1500); ctx.lineTo(-980, 0); ctx.lineTo(900 * open, 500); ctx.lineTo(-200, -1500); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (o.torch) { // phone torch? (unused)
    }
    gasCloud(ctx, t, gas, -2400, 2400, -2200, 200, 26);
    if (o.blast !== null && o.blast !== undefined && o.blast >= 0 && o.blast < 2.2) { // the gas ignites: a cartoon blast
      const b = o.blast, k = clampK(b / 0.35), f = 1 - clampK((b - 0.6) / 1.4), R = 300 + 2600 * (1 - Math.pow(1 - k, 3));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(-700, -800, 30, -700, -800, R);
      g.addColorStop(0, `rgba(255,255,230,${f})`); g.addColorStop(0.3, `rgba(255,200,80,${0.9 * f})`); g.addColorStop(0.65, `rgba(240,90,30,${0.7 * f})`); g.addColorStop(1, 'rgba(200,40,20,0)');
      ctx.fillStyle = g; ctx.fillRect(-2600, -3000, 5200, 4600); ctx.restore();
      ctx.strokeStyle = `rgba(255,240,180,${0.8 * f})`; ctx.lineWidth = 14; ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) { const a = i * 0.39, r0 = R * 0.35, r1 = R * 0.55; ctx.beginPath(); ctx.moveTo(-700 + Math.cos(a) * r0, -800 + Math.sin(a) * r0); ctx.lineTo(-700 + Math.cos(a) * r1, -800 + Math.sin(a) * r1); ctx.stroke(); }
      for (let i = 0; i < 24; i++) { const a = hash(i) * 6.28, d = (200 + hash(i + 5) * 1400) * k; ctx.globalAlpha = f; ctx.fillStyle = i % 2 ? '#5c4033' : '#adb5bd';
        ctx.fillRect(-700 + Math.cos(a) * d, -800 + Math.sin(a) * d + b * b * 400, 26, 18); }
      ctx.globalAlpha = 1;
      if (b > 0.9) { ctx.fillStyle = `rgba(60,55,55,${0.45 * clampK((b - 0.9) / 0.6)})`; ctx.fillRect(-2600, -3000, 5200, 4600); } // smoke after
    }
  } else if (layer === 'fg') {
    box(ctx, -1900, 260, 520, 420, '#5c4033', 8, 10); // shoe rack
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#e63946', '#f8f9fa', '#457b9d', '#ffd23f'][i]; ctx.beginPath(); ctx.ellipse(-1800 + i * 110, 250, 45, 22, 0, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    box(ctx, 1500, 120, 200, 260, '#b5651d', 7, 20); // plant pot
    ctx.fillStyle = '#2d6a4f'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(1600 + Math.cos(k) * 120, -40 + Math.sin(k * 1.7) * 90 + Math.sin(t + k) * 6, 70, 150, k * 0.5, 0, 7); ctx.fill(); }
    if (gas > 0) { ctx.fillStyle = `rgba(140,220,120,${0.12 * gas})`; ctx.fillRect(-2600, -400, 5200, 1400); }
  }
}



// ================= Gyan #5 set: inside a stuck lift, and the shaft seen from the side =================
// lift: o.floorText (display), o.lightOff (dim red emergency light), o.flicker (seconds since the lights start dying),
//       o.fanOff, o.heat 0-1 (haze + sweat light), o.doorGap 0-1 (doors forced apart)
function liftLight(o) {
  if (o.flicker === null || o.flicker === undefined) return o.lightOff ? 0 : 1;
  const f = o.flicker; if (f < 0) return 1; if (f > 1.2) return 0;
  return Math.sin(f * 47) > 0.1 ? 1 - f / 1.4 : 0.15;
}
function lift(ctx, layer, t, o) {
  const L = liftLight(o);
  const heat = clampK(o.heat || 0);
  if (layer === 'far') {
    // back wall: brushed steel panels with a mirror and a handrail
    const g = ctx.createLinearGradient(-1300, 0, 1300, 0); g.addColorStop(0, '#9aa3ad'); g.addColorStop(0.5, '#c9d1d9'); g.addColorStop(1, '#8b939c');
    ctx.fillStyle = g; ctx.fillRect(-2600, -3000, 5200, 3000);
    for (let x = -1300; x < 1300; x += 433) { ctx.strokeStyle = 'rgba(40,45,55,0.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, -2300); ctx.lineTo(x, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let k = 0; k < 30; k++) ctx.fillRect(x + 20 + hash(k + x) * 380, -2300 + hash(k * 3 + x) * 2200, 3, 120); }
    box(ctx, -520, -1900, 1040, 1150, '#dde8f0', 8, 10); // mirror
    const mg = ctx.createLinearGradient(-520, -1900, 520, -750); mg.addColorStop(0, 'rgba(255,255,255,0.5)'); mg.addColorStop(0.5, 'rgba(255,255,255,0)'); mg.addColorStop(1, 'rgba(255,255,255,0.25)');
    ctx.fillStyle = mg; ctx.fillRect(-512, -1892, 1024, 1134);
    box(ctx, -1250, -760, 2500, 34, '#e9ecef', 5, 16); for (const x of [-1100, 0, 1100]) box(ctx, x - 12, -730, 24, 60, '#adb5bd', 4, 6); // handrail
    // ceiling with the light panel, fan grille and the escape hatch
    ctx.fillStyle = '#6c757d'; ctx.fillRect(-2600, -3000, 5200, 700);
  } else if (layer === 'bg') {
    // floor: dark rubber tiles; side walls in perspective
    ctx.fillStyle = '#3d4148'; ctx.fillRect(-2600, -40, 5200, 1800);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 4; for (let x = -2600; x < 2600; x += 120) { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x * 1.4, 1700); ctx.stroke(); }
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sd * 1300, -2300); ctx.lineTo(sd * 2600, -3000); ctx.lineTo(sd * 2600, 1500); ctx.lineTo(sd * 1300, -40); ctx.closePath();
      ctx.fillStyle = sd < 0 ? '#7d858f' : '#868e98'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    }
  } else if (layer === 'mid') {
    // ceiling: light panel (dies with the lights), fan (stops), the escape hatch; same depth as the people so the
    // camera can tilt up to them exactly
    ctx.fillStyle = '#5a6168'; ctx.fillRect(-1300, -2600, 2600, 260);
    box(ctx, -700, -2420, 600, 90, L > 0.5 ? '#fffbe6' : '#55524a', 6, 10);
    if (L > 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createLinearGradient(0, -2330, 0, -1700); lg.addColorStop(0, `rgba(255,250,220,${0.35 * L})`); lg.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-700, -2330); ctx.lineTo(-100, -2330); ctx.lineTo(150, -1700); ctx.lineTo(-950, -1700); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(500, -2380); box(ctx, -130, -60, 260, 120, '#495057', 5, 10);
    const fanStop = o.fanOff || (o.flicker !== null && o.flicker !== undefined && o.flicker > 0.8); // the fan dies with the lights
    ctx.rotate(fanStop ? 0.4 : t * 14); ctx.fillStyle = '#adb5bd'; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.ellipse(0, -32, 16, 32, 0, 0, 7); ctx.fill(); } ctx.restore();
    box(ctx, -1250, -2520, 360, 180, '#495057', 6, 6); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 5; ctx.strokeRect(-1232, -2502, 324, 144);
    ctx.fillStyle = '#ffd23f'; ctx.font = `900 34px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HATCH', -1070, -2430);
    // button panel + floor display, at the same depth as the people (Tum stands by it)
    box(ctx, 900, -950, 230, 620, '#ced4da', 6, 10);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(965 + k * 100, -880 + r * 70, 24, 0, 7); ctx.fillStyle = '#f8f9fa'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#495057'; ctx.font = `900 22px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(13 - r * 2 - k), 965 + k * 100, -879 + r * 70); }
    ctx.beginPath(); ctx.arc(965, -430, 32, 0, 7); ctx.fillStyle = o.alarmOn && Math.sin(t * 10) > 0 ? '#ffd23f' : '#f4a261'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(1065, -430, 32, 0, 7); ctx.fillStyle = '#2a9d8f'; ctx.fill(); ctx.stroke();
    // floor display above the doors (on the back wall here, in view)
    box(ctx, 870, -1180, 290, 170, '#111', 6, 12);
    if (o.floorText) { ctx.fillStyle = '#ff4d2e'; ctx.font = `900 120px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.floorText, 1015, -1095); }
    // the doors at the front-left edge (seen as the cabin's open side) stay closed: a steel seam on the left wall
    if (o.doorGap > 0 && o.doorsLevel) { // rescued: the doors open wide, level with a lit landing on floor 12
      const w = 900 * clampK(o.doorGap / 0.6);
      ctx.fillStyle = '#f1e3c6'; ctx.fillRect(-1300 - w / 2, -2000, w, 1960);
      ctx.fillStyle = '#c9b38f'; ctx.fillRect(-1300 - w / 2, -300, w, 260);
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 90px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (w > 300) ctx.fillText('12', -1300, -1500);
    } else if (o.doorGap > 0) { // doors forced apart: a dark slit with the floor's concrete edge across it
      const w = 40 + 300 * clampK(o.doorGap);
      ctx.fillStyle = '#0b0b10'; ctx.fillRect(-1300 - w / 2, -2000, w, 1960);
      ctx.fillStyle = '#9c9c9c'; ctx.fillRect(-1300 - w / 2, -900, w, 120);
    }
    dust(ctx, t, -1200, 1200, -2200, -200, 10, 'rgba(255,240,200,0.35)');
  } else if (layer === 'over') {
    // lights dying: dim + red emergency light, then heat haze
    const dim = 0.62 * (1 - L);
    if (dim > 0) { ctx.fillStyle = `rgba(30,5,10,${dim})`; ctx.fillRect(-2600, -3000, 5200, 4600);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(-1100, -2400, 20, -1100, -2400, 1800);
      rg.addColorStop(0, `rgba(255,60,40,${0.35 * (1 - L) * (0.85 + 0.15 * Math.sin(t * 3))})`); rg.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = rg; ctx.fillRect(-2600, -3000, 5200, 4600); ctx.restore(); }
    if (o.airflow) { // air keeps coming in: little arrows through the door seam and the fan grille
      ctx.save(); ctx.strokeStyle = 'rgba(160,225,255,0.9)'; ctx.fillStyle = 'rgba(160,225,255,0.9)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      const arrow = (x0, y0, dx, dy, ph) => { const k = (t * 0.8 + ph) % 1, x = x0 + dx * k, y = y0 + dy * k; ctx.globalAlpha = Math.sin(k * Math.PI);
        ctx.beginPath(); ctx.moveTo(x - dx * 0.25, y - dy * 0.25); ctx.lineTo(x, y); ctx.stroke(); const a = Math.atan2(dy, dx);
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); ctx.lineTo(x + Math.cos(a + 2.4) * 26, y + Math.sin(a + 2.4) * 26); ctx.lineTo(x + Math.cos(a - 2.4) * 26, y + Math.sin(a - 2.4) * 26); ctx.fill(); };
      for (let i = 0; i < 5; i++) arrow(-1300, -1800 + i * 340, 520, 0, i * 0.2);
      for (let i = 0; i < 4; i++) arrow(380 + i * 70, -2300, 0, 520, i * 0.25 + 0.1);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (heat > 0) { ctx.fillStyle = `rgba(255,140,60,${0.1 * heat})`; ctx.fillRect(-2600, -3000, 5200, 4600);
      ctx.strokeStyle = `rgba(255,220,180,${0.12 * heat})`; ctx.lineWidth = 6; for (let i = 0; i < 10; i++) { const x = -1800 + i * 380; ctx.beginPath(); for (let y = -2400; y < 0; y += 60) ctx.lineTo(x + Math.sin(y / 120 + t * 4 + i) * 18, y); ctx.stroke(); } }
  } else if (layer === 'fg') {
    // door frame edge on the left + a bag on the floor
    if (!o.fgClear) { box(ctx, -2400, -3000, 500, 4600, '#6c757d', 8, 0); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-1950, -3000, 30, 4600); }
    box(ctx, 1500, 160, 380, 260, '#9d4edd', 7, 30); box(ctx, 1600, 100, 180, 80, 'rgba(0,0,0,0)', 7, 30);
  }
}

// the shaft from outside: floor slabs 11-14 with their numbers, the cabin stuck between 12 and 13, cables (o.dark)
function shaft(ctx, layer, t, o) {
  if (layer === 'bg') {
    ctx.fillStyle = '#23262d'; ctx.fillRect(-2600, -4000, 5200, 5600);
    for (let i = 0; i < 4; i++) { const y = 400 - i * 1000, n = 11 + i;
      box(ctx, -2600, y - 120, 5200, 120, '#6c757d', 6, 0);
      ctx.fillStyle = '#ffd23f'; ctx.font = `900 170px ${'Arial Black'}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), -600, y - 330);
      box(ctx, 700, y - 900, 420, 780, '#3a3f47', 6, 4); // landing door
    }
    ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = 10; for (const x of [-120, 0, 120]) { ctx.beginPath(); ctx.moveTo(x, -4000); ctx.lineTo(x, -1350 + Math.sin(t * 2) * 4); ctx.stroke(); }
  } else if (layer === 'mid') {
    const sway = Math.sin(t * 1.7) * 6;
    ctx.save(); ctx.translate(0, sway);
    box(ctx, -520, -1350, 1040, 1100, '#adb5bd', 8, 10); // the cabin, between the 12 (y=-600) and 13 (y=-1600) slabs
    box(ctx, -440, -1270, 880, 940, '#1a1c22', 6, 6);
    ctx.fillStyle = 'rgba(255,60,40,0.35)'; ctx.fillRect(-440, -1270, 880, 940);
    for (const [x, h] of [[-300, 340], [-110, 300], [90, 330], [270, 360]]) { ctx.beginPath(); ctx.arc(x, -330 - h - 40, 55, 0, 7); ctx.fillStyle = '#0d0e12'; ctx.fill(); ctx.fillRect(x - 60, -330 - h + 20, 120, h); }
    ctx.restore();
    ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 8; ctx.setLineDash([30, 20]);
    for (const y of [-600, -1600]) { ctx.beginPath(); ctx.moveTo(-1900, y - 120); ctx.lineTo(1900, y - 120); ctx.stroke(); }
    ctx.setLineDash([]);
  }
}

// ================= Gyan #6 set: a hot summer room, a metal cooler, a wet floor =================
// o.shock 0-1 (cooler live: blue sparks at its left edge + room flicker), o.mcbOff (seconds since the MCB goes down),
// o.wet 0-1 (puddles), o.waterSpread (seconds since water is thrown toward the plug)
function bolt(ctx, x0, y0, x1, y1, t, seed, w = 6, col = '#9be7ff') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.shadowColor = '#7ad7ff'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  const n = 7; for (let i = 1; i < n; i++) { const u = i / n; ctx.lineTo(x0 + (x1 - x0) * u + (hash(seed + i + Math.floor(t * 20)) - 0.5) * 70, y0 + (y1 - y0) * u + (hash(seed * 3 + i + Math.floor(t * 20)) - 0.5) * 70); }
  ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w * 0.35; ctx.stroke(); ctx.restore();
}
function coolerroom(ctx, layer, t, o) {
  const shock = clampK(o.shock || 0);
  const mcbDown = o.mcbOff !== null && o.mcbOff !== undefined && o.mcbOff > 0.25;
  const live = shock > 0 && !mcbDown;
  if (layer === 'far') {
    const wg = ctx.createLinearGradient(0, -3000, 0, 0); wg.addColorStop(0, '#f3d9a4'); wg.addColorStop(1, '#f7e7c4');
    ctx.fillStyle = wg; ctx.fillRect(-2600, -3000, 5200, 3000);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = -2600; x < 2600; x += 140) ctx.fillRect(x, -3000, 60, 3000);
    if (SOFT) { // striped wallpaper with a small motif, a shelf and family pictures: no empty wall behind the cast
      const w2 = ctx.createLinearGradient(0, -2600, 0, 0); w2.addColorStop(0, 'rgba(196,120,66,0.42)'); w2.addColorStop(1, 'rgba(214,150,92,0.20)'); ctx.fillStyle = w2; ctx.fillRect(-2600, -3000, 5200, 3000);
      ctx.fillStyle = 'rgba(150,84,44,0.13)'; for (let x = -2600; x < 2600; x += 120) ctx.fillRect(x, -3000, 56, 3000);
      ctx.fillStyle = 'rgba(255,236,196,0.32)'; for (let x = -2572; x < 2600; x += 120) for (let y = -2900; y < 0; y += 130) { ctx.beginPath(); ctx.ellipse(x + 60, y + ((x / 120) & 1) * 65, 5, 10, 0, 0, 7); ctx.fill(); }
      for (const [px, py, pw, ph, col] of [[-330, -1190, 150, 190, '#c98f5a'], [-130, -1150, 200, 150, '#8fb3a0'], [130, -1200, 150, 200, '#b9785c'], [560, -1330, 190, 240, '#c9a35a'], [-820, -1300, 180, 230, '#8d9db8']]) {
        ctx.fillStyle = 'rgba(60,25,20,0.20)'; ctx.fillRect(px + 12, py + 16, pw, ph); box(ctx, px, py, pw, ph, '#6e4630', 6, 5); ctx.fillStyle = '#f5ead2'; ctx.fillRect(px + 14, py + 14, pw - 28, ph - 28); ctx.fillStyle = col; ctx.fillRect(px + 26, py + 26, pw - 52, ph - 52);
        ctx.fillStyle = 'rgba(70,40,34,0.55)'; for (const q of [0.38, 0.62]) { ctx.beginPath(); ctx.arc(px + pw * q, py + ph * 0.48, ph * 0.09, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(px + pw * q, py + ph * 0.76, ph * 0.14, ph * 0.16, 0, Math.PI, 0); ctx.fill(); } }
      ctx.fillStyle = 'rgba(60,25,20,0.22)'; ctx.fillRect(-330, -760, 690, 26); box(ctx, -350, -790, 700, 28, '#8a5a36', 5, 4);
      box(ctx, -300, -900, 170, 108, '#a9452f', 5, 12); ctx.fillStyle = '#e8c48a'; ctx.beginPath(); ctx.arc(-250, -846, 32, 0, 7); ctx.fill(); // radio
      for (let i = 0; i < 6; i++) box(ctx, -70 + i * 27, -920 + (i % 3) * 14, 25, 128 - (i % 3) * 14, ['#3f7f78', '#d08a3c', '#7a4a6a', '#c65f45', '#4f6d9a', '#d9b45a'][i], 4, 3); // books
      box(ctx, 190, -850, 84, 58, '#c0683e', 5, 8); ctx.fillStyle = '#4f8a4c'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(232 + (i - 3) * 17, -892 - (3 - Math.abs(i - 3)) * 13, 12, 42, (i - 3) * 0.32 + Math.sin(t + i) * 0.03, 0, 7); ctx.fill(); }
    }
    // window with a white-hot sky and a curtain, the sun pouring in
    box(ctx, -400, -2100, 760, 820, '#ffffff', 10, 10);
    const sg = ctx.createLinearGradient(0, -2090, 0, -1290); sg.addColorStop(0, '#fff6d6'); sg.addColorStop(1, '#ffe08a');
    ctx.fillStyle = sg; ctx.fillRect(-390, -2090, 740, 800);
    ctx.beginPath(); ctx.arc(150, -1900, 90, 0, 7); ctx.fillStyle = '#fffbe8'; ctx.fill();
    ctx.fillStyle = '#e9c46a'; ctx.fillRect(-20, -2090, 12, 800); ctx.fillRect(-390, -1700, 740, 12);
    ctx.fillStyle = '#e76f51'; ctx.beginPath(); ctx.moveTo(-470, -2160); ctx.lineTo(-300, -2160); ctx.quadraticCurveTo(-330 + Math.sin(t) * 10, -1700, -260, -1250); ctx.lineTo(-480, -1250); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sb = ctx.createLinearGradient(-300, -1300, 300, 0); sb.addColorStop(0, 'rgba(255,230,150,0.3)'); sb.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = sb; ctx.beginPath(); ctx.moveTo(-390, -1290); ctx.lineTo(350, -1290); ctx.lineTo(900, 0); ctx.lineTo(-200, 0); ctx.fill(); ctx.restore();
    // calendar + clock, the doorway on the left (cool dark hallway)
    box(ctx, 1500, -1900, 220, 260, '#fff', 5, 6); box(ctx, 1500, -1900, 220, 60, '#2a9d8f', 5, 6);
    clock(ctx, 950, -2000, 80, 2, 15);
    box(ctx, -2100, -1800, 640, 1800, '#5b4636', 8, 4); ctx.fillStyle = '#2e2620'; ctx.fillRect(-2060, -1760, 560, 1760);
    // ceiling fan, off (it is hot and still)
    ctx.fillStyle = '#e8d3a6'; ctx.fillRect(-2600, -3000, 5200, 520);
    box(ctx, -20, -2480, 40, 140, '#7d7d7d', 4, 4); ctx.save(); ctx.translate(0, -2340); ctx.rotate(0.35 + Math.sin(t * 0.3) * 0.02);
    for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); box(ctx, -30, -10, 60, 360, '#8d6e63', 4, 20); } ctx.restore();
  } else if (layer === 'bg') {
    ctx.fillStyle = '#d9c6a3'; ctx.fillRect(-2600, -40, 5200, 1800);
    for (let r = 0; r < 9; r++) for (let c2 = -14; c2 < 14; c2++) { if ((r + c2) % 2) continue; const y0 = -40 + r * r * 22 + r * 40, y1 = -40 + (r + 1) * (r + 1) * 22 + (r + 1) * 40;
      ctx.fillStyle = 'rgba(120,90,60,0.12)'; ctx.beginPath(); ctx.moveTo(c2 * 180 * (1 + r * 0.12), y0); ctx.lineTo((c2 + 1) * 180 * (1 + r * 0.12), y0); ctx.lineTo((c2 + 1) * 180 * (1 + (r + 1) * 0.12), y1); ctx.lineTo(c2 * 180 * (1 + (r + 1) * 0.12), y1); ctx.fill(); }
    if (SOFT) { const fg = ctx.createLinearGradient(0, -40, 0, 700); fg.addColorStop(0, 'rgba(90,40,30,0.30)'); fg.addColorStop(0.2, 'rgba(150,84,44,0.14)'); fg.addColorStop(1, 'rgba(80,34,50,0.34)'); ctx.fillStyle = fg; ctx.fillRect(-2600, -40, 5200, 1800); box(ctx, -2600, -130, 5200, 92, '#9a6238', 6, 2); }
    // wet floor: puddles with reflections around the cooler
    const wet = o.wet ?? 1;
    for (const [px, py, rw, rh] of [[350, 60, 520, 70], [-150, 160, 320, 50], [820, 200, 380, 60], [200, 330, 260, 40]]) {
      ctx.globalAlpha = 0.55 * wet; ctx.fillStyle = '#9fd3e6'; ctx.beginPath(); ctx.ellipse(px, py, rw, rh, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.5 * wet; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(px - rw * 0.3, py - rh * 0.3, rw * 0.3, rh * 0.25, 0, Math.PI, Math.PI * 1.7); ctx.stroke();
      if (live) { ctx.globalAlpha = 0.35 * shock * (0.5 + 0.5 * Math.sin(t * 40)); ctx.fillStyle = '#7ad7ff'; ctx.beginPath(); ctx.ellipse(px, py, rw, rh, 0, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // a dry wooden broom leaning on the wall (the danda for Part 2)
    ctx.save(); ctx.translate(-800, 0); ctx.rotate(-0.12); box(ctx, -14, -1500, 28, 1500, '#a0703c', 5, 10);
    ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(60, -20); ctx.lineTo(90, 60); ctx.lineTo(-90, 60); ctx.closePath(); ctx.fillStyle = '#d4a373'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  } else if (layer === 'mid') {
    // MCB / main switch board by the doorway (lever goes DOWN on o.mcbOff)
    box(ctx, -1330, -1150, 260, 330, '#e9ecef', 6, 12);
    ctx.fillStyle = '#495057'; ctx.font = `900 30px ${'Arial Black'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MCB', -1200, -1110);
    for (let i = 0; i < 3; i++) { box(ctx, -1300 + i * 70, -1070, 60, 200, '#343a40', 4, 6);
      const dn = i === 0 && o.mcbOff !== null && o.mcbOff !== undefined ? clampK(o.mcbOff / 0.25) : 0;
      box(ctx, -1290 + i * 70, -1050 + dn * 100, 40, 80, i === 0 ? '#e63946' : '#adb5bd', 4, 6); }
    ctx.fillStyle = mcbDown ? '#2bb673' : '#e63946'; ctx.beginPath(); ctx.arc(-1200, -850, 12, 0, 7); ctx.fill();
    // wall socket + cord to the cooler, frayed near the cooler
    box(ctx, 1250, -620, 120, 140, '#f8f9fa', 5, 10); ctx.strokeStyle = '#2b2d42'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(1310, -520); ctx.quadraticCurveTo(1250, -60, 1000, -60); ctx.lineTo(900, -60); ctx.stroke();
    ctx.strokeStyle = '#d4a373'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(930, -60); ctx.lineTo(905, -78); ctx.moveTo(930, -60); ctx.lineTo(908, -42); ctx.stroke(); // bare copper
    // the metal air cooler
    const cx = 430;
    box(ctx, cx, -1250, 520, 1180, '#b8c4cc', 8, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(cx + 20, -1230, 40, 1140);
    box(ctx, cx + 60, -1150, 400, 520, '#8d99a6', 6, 10); ctx.strokeStyle = '#5c6670'; ctx.lineWidth = 6; for (let y = -1120; y < -650; y += 36) { ctx.beginPath(); ctx.moveTo(cx + 80, y); ctx.lineTo(cx + 440, y); ctx.stroke(); }
    box(ctx, cx + 90, -560, 340, 200, '#9aa5b1', 6, 10); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx + 160 + i * 100, -460, 26, 0, 7); ctx.fillStyle = i === 0 ? '#2b2d42' : '#495057'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    for (const wx of [cx + 60, cx + 460]) { ctx.beginPath(); ctx.arc(wx, -50, 40, 0, 7); ctx.fillStyle = '#2b2d42'; ctx.fill(); }
    if (live) { // current in the body: sparks along the left edge and the copper, the body glows faintly
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 * shock * (0.6 + 0.4 * Math.sin(t * 30)); ctx.fillStyle = '#7ad7ff'; ctx.fillRect(cx, -1250, 520, 1180); ctx.restore();
      for (let i = 0; i < 3; i++) bolt(ctx, cx + 10, -900 + i * 220, cx - 70 - hash(i + Math.floor(t * 12)) * 90, -840 + i * 220 + (hash(i * 5 + Math.floor(t * 12)) - 0.5) * 120, t, i * 11, 5 + 3 * shock);
      bolt(ctx, 930, -60, 860, -130, t, 77, 4);
    }
    dust(ctx, t, -900, 1200, -2000, -300, 10, 'rgba(255,240,200,0.5)');
  } else if (layer === 'over') {
    // heat: warm wash + shimmer lines; a live cooler makes the whole room flicker blue
    ctx.fillStyle = 'rgba(255,170,60,0.08)'; ctx.fillRect(-2600, -3000, 5200, 4600);
    ctx.strokeStyle = 'rgba(255,240,210,0.12)'; ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { const x = -1800 + i * 420; ctx.beginPath(); for (let y = -2400; y < 0; y += 60) ctx.lineTo(x + Math.sin(y / 130 + t * 3 + i) * 16, y); ctx.stroke(); }
    if (live && Math.sin(t * 23) > 0.6) { ctx.fillStyle = `rgba(122,215,255,${0.12 * shock})`; ctx.fillRect(-2600, -3000, 5200, 4600); }
  } else if (layer === 'fg') {
    box(ctx, -2000, 200, 560, 520, '#8d6e63', 8, 16); // chair seat edge
    box(ctx, 1500, 130, 220, 260, '#e76f51', 7, 24); ctx.fillStyle = '#2d6a4f'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(1610 + Math.cos(k) * 110, -40 + Math.sin(k * 1.7) * 80, 60, 140, k * 0.5, 0, 7); ctx.fill(); }
  }
}


// ================= Gyan ChorDas: dinner table (choking) =================
function dining(ctx, layer, t, o) {
  const low = o.o2 === undefined || o.o2 === null ? 0 : clampK(1 - o.o2);      // 0 fine … 1 no air: the room closes in, red
  if (layer === 'far') {
    const wg = ctx.createLinearGradient(0, -3000, 0, 0); wg.addColorStop(0, '#f4d9a8'); wg.addColorStop(1, '#fbe9c6');
    ctx.fillStyle = wg; ctx.fillRect(-2600, -3000, 5200, 3000);
    ctx.fillStyle = 'rgba(190,120,60,0.10)'; for (let x = -2600; x < 2600; x += 180) ctx.fillRect(x, -3000, 70, 3000);   // wallpaper stripes
    ctx.fillStyle = '#e7c98f'; ctx.fillRect(-2600, -3000, 5200, 430);                                                   // ceiling band
    ctx.fillStyle = '#c9a56a'; ctx.fillRect(-2600, -1000, 5200, 24);                                                    // dado rail
    if (SOFT) { // furnished: papered wall, wainscot, pictures, a glass cabinet with steel and crockery, a shelf with plants
      const w2 = ctx.createLinearGradient(0, -2600, 0, 0); w2.addColorStop(0, 'rgba(120,150,120,0.55)'); w2.addColorStop(1, 'rgba(160,180,140,0.38)'); ctx.fillStyle = w2; ctx.fillRect(-2600, -2570, 5200, 2570);
      ctx.fillStyle = 'rgba(255,246,214,0.30)'; for (let x = -2572; x < 2600; x += 120) for (let y = -2500; y < -620; y += 130) { ctx.beginPath(); ctx.ellipse(x + 60, y + ((x / 120) & 1) * 65, 6, 13, 0.5, 0, 7); ctx.ellipse(x + 74, y + 8 + ((x / 120) & 1) * 65, 5, 10, -0.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#b98a5c'; ctx.fillRect(-2600, -600, 5200, 600); for (let x = -2600; x < 2600; x += 200) box(ctx, x + 18, -540, 164, 440, '#c59867', 5, 6); box(ctx, -2600, -626, 5200, 34, '#8a5a36', 5, 4);
      for (const [px, py, pw, ph, col] of [[-300, -1240, 170, 210, '#c98f5a'], [-90, -1190, 220, 160, '#8fb3a0'], [170, -1250, 160, 210, '#b9785c'], [-880, -1230, 200, 240, '#8d9db8']]) {
        ctx.fillStyle = 'rgba(60,25,20,0.20)'; ctx.fillRect(px + 12, py + 16, pw, ph); box(ctx, px, py, pw, ph, '#6e4630', 6, 5); ctx.fillStyle = '#f5ead2'; ctx.fillRect(px + 14, py + 14, pw - 28, ph - 28); ctx.fillStyle = col; ctx.fillRect(px + 26, py + 26, pw - 52, ph - 52);
        ctx.fillStyle = 'rgba(70,40,34,0.55)'; for (const q of [0.38, 0.62]) { ctx.beginPath(); ctx.arc(px + pw * q, py + ph * 0.48, ph * 0.09, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(px + pw * q, py + ph * 0.76, ph * 0.14, ph * 0.16, 0, Math.PI, 0); ctx.fill(); } }
      box(ctx, 480, -1420, 620, 1420, '#7b4a2d', 8, 10); ctx.fillStyle = '#4a2c22'; ctx.fillRect(510, -1390, 560, 760);
      for (let r = 0; r < 3; r++) { const y = -1160 + r * 250; box(ctx, 505, y, 570, 18, '#9a6238', 4, 2); for (let k = 0; k < 5; k++) { const x = 560 + k * 112, c3 = ['#cfd8dc', '#d9b45a', '#e9e2d0', '#7fa8b8', '#c0683e'][(k + r * 2) % 5]; if ((k + r) % 2) { ctx.beginPath(); ctx.arc(x, y - 56, 54, 0, 7); ctx.fillStyle = c3; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(62,34,32,0.7)'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 56, 32, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke(); } else box(ctx, x - 34, y - 92, 68, 92, c3, 4, 16); } }
      ctx.fillStyle = 'rgba(210,235,245,0.14)'; ctx.fillRect(510, -1390, 560, 760); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(560, -1390); ctx.lineTo(680, -1390); ctx.lineTo(560, -630); ctx.lineTo(510, -630); ctx.lineTo(510, -1060); ctx.fill(); box(ctx, 782, -1400, 16, 780, '#8a5a36', 4, 3);
    }
    // hanging lamp over the table, swaying a little
    const sw = Math.sin(t * 1.1) * 14;
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(100, -2570); ctx.lineTo(100 + sw, -2150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100 + sw - 150, -2020); ctx.quadraticCurveTo(100 + sw, -2260, 100 + sw + 150, -2020); ctx.closePath(); ctx.fillStyle = '#f4a261'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(100 + sw, -2020, 20, 100 + sw, -1500, 1100); lg.addColorStop(0, 'rgba(255,214,140,0.4)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = lg; ctx.fillRect(-1200, -2100, 2600, 2200); ctx.restore();
    // window with a dusk sky + curtain (left), family photos + clock (right)
    box(ctx, -1700, -2000, 620, 760, '#ffffff', 10, 10);
    const sg = ctx.createLinearGradient(0, -1990, 0, -1250); sg.addColorStop(0, '#6a5acd'); sg.addColorStop(0.6, '#f08a5d'); sg.addColorStop(1, '#ffc27a');
    ctx.fillStyle = sg; ctx.fillRect(-1690, -1990, 600, 740); ctx.fillStyle = '#fff'; ctx.fillRect(-1400, -1990, 12, 740); ctx.fillRect(-1690, -1640, 600, 12);
    ctx.fillStyle = '#e76f51'; ctx.beginPath(); ctx.moveTo(-1780, -2060); ctx.lineTo(-1610, -2060); ctx.quadraticCurveTo(-1640 + Math.sin(t) * 10, -1650, -1580, -1200); ctx.lineTo(-1790, -1200); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    clock(ctx, 900, -2050, 85, 8, 45);
    for (const [fx, fy, fw, fh, col] of [[1250, -1950, 200, 250, '#f4a261'], [1500, -1900, 170, 210, '#90be6d'], [1350, -1600, 240, 180, '#8ecae6']]) { box(ctx, fx, fy, fw, fh, '#7b4a2d', 6, 6); ctx.fillStyle = col; ctx.fillRect(fx + 14, fy + 14, fw - 28, fh - 28); ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh * 0.42, fw * 0.16, 0, 7); ctx.fillStyle = '#ffe0bd'; ctx.fill(); }
  } else if (layer === 'bg') {
    ctx.fillStyle = '#c9b08a'; ctx.fillRect(-2600, -40, 5200, 1800);
    for (let r = 0; r < 9; r++) for (let c2 = -14; c2 < 14; c2++) { if ((r + c2) % 2) continue; const y0 = -40 + r * r * 22 + r * 40, y1 = -40 + (r + 1) * (r + 1) * 22 + (r + 1) * 40;
      ctx.fillStyle = 'rgba(110,80,50,0.12)'; ctx.beginPath(); ctx.moveTo(c2 * 180 * (1 + r * 0.12), y0); ctx.lineTo((c2 + 1) * 180 * (1 + r * 0.12), y0); ctx.lineTo((c2 + 1) * 180 * (1 + (r + 1) * 0.12), y1); ctx.lineTo(c2 * 180 * (1 + (r + 1) * 0.12), y1); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(100, 160, 1500, 150, 0, 0, 7); ctx.fillStyle = 'rgba(160,50,50,0.28)'; ctx.fill();      // rug under the table
    if (SOFT) { const fg = ctx.createLinearGradient(0, -40, 0, 700); fg.addColorStop(0, 'rgba(90,40,30,0.30)'); fg.addColorStop(0.2, 'rgba(150,84,44,0.14)'); fg.addColorStop(1, 'rgba(80,34,50,0.34)'); ctx.fillStyle = fg; ctx.fillRect(-2600, -40, 5200, 1800); box(ctx, -2600, -90, 5200, 52, '#8a5a36', 5, 2); }
  } else if (layer === 'mid') {
    // four chairs pushed back from the table, steel water jug on a stool
    for (const cx of [-900, -300, 500, 1100]) { box(ctx, cx - 120, -760, 240, 420, '#8a5a3c', 7, 14); box(ctx, cx - 140, -420, 280, 60, '#a0703c', 6, 10); for (const lx of [-110, 100]) box(ctx, cx + lx - 12, -360, 24, 360, '#7a4a2c', 5, 6); }
    box(ctx, 1700, -520, 160, 520, '#7b4a2d', 6, 8); box(ctx, 1690, -820, 180, 300, '#cfd8dc', 6, 24); box(ctx, 1730, -880, 100, 70, '#b0bec5', 5, 12);
  } else if (layer === 'over') {
    // the table, drawn IN FRONT of the people: red cloth, steel thalis with roti, dal, sabzi, a glass of water
    box(ctx, -1500, -352, 3100, 70, '#c0392b', 7, 8);                                  // table top edge
    ctx.fillStyle = '#d9483b'; ctx.fillRect(-1490, -282, 3080, 300);                  // cloth hanging down
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = -1490; x < 1590; x += 120) ctx.fillRect(x, -282, 60, 300);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeRect(-1490, -282, 3080, 300);
    if (SOFT) { // folds, a gold border and light on the cloth
      const cg = ctx.createLinearGradient(0, -352, 0, 18); cg.addColorStop(0, 'rgba(255,220,180,0.18)'); cg.addColorStop(0.25, 'rgba(60,0,20,0.28)'); cg.addColorStop(1, 'rgba(40,0,20,0.45)'); ctx.fillStyle = cg; ctx.fillRect(-1490, -300, 3080, 318);
      for (let x = -1440; x < 1590; x += 150) { const f2 = ctx.createLinearGradient(x - 40, 0, x + 40, 0); f2.addColorStop(0, 'rgba(50,0,20,0)'); f2.addColorStop(0.5, 'rgba(50,0,20,0.35)'); f2.addColorStop(1, 'rgba(255,190,160,0.14)'); ctx.fillStyle = f2; ctx.fillRect(x - 40, -282, 80, 300); }
      ctx.fillStyle = '#e0b04c'; ctx.fillRect(-1490, -26, 3080, 14); ctx.fillRect(-1490, -4, 3080, 6); ctx.strokeStyle = 'rgba(62,34,32,0.85)'; }
    const plate = (px, py, rw) => { ctx.beginPath(); ctx.ellipse(px, py, rw, rw * 0.2, 0, 0, 7); ctx.fillStyle = '#dfe6ea'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(px, py - 2, rw * 0.72, rw * 0.13, 0, 0, 7); ctx.fillStyle = '#b8c4cc'; ctx.fill(); };
    const bowl = (px, py, col) => { ctx.beginPath(); ctx.ellipse(px, py, 55, 16, 0, 0, 7); ctx.fillStyle = '#cfd8dc'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.ellipse(px, py - 4, 40, 10, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); };
    for (const px of [-1000, -420, 260, 840]) { plate(px, -392, 190); bowl(px - 90, -402, '#e9c46a'); bowl(px + 90, -402, '#6a994e');
      ctx.beginPath(); ctx.ellipse(px, -408, 70, 20, 0.2, 0, 7); ctx.fillStyle = '#f1d9a8'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
    const gx = o.glassX ?? 1260;
    ctx.beginPath(); ctx.moveTo(gx - 34, -520); ctx.lineTo(gx + 34, -520); ctx.lineTo(gx + 26, -362); ctx.lineTo(gx - 26, -362); ctx.closePath(); ctx.fillStyle = 'rgba(190,230,250,0.65)'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = 'rgba(120,190,240,0.7)'; ctx.fillRect(gx - 29, -470, 58, 100);
    if (o.spoon) { ctx.save(); ctx.translate(o.spoon[0], o.spoon[1]); ctx.rotate(o.spoon[2] || 0); box(ctx, -60, -7, 120, 14, '#cfd8dc', 3, 7); ctx.beginPath(); ctx.ellipse(70, 0, 28, 17, 0, 0, 7); ctx.fillStyle = '#cfd8dc'; ctx.fill(); ctx.stroke(); ctx.restore(); }
    // lack of air: the room darkens at the edges, red and pulsing
    if (low > 0) { const pulse = 0.75 + 0.25 * Math.sin(t * (4 + low * 8));
      const vg = ctx.createRadialGradient(0, -900, 500, 0, -900, 2600); vg.addColorStop(0, 'rgba(120,0,0,0)'); vg.addColorStop(1, `rgba(90,0,10,${0.8 * low * pulse})`);
      ctx.fillStyle = vg; ctx.fillRect(-2600, -3000, 5200, 4600); }
  }
}


// ================= dharam.gita.gyan set: banyan tree by the river (golden hour) =================
const lerpN = (a, b, k) => a + (b - a) * k;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease3 = (k) => 1 - Math.pow(1 - clamp01(k), 3);
export const BANYAN = { patchA: -560, patchB: 520 };   // Hanuman's bare patch, the patch where the seed is planted

function mangoTree(ctx, x, g, t) {
  // g 0..1: seed → sprout → sapling → tree with mangoes (time-lapse). Feet at (x, 18).
  if (g <= 0) return;
  ctx.save(); ctx.translate(x, 18);
  const sway = Math.sin(t * 1.6) * 3;
  const leaf = (lx, ly, ang, sz, col = '#4f9a3a') => { ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sz * 0.55, -sz * 0.45, sz, 0); ctx.quadraticCurveTo(sz * 0.55, sz * 0.4, 0, 0); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
  const stemH = lerpN(0, 90, ease3(g / 0.3)) + lerpN(0, 170, ease3((g - 0.3) / 0.35)) + lerpN(0, 330, ease3((g - 0.62) / 0.3));
  const w = lerpN(10, 46, ease3((g - 0.3) / 0.6));
  // trunk
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w * 0.35 + sway * 0.1, -stemH * 0.5, -w * 0.2 + sway, -stemH); ctx.lineTo(w * 0.2 + sway, -stemH); ctx.quadraticCurveTo(w * 0.35 + sway * 0.1, -stemH * 0.5, w / 2, 0); ctx.closePath();
  ctx.fillStyle = g < 0.35 ? '#6aa84f' : '#7a5230'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  const topX = sway, topY = -stemH;
  if (g < 0.62) { // leaves on the young plant
    const n = Math.floor(2 + g * 9);
    for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1; const k = (i + 1) / (n + 1); leaf(topX * k, topY * (0.35 + 0.65 * k) / 1 * 1, sd > 0 ? -0.5 - Math.sin(t * 2 + i) * 0.06 : Math.PI + 0.5 + Math.sin(t * 2 + i) * 0.06, lerpN(26, 64, clamp01(g / 0.6)) * (0.7 + k * 0.4)); }
    leaf(topX, topY, -Math.PI / 2, lerpN(22, 50, clamp01(g / 0.6)));
  } else { // canopy: clumps of leaves, then mangoes
    const cg = ease3((g - 0.6) / 0.3), R = 215 * cg;
    ctx.save(); ctx.translate(topX, topY - R * 0.55);
    const cols = ['#3d7f35', '#4f9a3a', '#63ad46', '#357a3a'];
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, rr = R * (0.28 + 0.5 * hash(i + 3)); const cx = Math.cos(a) * rr * 1.1, cy = Math.sin(a) * rr * 0.7; ctx.beginPath(); ctx.arc(cx + Math.sin(t * 1.3 + i) * 2.5, cy, R * (0.42 + 0.18 * hash(i)), 0, 7); ctx.fillStyle = cols[i % 4]; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
    const mg = ease3((g - 0.86) / 0.14);
    for (const [mx, my] of [[-120, -30], [-30, 40], [70, -10], [135, 55], [10, -85]]) {
      if (mg <= 0) break; const sz = 30 * mg;
      const bx = topX + mx * cg, by = topY - R * 0.55 + my * cg + Math.sin(t * 2 + mx) * 2;
      ctx.strokeStyle = '#4a6b2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by - sz * 1.4); ctx.lineTo(bx, by - sz * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(bx, by, sz * 0.85, sz * 1.1, 0.25, 0, 7); const gr = ctx.createLinearGradient(bx - sz, by - sz, bx + sz, by + sz); gr.addColorStop(0, '#9bc53d'); gr.addColorStop(0.45, '#ffc83d'); gr.addColorStop(1, '#f28c28'); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
  // golden sparkles while it grows
  if (g < 0.98) { for (let i = 0; i < 14; i++) { const k = ((t * 0.7 + hash(i) * 3) % 1); ctx.globalAlpha = Math.sin(Math.PI * k) * 0.9; ctx.fillStyle = '#fff0a8'; ctx.beginPath(); ctx.arc((hash(i + 4) - 0.5) * 240, -k * (stemH + 200), 4 + hash(i + 6) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  ctx.restore();
}

function patch(ctx, x, t, o = {}) { // dug soil mound, a few pebbles; o.dry = cracked
  ctx.save(); ctx.translate(x, 24);
  ctx.beginPath(); ctx.ellipse(0, 6, 175, 38, 0, 0, 7); ctx.fillStyle = '#5b3a21'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -2, 150, 28, 0, 0, 7); ctx.fillStyle = o.wet ? '#4a2e1a' : '#8a5a34'; ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.45)'; ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 38, -14); ctx.lineTo(i * 38 + 14, 8); ctx.stroke(); }
  for (const [px, py, r] of [[-120, 12, 9], [110, 16, 11], [-60, 22, 7], [150, 4, 8]]) { ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.65, 0, 0, 7); ctx.fillStyle = '#b9a68e'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
}

function matka(ctx, x, y, s, t, full) { // clay pot, a little water inside
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-34, -92); ctx.quadraticCurveTo(-92, -40, -52, 0); ctx.lineTo(52, 0); ctx.quadraticCurveTo(92, -40, 34, -92); ctx.closePath();
  ctx.fillStyle = '#c4553f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#a63d2a'; ctx.fillRect(-50, -60, 100, 10); ctx.fillRect(-42, -30, 84, 8);
  ctx.beginPath(); ctx.ellipse(0, -92, 38, 10, 0, 0, 7); ctx.fillStyle = full ? '#2e8a8f' : '#3a2010'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function banyan(ctx, layer, t, o) {
  const grow = o.grow || 0;
  if (layer === 'far') {
    const g = ctx.createLinearGradient(0, -3200, 0, -500); g.addColorStop(0, '#f6a85c'); g.addColorStop(0.55, '#ffd9b0'); g.addColorStop(1, '#fff3d6');
    ctx.fillStyle = g; ctx.fillRect(-3400, -3200, 6800, 2800);
    const sx = 760, sy = -1700;
    const gl = ctx.createRadialGradient(sx, sy, 20, sx, sy, 900); gl.addColorStop(0, 'rgba(255,244,190,0.95)'); gl.addColorStop(0.3, 'rgba(255,214,120,0.45)'); gl.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - 900, sy - 900, 1800, 1800);
    ctx.beginPath(); ctx.arc(sx, sy, 150, 0, 7); ctx.fillStyle = '#fff6c9'; ctx.fill();
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.03); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -1900); ctx.lineTo(60, -1900); ctx.closePath(); ctx.fillStyle = 'rgba(255,236,170,0.07)'; ctx.fill(); } ctx.restore();
    for (const [col, base, amp, ph] of [['#8fc78f', -520, 150, 0.6], ['#5fa86a', -430, 120, 2.1]]) { ctx.beginPath(); ctx.moveTo(-3400, 0); for (let x = -3400; x <= 3400; x += 100) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.0017 + ph))); ctx.lineTo(3400, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    // clouds, drifting
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 4; i++) { const cx = ((hash(i * 3) * 3000 + t * (16 + i * 7)) % 4200) - 2000, cy = -1400 + i * 150; ctx.beginPath(); ctx.ellipse(cx, cy, 190, 50, 0, 0, 7); ctx.ellipse(cx + 110, cy - 28, 120, 46, 0, 0, 7); ctx.fill(); }
  } else if (layer === 'bg') {
    // river
    const rg = ctx.createLinearGradient(0, -420, 0, -60); rg.addColorStop(0, '#6cc3c6'); rg.addColorStop(1, '#2e8a8f'); ctx.fillStyle = rg; ctx.fillRect(-3000, -420, 6000, 360);
    ctx.fillStyle = '#fff6c9'; for (let i = 0; i < 26; i++) { const k = (t * 0.25 + hash(i) * 4) % 1; ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 2 + i)); ctx.fillRect(-1700 + hash(i + 1) * 3400, -410 + hash(i + 2) * 330, 38 + hash(i) * 40, 5); } ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; for (let r = 0; r < 5; r++) { ctx.beginPath(); for (let x = -2200; x <= 2200; x += 40) { const yy = -380 + r * 62 + Math.sin(x * 0.02 + t * 1.6 + r) * 6; x === -2200 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const gx = 300 + hash(i) * 1200 + Math.sin(t * 0.7 + i) * 30, gy = -400 + hash(i + 4) * 320, tw = Math.max(0, Math.sin(t * 3 + i * 2)); ctx.fillStyle = `rgba(255,240,170,${0.55 * tw})`; ctx.beginPath(); ctx.moveTo(gx - 22, gy); ctx.lineTo(gx, gy - 4); ctx.lineTo(gx + 22, gy); ctx.lineTo(gx, gy + 4); ctx.fill(); } ctx.restore();
    for (const [lx, ly] of [[-200, -190], [220, -150], [760, -230]]) { const by = ly + Math.sin(t * 1.3 + lx) * 3; ctx.beginPath(); ctx.ellipse(lx, by + 14, 80, 18, 0, 0, 7); ctx.fillStyle = '#3d7f35'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      for (let p2 = -2; p2 <= 2; p2++) { ctx.save(); ctx.translate(lx + p2 * 9, by + 6); ctx.rotate(p2 * 0.35); ctx.beginPath(); ctx.ellipse(0, -22, 10, 24, 0, 0, 7); ctx.fillStyle = p2 === 0 ? '#ff8fb8' : '#ffb3cf'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); } }
    // far bank + little temple spire silhouette
    ctx.fillStyle = '#6aa84f'; ctx.fillRect(-3000, -470, 6000, 60);
    for (const px of [-1500, -1150, -250, 380, 700, 1500]) { const ph = 260 + hash(px) * 90; ctx.strokeStyle = '#5b3a21'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(px, -460); ctx.quadraticCurveTo(px + 24, -460 - ph * 0.5, px + 10, -460 - ph); ctx.stroke(); ctx.fillStyle = '#4f9a3a'; for (let f = 0; f < 6; f++) { const fa = -Math.PI / 2 + (f - 2.5) * 0.55 + Math.sin(t * 1.5 + f + px) * 0.04; ctx.beginPath(); ctx.moveTo(px + 10, -460 - ph); ctx.quadraticCurveTo(px + 10 + Math.cos(fa) * 60, -460 - ph + Math.sin(fa) * 60 - 20, px + 10 + Math.cos(fa) * 110, -460 - ph + Math.sin(fa) * 110 + 28); ctx.quadraticCurveTo(px + 10 + Math.cos(fa) * 60, -460 - ph + Math.sin(fa) * 60 + 6, px + 10, -460 - ph); ctx.fill(); } }
    ctx.fillStyle = '#c4553f'; ctx.beginPath(); ctx.moveTo(1180, -470); ctx.lineTo(1180, -640); ctx.lineTo(1230, -740); ctx.lineTo(1280, -640); ctx.lineTo(1280, -470); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.arc(1230, -760, 14, 0, 7); ctx.fill(); ctx.stroke();
    // banyan: huge trunk left, canopy across the top, aerial roots
    ctx.beginPath(); ctx.moveTo(-1180, 0); ctx.quadraticCurveTo(-1080, -420, -1030, -1100); ctx.lineTo(-700, -1100); ctx.quadraticCurveTo(-700, -420, -620, 0); ctx.closePath(); ctx.fillStyle = '#6b4a2c'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-1090 + i * 80, -40); ctx.quadraticCurveTo(-1050 + i * 70, -500, -1000 + i * 55, -1060); ctx.stroke(); }
    const cols = ['#2f6b34', '#3d7f35', '#4f9a3a', '#2a5f33'];
    for (let i = 0; i < 26; i++) { const cx = -1500 + i * 135 + hash(i) * 60, cy = -1280 - hash(i + 4) * 280 + Math.sin(t * 0.9 + i) * 5, R = 190 + hash(i + 8) * 110;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = cols[i % 4]; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, 7); ctx.clip();
      ctx.fillStyle = 'rgba(10,40,20,0.25)'; ctx.beginPath(); ctx.ellipse(cx + R * 0.15, cy + R * 0.55, R * 1.0, R * 0.55, 0, 0, 7); ctx.fill();            // shaded underside
      for (let k = 0; k < 9; k++) { const a = hash(i * 9 + k) * 6.28, d = R * (0.2 + 0.6 * hash(i * 9 + k + 3)); ctx.save(); ctx.translate(cx + Math.cos(a) * d * 0.9, cy - Math.abs(Math.sin(a)) * d * 0.8 + R * 0.1); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, R * 0.16, R * 0.07, 0, 0, 7); ctx.fillStyle = k % 2 ? 'rgba(190,235,110,0.55)' : 'rgba(120,200,90,0.5)'; ctx.fill(); ctx.restore(); }   // sunlit leaves
      ctx.restore(); }
    // sun beams through the canopy
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const bx = -300 + i * 330 + Math.sin(t * 0.3 + i) * 40; ctx.beginPath(); ctx.moveTo(bx, -1250); ctx.lineTo(bx + 160, -1250); ctx.lineTo(bx + 60, 0); ctx.lineTo(bx - 220, 0); ctx.closePath(); ctx.fillStyle = `rgba(255,220,120,${0.06 + 0.02 * Math.sin(t + i)})`; ctx.fill(); } ctx.restore();
    // aerial roots hanging from the canopy
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 9; for (let i = 0; i < 9; i++) { const rx = -900 + i * 260 + hash(i + 2) * 80, len = 430 + hash(i) * 330, sw = Math.sin(t * 1.1 + i) * 9; ctx.beginPath(); ctx.moveTo(rx, -1180); ctx.quadraticCurveTo(rx + sw, -1180 + len * 0.5, rx + sw * 1.6, -1180 + len); ctx.stroke(); }
    // birds
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const bx = -1500 + ((t * (70 + i * 18) + i * 700) % 3600), by = -1000 - i * 90 + Math.sin(t * 2 + i) * 14, fl = Math.sin(t * 9 + i * 2) * 10; ctx.beginPath(); ctx.moveTo(bx - 26, by + fl); ctx.quadraticCurveTo(bx - 10, by - 8, bx, by); ctx.quadraticCurveTo(bx + 10, by - 8, bx + 26, by + fl); ctx.stroke(); }
  } else if (layer === 'mid') {
    const gg = ctx.createLinearGradient(0, -40, 0, 1300); gg.addColorStop(0, '#6fae45'); gg.addColorStop(0.18, '#5a9a3c'); gg.addColorStop(1, '#8a6a3a'); ctx.fillStyle = gg; ctx.fillRect(-3000, -40, 6000, 1700);
    ctx.fillStyle = 'rgba(30,70,20,0.25)'; ctx.fillRect(-3000, -40, 6000, 10);
    // worn path
    ctx.beginPath(); ctx.ellipse(0, 150, 1100, 90, 0, 0, 7); ctx.fillStyle = 'rgba(214,170,110,0.55)'; ctx.fill();
    // sitting stone (Hanuman rests next to it)
    ctx.beginPath(); ctx.ellipse(-250, 6, 100, 34, 0, 0, 7); ctx.fillStyle = '#9a8f7e'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (o.gada) { ctx.save(); ctx.translate(-70, 22); ctx.rotate(-0.06); roundRect(ctx, -130, -8, 190, 16, 7); ctx.fillStyle = '#8a5a34'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(100, -2, 42, 36, 0, 0, 7); ctx.fillStyle = '#ffc83d'; ctx.fill(); ctx.stroke(); ctx.restore(); }
    patch(ctx, BANYAN.patchA, t, { dry: true });
    matka(ctx, BANYAN.patchA + 230, 14, 1.0, t, false);
    patch(ctx, BANYAN.patchB, t, { wet: o.planted });
    if (o.sprout > 0) { // Hanuman's own patch: a tiny green sprout (the return)
      const k = ease3(o.sprout); ctx.save(); ctx.translate(BANYAN.patchA, 14); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -34 * k, 0, -70 * k); ctx.stroke(); ctx.strokeStyle = '#6aa84f'; ctx.lineWidth = 6; ctx.stroke();
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(0, -66 * k); ctx.rotate(sd * (0.9 - 0.2 * Math.sin(t * 2.4))); ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(34, -22, 60, 0); ctx.quadraticCurveTo(34, 18, 0, 0); ctx.fillStyle = '#7bc24f'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.9 * (1 - Math.abs(Math.sin(t * 1.5)) * 0.4); const gl = ctx.createRadialGradient(BANYAN.patchA, -30, 4, BANYAN.patchA, -30, 120); gl.addColorStop(0, 'rgba(255,240,170,0.9)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = gl; ctx.fillRect(BANYAN.patchA - 130, -160, 260, 260); ctx.restore();
    }
    if (o.seedDown) { ctx.beginPath(); ctx.ellipse(BANYAN.patchB, 10, 16, 9, 0.3, 0, 7); ctx.fillStyle = '#d9a441'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    if (grow > 0) mangoTree(ctx, BANYAN.patchB, grow, t);
    // grass tufts with sway
    for (let i = 0; i < 26; i++) { const gx = -1500 + i * 120 + hash(i) * 50; if (Math.abs(gx - BANYAN.patchA) < 190 || Math.abs(gx - BANYAN.patchB) < 190) continue; ctx.strokeStyle = '#3d7f35'; ctx.lineWidth = 6; for (let b = -1; b <= 1; b++) { ctx.beginPath(); ctx.moveTo(gx + b * 8, 20); ctx.quadraticCurveTo(gx + b * 14 + Math.sin(t * 2 + i) * 6, -22, gx + b * 24 + Math.sin(t * 2 + i) * 10, -50 - hash(i + b) * 20); ctx.stroke(); } }
    ctx.save(); for (let i = 0; i < 16; i++) { const dx = -1300 + hash(i) * 2600 + Math.sin(t * 0.5 + i) * 18, dy = 60 + hash(i + 3) * 300; ctx.fillStyle = `rgba(255,235,150,${0.16 + 0.07 * Math.sin(t * 1.2 + i)})`; ctx.beginPath(); ctx.ellipse(dx, dy, 70 + hash(i + 5) * 60, 18 + hash(i) * 12, 0, 0, 7); ctx.fill(); } ctx.restore();
    for (let i = 0; i < 14; i++) { const fx = -1400 + hash(i + 40) * 2800; if (Math.abs(fx - BANYAN.patchA) < 220 || Math.abs(fx - BANYAN.patchB) < 220) continue; const fy = 40 + hash(i + 50) * 120; ctx.fillStyle = i % 3 ? '#fff3d6' : '#ff8fb8'; for (let p2 = 0; p2 < 5; p2++) { ctx.beginPath(); ctx.arc(fx + Math.cos(p2 * 1.256) * 7, fy + Math.sin(p2 * 1.256) * 7, 5, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.arc(fx, fy, 4, 0, 7); ctx.fill(); }
    dust(ctx, t, -1100, 1100, -1100, -100, 18, 'rgba(255,230,150,0.55)');
  } else if (layer === 'over') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const wg = ctx.createRadialGradient(900, -1500, 50, 900, -1500, 2200); wg.addColorStop(0, 'rgba(255,205,120,0.20)'); wg.addColorStop(1, 'rgba(255,205,120,0)'); ctx.fillStyle = wg; ctx.fillRect(-2600, -3000, 5200, 4000); ctx.restore();   // golden-hour glow
    // drifting marigold petals
    const n = 8 + Math.round((o.petals || 0) * 16);
    for (let i = 0; i < n; i++) { const x = -1100 + ((hash(i) * 2200 + t * (30 + hash(i + 2) * 30)) % 2200), y = -1500 + ((hash(i + 5) * 1500 + t * (40 + hash(i + 7) * 40)) % 1500); ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + hash(i)) + i); ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.5, 0, 0, 7); ctx.fillStyle = i % 3 ? '#ffb000' : '#f28c28'; ctx.globalAlpha = 0.9; ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = 1;
    if (o.fireflies) for (let i = 0; i < 14; i++) { const x = -1000 + hash(i) * 2000 + Math.sin(t * 0.8 + i) * 60, y = -900 + hash(i + 3) * 800 + Math.cos(t * 0.7 + i) * 40; const gl = ctx.createRadialGradient(x, y, 1, x, y, 26); gl.addColorStop(0, `rgba(255,240,150,${0.6 + 0.4 * Math.sin(t * 3 + i)})`); gl.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 26, y - 26, 52, 52); }
  } else if (layer === 'fg') {
    // foreground: hanging root strands and marigolds, soft-blurred by the renderer
    ctx.strokeStyle = '#5b3a21'; ctx.lineWidth = 16; for (const [rx, len] of [[-950, 640], [-820, 420], [980, 560]]) { const sw = Math.sin(t * 1.2 + rx) * 14; ctx.beginPath(); ctx.moveTo(rx, -1400); ctx.quadraticCurveTo(rx + sw, -1400 + len, rx + sw * 1.8, -1100 + len); ctx.stroke(); }
    for (let i = 0; i < 7; i++) { const fx = 330 + i * 70 + hash(i) * 30, fy = 330 + hash(i + 2) * 80; ctx.strokeStyle = '#3d7f35'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(fx, fy + 90); ctx.lineTo(fx + Math.sin(t * 1.5 + i) * 6, fy); ctx.stroke(); for (let p = 0; p < 8; p++) { ctx.save(); ctx.translate(fx + Math.sin(t * 1.5 + i) * 6, fy); ctx.rotate(p * Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, -20, 11, 21, 0, 0, 7); ctx.fillStyle = i % 2 ? '#ffb000' : '#f28c28'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(fx + Math.sin(t * 1.5 + i) * 6, fy, 10, 0, 7); ctx.fillStyle = '#c4553f'; ctx.fill(); }
  }
}

// ================= dharam.gita.gyan set: Kurukshetra plain in a storm that calms (o.calm 0..1) =================
const hx2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixHex = (a, b, k) => { const A = hx2(a), B = hx2(b); return `rgb(${Math.round(A[0] + (B[0] - A[0]) * k)},${Math.round(A[1] + (B[1] - A[1]) * k)},${Math.round(A[2] + (B[2] - A[2]) * k)})`; };
export const STORM = { bowX: -430, wheelX: 560 };

function windRibbon(ctx, t, i, calm, y0, amp, alpha, w) {
  const spd = (1.6 + hash(i) * 1.4) * (1 - calm * 0.85), ph = hash(i + 9) * 6.28, f = 0.0042 + hash(i + 3) * 0.003;
  ctx.beginPath();
  for (let x = -1700; x <= 1700; x += 34) { const yy = y0 + Math.sin(x * f - t * spd + ph) * amp * (1 - calm * 0.7) + Math.sin(x * f * 2.3 - t * spd * 1.4) * amp * 0.3; x === -1700 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.lineWidth = w; ctx.strokeStyle = `rgba(190,235,255,${alpha * Math.pow(1 - calm, 1.3)})`; ctx.stroke();
}

function storm(ctx, layer, t, o) {
  const calm = clamp01(o.calm || 0);
  if (layer === 'far') {
    const g = ctx.createLinearGradient(0, -3200, 0, -400);
    g.addColorStop(0, mixHex('#141c3a', '#f6a85c', calm)); g.addColorStop(0.5, mixHex('#3b4c7a', '#ffd9a0', calm)); g.addColorStop(1, mixHex('#8696b8', '#fff3d6', calm));
    ctx.fillStyle = g; ctx.fillRect(-3400, -3200, 6800, 2900);
    // rising sun glow as the mind settles
    const sx = 600, sy = lerpN(-700, -1500, calm), a = 0.15 + calm * 0.85;
    const gl = ctx.createRadialGradient(sx, sy, 20, sx, sy, 1000); gl.addColorStop(0, `rgba(255,240,180,${a})`); gl.addColorStop(0.35, `rgba(255,205,120,${a * 0.45})`); gl.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - 1000, sy - 1000, 2000, 2000);
    // swirling storm clouds
    const ca = (1 - calm * 0.92);
    if (ca > 0.02) for (let i = 0; i < 9; i++) {
      const a2 = t * (0.25 + hash(i) * 0.2) * (1 - calm * 0.8) + i * 0.7, cx = Math.cos(a2) * (700 + hash(i + 2) * 700), cy = -1500 - i * 70 + Math.sin(a2 * 1.3) * 120;
      ctx.beginPath(); ctx.ellipse(cx, cy, 460 + hash(i + 5) * 220, 110 + hash(i) * 40, Math.sin(a2) * 0.12, 0, 7); ctx.fillStyle = `rgba(${40 + i * 6},${52 + i * 6},${86 + i * 6},${0.55 * ca})`; ctx.fill();
    }
    // the sun itself, once the storm lets go
    if (calm > 0.25) { const k = clamp01((calm - 0.25) / 0.75); ctx.beginPath(); ctx.arc(sx, sy, 120, 0, 7); ctx.fillStyle = `rgba(255,246,200,${k})`; ctx.fill();
      ctx.save(); ctx.translate(sx, sy); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(t * 0.02); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -2300); ctx.lineTo(70, -2300); ctx.closePath(); ctx.fillStyle = `rgba(255,232,160,${0.07 * k})`; ctx.fill(); } ctx.restore(); }
    for (const [c0, c1, base, amp, ph] of [['#2a3358', '#c79a78', -560, 190, 0.8], ['#222b4c', '#a9805f', -420, 130, 2.4]]) {
      ctx.beginPath(); ctx.moveTo(-3400, 0); for (let x = -3400; x <= 3400; x += 100) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.0019 + ph))); ctx.lineTo(3400, 0); ctx.closePath(); ctx.fillStyle = mixHex(c0, c1, calm); ctx.fill();
    }
    // the army camps on the horizon: tents and pennants
    for (let i = 0; i < 16; i++) { const tx = -2600 + i * 340 + hash(i) * 120, th = 70 + hash(i + 2) * 60, ty = -400 - (i % 3) * 22;
      ctx.beginPath(); ctx.moveTo(tx - 90, ty); ctx.lineTo(tx, ty - th); ctx.lineTo(tx + 90, ty); ctx.closePath(); ctx.fillStyle = mixHex('#1b2142', '#b0805a', calm); ctx.fill();
      ctx.strokeStyle = mixHex('#141a36', '#7a5238', calm); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx, ty - th); ctx.lineTo(tx, ty - th - 70); ctx.stroke();
      const fl = Math.sin(t * (4 + hash(i) * 3) + i) * 12 * (1 - calm * 0.8) + 10; ctx.beginPath(); ctx.moveTo(tx, ty - th - 70); ctx.quadraticCurveTo(tx + 24 + fl, ty - th - 66, tx + 52 + fl * 1.6, ty - th - 52); ctx.lineTo(tx, ty - th - 42); ctx.closePath(); ctx.fillStyle = i % 2 ? '#c1121f' : '#e8a010'; ctx.fill(); }
    // birds at dawn
    if (calm > 0.5) { ctx.strokeStyle = `rgba(60,40,30,${(calm - 0.5) * 1.6})`; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const bx = -900 + ((hash(i) * 1800 + t * (50 + i * 9)) % 2000), by = -1100 - hash(i + 3) * 500 + Math.sin(t * 1.3 + i) * 30, w2 = 26 + hash(i + 8) * 14, fl = Math.sin(t * 7 + i * 2) * 12; ctx.beginPath(); ctx.moveTo(bx - w2, by + fl); ctx.quadraticCurveTo(bx - w2 * 0.4, by - 10, bx, by); ctx.quadraticCurveTo(bx + w2 * 0.4, by - 10, bx + w2, by + fl); ctx.stroke(); } }
  } else if (layer === 'bg') {
    ctx.fillStyle = mixHex('#3a3552', '#b78a5a', calm); ctx.fillRect(-3000, -300, 6000, 320);
    // bare tree, its branches whipped by the wind
    ctx.save(); ctx.translate(-900, -280); ctx.strokeStyle = mixHex('#1c1626', '#5b3a21', calm); ctx.lineCap = 'round';
    const lean = Math.sin(t * 3.2) * 0.05 * (1 - calm) + (1 - calm) * 0.1;
    const br = (x, y, len, ang, w, d) => { const e = [x + Math.cos(ang + lean) * len, y + Math.sin(ang + lean) * len]; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(e[0], e[1]); ctx.stroke(); if (d > 0) { br(e[0], e[1], len * 0.72, ang - 0.5 + Math.sin(t * 2 + d) * 0.05 * (1 - calm), w * 0.65, d - 1); br(e[0], e[1], len * 0.7, ang + 0.45 + Math.sin(t * 2.3 + d) * 0.05 * (1 - calm), w * 0.65, d - 1); } };
    br(0, 280, 170, -Math.PI / 2, 26, 4);
    if (calm > 0.5) { ctx.fillStyle = `rgba(255,200,90,${(calm - 0.5) * 1.6})`; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-160 + hash(i) * 320, -120 - hash(i + 3) * 260, 9, 0, 7); ctx.fill(); } }
    ctx.restore();
    // the chariot: wheel, axle and a banner on a pole
    ctx.save(); ctx.translate(STORM.wheelX, -40);
    const wc = mixHex('#2c2438', '#8a5a34', calm * 0.9);
    ctx.fillStyle = wc; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -170, 190, 0, 7); ctx.lineWidth = 26; ctx.strokeStyle = wc; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, -170, 203, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -170, 177, 0, 7); ctx.stroke();
    ctx.strokeStyle = wc; ctx.lineWidth = 14; for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(0, -170); ctx.rotate(i * Math.PI / 4 + 0.2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -180); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, -170, 34, 0, 7); ctx.fillStyle = '#d9a441'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    // chariot body, gold trim, and the pole to the horses
    ctx.beginPath(); ctx.moveTo(-250, -200); ctx.lineTo(-250, -390); ctx.quadraticCurveTo(-250, -440, -200, -440); ctx.lineTo(120, -440); ctx.lineTo(120, -200); ctx.closePath();
    ctx.fillStyle = mixHex('#3a2a40', '#a8672f', calm); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#d9a441'; ctx.fillRect(-250, -300, 370, 14); ctx.fillRect(-250, -440, 370, 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(120, -300); ctx.lineTo(560, -260); ctx.stroke();
    // two white horses, manes whipped by the wind
    for (const [hx, hy, ph] of [[430, 0, 0], [640, 14, 1.4]]) {
      ctx.save(); ctx.translate(hx, hy - 20); const bob = Math.sin(t * (2 + (1 - calm) * 4) + ph) * 6 * (1 - calm * 0.6); ctx.translate(0, bob);
      const col = mixHex('#8d90b0', '#fbf6e8', calm * 0.7 + 0.3), shade = mixHex('#5a5d80', '#d9d2bf', calm * 0.7 + 0.3);
      for (const lx of [-60, -35, 38, 62]) { ctx.beginPath(); ctx.moveTo(lx, -120); ctx.lineTo(lx + (lx > 0 ? 8 : -6), -10 - Math.max(0, Math.sin(t * 3 + lx)) * 8 * (1 - calm)); ctx.lineWidth = 17; ctx.strokeStyle = shade; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, -150, 100, 56, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(60, -180); ctx.quadraticCurveTo(110, -250, 130, -290); ctx.lineTo(176, -272); ctx.quadraticCurveTo(168, -200, 96, -130); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(168, -284, 50, 26, 0.5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(160, -292, 4.5, 0, 7); ctx.fill();
      const wm = Math.sin(t * 6 + ph) * 22 * (1 - calm * 0.85);
      ctx.beginPath(); ctx.moveTo(78, -262); ctx.quadraticCurveTo(40 + wm, -290, -4 + wm * 1.6, -250); ctx.quadraticCurveTo(50 + wm * 0.5, -250, 100, -200); ctx.closePath(); ctx.fillStyle = mixHex('#d9d2bf', '#ffe9a8', calm); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-96, -168); ctx.quadraticCurveTo(-150 + wm * 1.2, -150, -150 + wm * 1.5, -60); ctx.quadraticCurveTo(-120, -110, -92, -140); ctx.closePath(); ctx.fillStyle = mixHex('#d9d2bf', '#ffe9a8', calm); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-40, -170); ctx.lineTo(-40, -700); ctx.stroke();
    const fl = Math.sin(t * 9) * 24 * (1 - calm) + Math.sin(t * 2) * 6;
    ctx.beginPath(); ctx.moveTo(-40, -700); ctx.quadraticCurveTo(-120 + fl, -690 - fl * 0.4, -220 + fl * 1.8, -650); ctx.quadraticCurveTo(-130 + fl, -620, -40, -590); ctx.closePath(); ctx.fillStyle = '#e8590c'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { ctx.shadowColor = 'rgba(160,220,255,0.6)'; ctx.shadowBlur = 8; windRibbon(ctx, t, i, calm, -760 + i * 80, 60 + hash(i) * 70, 0.3, 4 + hash(i + 1) * 4); }
    ctx.shadowBlur = 0; ctx.restore();
  } else if (layer === 'mid') {
    const gg = ctx.createLinearGradient(0, -40, 0, 1300); gg.addColorStop(0, mixHex('#4a4258', '#d9a96a', calm)); gg.addColorStop(0.2, mixHex('#3b344a', '#c6945a', calm)); gg.addColorStop(1, mixHex('#2c2638', '#8a6a3a', calm)); ctx.fillStyle = gg; ctx.fillRect(-3000, -40, 6000, 1700);
    ctx.fillStyle = 'rgba(20,10,30,0.25)'; ctx.fillRect(-3000, -40, 6000, 10);
    ctx.strokeStyle = 'rgba(30,18,10,0.4)'; ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = -1500 + i * 190 + hash(i) * 60, y = 60 + hash(i + 2) * 260; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y + 12); ctx.lineTo(x + 25, y + 34); ctx.stroke(); }
    for (const [rx, ry, rr] of [[-1000, 40, 70], [250, 22, 46], [620, 60, 60], [-300, 70, 34]]) { ctx.beginPath(); ctx.ellipse(rx, ry, rr, rr * 0.55, 0, 0, 7); ctx.fillStyle = mixHex('#5a5068', '#a89478', calm); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    // Gandiva, set down on the ground
    ctx.save(); ctx.translate(STORM.bowX, 40); ctx.rotate(-0.12);
    ctx.beginPath(); ctx.arc(0, -10, 150, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 16; ctx.strokeStyle = '#6b4423'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-135, -62); ctx.lineTo(135, -62); ctx.lineWidth = 3; ctx.strokeStyle = '#e8dcc0'; ctx.stroke(); ctx.restore();
    if (calm > 0.3) { const k = clamp01((calm - 0.3) / 0.7); for (let i = 0; i < 30; i++) { const fx = -1500 + i * 100 + hash(i + 70) * 60, fy = 70 + hash(i + 71) * 240; ctx.strokeStyle = '#4f8a35'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, fy + 24 * k); ctx.lineTo(fx + Math.sin(t * 1.4 + i) * 3, fy - 16 * k); ctx.stroke(); ctx.fillStyle = i % 3 ? '#ffd24a' : '#fff3d6'; ctx.beginPath(); ctx.arc(fx + Math.sin(t * 1.4 + i) * 3, fy - 20 * k, 8 * k, 0, 7); ctx.fill(); } }
    // dry grass bending hard in the wind
    for (let i = 0; i < 34; i++) { const gx = -1500 + i * 90 + hash(i) * 40, lean = (28 + Math.sin(t * 6 + i) * 14) * (1 - calm) + Math.sin(t * 1.5 + i) * 5; ctx.strokeStyle = mixHex('#6b5a3a', '#7f9a46', calm); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx, 40); ctx.quadraticCurveTo(gx + lean * 0.3, 0, gx + lean, -34 - hash(i + 5) * 22); ctx.stroke(); }
  } else if (layer === 'over') {
    const wa = 1 - calm * 0.85;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { ctx.shadowColor = 'rgba(160,220,255,0.8)'; ctx.shadowBlur = 10 * wa; windRibbon(ctx, t, i + 30, calm, -980 + i * 560, 70 + hash(i) * 60, 0.26, 4); }   // a few thin gusts in front
    ctx.shadowBlur = 0; ctx.restore();
    // leaves and dust streaking past
    const n = 18;
    for (let i = 0; i < n; i++) { const sp = (260 + hash(i) * 380) * (1 - calm * 0.9) + 14; const x = -1300 + ((hash(i + 1) * 2600 + t * sp) % 2600), y = -1000 + hash(i + 5) * 1000 + Math.sin(t * 3 + i) * 50 * wa; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (2 + hash(i) * 3) + i); ctx.beginPath(); ctx.ellipse(0, 0, 18, 8, 0, 0, 7); ctx.fillStyle = i % 3 ? '#8a6a3a' : '#6f8a3a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    if (calm > 0.05) { // calm: golden light shafts + slow motes
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(600, -1400, 50, 600, -1400, 2200); lg.addColorStop(0, `rgba(255,205,120,${0.28 * calm})`); lg.addColorStop(1, 'rgba(255,205,120,0)'); ctx.fillStyle = lg; ctx.fillRect(-2600, -3000, 5200, 4000);
      for (let i = 0; i < 26; i++) { const x = -1100 + hash(i) * 2200 + Math.sin(t * 0.6 + i) * 40, y = -1100 + ((hash(i + 3) * 1100 - t * (20 + hash(i) * 20)) % 1100 + 1100) % 1100; ctx.fillStyle = `rgba(255,236,160,${calm * (0.4 + 0.4 * Math.sin(t * 2 + i))})`; ctx.beginPath(); ctx.arc(x, y, 5 + hash(i + 6) * 5, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    // chaotic thought-bubbles orbiting a head (o.thoughts = anchor x)
    if (o.thoughts !== undefined && o.thoughts !== null && o.thoughts !== false) {
      const ax = o.thoughtX || 0, ay = o.thoughtY ?? -340, k = clamp01(o.thoughtK ?? 1), ts = o.thoughtS || 1;
      const glyph = ['?', '!', '…', '?!', '✕', '?'];
      for (let i = 0; i < 10; i++) {
        const sp = (1.1 + hash(i) * 1.5) * (i % 2 ? 1 : -1), a = t * sp + i * 0.63, rad = (230 + hash(i + 3) * 130 + Math.sin(t * 2 + i) * 30) * (0.4 + 0.6 * k) * ts, r = (34 + hash(i + 5) * 26) * k * Math.max(ts, 0.6);
        const x = ax + Math.cos(a) * rad * 1.15, y = ay + Math.sin(a) * rad * 0.75;
        const gl = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); gl.addColorStop(0, 'rgba(255,255,255,0.95)'); gl.addColorStop(0.5, i % 2 ? 'rgba(170,150,255,0.7)' : 'rgba(120,210,255,0.7)'); gl.addColorStop(1, 'rgba(110,90,200,0.55)');
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = gl; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(30,20,60,0.8)'; ctx.stroke();
        ctx.fillStyle = '#2b1a50'; ctx.font = `900 ${Math.round(r * 1.1)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph[i % glyph.length], x, y + 2);
      }
    }
    // the two words of the formula, glowing (o.words = 0..1)
  } else if (layer === 'fg') {
    const wa = 1 - calm * 0.85;
    ctx.strokeStyle = `rgba(210,240,255,${0.35 * wa})`; ctx.lineWidth = 10; for (let i = 0; i < 3; i++) windRibbon(ctx, t + 3, i + 20, calm, 200 + i * 90, 90, 0.4, 12);
    for (let i = 0; i < 16; i++) { const gx = -700 + i * 95 + hash(i + 80) * 40, hh = 160 + hash(i + 81) * 150, lean = ((24 + Math.sin(t * 5 + i) * 18) * wa + Math.sin(t * 1.3 + i) * 5) * (i % 2 ? 1 : 0.7);
      ctx.beginPath(); ctx.moveTo(gx - 14, 640); ctx.quadraticCurveTo(gx + lean * 0.3, 640 - hh * 0.6, gx + lean, 640 - hh); ctx.quadraticCurveTo(gx + lean * 0.4 + 12, 640 - hh * 0.5, gx + 14, 640); ctx.closePath(); ctx.fillStyle = mixHex('#3a3140', '#4f8a35', calm); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const x = -900 + ((hash(i + 40) * 1800 + t * 700 * wa + 60 * i) % 1800) , y = 150 + hash(i + 41) * 260; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.beginPath(); ctx.ellipse(0, 0, 40, 18, 0, 0, 7); ctx.fillStyle = '#7a5a30'; ctx.fill(); ctx.restore(); }
  }
}

// ================= dharam.gita.gyan #3 set: Neha's bedroom, 2 a.m. blue night -> warm dawn =================
// o.calm 0 (night) .. 1 (morning); o.doorLight 0..1 (the door at the right opens, warm hall light); o.phoneOff (the phone's glow goes out)
const BED = { x0: -500, x1: 270 };
function bedroom(ctx, layer, t, o) {
  const k = clamp01(o.calm || 0), dl = clamp01(o.doorLight || 0), ph = o.phoneOff ? 0 : 1;
  if (layer === 'far') {
    const wg = ctx.createLinearGradient(0, -2600, 0, 0); wg.addColorStop(0, mixHex('#171d3d', '#f3cf9e', k)); wg.addColorStop(1, mixHex('#2a3358', '#fbe6c2', k));
    ctx.fillStyle = wg; ctx.fillRect(-2600, -2600, 5200, 2600);
    ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = -2600; x < 2600; x += 110) ctx.fillRect(x, -2600, 46, 2600);
  } else if (layer === 'bg') {
    // wooden floor
    ctx.fillStyle = mixHex('#3b2f3a', '#b98a60', k); ctx.fillRect(-2600, -40, 5200, 1800);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4; for (let y = 20, r = 0; y < 1700; y += 70 + r * 6, r++) { ctx.beginPath(); ctx.moveTo(-2600, y); ctx.lineTo(2600, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-2600, -60, 5200, 40);
    // the warm hall light spilling across the floor
    if (dl > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(488, -10); ctx.lineTo(792, -10); ctx.lineTo(260, 520); ctx.lineTo(-240, 520); ctx.closePath(); ctx.fillStyle = `rgba(255,190,110,${0.28 * dl})`; ctx.fill(); ctx.restore(); }
    // bed: carved headboard, two pillows
    box(ctx, BED.x0 - 20, -880, BED.x1 - BED.x0 + 40, 700, mixHex('#4a3326', '#9a6a45', k), 7, 40);
    box(ctx, BED.x0 + 40, -820, BED.x1 - BED.x0 - 80, 560, mixHex('#5a3e2e', '#b98258', k), 5, 30);
    box(ctx, -420, -620, 260, 170, mixHex('#c9cde8', '#fff5e2', k), 5, 50); box(ctx, -150, -640, 260, 180, mixHex('#d6d0e8', '#fff0d6', k), 5, 50);
    // bedside table + a dead lamp
    box(ctx, 330, -420, 190, 420, '#6b4f3a', 6, 8); box(ctx, 350, -320, 150, 8, '#3a281c', 2, 2);
    ctx.beginPath(); ctx.moveTo(385, -660); ctx.lineTo(465, -660); ctx.lineTo(490, -520); ctx.lineTo(360, -520); ctx.closePath(); ctx.fillStyle = mixHex('#cbb98c', '#ffe9b0', k); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#495057'; ctx.fillRect(420, -520, 10, 100);
    // a water glass and a little plant
    box(ctx, 480, -470, 34, 50, 'rgba(160,200,230,0.8)', 3, 4);
  } else if (layer === 'mid') {
    // window with the sky behind it: stars and moon, then a dawn gradient fading in
    ctx.save(); ctx.translate(0, -90);
    box(ctx, -520, -1380, 420, 560, '#10152d', 10, 10);
    nightSky(ctx, -508, -1368, 396, 536, t);
    ctx.beginPath(); ctx.arc(-380, -1190, 46, 0, 7); ctx.fillStyle = `rgba(255,246,200,${1 - k})`; ctx.fill();
    if (k > 0) { const sg = ctx.createLinearGradient(0, -1368, 0, -832); sg.addColorStop(0, `rgba(255,170,110,${k})`); sg.addColorStop(0.6, `rgba(255,214,150,${k})`); sg.addColorStop(1, `rgba(255,243,214,${k})`); ctx.fillStyle = sg; ctx.fillRect(-508, -1368, 396, 536);
      ctx.beginPath(); ctx.arc(-300, -940, 54, 0, 7); ctx.fillStyle = `rgba(255,250,215,${k})`; ctx.fill(); }
    ctx.fillStyle = mixHex('#3a4270', '#9b7a56', k); ctx.fillRect(-316, -1368, 12, 536); ctx.fillRect(-508, -1110, 396, 12);
    for (const sd of [-1, 1]) { const cx = -310 + sd * 250; ctx.beginPath(); ctx.moveTo(cx - 70, -1430); ctx.lineTo(cx + 70, -1430); ctx.quadraticCurveTo(cx + 60 + Math.sin(t * 0.9 + sd) * 8, -1100, cx + 80, -780); ctx.lineTo(cx - 60, -780); ctx.quadraticCurveTo(cx - 70, -1100, cx - 70, -1430); ctx.fillStyle = mixHex('#5a2a46', '#e08a6a', k); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.restore();
    // photos, a wall clock (2:00 -> 6:30)
    for (const [x, y, w, h, c] of [[60, -1500, 200, 150, '#e9c46a'], [310, -1420, 150, 200, '#e76f51'], [-760, -1300, 190, 150, '#8ecae6']]) { box(ctx, x, y, w, h, '#5c4033', 5, 6); ctx.fillStyle = mixHex('#2c3350', c, 0.35 + k * 0.6); ctx.fillRect(x + 12, y + 12, w - 24, h - 24); }
    clock(ctx, 190, -1090, 78, k > 0.5 ? 6 : 2, k > 0.5 ? 30 : 0);
    // the door on the right: dark frame, warm hall light when it opens
    box(ctx, 470, -1100, 340, 1100, '#2a1f1c', 8, 4);
    ctx.fillStyle = mixHex('#141a2e', '#ffd9a0', Math.max(dl * 0.9, k * 0.25)); ctx.fillRect(488, -1082, 304, 1082);
    ctx.fillStyle = mixHex('#4a3a6a', '#d98b5f', k); ctx.beginPath(); ctx.ellipse(-90, 130, 520, 70, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = mixHex('#6a5a9a', '#f2c46a', k); ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(-90, 130, 420, 46, 0, 0, 7); ctx.stroke();
    box(ctx, 330, 40, 60, 24, '#e07a5f', 4, 10); box(ctx, 400, 44, 60, 24, '#e07a5f', 4, 10); // slippers
    if (k > 0.3) dust(ctx, t, -700, 700, -1400, -100, 26);
  } else if (layer === 'over') {
    // the blanket across the bed hides Neha from the waist down (she is sitting up in bed)
    ctx.beginPath(); ctx.moveTo(BED.x0 - 10, -250); ctx.quadraticCurveTo(-120, -300, BED.x1 + 10, -240); ctx.lineTo(BED.x1 + 40, 220); ctx.lineTo(BED.x0 - 40, 220); ctx.closePath();
    { const q = ctx.createLinearGradient(0, -290, 0, 220); q.addColorStop(0, mixHex('#7463a8', '#e79a72', k)); q.addColorStop(0.35, mixHex('#5b4a8a', '#cf7350', k)); q.addColorStop(1, mixHex('#33285a', '#9a4c36', k)); ctx.fillStyle = q; } ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = mixHex('#7a66aa', '#f0a070', k); ctx.lineWidth = 7; ctx.beginPath(); for (let i = 0; i < 4; i++) { const y = -170 + i * 90; ctx.moveTo(BED.x0 + 20, y); ctx.quadraticCurveTo(-120, y + 24, BED.x1 - 10, y - 6); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, -246); ctx.quadraticCurveTo(10, -200, 6, -130); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    // the phone's blue glow on her face (night, phone on)
    if (ph && k < 0.95) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(-20, -520, 10, -20, -520, 520); const a = 0.24 * (1 - k) * (0.92 + 0.08 * Math.sin(t * 9)); g.addColorStop(0, `rgba(120,170,255,${a})`); g.addColorStop(1, 'rgba(120,170,255,0)'); ctx.fillStyle = g; ctx.fillRect(-700, -1200, 1400, 1300); ctx.restore(); }
    // warm light from the open door
    if (dl > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(640, -480, 20, 640, -480, 900); g.addColorStop(0, `rgba(255,196,120,${0.2 * dl})`); g.addColorStop(1, 'rgba(255,196,120,0)'); ctx.fillStyle = g; ctx.fillRect(-500, -1500, 2200, 1700); ctx.restore(); }
    // morning light through the window
    if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.beginPath(); ctx.moveTo(-480, -1330); ctx.lineTo(-140, -1330); ctx.lineTo(520, 200); ctx.lineTo(-200, 200); ctx.closePath(); ctx.fillStyle = `rgba(255,222,150,${0.16 * k})`; ctx.fill(); ctx.restore(); }
  } else {
    // foreground: a big soft pillow corner, out of focus
    ctx.beginPath(); ctx.ellipse(-760, 760, 380, 190, -0.2, 0, 7); ctx.fillStyle = mixHex('#aab0d8', '#ffe9c4', k); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  }
}

const PLACES = { himalaya, sindhu, ayodhya, rathbhumi, ashram, sagar, gagan, kurukshetra: (ctx, layer, t, o) => kurukshetra(ctx, layer, t, o, storm), bedroom, banyan, storm, dining, room, door, street, shop, office, house, village, carside, underpass, carflood, kitchen, flat, lift, shaft, coolerroom, bathroom };
const WITH_OVER = new Set(['himalaya', 'sindhu', 'ayodhya', 'rathbhumi', 'ashram', 'sagar', 'gagan', 'kurukshetra', 'bedroom', 'banyan', 'storm', 'village', 'carside', 'underpass', 'carflood', 'kitchen', 'flat', 'lift', 'coolerroom', 'dining', 'bathroom']);
const WITH_FAR = new Set(['himalaya', 'sindhu', 'ayodhya', 'rathbhumi', 'ashram', 'sagar', 'gagan', 'kurukshetra', 'bedroom', 'banyan', 'storm', 'kitchen', 'flat', 'lift', 'coolerroom', 'dining', 'bathroom']);
export const hasFar = (place) => WITH_FAR.has(place);
export function drawPlace(ctx, place, layer, t, o = {}) {
  if (layer === 'over' && !WITH_OVER.has(place)) return;
  if (layer === 'far' && !WITH_FAR.has(place)) return;
  SOFT = o.look === 'real';
  (PLACES[place] || room)(ctx, layer, t, o);
  SOFT = false;
}
