// Giant honeybees (Apis dorsata): one open comb hanging under a branch, and a swarm of 3D bees. First used in Gyan #15.
//   const hive = comb3d(w, { at: [x, y, z], w: 1, h: 0.8 }); hive.crack(k) opens the broken place (0..1), hive.sway(t)
//   const sw = new Swarm(scene, { n: 700 }); sw.pose(t, (i, r, t) => ({ p: [x, y, z], d: [dx, dy, dz], s: 1 }))   r(k) = fixed random numbers of bee i
// Everything is a pure function of t and the bee's number, so parallel render parts give the same picture. Units: metres.
import { TEX, THREE } from './set.js';
import { material } from '../fx/three/index.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const HULL = new THREE.MeshBasicMaterial({ color: 0x1d1024, side: THREE.BackSide });

// one mesh from coloured ellipsoids: [x, y, z, rx, ry, rz, colour or f(z 0..1), segments]
function blobs(list) {
  const P = [], N = [], C = [], I = []; const c = new THREE.Color();
  for (const [x, y, z, rx, ry, rz, col, seg = 12] of list) {
    const g = new THREE.SphereGeometry(1, seg, Math.max(6, seg - 2)); g.rotateX(Math.PI / 2); const p = g.attributes.position, o = P.length / 3;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), d = p.getZ(i), n = new THREE.Vector3(a / rx, b / ry, d / rz).normalize(); P.push(x + a * rx, y + b * ry, z + d * rz); N.push(n.x, n.y, n.z); c.set(typeof col === 'function' ? col((d + 1) / 2) : col); C.push(c.r, c.g, c.b); }
    for (const k of g.index.array) I.push(k + o);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const stripes = (k) => (k < 0.16 ? '#1b1210' : Math.floor(k * 6.2) % 2 ? '#1f1512' : '#f0a11c');
// the bee flies towards +z, 1 unit long
const beeGeo = (seg) => blobs([[0, -0.03, -0.24, 0.155, 0.15, 0.3, stripes, seg + 8], [0, 0.03, 0.12, 0.15, 0.15, 0.16, '#8a5a1c', seg], [0, 0.0, 0.33, 0.115, 0.11, 0.1, '#1d1412', seg], [0.075, 0.03, 0.38, 0.05, 0.06, 0.05, '#5c1d14', 6], [-0.075, 0.03, 0.38, 0.05, 0.06, 0.05, '#5c1d14', 6]]);
function wingGeo() { // two pairs, spread; the beat is drawn as a soft fan
  const s = new THREE.Shape(); s.moveTo(0.05, 0.12); s.bezierCurveTo(0.2, 0.3, 0.62, 0.26, 0.66, 0.05); s.bezierCurveTo(0.62, -0.12, 0.25, -0.1, 0.05, 0.02); const g = new THREE.ShapeGeometry(s, 8); g.rotateX(Math.PI / 2 - 0.35); g.translate(0, 0.14, 0.02);
  const m = g.clone(); m.scale(-1, 1, 1); const P = [...g.attributes.position.array, ...m.attributes.position.array], n = g.attributes.position.count, I = [...g.index.array, ...[...m.index.array].map((k) => k + n)]; const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I); return o;
}

export class Swarm {
  constructor(scene, { n = 700, size = 0.05 } = {}) {
    this.n = n; this.size = size; const body = beeGeo(10);
    this.body = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }), n);
    const hull = body.clone(), p = hull.attributes.position, q = hull.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + q.getX(i) * 0.022, p.getY(i) + q.getY(i) * 0.022, p.getZ(i) + q.getZ(i) * 0.022); this.hull = new THREE.InstancedMesh(hull, HULL, n);
    this.wing = new THREE.InstancedMesh(wingGeo(), new THREE.MeshBasicMaterial({ color: '#f3f0ff', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), n);
    this.body.castShadow = true; for (const m of [this.body, this.hull, this.wing]) { m.frustumCulled = false; scene.add(m); } this.hull.instanceMatrix = this.wing.instanceMatrix = this.body.instanceMatrix; this.o = new THREE.Object3D();
  }
  pose(t, fn) { const o = this.o, d = new THREE.Vector3(); for (let i = 0; i < this.n; i++) { const r = (k) => rnd(i * 17.3 + k * 5.77), b = fn(i, r, t); d.set(...(b.d || [0, 0, 1])); o.position.set(...b.p); o.up.set(0, 1, 0); o.lookAt(d.add(o.position)); o.rotateZ(Math.sin(t * 9 + i) * 0.35); o.scale.setScalar(Math.max(0, b.s ?? 1) * this.size * (0.85 + 0.35 * r(9))); o.updateMatrix(); this.body.setMatrixAt(i, o.matrix); } this.body.instanceMatrix.needsUpdate = true; }
}

// the comb: half an ellipse, thick at the branch, covered with bees; the hit place shows golden cells and honey
export function comb3d(w, { at = [0, 3, 0], width = 1, height = 0.8, hit = [-0.12, -0.42] } = {}) {
  const G = new THREE.Group(), IN = new THREE.Group(); G.position.set(...at); G.add(IN); w.scene.add(G);
  const PX = 1024, PY = Math.round(PX * height / width), X = (x) => (x / width + 0.5) * PX, Y = (y) => (-y / height) * PY;
  const wax = TEX.paint(PX, PY, (g) => { const q = g.createLinearGradient(0, 0, 0, PY); q.addColorStop(0, '#c9781f'); q.addColorStop(1, '#f2b43a'); g.fillStyle = q; g.fillRect(0, 0, PX, PY); const r = 13, dx = r * 1.74, dy = r * 1.5;
    for (let j = 0; j * dy < PY + r; j++) for (let i = 0; i * dx < PX + r; i++) { const x = i * dx + (j % 2) * dx / 2, y = j * dy, k = rnd(i * 31 + j * 7); g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + Math.sin(a * Math.PI / 3) * r * 0.86, y + Math.cos(a * Math.PI / 3) * r * 0.86); g.closePath(); g.fillStyle = k > 0.62 ? '#ffd76a' : k > 0.3 ? '#a85a12' : '#7a3c0c'; g.fill(); g.strokeStyle = '#ffe6a0'; g.lineWidth = 2; g.stroke(); } });
  const shape = (k) => { const s = new THREE.Shape(), a = width / 2 * k; s.moveTo(-a, 0.02); for (let i = 0; i <= 40; i++) { const u = Math.PI + (i / 40) * Math.PI; s.lineTo(Math.sign(Math.cos(u)) * Math.abs(Math.cos(u)) ** 0.85 * a * (1 + 0.012 * Math.sin(i * 1.3)), Math.sin(u) * height * k * (1 + 0.012 * Math.sin(i * 0.9 + 1))); } s.lineTo(a, 0.02); return s; };
  const slab = new THREE.ExtrudeGeometry(shape(0.97), { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.035, bevelSegments: 4 }); slab.translate(0, 0, -0.035); const p = slab.attributes.position, uv = slab.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / width + 0.5, 1 + p.getY(i) / height);
  const comb = new THREE.Mesh(slab, material('plastic', { map: wax, roughness: 0.38, bump: 0.2 })); comb.castShadow = comb.receiveShadow = true; IN.add(comb); const h = slab.clone(), hp = h.attributes.position, hn = h.attributes.normal; for (let i = 0; i < hp.count; i++) hp.setXYZ(i, hp.getX(i) + hn.getX(i) * 0.012, hp.getY(i) + hn.getY(i) * 0.012, hp.getZ(i) + hn.getZ(i) * 0.012); IN.add(new THREE.Mesh(h, HULL));
  // the living curtain: rows of bees, heads up, like roof tiles; they leave the hit place first
  const spots = []; for (let j = 0; j < 46; j++) for (let i = 0; i < 44; i++) { const y = -(j + 0.3) * height / 45, x = (i + (j % 2) * 0.5 - 22) * width / 42 + (rnd(i * 5 + j * 91) - 0.5) * 0.012, e = (x / (width / 2)) ** 2 + (y / height) ** 2; if (e < 0.97) for (const s of [1, -1]) spots.push([x, y, s, e]); }
  const bees = new THREE.InstancedMesh(beeGeo(6), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), spots.length), o = new THREE.Object3D(); bees.castShadow = true; bees.frustumCulled = false; IN.add(bees);
  const honey = material('plastic', { color: '#f0a020', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), drops = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), honey); m.castShadow = true; IN.add(m); drops.push([m, hit[0] + (rnd(i + 3) - 0.5) * 0.2, 0.5 + rnd(i + 8) * 0.9, 0.012 + rnd(i + 5) * 0.012]); }
  const pose = (t, crack = 0) => { spots.forEach(([x, y, s, e], i) => { const d = Math.hypot(x - hit[0], y - hit[1]), open = s > 0 ? 0.17 * crack * (0.8 + 0.5 * rnd(i)) : 0, thin = rnd(i * 3 + 1) < 0.35 * crack * Math.max(0, 1 - d / 0.5), gone = d < open || thin; const wv = Math.sin(t * 6 - y * 14 + x * 5) * 0.12;
    o.position.set(x + Math.sin(t * 11 + i) * 0.0012, y, s * 0.088); o.rotation.set(0, 0, 0); o.up.set(0, 0, s); o.lookAt(o.position.x + (rnd(i + 40) - 0.5) * 0.9, o.position.y + 1, o.position.z + s * (0.22 + wv)); o.scale.setScalar(gone ? 0 : 0.062 * (0.9 + 0.25 * rnd(i + 60))); o.updateMatrix(); bees.setMatrixAt(i, o.matrix); }); bees.instanceMatrix.needsUpdate = true;
    for (const [m, x, sp, r] of drops) { const L = crack * (0.05 + 0.16 * sp * Math.min(1, 0.4 + t * 0.12)); m.visible = crack > 0.05; m.position.set(x, hit[1] - 0.05 - L / 2, 0.07); m.scale.set(r, L / 2 + r, r * 0.8); } };
  pose(0, 0); return { group: G, inner: IN, pose, hit: [at[0] + hit[0], at[1] + hit[1], at[2] + 0.09], at, width, height };
}

// a cricket ball with its seam, and the pieces of comb that fly off
export function ball3d(r = 0.055) {
  const G = new THREE.Group(), tex = TEX.paint(512, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#d8303a'); q.addColorStop(1, '#a81822'); g.fillStyle = q; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(80,5,12,0.35)'; for (let i = 0; i < 40; i++) g.fillRect(rnd(i) * 512, rnd(i + 5) * 256, 14, 3); g.fillStyle = '#fff3dc'; g.fillRect(0, 122, 512, 12); g.strokeStyle = '#fff3dc'; g.lineWidth = 4; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(i * 13, 108); g.lineTo(i * 13 + 6, 148); g.stroke(); } });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), material('plastic', { map: tex, roughness: 0.4 })); m.castShadow = true; G.add(m, new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 32, 20), HULL)); return G;
}
export function chunks3d(scene, n = 16) {
  const mat = material('plastic', { color: '#e39a2a', roughness: 0.35 }), L = []; for (let i = 0; i < n; i++) { const g = new THREE.CylinderGeometry(0.016 + rnd(i) * 0.026, 0.016 + rnd(i) * 0.026, 0.018, 6), m = new THREE.Mesh(g, mat); m.castShadow = true; m.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02 + rnd(i) * 0.027, 0.02 + rnd(i) * 0.027, 0.023, 6), HULL)); scene.add(m); L.push(m); }
  return (t, from) => L.forEach((m, i) => { const a = rnd(i + 20) * 6.28, v = 0.5 + rnd(i + 30) * 1.1, x = from[0] + Math.cos(a) * v * t, y = from[1] + (0.9 * rnd(i + 50) - 0.1) * t - 4.9 * t * t, z = from[2] + (0.3 + rnd(i + 40)) * t; m.visible = t > 0 && y > 0; m.position.set(x, y, z); m.rotation.set(t * 7 * rnd(i + 2) + i, t * 9 * rnd(i + 3), i); });
}
