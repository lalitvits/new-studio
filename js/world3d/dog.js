// Indian street dogs (3D, inked): new Dog(scene, DOGS[i]). Faces -z, paws at y = 0, about 0.55 m at the shoulder.
// dog.pose({ x, z, yaw, phase (gallop, radians), run 0..1, bark 0..1 (jaw), crouch, leap (height), pitch, look (head yaw), nod, wag })
import { THREE, loft, Limb, ik2, ball, cone, flat, outline } from './toon.js';

export const DOGS = {
  sheru: { coat: '#c8843f', belly: '#f0dcb8', dark: '#6b3d1c', ears: 'up', size: 1.08, muzzle: '#4a2c1a' },
  kalu: { coat: '#2f2a33', belly: '#a8693a', dark: '#17141b', ears: 'half', size: 1.0, muzzle: '#1c1820' },
  chitti: { coat: '#efe6d6', belly: '#fffaf0', dark: '#8a5330', ears: 'flop', size: 0.94, muzzle: '#efe6d6', patch: '#8a5330' },
  bhuri: { coat: '#8b5a3a', belly: '#c79a72', dark: '#4a2c1c', ears: 'half', size: 0.98, muzzle: '#3a231a', stripe: '#5c3823' },
  moti: { coat: '#d9b98a', belly: '#f6ead2', dark: '#9a7548', ears: 'torn', size: 0.88, muzzle: '#e9d5b0' },
};
const E3 = (x, y, z) => new THREE.Euler(x, y, z, 'YXZ');

export class Dog {
  constructor(parent, k, ink = 3) {
    this.k = k; const g = this.g = new THREE.Group(); parent.add(g); this.body = new THREE.Group(); g.add(this.body);
    const spots = [[0.12, 0.3, 0.13], [-0.12, 2.0, 0.11], [0.22, 5.4, 0.1]];
    const coat = (u, a, P) => { const under = Math.cos(a) < -0.45; if (k.patch) for (const [z, q, r] of spots) { const d = Math.hypot(P.z - z, (Math.atan2(Math.sin(a - q), Math.cos(a - q))) * 0.1); if (d < r) return k.patch; } if (under) return k.belly; if (k.stripe && Math.sin(P.z * 62 + Math.cos(a) * 2) > 0.45) return k.stripe; return Math.cos(a) > 0.86 && !k.patch ? k.dark : k.coat; };
    this.body.add(loft([{ p: [0, 0.47, 0.34], rx: 0.06, ry: 0.07 }, { p: [0, 0.475, 0.25], rx: 0.1, ry: 0.105 }, { p: [0, 0.49, 0.08], rx: 0.088, ry: 0.088 }, { p: [0, 0.46, -0.09], rx: 0.112, ry: 0.135 }, { p: [0, 0.465, -0.2], rx: 0.108, ry: 0.135 }, { p: [0, 0.55, -0.31], rx: 0.082, ry: 0.098 }, { p: [0, 0.64, -0.38], rx: 0.07, ry: 0.08 }], { color: coat, seg: 28, steps: 44, ink }));
    // hackles: raised hair along the back
    for (let i = 0; i < 6; i++) cone(this.body, 0.022, 0.07, flat(k.dark), [0, 0.6 - Math.abs(i - 1) * 0.005, -0.2 + i * 0.055], [0.55, 0, 0], [0.5, 1, 1], ink * 0.6, 6);
    // head
    const h = this.head = new THREE.Group(); h.position.set(0, 0.67, -0.4); this.body.add(h);
    const face = (u, a, P) => (P.z < -0.115 ? (k.patch ? k.coat : k.muzzle) : Math.cos(a) < -0.3 ? k.belly : k.patch && P.x > 0.012 ? k.patch : k.coat);
    h.add(loft([{ p: [0, -0.01, 0.06], rx: 0.055, ry: 0.06 }, { p: [0, 0.005, 0], rx: 0.084, ry: 0.082 }, { p: [0, 0.0, -0.065], rx: 0.077, ry: 0.068 }, { p: [0, -0.012, -0.12], rx: 0.048, ry: 0.044 }, { p: [0, -0.016, -0.2], rx: 0.038, ry: 0.03 }, { p: [0, -0.016, -0.245], rx: 0.031, ry: 0.024 }], { color: face, seg: 26, steps: 34, ink }));
    ball(h, 0.021, flat('#120d12'), [0, 0.0, -0.268], [1.15, 0.85, 0.8], ink * 0.5);
    const jaw = this.jaw = new THREE.Group(); jaw.position.set(0, -0.032, -0.055); h.add(jaw);
    jaw.add(loft([{ p: [0, -0.012, 0.03], rx: 0.042, ry: 0.016 }, { p: [0, -0.016, -0.08], rx: 0.034, ry: 0.013 }, { p: [0, -0.012, -0.165], rx: 0.024, ry: 0.01 }], { color: () => (k.patch ? k.coat : k.muzzle), seg: 14, steps: 10, ink }));
    ball(jaw, 0.03, flat('#8e2430'), [0, -0.004, -0.06], [1.0, 0.28, 3.0]); ball(jaw, 0.02, flat('#e8737c'), [0, 0.006, -0.1], [1.0, 0.4, 3.0]);
    ball(h, 0.03, flat('#5a1720'), [0, -0.036, -0.12], [1.05, 0.3, 3.3]);
    const ivory = new THREE.MeshLambertMaterial({ color: '#fffdf2', emissive: '#4a4638' });
    for (const s of [-1, 1]) { cone(h, 0.0075, 0.036, ivory, [s * 0.024, -0.05, -0.222], [Math.PI, 0, 0], [1, 1, 1], ink * 0.4, 8); cone(jaw, 0.006, 0.028, ivory, [s * 0.017, 0.012, -0.158], [0, 0, 0], [1, 1, 1], ink * 0.4, 8);
      for (let i = 0; i < 4; i++) cone(h, 0.0055, 0.016, ivory, [s * (0.028 + i * 0.002), -0.042, -0.195 + i * 0.024], [Math.PI, 0, 0], [1, 1, 1], 0, 6); }
    for (let i = -1; i <= 1; i++) cone(h, 0.005, 0.013, ivory, [i * 0.011, -0.043, -0.243], [Math.PI, 0, 0], [1, 1, 1], 0, 6);
    for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.046, 0.028, -0.092); e.rotation.set(0, -s * 0.42, 0); h.add(e);
      ball(e, 0.0185, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), [0, 0, 0], [1, 0.85, 0.55], ink * 0.5); ball(e, 0.0085, new THREE.MeshBasicMaterial({ color: '#160c08' }), [-s * 0.002, -0.001, -0.0075], [1, 1, 0.5]); ball(e, 0.003, new THREE.MeshBasicMaterial({ color: '#ffffff' }), [0.003, 0.004, -0.012]);
      const b = ball(e, 0.021, flat(k.dark), [s * 0.001, 0.0145, -0.003], [1.15, 0.42, 0.75]); b.rotation.z = s * 0.42; }
    this.ears = [-1, 1].map((s) => { const p = new THREE.Group(), flop = k.ears === 'flop', half = k.ears === 'half'; p.position.set(s * 0.052, 0.062, 0.005); h.add(p); const torn = k.ears === 'torn' && s > 0, L = torn ? 0.055 : 0.098;
      const ear = cone(p, 0.036, L, flat(flop && k.patch ? k.patch : k.dark), [0, flop ? -0.02 : L / 2 - 0.006, 0], [0, 0, 0], [1, 1, 0.42], ink * 0.8, 14); if (flop) { ear.rotation.z = Math.PI; } else cone(p, 0.022, L * 0.72, flat('#c98a84'), [0, L / 2 - 0.012, -0.0085], [0, 0, 0], [1, 1, 0.35]);
      p.userData = { s, z: flop ? s * 0.55 : half ? -s * 0.75 : -s * 0.28, x: half ? -0.35 : 0.1 }; return p; });
    // tail
    const t = this.tail = new THREE.Group(); t.position.set(0, 0.52, 0.34); this.body.add(t);
    t.add(loft([{ p: [0, 0, 0], rx: 0.03, ry: 0.03 }, { p: [0, 0.06, 0.1], rx: 0.032, ry: 0.032 }, { p: [0, 0.17, 0.13], rx: 0.032, ry: 0.034 }, { p: [0, 0.25, 0.06], rx: 0.024, ry: 0.026 }, { p: [0, 0.24, 0.0], rx: 0.01, ry: 0.012 }], { color: (u) => (u > 0.75 ? k.belly : k.patch || k.coat), seg: 14, steps: 18, ink }));
    // legs: [x, hip y, hip z, front?, phase in the gallop]
    const c = flat(k.coat), sock = flat(k.patch ? k.belly : k.belly);
    this.legs = [[-0.07, 0.42, -0.17, 1, 0], [0.07, 0.42, -0.17, 1, 0.55], [-0.066, 0.45, 0.25, 0, 2.9], [0.066, 0.45, 0.25, 0, 3.5]].map(([x, y, z, f, ph]) => ({ x, y, z, f, ph, up: new Limb(g, f ? 0.05 : 0.066, f ? 0.032 : 0.036, c, ink), lo: new Limb(g, f ? 0.031 : 0.034, f ? 0.022 : 0.021, c, ink), ft: new Limb(g, 0.022, 0.021, sock, ink), paw: ball(g, 0.032, sock, [0, 0, 0], [1, 0.72, 1.35], ink) }));
    const sm = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: 0x0c0618, transparent: true, opacity: 0.45, depthWrite: false })); sm.rotation.x = -Math.PI / 2; sm.scale.set(0.6, 1.35, 1); parent.add(sm); this.sh = sm; g.scale.setScalar(k.size);
  }
  pose({ x = 0, z = 0, y = 0, yaw = 0, phase = 0, run = 1, bark = 0, crouch = 0, leap = 0, pitch = 0, look = 0, nod = 0, wag = 0, sit = 0 } = {}) { // sit 0..1: rump on the ground, front legs straight
    const g = this.g, b = this.body, S = this.k.size; g.position.set(x, y + leap, z); g.rotation.y = yaw; this.sh.position.set(x, y + 0.015, z); this.sh.rotation.z = yaw; this.sh.material.opacity = 0.45 / (1 + leap * 2.5);
    const bob = Math.sin(phase * 1 + 0.6) * 0.035 * run - crouch * 0.12 - sit * 0.055, pt = pitch + sit * 0.6 + Math.sin(phase + 2.2) * 0.11 * run; b.position.set(0, bob, 0); b.rotation.x = pt;
    this.head.rotation.copy(E3(-pt * 0.8 + nod + 0.12 * bark, look, 0)); this.jaw.rotation.x = -(0.05 + bark * 0.62); this.tail.rotation.set(-0.15 + Math.sin(phase) * 0.2 * run, 0, Math.sin(wag) * 0.35);
    for (const p of this.ears) p.rotation.set(p.userData.x - run * 0.35 - bark * 0.2, 0, p.userData.z);
    const R = new THREE.Euler(pt, 0, 0);
    for (const l of this.legs) { const a = phase + l.ph, ext = leap > 0.03 ? Math.min(1, leap * 4) : 0, hip = new THREE.Vector3(l.x, l.y, l.z).applyEuler(R); hip.y += bob;
      let fz = l.z + (l.f ? -0.05 : 0.02) + Math.cos(a) * 0.23 * run + sit * (l.f ? 0.19 : 0.06), fy = 0.03 + Math.max(0, -Math.sin(a)) * 0.17 * run; if (ext) { fz += (l.z + (l.f ? -0.3 : 0.3) - fz) * ext; fy += ((l.f ? 0.2 : 0.12) - fy) * ext; }
      const H = hip.toArray();
      if (l.f) { const wrist = [l.x, fy + 0.075, fz + 0.02 + Math.max(0, -Math.sin(a)) * 0.05 * run], q = ik2(H, wrist, 0.19, 0.18, [0, 0, 1]); l.up.set(H, q.e); l.lo.set(q.e, q.h); l.ft.set(q.h, [l.x, fy, fz]); }
      else { const hock = [l.x, fy + 0.13, fz + 0.075], q = ik2(H, hock, 0.18, 0.19, [0, 0.2, -1]); l.up.set(H, q.e); l.lo.set(q.e, q.h); l.ft.set(q.h, [l.x, fy, fz]); }
      l.paw.position.set(l.x, fy - 0.006, fz - 0.014); }
  }
  mouth() { this.head.updateWorldMatrix(true, false); return new THREE.Vector3(0, -0.03, -0.22).applyMatrix4(this.head.matrixWorld).toArray(); }
  headAt() { this.head.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0, -0.06).applyMatrix4(this.head.matrixWorld).toArray(); }
}
