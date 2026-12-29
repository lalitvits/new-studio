// Gyan #13: a scooty and five street dogs in a night gali, one 3D scene. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (for the QA).
// Moments come from project.series.cues (real word times). Units: metres, y up, the scooty drives towards -z; the sharp bend (right) is at z = -20.
// Time goes slow while the three advisers talk; each advice is then played for a moment as "what if" (brake / race / horn + kick).
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { Rig, orbit } from '../../js/world3d/camera.js';
import { atmosphere, dust } from '../../js/world3d/look.js';
import { suvBody } from '../../js/world3d/car.js';
import { Scooty } from '../../js/world3d/scooty.js';
import { Dog, DOGS } from '../../js/world3d/dog.js';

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
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id), Q = p.series.previewScale || 1, w = new World(W * Q, H * Q, { mood: 'night', env: 'night', exposure: 1, dof: { aperture: 0.34, max: 18 * Q }, ...(p.series.cinema || {}) }), S = w.scene; w.r.shadowMap.enabled = false;
  let env = null, rate = 60, tl = null;
  const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  const loopT = (t) => (t >= c.loop ? t - c.loop : t);

  // ---- the story over time ----
  const wh = 0.3, FR = c.l8 + 0.75; // whip length; the moment the picture freezes in the lunge
  const A = { brake: [c.speed - 0.3, c.shaant - 0.1], race: [c.full - 0.15, c.l6 - 0.05], kick: [c.horn - 0.4, c.bhaag + 0.15] };
  const V = track([[0, 5.6], [c.l3, 5.6], [c.l4 - 0.4, 4.2], [c.l4, 0.3], [A.brake[0], 0.3], [A.brake[0] + 0.2, 5.4], [c.speed + 0.2, 5.4], [c.gaadi + 0.55, 0], [A.brake[1], 0], [A.brake[1] + 0.25, 0.3], [A.race[0], 0.3], [A.race[0] + 0.25, 6], [c.n60 + 0.3, 15], [A.race[1], 15], [A.race[1] + 0.25, 0.3], [A.kick[0], 0.3], [A.kick[0] + 0.2, 5.6], [A.kick[1], 5.6], [A.kick[1] + 0.25, 0.3], [c.tum, 0.3], [c.l8 - 0.1, 0.3], [c.l8 + 0.1, 3.2], [FR - 0.1, 3.2], [FR + 0.05, 0]]);
  const fast = (t) => inn(t, 0, c.l4) || inn(t, ...A.brake) || inn(t, ...A.race) || inn(t, ...A.kick) || inn(t, c.l8, FR);
  const N = Math.ceil((c.loop + 1) * 60), dist = [], gait = [], bk = []; for (let i = 0, d = 0, g = 0, b = 0; i <= N; i++) { const t = i / 60, v = V(t); dist.push(d); gait.push(g); bk.push(b); d += v / 60; g += (v < 0.02 ? 0 : 1.2 + Math.min(v, 9) * 2.0) / 60 * (fast(t) ? 1 : 0.8); b += (t >= FR ? 0 : fast(t) ? 1 : 0.3) / 60; }
  const lerpA = (a, t) => { const x = Math.max(0, Math.min(N - 1, t * 60)), i = Math.floor(x); return mix(a[i], a[i + 1], x - i); };
  // each "what if" plays from a fitting place and comes back during the whip
  const jump = (seg, from) => (t) => { const [a, b] = seg, d0 = lerpA(dist, a), d1 = lerpA(dist, b); return t < a ? 0 : t < b ? from * ramp(t, a, wh) : (d1 - d0) * ramp(t, b, wh) + from * (1 - ramp(t, b, wh)); };
  const J = [jump(A.brake, 6), jump(A.race, 34), jump(A.kick, 10)], z0 = lerpA(dist, c.l4), Z = (t) => z0 - lerpA(dist, t) + J.reduce((s, f) => s + f(t), 0);
  const wob = (t) => (inn(t, c.l3 - 0.2, c.l4) ? Math.sin((t - c.l3) * 9) * 0.13 * Math.sin(cl((t - c.l3 + 0.2) / (c.l4 - c.l3 + 0.2)) * Math.PI) : 0) + (inn(t, c.pair6 - 0.1, c.bhaag + 0.1) ? Math.sin((t - c.pair6) * 8) * 0.09 : 0) + (t > c.l8 ? 0.16 * ramp(t, c.l8 + 0.1, 0.6) : 0);
  const X = (t) => (t < c.l4 ? Math.sin(t * 1.3) * 0.12 + wob(t) * 0.5 : 0);
  const kick = (t) => (inn(t, c.pair6 - 0.05, c.bhaag + 0.2) ? Math.max(0, Math.sin((t - c.pair6 + 0.05) * 6.5)) ** 0.7 * (1 - ramp(t, c.bhaag, 0.2)) : 0);
  const braking = (t) => (inn(t, c.speed, A.brake[1]) ? ramp(t, c.speed + 0.05, 0.25) : 0), gas = (t) => (inn(t, c.full, A.race[1]) ? ramp(t, c.full + 0.1, 0.35) : 0), horn = (t) => (inn(t, c.horn - 0.05, c.pair6) ? (Math.sin((t - c.horn) * 22) > -0.2 ? 1 : 0.2) : 0);
  const kmh = (t) => (inn(t, ...A.race) ? mix(28, 62, ramp(t, c.full + 0.15, c.n60 + 0.35 - c.full)) : inn(t, ...A.brake) ? 28 * cl(V(t) / 5.4) : 28 + Math.sin(t * 3));

  // ---- the gali ----
  atmosphere(w, { preset: 'night', near: 9, far: 60, sunDisc: false, sunPower: 1.25, fill: 1.5, fog: '#262a58', dir: [0.35, 0.75, -0.4] });
  const mist = dust(w, { n: 90, box: [[-3, 0.2, -26], [3, 4, 62]], size: 0.05, color: 0xffd9a0, opacity: 0.45 });
  const road = TEX.paint(512, 1024, (g) => { g.fillStyle = '#4d4c5e'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(10,5,25,0.13)'; g.fillRect(rnd(i) * 512, rnd(i + 9) * 1024, 3, 3); } for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(28,24,44,0.5)'; g.beginPath(); g.ellipse(80 + rnd(i) * 350, rnd(i + 5) * 1024, 40 + rnd(i + 2) * 50, 28 + rnd(i + 3) * 40, rnd(i), 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(15,8,30,0.6)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { let x = rnd(i + 20) * 512, y = rnd(i + 30) * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 7 + k) - 0.5) * 70; y += 26; g.lineTo(x, y); } g.stroke(); } g.beginPath(); g.arc(300, 520, 46, 0, 7); g.fillStyle = '#35343f'; g.fill(); g.strokeStyle = '#1d1024'; g.lineWidth = 6; g.stroke(); for (let i = -3; i < 4; i++) { g.lineWidth = 3; g.beginPath(); g.moveTo(300 - 36, 520 + i * 11); g.lineTo(300 + 36, 520 + i * 11); g.stroke(); } });
  const gz = (len, zc, wd = HW * 2, xc = 0) => { const tx = road.clone(); tx.repeat.set(wd / 5.8, len / 11); tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, len), new THREE.MeshLambertMaterial({ map: tx })); m.rotation.x = -Math.PI / 2; m.position.set(xc, 0, zc); S.add(m); };
  gz(110, 29.4); gz(5.6, -22.8, 24, 14.9);
  const fT = [0, 1, 2, 3, 4, 5].map(facade), fM = fT.map((q) => new THREE.MeshLambertMaterial({ map: q, emissive: '#ffffff', emissiveMap: q, emissiveIntensity: 0.12 })), chunks = [], lamps = [];
  const wallGeo = new THREE.PlaneGeometry(8, 9);
  const plain = (x, y, z, a, b, d, col, parent, ink = 2) => w.box(x, y, z, a, b, d, col, { parent, ink });
  const poolT = TEX.paint(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#777777'); q.addColorStop(1, '#000000'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const lampAt = (g, s, z, parentZ) => { plain(s * 2.72, 0, z, 0.09, 4.3, 0.09, '#3b3f52', g); plain(s * 2.3, 4.22, z, 0.9, 0.06, 0.06, '#3b3f52', g); plain(s * 1.88, 4.12, z, 0.34, 0.1, 0.16, '#fff0c0', g, 1.6).material = new THREE.MeshBasicMaterial({ color: '#fff2c8' }); w.glow(s * 1.88, 4.08, z, 2.6, 0xffb75a, 0.75, g);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ map: poolT, color: '#ffb04a', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.set(s * 1.5, 0.012, z); g.add(pool); lamps.push([s * 1.7, 3.9, parentZ + z]); };
  for (let i = 0; i < 13; i++) { const z = ZB + 4 + i * 8, g = new THREE.Group(); g.position.z = z; S.add(g); chunks.push({ g, z });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(wallGeo, fM[(i * 2 + (s > 0 ? 3 : 0)) % 6]); m.position.set(s * HW, 4.5, 0); m.rotation.y = -s * Math.PI / 2; g.add(m); const r = (k) => rnd(i * 13 + (s > 0 ? 7 : 0) + k);
      plain(s * (HW - 0.14), 0, 0, 0.28, 0.1, 8, '#6a6478', g, 1.6); // raised edge
      for (const q of [-2, 2]) { plain(s * (HW - 0.2), 5.62, q, 0.42, 0.08, 3.2, '#8a8298', g, 1.8); if (r(q + 5) > 0.55 && !(s < 0 && Math.abs(z + q + 9.5) < 3)) { plain(s * (HW - 0.4), 3.28, q, 0.8, 0.12, 2.6, '#9a90a8', g); for (let k = 0; k < 9; k++) plain(s * (HW - 0.78), 3.4, q - 1.2 + k * 0.3, 0.025, 0.72, 0.025, '#2c2f45', g, 0); plain(s * (HW - 0.78), 4.1, q, 0.05, 0.05, 2.6, '#2c2f45', g, 1.4); if (r(q + 9) > 0.5) for (let k = 0; k < 3; k++) plain(s * (HW - 0.8), 3.62, q - 0.8 + k * 0.72, 0.03, 0.62, 0.5, ['#e2574c', '#f0c95a', '#5ab0c8', '#e58ab0'][(i + k) % 4], g, 1.4); }
        else if (r(q + 7) > 0.4) { plain(s * (HW - 0.2), 4.0, q + 0.7, 0.36, 0.5, 0.75, '#d9dbe6', g, 1.8); plain(s * (HW - 0.39), 4.08, q + 0.62, 0.02, 0.34, 0.4, '#5a6078', g, 0); } }
      if (r(1) > 0.35) { const x = s * (HW - 0.42), zz = (r(2) - 0.5) * 5; const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.28, 12), new THREE.MeshLambertMaterial({ color: '#b5583a' })); pot.position.set(x, 0.24, zz); w.ink(pot.geometry, pot, 1.6); g.add(pot); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshLambertMaterial({ color: k % 2 ? '#2f7a4a' : '#3f9a5a' })); b.position.set(x + (rnd(k) - 0.5) * 0.2, 0.5 + k * 0.09, zz + (rnd(k + 3) - 0.5) * 0.24); g.add(b); } }
      if (r(3) > 0.62) { plain(s * (HW - 0.45), 0.1, 2.9, 0.5, 0.42, 0.7, '#8a6a48', g); plain(s * (HW - 0.45), 0.52, 2.8, 0.42, 0.34, 0.5, '#a07c52', g); } }
    lampAt(g, i % 2 ? 1 : -1, i === 1 ? -3.2 : 1.2, z); }
  for (let i = 0; i < 26; i++) { const z = ZB + 2 + i * 4; w.wire([-HW, 5 + rnd(i) * 1.6, z], [HW, 5 + rnd(i + 5) * 1.6, z + (rnd(i + 8) - 0.5) * 5], 0.5); }
  // the bend: end wall with a chevron board, the lane goes right
  const end = new THREE.Group(); S.add(end); const wallAt = (x, z, ry, m) => { const q = new THREE.Mesh(wallGeo, m); q.position.set(x, 4.5, z); q.rotation.y = ry; end.add(q); };
  wallAt(-HW, ZB - 4, Math.PI / 2, fM[2]); for (let i = 0; i < 3; i++) { wallAt(1.1 + i * 8, ZB - 5.6, 0, fM[(i + 4) % 6]); wallAt(HW + 4 + i * 8, ZB, Math.PI, fM[(i + 1) % 6]); }
  const chev = TEX.paint(1024, 300, (g) => { g.fillStyle = '#ffcc1f'; g.fillRect(0, 0, 1024, 300); g.fillStyle = '#15101c'; for (let i = 0; i < 4; i++) { const x = 60 + i * 240; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 90, 30); g.lineTo(x + 190, 150); g.lineTo(x + 90, 270); g.lineTo(x, 270); g.lineTo(x + 100, 150); g.fill(); } });
  const cb = w.box(-0.2, 0.75, ZB - 5.4, 3.6, 1.05, 0.08, chev, { parent: end, ink: 3 }); cb.material.emissive = new THREE.Color('#ffffff'); cb.material.emissiveMap = chev; cb.material.emissiveIntensity = 0.55;
  const tri = TEX.paint(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 14); g.lineTo(248, 236); g.lineTo(8, 236); g.closePath(); g.fill(); g.strokeStyle = '#d6202c'; g.lineWidth = 26; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#15101c'; g.lineWidth = 20; g.beginPath(); g.moveTo(104, 206); g.lineTo(104, 150); g.quadraticCurveTo(104, 122, 150, 122); g.stroke(); g.fillStyle = '#15101c'; g.beginPath(); g.moveTo(146, 92); g.lineTo(190, 122); g.lineTo(146, 152); g.fill(); });
  plain(-2.35, 0, ZB - 2.5, 0.07, 2.6, 0.07, '#8a90a0', end); const tm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tri, transparent: true, alphaTest: 0.4 })); tm.position.set(-2.35, 2.75, ZB - 2.44); end.add(tm);
  const eg = new THREE.Group(); S.add(eg); lampAt(eg, -1, ZB - 4.4, 0);
  // parked: the car the dogs burst out from, and a second one further on
  const parked = (x, z, col, dk) => { const g = new THREE.Group(); g.position.set(x, 0.35, z); g.scale.setScalar(0.92); S.add(g); suvBody(w, g, { paint: col, dark: dk, plate: 'GALI 420' }); const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.9), new THREE.MeshBasicMaterial({ color: 0x0c0618, transparent: true, opacity: 0.5, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, 0.01, z); S.add(sh); return g; };
  parked(-1.95, Z(0) + 4.6, '#3f7fc0', '#17171d'); parked(1.95, 14, '#d9d9de', '#17171d');

  // ---- the three advisers' places ----
  const PR = [-2.05, 0, -3.3], RO = [1.95, 0.1, -6.6], BU = [-2.18, 3.4, -9.6];
  { const g = new THREE.Group(); S.add(g); const bz = PR[2]; for (const q of [-0.95, 0.95]) { plain(-2.72, 0, bz + q, 0.34, 2.1, 0.34, '#c9a27e', g); plain(-2.72, 2.1, bz + q, 0.42, 0.1, 0.42, '#e8d6b8', g); w.glow(-2.72, 2.36, bz + q, 0.9, 0xffd890, 0.9, g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff3cf' })); b.position.set(-2.72, 2.3, bz + q); g.add(b); }
    for (let i = 0; i < 7; i++) plain(-2.66, 0.1, bz - 0.66 + i * 0.22, 0.03, 1.75, 0.03, '#26304f', g, 0); for (const y of [0.35, 1.1, 1.8]) plain(-2.66, y, bz, 0.04, 0.05, 1.5, '#26304f', g, 1.2); }
  { const g = new THREE.Group(); S.add(g); const z = RO[2]; plain(2.82, 0, z, 0.1, 2.6, 3.0, TEX.paint(512, 440, (q) => { q.fillStyle = '#7d879c'; q.fillRect(0, 0, 512, 440); for (let i = 0; i < 30; i++) { q.fillStyle = i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.28)'; q.fillRect(0, i * 15, 512, 6); } q.fillStyle = '#ffffff'; q.font = '900 54px "Baloo 2", sans-serif'; q.textAlign = 'center'; q.fillText('DUKAAN BAND HAI', 256, 250); }), g);
    const bd = TEX.paint(768, 160, (q) => { q.fillStyle = '#1f7a5a'; q.fillRect(0, 0, 768, 160); q.strokeStyle = '#ffd23f'; q.lineWidth = 12; q.strokeRect(10, 10, 748, 140); q.fillStyle = '#fff4c8'; q.font = '900 88px "Baloo 2", sans-serif'; q.textAlign = 'center'; q.fillText('SHARMA KIRANA', 384, 112, 700); }), m = plain(2.7, 2.6, z, 0.14, 0.62, 3.1, bd, g); m.material.emissive = new THREE.Color('#fff'); m.material.emissiveMap = bd; m.material.emissiveIntensity = 0.5; plain(2.55, 3.26, z, 0.08, 0.06, 2.2, '#f4fbff', g, 1).material = new THREE.MeshBasicMaterial({ color: '#f4fbff' }); w.glow(2.5, 3.25, z, 2.2, 0xcfe4ff, 0.6, g); plain(2.45, 0, z, 0.75, 0.1, 3.2, '#8a8298', g); }
  { const g = new THREE.Group(); S.add(g); const z = BU[2], y = BU[1]; plain(-2.4, y - 0.14, z, 1.0, 0.14, 2.8, '#b8aac2', g); for (let k = 0; k < 13; k++) plain(-1.94, y, z - 1.32 + k * 0.22, 0.03, 0.62, 0.03, '#26304f', g, 0); plain(-1.94, y + 0.62, z, 0.06, 0.06, 2.8, '#26304f', g, 1.6); plain(-2.86, y, z + 0.1, 0.06, 2.0, 1.0, '#ffcf7a', g).material = new THREE.MeshBasicMaterial({ color: '#ffcf7a' }); w.glow(-2.75, y + 1.2, z + 0.1, 2.6, 0xffb75a, 0.55, g); }

  // ---- lights: moon + sky from atmosphere(), three lamp lights that move to the nearest lamps, the headlamp ----
  const PL = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb560', 0, 11, 1.4); S.add(l); return l; });
  const scooty = new Scooty(w, S).seat({ ...who('c_tum'), accessory: 'helmet' }), head = new THREE.SpotLight('#fff0cc', 60, 24, 0.5, 0.7, 1.2); S.add(head, head.target); const hg = w.glow(0, 0, 0, 0.5, 0xfff0cc, 0.8);
  const fill = new THREE.PointLight('#ffd9b0', 2.2, 5, 1.2); S.add(fill); scooty.card.material = w.flat({ map: scooty.tex, transparent: true, alphaTest: 0.35 }); // keeps faces of dogs and Tum readable
  // ---- people ----
  const P = (o) => o; const showing = (t) => !inn(t, A.race[0] + 0.1, A.race[1] + 0.15);
  const adv = (id, name, at, s, act, tint) => w.person(who(id), ...at, (t0) => { const t = loopT(t0); return { ...life(t, s), talk: talk(name, t), hide: !showing(t) || t < 4, ...act(t) }; }, tint);
  adv('c_priya', 'PRIYA', PR, 3, (t) => ({ view: 'three', facing: 1, expr: t < c.speed ? 'angry' : t < c.l5 ? 'neutral' : 'scared', arm: t < c.speed - 0.2 ? 'wave' : inn(t, c.shaant, c.l5) ? 'point' : 'down' }));
  adv('c_rohan', 'ROHAN', RO, 5, (t) => ({ ...(inn(t, A.kick[0], A.kick[1] + 0.2) || !showing(t) || t < 4 ? { hide: true } : {}), view: 'three', facing: -1, expr: inn(t, c.l5, c.ruke) ? 'angry' : inn(t, c.ruke, c.l6) ? 'smug' : 'scared', arm: inn(t, c.l5 - 0.1, c.ruke) ? 'shrug' : inn(t, c.ruke, c.l6) ? 'point' : 'down' }));
  adv('c_bunty', 'BUNTY', BU, 4, (t) => ({ view: 'three', facing: 1, expr: inn(t, c.l6 - 0.1, c.l7) ? 'scream' : 'scared', arm: inn(t, c.l6, c.mod6) ? 'wave' : inn(t, c.mod6, c.l7) ? 'point' : 'head' }));
  const cards = w.people.slice();

  // ---- the dogs: place relative to the scooty ----
  const dogs = Object.entries(DOGS).map(([k, d]) => new Dog(S, d));
  const HOME = [[0.66, 0.42], [-0.72, 0.5], [1.02, 1.3], [-1.0, 1.45], [0.2, 1.75]], RING = [[0.85, 0.05], [-0.95, 0.2], [1.25, 1.05], [-1.1, 1.3], [0.15, 1.85]];
  const dogAt = (i, t) => { const [hx, hz] = HOME[i], g = lerpA(gait, t) * (1 + i * 0.03) + i * 1.7, b = lerpA(bk, t); let x = hx + Math.sin(b * 1.7 + i * 2) * 0.09, z = hz + Math.sin(b * 1.2 + i * 1.3) * 0.16, yaw = -Math.sign(hx) * 0.14, look = Math.sign(hx) * 0.35, run = cl(V(t) / 1.2 + 0.15), leap = 0, pitch = 0, nod = 0, crouch = 0, bark = Math.max(0, Math.sin(b * (7.5 + i * 0.7) + i * 2.1)) ** 0.6;
    if (i >= 3) { const k = ramp(t, i === 3 ? 0.2 : 0.5, 2.9); x = mix(i === 3 ? -1.0 : -0.75, x, k); z = mix(i === 3 ? 2.5 : 3.3, z, k); yaw = mix(-0.45, yaw, k); if (t < 1) leap = Math.sin(cl((t + 0.45) / 1.1) * Math.PI) * 0.22; }
    if (inn(t, ...A.brake)) { const k = ramp(t, c.gaadi - 0.2, 0.9) * (1 - ramp(t, A.brake[1] - 0.05, 0.05)); x = mix(x, RING[i][0], k); z = mix(z, RING[i][1], k); yaw = mix(yaw, Math.atan2(x, z - 0.0) * 0.8, k * 0.8); look = mix(look, 0, k); run *= 1 - k * 0.85; bark *= 1 - 0.45 * k; }
    if (inn(t, ...A.race)) z += 4.2 * ramp(t, c.n60, 2.2) * (1 + i * 0.12);
    if (i === 0 && inn(t, c.pair - 0.6, c.aage)) { const q = Math.max(0, Math.sin((t - c.pair + 0.35) * 5)); const w0 = ramp(t, c.pair - 0.6, 0.3) * (1 - ramp(t, c.aage - 0.3, 0.3)); x = mix(x, 0.56 - 0.07 * q, w0); z = mix(z, 0.56 - 0.17 * q, w0); yaw = mix(yaw, 0.42, w0); nod = -0.38 * w0; crouch = 1.4 * w0; look = mix(look, 0.1, w0); bark = Math.max(bark * 0.5, q > 0.15 ? 1 - q * 0.35 : 0.3); }
    if (inn(t, ...A.kick) && i === 0) { const q = kick(t); x = 1.26 + 0.18 * q; z = 0.2 + 0.05 * q; yaw = 0.8; look = 0; bark = 1; nod = 0.25 * q; pitch = 0.12 * q; }
    if (t >= c.l8 - 0.1 && i === 0) { const q = ramp(t, c.l8, FR - c.l8); x = mix(x, 0.62, q); z = mix(z, -0.12, q); leap = Math.sin(q * Math.PI * 0.62) * 0.36; pitch = 0.2 * q; look = mix(look, 0.75, q); bark = mix(bark, 1, q); yaw = mix(yaw, 0.5, q); }
    if (t >= c.l8 && i === 1) { bark = 1; }
    return { x: X(t) + x, z: Z(t) + z, yaw, phase: g, run, bark, leap, pitch, look, nod, crouch, wag: b * 9 }; };

  // ---- camera: R = rides with the scooty, F = fixed in the gali ----
  let now = null; const at = (t) => (now === null ? t : now); // while one frame is exposed the story stands still, so only the camera's own move blurs
  const R = (q) => (t0) => { const t = at(t0); return [q[0] + X(t) * 0.8, q[1], q[2] + Z(t)]; }, face = (t0) => { const t = at(t0); return [X(t) * 0.9 - wob(t) * 1.3, 1.49, Z(t) + 0.14]; }, F = (q) => q;
  const hd = (q, dy) => [q[0], q[1] + dy, q[2]], hPR = hd(PR, 1.42), hRO = hd(RO, 1.46), hBU = hd(BU, 1.05), dogHead = (i, off = [0, 0, 0]) => (t0) => { const t = at(t0), d = dogAt(i, t), s = Object.values(DOGS)[i].size; return [d.x - Math.sin(d.yaw) * 0.45 * s + off[0], d.leap + 0.68 * s + off[1], d.z - Math.cos(d.yaw) * 0.45 * s + off[2]]; };
  const spin = (t) => { const k = sm((t - FR) / (c.comment - FR)), a = mix(2.4, 3.36, k), r = mix(2.45, 2.1, k); return [X(t) + 0.1 * (1 - k) + Math.sin(a) * r, mix(0.85, 1.22, k), Z(t) + 0.1 + Math.cos(a) * r]; }; // bullet time: round the frozen lunge, ending on Tum's face
  const endL = (t) => { const f = face(t); return [f[0] + 0.23, 1.3, f[2]]; };
  // Flights (RULES 8.0d): fast travel, arrive on the word, slow push while it is explained.
  const dog = (i, off) => { const h = dogHead(i); return (t) => h(t).map((v, k) => v + off[k]); };
  const DR = [c.l7 + 0.45, c.tum - 0.3], drone = (t0) => { const t = at(t0), k = 1 - (1 - cl((t0 - DR[0]) / (DR[1] - DR[0]))) ** 1.6, a = mix(2.55, 3.55, k); return [X(t) + Math.sin(a) * mix(3.8, 2.4, k), mix(6.6, 3.0, k), Z(t) + Math.cos(a) * mix(4.3, 2.9, k)]; }; // goes on up out of the kick, then sinks round the front, looking down on the ring of dogs
  const K = [
    { t: 0, p: R([-0.66, 0.5, -1.8]), l: R([0.1, 0.98, 0.25]), y: 1010, fov: 73, roll: -0.09, focus: 2.3 },            // frame 0: on the road, right in front of the wheel, Tum screams over it, dogs on both sides
    { t: c.sunsaan - 0.1, p: R([-1.0, 0.36, -1.75]), l: R([-0.2, 1.0, 0.3]), y: 1070, fov: 72, roll: -0.03, focus: 1.9 },   // slides past the front wheel
    { t: c.achanak + 0.1, p: R([-0.5, 0.34, -0.95]), l: R([-0.55, 0.62, 0.75]), y: 960, fov: 70, roll: 0.09, focus: 0.9 },  // "achanak": down among the paws, the dogs run into the lens
    { t: c.kutte + 0.15, p: R([1.35, 1.0, -2.1]), l: R([0.0, 0.72, 0.6]), y: 1000, fov: 66, roll: 0.06, focus: 2.4 },        // "5 kutte": over the bars to the side, all of them and Tum
    { t: c.l2 - 0.02, p: R([1.95, 1.05, -0.95]), l: R([0.0, 0.7, 0.65]), y: 1000, fov: 64, roll: 0.01, focus: 2.6 },
    { t: c.l2 + 0.42, p: R([1.0, 0.36, -1.15]), l: R([0.26, 0.42, -0.04]), y: 830, fov: 50, roll: -0.06 },                  // dives to his foot and the teeth
    { t: c.aage - 0.16, p: R([0.78, 0.3, -0.74]), l: R([0.27, 0.42, -0.02]), y: 830, fov: 46, roll: -0.02 },
    { t: c.aage + 0.24, p: R([0.62, 2.0, 1.9]), l: R([0.12, 1.1, -6]), y: 880, fov: 56, roll: 0.05, focus: 9 },             // up over his shoulder: the bend
    { t: c.l3 + 0.05, p: R([0.95, 1.72, 0.75]), l: R([0.1, 1.1, -7]), y: 880, fov: 50, roll: 0.02, focus: 12 },             // flies on past him towards it
    { t: c.l3 + 0.42, p: R([1.35, 1.35, -0.75]), l: face, y: 830, fov: 54, roll: -0.05 },                                    // round the bars to his face
    { t: c.giroge + 0.35, p: R([0.42, 1.12, -1.3]), l: face, y: 800, fov: 52, roll: 0.15 },                                  // "giroge": the picture tips over with the scooty
    { t: c.kaat - 0.32, p: R([-0.1, 1.18, -1.25]), l: face, y: 800, fov: 52, roll: 0.04 },
    { t: c.kaat + 0.06, p: dog(1, [0.12, -0.08, -0.86]), l: dogHead(1), y: 880, fov: 46, roll: -0.05 },                      // "kaat": drops to the teeth beside him
    { t: c.l4 - 0.1, p: dog(1, [0.12, 0.0, -0.66]), l: dogHead(1), y: 880, fov: 46, roll: 0.03 },
    { t: c.l4 + 0.27, p: F([0.75, 0.95, -5.5]), l: hPR, y: 770, fov: 50, roll: 0.05 },                                       // across the lane to Priya
    { t: A.brake[0] - 0.02, p: F([-0.82, 1.34, -4.3]), l: hPR, y: 760, fov: 47, roll: 0 },
    { t: A.brake[0] + wh, p: R([0.22, 1.72, 0.2]), l: R([0.16, 1.03, -0.3]), y: 860, fov: 72, roll: 0.03, hide: 1 },         // his eyes: the brake hand
    { t: c.aankhon - 0.22, p: R([0.04, 1.34, -0.04]), l: R([0.03, 1.05, -0.3]), y: 860, fov: 62, roll: -0.02, hide: 1 },       // sinks to the speedometer: 0
    { t: c.aankhon + 0.14, p: dog(0, [-0.66, 0.16, -1.1]), l: dogHead(0), y: 830, fov: 42, roll: 0.06 },                     // the eyes he must not look into
    { t: A.brake[1] - 0.02, p: dog(0, [-0.25, 0.05, -0.45]), l: dogHead(0), y: 830, fov: 38, roll: 0.01 },
    { t: A.brake[1] + wh, p: F([-1.5, 1.38, -4.35]), l: hPR, y: 770, fov: 48, roll: -0.05 },                                 // Priya close, then the camera backs off
    { t: c.l5 - 0.1, p: F([0.1, 1.05, -6.0]), l: hPR, y: 780, fov: 46, roll: 0 },
    { t: c.l5 + 0.24, p: F([-0.55, 0.5, -4.3]), l: hRO, y: 790, fov: 50, roll: -0.09 },                                      // Rohan, from the ground
    { t: A.race[0] - 0.02, p: F([1.2, 1.25, -5.5]), l: hRO, y: 780, fov: 47, roll: -0.01 },
    { t: A.race[0] + wh, p: R([0.3, 1.66, 0.16]), l: R([0.2, 1.03, -0.3]), y: 860, fov: 72, roll: -0.05, hide: 1 },          // throttle
    { t: c.n60 + 0.42, p: R([0.05, 1.4, -0.02]), l: R([0.03, 1.05, -0.3]), y: 860, fov: 64, roll: 0.02, hide: 1 },           // into the speedometer: 60
    { t: c.n60 + 0.85, p: R([-0.95, 0.4, -2.5]), l: R([0.0, 0.95, 0.5]), y: 960, fov: 68, roll: 0.09, focus: 2.6 },          // out on the road in front of the racing wheel
    { t: A.race[1] - 0.02, p: R([0.7, 1.75, -1.45]), l: R([0.0, 0.95, 1.0]), y: 960, fov: 64, roll: -0.02, focus: 2.8 },        // lifts: the dogs fall back
    { t: A.race[1] + wh + 0.05, p: F([0.75, 1.0, -7.3]), l: hBU, y: 770, fov: 50, roll: 0.08 },                              // up to the balcony from the ground
    { t: A.kick[0] - 0.02, p: F([-0.35, 3.75, -8.35]), l: hBU, y: 760, fov: 48, roll: 0.0 },                                 // rises to Bunty's eyes
    { t: A.kick[0] + 0.3, p: R([0.08, 1.78, 0.24]), l: R([-0.18, 1.03, -0.29]), y: 860, fov: 56, roll: 0.05, hide: 1 },      // thumb on the horn
    { t: c.pair6 - 0.08, p: R([-0.17, 1.38, -0.05]), l: R([-0.2, 1.03, -0.28]), y: 860, fov: 56, roll: 0, hide: 1 },
    { t: c.pair6 + 0.26, p: R([1.6, 0.55, -2.3]), l: R([0.45, 0.8, 0.0]), y: 920, fov: 56, roll: -0.09 },                   // the kick, very close to the teeth
    { t: c.bhaag + 0.05, p: R([1.75, 0.95, -0.95]), l: R([0.45, 0.98, 0.05]), y: 900, fov: 60, roll: 0.02 },
    { t: DR[0], p: drone, l: R([0, 0.35, 0.2]), y: 860, fov: 52, roll: 0.05 },                                               // the drone over the lane
    { t: DR[1], p: drone, l: R([0, 1.05, 0.1]), y: 930, fov: 50, roll: -0.02 },
    { t: c.tum + 0.14, p: R([-0.34, 1.34, -2.0]), l: face, y: 960, fov: 54, roll: 0.02 },                                   // TUM: falls onto his face
    { t: c.l8 - 0.05, p: R([-0.06, 1.43, -1.25]), l: face, y: 960, fov: 52, roll: 0 },
    { t: c.l8 + 0.28, p: R([2.0, 0.5, -1.55]), l: R([0.25, 0.7, 0.05]), y: 1010, fov: 58, roll: 0.05 },                      // the lead dog leaps at the tyre
    { t: FR, p: spin, l: R([0.25, 0.65, 0.05]), y: 1000, fov: 56, roll: 0.04 },
    { t: c.comment, p: spin, l: endL, y: 930, fov: 56, roll: 0 },                                                                // time stands still: round the leap to his face
    { t: c.card + 0.6, p: R([-0.12, 1.3, -1.5]), l: endL, y: 930, fov: 54, roll: 0.01 },                                     // calm, so the ask can be read
  ];
  const hideCard = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++; const k = (t - K[i].t) / (K[i + 1].t - K[i].t); return K[i].hide && K[i + 1].hide ? true : K[i + 1].hide ? k > 0.5 : K[i].hide ? k < 0.35 : false; };
  const rig = new Rig(w, K, { W, H, smooth: 2, drift: 0.012, shake: [{ t: c.pair, amp: 0.03 }, { t: c.kaat, amp: 0.03 }, { t: FR, amp: 0.05, dur: 0.5 }], jitter: (t) => { const v = Math.min(1, V(t) / 6) * (fast(t) ? 1 : 0); return [Math.sin(t * 37) * 0.007 * v, Math.sin(t * 43 + 1) * 0.009 * v, 0]; } });

  const calm = new THREE.Color('#c4c9ee'), warmC = new THREE.Color('#fff0da');
  const stage = (t) => {
    const z = Z(t), x = X(t); for (const q of chunks) q.g.visible = Math.abs(q.z - z) < 44; mist(t);
    const near = lamps.map((q) => [Math.abs(q[2] - z), q]).sort((a, b) => a[0] - b[0]).slice(0, 3); PL.forEach((l, i) => { const [d, q] = near[i]; l.position.set(...q); l.intensity = 17 * cl((15 - d) / 4); });
    const warmAt = (zz) => Math.max(...lamps.map((q) => cl(1 - Math.abs(q[2] - zz) / 4.5))), tint = (zz) => calm.clone().lerp(warmC, 0.35 + 0.65 * warmAt(zz));
    const calmT = inn(t, c.gaadi, A.brake[1]);
    scooty.pose(t, { x, z, roll: wob(t), steer: -wob(t) * 1.2, spin: lerpA(dist, t) / 0.225, speed: kmh(t), brake: braking(t), throttle: gas(t), horn: horn(t), kick: kick(t), kickTo: [0.74, 0.7, -0.12], hideCard: hideCard(t),
      rider: { ...life(t, 1), blink: t > FR ? 0 : life(t, 1).blink, lean: 0, expr: t < c.sunsaan ? 'terror' : t < c.kutte ? 'scared' : inn(t, c.l3, c.l4) || inn(t, c.l8, 99) || inn(t, c.pair6, c.bhaag) ? 'terror' : inn(t, c.n60, c.l6) ? 'terror' : calmT ? 'neutral' : 'scared', lookX: inn(t, 0, c.l2) ? Math.sin(t * 2.4) * 1.6 : inn(t, c.tum, c.l8) ? Math.sin((t - c.tum) * 5) * 1.4 : t > FR ? 0.9 : 0, lookY: t < c.l2 ? 0.8 : t > FR ? 1.2 : 0, tilt: Math.sin(Math.min(t, FR) * 3) * 0.4 } });
    scooty.tint(tint(z)); dogs.forEach((d, i) => d.pose(dogAt(i, t)));
    head.position.set(x, 0.97, z - 0.55); head.target.position.set(x - scooty.steer.rotation.y * 3, 0, z - 7); hg.position.set(x, 0.97, z - 0.56); const front = w.cam.position.z < z - 0.6; hg.material.opacity = front ? 0.32 : 0; const Cp = w.cam.position; fill.position.set(Cp.x, Cp.y + 0.7, Cp.z);
    cards.forEach((q) => q.m.material.color.copy(tint(q.z).lerp(warmC, 0.35)));
  };
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const g2 = cvs.getContext('2d'); let last = null; const v = new THREE.Vector3();
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline; const T = loopT(t);
    if (last !== t) { last = t; let first = true; now = T; rig.smooth = T < 0.02 ? 0 : 2; // frame 0 without motion blur
      rig.expose(T, () => { if (first) { first = false; stage(T); w.draw(t); } else w.shoot(); }, g2); now = null;
      const fl = T >= FR ? Math.exp(-(T - FR) * 9) : 0; if (fl > 0.02) { g2.fillStyle = `rgba(255,255,255,${0.75 * fl})`; g2.fillRect(0, 0, W, H); } } // freeze flash
    ctx.drawImage(cvs, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const out = [], add = (q, ok = true) => { if (!ok) return; v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); };
    add(scooty.head, scooty.card.visible); if (showing(T) && T > 4) { add(hPR); add(hRO); add(hBU); } return out;
  };
}
