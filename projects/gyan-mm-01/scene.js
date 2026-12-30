// "Mummy Papa, Har Subah" (on screen: "Me and my wife"): a bedroom in the morning, no spoken words, everything lands on a 120 bpm dholak (one beat = 0.5 s).
// build(project) returns draw(ctx, t, opts) -> heads on screen (for the QA). Units: metres, y up; the bathroom is behind the back wall (z = -2.2).
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { PracticalLight, material } from '../../js/fx/three/index.js';
import { WaterSplash } from '../../js/fx/index.js';
import { limb, sh } from '../../js/draw/real.js';

const cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d);
const back = (x) => { x = cl(x); const c = 2.2; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }; // goes past, then settles
const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb, e] = keys[i + 1]; if (t < b) return mix(va, vb, (e || sm)((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const pt = (keys) => { const x = track(keys.map(([t, p, e]) => [t, p[0], e])), y = track(keys.map(([t, p, e]) => [t, p[1], e])); return (t) => ({ x: x(t), y: y(t) }); };
const bump = (t, a, up, down) => (t < a ? 0 : t < a + up ? sm((t - a) / up) : 1 - sm((t - a - up) / down)); // 0 -> 1 -> 0
const blinkAt = (t, s) => { const q = (t * 0.37 + s) % 1; return q < 0.045 ? Math.sin((q / 0.045) * Math.PI) : 0; };

// moments (seconds)
export const M = { slap1: 3, swat1: 3.25, slap2: 4, swat2: 4.25, slap3: 5, angry: 5.65, rise: 6, tuck: 7, wind: 7.5, hit: 8, crash: 8.7, dance: 9.25, out: 11.4, thumb: 12.6, point: 13.2, see: 13.55, pull: 14.1, end: 15 };

// ---------- the shirt that is stuck over Papa's head; k 0 = still down on the body, 1 = stuck ----------
function stuckShirt(ctx, o, k, wob, col) {
  const { arms, t } = o, hem = mix(-420, -838, k), top = mix(-770, -1085, sm(k * 1.3)), wB = mix(122, 104, k), wT = mix(96, 66, k), L = (x0, x1, ...st) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); st.forEach(([q, c]) => g.addColorStop(q, c)); return g; };
  const line = 'rgba(48,22,24,0.62)', sway = Math.sin(t * 9) * 7 * wob, mid = (hem + top) / 2;
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  for (const s of [-1, 1]) { const a = arms[s]; if (!a) continue; const root = { x: s * wT * 0.75 + sway, y: mix(-700, -960, k) }, ca = Math.cos(a.ang), sa = Math.sin(a.ang), fl = Math.sin(t * 13 + s) * 26 * wob;
    const tip = { x: a.h.x + ca * 66, y: a.h.y + sa * 66 }, end = { x: tip.x + ca * 34 + s * 26, y: tip.y + sa * 20 + 58 + fl };
    limb(ctx, root, a.e, 96, 76, sh(col, -0.1)); limb(ctx, a.e, tip, 74, 62, sh(col, 0.03)); limb(ctx, tip, end, 62, 56, sh(col, -0.16));
    limb(ctx, { x: mix(tip.x, end.x, 0.72), y: mix(tip.y, end.y, 0.72) }, end, 66, 64, sh(col, 0.16)); } // the empty cuff flops over
  const B = new Path2D(); B.moveTo(-wB, hem + Math.sin(t * 7) * 4); B.bezierCurveTo(-wB - 26, mid + 40, -wT - 62 + sway, top + 90, -wT + sway, top + 34);
  B.quadraticCurveTo(-wT * 0.6 + sway, top - 10, -14 + sway, top + 12); B.quadraticCurveTo(sway + 6, top - 16, 26 + sway, top + 10); B.quadraticCurveTo(wT * 0.8 + sway, top - 6, wT + sway, top + 38);
  B.bezierCurveTo(wT + 62 + sway, top + 90, wB + 26, mid + 40, wB, hem - Math.sin(t * 7) * 4); for (let i = 1; i <= 6; i++) { const x0 = wB - ((i - 0.5) * wB * 2) / 6, x1 = wB - (i * wB * 2) / 6; B.quadraticCurveTo(x0, hem + (i % 2 ? 20 : -8) + Math.sin(t * 8 + i) * 4, x1, hem); } B.closePath();
  ctx.fillStyle = L(-150, 150, [0, sh(col, -0.05)], [0.32, sh(col, 0.16)], [0.6, col], [1, sh(col, -0.34)]); ctx.fill(B);
  ctx.save(); ctx.clip(B); // folds pulled towards the neck hole, the button strip, the shape of a nose under the cloth
  for (let i = 0; i < 9; i++) { const q = (i - 4) / 4; ctx.strokeStyle = i % 2 ? sh(col, 0.24) : sh(col, -0.34); ctx.globalAlpha = 0.5; ctx.lineWidth = i % 2 ? 5 : 8; ctx.beginPath(); ctx.moveTo(q * wB * 1.05, hem + 16); ctx.bezierCurveTo(q * wB * 1.3, mid + 20, q * wT * 1.5 + sway + Math.sin(i * 2 + t * 6) * 6, mid - 40, q * wT * 0.4 + sway, top); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = sh(col, -0.3); ctx.lineWidth = 3; for (const d of [-15, 15]) { ctx.beginPath(); ctx.moveTo(d + 6, hem + 16); ctx.quadraticCurveTo(d + 22, mid, d * 0.7 + sway, top); ctx.stroke(); }
  ctx.fillStyle = '#f4ecdc'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(8 + Math.sin(i * 1.1) * 8, mix(hem - 24, top + 50, i / 3.4), 5.5, 0, 7); ctx.fill(); }
  if (k > 0.8) { const n = ctx.createRadialGradient(14, -868, 2, 14, -868, 44); n.addColorStop(0, 'rgba(255,255,255,0.32)'); n.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = n; ctx.fillRect(-60, -930, 150, 110); } ctx.restore();
  ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.stroke(B);
  ctx.fillStyle = sh(col, 0.2); ctx.beginPath(); ctx.moveTo(-34 + sway, top + 16); ctx.lineTo(-58 + sway, top - 26); ctx.lineTo(-8 + sway, top - 6); ctx.lineTo(44 + sway, top - 30); ctx.lineTo(38 + sway, top + 16); ctx.quadraticCurveTo(sway, top + 30, -34 + sway, top + 16); ctx.fill(); ctx.stroke(); // collar, closed on top
  if (k > 0.75) { ctx.save(); ctx.translate(-92, -836); ctx.rotate(1.15 + Math.sin(t * 8) * 0.28 * (0.4 + wob)); ctx.globalAlpha = cl((k - 0.75) * 8); ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, 4); ctx.stroke(); // his glasses hang from one ear
    for (const x of [22, 96]) { ctx.beginPath(); ctx.roundRect(x, -24, 62, 50, 17); ctx.fillStyle = 'rgba(220,240,255,0.42)'; ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(84, -4); ctx.lineTo(96, -4); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

function room(w) {
  const S = w.scene, B = (...a) => w.box(...a), wood = TEX.wood('#8a5236'), dark = TEX.wood('#5a3226'), Z = { mat: 'warmWood' };
  const plane = (x, y, z, sx, sz, tex, mat = 'warmWood', o = {}) => { const g = new THREE.PlaneGeometry(sx, sz); g.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(g.attributes.uv.array.map((v, i) => v * (i % 2 ? sz : sx) * 1.6)), 2)); const m = new THREE.Mesh(g, material(mat, { map: tex, clearcoat: 0, ...o })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; };
  S.background = new THREE.Color('#3a2a30'); S.add(new THREE.HemisphereLight('#fff4e4', '#b08468', 2.5));
  const fw = TEX.wood('#a56a45', 5); fw.repeat.set(3, 3); plane(0, 0, 0.6, 5.2, 5.6, fw, 'warmWood', { roughness: 0.55, bump: 0.3 });
  // walls: back wall with the bathroom doorway x 0.6..1.6, y 0..2.12
  const wp = (rx, ry) => { const q = TEX.paint(256, 256, (g) => { g.fillStyle = '#d9b48a'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,240,214,0.35)'; g.fillRect(0, 0, 128, 256); for (const [x, y] of [[64, 64], [192, 192]]) { g.save(); g.translate(x, y); g.fillStyle = 'rgba(158,84,66,0.55)'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, -15, 6, 13, 0, 0, 7); g.fill(); } g.fillStyle = '#e8b85a'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore(); } }); q.repeat.set(rx, ry); return q; };
  B(-1.0, 0, -2.26, 3.2, 3, 0.12, wp(5, 5), { ink: 0 }); B(2.1, 0, -2.26, 1.0, 3, 0.12, wp(1.6, 5), { ink: 0 }); B(1.1, 2.12, -2.26, 1.0, 0.88, 0.12, wp(1.6, 1.5), { ink: 0 });
  B(-2.62, 0, 0.5, 0.12, 3, 5.6, TEX.plaster('#c9a07c', 3, 0)); B(2.62, 0, 0.5, 0.12, 3, 5.6, TEX.plaster('#c9a07c', 6, 0)); B(0, 3, 0.5, 5.4, 0.1, 5.8, '#efe2cc');
  B(-1.03, 0, -2.18, 3.14, 0.13, 0.04, dark, { ink: 1.6 }); B(-1.0, 2.72, -2.18, 3.2, 0.09, 0.06, '#f3e6c8', { ink: 1.6 }); B(1.6, 2.72, -2.18, 2.0, 0.09, 0.06, '#f3e6c8', { ink: 1.6 });
  for (const x of [0.57, 1.63]) B(x, 0, -2.2, 0.09, 2.16, 0.2, wood, { ...Z, ink: 2 }); B(1.1, 2.12, -2.2, 1.16, 0.1, 0.2, wood, { ...Z, ink: 2 });
  // bathroom
  const tl = (rx, ry) => { const q = TEX.tiles('#9fd0d6', 'rgba(255,255,255,0.75)', rx, ry); return q; };
  plane(1.1, 0.004, -3.3, 2.8, 2.1, TEX.tiles('#c9d8da', 'rgba(70,100,110,0.45)', 2, 1.6), 'ceramic'); B(1.1, 0, -4.3, 2.8, 3, 0.1, tl(2.2, 2.4), { mat: 'ceramic', ink: 0 }); for (const x of [-0.25, 2.45]) B(x, 0, -3.3, 0.1, 3, 2, tl(1.6, 2.4), { mat: 'ceramic', ink: 0 }); B(1.1, 2.95, -3.3, 2.8, 0.1, 2.1, '#eef4f4');
  B(2.02, 1.25, -4.22, 0.5, 0.62, 0.04, '#e8f6fa', { mat: 'brushedMetal' }); B(2.02, 0.72, -4.05, 0.62, 0.16, 0.4, '#f6f6f2', { mat: 'ceramic', bevel: 0.05 }); B(0.72, 1.5, -4.22, 0.05, 0.75, 0.05, '#cfd6da', { mat: 'brushedMetal' }); B(0.72, 2.22, -4.12, 0.22, 0.05, 0.24, '#cfd6da', { mat: 'brushedMetal' });
  for (const i of [0, 1, 2, 3]) B(0.98 + i * 0.09, 0.98, -4.2, 0.09, 0.62, 0.03 + (i % 2) * 0.03, i % 2 ? '#e5679a' : '#f08fb6', { ink: 1.2, mat: 'fabric' }); // towel
  const cyl = (x, y, z, a, b, h, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 32), material('plastic', { color: c })); m.position.set(x, y + h / 2, z); m.castShadow = true; S.add(m); return m; }; cyl(1.75, 0, -3.5, 0.2, 0.15, 0.34, '#e8503a');
  const door = new THREE.Group(); door.position.set(1.58, 0, -2.3); S.add(door); B(-0.48, 0.02, 0, 0.96, 2.08, 0.05, wood, { ...Z, parent: door }); for (const y of [0.25, 1.15]) B(-0.48, y, 0.03, 0.7, 0.7, 0.02, '#a8683f', { ...Z, parent: door, ink: 1.6 }); B(-0.88, 1.0, 0.05, 0.05, 0.12, 0.06, '#f0c86a', { parent: door, ink: 1.2, mat: 'brushedMetal' });
  // the bench under the wardrobe side, with a cushion
  B(-0.58, 0, -1.72, 1.6, 0.39, 0.6, wood, { ...Z, bevel: 0.02 }); for (const x of [-1.1, -0.58, -0.06]) { B(x, 0.05, -1.41, 0.46, 0.28, 0.02, '#a8683f', { ...Z, ink: 1.8 }); B(x, 0.17, -1.39, 0.12, 0.03, 0.03, '#f0c86a', { ink: 1.2, mat: 'brushedMetal' }); }
  B(-0.58, 0.39, -1.72, 1.58, 0.06, 0.6, '#8f2f45', { mat: 'fabric', bevel: 0.03, ink: 1.8 });
  // hanging rail with clothes, shelf, pictures, clock
  const rail = [[-1.5, '#e8b85a', 0.75], [-1.32, '#2f7f83', 0.9], [-1.14, '#c2415a', 0.82]].map(([x, c, h]) => { const g = new THREE.Group(); g.position.set(x, 2.02, -2.08); S.add(g); B(0, -h, 0, 0.17, h, 0.1, c, { parent: g, mat: 'fabric', bevel: 0.03, ink: 1.6 }); B(0, 0, 0, 0.02, 0.06, 0.02, '#cfd6da', { parent: g, ink: 0 }); return g; });
  B(-1.32, 2.06, -2.08, 0.75, 0.03, 0.03, '#f0c86a', { ink: 1.2, mat: 'brushedMetal' });
  const pic = (x, y, a, b, n, c) => B(x, y, -2.17, a, b, 0.04, TEX.paint(200, 200, (g) => { g.fillStyle = '#5a2c24'; g.fillRect(0, 0, 200, 200); g.fillStyle = c; g.fillRect(16, 16, 168, 168); for (let i = 0; i < n; i++) { const q = 100 + (i - (n - 1) / 2) * 52; g.fillStyle = ['#3a6ea5', '#e5679a', '#2e8b57'][i]; g.beginPath(); g.ellipse(q, 186, 30, 62, 0, Math.PI, 0); g.fill(); g.fillStyle = '#d9a07a'; g.beginPath(); g.arc(q, 104, 21, 0, 7); g.fill(); g.fillStyle = '#2a1c18'; g.beginPath(); g.arc(q, 98, 21, Math.PI, 0); g.fill(); } }), { cast: false, ink: 1.8 });
  pic(-0.55, 1.98, 0.5, 0.5, 3, '#f2d9a8'); pic(-0.12, 2.12, 0.28, 0.28, 2, '#a8d4c8');
  const clock = new THREE.Group(); clock.position.set(0.28, 2.2, -2.16); S.add(clock); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 40), material('plastic', { color: '#fbf4e4' })); face.rotation.x = Math.PI / 2; clock.add(face); const hand = (l, wd, c) => { const g = new THREE.Group(); g.position.z = 0.03; clock.add(g); B(0, 0, 0, wd, l, 0.008, c, { parent: g, ink: 0 }); return g; }; const h1 = hand(0.07, 0.014, '#2a2024'), h2 = hand(0.1, 0.01, '#2a2024'), h3 = hand(0.11, 0.005, '#c8202a'); h1.rotation.z = -Math.PI * 2 * (8.4 / 12); h2.rotation.z = -Math.PI * 0.8;
  // rug, side table with a lamp and a plant near the lens
  const rug = TEX.paint(256, 256, (g) => { g.fillStyle = '#2f6f78'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f0c86a'; g.lineWidth = 9; g.strokeRect(14, 14, 228, 228); g.fillStyle = '#e8956a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(50 + i * 52, 50 + j * 52); g.rotate(Math.PI / 4); g.fillRect(-12, -12, 24, 24); g.restore(); } }); B(0.25, 0, -0.35, 2.3, 0.02, 1.5, rug, { cast: false, ink: 1.6, mat: 'fabric' });
  B(-1.95, 0, -1.75, 0.55, 0.62, 0.55, wood, { ...Z }); cyl(-1.95, 0.62, -1.75, 0.09, 0.12, 0.22, '#c2415a'); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.24, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(1.5) })); shade.position.set(-1.95, 0.98, -1.75); S.add(shade);
  cyl(2.18, 0, -1.7, 0.2, 0.15, 0.36, '#d9824a'); const leaves = []; for (let i = 0; i < 11; i++) { const a = i * 0.9, l = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.95, 10), new THREE.MeshStandardMaterial({ roughness: 0.55, color: i % 2 ? '#2f8a55' : '#48ad6a' })); l.position.set(2.18 + Math.cos(a) * 0.16, 0.78 + (i % 3) * 0.08, -1.7 + Math.sin(a) * 0.16); l.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); l.castShadow = true; S.add(l); leaves.push(l); }
  // morning light: warm sun from the left, ceiling fill, a cool bathroom lamp
  const sun = new THREE.DirectionalLight('#ffe0b0', 2.3); sun.position.set(-2.2, 3.4, 3.2); sun.target.position.set(0.3, 0.8, -1.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 12 }); sun.shadow.bias = -0.002; sun.shadow.radius = 5; S.add(sun, sun.target);
  for (const m of S.children) if (m.position.y === 3 && m.isMesh) m.castShadow = false; S.children.filter((m) => m.isMesh && Math.abs(m.position.x) > 2.6).forEach((m) => { m.castShadow = false; });
  const bath = PracticalLight(w, { at: [1.1, 2.5, -3.2], k: 5200, power: 11, distance: 6, shape: null, seed: 3 });
  return { door, rail, h3, leaves, bath };
}

export async function build(project) {
  const scale = project.series.preview || 1, W = Math.round(1080 * scale), H = Math.round(1920 * scale), w = new World(W, H, project.series.cinema), R = room(w), who = (id) => project.characters.find((c) => c.id === id);
  const papa = who('c_papa'), mummy = who('c_mummy'), blue = papa.shirt, vest = { ...papa, shirt: '#f3efe6', sleeve: papa.skin, plain: 'vest' }, ulta = { ...papa, plain: 'back' };

  // ---------- Papa ----------
  const px = track([[0, 0.36], [1.1, 0.5], [2.2, 0.3], [2.9, 0.26], [3.5, 0.36], [3.95, 0.26], [4.5, 0.36], [4.95, 0.24], [5.6, 0.34], [7, 0.4], [7.9, 0.33], [M.hit, 0.33], [M.crash, 1.14, (x) => 1 - (1 - cl(x)) ** 3], [9, 1.3], [M.out, 1.12], [12, 1.06], [12.55, 0.55], [M.pull, 0.55], [M.end, 0.36]]);
  const pz = track([[0, -0.85], [1.1, -0.7], [2.2, -1.05], [2.9, -1.2], [5.6, -1.2], [7, -1.3], [M.hit, -1.45], [M.crash, -3.35, (x) => cl(x) ** 1.5], [M.out, -3.4], [12, -2.3], [12.55, -1.1], [M.pull, -1.05], [M.end, -0.85]]);
  const slapT = (t) => Math.max(...[M.slap1, M.slap2, M.slap3].map((a) => (t < a - 0.22 ? 0 : t < a ? ((t - a + 0.22) / 0.22) ** 2 : 1 - ramp(t, a + 0.04, 0.3))));
  const pull = (t) => (t < M.pull + 0.15 ? (t < M.out ? 1 : 0) : sm((t - M.pull - 0.15) / 0.5));
  const pAct = (t) => {
    const k = pull(t), stuck = t < M.out || t >= M.pull + 0.15, f = cl((t - M.hit) / (M.crash - M.hit)), out = t >= M.out && t < 12.55, wob = 1;
    if (inn(t, M.crash + 0.1, 11.15)) return { t, ch: vest, view: 'front', lie: Math.PI / 2, rise: 0.42, walk: 0.5 + 0.5 * bump(t, M.crash + 0.1, 0.05, 0.5), walkPhase: t < 9.4 ? t * 22 : 1.2 + Math.sin(t * 5) * 0.5, floor: true }; // only his legs show in the doorway
    if (inn(t, 11.15, M.out)) return { hide: true };
    const loopT = t >= M.pull ? t - M.end : t, A = Math.sin(loopT * 8.4), B = Math.cos(loopT * 6.3), sl = slapT(t), freeze = inn(t, M.slap3 + 0.35, M.rise + 0.6) ? 0.25 : 1; // he feels that something is wrong
    const up = { x: 150 + A * 60 * freeze, y: -965 + B * 40 * freeze }, upL = { x: -160 + B * 55 * freeze, y: -960 - A * 45 * freeze };
    const life = { t, view: 'front', blink: inn(t, 12.4, 14) ? 0 : blinkAt(t, 0.3), tilt: 0, elbowsOut: true };
    if (stuck) { const j = t >= M.pull ? ramp(t, M.pull, 0.62) : 1, dn = { x: 60, y: -450 }, dnL = { x: -60, y: -450 };
      const fly = t >= M.hit && t < M.out ? 1 : 0;
      return { ...life, ch: vest, expr: fly ? 'scream' : 'sad', talk: 0.4 + 0.4 * Math.abs(Math.sin(t * 9)), arm: 'reach', reach: fly ? { x: 330, y: -820 } : { x: mix(dn.x, up.x, j), y: mix(dn.y, up.y, j) }, reachL: fly ? { x: -330, y: -760 } : { x: mix(mix(dnL.x, upL.x, j), -390, sl), y: mix(mix(dnL.y, upL.y, j), -745, sl) },
        lean: fly ? -2 : Math.sin(loopT * 4.2) * 1.0 * freeze - sl * 1.1, walk: fly ? 1 : t < 2.9 ? 0.35 : 0.12 * freeze, walkPhase: t * (fly ? 26 : 7), squash: fly ? 0.14 * bump(t, M.hit, 0.03, 0.12) : Math.sin(loopT * 8.4) * 0.012,
        roll: fly ? -0.75 * f - 0.3 * f * f : 0, lift: fly ? 0.12 + Math.sin(f * Math.PI) * 0.35 : 0, over: (c, o) => stuckShirt(c, o, k, wob, blue) }; }
    const shock = ramp(t, M.see + 0.04, 0.12) * (1 - ramp(t, M.pull - 0.12, 0.15)); const th = back((t - M.thumb) / 0.3) * (1 - ramp(t, M.see + 0.15, 0.25)), look = ramp(t, M.see, 0.15), grab = ramp(t, M.pull - 0.05, 0.2);
    return { ...life, ch: ulta, view: out ? 'three' : 'front', expr: t < M.see ? (t < M.thumb - 0.1 ? 'happy' : 'smug') : t < M.pull - 0.1 ? 'shocked' : 'sad', walk: out ? 0.8 * cl((12.55 - t) * 5) : 0, walkPhase: t * 11, arm: 'reach',
      reach: { x: mix(mix(mix(134, 290, th), 92, shock), 60, grab), y: mix(mix(mix(-424, -585, th), -905, shock), -450, grab) }, reachL: { x: mix(mix(-134, -92, shock), -60, grab), y: mix(mix(-424, -905, shock), -450, grab) }, handMode: th > 0.5 ? 'thumb' : 'open', handModeL: 'open', browPop: bump(t, M.thumb + 0.1, 0.1, 0.3) + shock, elbowsOut: shock > 0.05,
      lookY: look * 2 * (1 - shock), lift: 0.16 * Math.sin(cl((t - M.see) / 0.24) * Math.PI), tilt: Math.sin(t * 2) * 0.3 + bump(t, M.thumb, 0.15, 0.4) * 0.9, squash: -0.05 * bump(t, M.thumb, 0.1, 0.2) + -0.09 * bump(t, M.see, 0.08, 0.2) + 0.03 * look }; };
  const PAPA = w.person(papa, 0, 0, 0, (t) => { const a = pAct(t); a.dx = a.floor ? -0.12 : px(t); a.dz = a.floor ? -2.85 : pz(t); return a; }, 0xffffff, { cw: 1240, chh: 1420 });

  // ---------- Mummy ----------
  const sit = track([[0, 1], [M.rise, 1], [M.rise + 0.75, 0], [M.pull, 0], [M.pull + 0.6, 1]]), mx = track([[0, -0.52], [M.rise, -0.52], [M.wind, -0.16], [M.dance, -0.16], [10, -0.5], [M.out, -0.42], [M.pull, -0.42], [M.pull + 0.6, -0.52]]);
  const beat = (t) => Math.sin(t * Math.PI * 2), dancing = (t) => ramp(t, M.dance, 0.25) * (1 - ramp(t, 11.75, 0.25));
  const hipT = (t) => (t < M.wind ? 0 : t < M.hit - 0.1 ? -52 * sm((t - M.wind) / 0.38) : t < M.hit ? mix(-52, 104, ((t - M.hit + 0.1) / 0.1) ** 1.5) : mix(104, 26, back((t - M.hit - 0.2) / 0.4)) * (1 - ramp(t, M.dance - 0.3, 0.3))) + 84 * beat(t) * dancing(t);
  const rH = pt([[0, [58, -432]], [M.slap1 - 0.1, [58, -432]], [M.slap1 + 0.02, [60, -700]], [M.swat1, [330, -790]], [M.swat1 + 0.3, [120, -560]], [M.slap2 + 0.02, [90, -680]], [M.swat2, [340, -800]], [M.swat2 + 0.3, [120, -560]], [M.slap3, [150, -640]], [5.6, [120, -470]], [M.rise + 0.8, [118, -500]], [M.tuck, [-30, -735]], [M.tuck + 0.35, [84, -505]], [M.wind, [118, -500]], [M.hit - 0.1, [230, -620]], [M.hit, [250, -900]], [M.dance - 0.1, [118, -500]], [M.dance + 0.2, [210, -950]], [11.75, [210, -950]], [12.05, [118, -505]], [M.point - 0.12, [100, -560]], [M.point, [345, -640]], [M.pull, [330, -640]], [M.pull + 0.6, [58, -432]]]);
  const lH = pt([[0, [-52, -430]], [M.slap1 - 0.1, [-52, -430]], [M.slap3, [-60, -470]], [5.7, [-118, -490]], [M.wind, [-118, -500]], [M.hit, [-270, -860]], [M.dance - 0.1, [-118, -500]], [M.dance + 0.2, [-210, -950]], [11.75, [-210, -950]], [12.05, [-118, -505]], [M.point, [-118, -505]], [M.point + 0.25, [-40, -640]], [M.pull, [-40, -640]], [M.pull + 0.6, [-52, -430]]]);
  const mAct = (t) => {
    const d = dancing(t), hitF = Math.max(bump(t, M.slap1, 0.05, 0.3), bump(t, M.slap2, 0.05, 0.3), bump(t, M.slap3, 0.05, 0.9)), s = sit(t), hop = Math.sin(cl((t - M.rise - 0.1) / 0.65) * Math.PI) * 0.16 * (t < 8 ? 1 : 0) + Math.sin(cl((t - M.pull) / 0.42) * Math.PI) * 0.1, r = rH(t), l = lH(t), dw = beat(t) * d;
    const expr = inn(t, M.slap1, M.slap1 + 0.22) || inn(t, M.slap2, M.slap2 + 0.22) || inn(t, M.slap3, M.angry) ? 'shocked' : t < M.slap1 ? 'neutral' : t < M.hit - 0.1 ? 'angry' : t < 8.9 ? 'smug' : t < 11.9 ? (Math.floor(t * 2) % 4 === 3 ? 'laugh' : 'happy') : t < M.point ? 'smug' : t < M.pull ? 'laugh' : 'neutral';
    return { t, view: t < M.hit && t > 1 ? 'three' : t > 12 && t < M.pull + 0.4 ? 'three' : 'front', expr, sit: s, lift: (1 - s) * 0.45 + hop + Math.abs(beat(t)) * 0.13 * d, hip: hipT(t), arm: 'reach', reach: { x: r.x + dw * 70, y: r.y + d * 70 - dw * 130 }, reachL: { x: l.x + dw * 70, y: l.y + d * 70 + dw * 130 }, elbowsOut: t > 5.7 && t < M.pull,
      handMode: inn(t, M.point - 0.05, M.pull + 0.1) ? 'point' : t > 5.7 && t < M.hit ? 'fist' : 'open', handModeL: d > 0.5 ? 'point' : 'open', bindi: t >= M.slap3 && t < 12 ? { x: 17, y: 9 } : undefined, blink: inn(t, M.slap3, M.angry) ? 0 : blinkAt(t, 0.7),
      lookX: t < M.hit ? 1.5 : t < 8.9 ? 1.6 : t > 12 && t < M.pull ? 1.4 : 0, lookY: t > 6.8 && t < M.hit ? 1 : t > 12 ? 0.8 : 0, tilt: -hitF * 1.8 + dw * 2.6 + (t < 2.8 ? 0.5 + Math.sin(t * 2) * 0.25 : 0) + (inn(t, M.point, M.pull) ? Math.sin(t * 22) * 0.35 : 0), lean: -hitF * 0.7 - dw * 0.7, squash: 0.05 * bump(t, M.hit, 0.05, 0.2) + Math.abs(beat(t)) * -0.02 * d, talk: inn(t, 9.25, 11.7) ? 0.3 : 0 }; };
  const MUM = w.person(mummy, 0, 0, 0, (t) => { const a = mAct(t); a.dx = mx(t); a.dz = mix(-1.3, -1.68, 1 - cl(a.sit * 7)); return a; }, 0xffffff, { cw: 1100, chh: 1300 });
  const mFace = (t) => [mx(t), 1.24 + (1 - sit(t)) * 0.68, -1.45];

  // ---------- camera ----------
  const start = { p: [0.75, 0.62, 1.75], l: [0.02, 1.02, -1.1], fov: 52, y: 1050 / 1920 * H, roll: -0.03 };
  const K = [
    { t: 0, ...start },                                                                                             // low and close: Papa stuck, Mummy watching
    { t: 1.25, p: [0.25, 1.25, 1.75], l: [-0.05, 1.08, -1.1], fov: 52, y: H * 0.52, roll: 0 },                       // rises
    { t: 2.4, p: [-0.75, 1.35, 0.55], l: [-0.45, 1.2, -1.35], fov: 50, y: H * 0.48 },                                // to Mummy's bored face
    { t: 2.95, p: [-0.7, 1.35, 1.2], l: [-0.12, 1.15, -1.25], fov: 52, y: H * 0.5, roll: 0.02 },
    { t: 4.85, p: [0.5, 1.3, 1.25], l: [-0.12, 1.15, -1.25], fov: 52, y: H * 0.5, roll: -0.03 },                     // round both of them while he slaps
    { t: 5.2, p: [-0.5, 1.3, -0.1], l: mFace, fov: 46, y: H * 0.47 },                                                // crash in on her face, silence
    { t: 5.95, p: [-0.5, 1.28, -0.28], l: mFace, fov: 44, y: H * 0.47 },
    { t: 6.5, p: [0.25, 0.42, 1.15], l: [-0.1, 1.35, -1.45], fov: 60, y: H * 0.5, roll: 0.05 },                      // from the floor: she towers
    { t: 7.45, p: [0.0, 0.5, 0.95], l: [-0.02, 1.4, -1.5], fov: 60, y: H * 0.5, roll: 0.03 },
    { t: 7.95, p: [-0.35, 1.0, 0.95], l: [0.08, 1.3, -1.5], fov: 54, y: H * 0.5, roll: -0.05 },                       // hip level
    { t: 8.12, p: [-0.3, 1.0, 0.8], l: [0.2, 1.25, -1.5], fov: 56, y: H * 0.5, roll: -0.06, ease: 'linear' },
    { t: 8.6, ...{ p: [0.35, 1.15, -0.1], l: [1.0, 1.15, -2.8] }, fov: 60, y: H * 0.5, roll: 0.05 },                 // flies after him to the doorway
    { t: 9.0, p: [0.42, 1.2, 0.0], l: [1.0, 1.1, -2.8], fov: 58, y: H * 0.5, roll: 0.02 },
    { t: 9.5, p: [0.15, 1.2, 2.35], l: [0.0, 1.32, -1.6], fov: 56, y: H * 0.5, roll: 0 },                            // whole room: her dance
    { t: 11.2, p: [-0.45, 1.05, 1.35], l: [-0.35, 1.45, -1.65], fov: 56, y: H * 0.51, roll: -0.03 },
    { t: 11.75, p: [0.55, 1.35, 0.7], l: [0.98, 1.2, -2.6], fov: 52, y: H * 0.5 },                                   // the door: he comes out
    { t: 12.5, p: [0.68, 1.3, 1.15], l: [0.72, 1.2, -1.1], fov: 52, y: H * 0.52 }, { t: 13.08, p: [0.68, 1.3, 1.05], l: [0.72, 1.2, -1.1], fov: 52, y: H * 0.52 },                                    // thumbs up
    { t: 13.38, p: [0.4, 1.25, 2.1], l: [0.16, 1.3, -1.3], fov: 55, y: H * 0.56 },                                    // Mummy points
    { t: 14.1, p: [0.4, 1.22, 1.85], l: [0.16, 1.3, -1.3], fov: 55, y: H * 0.56 },
    { t: M.end, ...start },
  ];
  const rig = new Rig(w, K, { W, H, smooth: 3, drift: 0.01, shake: [{ t: M.slap1, amp: 0.012 }, { t: M.slap2, amp: 0.014 }, { t: M.slap3, amp: 0.03 }, { t: M.hit, amp: 0.05, dur: 0.4 }, { t: M.crash, amp: 0.07, dur: 0.6 }] });
  // bouncy dance: the clothes on the rail and the plant move too, more after a hit
  const stage = (t) => { const kick = bump(t, M.crash, 0.05, 1.1) + 0.6 * bump(t, M.hit, 0.05, 0.6); R.rail.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.7 + i) * 0.03 + Math.sin(t * 11 + i) * 0.16 * kick; }); R.h3.rotation.z = -Math.PI * 2 * (Math.floor(t) / 60 + 0.1); R.leaves.forEach((l, i) => { l.rotation.y = Math.sin(t * 1.5 + i) * 0.05 + Math.sin(t * 13 + i) * 0.12 * kick; }); R.door.rotation.y = 1.75 + Math.sin(t * 10) * 0.3 * kick; };

  // ---------- drawn on top: title, slap stars, DHADAAM, water from the bathroom, Mummy's line ----------
  const v = new THREE.Vector3(), scr = (q) => { v.set(...q).project(w.cam); return { x: (v.x + 1) * 540, y: (1 - v.y) * 960 }; }, FT = '"Baloo 2", "Arial Rounded MT Bold", "Noto Sans", "Noto Color Emoji", sans-serif';
  const txt = (c, s, x, y, size, fill, lw = 0.2, rot = 0, k = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.font = `800 ${size}px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#1f1a2e'; c.lineWidth = size * lw; c.strokeText(s, 0, 0); c.fillStyle = fill; c.fillText(s, 0, 0); c.restore(); };
  const star = (c, x, y, r, col, rot, a) => { c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; c.beginPath(); for (let i = 0; i < 18; i++) { const q = i * Math.PI / 9, d = i % 2 ? r * 0.55 : r; c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#1f1a2e'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.restore(); };
  const over = (c, t) => {
    for (const [i, a] of [[0, M.slap1], [1, M.slap2], [2, M.slap3]]) if (inn(t, a, a + 0.24)) { const q = scr([mx(t) + 0.13, 1.24, -1.25]), k = (t - a) / 0.24, r = (70 + i * 22) * (0.6 + 0.6 * back(k * 1.6)); star(c, q.x, q.y, r, '#ffd23f', i + k * 0.3, 1 - k ** 3); star(c, q.x, q.y, r * 0.55, '#fff6d8', -i, 1 - k ** 3); }
    if (inn(t, M.hit, M.hit + 0.26)) { const q = scr([0.18, 1.18, -1.4]), k = (t - M.hit) / 0.26; star(c, q.x, q.y, 190 * (0.6 + 0.6 * back(k * 1.6)), '#ff7a3a', k * 0.3, 1 - k ** 3); star(c, q.x, q.y, 100 * (0.6 + 0.6 * back(k * 1.6)), '#fff6d8', 1, 1 - k ** 3); }
    if (inn(t, M.crash, 9.3)) { const q = scr([1.1, 0.45, -2.6]); for (const [i, dx, pw, sz] of [[5, -60, 1500, 44], [11, 90, 1150, 34], [23, -10, 1900, 28]]) WaterSplash(c, { x: q.x + dx, y: q.y + 60, count: 26, power: pw, size: sz, angle: -Math.PI / 2, arc: 1.5, gravity: 2600, dur: 1.2, seed: i, t: t - M.crash }); }
    if (inn(t, M.crash + 0.08, M.crash + 0.85)) { const k = back((t - M.crash - 0.08) / 0.16), o = 1 - ramp(t, M.crash + 0.65, 0.2); c.save(); c.globalAlpha = o; txt(c, 'DHADAAM!', 540, 690, 168, '#ffd23f', 0.2, -0.1 + Math.sin(t * 40) * 0.02 * (1 - ramp(t, M.crash, 0.4)), Math.max(0.05, k)); c.restore(); }
    if (inn(t, M.point, M.pull + 0.25)) { const k = back((t - M.point) / 0.2) * (1 - ramp(t, M.pull + 0.1, 0.15)); if (k > 0.03) { c.save(); c.translate(600, 500); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#1f1a2e'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); c.roundRect(-330, -72, 660, 144, 52); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-230, 66); c.lineTo(-330, 150); c.lineTo(-150, 66); c.fill(); c.beginPath(); c.moveTo(-230, 70); c.lineTo(-330, 150); c.lineTo(-150, 70); c.stroke(); c.font = `800 82px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c2265e'; c.fillText('Ulti pehni hai! 😂', 0, 6); c.restore(); } }
    txt(c, 'Me and my wife 😂', 540, 270, 100, '#ffffff'); c.save(); c.globalAlpha = 0.8; txt(c, '@gyan.chordas', 540, 1600, 38, '#ffffff', 0.18); c.restore();
  };

  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const g2 = cvs.getContext('2d'); let last = null;
  return (ctx, t0) => {
    const t = Math.min(t0, M.end - 1e-3);
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 3; rig.expose(t, (tt) => { if (first) { first = false; stage(t); w.draw(t); } else w.shoot(); }, g2); }
    ctx.drawImage(cvs, 0, 0, ctx.canvas.width, ctx.canvas.height); over(ctx, t);
    const out = [], add = (q) => { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * 540, y: (1 - v.y) * 960, r: 200 / d }); };
    add([mx(t), 1.24 + (1 - sit(t)) * 0.68, -1.4]); if (PAPA.visible) add([px(t), 1.5, pz(t)]); return out;
  };
}
