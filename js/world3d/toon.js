// Rounded, inked 3D shapes for set.js, so 3D things match the soft-shaded, outlined "real" characters.
//   outline(mesh, px)            a constant-width ink line round a smooth shape (inverted hull)
//   loft(rings, {color, ...})    a smooth body through elliptical rings [{p:[x,y,z], rx, ry}], colour per point
//   Limb                         a tapered tube with round joints between two moving points
//   ik2(a, target, l1, l2, bend) the middle joint of a two-bone limb; bend = the direction the joint points to
import { THREE } from './set.js';

const RES = new THREE.Vector2(1080, 1920), mats = new Map();
const inkMat = (px, col) => { const k = px + '|' + col; if (!mats.has(k)) mats.set(k, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { px: { value: px }, res: { value: RES }, c: { value: new THREE.Color(col) } },
  vertexShader: 'uniform float px; uniform vec2 res; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vec2 d = normalize((projectionMatrix * vec4(n, 0.0)).xy + vec2(1e-5)); float w = min(p.w, 6.0); p.xy += d * px / res * 2.0 * w * (p.w > 3.0 ? 3.0 / p.w + 0.0 : 1.0) * (p.w / w); gl_Position = p; }',
  fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }' })); return mats.get(k); };
export function outline(mesh, px = 3, col = '#1d1024') { const o = new THREE.Mesh(mesh.geometry, inkMat(px, col)); o.userData.ink = true; mesh.add(o); return mesh; }

export const flat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
export const gloss = (c, shininess = 60, spec = '#7d86a8') => new THREE.MeshPhongMaterial({ color: c, specular: spec, shininess });

export function loft(rings, { seg = 20, steps = 26, color = null, mat = null, ink = 3, right = [1, 0, 0], round = true } = {}) {
  const cr = (k) => new THREE.CatmullRomCurve3(rings.map((r) => new THREE.Vector3(...k(r))), false, 'centripetal');
  const n = rings.length, line = cr((r) => r.p), pick = (key, u) => { const x = u * (n - 1), i = Math.min(n - 2, Math.floor(x)), f = x - i, s = f * f * (3 - 2 * f); return rings[i][key] + (rings[i + 1][key] - rings[i][key]) * s; };
  const pos = [], col = [], idx = [], R = new THREE.Vector3(...right), C = new THREE.Color(), S = [];
  if (round) for (const q of [0.02, 0.35, 0.7, 0.9]) S.push([0, q]); for (let i = 0; i <= steps; i++) S.push([i / steps, 1]); if (round) for (const q of [0.9, 0.7, 0.35, 0.02]) S.push([1, q]);
  S.forEach(([u, q], row) => { const c = line.getPoint(u), T = line.getTangent(u).normalize(), U = new THREE.Vector3().crossVectors(T, R).normalize().negate(), r2 = new THREE.Vector3().crossVectors(U, T).normalize(); if (r2.dot(R) < 0) r2.negate();
    const rx = pick('rx', u) * q, ry = pick('ry', u) * q, out = q < 1 ? Math.sqrt(1 - q * q) * Math.min(pick('rx', u), pick('ry', u)) * (u === 0 ? -1 : 1) : 0; c.addScaledVector(T, out);
    for (let k = 0; k <= seg; k++) { const a = (k / seg) * Math.PI * 2, x = Math.sin(a) * rx, y = Math.cos(a) * ry, P = c.clone().addScaledVector(r2, x).addScaledVector(U, y); pos.push(P.x, P.y, P.z);
      if (color) { C.set(color(u, a, P)); col.push(C.r, C.g, C.b); }
      if (row && k) { const b = row * (seg + 1) + k; idx.push(b - seg - 2, b - 1, b - seg - 1, b - 1, b, b - seg - 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (color) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  // seam: the first and the last vertex of a ring share a normal; and all normals must point out
  const N = g.attributes.normal, rows = S.length; for (let r = 0; r < rows; r++) { const a = r * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const i of [a, b]) N.setXYZ(i, x / l, y / l, z / l); }
  const mid = Math.floor(rows / 2) * (seg + 1), mc = new THREE.Vector3(); for (let k = 0; k < seg; k++) mc.add(new THREE.Vector3().fromBufferAttribute(g.attributes.position, mid + k)); mc.multiplyScalar(1 / seg);
  if (new THREE.Vector3().fromBufferAttribute(g.attributes.position, mid).sub(mc).dot(new THREE.Vector3().fromBufferAttribute(N, mid)) < 0) { for (let i = 0; i < idx.length; i += 3) { const q = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = q; } g.setIndex(idx); for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
  const m = new THREE.Mesh(g, mat || new THREE.MeshLambertMaterial(color ? { vertexColors: true } : { color: '#888' })); if (ink) outline(m, ink); return m;
}

const UP = new THREE.Vector3(0, 1, 0), tA = new THREE.Vector3(), tB = new THREE.Vector3(), tD = new THREE.Vector3();
export class Limb { // r0 at the start, r1 at the end, both ends round
  constructor(parent, r0, r1, mat, ink = 3) { const g = new THREE.CylinderGeometry(r1, r0, 1, 14, 1, true); this.m = new THREE.Mesh(g, mat); this.a = new THREE.Mesh(new THREE.SphereGeometry(r0, 14, 10), mat); this.b = new THREE.Mesh(new THREE.SphereGeometry(r1, 14, 10), mat);
    for (const x of [this.m, this.a, this.b]) { if (ink) outline(x, ink); parent.add(x); } }
  set(a, b) { tA.set(...a); tB.set(...b); tD.subVectors(tB, tA); const l = tD.length() || 1e-4; this.m.position.addVectors(tA, tB).multiplyScalar(0.5); this.m.scale.set(1, l, 1); this.m.quaternion.setFromUnitVectors(UP, tD.divideScalar(l)); this.a.position.copy(tA); this.b.position.copy(tB); }
  show(v) { this.m.visible = this.a.visible = this.b.visible = v; }
}
export function ik2(a, b, l1, l2, bend) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, d.length())); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = new THREE.Vector3(...bend); n.addScaledVector(d, -n.dot(d)).normalize();
  const e = A.clone().addScaledVector(d, x).addScaledVector(n, h), end = A.addScaledVector(d, L); return { e: e.toArray(), h: end.toArray() };
}
export const ball = (parent, r, mat, p = [0, 0, 0], s = [1, 1, 1], ink = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat); m.position.set(...p); m.scale.set(...s); if (ink) outline(m, ink); parent.add(m); return m; };
export const cone = (parent, r, h, mat, p, rot = [0, 0, 0], s = [1, 1, 1], ink = 0, seg = 12) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat); m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s); if (ink) outline(m, ink); parent.add(m); return m; };
export { THREE };
