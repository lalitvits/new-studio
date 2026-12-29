// Gyan #15: cricket ball into a giant honeycomb, one 3D park, one flying camera. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (QA).
// Moments come from project.series.cues. DRAFT: frame 0 and the main camera stops; acting is filled in after the script is approved and the voice is made.
import { World, THREE } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { atmosphere, dust } from '../../js/world3d/look.js';
import { park3d, PLACE } from '../../js/world3d/park.js';
import { Swarm, comb3d, ball3d, chunks3d } from '../../js/world3d/bees.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d), inn = (t, a, b) => t >= a && t < b;
const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, u] = keys[i], [b, v] = keys[i + 1]; if (t < b) { const k = sm((t - a) / (b - a)); return Array.isArray(u) ? u.map((x, j) => mix(x, v[j], k)) : mix(u, v, k); } } return keys[keys.length - 1][1]; };

export async function build(p) {
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id);
  const w = new World(W, H, { mood: 'day', env: 'day', envIntensity: 0.5, exposure: 0.92, dof: { aperture: 0.4, max: 20 }, ...(p.series.cinema || {}) }), S = w.scene;
  atmosphere(w, { preset: 'golden', near: 14, far: 75, area: 9, sunPower: 3.0, fill: 1.25, dir: [-0.62, 0.42, 0.5], top: '#5a78c8', mid: '#f0b48a', horizon: '#ffd79a', fog: '#f0c49a', sunDisc: false });
  const park = park3d(w), motes = dust(w, { n: 70, box: [[-5, 0.3, -6], [5, 4, 3]], size: 0.035, color: 0xfff0b0, opacity: 0.5 });
  const hive = comb3d(w, { at: [0.62, 2.98, -0.98], width: 1.06, height: 0.86 }), ball = ball3d(0.075), bits = chunks3d(S, 22); hive.inner.rotation.y = -0.12; S.add(ball);
  const hit = new THREE.Vector3(...hive.hit), sw = new Swarm(S, { n: 1300, size: 0.068 });

  // the swarm: every bee leaves the hole after its own delay, then circles in a cloud whose middle and size are told by the story
  const mid = track([[0, [0.45, 2.45, -0.2]], [c.l2, [0.35, 2.6, -0.2]], [c.baadal, [-0.25, 2.6, 0.25]], [c.jhapat, [0.1, 2.35, 0.2]], [c.l3, [0.3, 2.95, -0.2]], [c.l6, [0.1, 2.75, 0.0]], [c.tum, [0, 2.35, 0.15]], [c.end, [0, 2.3, 0.1]]]), rad = track([[0, 0.75], [c.l2, 0.95], [c.jhapat, 1.0], [c.l3, 1.1], [c.l6, 1.35], [c.end, 1.45]]);
  const place = (i, r, t) => { const out = sm((t + 1.25 - r(1) * 2.6) / 0.75), m = mid(t), R = rad(t) * Math.cbrt(0.08 + 0.92 * r(2)), sp = (1.6 + 2.2 * r(3)) * (i % 2 ? 1 : -1), a = r(4) * 6.283 + t * sp, e = Math.asin(2 * r(5) - 1) + Math.sin(t * (1.1 + r(6)) + i) * 0.5, j = 0.05 * Math.sin(t * 13 + i * 2);
    const cx = m[0] + Math.cos(a) * Math.cos(e) * R + j, cy = m[1] + Math.sin(e) * R * 0.62 + j, cz = m[2] + Math.sin(a) * Math.cos(e) * R, hx = hit.x + (r(7) - 0.5) * 0.24, hy = hit.y + (r(8) - 0.5) * 0.2; return [mix(hx, cx, out), Math.max(0.3, mix(hy, cy, out)), mix(hit.z, cz, out), out]; };
  const fly = (i, r, t) => { const a = place(i, r, t), b = place(i, r, t + 0.03); let s = a[3] < 0.02 ? 0 : 1; const d = [b[0] - a[0], (b[1] - a[1]) * 0.6, b[2] - a[2]]; if (Math.hypot(...d) < 1e-4) d[2] = 1;
    const q = w.cam.position, near = Math.hypot(a[0] - q.x, a[1] - q.y, a[2] - q.z); if (near < 0.75) s *= cl((near - 0.45) / 0.3); // none inside the lens
    for (const [f, rr] of faces) { const v = new THREE.Vector3(...f), u = v.clone().sub(q), L = u.length(), o = new THREE.Vector3(a[0], a[1], a[2]).sub(q), k = o.dot(u) / L; if (k > 0 && k < L + 0.1 && o.addScaledVector(u, -k / L).length() < rr * k / L + 0.01) s = 0; } // the face stays readable
    return { p: a, d, s }; };
  let faces = [];

  // people: Tum at the crease, Dadi by the bench, Bunty by the pool, Neta ji on the path to the guard room
  const TU = [0, 0, 0], DA = [-1.4, 0, -1.55], BU = [-1.75, 0, -0.55], NE = [1.3, 0, -2.75], life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.2, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  let env = null, rate = 60, tl = null; const talk = (n, t) => { const L = tl && env && tl.lines.find((l) => l.speaker === n && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const warm = 0xfff0dc, P = (id, name, at, s, act) => w.person(who(id), ...at, (t) => ({ ...life(t, s), talk: talk(name, t), ...act(t) }), warm);
  P('c_tum', 'TUM', TU, 1, (t) => ({ view: 'three', facing: 1, expr: t < c.l3 || t > c.aur ? 'terror' : 'scared', arm: 'reach', reach: { x: 196, y: -585 }, reachL: { x: -66, y: -930 }, elbowOut: true, held: 'bat', heldText: 'up', lookX: t < c.l2 ? 1.3 : Math.sin(t * 2) * 1.6, lookY: t < c.l3 ? -1.9 : -0.3, blink: t < 0.5 ? 0 : life(t, 1).blink }));
  P('c_dadi', 'DADI', DA, 3, (t) => ({ view: 'three', facing: 1, ...(inn(t, c.l3 - 0.2, c.l4) ? { expr: 'angry', arm: 'reach', reach: { x: 26, y: -757 }, elbowLow: true, handMode: 'point', lean: 0, tilt: 0 } : { expr: 'scared', arm: 'throat', lookY: -1 }) }));
  P('c_bunty', 'BUNTY', BU, 4, (t) => ({ view: 'three', facing: inn(t, c.l4 - 0.2, c.l5) ? -1 : 1, ...(inn(t, c.l4 - 0.2, c.l5) ? { expr: 'smug', arm: 'point' } : { expr: 'shocked', arm: 'head', lookY: -1 }) }));
  P('c_neta', 'NETA', NE, 5, (t) => ({ view: 'three', facing: 1, ...(inn(t, c.l5 - 0.2, c.l6) ? { expr: 'angry', arm: 'reach', elbowLow: true, reach: { x: 58, y: -748 }, reachL: { x: -58, y: -748 }, handMode: 'fist' } : { expr: 'scared', arm: 'throat', lookY: -1 }) }));

  const hT = [0.0, 1.5, 0.1], hD = [DA[0], 1.4, DA[2]], hB = [BU[0], 1.1, BU[2]], hN = [NE[0], 1.53, NE[2]], [px, , pz] = PLACE.pool, [dx, , dz] = PLACE.door;
  const rig = new Rig(w, [
    { t: 0, p: [-0.42, 1.12, 1.62], l: [0.17, 1.86, 0], fov: 70, roll: -0.07, y: 880, focus: 1.75 },                       // frame 0: low in front of Tum, the comb breaks over his head
    { t: c.ball, p: [-0.2, 1.7, 1.25], l: [0.3, 2.3, -0.5], fov: 66, roll: 0.04, y: 900, focus: 2.0 },
    { t: c.chhatte, p: [0.28, 2.35, 0.42], l: [0.5, 2.62, -0.95], fov: 50, roll: 0.03, y: 880 },                              // "chhatte": the broken comb, honey, ball in the hole
    { t: c.l2 + 0.3, p: [0.42, 2.45, 0.12], l: [0.5, 2.62, -0.95], fov: 50, y: 880 },
    { t: c.baadal, p: [1.35, 0.75, 2.7], l: [-0.15, 1.95, 0], fov: 66, roll: -0.07, y: 900, focus: 3.0 },                     // "kaala baadal": thrown back, the whole cloud over the group
    { t: c.jhapat + 0.15, p: [0.3, 2.75, 1.15], l: [0.0, 1.5, 0.05], fov: 66, roll: -0.1, y: 1010, focus: 1.6 },          // "jhapat": falls on Tum with the bees
    { t: c.l3 + 0.15, p: [-0.62, 1.42, -0.42], l: hD, fov: 52, roll: 0.04, y: 760 },                                          // Dadi
    { t: c.l4 - 0.15, p: [-0.75, 1.42, -0.62], l: hD, fov: 50, y: 760 },
    { t: c.l4 + 0.2, p: [-2.0, 1.0, 0.8], l: [BU[0] - 0.12, 1.05, BU[2]], fov: 56, roll: -0.05, y: 780 },                   // Bunty, the pool behind him
    { t: c.kood, p: [px + 0.2, 1.5, pz + 2.2], l: [px, 0.5, pz], fov: 58, roll: 0.06, y: 860 },                              // past him, over the rim, down to the water
    { t: c.l5 - 0.15, p: [px + 0.1, 1.15, pz + 1.8], l: [px, 0.45, pz], fov: 58, y: 860 },
    { t: c.l5 + 0.25, p: [1.02, 1.5, -1.55], l: hN, fov: 52, roll: 0.05, y: 760 },                                            // Neta ji, collar up
    { t: c.seedhi - 0.1, p: [1.04, 1.5, -1.68], l: hN, fov: 50, y: 760 },
    { t: c.kamre, p: [1.72, 1.45, -2.2], l: [dx + 0.3, 1.3, dz], fov: 62, roll: -0.04, y: 860 },                      // along the straight path to the open door
    { t: c.l6 - 0.1, p: [1.9, 1.35, -3.1], l: [dx + 0.2, 1.25, dz], fov: 60, y: 860 },
    { t: c.jhund, p: [0.2, 0.42, 1.85], l: [0.05, 1.95, 0], fov: 78, roll: 0.05, y: 860, focus: 1.9 },                       // from the grass: the cloud fills the top half
    { t: c.tum + 0.2, p: [-0.12, 1.42, 1.65], l: [0.05, 1.62, 0], fov: 60, y: 900, focus: 1.6 },                             // TUM between the pool (left) and the room (right)
    { t: c.n1, p: [0.0, 1.85, 4.1], l: [0.05, 1.45, -0.6], fov: 68, y: 880, focus: 4.2 },                                       // back: pool left, Tum in the middle, room right
    { t: c.l7, p: [0.0, 1.8, 3.8], l: [0.05, 1.45, -0.6], fov: 68, y: 880, focus: 3.9 },
    { t: c.l8, p: [-0.05, 1.45, 1.9], l: hT, fov: 58, y: 980, focus: 1.8 }, { t: c.end, p: [-0.03, 1.45, 1.6], l: hT, fov: 58, y: 1000, focus: 1.6 },
  ], { drift: 0.01, smooth: 2, shake: [{ t: 0.03, amp: 0.02, dur: 0.6 }] });

  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null;
  const stage = (t) => { park.update(t); motes(t); hive.group.rotation.z = Math.exp(-t * 1.4) * Math.sin(t * 14 + 1.2) * 0.07; hive.pose(t, 0.55 + 0.45 * ramp(t, 0, 1)); bits(t + 0.3, hive.hit); ball.position.copy(hit).add(new THREE.Vector3(0, 0.01, 0.015)); ball.rotation.set(0.5, 0.4, 0.5); faces = [...(t < c.l3 || t > c.l6 ? [[hT, 0.17]] : []), ...(t < 1 ? [[hive.hit, 0.15]] : [])]; sw.pose(t, fly); };
  return (ctx, t, opts, timeline) => { env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; rig.expose(t, () => { if (first) { first = false; stage(t); w.draw(t); } else w.shoot(true); }, g2); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); const out = []; for (const q of [hT, hD, hB, hN]) { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); } return out; };
}
