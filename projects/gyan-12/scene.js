// Gyan #12: WhatsApp "Happy New Year.apk". One 3D scene; build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (for the QA).
// Moments come from project.series.cues (real word times). Units: metres. New camera work for this video:
//   frame 0 close on Papa's phone -> the camera dives INTO the screen -> a tunnel of OTP messages -> it comes OUT of the same
//   phone, now in Tum's hands -> dolly zoom on Tum -> one orbit around Tum past the three advisers, with "phone camera" views
//   (the hacker sees them through the infected phone) on the key words -> high crane -> drop onto Tum -> freeze.
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { livingRoom } from '../../js/world3d/rooms.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d), rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, val = (x, t) => (typeof x === 'function' ? x(t) : x);
const FONT = '"Baloo 2", Arial, sans-serif';

export async function build(p) {
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id), w = new World(W, H), room = livingRoom(w), S = w.scene;
  let env = null, rate = 60, tl = null;
  const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  const ink = (g, lw = 6) => { g.strokeStyle = '#1d1024'; g.lineWidth = lw; g.stroke(); };

  // ================= New Year decorations =================
  S.background = new THREE.Color('#120f30');
  room.chair.position.set(2.55, 0, -0.95); room.chair.rotation.y = -0.9;
  // bunting across the room: one flag per letter
  const MSG = 'HAPPY NEW YEAR 2027', flags = [], fcols = ['#e63946', '#ffd23f', '#2a9d8f', '#7b5cd6', '#ff8c42'];
  w.wire([-3.15, 2.62, -1.75], [3.15, 2.62, -1.75], 0.28);
  [...MSG].forEach((ch, i) => { if (ch === ' ') return; const k = (i + 0.5) / MSG.length, x = mix(-2.9, 2.9, k), y = 2.62 - Math.sin(k * Math.PI) * 0.28 - 0.02;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.3), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: 0.3, map: TEX.paint(128, 148, (g) => { g.clearRect(0, 0, 128, 148); g.beginPath(); g.moveTo(4, 4); g.lineTo(124, 4); g.lineTo(64, 144); g.closePath(); g.fillStyle = fcols[i % 5]; g.fill(); ink(g, 5); g.fillStyle = '#fff'; g.font = `900 62px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#1d1024'; g.strokeText(ch, 64, 46); g.fillText(ch, 64, 46); }) }));
    m.geometry.translate(0, -0.15, 0); m.position.set(x, y, -1.75); S.add(m); flags.push(m); });
  // fairy lights along the back wall and the left wall
  w.wire([-3.15, 2.55, -2.5], [3.15, 2.55, -2.5], 0.22); w.wire([-3.15, 2.5, -2.5], [-3.15, 2.5, 2.2], 0.25);
  const bulbs = [], bcol = ['#ffd96b', '#ff6b9a', '#7fe0ff', '#9dff8a'];
  for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26; bulbs.push(w.glow(mix(-3.1, 3.1, k), 2.55 - Math.sin(k * Math.PI) * 0.22 - 0.03, -2.47, 0.16, bcol[i % 4], 0.9)); }
  for (let i = 0; i < 18; i++) { const k = (i + 0.5) / 18; bulbs.push(w.glow(-3.12, 2.5 - Math.sin(k * Math.PI) * 0.25 - 0.03, mix(-2.4, 2.1, k), 0.16, bcol[(i + 1) % 4], 0.9)); }
  // balloons in the corners
  const balloons = [], bg = new THREE.SphereGeometry(0.15, 24, 18); bg.scale(1, 1.22, 1);
  for (const [x, y, z, col] of [[-2.75, 1.7, -2.15, '#e63946'], [-2.45, 1.95, -2.3, '#ffd23f'], [-2.9, 2.05, -1.7, '#7b5cd6'], [2.8, 1.75, -1.25, '#2a9d8f'], [2.55, 2.05, -1.65, '#ff6b9a'], [2.95, 1.55, 0.4, '#ffd23f'], [-2.95, 1.6, 1.2, '#ff8c42']]) {
    const m = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ color: col })); m.position.set(x, y, z); m.castShadow = true; S.add(m); w.ink(bg, m, 2);
    const hl = w.glow(0, 0, 0, 0.09, '#ffffff', 0.55, m); hl.position.set(-0.05, 0.07, 0.12); w.wire([x, y - 0.18, z], [x + 0.05, 0.02, z + 0.1], 0.02); balloons.push({ m, y, s: balloons.length }); }
  // cake with candles on the low table
  const cake = new THREE.Group(); room.table.add(cake); cake.position.set(-0.05, 0.46, 0.25);
  const cyl = (r, h, col, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), new THREE.MeshLambertMaterial({ color: col })); m.position.y = y + h / 2; m.castShadow = true; cake.add(m); w.ink(m.geometry, m, 2); return m; };
  cyl(0.15, 0.01, '#e8e2f0', 0); cyl(0.12, 0.08, '#f29ab8', 0.01); cyl(0.12, 0.018, '#fff3f7', 0.09);
  const flames = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8), new THREE.MeshLambertMaterial({ color: ['#7fe0ff', '#ffd23f', '#9dff8a', '#ff6b9a'][i] })); m.position.set(Math.cos(a) * 0.07, 0.138, Math.sin(a) * 0.07); cake.add(m); const f = w.glow(0, 0, 0, 0.07, '#ffc861', 0.95, cake); f.position.set(Math.cos(a) * 0.07, 0.18, Math.sin(a) * 0.07); flames.push(f); }
  // confetti on the rug
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.018), new THREE.MeshLambertMaterial({ color: fcols[i % 5], side: THREE.DoubleSide })); m.rotation.set(-Math.PI / 2, 0, rnd(i) * 6); m.position.set(mix(-1.6, 1.7, rnd(i + 9)), 0.03, mix(-1.4, 1.6, rnd(i + 31))); S.add(m); }
  // the TV shows the countdown
  const tvc = document.createElement('canvas'); tvc.width = 256; tvc.height = 144; const tvt = new THREE.CanvasTexture(tvc); tvt.colorSpace = THREE.SRGBColorSpace; room.tv.material.map = tvt; room.tv.material.needsUpdate = true;
  const drawTV = (t) => { const g = tvc.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 144); q.addColorStop(0, '#1a1a5e'); q.addColorStop(1, '#5a1f6e'); g.fillStyle = q; g.fillRect(0, 0, 256, 144);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1, x = 40 + i * 88, y = 40 + (i % 2) * 20; g.globalAlpha = 1 - ph; for (let k = 0; k < 10; k++) { const a = k * 0.63; g.fillStyle = bcol[(i + k) % 4]; g.fillRect(x + Math.cos(a) * ph * 34, y + Math.sin(a) * ph * 34, 3, 3); } } g.globalAlpha = 1;
    g.fillStyle = '#fff'; g.font = `900 44px ${FONT}`; g.textAlign = 'center'; g.fillText('2027', 128, 96); g.font = `700 16px ${FONT}`; g.fillText('HAPPY NEW YEAR', 128, 124); tvt.needsUpdate = true; };
  // fireworks in the window (window: x -1.5..0, y 1.35..2.45 on the back wall)
  const sparks = []; for (let b = 0; b < 3; b++) for (let k = 0; k < 14; k++) sparks.push({ b, k, s: w.glow(0, 0, 0, 0.07, '#ffffff', 0) });
  const fwLight = new THREE.PointLight('#ff7ad9', 0, 6, 1.6); fwLight.position.set(-0.75, 1.9, -2.0); S.add(fwLight);
  const fireworks = (t) => { let flash = 0; for (const q of sparks) { const per = 1.7, ph = ((t + q.b * 0.57) % per) / per, n = Math.floor((t + q.b * 0.57) / per), cx = mix(-1.3, -0.2, rnd(n * 3 + q.b)), cy = mix(1.85, 2.25, rnd(n * 5 + q.b + 1)), a = q.k / 14 * Math.PI * 2, r = 0.05 + ph * 0.24;
      q.s.position.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r - ph * ph * 0.12, -2.53); q.s.material.opacity = ph < 0.08 ? 0 : (1 - ph) * 0.95; q.s.material.color.set(bcol[(n + q.b) % 4]); if (q.k === 0) flash = Math.max(flash, ph > 0.08 ? (1 - ph) ** 2 : 0); }
    fwLight.intensity = flash * 6; };

  // ================= the phone =================
  const SW = 0.072, SHh = 0.152, SC = document.createElement('canvas'); SC.width = 720; SC.height = 1520; const stex = new THREE.CanvasTexture(SC); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
  const phone = new THREE.Group(); S.add(phone);
  const body = new THREE.Mesh(new THREE.BoxGeometry(SW + 0.008, SHh + 0.012, 0.009), new THREE.MeshLambertMaterial({ color: '#1b1b26' })); body.position.z = -0.0047; phone.add(body); w.ink(body.geometry, body, 2.2);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: stex })); screen.position.z = 0.0002; phone.add(screen);
  const phoneLight = new THREE.PointLight('#7fb8ff', 0, 2.2, 1.5); S.add(phoneLight);
  const sx = (px) => (px / 720 - 0.5) * SW, sy = (py) => (0.5 - py / 1520) * SHh;
  const thumb = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.075), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.3, map: TEX.paint(200, 300, (g) => { const sk = who('c_papa').skin; g.clearRect(0, 0, 200, 300); g.beginPath(); g.moveTo(70, 300); g.bezierCurveTo(60, 180, 40, 70, 95, 30); g.bezierCurveTo(140, 0, 175, 40, 165, 110); g.bezierCurveTo(158, 190, 150, 250, 160, 300); g.closePath(); g.fillStyle = sk; g.fill(); ink(g, 7); g.beginPath(); g.ellipse(112, 70, 30, 38, 0.2, 0, 7); g.fillStyle = 'rgba(255,235,225,0.8)'; g.fill(); g.strokeStyle = 'rgba(60,30,30,0.5)'; g.lineWidth = 3; g.stroke(); }) }));
  thumb.geometry.translate(0, -0.03, 0); phone.add(thumb);

  // OTP message painter (screen and tunnel)
  const OTP = ['482913', '730451', '196284', '558017', '904362', '317845', '662190', '845203'], AMT = ['19,999', '24,500', '9,999', '49,999', '15,000', '30,000', '12,750', '50,000'];
  const notif = (g, x, y, ww, i, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x, y, ww, 150, 26); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#1f5fbf'; g.beginPath(); g.roundRect(x + 22, y + 24, 58, 58, 14); g.fill(); g.fillStyle = '#fff'; g.font = `900 22px ${FONT}`; g.textAlign = 'center'; g.fillText('BANK', x + 51, y + 61);
    g.textAlign = 'left'; g.fillStyle = '#5a5a6a'; g.font = `700 24px ${FONT}`; g.fillText('Messages \u2022 now', x + 98, y + 46); g.fillStyle = '#16161e'; g.font = `900 34px ${FONT}`; g.fillText(`OTP ${OTP[i % 8]}`, x + 98, y + 88);
    g.font = `600 25px ${FONT}`; g.fillStyle = '#d62839'; g.fillText(`for Rs ${AMT[i % 8]} debit. Do NOT share!`, x + 98, y + 126); g.restore(); };
  const glitch = (g, amt, seed) => { if (amt <= 0) return; for (let i = 0; i < 9; i++) { const y = rnd(seed * 13 + i) * 1500, h = 20 + rnd(seed * 7 + i) * 90, dx = (rnd(seed * 3 + i * 5) - 0.5) * 160 * amt; g.drawImage(SC, 0, y, 720, h, dx, y, 720, h); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * amt; g.fillStyle = '#ff0040'; g.fillRect(0, rnd(seed) * 1400, 720, 26); g.fillStyle = '#00e0ff'; g.fillRect(0, rnd(seed + 1) * 1400, 720, 18); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  const APPS = ['#25d366', '#e63946', '#1f5fbf', '#ffb703', '#7b5cd6', '#2a9d8f', '#ff6b9a', '#4cc9f0', '#f77f00', '#90be6d', '#d62839', '#3a86ff', '#8338ec', '#06d6a0', '#ef476f', '#118ab2', '#ffd166', '#073b4c', '#bc4749', '#6a994e'];
  const drawScreen = (t) => {
    const g = SC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic';
    if (t < c.click + 0.2) { // WhatsApp-like chat with the file
      g.fillStyle = '#e9e0d4'; g.fillRect(0, 0, 720, 1520); g.fillStyle = 'rgba(160,140,110,0.12)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(rnd(i) * 720, rnd(i + 5) * 1520, 10 + rnd(i + 9) * 16, 0, 7); g.fill(); }
      g.fillStyle = '#0b6e5f'; g.fillRect(0, 0, 720, 170); g.fillStyle = '#cfe9e2'; g.beginPath(); g.arc(110, 105, 44, 0, 7); g.fill(); g.fillStyle = '#0b6e5f'; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText('F', 110, 120);
      g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`; g.fillText('Family Group', 175, 100); g.font = `500 26px ${FONT}`; g.fillStyle = '#cfe9e2'; g.fillText('Mausi, Papa, Chhotu +12', 175, 138);
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(30, 220, 520, 170, 26); g.fill(); g.fillStyle = '#1b8f6a'; g.font = `800 28px ${FONT}`; g.fillText('Unknown +91 98xx', 56, 265); g.fillStyle = '#16161e'; g.font = `700 38px ${FONT}`; g.fillText('Happy New Year 2027!!', 56, 318); g.fillStyle = '#888'; g.font = `500 22px ${FONT}`; g.fillText('11:58 PM', 430, 368);
      const yy = mix(1560, 440, ramp(t, 0.05, 0.45)), pressed = inn(t, c.click - 0.05, c.click + 0.25);
      g.fillStyle = pressed ? '#cde8df' : '#fff'; g.beginPath(); g.roundRect(30, yy, 620, 330, 28); g.fill(); g.strokeStyle = pressed ? '#25d366' : 'rgba(0,0,0,0.12)'; g.lineWidth = pressed ? 8 : 3; g.stroke();
      g.fillStyle = '#d62839'; g.beginPath(); g.roundRect(56, yy + 34, 150, 150, 22); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(122, yy + 34, 18, 150); g.fillRect(56, yy + 98, 150, 18); g.fillStyle = '#fff'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('APK', 131, yy + 222);
      g.textAlign = 'left'; g.fillStyle = '#16161e'; g.font = `800 36px ${FONT}`; g.fillText('Happy_New_Year_', 228, yy + 84); g.fillText('2027_Gift.apk', 228, yy + 128); g.fillStyle = '#666'; g.font = `600 28px ${FONT}`; g.fillText('2.4 MB \u2022 APK', 228, yy + 176);
      g.fillStyle = '#25d366'; g.beginPath(); g.arc(560, yy + 260, 40, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(560, yy + 236); g.lineTo(560, yy + 280); g.moveTo(542, yy + 264); g.lineTo(560, yy + 282); g.lineTo(578, yy + 264); g.stroke();
      g.fillStyle = '#888'; g.font = `500 22px ${FONT}`; g.fillText('11:59 PM', 228, yy + 300);
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(24, 1400, 560, 90, 45); g.fill(); g.fillStyle = '#999'; g.font = `500 30px ${FONT}`; g.fillText('Message', 70, 1456); g.fillStyle = '#0b6e5f'; g.beginPath(); g.arc(650, 1445, 45, 0, 7); g.fill();
      return;
    }
    if (t < c.click + 0.85) { // installing
      g.fillStyle = '#20232e'; g.fillRect(0, 0, 720, 1520); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(70, 560, 580, 330, 30); g.fill(); g.fillStyle = '#16161e'; g.font = `800 42px ${FONT}`; g.textAlign = 'center'; g.fillText('Installing Gift...', 360, 660);
      g.fillStyle = '#ddd'; g.fillRect(120, 740, 480, 26); g.fillStyle = '#25d366'; g.fillRect(120, 740, 480 * ramp(t, c.click + 0.2, 0.55), 26); g.font = `600 28px ${FONT}`; g.fillStyle = '#777'; g.fillText('Allow access to SMS, screen', 360, 830); glitch(g, ramp(t, c.click + 0.6, 0.2), Math.floor(t * 20)); return;
    }
    // hacked: apps open on their own, OTP messages pile up
    const q = g.createLinearGradient(0, 0, 0, 1520); q.addColorStop(0, '#1b1446'); q.addColorStop(1, '#3a1650'); g.fillStyle = q; g.fillRect(0, 0, 720, 1520);
    const open = Math.floor(t * 2.6), oi = open % 20, ok = (t * 2.6) % 1;
    for (let i = 0; i < 20; i++) { const x = 60 + (i % 4) * 160, y = 640 + Math.floor(i / 4) * 160, s = i === oi ? 1 + ok * 1.2 : 1; g.save(); g.translate(x + 50, y + 50); g.scale(s, s); g.globalAlpha = i === oi ? 1 - ok * 0.6 : 1; g.fillStyle = APPS[i]; g.beginPath(); g.roundRect(-50, -50, 100, 100, 24); g.fill(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.restore(); }
    const tp = (t * 3.1) % 1, ti = Math.floor(t * 3.1); g.strokeStyle = `rgba(255,255,255,${1 - tp})`; g.lineWidth = 6; g.beginPath(); g.arc(80 + rnd(ti) * 560, 650 + rnd(ti + 3) * 700, 20 + tp * 50, 0, 7); g.stroke(); // ghost taps: nobody touches it
    const n = Math.min(4, 1 + Math.floor(Math.max(0, t - c.click - 0.85) * 1.9)), slide = ((t - c.click - 0.85) * 1.9) % 1;
    for (let i = 0; i < n; i++) notif(g, 30, 60 + i * 162 + (i === 0 && n < 4 ? 0 : 0) - (i === 0 ? (1 - sm(slide * 3)) * 150 : 0), 660, n - 1 - i + Math.floor(t * 1.9));
    if (t > c.otp) { const on = Math.sin(t * 8) > -0.2; g.fillStyle = on ? '#d62839' : '#8c1222'; g.fillRect(0, 1380, 720, 110); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 1435, 18, 0, 7); g.fill(); g.font = `900 40px ${FONT}`; g.textAlign = 'left'; g.fillText('SCREEN SHARING: ON', 110, 1450); }
    if (t > c.hacker) { g.fillStyle = 'rgba(10,0,10,0.82)'; g.fillRect(0, 0, 720, 1520); g.fillStyle = '#ff4d5e'; g.font = `900 78px ${FONT}`; g.textAlign = 'center'; g.fillText('\u20b950,000', 360, 680); g.fillText('DEBIT...', 360, 770);
      g.fillStyle = '#333'; g.fillRect(110, 840, 500, 34); g.fillStyle = '#ff4d5e'; g.fillRect(110, 840, 500 * cl((t - c.hacker) / (c.card - c.hacker)), 34); g.fillStyle = '#ccc'; g.font = `600 32px ${FONT}`; g.fillText('Processing...', 360, 940); }
    const spike = (inn(t, c.click + 0.85, c.click + 1.5) ? 1 : 0) + (rnd(Math.floor(t * 7)) > 0.82 ? 0.7 : 0) + (inn(t, c.otp - 0.1, c.otp + 0.3) ? 1 : 0);
    glitch(g, Math.min(1, spike), Math.floor(t * 24));
  };

  // ================= the tunnel inside the phone =================
  const TUN = new THREE.Group(); TUN.position.set(0, 40, 0); S.add(TUN);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 9, 32, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: TEX.paint(512, 512, (g) => { g.fillStyle = '#0b0828'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(80,200,255,0.55)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } g.fillStyle = 'rgba(37,211,102,0.8)'; g.font = `700 26px monospace`; for (let i = 0; i < 40; i++) g.fillText(rnd(i) > 0.5 ? 'OTP' : String(Math.floor(rnd(i + 4) * 900000 + 100000)), rnd(i + 7) * 480, rnd(i + 11) * 512); }) }));
  tube.material.map.repeat.set(4, 3); tube.rotation.x = Math.PI / 2; tube.position.z = -4.2; TUN.add(tube);
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: stex })); TUN.add(gate); // the same picture as the phone's screen: the way in
  const tcards = []; for (let i = 0; i < 26; i++) { const k = i % 3 === 2, m = new THREE.Mesh(new THREE.PlaneGeometry(k ? 0.32 : 0.62, k ? 0.32 : 0.155), new THREE.MeshBasicMaterial({ transparent: true, map: TEX.paint(k ? 160 : 720, k ? 160 : 180, (g, ww) => { g.clearRect(0, 0, ww, 180); if (k) { g.fillStyle = APPS[i % 20]; g.beginPath(); g.roundRect(8, 8, 144, 144, 34); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(80, 80, 32, 0, 7); g.fill(); } else notif(g, 10, 15, 700, i); }) }));
    const a = i * 2.4, r = 0.22 + rnd(i) * 0.5; m.position.set(Math.cos(a) * r, Math.sin(a) * r * 1.4, -0.35 - i * 0.2); m.rotation.z = (rnd(i + 3) - 0.5) * 0.5; TUN.add(m); tcards.push(m); }
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshBasicMaterial({ map: TEX.paint(720, 180, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 720, 180); notif(g, 10, 15, 700, 7); }) })); wall.position.set(0, 0, -5.8); TUN.add(wall);
  const tglow = []; for (let i = 0; i < 30; i++) { const s = w.glow(0, 0, 0, 0.05, i % 2 ? '#25d366' : '#4cc9f0', 0.8, TUN); s.position.set((rnd(i) - 0.5) * 1.6, (rnd(i + 2) - 0.5) * 2.2, -rnd(i + 5) * 6); tglow.push(s); }

  // ================= people =================
  const papa = who('c_papa'), tum = who('c_tum'), rohan = who('c_rohan'), priya = who('c_priya'), bunty = who('c_bunty');
  const POS = { papa: [-0.55, 0, -1.2], tum: [0.15, 0, 0.1], rohan: [-0.73, 0, -0.66], priya: [0.08, 0, -1.12], bunty: [0.9, 0, -0.42] };
  const face = (k, y = 1.54) => [POS[k][0], y, POS[k][2]], FP = face('papa'), FT = face('tum'), FR = face('rohan'), FPr = face('priya', 1.49), FB = face('bunty', 1.15);
  const T_IN = c.screen + 0.05, T_OUT = c.rahe - 0.02, hand = c.otp - 0.3; // inside the phone from T_IN to T_OUT; the phone changes hands in there
  const POVS = [[c.restart - 0.15, c.restart + 1.1, 'rohan', FR], [c.airplane - 0.15, c.airplane + 1.2, 'priya', FPr], [c.pin - 0.15, c.pin + 1.05, 'bunty', FB]];
  const povAt = (t) => POVS.find(([a, b]) => t >= a + 0.14 && t < b - 0.14);
  const runIn = (from, a, d = 0.9) => (t) => { const k = ramp(t, a, d); return { dx: from * (1 - k), walk: k > 0 && k < 1 ? 1 : 0, walkPhase: t * 13, hide: t < a }; };
  const lean = (k, t) => { const v = POVS.find(([a, b, kk]) => kk === k && t >= a && t < b); return v ? sm((t - v[0]) / 0.3) * sm((v[1] - t) / 0.3) : 0; };
  const scared = (t) => t > c.l8 ? 'scared' : 'shocked';
  w.person(papa, ...POS.papa, (t) => ({ ...life(t, 5), expr: t < c.click - 0.1 ? 'happy' : t < c.l3 ? 'shocked' : 'scared', arm: t < hand ? 'reach' : 'head', reach: { x: 70, y: -690 }, reachL: { x: 10, y: -610 }, facing: 1, lookY: t < hand ? 1 : 0, lookX: t > hand ? 0.8 : 0, talk: 0 }), 0xf6dcc8);
  w.person(tum, ...POS.tum, (t) => { const v = povAt(t); return { ...life(t, 1), hide: !!v || t < hand, expr: t > c.tum - 0.2 ? 'scared' : inn(t, c.l4, c.l5) ? 'scared' : 'shocked', arm: 'type', view: inn(t, c.l4 - 0.1, c.l5 - 0.2) || t > c.tum - 0.3 ? 'front' : 'three', facing: 1,
    lookX: t > c.tum - 0.3 ? Math.sin((t - c.tum) * 4) * 1.4 : inn(t, c.l5, c.l8) ? Math.sin(t * 0.9) * 0.9 : 0, lookY: inn(t, c.l3, c.l4 - 0.1) ? 1 : 0 }; }, 0xf6d6cc);
  const roIn = runIn(-2.3, c.l4 + 0.05), prIn = runIn(1.6, c.l4 + 0.25), buIn = runIn(2.3, c.l4 + 0.45);
  const blue = (m, k) => m.material.color.setRGB(mix(1, 0.72, k), mix(1, 0.86, k), 1);
  const mR = w.person(rohan, ...POS.rohan, (t) => { const L = lean('rohan', t), me = inn(t, c.l5 - 0.2, c.l6 - 0.1); return { ...life(t, 2), ...roIn(t), dx: roIn(t).dx + L * 0.18, dz: L * 0.2, expr: me ? 'smug' : t > c.l8 ? 'scared' : 'shocked', talk: talk('ROHAN', t), arm: me ? (inn(t, c.restart, c.jaise) ? 'point' : 'shrug') : t > c.tum ? 'head' : 'down', facing: 1, lookX: 0.7, lean: L * 0.6 }; }, 0xffe2cc);
  const mP = w.person(priya, ...POS.priya, (t) => { const L = lean('priya', t), me = inn(t, c.l6 - 0.2, c.l7 - 0.1); return { ...life(t, 3), ...prIn(t), dz: L * 0.25, expr: me ? 'angry' : t > c.l8 ? 'scared' : 'neutral', talk: talk('PRIYA', t), arm: me ? (inn(t, c.airplane - 0.1, c.kaato + 0.4) || inn(t, c.n1930 - 0.1, c.l7) ? 'point' : 'down') : t > c.tum ? 'head' : 'down', facing: 1, lookY: 0.4, lean: L * 0.5 }; }, 0xf3d6d0);
  const mB = w.person(bunty, ...POS.bunty, (t) => { const L = lean('bunty', t), me = inn(t, c.l7 - 0.2, c.l8 - 0.1), b = buIn(t); return { ...life(t, 4), ...b, dx: b.dx - L * 0.2, dz: L * 0.2, expr: me ? 'angry' : t > c.l8 ? 'scared' : 'shocked', talk: talk('BUNTY', t), arm: me ? (inn(t, c.upi - 0.1, c.pin + 0.6) ? 'point' : 'shrug') : t > c.tum ? 'head' : 'down', facing: -1, lookX: -0.7, lean: L * 0.6 }; }, 0xffe0c8);

  // the phone sits in the holder's hands, a little towards the camera
  const holder = (t) => (t < hand ? POS.papa : POS.tum);
  const phoneAt = (t, cam) => { const h = holder(t), pa = t < hand, d = norm([cam[0] - h[0], 0, cam[2] - h[2]]), r = [d[2], 0, -d[0]]; return add(add([h[0], pa ? 1.2 : 1.08, h[2]], d, pa ? 0.2 : 0.085), r, pa ? 0.03 : 0.05); };
  const CAM0 = add(POS.papa, [0.2, 1.22, 0.62]), FRONT = add(POS.tum, [0.25, 1.3, 2]);
  const ph0 = (t) => phoneAt(t, CAM0), phT = (t) => phoneAt(t, FRONT);
  const dirIn = norm([0.18, 0.2, 1]), dirOut = norm([0.28, 0.32, 1]), U = norm([0.22, 0.04, 1]);
  const dolly = (t) => { const k = ramp(t, c.l3 + 0.15, c.l4 - c.l3 - 0.2), f = mix(64, 27, k); return { p: add(FT, U, 0.42 / Math.tan((f / 2) * Math.PI / 180)), f }; };
  const orbP = (th, R = 1.95, h = 1.5) => [POS.tum[0] + Math.sin(th * Math.PI / 180) * R, h, POS.tum[2] + Math.cos(th * Math.PI / 180) * R];
  const OK = [[c.l5 - 0.45, -4, FT, 820], [c.l5 + 0.8, 6, mixv(FR, FT, 0.3), 720], [c.l6 - 0.35, 16, mixv(FR, FT, 0.3), 720], [c.l6 + 0.75, 32, mixv(FPr, FT, 0.3), 720], [c.l7 - 0.35, 42, mixv(FPr, FT, 0.3), 720], [c.l7 + 0.75, -10, mixv(FB, FT, 0.35), 780], [c.l8 - 0.15, -20, mixv(FB, FT, 0.35), 780]];
  const orbit = (t) => { let i = 0; while (i < OK.length - 2 && t >= OK[i + 1][0]) i++; const a = OK[i], b = OK[i + 1], k = sm((t - a[0]) / (b[0] - a[0])); return { p: orbP(mix(a[1], b[1], k), mix(1.95, 1.8, k * (i % 2))), l: mixv(a[2], b[2], k), y: mix(a[3], b[3], k) }; };
  const oP = (t) => orbit(t).p, oL = (t) => orbit(t).l, oY = (t) => orbit(t).y;
  const povP = (t) => add(phT(t), [0, 0.05, 0]);

  // ---- camera keys: [time, position, target, screen y of the target, fov, roll]; each value may be a function of t ----
  const K = [
    [0, (t) => add(ph0(t), dirIn, 0.27), (t) => add(ph0(t), [0, 0.1, 0]), 1080, 72, 0.02],
    [c.click - 0.15, (t) => add(ph0(t), dirIn, 0.23), (t) => add(ph0(t), [0, 0.08, 0]), 1060, 70, -0.02],
    [c.click + 0.55, (t) => add(ph0(t), dirIn, 0.22), ph0, 1060, 60, 0.03],
    [T_IN, (t) => add(ph0(t), dirIn, 0.085), ph0, 960, 58, 0],
    [T_OUT, (t) => add(phT(t), dirOut, 0.085), phT, 960, 58, 0],
    [T_OUT + 0.3, (t) => add(phT(t), dirOut, 0.42), (t) => add(phT(t), [0, 0.12, 0]), 1150, 62, 0.02],
    [c.l3 + 0.15, (t) => dolly(t).p, FT, 700, (t) => dolly(t).f, 0],
    [c.l4 - 0.05, (t) => dolly(t).p, FT, 700, (t) => dolly(t).f, 0],
    [c.l4 + 0.7, add(POS.tum, [0.3, 1.32, 2.35]), add(FT, [0, -0.25, 0]), 760, 50, 0.01],
    [c.l5 - 0.45, add(POS.tum, [0.38, 1.36, 2.05]), add(FT, [0, -0.2, 0]), 780, 52, -0.01],
  ];
  // the orbit, with a phone-camera view on each adviser's key word (a short whip in and out)
  let last = c.l5 - 0.45;
  for (const [a, b, , F] of POVS) { K.push([a, oP, oL, oY, 54, 0]); K.push([a + 0.28, povP, F, 760, 72, 0.12]); K.push([b - 0.28, (t) => add(povP(t), [0, 0.02, 0]), F, 780, 70, 0.08]); K.push([b, oP, oL, oY, 54, 0]); last = b; }
  void last;
  K.push([c.l8 - 0.15, oP, oL, oY, 54, 0]);
  const HIGH = [0.25, 0.7, -0.45];
  K.push([c.l8 + 1.3, [0.95, 2.75, 2.85], HIGH, 980, 64, 0.03], [c.tum - 0.3, [0.55, 2.9, 2.45], HIGH, 980, 62, -0.03],
    [c.tum + 0.22, add(FT, [0, -0.02, 0.85]), FT, 880, 50, 0.02], [c.l9 + 0.3, add(FT, [0.04, -0.03, 0.72]), FT, 880, 48, -0.015], [c.card + 0.5, add(FT, [0.06, -0.03, 0.58]), FT, 880, 46, 0.01]);
  K.sort((a, b) => a[0] - b[0]);
  const camAt = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sm((t - a[0]) / (b[0] - a[0])), V = (x) => val(x, t);
    return { p: mixv(V(a[1]), V(b[1]), k), l: mixv(V(a[2]), V(b[2]), k), y: mix(V(a[3]), V(b[3]), k), f: mix(V(a[4]), V(b[4]), k), r: mix(V(a[5]), V(b[5]), k) }; };
  const tun = (t) => inn(t, T_IN, T_OUT);
  const place = (t) => { const C = w.cam; C.up.set(0, 1, 0);
    if (tun(t)) { const k = (t - T_IN) / (T_OUT - T_IN), z = 0.085 - 5.75 * (k * k * (2.2 - 1.2 * k)), q = new THREE.Vector3(Math.sin(t * 3) * 0.04 * k, Math.cos(t * 2.3) * 0.04 * k, z); C.position.copy(TUN.localToWorld(q.clone())); C.lookAt(TUN.localToWorld(new THREE.Vector3(q.x * 0.5, q.y * 0.5, z - 1))); C.rotateZ(Math.sin(k * 3) * 0.25); C.fov = 58 + k * 14; C.setViewOffset(W, H, 0, 0, W, H); C.updateMatrixWorld(); return; }
    const q = camAt(t), shake = 0.006 + (t > c.l8 ? 0.004 : 0); C.position.set(q.p[0] + Math.sin(t * 1.3) * shake, q.p[1] + Math.sin(t * 1.9) * shake, q.p[2] + Math.sin(t * 1.1) * shake * 0.5); C.lookAt(...q.l); C.rotateZ(q.r); C.fov = q.f; C.setViewOffset(W, H, 0, 960 - q.y, W, H); C.updateMatrixWorld(); };

  // ---- things that move ----
  const stage = (t) => {
    drawScreen(t); stex.needsUpdate = true; drawTV(t); fireworks(t);
    for (const [i, f] of flags.entries()) f.rotation.x = Math.sin(t * 2.1 + i * 0.7) * 0.18;
    bulbs.forEach((b, i) => { b.material.opacity = 0.45 + 0.5 * Math.abs(Math.sin(t * 2.4 + i * 1.7)); });
    for (const b of balloons) { b.m.position.y = b.y + Math.sin(t * 1.4 + b.s) * 0.025; b.m.rotation.z = Math.sin(t * 1.1 + b.s * 2) * 0.08; }
    flames.forEach((f, i) => { const s = 0.06 + Math.sin(t * 23 + i * 3) * 0.008; f.scale.set(s, s * 1.3, 1); });
    // the phone
    const cam = [w.cam.position.x, w.cam.position.y, w.cam.position.z], P = phoneAt(t, cam), closeCam = Math.hypot(...P.map((v, i) => v - cam[i]));
    phone.position.set(...P); phone.quaternion.copy(w.cam.quaternion); const dv = inn(t, c.click + 0.3, T_IN) || inn(t, T_OUT, c.l3 + 0.2); if (!dv) phone.rotateX(-0.18);
    phone.visible = !tun(t) && !povAt(t) && closeCam > 0.06; const press = ramp(t, c.click - 0.25, 0.22) * (1 - ramp(t, c.click + 0.08, 0.25));
    thumb.visible = t < c.click + 0.5; thumb.position.set(sx(440) + (1 - ramp(t, 0.2, 1.6)) * 0.022, sy(610) - 0.0075 - (1 - press) * 0.016 - (1 - ramp(t, 0.2, 1.6)) * 0.02 - ramp(t, c.click + 0.15, 0.3) * 0.05, 0.004 + (1 - press) * 0.008); thumb.rotation.z = 0.35;
    const hacked = t > c.click + 0.85; phoneLight.position.set(P[0], P[1] + 0.05, P[2] + 0.12); phoneLight.intensity = t < c.click ? 0.8 : hacked ? 2.2 + Math.sin(t * 10) * 0.8 : 1.5; phoneLight.color.set(hacked && Math.sin(t * 5) > 0.3 ? '#ff4d6d' : '#7fb8ff');
    // advisers lit blue by the phone in its camera view
    blue(mR, lean('rohan', t)); blue(mP, lean('priya', t)); blue(mB, lean('bunty', t));
    room.key.intensity = 24 + (t > c.l8 && t < c.card ? Math.sin(t * 9) * 3 : 0);
    for (const s of tglow) s.material.opacity = 0.5 + 0.5 * Math.sin(t * 6 + s.position.z * 3);
  };

  // ---- 2D on top: the hacker's view through the phone camera, a glitch at the click ----
  const overlay = (g, t) => {
    const v = povAt(t); if (v) { const k = sm((t - v[0] - 0.14) / 0.15); g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(30,80,160,0.16)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = (t * 120) % 8; y < H; y += 8) g.fillRect(0, y, W, 2);
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 8; const m = 70, L = 90; for (const [x, y, sx2, sy2] of [[m, 290, 1, 1], [W - m, 290, -1, 1], [m, 1180, 1, -1], [W - m, 1180, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy2 * L); g.lineTo(x, y); g.lineTo(x + sx2 * L, y); g.stroke(); }
      g.fillStyle = Math.sin(t * 9) > 0 ? '#ff2b4a' : 'rgba(255,43,74,0.4)'; g.beginPath(); g.arc(120, 338, 16, 0, 7); g.fill(); g.font = `900 40px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeText('LIVE \u2022 HACKER DEKH RAHA HAI', 150, 340); g.fillStyle = '#fff'; g.fillText('LIVE \u2022 HACKER DEKH RAHA HAI', 150, 340); g.restore(); }
    const gl = inn(t, c.click + 0.8, c.click + 1.05) || inn(t, T_OUT - 0.05, T_OUT + 0.12) ? 1 : 0; if (gl) { for (let i = 0; i < 7; i++) { const y = rnd(Math.floor(t * 30) * 7 + i) * H, h = 30 + rnd(i * 3 + Math.floor(t * 30)) * 120; g.drawImage(g.canvas, 0, y, W, h, (rnd(i + Math.floor(t * 30)) - 0.5) * 90, y, W, h); } }
  };
  const shotCanvas = document.createElement('canvas'); shotCanvas.width = W; shotCanvas.height = H; const g2 = shotCanvas.getContext('2d'); let lastT = null;
  w.r.shadowMap.autoUpdate = false;
  const v = new THREE.Vector3();
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (lastT !== t) { lastT = t; place(t); stage(t);
      const shoot = (tt) => { place(tt); if (tun(tt) !== tun(t)) place(t); };
      const a = tun(t) ? null : camAt(t), b = tun(t) ? null : camAt(t + 1 / 60), ang = a ? Math.hypot(...a.l.map((x, i) => (x - a.p[i]) - (b.l[i] - b.p[i]))) + Math.hypot(...a.p.map((x, i) => x - b.p[i])) * 0.5 : 0.04, n0 = Math.min(10, Math.max(1, Math.round(ang * 55))), // fast camera = several exposures in one frame
        close = POVS.some(([pa, pb]) => t >= pa - 0.05 && t < pb + 0.05) || (a && Math.hypot(...a.l.map((x, i) => x - a.p[i])) < 1.3), n = close ? 1 : n0; // close-ups stay sharp: no motion blur (creator's note)
      w.r.shadowMap.needsUpdate = true; w.draw(t); g2.globalAlpha = 1; g2.drawImage(w.r.domElement, 0, 0);
      for (let i = 1; i < n; i++) { shoot(t + (i / n) * (0.6 / 30)); w.shoot(); g2.globalAlpha = 1 / (i + 1); g2.drawImage(w.r.domElement, 0, 0); } g2.globalAlpha = 1; place(t);
      overlay(g2, t);
      const q = g2.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.48, H * 0.66); q.addColorStop(0, 'rgba(15,5,30,0)'); q.addColorStop(1, 'rgba(15,5,30,0.55)'); g2.fillStyle = q; g2.fillRect(0, 0, W, H); }
    ctx.drawImage(shotCanvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const heads = []; if (tun(t)) return [{ x: W / 2, y: H / 2, r: 300, inside: true }];
    for (const [k, F] of [['papa', FP], ['tum', FT], ['rohan', FR], ['priya', FPr], ['bunty', FB]]) { if (k === 'tum' && (t < hand || povAt(t))) continue; if (k !== 'papa' && k !== 'tum' && t < c.l4 + 0.5) continue; v.set(...F); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) heads.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d, who: k }); }
    return heads;
  };
}
