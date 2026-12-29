// Shapes that catch light on their edges: bevelled boxes, smooth turned parts, seams, trims, cables. uv = 0..1 per face (pictures), uv1 = metres (surface grain).
import * as THREE from 'three';
const DENS = 1.6; // grain tiles per metre, the same on every object
function metres(geo) { const p = geo.attributes.position, n = geo.attributes.normal, a = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)); const [u, v] = y >= x && y >= z ? [p.getX(i), p.getZ(i)] : x >= z ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)]; a[i * 2] = u * DENS; a[i * 2 + 1] = v * DENS; } geo.setAttribute('uv1', new THREE.BufferAttribute(a, 2)); return geo; }
export const withGrainUV = metres;

export function bevelBox(w, h, d, r = Math.min(0.022, Math.min(w, h, d) * 0.28), seg = 2) {
  if (r < 0.0015) return metres(new THREE.BoxGeometry(w, h, d)); const S = seg * 2 + 1, geo = new THREE.BoxGeometry(1, 1, 1, S, S, S).toNonIndexed(), p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, D = [w, h, d], v = new THREE.Vector3(), faces = p.count / 6;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const V = [v.x, v.y, v.z], s = V.map(Math.sign), k = V.map((x, a) => s[a] * Math.max(0, (Math.abs(x) * S * 2 - 1) / (S - 1))); // k: 0 on the flat part, 1 at the outer end of the bevel
    const f = Math.floor(i / faces), ax = f >> 1, q = k.map((x, a) => (a === ax ? s[a] : Math.tan(x * Math.PI / 4))), L = Math.hypot(...q), N = q.map((x) => x / L);
    const P = N.map((x, a) => s[a] * (D[a] / 2 - r) + x * r); p.setXYZ(i, ...P); n.setXYZ(i, ...N);
    const U = P.map((x, a) => x / D[a] + 0.5); uv.setXY(i, ...[[1 - U[2], U[1]], [U[2], U[1]], [U[0], 1 - U[2]], [U[0], U[2]], [U[0], U[1]], [1 - U[0], U[1]]][f]); }
  geo.computeBoundingSphere(); return metres(geo);
}
export function turned(profile, seg = 48) { const g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.computeVertexNormals(); return metres(g); } // cups, lamps, vases: [radius, height] points
export const cylinder = (rt, rb, h, seg = 40) => metres(new THREE.CylinderGeometry(rt, rb, h, seg, 1));
export function cable(points, r = 0.008) { return metres(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), points.length * 10, r, 8)); }
export function seam(w, x, y, z, len, axis = 'x', color = '#1c1420', t = 0.004) { const m = new THREE.Mesh(new THREE.BoxGeometry(axis === 'x' ? len : t, axis === 'y' ? len : t, axis === 'z' ? len : t), new THREE.MeshStandardMaterial({ color, roughness: 0.9 })); m.position.set(x, y, z); (w.scene || w).add(m); return m; } // a dark joint line
