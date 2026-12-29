// Gyan #12 Part 2: APK hack, the answer. Same 3D New Year room as Part 1; build(project) returns draw(ctx, t, opts, timeline) -> heads on screen.
// Moments come from project.series.cues (real word times). Camera route (new for Part 2):
//   frame 0 close on the ₹50,000 DEBIT screen in Tum's hands -> pull OUT of the phone to the wide room -> swing to Rohan (wrong 1)
//   -> swing to Bunty, then the hacker's phone-camera view (wrong 3) -> low hero angle on Priya -> push onto the phone: the Airplane
//   switch flips -> arc past Priya dialling on her own phone -> close on the screen: factory reset, APK crossed out -> high wide relief shot.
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
  const thumb = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.075), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.3, map: TEX.paint(200, 300, (g) => { const sk = who('c_tum').skin; g.clearRect(0, 0, 200, 300); g.beginPath(); g.moveTo(70, 300); g.bezierCurveTo(60, 180, 40, 70, 95, 30); g.bezierCurveTo(140, 0, 175, 40, 165, 110); g.bezierCurveTo(158, 190, 150, 250, 160, 300); g.closePath(); g.fillStyle = sk; g.fill(); ink(g, 7); g.beginPath(); g.ellipse(112, 70, 30, 38, 0.2, 0, 7); g.fillStyle = 'rgba(255,235,225,0.8)'; g.fill(); g.strokeStyle = 'rgba(60,30,30,0.5)'; g.lineWidth = 3; g.stroke(); }) }));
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
  const hackScreen = (g, t, seed) => { const q = g.createLinearGradient(0, 0, 0, 1520); q.addColorStop(0, '#1b1446'); q.addColorStop(1, '#3a1650'); g.fillStyle = q; g.fillRect(0, 0, 720, 1520);
    const open = Math.floor(t * 2.6), oi = open % 20, ok = (t * 2.6) % 1;
    for (let i = 0; i < 20; i++) { const x = 60 + (i % 4) * 160, y = 640 + Math.floor(i / 4) * 160, s = i === oi ? 1 + ok * 1.2 : 1; g.save(); g.translate(x + 50, y + 50); g.scale(s, s); g.globalAlpha = i === oi ? 1 - ok * 0.6 : 1; g.fillStyle = APPS[i]; g.beginPath(); g.roundRect(-50, -50, 100, 100, 24); g.fill(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.restore(); }
    const n = 3, slide = (t * 1.9) % 1; for (let i = 0; i < n; i++) notif(g, 30, 60 + i * 162 - (i === 0 ? (1 - sm(slide * 3)) * 150 : 0), 660, n - 1 - i + Math.floor(t * 1.9) + seed);
    const on = Math.sin(t * 8) > -0.2; g.fillStyle = on ? '#d62839' : '#8c1222'; g.fillRect(0, 1380, 720, 110); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 1435, 18, 0, 7); g.fill(); g.font = `900 40px ${FONT}`; g.textAlign = 'left'; g.fillText('SCREEN SHARING: ON', 110, 1450); };
  const debit = (g, t, prog) => { g.fillStyle = 'rgba(10,0,10,0.82)'; g.fillRect(0, 0, 720, 1520); g.fillStyle = '#ff4d5e'; g.font = `900 78px ${FONT}`; g.textAlign = 'center'; g.fillText('\u20b950,000', 360, 680); g.fillText('DEBIT...', 360, 770);
    g.fillStyle = '#333'; g.fillRect(110, 840, 500, 34); g.fillStyle = '#ff4d5e'; g.fillRect(110, 840, 500 * prog, 34); g.fillStyle = '#ccc'; g.font = `600 32px ${FONT}`; g.fillText('Processing...', 360, 940); };
  const statusBar = (g, plane) => { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, 720, 54); g.fillStyle = '#fff'; g.font = `700 28px ${FONT}`; g.textAlign = 'left'; g.fillText('12:04', 26, 38); g.textAlign = 'right'; g.fillText(plane ? '\u2708  No internet' : '4G  Wi-Fi  92%', 694, 38); };
  const tile = (g, x, y, label, on, col) => { g.fillStyle = on ? col : '#3b3f4e'; g.beginPath(); g.roundRect(x, y, 300, 150, 40); g.fill(); g.fillStyle = on ? '#10131c' : '#d8dbe6'; g.font = `800 34px ${FONT}`; g.textAlign = 'left'; g.fillText(label, x + 34, y + 70); g.font = `600 26px ${FONT}`; g.fillText(on ? 'ON' : 'OFF', x + 34, y + 112); };
  const shield = (g, x, y, r, col, ok) => { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 0.7, -r * 0.8, r, -r * 0.7, r, -r * 0.6); g.bezierCurveTo(r, r * 0.3, r * 0.5, r * 0.8, 0, r); g.bezierCurveTo(-r * 0.5, r * 0.8, -r, r * 0.3, -r, -r * 0.6); g.bezierCurveTo(-r, -r * 0.7, -r * 0.7, -r * 0.8, 0, -r); g.fillStyle = col; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = r * 0.16; g.lineCap = 'round'; g.beginPath(); if (ok) { g.moveTo(-r * 0.4, 0); g.lineTo(-r * 0.08, r * 0.32); g.lineTo(r * 0.45, -r * 0.3); } g.stroke(); g.restore(); };
  const drawScreen = (t) => {
    const g = SC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic'; g.lineCap = 'butt';
    let gl = 0;
    if (t < c.restart || inn(t, c.l4, c.airplane)) { hackScreen(g, t, 0); debit(g, t, 0.82 + Math.sin(t * 3) * 0.04); statusBar(g, false); gl = rnd(Math.floor(t * 7)) > 0.8 ? 0.7 : 0; }
    else if (t < c.virus) { // restarting: black, logo, spinner
      g.fillStyle = '#05050a'; g.fillRect(0, 0, 720, 1520); g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(360, 760, 80, t * 7, t * 7 + 4.2); g.stroke();
      g.fillStyle = '#aaa'; g.font = `700 40px ${FONT}`; g.textAlign = 'center'; g.fillText('Restarting...', 360, 930); }
    else if (t < c.l3) { hackScreen(g, t, 3); statusBar(g, false); g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(60, 560, 600, 64, 32); g.fill(); g.fillStyle = '#16161e'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('PHONE ABHI BHI ONLINE!', 360, 604); gl = t < c.virus + 0.25 ? 1 : (rnd(Math.floor(t * 7)) > 0.8 ? 0.7 : 0); }
    else if (t < c.l4) { // the bank app: Change PIN; the hacker sees every digit
      g.fillStyle = '#f3f5fb'; g.fillRect(0, 0, 720, 1520); g.fillStyle = '#1f5fbf'; g.fillRect(0, 0, 720, 230); statusBar(g, false); g.fillStyle = '#fff'; g.font = `900 52px ${FONT}`; g.textAlign = 'left'; g.fillText('MyBank', 40, 150); g.font = `600 30px ${FONT}`; g.fillText('Change PIN', 40, 200);
      const typed = Math.floor(cl((t - c.hacker + 0.6) / (c.pin + 0.4 - c.hacker + 0.6)) * 4); g.fillStyle = '#16161e'; g.font = `700 36px ${FONT}`; g.textAlign = 'center'; g.fillText('Naya PIN daalo', 360, 330);
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(225 + i * 90, 410, 22, 0, 7); g.fillStyle = i < typed ? '#1f5fbf' : '#cfd5e6'; g.fill(); }
      for (let i = 0; i < 12; i++) { const x = 130 + (i % 3) * 230, y = 560 + Math.floor(i / 3) * 190, lab = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '\u232b'][i], hit = typed > 0 && i === [3, 7, 1, 8][(typed - 1) % 4] && (t * 4) % 1 < 0.5; g.fillStyle = hit ? '#bcd0ff' : '#fff'; g.beginPath(); g.arc(x, y, 76, 0, 7); g.fill(); g.strokeStyle = '#d5dae8'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#16161e'; g.font = `700 60px ${FONT}`; g.fillText(lab, x, y + 22); }
      const on = Math.sin(t * 8) > -0.2; g.fillStyle = on ? '#d62839' : '#8c1222'; g.fillRect(0, 1380, 720, 110); g.fillStyle = '#fff'; g.font = `900 38px ${FONT}`; g.textAlign = 'center'; g.fillText('SCREEN SHARING: ON', 360, 1450); gl = rnd(Math.floor(t * 7)) > 0.85 ? 0.5 : 0; }
    else if (t < c.on + 0.55) { // quick settings pulled down, Airplane Mode flips ON
      hackScreen(g, t, 5); debit(g, t, 0.85); const k = ramp(t, c.airplane, 0.35); g.fillStyle = `rgba(20,22,32,${0.96 * k})`; g.fillRect(0, 0, 720, 1520 * k);
      if (k > 0.5) { const on = t >= c.on; statusBar(g, on); tile(g, 40, 170, 'Wi-Fi', !on, '#7fb8ff'); tile(g, 380, 170, 'Mobile data', !on, '#7fb8ff'); tile(g, 40, 350, 'Airplane', on, '#ffb703'); tile(g, 380, 350, 'Bluetooth', false, '#7fb8ff');
        if (on) { g.strokeStyle = `rgba(255,183,3,${1 - ramp(t, c.on, 0.5)})`; g.lineWidth = 10; g.beginPath(); g.roundRect(40 - 20 * ramp(t, c.on, 0.5), 350 - 20 * ramp(t, c.on, 0.5), 300 + 40 * ramp(t, c.on, 0.5), 150 + 40 * ramp(t, c.on, 0.5), 50); g.stroke(); } }
      gl = inn(t, c.on, c.on + 0.4) ? 1 : 0; }
    else if (t < c.l6) { // calm: offline, the debit failed
      g.fillStyle = '#12161f'; g.fillRect(0, 0, 720, 1520); statusBar(g, true); g.fillStyle = '#ffb703'; g.font = `900 120px ${FONT}`; g.textAlign = 'center'; g.fillText('\u2708', 360, 420);
      g.fillStyle = '#fff'; g.font = `900 52px ${FONT}`; g.fillText('Airplane Mode ON', 360, 520); g.fillStyle = '#7ee08a'; g.font = `800 40px ${FONT}`; g.fillText('Hacker disconnected', 360, 600);
      g.fillStyle = '#1e2533'; g.beginPath(); g.roundRect(70, 720, 580, 240, 30); g.fill(); g.fillStyle = '#8a93a8'; g.font = `800 64px ${FONT}`; g.fillText('\u20b950,000', 360, 820); g.strokeStyle = '#ff4d5e'; g.lineWidth = 8; g.beginPath(); g.moveTo(170, 800); g.lineTo(550, 800); g.stroke();
      g.fillStyle = '#7ee08a'; g.font = `900 46px ${FONT}`; g.fillText('DEBIT FAILED', 360, 910); }
    else if (t < c.apk) { // later: factory reset
      g.fillStyle = '#0f1420'; g.fillRect(0, 0, 720, 1520); g.strokeStyle = '#7fb8ff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(360, 560, 120, -Math.PI / 2 + t * 4, -Math.PI / 2 + t * 4 + 4.4); g.stroke();
      g.fillStyle = '#fff'; g.font = `900 50px ${FONT}`; g.textAlign = 'center'; g.fillText('Factory reset', 360, 800); const k = cl((t - c.reset + 0.3) / (c.apk - c.reset + 0.3)); g.fillStyle = '#2b3245'; g.fillRect(110, 860, 500, 30); g.fillStyle = '#7fb8ff'; g.fillRect(110, 860, 500 * k, 30); g.fillStyle = '#aab3c8'; g.font = `600 32px ${FONT}`; g.fillText(`Saaf ho raha hai... ${Math.round(k * 100)}%`, 360, 950); }
    else if (t < c.l7) { // never open an unknown APK
      g.fillStyle = '#e9e0d4'; g.fillRect(0, 0, 720, 1520); const k = ramp(t, c.apk, 0.3);
      g.fillStyle = '#d62839'; g.beginPath(); g.roundRect(210, 420, 300, 300, 44); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(345, 420, 30, 300); g.fillRect(210, 555, 300, 30); g.fillStyle = '#fff'; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.fillText('APK', 360, 800);
      g.fillStyle = '#16161e'; g.font = `800 40px ${FONT}`; g.fillText('Happy_New_Year.apk', 360, 880);
      g.save(); g.translate(360, 600); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k; g.strokeStyle = '#d62839'; g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-176, -176); g.lineTo(176, 176); g.stroke(); g.restore();
    }
    else { // safe
      const q = g.createLinearGradient(0, 0, 0, 1520); q.addColorStop(0, '#0f5132'); q.addColorStop(1, '#1b7a4b'); g.fillStyle = q; g.fillRect(0, 0, 720, 1520); shield(g, 360, 620, 170 * (1 + Math.sin(t * 3) * 0.03), '#2bb673', true);
      g.fillStyle = '#fff'; g.font = `900 72px ${FONT}`; g.textAlign = 'center'; g.fillText('SAFE!', 360, 900); g.font = `700 38px ${FONT}`; g.fillText('Account bach gaya', 360, 970); }
    glitch(g, gl, Math.floor(t * 24));
  };

  // ================= Priya's own phone (the second phone) =================
  const P2 = document.createElement('canvas'); P2.width = 360; P2.height = 760; const p2tex = new THREE.CanvasTexture(P2); p2tex.colorSpace = THREE.SRGBColorSpace;
  const phone2 = new THREE.Group(); S.add(phone2); const b2 = new THREE.Mesh(new THREE.BoxGeometry(SW + 0.008, SHh + 0.012, 0.009), new THREE.MeshLambertMaterial({ color: '#e8e2d6' })); b2.position.z = -0.0047; phone2.add(b2); w.ink(b2.geometry, b2, 2.2);
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHh), new THREE.MeshBasicMaterial({ map: p2tex })); s2.position.z = 0.0002; phone2.add(s2);
  const drawP2 = (t) => { const g = P2.getContext('2d'), help = t >= c.n1930 - 0.1; g.fillStyle = help ? '#5a1a1a' : '#0c3d2e'; g.fillRect(0, 0, 360, 760);
    g.fillStyle = '#fff'; g.font = `700 26px ${FONT}`; g.textAlign = 'center'; g.fillText('Calling...', 180, 120); g.font = `900 ${help ? 88 : 46}px ${FONT}`; g.fillText(help ? '1930' : 'BANK', 180, help ? 240 : 220); g.font = `700 26px ${FONT}`; g.fillText(help ? 'Cyber Crime Helpline' : 'Customer Care', 180, help ? 290 : 270);
    for (let i = 0; i < 3; i++) { const ph = ((t * 1.2) + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${(1 - ph) * 0.7})`; g.lineWidth = 5; g.beginPath(); g.arc(180, 470, 50 + ph * 90, 0, 7); g.stroke(); }
    g.fillStyle = '#2bb673'; g.beginPath(); g.arc(180, 470, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `900 50px ${FONT}`; g.fillText('\u260e', 180, 488); g.fillStyle = '#e63946'; g.beginPath(); g.arc(180, 660, 44, 0, 7); g.fill(); p2tex.needsUpdate = true; };

  // ================= people =================
  const papa = who('c_papa'), tum = who('c_tum'), rohan = who('c_rohan'), priya = who('c_priya'), bunty = who('c_bunty');
  const POS = { papa: [-0.55, 0, -1.2], tum: [0.15, 0, 0.1], rohan: [-0.73, 0, -0.66], priya: [0.08, 0, -1.12], bunty: [0.9, 0, -0.42] };
  const face = (k, y = 1.54) => [POS[k][0], y, POS[k][2]], FP = face('papa'), FT = face('tum'), FR = face('rohan'), FPr = face('priya', 1.49), FB = face('bunty', 1.15);
  const POVS = [[c.hacker - 0.15, c.l4 - 0.05, 'bunty', FB]];
  const povAt = (t) => POVS.find(([a, b]) => t >= a + 0.14 && t < b - 0.14);
  const safe = (t) => t > c.kat - 0.3, late = (t) => t > c.l7 - 0.3;
  w.person(papa, ...POS.papa, (t) => ({ ...life(t, 5), expr: late(t) ? 'laugh' : safe(t) ? 'happy' : 'scared', arm: safe(t) ? (late(t) ? 'shrug' : 'down') : 'head', facing: 1, lookX: safe(t) ? 0.8 : 0.5, talk: 0 }), 0xf6dcc8);
  w.person(tum, ...POS.tum, (t) => ({ ...life(t, 1), hide: !!povAt(t), expr: late(t) ? 'laugh' : safe(t) ? 'happy' : t > c.on - 0.1 ? 'shocked' : 'scared', arm: 'type', view: late(t) ? 'front' : 'three', facing: 1, lookY: inn(t, c.airplane, c.kat) || inn(t, c.l6, c.l7) ? 1 : 0, lookX: inn(t, c.l2, c.l4) ? -0.6 : 0 }), 0xf6d6cc);
  w.person(rohan, ...POS.rohan, (t) => { const me = inn(t, c.l2 - 0.2, c.l3); return { ...life(t, 2), expr: late(t) ? 'happy' : me ? (t < c.galat1 ? 'smug' : 'sad') : 'shocked', arm: me ? (t < c.galat1 ? 'point' : 'shrug') : t < c.kat ? 'head' : 'down', facing: 1, lookX: 0.7 }; }, 0xffe2cc);
  w.person(priya, ...POS.priya, (t) => { const me = inn(t, c.l4 - 0.2, c.l6), call = inn(t, c.doosre - 0.3, c.l6); return { ...life(t, 3), expr: late(t) ? 'laugh' : me ? (t < c.kat ? 'smug' : 'happy') : 'neutral', talk: talk('PRIYA', t), arm: call ? 'type' : me ? (inn(t, c.two - 0.1, c.kat) ? 'point' : 'down') : 'down', facing: 1, lookY: call ? 1 : 0.3 }; }, 0xf3d6d0);
  w.person(bunty, ...POS.bunty, (t) => { const me = inn(t, c.l3 - 0.2, c.l4); return { ...life(t, 4), expr: late(t) ? 'happy' : me ? (t < c.galat3 ? 'smug' : 'sad') : 'shocked', arm: me ? (t < c.galat3 ? 'point' : 'shrug') : t < c.kat ? 'head' : 'down', facing: -1, lookX: -0.7 }; }, 0xffe0c8);

  // Tum's phone, a little towards the camera; Priya's phone in her hands
  const phoneAt = (t, cam, h = POS.tum, y = 1.08) => { const d = norm([cam[0] - h[0], 0, cam[2] - h[2]]), r = [d[2], 0, -d[0]]; return add(add([h[0], y, h[2]], d, 0.085), r, 0.05); };
  const FRONT = add(POS.tum, [0.25, 1.3, 2]), phT = (t) => phoneAt(t, FRONT), p2At = (t) => phoneAt(t, [0.75, 1.3, 0.4], POS.priya, 1.12);
  const dirOut = norm([0.28, 0.32, 1]), povP = (t) => add(phT(t), [0, 0.05, 0]);
  const HIGH = [0.1, 0.9, -0.6], REF2 = [0.8, 0.92, 0.62]; // REF2: where the airplane close-up looks from
  // ---- camera keys: [time, position, target, screen y of the target, fov, roll]; each value may be a function of t ----
  const K = [
    [0, (t) => add(phT(t), norm([0.15, 0.2, 1]), 0.78), (t) => add(phT(t), [0, 0.2, 0]), 1020, 50, 0.03],
    [1.0, (t) => add(phT(t), norm([0.18, 0.2, 1]), 0.72), (t) => add(phT(t), [0, 0.2, 0]), 1020, 50, -0.02],
    [1.7, (t) => add(phT(t), dirOut, 0.75), (t) => add(phT(t), [0, 0.3, 0]), 1000, 60, 0.02],
    [c.l2 - 0.35, [0.35, 1.62, 2.75], [0.0, 1.3, -0.6], 820, 58, -0.01],
    [c.l2 + 0.05, [-0.32, 1.52, 0.6], FR, 700, 48, 0.01],
    [c.galat1 + 0.05, [-0.36, 1.53, 0.45], FR, 700, 46, -0.02],
    [c.l3 - 0.3, [-0.4, 1.54, 0.38], FR, 700, 45, 0],
    [c.l3 + 0.1, [0.72, 1.28, 0.72], FB, 760, 48, 0.02],
    [c.galat3 + 0.05, [0.75, 1.27, 0.58], FB, 760, 46, -0.01],
  ];
  for (const [a, b, , F] of POVS) { K.push([a, [0.76, 1.26, 0.52], FB, 760, 46, 0]); K.push([a + 0.28, povP, F, 760, 72, 0.12]); K.push([b - 0.28, (t) => add(povP(t), [0, 0.02, 0]), F, 780, 70, 0.08]); }
  K.push([c.l4 + 0.15, [0.85, 0.9, 0.75], FPr, 640, 38, 0.03], [c.airplane - 0.25, [0.8, 0.92, 0.62], FPr, 640, 36, -0.02],
    [c.airplane + 0.25, (t) => add(phoneAt(t, [0.8, 0.92, 0.62]), norm([0.6, -0.15, 0.6]), 0.22), (t) => phoneAt(t, [0.8, 0.92, 0.62]), 960, 54, 0],
    [c.kat - 0.25, (t) => add(phoneAt(t, [0.8, 0.92, 0.62]), norm([0.6, -0.1, 0.6]), 0.19), (t) => phoneAt(t, [0.8, 0.92, 0.62]), 960, 54, 0.01],
    [c.l5 - 0.05, [0.7, 1.45, 1.7], mixv(FT, FP, 0.45), 760, 50, -0.01],
    [c.doosre + 0.5, [0.75, 1.3, -0.2], add(FPr, [0, -0.25, 0]), 820, 48, 0.02],
    [c.n1930 - 0.2, [-0.3, 1.3, -0.3], add(FPr, [0, -0.3, 0]), 840, 46, -0.02],
    [c.n1930 + 0.25, (t) => add(p2At(t), [0.1, 0.06, 0.32]), p2At, 960, 50, 0],
    [c.report + 0.4, (t) => add(p2At(t), [0.08, 0.05, 0.27]), p2At, 960, 50, 0.01],
    [c.l6 - 0.1, [0.95, 2.0, 0.7], add(FT, [0, -0.3, 0]), 900, 54, 0],
    [c.l6 + 0.45, (t) => add(phT(t), dirOut, 0.2), phT, 960, 54, 0],
    [c.l7 - 0.3, (t) => add(phT(t), dirOut, 0.17), phT, 960, 54, -0.01],
    [c.l7 + 0.9, [0.95, 2.75, 2.85], HIGH, 980, 62, 0.03], [c.follow, [0.55, 2.55, 2.5], HIGH, 980, 60, -0.02], [c.card + 0.5, [0.45, 2.3, 2.3], HIGH, 980, 58, 0.01]);
  K.sort((a, b) => a[0] - b[0]);
  const camAt = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sm((t - a[0]) / (b[0] - a[0])), V = (x) => val(x, t);
    return { p: mixv(V(a[1]), V(b[1]), k), l: mixv(V(a[2]), V(b[2]), k), y: mix(V(a[3]), V(b[3]), k), f: mix(V(a[4]), V(b[4]), k), r: mix(V(a[5]), V(b[5]), k) }; };
  const place = (t) => { const C = w.cam; C.up.set(0, 1, 0);
    const q = camAt(t), shake = 0.005 + (t < c.on ? 0.003 : 0); C.position.set(q.p[0] + Math.sin(t * 1.3) * shake, q.p[1] + Math.sin(t * 1.9) * shake, q.p[2] + Math.sin(t * 1.1) * shake * 0.5); C.lookAt(...q.l); C.rotateZ(q.r); C.fov = q.f; C.setViewOffset(W, H, 0, 960 - q.y, W, H); C.updateMatrixWorld(); };

  // ---- things that move ----
  const stage = (t) => {
    drawScreen(t); stex.needsUpdate = true; drawTV(t); fireworks(t); drawP2(t);
    for (const [i, f] of flags.entries()) f.rotation.x = Math.sin(t * 2.1 + i * 0.7) * 0.18;
    bulbs.forEach((b, i) => { b.material.opacity = 0.45 + 0.5 * Math.abs(Math.sin(t * 2.4 + i * 1.7)); });
    for (const b of balloons) { b.m.position.y = b.y + Math.sin(t * 1.4 + b.s) * 0.025; b.m.rotation.z = Math.sin(t * 1.1 + b.s * 2) * 0.08; }
    flames.forEach((f, i) => { const s = 0.06 + Math.sin(t * 23 + i * 3) * 0.008; f.scale.set(s, s * 1.3, 1); });
    const cam = [w.cam.position.x, w.cam.position.y, w.cam.position.z], P0 = phoneAt(t, cam), P = Math.hypot(...P0.map((v, i) => v - cam[i])) > 0.75 ? P0 : inn(t, c.airplane - 0.3, c.l5) ? phoneAt(t, REF2) : phT(t), closeCam = Math.hypot(...P.map((v, i) => v - cam[i]));
    phone.position.set(...P); phone.quaternion.copy(w.cam.quaternion); if (closeCam > 0.6) phone.rotateX(-0.18);
    phone.visible = !povAt(t) && closeCam > 0.06;
    const press = ramp(t, c.on - 0.25, 0.2) * (1 - ramp(t, c.on + 0.1, 0.25)); thumb.visible = inn(t, c.airplane + 0.1, c.on + 0.6);
    thumb.scale.setScalar(0.7); thumb.position.set(sx(150), sy(420) + 0.004 - (1 - press) * 0.014, 0.004 + (1 - press) * 0.008); thumb.rotation.z = 0.3;
    const Q = p2At(t); phone2.position.set(...Q); phone2.quaternion.copy(w.cam.quaternion); phone2.rotateX(-0.12); phone2.visible = inn(t, c.doosre - 0.3, c.l6);
    phoneLight.position.set(P[0], P[1] + 0.05, P[2] + 0.12); phoneLight.intensity = safe(t) ? 1.2 : 2.2 + Math.sin(t * 10) * 0.8; phoneLight.color.set(!safe(t) && Math.sin(t * 5) > 0.3 ? '#ff4d6d' : safe(t) ? '#9dffb0' : '#7fb8ff');
    room.key.intensity = 24 + (safe(t) ? 4 * ramp(t, c.kat - 0.3, 1) : Math.sin(t * 9) * 2);
  };

  // ---- 2D on top: the hacker's view through the phone camera ----
  const overlay = (g, t) => {
    const v = povAt(t); if (v) { const k = sm((t - v[0] - 0.14) / 0.15); g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(30,80,160,0.16)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = (t * 120) % 8; y < H; y += 8) g.fillRect(0, y, W, 2);
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 8; const m = 70, L = 90; for (const [x, y, sx2, sy2] of [[m, 290, 1, 1], [W - m, 290, -1, 1], [m, 1180, 1, -1], [W - m, 1180, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy2 * L); g.lineTo(x, y); g.lineTo(x + sx2 * L, y); g.stroke(); }
      g.fillStyle = Math.sin(t * 9) > 0 ? '#ff2b4a' : 'rgba(255,43,74,0.4)'; g.beginPath(); g.arc(120, 338, 16, 0, 7); g.fill(); g.font = `900 40px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeText('LIVE \u2022 HACKER DEKH RAHA HAI', 150, 340); g.fillStyle = '#fff'; g.fillText('LIVE \u2022 HACKER DEKH RAHA HAI', 150, 340);
      g.font = `900 46px ${FONT}`; g.textAlign = 'center'; const pin = ['7', '73', '731', '7319'][Math.min(3, Math.floor(cl((t - c.hacker + 0.6) / (c.pin + 0.4 - c.hacker + 0.6)) * 4) - 1)] || ''; if (pin) { g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.roundRect(W / 2 - 230, 400, 460, 80, 20); g.fill(); g.fillStyle = '#ff4d5e'; g.fillText(`NAYA PIN: ${pin}`, W / 2, 442); } g.restore(); }
    const gl = inn(t, c.on, c.on + 0.18) ? 1 : 0; if (gl) { for (let i = 0; i < 7; i++) { const y = rnd(Math.floor(t * 30) * 7 + i) * H, h = 30 + rnd(i * 3 + Math.floor(t * 30)) * 120; g.drawImage(g.canvas, 0, y, W, h, (rnd(i + Math.floor(t * 30)) - 0.5) * 90, y, W, h); } }
  };
  const shotCanvas = document.createElement('canvas'); shotCanvas.width = W; shotCanvas.height = H; const g2 = shotCanvas.getContext('2d'); let lastT = null;
  w.r.shadowMap.autoUpdate = false;
  const v = new THREE.Vector3();
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (lastT !== t) { lastT = t; place(t); stage(t);
      const a = camAt(t), b = camAt(t + 1 / 60), ang = Math.hypot(...a.l.map((x, i) => (x - a.p[i]) - (b.l[i] - b.p[i]))) + Math.hypot(...a.p.map((x, i) => x - b.p[i])) * 0.5, n0 = Math.min(10, Math.max(1, Math.round(ang * 55))), // fast camera = several exposures in one frame
        close = POVS.some(([pa, pb]) => t >= pa - 0.05 && t < pb + 0.05) || Math.hypot(...a.l.map((x, i) => x - a.p[i])) < 1.3, n = close ? 1 : n0; // close-ups stay sharp: no motion blur (creator's note)
      w.r.shadowMap.needsUpdate = true; w.draw(t); g2.globalAlpha = 1; g2.drawImage(w.r.domElement, 0, 0);
      for (let i = 1; i < n; i++) { place(t + (i / n) * (0.6 / 30)); w.shoot(); g2.globalAlpha = 1 / (i + 1); g2.drawImage(w.r.domElement, 0, 0); } g2.globalAlpha = 1; place(t);
      overlay(g2, t);
      const q = g2.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.48, H * 0.66); q.addColorStop(0, 'rgba(15,5,30,0)'); q.addColorStop(1, 'rgba(15,5,30,0.55)'); g2.fillStyle = q; g2.fillRect(0, 0, W, H); }
    ctx.drawImage(shotCanvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const heads = [];
    for (const [k, F] of [['papa', FP], ['tum', FT], ['rohan', FR], ['priya', FPr], ['bunty', FB]]) { if (k === 'tum' && povAt(t)) continue; v.set(...F); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) heads.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d, who: k }); }
    return heads;
  };
}
