// Camera rig for the 3D set: keys in seconds, smooth moves between them, whips, shake, motion blur, and keys that
// FOLLOW a moving thing (a falling mango, a thrown phone, one bird of a flock).
//
//   const rig = new Rig(w, [
//     { t: 0,   p: [0, 1.6, 6], l: [0, 1.2, 0], fov: 60 },                       // fixed key
//     { t: 2.5, ...follow(mangoAt, { off: [0.6, 0.3, 1.4], lead: 0.08 }), fov: 50 }, // rides with the mango
//     { t: 4,   ...orbit([0, 1, 0], 3.2, 1.5, 0.2, 1.1, 4, 6), fov: 55 },          // circles round a point
//   ], { drift: 0.012, focus: true });
//   rig.place(t)                      // set the camera for time t
//   rig.expose(t, draw, g2)           // draw(tt) renders one picture; fast moves get several exposures (motion blur)
//
// A key's p (position) and l (look-at) may be arrays or functions of t. Between two keys both are evaluated at the
// current time and mixed, so moving into or out of a follow is one smooth move. Other key fields:
// fov, roll (radians), y (screen y in px where the look-at point sits, default the middle), ease ('smooth' | 'in' | 'out' | 'linear'),
// focus (metres; default the distance to the look-at point, used by the Post pass for depth of field).
// A gap of ~0.3 s between two keys is a whip. shake: [{ t, amp, dur }] adds a hit shake.
import { THREE } from './set.js';

const cl = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k;
const EASE = { smooth: (x) => x * x * (3 - 2 * x), linear: (x) => x, in: (x) => x * x * x, out: (x) => 1 - (1 - x) ** 3 };
const val = (v, t) => (typeof v === 'function' ? v(t) : v);

// key parts that ride with a moving point: the camera sits at off from it and looks at it (lead s ahead, so it leads the move)
export function follow(at, { off = [0.5, 0.3, 1.5], look = [0, 0, 0], lead = 0 } = {}) {
  return { p: (t) => at(t).map((v, i) => v + off[i]), l: (t) => at(t + lead).map((v, i) => v + look[i]) };
}
// key parts that circle round centre c at radius r and height h, angle a0 -> a1 (radians) between t0 and t1
export function orbit(c, r, h, a0, a1, t0, t1) {
  return { p: (t) => { const a = mix(a0, a1, EASE.smooth(cl((t - t0) / (t1 - t0)))); return [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r]; }, l: c };
}

export class Rig {
  constructor(w, keys, { drift = 0.012, shake = [], jitter = null, H = w.H, W = w.W, smooth = 1 } = {}) { this.w = w; this.smooth = smooth;  this.K = keys; this.drift = drift; this.shake = shake; this.jitter = jitter; this.H = H; this.W = W; } // jitter(t) -> [dx, dy, dz]: own shake (engine rumble ...)
  at(t) {
    const K = this.K; let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : (EASE[b.ease || 'smooth'] || EASE.smooth)(cl((t - a.t) / (b.t - a.t)));
    const pa = val(a.p, t), pb = val(b.p, t), la = val(a.l, t), lb = val(b.l, t), p = pa.map((v, j) => mix(v, pb[j], k)), l = la.map((v, j) => mix(v, lb[j], k));
    const d = Math.hypot(...p.map((v, j) => v - l[j])), fa = a.focus ?? d, fb = b.focus ?? d;
    return { p, l, fov: mix(a.fov ?? 60, b.fov ?? 60, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k), y: mix(a.y ?? this.H / 2, b.y ?? this.H / 2, k), focus: mix(fa, fb, k) };
  }
  place(t) {
    const q = this.at(t), C = this.w.cam, dr = this.drift; let s = 0;
    for (const h of this.shake) { const u = (t - h.t) / (h.dur ?? 0.45); if (u >= 0 && u < 1) s += (h.amp ?? 0.05) * (1 - u) ** 2; }
    const j = this.jitter ? this.jitter(t) : [0, 0, 0];
    C.position.set(q.p[0] + Math.sin(t * 1.3) * dr + Math.sin(t * 53) * s + j[0], q.p[1] + Math.sin(t * 1.9) * dr + Math.sin(t * 61 + 1) * s + j[1], q.p[2] + Math.sin(t * 1.1) * dr + j[2]);
    C.up.set(0, 1, 0); C.lookAt(...q.l); C.rotateZ(q.roll); C.fov = q.fov;
    if (Math.abs(q.y - this.H / 2) > 0.5) C.setViewOffset(this.W, this.H, 0, this.H / 2 - q.y, this.W, this.H); else C.clearViewOffset();
    C.updateProjectionMatrix(); C.updateMatrixWorld(); if (this.w.post) this.w.post.focus = q.focus; return q;
  }
  // how many exposures this frame needs: more when the picture moves fast
  blur(t, fps = 30) { const a = this.at(t), b = this.at(t + 1 / 60), dir = (q) => q.l.map((v, i) => v - q.p[i]), da = dir(a), db = dir(b), na = Math.hypot(...da), nb = Math.hypot(...db);
    const turn = Math.acos(cl(da.reduce((s, v, i) => s + v * db[i], 0) / (na * nb || 1))), move = Math.hypot(...a.p.map((v, i) => v - b.p[i])) / Math.max(0.5, na);
    return Math.max(1, Math.min(10 * this.smooth, Math.round((turn + move) * 60 * this.smooth * (30 / fps)))); } // smooth 2 = twice the exposures: no steps on hard edges in close whips
  expose(t, draw, g2, fps = 30) {
    const n = this.blur(t, fps), shutter = 0.6 / fps, P = this.w.post;
    if (Rig.dry) { const w = this.w; Rig.seen = n; this.place(t); w.draw = w.shoot = () => {}; draw(t); delete w.draw; delete w.shoot; return n; } // planning a render: the scene moves, nothing is drawn, only the exposures are counted
    if (P?.begin && n > 1) { // with the finishing pass: add the exposures up in float on the GPU, finish once (faster, and no 8-bit banding)
      P.begin(n); for (let i = n - 1; i >= 0; i--) { const tt = t + (i / n) * shutter; this.place(tt); draw(tt); } // the frame's own time last
      P.time = t; P.end(); g2.globalAlpha = 1; g2.drawImage(this.w.r.domElement, 0, 0, g2.canvas.width, g2.canvas.height); return n;
    }
    for (let i = 0; i < n; i++) { const tt = t + (i / n) * shutter; this.place(tt); draw(tt); g2.globalAlpha = 1 / (i + 1); g2.drawImage(this.w.r.domElement, 0, 0, g2.canvas.width, g2.canvas.height); }
    g2.globalAlpha = 1; this.place(t); return n;
  }
}
export { THREE };
