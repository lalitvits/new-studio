// Gyan #15: a bike slip on an evening city road, one 3D scene. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (for the QA).
// Moments come from project.series.cues (real word times). Metres, y up. The rider's helmet lies at the origin, body towards the camera's left front;
// traffic comes from -z, the footpath is at +x, the divider at -x. Each advice is played for a moment as "what if" (hands on the strap / under the shoulders / on the visor).
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { atmosphere, dust } from '../../js/world3d/look.js';
import { suvBody } from '../../js/world3d/car.js';
import { Scooty } from '../../js/world3d/scooty.js';
import { PlanarReflection, material } from '../../js/fx/three/index.js';
import { motorbike, fallenRider, HelpArm, phone108, facade, rnd } from './props3d.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d), out3 = (x) => 1 - (1 - cl(x)) ** 2.4;
const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t < b) return mix(va, vb, sm((t - a) / Math.max(1e-3, b - a))); } return keys[keys.length - 1][1]; };

export async function build(p) {
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id), w = new World(W, H, { mood: 'night', env: 'night', exposure: 1.08, dof: { aperture: 0.3, max: 16 }, ...(p.series.cinema || {}) }), S = w.scene;
  let env = null, rate = 60, tl = null; const FR = c.one - 0.08; // the picture freezes
  const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const fz = (t) => (t < FR ? t : t < c.dost - 0.35 ? FR : t - (c.dost - 0.35 - FR)), life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  const plain = (x, y, z, a, b, d, col, parent = S, ink = 2, o = {}) => w.box(x, y, z, a, b, d, col, { parent, ink, ...o });
  const lit = (x, y, z, a, b, d, col, k = 2, parent = S) => { const m = plain(x, y, z, a, b, d, col, parent, 1.2); m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) }); return m; };

  // ---- the road ----
  const air = atmosphere(w, { preset: 'dusk', near: 14, far: 75, area: 6.5, focus: [0, 0, -0.5], top: '#232a6a', mid: '#8d5296', horizon: '#ff9560', fog: '#a7688a', sunPower: 1.5, fill: 1.25, dir: [-0.62, 0.5, 0.42], sunDisc: false }); void air;
  const mist = dust(w, { n: 70, box: [[-5, 0.2, -10], [5, 3.5, 5]], size: 0.04, color: 0xffd2a0, opacity: 0.4 });
  const road = TEX.paint(1024, 1024, (g) => { g.fillStyle = '#4a4a5c'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 5200; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(10,5,25,0.15)'; g.fillRect(rnd(i) * 1024, rnd(i + 9) * 1024, 4, 4); }
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(24,22,42,0.35)'; g.beginPath(); g.ellipse(rnd(i) * 1024, rnd(i + 5) * 1024, 60 + rnd(i + 2) * 90, 40 + rnd(i + 3) * 60, rnd(i), 0, 7); g.fill(); } g.strokeStyle = 'rgba(15,8,30,0.5)'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { let x = rnd(i + 20) * 1024, y = rnd(i + 30) * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 7 + k) - 0.5) * 100; y += 34; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(240,236,220,0.82)'; for (const y of [90, 602]) g.fillRect(498, y, 28, 290); });
  const ground = (x, wd) => { const tx = road.clone(); tx.repeat.set(1, 80 / 7.2); tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, 80), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55, metalness: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0, -20); m.receiveShadow = true; S.add(m); return m; };
  const g1 = ground(0, 7.2), g2x = ground(-8.0, 7.2); new PlanarReflection(w, { at: [0, 0.004, -8], size: [7.2, 40], strength: 0.3, roughness: 0.9, falloff: 1.1, resolution: 0.5, hide: [g1, g2x] }); // a little damp: lamps and headlights shine in it
  for (let i = 0; i < 40; i++) { const z = 14 - i * 1.4, col = i % 2 ? '#f2c230' : '#2a2733'; plain(3.72, 0, z, 0.24, 0.16, 1.4, col, S, 1.4); plain(-3.75, 0, z, 0.24, 0.2, 1.4, col, S, 1.4); }
  plain(5.4, 0, -14, 3.2, 0.14, 56, TEX.tiles('#a98f8c', 'rgba(50,26,50,0.5)', 3.2, 40), S, 0); plain(-4.2, 0, -14, 0.7, 0.16, 56, '#4a5a3a', S, 0);
  const leafM = ['#2f6a42', '#3c8250', '#28583c'].map((q) => new THREE.MeshLambertMaterial({ color: q }));
  const bush = (x, y, z, r, n, seed) => { for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r * (0.7 + rnd(seed + k) * 0.6), 9, 7), leafM[k % 3]); m.position.set(x + (rnd(seed + k * 3) - 0.5) * r * 2.4, y + rnd(seed + k * 5) * r, z + (rnd(seed + k * 7) - 0.5) * r * 2.4); S.add(m); } };
  for (let i = 0; i < 12; i++) bush(-4.2, 0.3, 8 - i * 3.6, 0.22, 5, i * 11);
  const fT = [0, 1, 2, 3, 4, 5].map(facade), fM = fT.map((q) => new THREE.MeshLambertMaterial({ map: q, emissive: '#ffffff', emissiveMap: q, emissiveIntensity: 0.2 })), wall = new THREE.PlaneGeometry(8, 9);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const m = new THREE.Mesh(wall, fM[(i * 2 + (s > 0 ? 0 : 3)) % 6]); m.position.set(s > 0 ? 7 : -12, 4.5, 14 - i * 8); m.rotation.y = -s * Math.PI / 2; S.add(m); if (s > 0) { plain(6.6, 3.15, 14 - i * 8, 0.9, 0.08, 7.6, ['#c2413a', '#2f7a86', '#d0923a'][i % 3], S, 1.6); } }
  { const sky = TEX.paint(1024, 256, (g) => { g.clearRect(0, 0, 1024, 256); for (let i = 0; i < 26; i++) { const h = 60 + rnd(i) * 170, x = i * 40; g.fillStyle = ['#4a3560', '#543a66', '#40305a'][i % 3]; g.fillRect(x, 256 - h, 42, h); for (let k = 0; k < 14; k++) if (rnd(i * 17 + k) > 0.55) { g.fillStyle = '#ffce7a'; g.fillRect(x + 6 + (k % 3) * 11, 256 - h + 12 + Math.floor(k / 3) * 24, 6, 10); } } }); for (const [z, r] of [[-58, 0], [22, Math.PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 15), new THREE.MeshBasicMaterial({ map: sky, transparent: true, fog: false })); m.position.set(0, 7, z); m.rotation.y = r; S.add(m); } }
  const lampAt = (x, z, s) => { plain(x, 0, z, 0.1, 5, 0.1, '#3b3f52'); plain(x - s * 0.6, 4.95, z, 1.3, 0.07, 0.07, '#3b3f52'); lit(x - s * 1.15, 4.84, z, 0.42, 0.1, 0.2, '#ffd9a0', 2.6); w.glow(x - s * 1.15, 4.8, z, 2.6, 0xffb75a, 0.6); }; for (const z of [2.2, -7, -16, -25, -34]) { lampAt(4.1, z, 1); lampAt(-4.2, z - 4, 1); }
  const L1 = new THREE.PointLight('#ffb868', 34, 13, 1.5); L1.position.set(2.9, 4.6, 2.0); S.add(L1); const L2 = new THREE.PointLight('#ffb868', 30, 13, 1.5); L2.position.set(2.9, 4.6, -7); S.add(L2);
  for (const [x, z] of [[5.9, -3.4], [5.9, -12.5]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 2.6, 10), new THREE.MeshLambertMaterial({ color: '#6a4632' })); t.position.set(x, 1.4, z); w.ink(t.geometry, t, 1.6); S.add(t); bush(x, 2.9, z, 0.65, 12, z * -7); } // trees on the footpath
  plain(5.7, 0.14, 0.4, 0.5, 0.45, 1.5, '#8a5a3a', S, 2, { mat: 'warmWood' }); plain(6.0, 0.6, 0.4, 0.08, 0.5, 1.5, '#8a5a3a', S, 2, { mat: 'warmWood' }); // bench
  const sg = TEX.paint(512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(256, 30); g.lineTo(492, 466); g.lineTo(20, 466); g.closePath(); g.fill(); g.strokeStyle = '#d6202c'; g.lineWidth = 46; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#15101c'; g.lineWidth = 34; g.beginPath(); g.moveTo(210, 400); g.lineTo(210, 300); g.quadraticCurveTo(210, 240, 300, 240); g.stroke(); g.fillStyle = '#15101c'; g.beginPath(); g.moveTo(290, 186); g.lineTo(372, 240); g.lineTo(290, 296); g.fill(); });
  plain(3.95, 0, -5.2, 0.07, 2.6, 0.07, '#8a90a0'); { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshLambertMaterial({ map: sg, transparent: true, alphaTest: 0.4, emissive: '#fff', emissiveMap: sg, emissiveIntensity: 0.35 })); m.position.set(3.95, 2.75, -5.15); S.add(m); } // the turn
  // skid marks: where bike and rider came from
  const skid = TEX.paint(128, 512, (g) => { g.clearRect(0, 0, 128, 512); for (const [x, wd, a] of [[30, 16, 0.75], [76, 7, 0.5], [92, 5, 0.35]]) { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, `rgba(12,8,20,0)`); q.addColorStop(0.25, `rgba(12,8,20,${a})`); q.addColorStop(1, `rgba(12,8,20,${a * 0.8})`); g.fillStyle = q; g.fillRect(x, 0, wd, 512); } });
  const mark = (x0, z0, x1, z1, wd) => { const l = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.PlaneGeometry(wd, l), new THREE.MeshBasicMaterial({ map: skid, transparent: true, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, Math.atan2(x0 - x1, z0 - z1), 'XYZ'); m.position.set((x0 + x1) / 2, 0.007, (z0 + z1) / 2); S.add(m); return m; };
  const blob = (x, z, a, b, r = 0, o = 0.5) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x0c0618, transparent: true, opacity: o, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, r); m.scale.set(a, b, 1); m.position.set(x, 0.009, z); S.add(m); return m; };

  // ---- bike and rider: they slide while the first line is spoken, then lie still ----
  const STOP = c.gayi + 0.1, bike = motorbike(w, S), BE = [-1.75, -0.9], B0 = [-0.55, -1.9]; mark(-0.2, -7, BE[0], BE[1], 0.5);
  const bikeAt = (t) => { const k = out3((t + 0.8) / (STOP + 0.8)); return { x: mix(-0.1, BE[0], k), z: mix(-3.4, BE[1], k), yaw: mix(0.2, 2.25, k), k }; }; void B0;
  const rider = fallenRider(w, S), YAW = 2.447, riderAt = (t) => { const k = out3((t + 0.7) / (1.5 + 0.7)); return { x: mix(0.35, 0, k), z: mix(-2.6, 0, k), yaw: mix(YAW + 0.75, YAW, k), k }; }; mark(0.5, -6, 0, 0.35, 0.35);
  const rs = blob(0, 0, 0.32, 1.0), bs = blob(...BE, 0.55, 1.05);
  const sparkN = 900, sparkP = new Float32Array(sparkN * 3), spG = new THREE.BufferGeometry(); spG.setAttribute('position', new THREE.BufferAttribute(sparkP, 3)); const spark = new THREE.Points(spG, new THREE.PointsMaterial({ size: 0.042, color: new THREE.Color('#ffb040').multiplyScalar(4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: TEX.paint(32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }) })); spark.frustumCulled = false; S.add(spark);
  const sparkL = new THREE.PointLight('#ff9a3a', 0, 4, 1.6); S.add(sparkL);
  const sparks = (t) => { for (let i = 0; i < sparkN; i++) { const n = i % 6, j = (i - n) / 6, L0 = 0.28 + rnd(j) * 0.3, birth = Math.floor((t + rnd(j + 40)) / L0) * L0 - rnd(j + 40), a = t - birth - n * 0.007, q = bikeAt(birth), on = birth < STOP - 0.35 && a >= 0; const vx = (rnd(j + 7) - 0.4) * 2.6, vy = 0.8 + rnd(j + 13) * 2.4, vz = -0.4 - rnd(j + 21) * 2.6 + 2.4 * (1 - q.k); sparkP[i * 3] = q.x + vx * a; sparkP[i * 3 + 1] = on ? Math.max(0.02, 0.06 + vy * a - 4.6 * a * a) : -5; sparkP[i * 3 + 2] = q.z + 0.1 + vz * a; } spG.attributes.position.needsUpdate = true; const q = bikeAt(t), k = t < STOP - 0.35 ? 1 : 0; sparkL.position.set(q.x, 0.25, q.z + 0.2); sparkL.intensity = k * (7 + 4 * Math.sin(t * 57)); };

  // ---- traffic: comes closer all the time ----
  const Zc = track([[0, -30], [c.par, -17], [c.log, -9.2], [c.l3, -8.4], [c.l6, -7.6], [c.tum, -6.9], [FR, -6.5], [c.dost, -6.5], [c.aur, -6.2]]), cars = [];
  for (const [x, dz, col, dk, pl] of [[1.75, 0, '#e6e6ec', '#1b1b22', 'GYAN 108'], [-1.85, -1.5, '#c22a30', '#17171d', 'CHOR 420'], [1.7, -6.2, '#2f6fb8', '#17171d', 'KAL 2027'], [-1.8, -7.8, '#e8b23a', '#17171d', 'TAXI 22']]) { const g = new THREE.Group(); g.rotation.y = Math.PI; S.add(g); const b = suvBody(w, g, { paint: col, dark: dk, plate: pl }), hl = [-0.62, 0.62].map((s) => w.glow(s, 0.45, -2.3, 1.15, 0xfff0cc, 0.85, g)); cars.push({ g, b, x, dz, hl, sh: blob(x, 0, 1.0, 2.4) }); }
  const far = []; for (let i = 0; i < 14; i++) far.push([w.glow(0, 0.85, 0, 0.75, 0xffeec4, 0.8), (i % 2 ? 1 : -1) * 1.8 + (i % 4 < 2 ? -0.45 : 0.45), -14 - Math.floor(i / 4) * 6 - (i % 2) * 2]);
  const spots = [0, 1].map((i) => { const l = new THREE.SpotLight('#ffedc4', 90, 22, 0.42, 0.75, 1.3); S.add(l, l.target); l.target.position.set(i ? -0.8 : 0.3, 0.2, 1.5); return l; });

  const A = { strap: [c.utaaro - 0.1, c.saans2 - 0.35], lift: [c.bas - 0.05, c.footpath - 0.12], visor: [c.visor - 0.35, c.traffic - 0.32], phone: [c.n108 - 0.32, c.l6 - 0.1] };
  // ---- people ----
  const TUM = [-0.72, 0, -0.3], TS = [0.36, 0, -1.6], BUN = [0.62, 0, -0.18], NET = [1.35, 0, -1.15], DAD = [0.05, 0, -1.75], RO = [2.6, 2.35];
  const warm = 0xffeedd, add = (id, name, at, s, act, tint = warm) => w.person(who(id), ...at, (t0) => { const t = fz(t0); return { ...life(t, s), talk: talk(name, t0), ...act(t0, t) }; }, tint);
  const quiz = (t) => t >= c.l3 - 0.3;
  add('c_tum', 'TUM', [0, 0, 0], 1, (t) => { const kneel = t > c.behosh + 0.5; const gl = inn(t, c.one, c.two) ? [1.5, 0.9] : inn(t, c.two, c.ya) ? [1.9, -0.3] : inn(t, c.ya, c.dost - 0.35) ? [0.2, 1.7] : null;
    return kneel ? { dx: TUM[0], dz: TUM[2], crouch: 0.95, facing: 1, expr: inn(t, c.tum - 0.2, c.dost) ? 'scared' : t > c.aur ? 'scream' : inn(t, c.l6, c.tum) ? 'shocked' : 'scared', arm: t > c.aur ? 'head' : t > c.l8 - 0.2 ? 'shrug' : 'throat', blink: inn(t, FR, c.dost - 0.35) ? 0 : life(t, 1).blink, lookX: gl ? gl[0] : inn(t, c.tum, FR) ? Math.sin((t - c.tum) * 6) * 1.4 : t > c.l8 - 0.2 ? 0 : 0.6, lookY: gl ? gl[1] : t > c.l8 - 0.2 ? 0 : 0.9 }
      : { dx: TS[0] + 0.12 * ramp(t, 0.3, 0.6), dz: TS[2] + 0.35 * ramp(t, 0.1, 0.8), facing: -1, expr: t < c.rider ? 'scream' : 'shocked', arm: t < c.rider + 0.3 ? 'reach' : 'head', reach: { x: 190 + Math.sin(t * 15) * 14, y: -800 + Math.sin(t * 11) * 20 }, reachL: { x: -205, y: -760 + Math.sin(t * 13) * 20 }, lean: 0.6, tilt: Math.sin(t * 16) * 0.3 }; });
  add('c_bunty', 'BUNTY', BUN, 4, (t) => ({ hide: t < c.log || inn(t, A.lift[0] + 0.05, c.l6 - 0.1), crouch: 0.75, facing: -1, expr: inn(t, c.l3 - 0.2, c.l4) ? (t < c.ghutan ? 'scream' : 'angry') : 'scared', arm: inn(t, c.l3 - 0.2, c.l4 - 0.2) ? 'reach' : 'down', reach: { x: 150 + 25 * Math.sin(t * 7), y: -520 + 14 * Math.sin(t * 9) } }));
  add('c_neta', 'NETA', NET, 5, (t) => ({ hide: t < c.l4 - 0.28, facing: inn(t, c.l4 - 0.2, c.l5) ? 1 : -1, dx: 0, expr: inn(t, c.l4 - 0.2, c.l5) ? (t < c.bas ? 'angry' : 'smug') : t < c.l4 ? 'shocked' : 'neutral', arm: inn(t, c.l4 - 0.2, c.bas - 0.1) ? 'wave' : inn(t, c.bas - 0.1, c.l5) ? 'point' : 'down' }));
  add('c_dadi', 'DADI', DAD, 3, (t) => { const stop = inn(t, c.traffic - 0.2, c.n108 - 0.1); return { hide: t < c.log + 0.15, facing: stop ? 1 : 1, view: stop ? 'back' : 'three', dx: stop ? 0.1 : 0, expr: inn(t, c.l5 - 0.2, c.l6) ? 'angry' : 'scared', arm: inn(t, c.l5 - 0.2, c.hilao) ? 'wave' : stop ? 'wave' : inn(t, c.hilao, c.l6) ? 'point' : 'down' }; });
  const push = (t) => ramp(t, c.l6, c.tum - c.l6); // the crowd presses in
  [['c_chacha', 4.35, -1.7, 2.75, -1.75, 6], ['c_priya', 5.0, -3.0, 2.55, -2.65, 7], ['c_papa', 4.5, -4.0, -2.65, -2.3, 8], ['c_chacha', -3.3, -3.0, -2.2, -2.9, 9]].slice(0, 3).forEach(([id, x, z, x1, z1, s]) => add(id, '', [0, 0, 0], s, (t, q) => { const k = push(t), left = x1 < 0, X = left ? mix(-3.35, x1, k) : mix(x, x1, k); return { hide: t < c.scr ? !(t < 30) : false, dx: X, dz: left ? mix(-3.0, z1, k) : mix(z, z1, k), facing: left ? 1 : -1, walk: k > 0.01 && k < 0.99 ? 0.7 : 0, walkPhase: t * 8, expr: inn(t, c.log - 0.1, c.l3) || t > c.l6 ? 'scream' : 'shocked', arm: inn(t, c.log - 0.1, c.l3) || k > 0.3 ? (s % 2 ? 'wave' : 'point') : s === 7 ? 'throat' : 'down', talk: inn(t, c.log, c.l3 - 0.4) || inn(t, c.l6, FR) ? 0.5 + 0.5 * Math.sin(q * 17 + s) : 0 }; }, 0xf4dfe0));
  const cards = w.people.slice(); void cards;
  const scooty = new Scooty(w, S, { paint: '#2f8f7a', dark: '#1d5a4c', plate: 'GYAN 15' }).seat({ ...who('c_rohan'), accessory: 'helmet' }); scooty.card.material = w.flat({ map: scooty.tex, transparent: true, alphaTest: 0.35 });

  // ---- the advisers' hands ("what if"), the phone, the spot on the footpath ----
  const aB = new HelpArm(S, who('c_bunty').shirt, who('c_bunty').skin), aN = [0, 1].map(() => new HelpArm(S, who('c_neta').shirt, who('c_neta').skin, { long: true })), aD = new HelpArm(S, who('c_dadi').blouse, who('c_dadi').skin, { bangle: '#e8b84a' }), aP = new HelpArm(S, who('c_dadi').blouse, who('c_dadi').skin, { bangle: '#e8b84a' }), ph = phone108(w, S), R2 = (q) => rider.g.localToWorld(new THREE.Vector3(...q)).toArray();
  const spot = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: TEX.paint(256, 566, (g) => { g.clearRect(0, 0, 256, 566); g.strokeStyle = '#ffd23f'; g.lineWidth = 16; g.setLineDash([44, 26]); g.beginPath(); g.roundRect(14, 14, 228, 538, 60); g.stroke(); g.fillStyle = 'rgba(255,210,63,0.16)'; g.fill(); g.setLineDash([]); g.strokeStyle = 'rgba(255,240,190,0.95)'; g.lineWidth = 12; g.beginPath(); g.arc(128, 110, 40, 0, 7); g.moveTo(128, 152); g.lineTo(128, 330); g.moveTo(66, 215); g.lineTo(190, 215); g.moveTo(128, 330); g.lineTo(84, 470); g.moveTo(128, 330); g.lineTo(172, 470); g.lineCap = 'round'; g.stroke(); }) })); spot.rotation.x = -Math.PI / 2; spot.position.set(4.75, 0.155, -0.9); S.add(spot);

  // ---- camera. Flights (RULES 8.0d): fast travel, arrive on the word, slow push while it is explained ----
  const T1 = [TUM[0], 1.04, TUM[2]], hB = [BUN[0], 0.86, BUN[2]], hN = [NET[0], 1.49, NET[2]], hD = [DAD[0], 1.37, DAD[2]], hS = [TS[0], 1.42, TS[2] + 0.35], V = [0.0, 0.29, 0.0], BK = [-0.06, 0.21, 0.18];
  const K = [
    { t: 0, p: [0.85, 0.66, 1.75], l: [-0.12, 0.72, -1.0], fov: 62, roll: 0.09, y: 960, focus: 2.6 },                       // frame 0: on the asphalt, rider and bike sliding at the lens, Tum screams behind
    { t: 1.2, p: [0.72, 0.6, 1.95], l: [-0.12, 0.62, -0.8], fov: 62, roll: 0.02, y: 980, focus: 2.6 },
    { t: c.rider - 0.1, p: [0.6, 0.55, 1.9], l: [-0.1, 0.5, -0.6], fov: 66, roll: -0.05, y: 980, focus: 2.2 },       // the bike comes to rest
    { t: c.helmet + 0.1, p: [0.62, 0.46, 0.8], l: [-0.06, 0.2, 0.05], fov: 52, roll: 0.05, y: 900 },                        // "helmet"
    { t: c.sadak, p: [0.5, 0.5, 0.85], l: [-0.08, 0.18, 0.1], fov: 52, roll: 0, y: 900 },
    { t: c.behosh + 0.1, p: [0.75, 2.35, 1.75], l: [-0.42, 0.1, 0.45], fov: 58, roll: -0.12, y: 900 },                       // "behosh": up, the whole body
    { t: c.uski - 0.1, p: [0.5, 2.2, 1.7], l: [-0.42, 0.1, 0.45], fov: 55, roll: -0.05, y: 900 },
    { t: c.saans - 0.1, p: [-0.06, 0.74, 0.5], l: V, fov: 42, roll: -0.35, y: 900 },                                      // "saans": down to the visor, it fogs and clears
    { t: c.par - 0.12, p: [-0.04, 0.63, 0.42], l: V, fov: 40, roll: -0.28, y: 900 },
    { t: c.traffic1 - 0.02, p: [0.5, 0.6, 1.35], l: [0.0, 0.95, -6], fov: 50, roll: 0.05, y: 900, focus: 6 },                  // "traffic": over him into the headlights
    { t: c.log - 0.15, p: [0.3, 0.75, 0.9], l: [0.0, 0.95, -6], fov: 46, roll: 0.0, y: 900, focus: 6 },
    { t: c.log + 0.28, p: [1.7, 1.35, 1.1], l: [4.75, 1.3, -2.3], fov: 50, roll: -0.06, y: 860 },                             // "log": the crowd on the footpath
    { t: c.l3 - 0.35, p: [2.1, 1.38, 0.6], l: [4.75, 1.35, -2.4], fov: 47, roll: 0.02, y: 860 },
    { t: c.l3 + 0.1, p: [0.05, 0.78, 1.15], l: hB, fov: 46, roll: 0.06, y: 740 },                                         // Bunty
    { t: A.strap[0] - 0.02, p: [0.12, 0.84, 0.92], l: hB, fov: 44, roll: 0.02, y: 740 },
    { t: A.strap[0] + 0.32, p: [0.5, 0.62, 0.98], l: [-0.02, 0.2, 0.1], fov: 44, roll: -0.06, y: 760 },                                    // his hand on the strap
    { t: A.strap[1] - 0.02, p: [0.38, 0.6, 0.92], l: [-0.02, 0.2, 0.1], fov: 42, roll: 0.02, y: 760 },
    { t: A.strap[1] + 0.32, p: [0.2, 0.95, 0.98], l: hB, fov: 45, roll: -0.04, y: 760 },
    { t: c.l4 - 0.3, p: [0.28, 0.93, 0.88], l: hB, fov: 44, roll: 0.01, y: 760 },
    { t: c.l4 + 0.08, p: [1.0, 1.25, 0.75], l: hN, fov: 48, roll: -0.05, y: 740 },                                         // Neta ji
    { t: A.lift[0] - 0.02, p: [1.15, 1.35, 0.5], l: hN, fov: 45, roll: 0, y: 740 },
    { t: A.lift[0] + 0.3, p: [0.75, 0.75, 1.3], l: [-0.15, 0.3, 0.25], fov: 50, roll: 0.05, y: 760 },                       // hands under the shoulders
    { t: A.lift[1], p: [0.8, 0.72, 1.2], l: [-0.12, 0.32, 0.22], fov: 48, roll: 0.02, y: 760 },
    { t: c.footpath + 0.25, p: [3.1, 1.45, 1.5], l: [4.75, 0.2, -0.9], fov: 50, roll: -0.05, y: 780 },                      // out to the footpath
    { t: c.lita - 0.12, p: [3.4, 1.35, 1.1], l: [4.75, 0.2, -0.95], fov: 48, roll: 0, y: 780 },
    { t: c.lita + 0.22, p: [1.35, 1.4, 0.75], l: hN, fov: 48, roll: 0.03, y: 740 },
    { t: c.l5 - 0.3, p: [1.4, 1.42, 0.6], l: hN, fov: 46, roll: 0, y: 740 },
    { t: c.l5 + 0.1, p: [0.55, 1.02, 0.1], l: hD, fov: 48, roll: 0.05, y: 740 },                                          // Dadi, headlights behind her
    { t: A.visor[0], p: [0.25, 1.22, -0.15], l: hD, fov: 45, roll: -0.01, y: 740 },
    { t: A.visor[0] + 0.33, p: [0.1, 0.72, 0.62], l: V, fov: 44, roll: -0.2, y: 760 },                                      // the visor
    { t: A.visor[1], p: [0.06, 0.62, 0.54], l: V, fov: 42, roll: -0.12, y: 760 },
    { t: c.traffic + 0.08, p: [0.75, 1.5, -0.05], l: [0.0, 1.35, -3.6], fov: 52, roll: 0.05, y: 760, focus: 2.2 },               // over her shoulder: the raised palm against the cars
    { t: A.phone[0], p: [0.55, 1.42, -0.3], l: [0.0, 1.32, -3.6], fov: 50, roll: 0.01, y: 760, focus: 2.0 },
    { t: A.phone[0] + 0.34, p: [0.42, 1.36, -0.72], l: [0.3, 1.2, -1.3], fov: 46, roll: -0.05, y: 740 },                     // 108
    { t: c.bulao + 0.2, p: [0.4, 1.35, -0.78], l: [0.3, 1.2, -1.3], fov: 44, roll: 0, y: 740 },
    { t: c.l6 + 0.35, p: [1.7, 3.0, 3.3], l: [-0.1, 0.3, -0.35], fov: 56, roll: 0.05, y: 860, focus: 4.4 },                   // the whole place from above
    { t: c.tum - 0.35, p: [-0.3, 2.3, 3.2], l: [0.0, 0.45, -0.35], fov: 54, roll: -0.03, y: 860, focus: 3.9 },
    { t: c.tum + 0.12, p: [-0.35, 0.98, 1.35], l: T1, fov: 48, roll: 0.04, y: 860 },                                        // TUM
    { t: FR, p: [-0.4, 1.0, 1.15], l: T1, fov: 47, roll: 0, y: 860 },
    { t: FR + 0.45, p: [-0.15, 1.15, 3.5], l: [0.28, 1.0, -0.6], fov: 58, roll: 0.03, y: 850, focus: 3.9 },                       // frozen: Tum and the three
    { t: c.dost - 0.35, p: [0.35, 1.15, 3.35], l: [0.25, 1.0, -0.6], fov: 61, roll: -0.02, y: 850, focus: 3.8 },
    { t: c.dost + 0.02, p: [1.75, 1.35, 4.5], l: [RO[0], 1.35, RO[1]], fov: 50, roll: 0.04, y: 870 },                         // the friend who rides every day
    { t: c.l8 - 0.3, p: [2.0, 1.4, 4.25], l: [RO[0], 1.38, RO[1]], fov: 47, roll: 0, y: 870 },
    { t: c.l8 + 0.12, p: [-0.3, 0.95, 1.5], l: T1, fov: 50, roll: -0.03, y: 1000 },                                        // back to Tum: follow, comment; calm
    { t: c.aur, p: [-0.38, 0.98, 1.4], l: T1, fov: 49, roll: 0, y: 1080 },
    { t: c.card + 0.6, p: [-0.45, 1.0, 1.22], l: T1, fov: 49, roll: 0.01, y: 1100 },
  ];
  const rig = new Rig(w, K, { W, H, smooth: 2, drift: 0.01, shake: [{ t: 0.05, amp: 0.02, dur: 1.3 }, { t: c.gayi - 0.1, amp: 0.02 }, { t: FR, amp: 0.035, dur: 0.4 }] });

  const stage = (t0) => { const t = fz(t0), b = bikeAt(t), r = riderAt(t); mist(t); sparks(t);
    bike.g.rotation.set(0, b.yaw, Math.PI / 2 - 0.16, 'YXZ'); bike.g.position.set(b.x, 0.17 + 0.03 * Math.abs(Math.sin(t * 31)) * (1 - b.k), b.z); const cx = Math.cos(b.yaw) * 0.55, cz = -Math.sin(b.yaw) * 0.55; bike.g.position.x += cx; bike.g.position.z += cz; bs.position.set(b.x, 0.009, b.z); bs.rotation.z = b.yaw; const sp = t < STOP ? t * 26 : STOP * 26 + 9 * (1 - Math.exp(-(t - STOP) * 0.9)); bike.rear.rotation.x = -sp; bike.front.rotation.x = -sp * 0.6; bike.st.rotation.y = 0.12;
    const L = inn(t0, ...A.lift) ? ramp(t0, A.lift[0] + 0.25, 0.4) * (1 - ramp(t0, A.lift[1] - 0.1, 0.1)) : 0; rider.g.position.set(r.x, 0.0 + L * 0.13, r.z); rider.g.rotation.set(0, r.yaw, 0, 'YXZ'); rider.g.rotateX(L * 0.075); rs.position.set(r.x - 0.5 * Math.sin(YAW), 0.009, r.z - 0.62 * Math.cos(YAW)); rs.rotation.z = r.yaw; rs.scale.set(0.34 - 0.03 * L, 1.0, 1);
    const br = 0.5 - 0.5 * Math.cos((t - c.saans + 0.35) * 2 * Math.PI / 1.7); rider.breathe(br); const open = inn(t0, A.visor[0], A.visor[1] + 0.2) ? ramp(t0, c.kholo - 0.22, 0.32) : 0; rider.hinge.rotation.x = open * 0.95; rider.fogU.k.value = br * (1 - 0.7 * open); rider.h.rotation.y = 0; rider.g.updateMatrixWorld(true); // the head itself never moves
    const z = Zc(t); cars.forEach((q, i) => { q.g.position.set(q.x, 0.35, z + q.dz); q.sh.position.z = z + q.dz; const rock = Math.sin(t * 23 + i) * 0.004; q.g.position.y += rock; for (const h of q.hl) h.material.opacity = 0.62 + 0.2 * Math.sin(t * 2 + i) + (Math.sin(t * 9 + i * 2) > 0.93 ? 0.3 : 0); }); spots.forEach((l, i) => { l.position.set(cars[i].x, 0.9, z + cars[i].dz + 2.5); l.intensity = 17 * ramp(t, c.par - 0.6, 1.4); }); far.forEach(([s, x, dz], i) => s.position.set(x, 0.85, z * 0.6 + dz + Math.sin(t * 0.4 + i) * 0.5));
    // hands
    const on = (a) => inn(t0, a[0] + 0.14, a[1] + 0.06), jig = Math.sin(t0 * 26) * 0.006;
    aB.show(on(A.strap)); if (on(A.strap)) { const bk = R2([-0.075, 0.232, -0.172]), k = ramp(t0, A.strap[0] + 0.05, 0.35); aB.set([0.46, 0.62, -0.05], [mix(0.32, bk[0] + 0.05, k) + jig, mix(0.5, bk[1] + 0.035, k), mix(0.1, bk[2] - 0.0, k) + jig], { curl: mix(0.2, 0.95, k), bend: [0.4, 0.5, -0.3], aim: [-0.75, -0.55, 0.3], side: -1, roll: 0.3 }); }
    for (const [i, a] of aN.entries()) { a.show(on(A.lift)); if (on(A.lift)) { const h = R2([i ? 0.2 : -0.2, 0.08, -0.33]); a.set(i ? [-0.42, 0.72, -0.35] : [0.42, 0.72, -0.12], h, { curl: 0.5, bend: i ? [-0.6, -0.1, -0.4] : [0.7, -0.1, -0.2], side: i ? 1 : -1, roll: i ? 0.8 : -0.8, tail: 2 }); } }
    const dv = inn(t0, A.visor[0] + 0.14, A.visor[1] + 0.03); aD.show(dv); if (dv) { const e = rider.hinge.localToWorld(new THREE.Vector3(0.05, 0.135, -0.098)).toArray(), k = ramp(t0, A.visor[0] + 0.12, 0.3), q = 1 - ramp(t0, c.traffic - 0.4, 0.3); void q; aD.set([0.28, 0.86, -0.42], [mix(0.2, e[0] + 0.03, k), mix(0.62, e[1] + 0.075, k), mix(-0.2, e[2] - 0.07, k)], { point: true, bend: [0.5, 0.5, -0.4], aim: [-0.2, -0.62, 0.6], side: -1 }); }
    const pon = on(A.phone); aP.show(pon); ph.visible = pon; if (pon) { const up = 0.2 * (1 - ramp(t0, A.phone[0], 0.35)), buzz = Math.sin(t0 * 60) * 0.0012; ph.position.set(0.32 + buzz, 1.22 - up, -1.26); ph.rotation.set(-0.12, 0.12, 0.05); aP.set([0.3, 0.95, -1.62], [0.32, 1.115 - up, -1.3], { curl: 1.15, bend: [0.9, -0.5, 0.1], aim: [0.02, 1, 0.12], side: 1 }); }
    spot.material.opacity = inn(t0, c.bas, c.l5) ? 0.75 + 0.25 * Math.sin(t0 * 9) : 0; spot.visible = spot.material.opacity > 0;
    const ro = t0 > c.dost - 0.36 && t0 < c.l8 + 0.13, rt = t0 - c.dost; scooty.g.visible = scooty.card.visible = scooty.sh.visible = ro; if (ro) scooty.pose(t0, { x: RO[0] , z: RO[1] - 0.55 * (1 - out3((rt + 0.36) / 0.9)), yaw: Math.PI + 0.35, steer: 0.1, spin: rt < 0.6 ? rt * 6 : 3.6, speed: Math.max(0, 14 * (1 - rt)), brake: 1, rider: { ...life(t0, 5), expr: 'happy', lookX: 0 } });
  };
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const g2 = cvs.getContext('2d'), v = new THREE.Vector3(); let last = null; w.r.shadowMap.autoUpdate = false;
  return (ctx, t, opts, timeline) => { env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; // frame 0 without motion blur
      rig.expose(t, () => { if (first) { first = false; stage(t); w.r.shadowMap.needsUpdate = true; w.draw(t); } else w.shoot(true); }, g2);
      const fl = t >= FR && t < FR + 0.5 ? Math.exp(-(t - FR) * 9) : 0; if (fl > 0.02) { g2.fillStyle = `rgba(255,255,255,${0.75 * fl})`; g2.fillRect(0, 0, W, H); } }
    ctx.drawImage(cvs, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const out = [], see = (q) => { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); };
    see(t < c.behosh + 0.5 ? hS : T1); see([0, 0.2, 0]); if (t > c.log) { see(hB); see(hN); see(hD); } if (scooty.card.visible) see([RO[0], 1.4, RO[1]]); return out; };
}
