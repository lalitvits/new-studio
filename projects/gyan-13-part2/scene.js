// Gyan #13 Part 2: the night gali of Part 1 (one 3D scene). build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (for the QA).
// Moments come from project.series.cues (real word times). Units: metres, y up, the scooty drives towards -z; the bend (right) is at z = -20.
// One ride: hook -> race into the wall -> time rewinds -> horn and kick -> brake and stop at Priya's gate -> the dogs sit, sniff, walk off -> tap, clinic.
// Seamless loop: from "jo" (c.jo) the video plays the seconds BEFORE frame 0 (T = t - end, negative), entered through the phone screen.
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { atmosphere, dust } from '../../js/world3d/look.js';
import { suvBody } from '../../js/world3d/car.js';
import { Scooty } from '../../js/world3d/scooty.js';
import { Dog, DOGS } from '../../js/world3d/dog.js';
import { Limb, ball, flat, loft } from '../../js/world3d/toon.js';
import { holdFromBelow } from '../../js/draw/grip.js';
import { WaterStream, WaterPuddle, WaterSplash } from '../../js/fx/index.js';


const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const track = (keys, ease = sm) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t < b) return mix(va, vb, ease((t - a) / Math.max(1e-3, b - a))); } return keys[keys.length - 1][1]; };
const lin = (x) => cl(x), HW = 2.9, ZB = -20;

function facade(k) { // one 8 x 9 m stretch of old city houses, painted (two houses of 4 m)
  return TEX.paint(1024, 1152, (g) => { const M = 128, walls = ['#7f8fc4', '#c98f6a', '#8fb09a', '#c9b27a', '#b9798a', '#7aa6b8', '#a894c0', '#cfc0a6'];
    for (let h = 0; h < 2; h++) { const X = h * 512, base = walls[(k * 2 + h * 3) % 8], r = (i) => rnd(k * 31 + h * 7 + i), Y = (m) => 1152 - m * M; g.fillStyle = base; g.fillRect(X, 0, 512, 1152);
      for (let i = 0; i < 26; i++) { const x = X + r(i) * 512, y = r(i + 40) * 1152, q = g.createRadialGradient(x, y, 0, x, y, 40 + r(i + 80) * 90); q.addColorStop(0, i % 3 ? 'rgba(25,15,45,0.20)' : 'rgba(255,240,215,0.16)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(X, 0, 512, 1152); }
      g.fillStyle = 'rgba(30,18,40,0.42)'; g.fillRect(X, Y(0.7), 512, 90); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(X, Y(3.35), 512, 34); g.fillStyle = 'rgba(20,10,30,0.4)'; g.fillRect(X, Y(3.08), 512, 6); // plinth, floor band
      for (let i = 0; i < 5; i++) { const x = X + 30 + r(i + 9) * 450; const q = g.createLinearGradient(0, Y(3.05), 0, Y(1.4)); q.addColorStop(0, 'rgba(20,12,35,0.35)'); q.addColorStop(1, 'rgba(20,12,35,0)'); g.fillStyle = q; g.fillRect(x, Y(3.05), 10 + r(i) * 14, 220); }
      const frame = (x, y, w2, h2, col) => { g.fillStyle = '#1d1024'; g.fillRect(x - 5, y - 5, w2 + 10, h2 + 10); g.fillStyle = col; g.fillRect(x, y, w2, h2); };
      const win = (x, y, w2, h2, lit) => { frame(x - 12, y - 12, w2 + 24, h2 + 24, '#5a4038'); const q = g.createLinearGradient(0, y, 0, y + h2); q.addColorStop(0, lit ? '#ffd98a' : '#1c2448'); q.addColorStop(1, lit ? '#e8953f' : '#2f3a68'); g.fillStyle = q; g.fillRect(x, y, w2, h2); if (lit) { g.fillStyle = 'rgba(150,50,40,0.55)'; g.fillRect(x, y, w2 * 0.24, h2); g.fillRect(x + w2 * 0.76, y, w2 * 0.24, h2); } g.fillStyle = '#2a1c26'; for (let i = 1; i < 6; i++) g.fillRect(x + (w2 * i) / 6 - 2, y, 4, h2); for (let i = 1; i < 4; i++) g.fillRect(x, y + (h2 * i) / 4 - 2, w2, 4); };
      const kind = Math.floor(r(3) * 3);
      if (kind === 0) { frame(X + 70, Y(2.5), 250, 2.35 * M, '#6d7687'); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.25)'; g.fillRect(X + 70, Y(2.5) + i * 11.6, 250, 5); } g.fillStyle = '#c23a34'; g.fillRect(X + 50, Y(3.0), 290, 56); g.fillStyle = '#ffe9a8'; g.font = '900 40px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText(['CHAI POINT', 'MOBILE SHOP', 'TAILOR'][k % 3], X + 195, Y(2.67)); win(X + 385, Y(2.2), 86, 120, r(5) > 0.6); }
      else { const dx = kind === 1 ? 60 : 330; frame(X + dx, Y(2.3), 130, 2.15 * M, ['#2f6f73', '#7a3b2c', '#3b5a8c'][(k + h) % 3]); g.strokeStyle = 'rgba(10,5,20,0.55)'; g.lineWidth = 5; for (const [a, b] of [[10, 12], [70, 12], [10, 145], [70, 145]]) g.strokeRect(X + dx + a, Y(2.3) + b, 50, 112); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(X + dx + 116, Y(1.2), 7, 0, 7); g.fill(); win(X + (kind === 1 ? 270 : 70), Y(2.3), 170, 140, r(6) > 0.5); }
      for (let f = 0; f < 2; f++) { const y = Y(5.4 + f * 2.8); win(X + 60, y, 130, 170, r(11 + f) > 0.72); win(X + 310, y, 130, 170, r(14 + f) > 0.66); }
      g.fillStyle = ['#f0d34a', '#e86a8a', '#6fd0e0'][(k + h) % 3]; g.save(); g.translate(X + 215, Y(1.75)); g.rotate(-0.04); g.fillRect(0, 0, 46, 62); g.fillStyle = 'rgba(20,10,30,0.7)'; for (let i = 0; i < 4; i++) g.fillRect(6, 10 + i * 13, 34, 5); g.restore();
      g.fillStyle = 'rgba(40,28,50,0.9)'; g.fillRect(X + 500, 0, 12, 1152); g.fillStyle = 'rgba(220,220,235,0.35)'; g.fillRect(X + 478, 0, 9, 1152); } }); }

export async function build(p) {
  const c = p.series.cues, END = c.end, JO = c.jo, who = (id) => p.characters.find((x) => x.id === id), Q = p.series.previewScale || 1, w = new World(W * Q, H * Q, { mood: 'night', env: 'night', exposure: 1, dof: { aperture: 0.34, max: 18 * Q }, ...(p.series.cinema || {}) }), S = w.scene;
  let env = null, rate = 60, tl = null, vt = 0; // vt = video time, for the voice
  const talk = (name) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && vt >= l.start - 0.05 && vt < l.end + 0.1); return L ? cl((env[Math.round(vt * rate)] || 0) * 1.7) : 0; };
  const life = (t, s) => ({ blink: (((t + 9) * 0.31 + s * 0.37) % 1) < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  const loopT = (t) => (t >= JO ? t - END : t);

  // ---- the story over time ----
  const RW = [c.l3 - 0.28, c.l3 + 0.1], WALL = -21.2, STOP = -1.2, HIT = c.deewar + 0.12, ST = c.rok + 0.3; // rewind; where the race ends; where he stops; the freeze; standing still
  const V = track([[0, 5.6], [c.full, 5.6], [c.galat2, 8], [c.utna, 14], [HIT - 0.25, 14], [HIT, 0], [RW[1] - 0.02, 0], [RW[1], 5.4], [c.pair - 0.15, 5.4], [c.pair, 1.6], [c.l4 - 0.1, 1.6], [c.l4 + 0.1, 0.8], [c.race4 - 0.25, 0.8], [c.race4, 5.4], [c.speed + 0.1, 5.4], [c.gaadi, 2.6], [ST, 0], [99, 0]]);
  const N = Math.ceil((END + 1) * 60), dist = [], gait = [], bk = []; for (let i = 0, d = 0, g = 0, b = 0; i <= N; i++) { const t = i / 60, v = V(t), slow = inn(t, HIT, RW[1]) ? 0 : v < 2 && t < ST ? 0.45 : 1; dist.push(d); gait.push(g); bk.push(b); d += v / 60; g += (v < 0.02 ? 0 : 1.2 + Math.min(v, 9) * 2) / 60; b += slow / 60; }
  const lerpA = (a, t) => { if (t < 0) return a[0] + t * 60 * (a[1] - a[0]); const x = Math.min(N - 1, t * 60), i = Math.floor(x); return mix(a[i], a[i + 1], x - i); };
  const Z0 = WALL + lerpA(dist, RW[0]), Z2 = STOP + lerpA(dist, 98);
  const Z = (t) => (t < RW[0] ? Z0 - lerpA(dist, t) : t < RW[1] ? mix(WALL, Z2 - lerpA(dist, RW[1]), sm((t - RW[0]) / (RW[1] - RW[0]))) : Z2 - lerpA(dist, t));
  const wob = (t) => (inn(t, c.pair - 0.3, c.l4 + 0.1) ? Math.sin((t - c.pair + 0.3) * 6.5) * 0.12 * ramp(t, c.pair - 0.3, 0.3) * (1 - ramp(t, c.l4 - 0.2, 0.3)) : 0) + (inn(t, HIT - 0.3, RW[1]) ? 0.13 * ramp(t, HIT - 0.3, 0.3) * (1 - ramp(t, RW[0], 0.3)) : 0);
  const X = (t) => (t < c.full ? Math.sin(t * 1.3) * 0.12 : 0) * (1 - ramp(t, c.l2, c.full - c.l2)) + wob(t) * 0.4;
  const kick = (t) => (inn(t, c.laat - 0.1, c.l4 + 0.05) ? (t < c.pair - 0.1 ? Math.max(0, Math.sin((t - c.laat + 0.1) * 6.2)) ** 0.7 : mix(0.86, 1, 0.5 + 0.5 * Math.sin(t * 9)) * ramp(t, c.pair - 0.1, 0.2)) * (1 - ramp(t, c.l4 - 0.2, 0.2)) : 0);
  const braking = (t) => (inn(t, c.speed - 0.05, c.l6) ? ramp(t, c.speed - 0.05, 0.25) : inn(t, HIT - 0.3, RW[0]) ? 1 : 0), gas = (t) => (inn(t, c.full - 0.1, HIT - 0.3) ? ramp(t, c.full - 0.05, 0.3) : inn(t, c.race4 - 0.4, c.race4 + 0.7) ? 1 - ramp(t, c.race4 + 0.12, 0.3) : 0), horn = (t) => (inn(t, c.horn - 0.05, c.laat) ? (Math.sin((t - c.horn) * 22) > -0.2 ? 1 : 0.2) : 0);
  const kmh = (t) => (inn(t, c.full - 0.2, HIT) ? mix(28, 62, ramp(t, c.full, c.galat2 + 0.1 - c.full)) : inn(t, HIT, RW[1]) ? 0 : t >= c.race4 - 0.3 ? 28 * cl(V(t) / 5.4) : 28 + Math.sin(t * 3));

  // ---- the gali ----
  atmosphere(w, { preset: 'night', near: 9, far: 60, sunDisc: false, sunPower: 1.25, fill: 1.5, fog: '#262a58', dir: [0.35, 0.75, -0.4] });
  const mist = dust(w, { n: 130, box: [[-3, 0.2, -26], [3, 4, 84]], size: 0.05, color: 0xffd9a0, opacity: 0.45 });
  const road = TEX.paint(512, 1024, (g) => { g.fillStyle = '#4d4c5e'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(10,5,25,0.13)'; g.fillRect(rnd(i) * 512, rnd(i + 9) * 1024, 3, 3); } for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(28,24,44,0.5)'; g.beginPath(); g.ellipse(80 + rnd(i) * 350, rnd(i + 5) * 1024, 40 + rnd(i + 2) * 50, 28 + rnd(i + 3) * 40, rnd(i), 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(15,8,30,0.6)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { let x = rnd(i + 20) * 512, y = rnd(i + 30) * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 7 + k) - 0.5) * 70; y += 26; g.lineTo(x, y); } g.stroke(); } g.beginPath(); g.arc(300, 520, 46, 0, 7); g.fillStyle = '#35343f'; g.fill(); g.strokeStyle = '#1d1024'; g.lineWidth = 6; g.stroke(); for (let i = -3; i < 4; i++) { g.lineWidth = 3; g.beginPath(); g.moveTo(300 - 36, 520 + i * 11); g.lineTo(300 + 36, 520 + i * 11); g.stroke(); } });
  const gz = (len, zc, wd = HW * 2, xc = 0) => { const tx = road.clone(); tx.repeat.set(wd / 5.8, len / 11); tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, len), new THREE.MeshLambertMaterial({ map: tx })); m.rotation.x = -Math.PI / 2; m.position.set(xc, 0, zc); S.add(m); };
  gz(150, 49.4); gz(5.6, -22.8, 24, 14.9);
  const fT = [0, 1, 2, 3, 4, 5].map(facade), fM = fT.map((q) => new THREE.MeshLambertMaterial({ map: q, emissive: '#ffffff', emissiveMap: q, emissiveIntensity: 0.12 })), chunks = [], lamps = [];
  const wallGeo = new THREE.PlaneGeometry(8, 9);
  const plain = (x, y, z, a, b, d, col, parent, ink = 2) => w.box(x, y, z, a, b, d, col, { parent, ink });
  const poolT = TEX.paint(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#777777'); q.addColorStop(1, '#000000'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const lampAt = (g, s, z, parentZ) => { plain(s * 2.72, 0, z, 0.09, 4.3, 0.09, '#3b3f52', g); plain(s * 2.3, 4.22, z, 0.9, 0.06, 0.06, '#3b3f52', g); plain(s * 1.88, 4.12, z, 0.34, 0.1, 0.16, '#fff0c0', g, 1.6).material = new THREE.MeshBasicMaterial({ color: '#fff2c8' }); w.glow(s * 1.88, 4.08, z, 2.6, 0xffb75a, 0.75, g);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ map: poolT, color: '#ffb04a', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(s * 1.5, 0.012, z); g.add(pool); lamps.push([s * 1.7, 3.9, parentZ + z]); };
  for (let i = 0; i < 17; i++) { const z = ZB + 4 + i * 8, g = new THREE.Group(); g.position.z = z; S.add(g); chunks.push({ g, z });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(wallGeo, fM[(i * 2 + (s > 0 ? 3 : 0)) % 6]); m.position.set(s * HW, 4.5, 0); m.rotation.y = -s * Math.PI / 2; g.add(m); const r = (k) => rnd(i * 13 + (s > 0 ? 7 : 0) + k);
      plain(s * (HW - 0.14), 0, 0, 0.28, 0.1, 8, '#6a6478', g, 1.6); // raised edge
      for (const q of [-2, 2]) { plain(s * (HW - 0.2), 5.62, q, 0.42, 0.08, 3.2, '#8a8298', g, 1.8); if (r(q + 5) > 0.55 && !(s < 0 && Math.abs(z + q + 9.5) < 3)) { plain(s * (HW - 0.4), 3.28, q, 0.8, 0.12, 2.6, '#9a90a8', g); for (let k = 0; k < 9; k++) plain(s * (HW - 0.78), 3.4, q - 1.2 + k * 0.3, 0.025, 0.72, 0.025, '#2c2f45', g, 0); plain(s * (HW - 0.78), 4.1, q, 0.05, 0.05, 2.6, '#2c2f45', g, 1.4); if (r(q + 9) > 0.5) for (let k = 0; k < 3; k++) plain(s * (HW - 0.8), 3.62, q - 0.8 + k * 0.72, 0.03, 0.62, 0.5, ['#e2574c', '#f0c95a', '#5ab0c8', '#e58ab0'][(i + k) % 4], g, 1.4); }
        else if (r(q + 7) > 0.4) { plain(s * (HW - 0.2), 4.0, q + 0.7, 0.36, 0.5, 0.75, '#d9dbe6', g, 1.8); plain(s * (HW - 0.39), 4.08, q + 0.62, 0.02, 0.34, 0.4, '#5a6078', g, 0); } }
      if (r(1) > 0.35) { const x = s * (HW - 0.42), zz = (r(2) - 0.5) * 5; const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.28, 12), new THREE.MeshLambertMaterial({ color: '#b5583a' })); pot.position.set(x, 0.24, zz); w.ink(pot.geometry, pot, 1.6); g.add(pot); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshLambertMaterial({ color: k % 2 ? '#2f7a4a' : '#3f9a5a' })); b.position.set(x + (rnd(k) - 0.5) * 0.2, 0.5 + k * 0.09, zz + (rnd(k + 3) - 0.5) * 0.24); g.add(b); } }
      if (r(3) > 0.62) { plain(s * (HW - 0.45), 0.1, 2.9, 0.5, 0.42, 0.7, '#8a6a48', g); plain(s * (HW - 0.45), 0.52, 2.8, 0.42, 0.34, 0.5, '#a07c52', g); } }
    lampAt(g, i % 2 ? 1 : -1, i === 1 ? -3.2 : 1.2, z); }
  for (let i = 0; i < 33; i++) { const z = ZB + 2 + i * 4; w.wire([-HW, 5 + rnd(i) * 1.6, z], [HW, 5 + rnd(i + 5) * 1.6, z + (rnd(i + 8) - 0.5) * 5], 0.5); }
  // the bend: end wall with a chevron board, the lane goes right
  const end = new THREE.Group(); S.add(end); const wallAt = (x, z, ry, m) => { const q = new THREE.Mesh(wallGeo, m); q.position.set(x, 4.5, z); q.rotation.y = ry; end.add(q); };
  wallAt(-HW, ZB - 4, Math.PI / 2, fM[2]); for (let i = 0; i < 3; i++) { wallAt(1.1 + i * 8, ZB - 5.6, 0, fM[(i + 4) % 6]); wallAt(HW + 4 + i * 8, ZB, Math.PI, fM[(i + 1) % 6]); }
  const chev = TEX.paint(1024, 300, (g) => { g.fillStyle = '#ffcc1f'; g.fillRect(0, 0, 1024, 300); g.fillStyle = '#15101c'; for (let i = 0; i < 4; i++) { const x = 60 + i * 240; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 90, 30); g.lineTo(x + 190, 150); g.lineTo(x + 90, 270); g.lineTo(x, 270); g.lineTo(x + 100, 150); g.fill(); } });
  const cb = w.box(-0.2, 0.75, ZB - 5.4, 3.6, 1.05, 0.08, chev, { parent: end, ink: 3 }); cb.material.emissive = new THREE.Color('#ffffff'); cb.material.emissiveMap = chev; cb.material.emissiveIntensity = 0.55;
  const tri = TEX.paint(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 14); g.lineTo(248, 236); g.lineTo(8, 236); g.closePath(); g.fill(); g.strokeStyle = '#d6202c'; g.lineWidth = 26; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#15101c'; g.lineWidth = 20; g.beginPath(); g.moveTo(104, 206); g.lineTo(104, 150); g.quadraticCurveTo(104, 122, 150, 122); g.stroke(); g.fillStyle = '#15101c'; g.beginPath(); g.moveTo(146, 92); g.lineTo(190, 122); g.lineTo(146, 152); g.fill(); });
  plain(-2.35, 0, ZB - 2.5, 0.07, 2.6, 0.07, '#8a90a0', end); const tm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tri, transparent: true, alphaTest: 0.4 })); tm.position.set(-2.35, 2.75, ZB - 2.44); end.add(tm);
  const eg = new THREE.Group(); S.add(eg); lampAt(eg, -1, ZB - 4.4, 0);
  // the car the dogs burst out from, just before frame 0
  const parked = (x, z, col, dk) => { const g = new THREE.Group(); g.position.set(x, 0.35, z); g.scale.setScalar(0.92); S.add(g); suvBody(w, g, { paint: col, dark: dk, plate: 'GALI 420' }); const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.9), new THREE.MeshBasicMaterial({ color: 0x0c0618, transparent: true, opacity: 0.5, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, 0.01, z); S.add(sh); return g; };
  parked(-1.95, Z(0) + 4.6, '#3f7fc0', '#17171d');

  // ---- Priya's gate, Bunty's balcony ----
  const PR = [-2.05, 0, -3.3], BU = [-2.18, 3.4, -9.6];
  { const g = new THREE.Group(); S.add(g); const bz = PR[2]; for (const q of [-0.95, 0.95]) { plain(-2.72, 0, bz + q, 0.34, 2.1, 0.34, '#c9a27e', g); plain(-2.72, 2.1, bz + q, 0.42, 0.1, 0.42, '#e8d6b8', g); w.glow(-2.72, 2.36, bz + q, 0.9, 0xffd890, 0.9, g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff3cf' })); b.position.set(-2.72, 2.3, bz + q); g.add(b); }
    for (let i = 0; i < 7; i++) plain(-2.66, 0.1, bz - 0.66 + i * 0.22, 0.03, 1.75, 0.03, '#26304f', g, 0); for (const y of [0.35, 1.1, 1.8]) plain(-2.66, y, bz, 0.04, 0.05, 1.5, '#26304f', g, 1.2); }
  { const g = new THREE.Group(); S.add(g); const z = BU[2], y = BU[1]; plain(-2.4, y - 0.14, z, 1.0, 0.14, 2.8, '#b8aac2', g); for (let k = 0; k < 13; k++) plain(-1.94, y, z - 1.32 + k * 0.22, 0.03, 0.62, 0.03, '#26304f', g, 0); plain(-1.94, y + 0.62, z, 0.06, 0.06, 2.8, '#26304f', g, 1.6); plain(-2.86, y, z + 0.1, 0.06, 2.0, 1.0, '#ffcf7a', g).material = new THREE.MeshBasicMaterial({ color: '#ffcf7a' }); w.glow(-2.75, y + 1.2, z + 0.1, 2.6, 0xffb75a, 0.55, g); }

  // ---- the tap at the wall: a bitten leg under running water ----
  const TZ = -5.6, TX = 2.18, K8 = [c.l8 - 0.6, c.turant + 0.1], tapG = new THREE.Group(); S.add(tapG); tapG.position.set(0, 0, TZ);
  const steel = new THREE.MeshPhongMaterial({ color: '#b9c0cc', specular: '#ffffff', shininess: 90 }), who1 = who('c_tum'), skin = flat(who1.skin), pants = flat(who1.pants), cloth = flat(who1.shirt);
  { plain(2.82, 0, 0, 0.06, 1.55, 2.3, TEX.paint(1024, 690, (g) => { g.fillStyle = '#dff0ee'; g.fillRect(0, 0, 1024, 690); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i * 7 + j * 5) % 9 === 0 ? '#5fb0b4' : (i + j) % 2 ? '#d2e8e6' : '#e8f5f3'; g.fillRect(i * 114 + 4, j * 115 + 4, 106, 107); } }), tapG);
    plain(2.3, 0, 0, 1.0, 0.07, 1.6, '#a7b0ba', tapG); plain(2.3, 0.07, 0, 0.8, 0.012, 1.4, '#7f8a98', tapG, 0);
    const pipe = new Limb(tapG, 0.03, 0.03, steel, 2.4), sp = new Limb(tapG, 0.032, 0.032, steel, 2.4), ds = new Limb(tapG, 0.032, 0.027, steel, 2.4), hd = new Limb(tapG, 0.014, 0.014, flat('#d6283c'), 2), hs = new Limb(tapG, 0.018, 0.018, steel, 2);
    pipe.set([2.8, 1.06, 0], [2.42, 1.06, 0]); sp.set([2.42, 1.06, 0], [TX, 1.06, 0]); ds.set([TX, 1.06, 0], [TX, 0.97, 0]); hs.set([2.4, 1.06, 0], [2.4, 1.15, 0]); hd.set([2.4, 1.15, -0.08], [2.4, 1.15, 0.08]);
    plain(2.62, 0.6, -0.62, 0.3, 0.05, 0.34, '#c9d3da', tapG); plain(2.6, 0.65, -0.62, 0.13, 0.07, 0.2, '#ff9fc4', tapG); w.glow(2.4, 1.75, 0, 2.2, 0xe8f0ff, 0.16, tapG); }
  const kneeP = [TX + 0.14, 0.86, 0.34], ankle = [TX + 0.02, 0.2, 0.0]; // the calf comes down from the upper right, the shin under the tap
  { const hipL = new Limb(tapG, 0.12, 0.1, pants); hipL.set([TX + 0.1, 1.05, 1.1], [kneeP[0], kneeP[1] + 0.03, kneeP[2]]); const roll = new Limb(tapG, 0.098, 0.092, flat('#3b4046')); roll.set([kneeP[0], kneeP[1] + 0.02, kneeP[2]], [kneeP[0] - 0.02, kneeP[1] - 0.1, kneeP[2] - 0.05]);
    tapG.add(loft([{ p: [kneeP[0] - 0.02, kneeP[1] - 0.08, kneeP[2] - 0.04], rx: 0.075, ry: 0.075 }, { p: [TX + 0.075, 0.62, 0.2], rx: 0.085, ry: 0.09 }, { p: [TX + 0.05, 0.42, 0.1], rx: 0.062, ry: 0.064 }, { p: ankle, rx: 0.043, ry: 0.046 }], { mat: skin, steps: 30, seg: 26, ink: 3 }));
    tapG.add(loft([{ p: [TX + 0.02, 0.17, 0.06], rx: 0.045, ry: 0.05 }, { p: [TX + 0.02, 0.15, 0.0], rx: 0.05, ry: 0.062 }, { p: [TX + 0.02, 0.12, -0.12], rx: 0.055, ry: 0.036 }, { p: [TX + 0.02, 0.11, -0.2], rx: 0.055, ry: 0.024 }], { mat: skin, steps: 22, ink: 3 })); for (let i = 0; i < 5; i++) ball(tapG, 0.018 - i * 0.0015, skin, [TX - 0.025 + i * 0.023, 0.105, -0.225 + i * 0.008], [1, 0.9, 1.3], 2);
    for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI, up = i % 2; ball(tapG, 0.0085, flat('#b3121f'), [TX - 0.012 + Math.abs(Math.cos(a)) * 0.006, 0.555 + Math.sin(a) * 0.032, 0.17 + Math.cos(a) * 0.045], [0.6, 1.25, 1], 0); } }
  const sud = Array.from({ length: 30 }, (_, i) => ball(tapG, 0.017 + rnd(i) * 0.024, flat('#ffffff', { emissive: '#8a90a8' }), [0, 0, 0], [1, 1, 1], 0.8)), sop = w.box(0, 0, 0, 0.05, 0.05, 0.1, '#ff9fc4', { parent: tapG, ink: 2 });
  const armU = new Limb(tapG, 0.06, 0.05, cloth), armL = new Limb(tapG, 0.036, 0.032, skin), palm = ball(tapG, 0.045, skin, [0, 0, 0], [0.7, 1, 1], 2.6), fing = [0, 1, 2, 3].map(() => new Limb(tapG, 0.014, 0.012, skin, 2));
  const wc = document.createElement('canvas'); wc.width = 640; wc.height = 1280; const wx = wc.getContext('2d'), wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; const wm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.2), w.flat({ map: wt, transparent: true, depthWrite: false, depthTest: false })); wm.renderOrder = 5; wm.rotation.y = -Math.PI / 2; wm.position.set(TX - 0.1, 0.5, 0); tapG.add(wm); // px = (m - y) * 1066
  const tapPose = (t) => { tapG.visible = t > 0 && inn(t, ...K8); if (!tapG.visible) return; const on = ramp(t, c.l8 - 0.1, 0.4), rub = Math.sin((t - c.sabun) * 11), k = ramp(t, c.sabun - 0.25, 0.3), so = ramp(t, c.sabun - 0.1, 0.45);
    const h = [TX - 0.075, mix(0.95, 0.5 + rub * 0.075, k), mix(-0.75, 0.12 + rub * 0.03, k)]; sop.position.set(h[0] + 0.0, h[1] - 0.012, h[2]); sop.rotation.x = 0.5; palm.position.set(h[0] - 0.035, h[1] + 0.012, h[2] - 0.02); armL.set([h[0] - 0.03, h[1] + 0.02, h[2] - 0.05], [h[0] - 0.02, h[1] + 0.2, h[2] - 0.34]); armU.set([h[0] - 0.02, h[1] + 0.17, h[2] - 0.3], [h[0] + 0.02, h[1] + 0.45, h[2] - 0.85]); fing.forEach((f, i) => f.set([h[0] - 0.045, h[1] + 0.036 - i * 0.024, h[2]], [h[0] - 0.025, h[1] + 0.03 - i * 0.024, h[2] + 0.055]));
    sud.forEach((b, i) => { const u = rnd(i + 3), q = (rnd(i + 40) - 0.5) * 2, y = 0.36 + u * 0.3, g = so * (0.7 + 0.3 * Math.sin(t * 5 + i)) * cl(so * 2.4 - rnd(i + 70)); b.visible = g > 0.05; b.scale.setScalar(Math.max(0.01, g)); b.position.set(TX - 0.015 - Math.sqrt(1 - q * q) * 0.03, y + rub * 0.012, 0.085 + (y - 0.42) * 0.5 + q * 0.07); });
    wx.clearRect(0, 0, 640, 1280); const px = (y) => (1.1 - y) * 1066, zx = (z) => 320 + z * 1066; if (on > 0.02) { WaterPuddle(wx, { x: zx(-0.02), y: px(0.075), rx: 230, ry: 34, spread: on, seed: 3, t }); WaterStream(wx, { x: zx(0.0), y: px(0.965), x2: zx(0.115), y2: px(0.6), w: 40, flow: on, head: on, seed: 2, t, foam: false }); WaterStream(wx, { x: zx(0.105), y: px(0.61), x2: zx(-0.03), y2: px(0.085), via: [zx(0.09), px(0.36)], w: 54, flow: on * 0.8, head: on, seed: 5, t, alpha: 0.7 }); WaterSplash(wx, { x: zx(0.11), y: px(0.6), count: 9, power: 150, size: 9, seed: 4, loop: true, dur: 0.6, t }); } wt.needsUpdate = true; };

  // ---- the clinic ----
  const CZ = -8.6; { const g = new THREE.Group(); S.add(g); plain(2.84, 0, CZ, 0.06, 2.5, 2.6, '#f2f6f4', g); const door = plain(2.8, 0.1, CZ + 0.72, 0.05, 2.1, 0.95, '#cfeaf5', g); door.material = new THREE.MeshBasicMaterial({ color: '#dff4ff' });
    const post = TEX.paint(512, 700, (q) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, 512, 700); q.fillStyle = '#d6283c'; q.fillRect(0, 0, 512, 150); q.fillStyle = '#fff'; q.font = '900 92px "Baloo 2", sans-serif'; q.textAlign = 'center'; q.fillText('RABIES', 256, 108); q.fillStyle = '#1f1a2e'; q.font = '900 84px "Baloo 2", sans-serif'; q.fillText('TEEKA', 256, 600); q.fillText('YAHAN', 256, 680); q.fillStyle = '#d6283c'; q.beginPath(); q.arc(256, 335, 130, 0, 7); q.fill(); q.fillStyle = '#fff'; q.fillRect(226, 250, 60, 170); q.fillRect(171, 305, 170, 60); }), pm = plain(2.79, 0.85, CZ - 0.62, 0.03, 1.25, 0.92, post, g); pm.material.emissive = new THREE.Color('#fff'); pm.material.emissiveMap = post; pm.material.emissiveIntensity = 0.35;
    const bd = TEX.paint(900, 200, (q) => { q.fillStyle = '#0f7d8c'; q.fillRect(0, 0, 900, 200); q.fillStyle = '#fff'; q.fillRect(36, 30, 140, 140); q.fillStyle = '#d6283c'; q.fillRect(90, 44, 32, 112); q.fillRect(50, 84, 112, 32); q.fillStyle = '#fff'; q.font = '900 132px "Baloo 2", sans-serif'; q.textAlign = 'center'; q.fillText('CLINIC', 540, 148, 660); }), m = plain(2.7, 2.5, CZ, 0.16, 0.62, 2.8, bd, g); m.material.emissive = new THREE.Color('#fff'); m.material.emissiveMap = bd; m.material.emissiveIntensity = 0.6; w.glow(2.4, 2.8, CZ, 2.6, 0xbfeaff, 0.5, g); plain(2.5, 0, CZ, 0.7, 0.1, 2.7, '#8a8298', g); }

  // ---- the ball that rolls past: a thing that runs ----
  const bl = new THREE.Group(); S.add(bl); ball(bl, 0.075, flat('#d8ef3a'), [0, 0, 0], [1, 1, 1], 3); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 6, 24), flat('#ffffff')); r.position.x = s * 0.052; r.rotation.y = Math.PI / 2; bl.add(r); }
  const B0 = c.bhaagti - 0.45, ballZ = track([[c.bhaagti - 0.45, 2.4], [c.bhaagti + 0.3, -0.45], [c.ruki + 0.1, -1.15]], (x) => 1 - (1 - cl(x)) ** 1.5), BX = 1.62; // relative to the stopped scooty

  // ---- lights: moon + sky from atmosphere(), three lamp lights that move to the nearest lamps, the headlamp ----
  const PL = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb560', 0, 11, 1.4); S.add(l); return l; });
  const scooty = new Scooty(w, S).seat({ ...who('c_tum'), accessory: 'helmet' }), head = new THREE.SpotLight('#fff0cc', 60, 24, 0.5, 0.7, 1.2); S.add(head, head.target); const hg = w.glow(0, 0, 0, 0.5, 0xfff0cc, 0.8);
  const fill = new THREE.PointLight('#ffd9b0', 2.2, 5, 1.2); S.add(fill); scooty.card.material = w.flat({ map: scooty.tex, transparent: true, alphaTest: 0.35 }); // keeps faces of dogs and Tum readable
  // ---- people ----
  const showP = (t) => t > RW[1] && t < JO, atClinic = (t) => inn(t, c.turant - 0.5, c.l9 + 0.15);
  w.person(who('c_priya'), ...PR, (t0) => { const t = loopT(t0); return { ...life(t, 3), talk: talk('PRIYA'), hide: !showP(t) || inn(t, c.l8 - 0.2, c.l9 + 0.2), view: 'three', facing: 1, expr: t < c.l4 ? 'angry' : t < c.race4 ? 'happy' : t < c.l6 ? 'neutral' : 'happy', arm: t < c.number4 ? 'point' : t < c.race4 ? 'wave' : inn(t, c.shaant - 0.4, c.hatne) ? 'reach' : 'down', reach: { x: 150, y: -560 + Math.sin(t * 5) * 34 } }; });
  w.person(who('c_bunty'), ...BU, (t0) => { const t = loopT(t0); return { ...life(t, 4), hide: !showP(t), view: 'three', facing: 1, expr: t < c.l4 ? 'scream' : t < c.l6 ? 'shocked' : 'happy', arm: t < c.l6 ? 'head' : t < c.l8 ? 'wave' : 'down' }; });
  const PC = [1.92, 0.1, CZ + 0.1]; w.person(who('c_priya'), ...PC, (t0) => { const t = loopT(t0); return { ...life(t, 5), hide: !atClinic(t), view: 'three', facing: -1, expr: 'happy', arm: 'reach', reach: { x: 175, y: -735 + Math.sin(t * 3) * 6 } }; });
  const cards = w.people.slice(), clin = cards[2], syr = w.card(160, 480, 0.15, (g) => { g.lineJoin = 'round'; g.strokeStyle = '#1f1a2e'; g.lineWidth = 9; g.fillStyle = '#dfe6ee'; g.fillRect(76, 20, 8, 110); g.fillStyle = '#e8eef4'; g.fillRect(62, 118, 36, 30); g.strokeRect(62, 118, 36, 30); g.fillStyle = 'rgba(214,240,250,0.95)'; g.fillRect(44, 148, 72, 200); g.fillStyle = '#39a9d6'; g.fillRect(48, 180, 64, 150); g.strokeRect(44, 148, 72, 200); g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(84, 185 + i * 32); g.lineTo(112, 185 + i * 32); g.stroke(); } g.lineWidth = 9; g.fillStyle = '#c9d3dd'; g.fillRect(68, 348, 24, 80); g.strokeRect(68, 348, 24, 80); g.fillRect(38, 428, 84, 24); g.strokeRect(38, 428, 84, 24); });

  // ---- the dogs: place relative to the scooty ----
  const dogs = Object.entries(DOGS).map(([k, d]) => new Dog(S, d));
  const HOME = [[0.66, 0.42], [-0.72, 0.5], [1.02, 1.3], [-1.0, 1.45], [0.2, 1.75]], RING = [[0.85, 0.05], [-0.95, 0.2], [1.12, 1.0], [-1.1, 1.25], [0.1, 1.95]];
  const go = (i) => c.hatne + 0.12 + [0.55, 0.1, 0.3, 0.0, 0.2][i];
  const dogAt = (i, t0) => { const T = t0, t = Math.max(0, T), [hx, hz] = HOME[i]; let g = lerpA(gait, T) * (1 + i * 0.03) + i * 1.7, b = lerpA(bk, T), x = hx + Math.sin(b * 1.7 + i * 2) * 0.09, z = hz + Math.sin(b * 1.2 + i * 1.3) * 0.16, yaw = -Math.sign(hx) * 0.14, look = Math.sign(hx) * 0.35, run = cl(V(t) / 1.2 + 0.15), leap = 0, pitch = 0, nod = 0, crouch = 0, sit = 0, hide = false, wag = b * 9, bark = Math.max(0, Math.sin(b * (7.5 + i * 0.7) + i * 2.1)) ** 0.6;
    if (i >= 3) { const k = ramp(t, i === 3 ? 0.2 : 0.5, 2.6); x = mix(i === 3 ? -1.0 : -0.75, x, k); z = mix(i === 3 ? 2.5 : 3.3, z, k); yaw = mix(-0.45, yaw, k); if (t < 1) leap = Math.sin(cl((T + 0.45) / 1.1) * Math.PI) * 0.22; }
    if (T < 0) { const a = -0.92 + i * 0.07, k = ramp(T, a, 0.86 - i * 0.07); hide = T < a; x = mix(-1.5, x, k); z = mix(4.6 + 5.6 * T, z, k); yaw = mix(-1.0, yaw, k); if (i < 3) leap = Math.sin(cl((T - a) / 0.45) * Math.PI) * 0.3; }
    if (inn(t, c.utna, RW[0])) { z -= 0.3 * ramp(t, c.utna, 0.5); bark = Math.max(bark, 0.4); }
    if (inn(t, c.horn, c.l4 + 0.1)) { bark = Math.max(bark, 0.55); look *= 0.4; }
    if (i === 0 && inn(t, c.laat - 0.4, c.l4 + 0.1)) { const q = kick(t), m = ramp(t, c.laat - 0.4, 0.3) * (1 - ramp(t, c.l4 - 0.1, 0.2)); x = mix(x, 1.26 + 0.12 * q, m); z = mix(z, 0.2 + 0.05 * q, m); yaw = mix(yaw, 0.8, m); look = mix(look, 0, m); bark = mix(bark, 0.45 + 0.55 * Math.abs(Math.sin(t * 8)), m); nod = 0.2 * q * m; pitch = 0.12 * q * m; }
    if (t >= c.gaadi) { const k = ramp(t, c.gaadi, ST + 0.45 - c.gaadi); x = mix(x, RING[i][0], k); z = mix(z, RING[i][1], k); yaw = mix(yaw, Math.atan2(x, z) * 0.8, k); look = mix(look, 0, k); run *= 1 - ramp(t, ST - 0.2, 0.5); bark = mix(bark, 0.12 + 0.08 * Math.sin(t * 9 + i), ramp(t, c.rok, 0.7)); wag = i * 2 + t * mix(1, 8, ramp(t, c.khel, 0.4)); }
    if (inn(t, B0, c.khel + 0.4)) { const dx = BX - x, dz = ballZ(t) - z, m = ramp(t, B0 + 0.2, 0.3) * (1 - ramp(t, c.khel, 0.4)); let a = Math.atan2(-dx, -dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); look = mix(look, Math.max(-1.05, Math.min(1.05, a)), m); if (i === 0) { yaw += m * Math.max(-2.2, Math.min(2.2, a)) * 0.75; look *= 1 - 0.7 * m; } if (i === 2 || i === 4) yaw += m * Math.max(-0.7, Math.min(0.7, a)) * 0.6; }
    if (t >= c.khel) sit = ramp(t, c.khel + i * 0.08, 0.34) * (1 - ramp(t, (i === 0 ? c.shaant : go(i)) - 0.3, 0.3));
    if (i === 0 && t >= c.shaant - 0.2) { const m = ramp(t, c.shaant - 0.1, 0.5) * (1 - ramp(t, go(0) - 0.2, 0.3)); x = mix(x, 0.72, m); z = mix(z, 0.62, m); yaw = mix(yaw, 1.25, m); nod = -0.55 * m + Math.sin(t * 15) * 0.05 * m; crouch = 0.9 * m; bark *= 1 - m; run = 0.25 * Math.sin(cl((t - c.shaant + 0.2) / 0.5) * Math.PI); g = t * 9; }
    if (t >= go(i)) { const u = t - go(i), k = sm(u / 0.55), s = hx > 0 ? 1 : -1; yaw = mix(yaw, s * Math.PI, k); z += Math.max(0, u - 0.25) ** 1.25 * 1.35; x = mix(x, RING[i][0] * 0.9, k); run = 0.42 * sm(u / 0.4); g = u * 9.5 + i; look = i === 3 ? 0.5 * Math.max(0, Math.sin(u * 2.2)) : 0; nod = -0.12; wag = t * 7 + i; bark = 0.1; }
    return { x: X(T) + x, z: Z(T) + z, yaw, phase: g, run, bark, leap, pitch, look, nod, crouch, sit, wag, hide }; };

  // ---- camera: R = rides with the scooty, F = fixed in the gali ----
  let now = null; const at = (t) => (now === null ? t : now); // while one frame is exposed the story stands still, so only the camera's own move blurs
  const R = (q) => (t0) => { const t = at(t0); return [q[0] + X(t) * 0.8, q[1], q[2] + Z(t)]; }, face = (t0) => { const t = at(t0); return [X(t) * 0.9 - wob(t) * 1.3, 1.49, Z(t) + 0.14]; }, F = (q) => q;
  const hd = (q, dy) => [q[0], q[1] + dy, q[2]], hPR = hd(PR, 1.42), hPC = hd(PC, 1.36), dogHead = (i) => (t0) => { const t = at(t0), d = dogAt(i, t), s = Object.values(DOGS)[i].size; const f = 0.45 * (1 - (d.sit || 0)) * s; return [d.x - Math.sin(d.yaw) * f, d.leap + (0.68 + 0.05 * (d.sit || 0)) * s, d.z - Math.cos(d.yaw) * f]; };
  const dog = (i, off) => { const h = dogHead(i); return (t) => h(t).map((v, k) => v + off[k]); }, sf = (q) => [q[0], q[1], q[2] + STOP]; // sf = near the stopped scooty
  // Flights (RULES 8.0d): fast travel, arrive on the word, slow push while it is explained.
  const K = [
    { t: JO - END - 0.05, p: R([1.45, 1.2, -2.55]), l: R([-0.05, 1.2, 0.1]), y: 1000, fov: 56, roll: 0.02 },                 // out of the phone: a calm ride home, past the parked car
    { t: -0.62, p: R([1.0, 1.0, -2.5]), l: R([-0.1, 1.1, 0.3]), y: 1000, fov: 62, roll: 0.0 },
    { t: 0, p: R([-0.66, 0.5, -1.8]), l: R([0.1, 0.98, 0.25]), y: 1010, fov: 73, roll: -0.09, focus: 2.3 },                    // frame 0 = the frame 0 of Part 1
    { t: c.scooty, p: R([-1.0, 0.36, -1.75]), l: R([-0.2, 1.0, 0.3]), y: 1070, fov: 72, roll: -0.03, focus: 1.9 },
    { t: c.pad, p: R([1.15, 0.55, -2.2]), l: R([0.0, 0.75, 0.7]), y: 1130, fov: 68, roll: 0.08, focus: 2.4 },                  // round the front wheel: all five of them
    { t: c.dekho + 0.2, p: R([1.6, 1.15, -2.15]), l: R([0.0, 0.95, 0.5]), y: 1030, fov: 64, roll: 0.03 },
    { t: c.l2 - 0.05, p: R([0.95, 1.4, -1.75]), l: face, y: 860, fov: 58, roll: 0 },
    { t: c.full - 0.1, p: R([0.3, 1.66, 0.16]), l: R([0.2, 1.03, -0.3]), y: 800, fov: 72, roll: -0.05, hide: 1 },              // his eyes: the throttle
    { t: c.galat2 + 0.12, p: R([0.05, 1.42, 0.0]), l: R([0.03, 1.05, -0.3]), y: 800, fov: 66, roll: 0.02, hide: 1 },            // into the speedometer: 62
    { t: c.jitna + 0.2, p: R([-0.95, 0.4, -2.5]), l: R([0.0, 0.95, 0.5]), y: 900, fov: 68, roll: 0.09, focus: 2.6 },           // on the road in front of the racing wheel
    { t: c.utna + 0.15, p: R([-1.8, 0.95, -1.75]), l: R([0.0, 0.62, 0.75]), y: 1060, fov: 70, roll: -0.06 },                      // beside the pack: they keep up
    { t: c.aur2 + 0.05, p: R([-1.85, 1.2, -1.1]), l: R([0.0, 0.7, 0.75]), y: 1090, fov: 70, roll: -0.02 },
    { t: c.mod + 0.05, p: R([-0.6, 1.95, 1.75]), l: R([-0.05, 1.05, -7]), y: 800, fov: 58, roll: 0.05, focus: 9 },               // up over his shoulder: the bend
    { t: c.deewar - 0.08, p: R([-0.75, 1.75, 1.0]), l: R([-0.1, 1.05, -6]), y: 800, fov: 60, roll: 0.02, focus: 5 },
    { t: HIT + 0.1, p: R([-0.62, 1.0, -1.75]), l: R([0.0, 1.32, 0.14]), y: 860, fov: 62, roll: 0.12, focus: 1.9 },            // the wall's own view: his face, the wheel at the lens
    { t: RW[0], p: R([-0.52, 1.05, -1.6]), l: R([0.0, 1.34, 0.14]), y: 860, fov: 58, roll: 0.07, focus: 1.8 },
    { t: RW[1] + 0.12, p: R([0.12, 1.78, 0.24]), l: R([-0.18, 1.03, -0.29]), y: 800, fov: 58, roll: -0.05, hide: 1 },            // time runs back; thumb on the horn
    { t: c.laat - 0.14, p: R([-0.17, 1.38, -0.05]), l: R([-0.2, 1.03, -0.28]), y: 800, fov: 56, roll: 0, hide: 1 },
    { t: c.laat + 0.18, p: R([1.6, 0.65, -2.45]), l: R([0.45, 0.85, 0.0]), y: 980, fov: 58, roll: -0.09 },                        // the kick
    { t: c.galat3 + 0.25, p: R([1.35, 0.85, -2.2]), l: R([0.4, 0.95, 0.05]), y: 1000, fov: 58, roll: -0.03 },
    { t: c.bhadk - 0.05, p: dog(1, [-0.3, -0.08, -1.0]), l: dog(1, [0.1, -0.02, 0.1]), y: 800, fov: 58, roll: 0.07 },            // "bhadkenge": the pack, full teeth
    { t: c.aur3, p: dog(1, [-0.05, 0.02, -0.75]), l: dog(1, [0.05, 0, 0]), y: 800, fov: 54, roll: 0.02 },
    { t: (c.aur3 + c.pair) / 2 + 0.06, p: R([0.2, 0.95, -2.0]), l: R([0.35, 0.7, 0.0]), y: 800, fov: 52, roll: -0.04 },         // round the front of the scooty
    { t: c.pair + 0.14, p: R([1.0, 0.62, -1.25]), l: R([0.82, 0.68, -0.05]), y: 800, fov: 48, roll: -0.08 },                    // the foot at the teeth
    { t: c.l4 - 0.08, p: R([0.9, 0.66, -0.98]), l: R([0.84, 0.7, -0.05]), y: 800, fov: 44, roll: -0.03 },
    { t: c.l4 + 0.27, p: F([0.55, 1.0, -5.5]), l: hPR, y: 800, fov: 50, roll: 0.05 },                                             // across the lane to Priya
    { t: c.race4 - 0.18, p: F([-0.95, 1.36, -4.45]), l: hPR, y: 800, fov: 46, roll: 0 },
    { t: c.race4 + 0.14, p: R([0.42, 1.55, 0.12]), l: R([0.26, 1.03, -0.3]), y: 900, fov: 62, roll: 0.04, hide: 1 },              // the throttle hand lets go
    { t: c.speed + 0.15, p: R([0.2, 1.52, 0.1]), l: R([0.12, 1.04, -0.3]), y: 900, fov: 64, roll: 0.01, hide: 1 },                // brake lever, needle falls
    { t: c.gaadi - 0.02, p: R([0.04, 1.36, -0.03]), l: R([0.03, 1.05, -0.3]), y: 900, fov: 60, roll: -0.02, hide: 1 },
    { t: c.rok + 0.05, p: R([0.04, 1.35, -0.03]), l: R([0.03, 1.05, -0.3]), y: 900, fov: 60, roll: 0, hide: 1 },                  // 0
    { t: c.l5 - 0.12, p: R([0.04, 1.34, -0.04]), l: R([0.03, 1.05, -0.3]), y: 900, fov: 58, roll: 0, hide: 1 },
    { t: c.l5 + 0.24, p: F(sf([2.15, 0.8, -3.2])), l: F(sf([0.4, 0.65, 0.25])), y: 940, fov: 54, roll: 0.05, focus: 3.4 },     // from the road, near dog height
    { t: c.ruki, p: F(sf([2.05, 0.75, -3.1])), l: F(sf([0.55, 0.5, 0.15])), y: 1060, fov: 54, roll: 0.01, focus: 2.8 },          // the ball stops in front of the lens
    { t: c.khel - 0.08, p: F(sf([1.95, 0.8, -3.1])), l: F(sf([0.5, 0.55, 0.3])), y: 1080, fov: 55, roll: 0 },
    { t: c.khatam + 0.05, p: F(sf([1.75, 1.5, -2.5])), l: F(sf([0.05, 0.45, 0.75])), y: 1060, fov: 60, roll: -0.03 },                 // they sit
    { t: c.l6 - 0.06, p: F(sf([1.5, 1.4, -2.3])), l: F(sf([0.05, 0.45, 0.75])), y: 1060, fov: 58, roll: 0 },
    { t: c.l6 + 0.14, p: dog(1, [0.56, 0.05, -0.46]), l: dogHead(1), y: 940, fov: 46, roll: 0.06 },                              // the eyes
    { t: c.mat - 0.1, p: dog(1, [0.42, 0.04, -0.36]), l: dogHead(1), y: 940, fov: 44, roll: 0.02 },
    { t: c.ghooro + 0.02, p: R([-0.55, 1.4, -1.5]), l: face, y: 900, fov: 54, roll: -0.04 },                                     // he looks away
    { t: c.shaant + 0.45, p: R([-0.2, 1.42, -1.38]), l: face, y: 900, fov: 52, roll: 0 },
    { t: c.shaant + 0.95, p: R([-0.12, 1.42, -1.36]), l: face, y: 900, fov: 52, roll: 0 },
    { t: c.hatne - 0.05, p: F(sf([1.5, 0.62, -1.05])), l: F(sf([0.4, 0.42, 0.55])), y: 960, fov: 56, roll: 0.05 },                // a sniff at the tyre
    { t: c.intezaar - 0.1, p: F(sf([1.55, 0.75, -1.15])), l: F(sf([0.4, 0.5, 0.6])), y: 960, fov: 58, roll: 0.02 },
    { t: c.intezaar + 0.45, p: F(sf([1.3, 1.45, -2.3])), l: F(sf([0.1, 0.85, 0.9])), y: 1000, fov: 60, roll: 0 },
    { t: c.l7 - 0.12, p: R([-0.5, 1.5, -1.75]), l: R([0.15, 1.36, 0.14]), y: 860, fov: 58, roll: -0.02, focus: 1.9 },              // Tum, the dogs going behind him
    { t: c.gaye + 0.3, p: R([-0.7, 1.72, -2.3]), l: R([0.15, 1.2, 0.3]), y: 900, fov: 58, roll: 0, focus: 3.4 },
    { t: c.l8 + 0.12, p: F([0.95, 0.72, TZ + 0.02]), l: F([TX, 0.56, TZ + 0.1]), y: 850, fov: 50, roll: 0.04 },                      // the tap
    { t: c.turant - 0.22, p: F([1.18, 0.64, TZ + 0.0]), l: F([TX, 0.53, TZ + 0.08]), y: 850, fov: 50, roll: 0 },
    { t: c.turant + 0.14, p: F([-0.9, 1.25, CZ + 0.75]), l: F([2.3, 1.7, CZ]), y: 1010, fov: 62, roll: -0.05 },                       // the clinic
    { t: c.teeka + 0.35, p: F([-0.15, 1.38, CZ + 0.35]), l: F([2.1, 1.5, CZ - 0.05]), y: 960, fov: 60, roll: 0 },
    { t: c.l9 + 0.3, p: R([-0.35, 1.36, -1.95]), l: R([0.0, 1.32, 0.14]), y: 1090, fov: 56, roll: 0.03 },                              // Tum, happy: the follow ask
    { t: c.video - 0.2, p: R([-0.2, 1.4, -1.75]), l: R([0.0, 1.32, 0.14]), y: 1090, fov: 54, roll: 0 },
    { t: c.video + 0.15, p: R([0.0, 1.6, 0.12]), l: R([0.0, 1.1, -3.5]), y: 900, fov: 62, roll: 0, hide: 1 },                         // his eyes: the phone comes up
    { t: JO, p: R([0.0, 1.58, 0.1]), l: R([0.0, 1.1, -3.5]), y: 900, fov: 60, roll: 0, hide: 1 },
  ];
  const hideCard = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const k = (t - K[i].t) / (K[i + 1].t - K[i].t); return K[i].hide && K[i + 1].hide ? true : K[i + 1].hide ? k > 0.5 : K[i].hide ? k < 0.35 : false; };
  const rig = new Rig(w, K, { W, H, smooth: 2, drift: 0.012, shake: [{ t: HIT, amp: 0.07, dur: 0.5 }, { t: c.pair + 0.1, amp: 0.03 }], jitter: (t) => { const v = Math.min(1, V(Math.max(0, t)) / 6); return [Math.sin(t * 37) * 0.007 * v, Math.sin(t * 43 + 1) * 0.009 * v, 0]; } });

  const calm = new THREE.Color('#c4c9ee'), warmC = new THREE.Color('#fff0da'), tv = new THREE.Vector3();
  const mood = (t) => (t < -0.5 ? 'happy' : t < -0.25 ? 'shocked' : t < c.scooty ? 'terror' : t < c.l2 ? 'scared' : t < c.l4 ? 'terror' : t < c.ghooro ? 'scared' : t < c.intezaar ? 'neutral' : t < c.sach ? 'shocked' : 'happy');
  const stage = (t) => {
    const z = Z(t), x = X(t); for (const q of chunks) q.g.visible = Math.abs(q.z - z) < 44; mist(t); tapPose(t);
    const lz = inn(t, c.turant - 0.2, c.l9 + 0.1) ? CZ : z, near = lamps.map((q) => [Math.abs(q[2] - lz), q]).sort((a, b) => a[0] - b[0]).slice(0, 3); PL.forEach((l, i) => { const [d, q] = near[i]; l.position.set(...q); l.intensity = 17 * cl((15 - d) / 4); });
    const warmAt = (zz) => Math.max(...lamps.map((q) => cl(1 - Math.abs(q[2] - zz) / 4.5))), tint = (zz) => calm.clone().lerp(warmC, 0.35 + 0.65 * warmAt(zz)), still = t > ST;
    scooty.pose(t, { x, z, roll: wob(t), steer: -wob(t) * 1.2, spin: (Z(0) - z) / 0.225, speed: kmh(t), brake: braking(t), throttle: gas(t), horn: horn(t), kick: kick(t), kickTo: [0.74, 0.7, -0.12], hideCard: hideCard(t),
      rider: { ...life(t, 1), lean: 0, blink: inn(t, HIT, RW[0]) ? 0 : inn(t, c.shaant, c.shaant + 0.45) ? 1 : life(t, 1).blink, talk: talk('TUM'), expr: mood(t), lookX: inn(t, -0.3, c.l2) ? Math.sin(t * 2.4) * 1.6 : inn(t, c.mat - 0.1, c.shaant) ? -1.9 : inn(t, c.l7 - 0.3, c.sach) ? 1.8 : 0, lookY: inn(t, -0.3, c.l2) ? 0.8 : inn(t, c.mat - 0.1, c.shaant) ? -1.2 : 0, tilt: still ? (inn(t, c.mat, c.shaant) ? -0.8 : 0.2) : Math.sin(t * 3) * 0.4 } });
    scooty.tint(tint(z)); dogs.forEach((d, i) => { const o = dogAt(i, t); d.g.visible = d.sh.visible = !o.hide && !inn(t, c.l8 + 0.5, 99); d.pose(o); });
    bl.visible = inn(t, B0, c.l6 + 0.1); if (bl.visible) { const q = ballZ(t); bl.position.set(BX, 0.082 + Math.abs(Math.sin(q * 2.1)) * 0.12 * cl((q + 1.15) / 2.5), STOP + q); bl.rotation.set(q / 0.075, 0.3, 0); }
    syr.visible = atClinic(t); if (syr.visible) { const an = Math.atan2(w.cam.position.x - clin.x, w.cam.position.z - clin.z); tv.set(-190 * clin.k * Math.cos(an) + 0.05 * Math.sin(an), 0, 190 * clin.k * Math.sin(an) + 0.05 * Math.cos(an)); syr.position.set(clin.x + tv.x, clin.y + (735 - Math.sin(t * 3) * 6) * clin.k + 0.1, clin.z + tv.z); syr.userData.roll = 0.2; }
    head.position.set(x, 0.97, z - 0.55); head.target.position.set(x - scooty.steer.rotation.y * 3, 0, z - 7); hg.position.set(x, 0.97, z - 0.56); const front = w.cam.position.z < z - 0.6; hg.material.opacity = front ? 0.32 : 0; const Cp = w.cam.position; fill.position.set(Cp.x, Cp.y + 0.7, Cp.z);
    cards.forEach((q) => q.m.material.color.copy(tint(q.z).lerp(warmC, 0.35)));
  };
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const g2 = cvs.getContext('2d'); let last = null; const v = new THREE.Vector3();
  const shoot = (T, t, blur) => { let first = true; now = T; vt = t; rig.smooth = blur ? 2 : 0; rig.expose(T, () => { if (first) { first = false; stage(T); w.draw(t); } else w.shoot(); }, g2); now = null; };
  // the phone shows the first picture of the ride home; the camera goes in through its screen
  let snap = null; const phone = (t) => { const a = c.video - 0.12; if (!inn(t, a, JO)) return;
    if (!snap) { snap = document.createElement('canvas'); snap.width = W; snap.height = H; const keep = document.createElement('canvas'); keep.width = W; keep.height = H; keep.getContext('2d').drawImage(cvs, 0, 0); shoot(JO - END, JO, false); snap.getContext('2d').drawImage(cvs, 0, 0); g2.drawImage(keep, 0, 0); }
    const up = sm((t - a) / 0.35), k = cl((t - c.bhejo + 0.05) / (JO - 0.034 - c.bhejo + 0.05)) ** 2.2, z = mix(1, 3.1, k), s = 3, cy = mix(2000, 960, 1 - (1 - up) ** 2) - (1 - k) * 60;
    g2.save(); g2.fillStyle = `rgba(8,6,24,${0.35 * up})`; g2.fillRect(0, 0, W, H); g2.translate(540, cy); g2.rotate((1 - k) * (-0.05 + Math.sin(t * 2.2) * 0.012)); g2.scale(z, z);
    holdFromBelow(g2, { s, skin: who1.skin, cloth: who1.shirt }, () => { g2.fillStyle = '#0b0a12'; g2.beginPath(); g2.roundRect(-234 - 12, -480 - 12, 492, 984, 62); g2.fill(); g2.save(); g2.beginPath(); g2.roundRect(-234, -480, 468, 960, 50); g2.clip(); const q = Math.min(1, z / 2) / z; g2.drawImage(snap, -540 * q, -960 * q, W * q, H * q);
      const o = 1 - cl(k * 4); if (o > 0) { g2.globalAlpha = o; const pu = 1 + 0.16 * Math.max(0, Math.sin((t - c.dost) * 9)); g2.translate(178, 170); g2.scale(pu, pu); g2.fillStyle = '#ffffff'; g2.strokeStyle = '#15101c'; g2.lineWidth = 6; g2.lineJoin = 'round'; g2.beginPath(); g2.moveTo(-32, -26); g2.lineTo(36, -30); g2.lineTo(4, 34); g2.lineTo(-6, 4); g2.closePath(); g2.stroke(); g2.fill(); g2.beginPath(); g2.moveTo(-6, 4); g2.lineTo(36, -30); g2.stroke(); } g2.restore(); });
    g2.restore(); };
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline; const T = loopT(t);
    if (last !== t) { last = t; shoot(T, t, Math.abs(T) > 0.02); // frame 0 without motion blur
      const fl = inn(T, HIT, RW[1]) ? Math.exp(-(T - HIT) * 9) : 0; if (fl > 0.02) { g2.fillStyle = `rgba(255,255,255,${0.7 * fl})`; g2.fillRect(0, 0, W, H); } // the hit
      phone(t); }
    ctx.drawImage(cvs, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const out = [], add = (q, ok = true) => { if (!ok) return; v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); };
    add(scooty.head, scooty.card.visible); if (showP(T)) { add(hPR, !inn(T, c.l8, c.l9)); add(hPC, atClinic(T)); } return out;
  };
}
