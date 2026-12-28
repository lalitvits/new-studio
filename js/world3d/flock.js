// A flock of birds (or bats, leaves, bees): n small flat birds drawn with InstancedMesh, so 1000+ cost almost nothing.
// Every position is a pure function of t (no state), so frames can be rendered in any order or in parallel.
//
//   const f = new Flock(w, { n: 600, center: (t) => [t * 3 - 10, 9, -6], spread: [14, 3, 8] });
//   f.update(t)            // call once per frame before w.shoot()
//   f.pos(i, t)            // where bird i is (to aim the camera at it, or to drop something from it)
//
// Options: n, size (half the wingspan, metres), color, center(t) -> [x,y,z], spread [x,y,z] (half sizes of the cloud),
// wander (how far each bird drifts around its place), lag (s: the back of the flock follows the front a little later),
// flap (wing beats per second), glide (0-1: share of time with still wings), seed, show(t) -> bool,
// path(i, t, base) -> [x,y,z] to steer single birds yourself (e.g. one bird dives to a target).
import { THREE } from './set.js';

const R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export class Flock {
  constructor(w, o = {}) {
    this.o = { n: 300, size: 0.5, color: '#211a2e', center: () => [0, 10, -8], spread: [12, 2.5, 6], wander: 0.9, lag: 0.6, flap: 7, glide: 0.25, seed: 1, show: () => true, path: null, shadow: true, ...o };
    const { n, color } = this.o, mat = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
    // body points along -z (three.js lookAt convention); wings hinge on the body and are swept back
    const body = new THREE.ConeGeometry(0.07, 0.62, 5); body.rotateX(-Math.PI / 2); body.scale(1, 0.55, 1);
    const wing = (s) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.14, s * 0.62, 0, 0.12, s * 0.62, 0, 0.12, s * 1.0, 0, 0.36, 0, 0, 0.14], 3)); g.computeVertexNormals(); return g; };
    this.parts = [body, wing(1), wing(-1)].map((g) => { const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = this.o.shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); w.scene.add(m); return m; });
    this.bird = []; const s = this.o.seed * 97;
    for (let i = 0; i < n; i++) this.bird.push({ off: [0, 1, 2].map((k) => (R(i * 3 + k + s) - 0.5) * 2), ph: R(i + s + 500) * 6.283, f: 0.6 + R(i + s + 700) * 0.8, beat: this.o.flap * (0.8 + R(i + s + 900) * 0.4), k: 0.7 + R(i + s + 300) * 0.6 });
    this.M = new THREE.Matrix4(); this.W = new THREE.Matrix4(); this.e = new THREE.Vector3(); this.a = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0); this.S = new THREE.Vector3(); this.Q = new THREE.Quaternion();
  }
  base(i, t) {
    const b = this.bird[i], { center, spread, wander, lag } = this.o, c = center(t - lag * (b.off[0] * 0.5 + 0.5)), q = t * b.f + b.ph;
    return [c[0] + b.off[0] * spread[0] + Math.sin(q) * wander, c[1] + b.off[1] * spread[1] + Math.sin(q * 1.3 + 1) * wander * 0.5, c[2] + b.off[2] * spread[2] + Math.cos(q * 0.9) * wander];
  }
  pos(i, t) { const p = this.base(i, t); return this.o.path ? this.o.path(i, t, p) : p; }
  update(t) {
    const on = this.o.show(t); for (const m of this.parts) m.visible = on; if (!on) return;
    const { size, glide } = this.o;
    for (let i = 0; i < this.bird.length; i++) {
      const b = this.bird[i], p = this.pos(i, t), p2 = this.pos(i, t + 0.04); this.e.set(...p); this.a.set(...p2);
      if (this.e.distanceToSquared(this.a) < 1e-8) this.a.z -= 0.01;
      this.W.lookAt(this.e, this.a, this.up); this.Q.setFromRotationMatrix(this.W); const sc = size * b.k; this.S.set(sc, sc, sc);
      this.M.compose(this.e, this.Q, this.S); this.parts[0].setMatrixAt(i, this.M);
      const beat = Math.sin(t * b.beat * 6.283 + b.ph), still = Math.sin(t * 0.7 + b.ph * 2) > 1 - glide * 2 ? 0.25 : 1, ang = beat * 0.95 * still + 0.12;
      for (const [k, s] of [[1, 1], [2, -1]]) { this.W.makeRotationZ(s * ang); this.parts[k].setMatrixAt(i, this.M.clone().multiply(this.W)); }
    }
    for (const m of this.parts) m.instanceMatrix.needsUpdate = true;
  }
}
