// Gyan #15: evening ground, storm coming. One place, one unbroken camera flight; the last 0.3 s are the picture of frame 0, so the replay has no seam.
// Metres, y up. TUM at the origin; 1 pavilion back left (Bunty), 2 car back right (Neta ji), 3 wet grass front right (Dadi).
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { suvBody } from '../../js/world3d/car.js';
import { PracticalLight, material } from '../../js/fx/three/index.js';
import { WaterRain } from '../../js/fx/index.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, ramp = (t, a, d) => sm((t - a) / d), mix = (a, b, k) => a + (b - a) * k;
const R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export async function build(p) {
  const c = p.series.cues, Q = p.series.previewScale || 1, E = c.end, who = (id) => p.characters.find((x) => x.id === id);
  const w = new World(W * Q, H * Q, { env: 'night', exposure: 1.15, ...(p.series.cinema || {}) }), S = w.scene; w.r.shadowMap.enabled = false;
  let real0 = 0, env = null, rate = 60, tl = null; const top = {};
  // mouth = loudness of that speaker's own line, against how loud that speaker gets (quiet voices open the mouth too); shut in every pause
  const talk = (n, t) => { const L = tl?.lines.find((l) => l.speaker === n && t >= l.start - 0.03 && t < l.end + 0.03); if (!L || !env) return 0; const q = (top[n] ||= Array.from(env.slice(Math.round(L.start * rate), Math.round(L.end * rate))).sort((a, b) => a - b)); const hi = q[Math.floor(q.length * 0.88)] || 1, tt = Math.floor(t * 15 + 1e-6) / 15, k = Math.round(tt * rate), v = Math.max(env[k] || 0, env[k + 1] || 0, env[k + 2] || 0) / hi; return v < 0.16 ? 0 : 0.5 + 0.95 * sm((v - 0.16) / 0.6); };
  // sky: a painted dome of purple storm clouds
  const sky = TEX.paint(2048, 1024, (g) => { const q = g.createLinearGradient(0, 0, 0, 1024); q.addColorStop(0, '#1b1238'); q.addColorStop(0.33, '#3a2468'); q.addColorStop(0.48, '#8a4f86'); q.addColorStop(0.52, '#d98a6a'); g.fillStyle = q; g.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 420; i++) { const y = 30 + R(i) * 420, r = 40 + R(i + 9) * 95, up = i % 2; for (const X of [R(i + 50) * 2048, R(i + 50) * 2048 - 2048]) { const b = g.createRadialGradient(X, y, 0, X, y, r); b.addColorStop(0, up ? 'rgba(112,84,158,0.30)' : 'rgba(20,12,44,0.42)'); b.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = b; g.save(); g.translate(0, y * 0.45); g.scale(1, 0.55); g.fillRect(X - r, y - r, r * 2, r * 2); g.restore(); } } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), w.flat({ map: sky, side: THREE.BackSide }, 0.9)); S.add(dome);
  const hemi = new THREE.HemisphereLight('#a99be8', '#3c5a40', 2.6); S.add(hemi); const sun = new THREE.DirectionalLight('#ffb98a', 1.5); sun.position.set(-6, 5, 8); S.add(sun); const bolt = new THREE.DirectionalLight('#cfe0ff', 0); bolt.position.set(3, 14, -10); S.add(bolt);
  // ground: mown stripes, a clay pitch
  const grass = TEX.paint(1024, 1024, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#3f7d43' : '#4b8f4c'; g.fillRect(i * 128, 0, 128, 1024); } for (let i = 0; i < 9000; i++) { g.strokeStyle = i % 3 ? 'rgba(20,60,30,0.35)' : 'rgba(150,210,120,0.3)'; g.lineWidth = 2; const x = R(i) * 1024, y = R(i + 7000) * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R(i + 3) - 0.5) * 8, y - 14); g.stroke(); } }); grass.repeat.set(9, 9);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(58, 48), material('fabric', { map: grass })); gr.rotation.x = -Math.PI / 2; S.add(gr);
  w.box(0, -0.085, -1.5, 2.6, 0.1, 12, '#b08a5c', { ink: 0 }); for (const z of [-6.2]) { for (const x of [-0.14, 0, 0.14]) w.box(x, 0, z, 0.045, 0.75, 0.045, '#e8c987', { mat: 'warmWood', ink: 1.6 }); w.box(0, 0.75, z, 0.36, 0.03, 0.04, '#e8c987', { ink: 0 }); }
  // tufts near the lens for parallax
  const tuft = new THREE.ConeGeometry(0.012, 0.16, 4), tm = new THREE.InstancedMesh(tuft, new THREE.MeshLambertMaterial({ color: '#5fae55' }), 2600), M4 = new THREE.Matrix4(), qn = new THREE.Quaternion(); for (let i = 0; i < 2600; i++) { const a = R(i) * 6.28, r = 1.5 + R(i + 400) * 8; qn.setFromEuler(new THREE.Euler((R(i + 1) - 0.5) * 0.7, 0, (R(i + 2) - 0.5) * 0.7)); M4.compose(new THREE.Vector3(Math.cos(a) * r, 0.06, Math.sin(a) * r), qn, new THREE.Vector3(1, 0.6 + R(i + 5), 1)); tm.setMatrixAt(i, M4); } S.add(tm);
  // boundary wall, trees that bend, floodlights
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, x = Math.cos(a) * 27, z = Math.sin(a) * 27; w.box(x, 0, z, 5.9, 1.3, 0.25, i % 2 ? '#a8604c' : '#b86f56', { rot: -a + Math.PI / 2, ink: 1.4 }); }
  const trees = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + R(i) * 0.12, r = 29 + R(i + 4) * 5, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); S.add(g); const h = 3.4 + R(i + 8) * 2.6; w.box(0, 0, 0, 0.45, h, 0.45, '#4a3030', { parent: g, ink: 0 }); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 + R(i * 5 + k) * 0.8, 2), new THREE.MeshLambertMaterial({ color: k % 2 ? '#2c5a42' : '#234a3a' })); b.position.set((R(i * 5 + k + 1) - 0.5) * 3, h + (R(i * 5 + k + 2) - 0.2) * 1.8, (R(i * 5 + k + 3) - 0.5) * 3); g.add(b); } trees.push(g); }
  for (const x of [-17, 17]) { w.box(x, 0, -19, 0.3, 11, 0.3, '#8b8fa3', { ink: 1.4 }); w.box(x, 11, -19, 2.6, 1.3, 0.3, '#fff3c8', { basic: true, glow: 2.2, ink: 1.4 }); }
  // 1: the open cement pavilion: six pillars, a cone roof, no walls
  const PV = [-5.6, 0, -8]; w.box(PV[0], 0, PV[2], 4.6, 0.22, 4.6, '#9a96a8', { mat: 'plaster' }); for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) w.box(PV[0] + x, 0.22, PV[2] + z, 0.34, 2.5, 0.34, '#cfc6bd', { mat: 'plaster' });
  w.box(PV[0], 2.72, PV[2], 4.7, 0.22, 4.7, '#bdb4ae', { mat: 'plaster' }); const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.3, 4), material('plaster', { color: '#c4604e' })); roof.rotation.y = Math.PI / 4; roof.position.set(PV[0], 3.58, PV[2]); S.add(roof); w.ink(roof.geometry, roof, 2.2); w.box(PV[0], 0.22, PV[2] - 1.1, 2.6, 0.45, 0.5, '#8a8496', { mat: 'plaster' });
  // 2: the parked, closed car
  const car = new THREE.Group(); car.position.set(6, 0.42, -7.4); car.rotation.y = -2.3; S.add(car); suvBody(w, car, {}); for (const s of [-1, 1]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.74), new THREE.MeshBasicMaterial({ color: '#5a6fa0', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); gl.rotation.y = Math.PI / 2; gl.position.set(s * 0.8, 1.2, 0.42); car.add(gl); }
  PracticalLight(w, { at: [4.4, 1.6, -4.4], k: 4200, power: 5, distance: 7, shape: null });
  // lightning: jagged bolts that live 0.3 s
  const strikes = [[c.bijli, 7, -30], [c.aas + 0.12, -3.2, -15, 2.4], [c.aas + 0.72, 4.2, -17, 2], [c.cm + 0.2, -11, -28], [c.aur + 1.1, 5, -30], [E - 0.42, 2.5, -20]];
  const flashAt = (t) => { let f = 0; for (const [a] of strikes) { const d = t - a; if (d >= 0 && d < 0.5) f = Math.max(f, (1 - d / 0.5) ** 1.6 * (d > 0.09 && d < 0.14 ? 0.35 : 1)); } return f; };
  const bolts = strikes.map(([a, x, z, fat = 1], i) => { const G = new THREE.Group(); let q = [x + 2, 24, z], b = null; const seg = (u, v, r) => { const A = new THREE.Vector3(...u), B = new THREE.Vector3(...v), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#dfe6ff').multiplyScalar(5), fog: false })); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); G.add(m); };
    for (let k = 1; k <= 11; k++) { const n = [x + 2 - k * 0.18 + (R(i * 20 + k) - 0.5) * 2.6, 24 - k * 2.18, z]; seg(q, n, 0.11 * fat * (fat > 1 ? 0.6 : 1)); if (k % 4 === 2) { b = n; for (let j = 0; j < 3; j++) { const m = [b[0] + (R(i + k + j) - 0.2) * 2, b[1] - 1.3, z]; seg(b, m, 0.05 * fat * (fat > 1 ? 0.6 : 1)); b = m; } } q = n; } G.visible = false; S.add(G); return { G, a, life: fat > 1 ? 0.5 : 0.3 }; });

  // people
  const tense = (t) => ({ hairUp: 0.8 + 0.25 * ramp(t, c.khade - 0.1, 0.3), blink: (t * 0.31 + 0.6) % 1 < 0.035 ? 1 : 0, dx: Math.sin(t * 23) * 0.004 });
  const lets = (t) => t > c.let_ - 0.1 && t < c.tum - 0.2; // Dadi is down on the grass
  w.person(who('c_tum'), 0, 0, 0, (t) => ({ ...tense(t), expr: t < 0.9 || (t > c.khade && t < c.zzz) || real0 > c.kyunki ? 'scream' : 'scared', arm: t > c.kaale && t < c.sar ? 'shrug' : t < c.agle || t > c.tum ? 'head' : 'throat', facing: 1, lookX: t > c.q1 && t < c.cm ? (t < c.q2 ? -1 : 1) : Math.sin(t * 1.9) * 0.6, lookY: t > c.kaale && t < c.sar ? -1 : 0, tilt: Math.sin(t * 2.1) * 0.6 }), 0xffffff, 170);
  w.person(who('c_bunty'), -3.6, 0, -5, (t) => ({ expr: 'angry', arm: 'point', facing: t > c.saamne - 0.2 && t < c.bach ? -1 : -1, talk: talk('BUNTY', t), lean: Math.sin(t * 5) * 0.5, dx: -1.5 * ramp(t, c.saamne + 0.5, c.pakki - c.saamne - 0.3), dz: -2.4 * ramp(t, c.saamne + 0.5, c.pakki - c.saamne - 0.3) }));
  w.person(who('c_neta'), 3.7, 0, -4.4, (t) => ({ expr: 'smug', arm: 'reach', reach: { x: 178 + Math.sin(t * 9) * 5, y: -790 }, held: 'fist', facing: 1, talk: talk('NETA', t), tilt: Math.sin(t * 2.3) * 0.7 }));
  w.person(who('c_dadi'), 1.7, 0, -1.7, (t) => (lets(t) ? { lie: 1.35, rise: 0.75, expr: 'shocked', arm: 'reach', reach: { x: 150, y: -900 }, reachL: { x: -150, y: -900 }, talk: talk('DADI', t), dy: 0.12 } : { expr: 'angry', arm: t > c.car && t < c.seedhe ? 'point' : 'shrug', facing: 1, talk: talk('DADI', t), lean: ramp(t, c.seedhe, 0.5) * 2 }));

  const key = w.card(512, 640, 0.2, (g) => { g.lineJoin = 'round'; g.strokeStyle = '#1d1024'; g.lineWidth = 14; g.beginPath(); g.arc(256, 90, 58, 0, 7); g.stroke(); g.strokeStyle = '#e9edf5'; g.lineWidth = 16; g.beginPath(); g.arc(256, 90, 58, 0, 7); g.stroke();
    const part = (fill, fn) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.strokeStyle = '#1d1024'; g.lineWidth = 12; g.stroke(); }; part('#cfd5e2', () => { g.moveTo(228, 380); g.lineTo(284, 380); g.lineTo(284, 590); g.lineTo(256, 624); g.lineTo(228, 590); g.lineTo(228, 560); g.lineTo(204, 545); g.lineTo(228, 525); g.lineTo(204, 500); g.lineTo(228, 480); g.closePath(); });
    part('#26232c', () => g.roundRect(166, 140, 180, 250, 52)); part('#e0303c', () => g.arc(256, 215, 34, 0, 7)); part('#ffd23f', () => g.roundRect(206, 285, 100, 44, 16)); });
  const F = [0, 1.55, 0], k0 = { p: [0.42, 1.18, 1.45], l: [0, 1.6, 0], fov: 58, roll: 0.07, y: 930 };
  const rig = new Rig(w, [
    { t: 0, ...k0 },
    { t: c.kaale - 0.3, p: [0.1, 1.05, 1.5], l: F, fov: 60, roll: 0, y: 930 },
    { t: c.kaale + 0.1, p: [-0.25, 0.34, 1.45], l: [0, 1.75, 0], fov: 74, roll: -0.06, y: 1060, ease: 'out' },      // drops to the grass: the black sky over him
    { t: c.sar - 0.2, p: [0.15, 0.4, 1.4], l: [0, 1.75, 0], fov: 72, roll: 0.03, y: 1060 },
    { t: c.sar + 0.15, p: [0.12, 1.75, 1.12], l: [0, 1.68, 0], fov: 52, roll: 0.04, y: 900, ease: 'out' },            // crash in on the hair
    { t: c.zzz - 0.1, p: [-0.1, 1.72, 0.98], l: [0, 1.68, 0], fov: 50, roll: -0.03, y: 900 },
    { t: c.zzz + 0.35, p: [-0.85, 1.35, 1.1], l: [0, 1.5, 0], fov: 58, roll: -0.08, y: 900 },
    { t: c.agle - 0.15, p: [-0.6, 1.3, 1.25], l: [0, 1.5, 0], fov: 56, roll: -0.03, y: 900 },
    { t: c.agle + 0.4, p: [0, 2.5, 4.6], l: [0, 1.6, -2], fov: 68, roll: 0, y: 960, ease: 'out' },                      // pull-back: chhatri, car, grass, him in the middle
    { t: c.ruko - 0.15, p: [0.1, 2.3, 4.1], l: [0, 1.7, -2], fov: 66, y: 960 },
    { t: c.ruko + 0.15, p: [0.1, 1.5, 1.6], l: F, fov: 60, roll: 0, y: 1040, ease: 'out' },                               // RUKO: everything stops on TUM
    { t: c.b - 0.2, p: [0.05, 1.5, 1.4], l: F, fov: 59, y: 1040 },
    { t: c.b + 0.15, p: [-2.75, 1.15, -3.5], l: [-3.6, 1.12, -5], fov: 52, roll: 0.05, y: 860, ease: 'out' },           // 1 Bunty
    { t: c.saamne - 0.1, p: [-2.95, 1.12, -3.65], l: [-3.6, 1.12, -5], fov: 50, roll: 0.02, y: 860 },
    { t: c.saamne + 0.5, p: [-1.9, 1.5, -2.4], l: [-5.2, 1.9, -8], fov: 62, roll: -0.03, y: 820 },                      // flies out: the open chhatri
    { t: c.pakki - 0.1, p: [-2.2, 1.35, -3.0], l: [-5.3, 1.9, -8], fov: 60, y: 820 },
    { t: c.pakki + 0.45, p: [-4.5, 1.0, -5.5], l: [-5.1, 1.45, -7.4], fov: 56, roll: 0.05, y: 610 },                       // low under the roof
    { t: c.n - 0.2, p: [-4.7, 1.05, -5.8], l: [-5.1, 1.42, -7.4], fov: 50, y: 610 },
    { t: c.n + 0.2, p: [3.2, 1.45, -2.9], l: [3.75, 1.5, -4.4], fov: 54, roll: -0.05, y: 860, ease: 'out' },             // 2 Neta ji
    { t: c.band - 0.1, p: [3.3, 1.46, -3.05], l: [3.75, 1.5, -4.4], fov: 52, y: 860 },
    { t: c.band + 0.5, p: [2.0, 1.35, -3.4], l: [5.9, 1.05, -7.4], fov: 52, roll: 0.04, y: 840 },                        // over to the closed car
    { t: c.sheeshe - 0.1, p: [2.4, 1.3, -3.8], l: [5.9, 1.05, -7.4], fov: 50, y: 840 },
    { t: c.sheeshe + 0.4, p: [3.0, 1.75, -5.6], l: [5.9, 1.45, -7.5], fov: 50, roll: -0.04, y: 860 },                  // in on the shut windows
    { t: c.andar, p: [3.3, 1.7, -5.8], l: [5.9, 1.45, -7.5], fov: 46, y: 860 },
    { t: c.andar + 0.45, p: [3.1, 1.5, -3.1], l: [3.75, 1.5, -4.4], fov: 52, roll: 0.03, y: 860 },
    { t: c.d - 0.2, p: [3.2, 1.5, -3.2], l: [3.75, 1.5, -4.4], fov: 51, y: 860 },
    { t: c.d + 0.2, p: [1.35, 1.45, -0.25], l: [1.7, 1.38, -1.7], fov: 54, roll: 0.05, y: 860, ease: 'out' },            // 3 Dadi
    { t: c.seedhe - 0.1, p: [1.45, 1.42, -0.35], l: [1.7, 1.38, -1.7], fov: 52, y: 860 },
    { t: c.let_ + 0.1, p: [1.6, 0.95, 0.75], l: [1.7, 0.3, -1.7], fov: 58, roll: -0.04, y: 860, ease: 'in' },            // down with her onto the wet grass
    { t: c.height, p: [1.3, 0.6, 0.6], l: [1.7, 0.3, -1.7], fov: 56, y: 860 },
    { t: c.aas - 0.15, p: [0.9, 0.42, 0.4], l: [1.7, 0.35, -1.7], fov: 56, roll: 0.03, y: 860 },
    { t: c.aas + 0.3, p: [0.3, 0.6, 3.6], l: [0, 2.6, -3], fov: 74, roll: -0.03, y: 960, ease: 'out' },                  // the sky splits over the whole ground
    { t: c.tum - 0.15, p: [0.1, 0.7, 3.2], l: [0, 2.4, -3], fov: 72, y: 960 },
    { t: c.tum + 0.2, p: [0.1, 1.5, 1.45], l: F, fov: 60, y: 900, ease: 'out' },
    { t: c.q1 - 0.1, p: [0.05, 1.5, 1.3], l: F, fov: 58, y: 900 },
    { t: c.q1 + 0.15, p: [0.9, 1.75, 1.6], l: [-3.4, 1.5, -5.8], fov: 56, y: 860 },
    { t: c.q2 + 0.15, p: [-0.9, 1.75, 1.6], l: [3.7, 1.4, -5.6], fov: 56, y: 860 },
    { t: c.q3 + 0.15, p: [0.35, 1.5, 1.5], l: [1.5, 1.2, -1.7], fov: 58, y: 860 },
    { t: c.cm + 0.35, p: [0, 1.9, 4.0], l: [0, 1.5, -1.5], fov: 64, y: 980, ease: 'out' },                               // all of it, calm, so the ask is read
    { t: c.kyunki - 0.1, p: [0.15, 1.6, 2.6], l: [0, 1.5, -0.6], fov: 62, y: 960 },
    { t: E - 0.3, ...k0 }, { t: E + 1, ...k0 },                                                                        // home again behind the flash: this IS frame 0
  ], { drift: 0.008, smooth: Q < 1 ? 0.6 : 1.5, H: H, W: W, shake: [{ t: c.bijli, amp: 0.03, dur: 0.6 }, { t: c.aas, amp: 0.05, dur: 0.8 }, { t: c.ruko, amp: 0.02, dur: 0.3 }] });

  const cv = document.createElement('canvas'); cv.width = W * Q; cv.height = H * Q; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null;
  const stage = (t, real) => { key.visible = true; key.position.set(3.895, 1.355, -4.2); key.userData.roll = Math.sin(t * 9) * 0.28;  const f = flashAt(real); dome.material.color.setScalar(0.9 + f * 1.6); dome.rotation.y = t * 0.012; hemi.intensity = 2.6 + f * 3; bolt.intensity = f * 5; trees.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.2 + i) * 0.035 + 0.03; }); bolts.forEach(({ G, a, life }) => { const d = real - a; G.visible = d >= 0 && d < life && !(d > 0.09 && d < 0.13); }); return f; };
  const at = (P) => { v.set(...P); const d = v.distanceTo(w.cam.position); v.project(w.cam); return v.z < 1 ? { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d } : null; };
  return (ctx, real, opts = {}, timeline = null) => {
    real0 = real; env = opts.env || null; rate = opts.envRate || 60; tl = timeline; const t = real >= E - 0.3 ? real - E : real; // the last 0.3 s run up to t = 0
    if (last !== real) { last = real; rig.expose(t, (tt) => { stage(tt, real); w.draw(tt); }, g2); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); const K = ctx.canvas.width / W, f = flashAt(real), heads = [[0, 1.5, 0], [-3.6, 1.14, -5], [3.7, 1.5, -4.4], [1.7, 1.38, -1.7]].map(at).filter(Boolean);
    ctx.save(); ctx.setTransform(K, 0, 0, K, 0, 0); WaterRain(ctx, { w: W, h: H, k: 0.35 * (1 - ramp(real, c.pakki, 0.3) * (1 - ramp(real, c.n - 0.1, 0.2))), slant: 0.22, t: t + 20 });
    const hd = at([0, 1.72, 0]); if (hd && hd.r < 400 && hd.x > -100 && hd.x < W + 100) { const step = Math.floor((t + 40) * 14), Z = hd.r / 150; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter'; // static sparks jumping round his head
      for (let i = 0; i < 6; i++) { if (R(step * 7 + i) < 0.45) continue; const a = -Math.PI * R(step + i * 13), r0 = (75 + R(step + i) * 45) * Z; let x = hd.x + Math.cos(a) * r0, y = hd.y + Math.sin(a) * r0; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (Math.cos(a) * 16 + (R(step + i * 5 + j) - 0.5) * 34) * Z; y += (Math.sin(a) * 16 + (R(step + i * 9 + j + 3) - 0.5) * 34) * Z; ctx.lineTo(x, y); } ctx.strokeStyle = 'rgba(90,150,255,0.55)'; ctx.lineWidth = 9 * Z; ctx.stroke(); ctx.strokeStyle = '#eaf3ff'; ctx.lineWidth = 3 * Z; ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; }
    const wh = Math.max(f * 0.16, real > E - 0.42 ? (real < E - 0.3 ? cl((real - E + 0.42) / 0.1) : cl((E - real) / 0.3) ** 1.5) * 0.95 : 0); if (wh > 0) { ctx.fillStyle = `rgba(228,234,255,${wh})`; ctx.fillRect(0, 0, W, H); } // the flash that hides the way home
    ctx.restore(); return heads;
  };
}
