// Gyan #15: cricket ball into a giant honeycomb, one 3D park, one flying camera. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (QA).
// Moments come from project.series.cues. Everything lands on its spoken word.
import { World, THREE } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { atmosphere, dust } from '../../js/world3d/look.js';
import { park3d } from '../../js/world3d/park.js';
import { WaterDropletCluster, WaterSplash } from '../../js/fx/index.js';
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
  const mid = track([[0, [0.45, 2.45, -0.2]], [c.l2, [0.35, 2.6, -0.2]], [c.baadal, [-0.25, 2.6, 0.25]], [c.jhapat, [0.1, 2.3, 0.2]], [c.jhapat + 0.35, [0.05, 1.85, 0.2]], [c.l3 + 0.1, [0.05, 1.8, 0.2]], [c.l3 + 0.6, [0.3, 2.95, -0.2]], [c.l6, [0.1, 2.75, 0.0]], [c.tum, [0, 2.35, 0.15]], [c.end, [0, 2.3, 0.1]]]), rad = track([[0, 0.75], [c.l2, 0.95], [c.jhapat, 1.0], [c.l3, 1.1], [c.l6, 1.35], [c.end, 1.45]]);
  const place = (i, r, t) => { const out = sm((t + 1.25 - r(1) * 2.6) / 0.75), m = mid(t), R = rad(t) * Math.cbrt(0.08 + 0.92 * r(2)), sp = (1.6 + 2.2 * r(3)) * (i % 2 ? 1 : -1), a = r(4) * 6.283 + t * sp, e = Math.asin(2 * r(5) - 1) + Math.sin(t * (1.1 + r(6)) + i) * 0.5, j = 0.05 * Math.sin(t * 13 + i * 2);
    const cx = m[0] + Math.cos(a) * Math.cos(e) * R + j, cy = m[1] + Math.sin(e) * R * 0.62 + j, cz = m[2] + Math.sin(a) * Math.cos(e) * R, hx = hit.x + (r(7) - 0.5) * 0.24, hy = hit.y + (r(8) - 0.5) * 0.2; return [mix(hx, cx, out), Math.max(0.3, mix(hy, cy, out)), mix(hit.z, cz, out), out]; };
  const fly = (i, r, t) => { const a = place(i, r, t), b = place(i, r, t + 0.03); let s = a[3] < 0.02 ? 0 : 1; const d = [b[0] - a[0], (b[1] - a[1]) * 0.6, b[2] - a[2]]; if (Math.hypot(...d) < 1e-4) d[2] = 1;
    const q = w.cam.position, near = Math.hypot(a[0] - q.x, a[1] - q.y, a[2] - q.z); if (near < 0.75) s *= cl((near - 0.45) / 0.3); // none inside the lens
    for (const [f, rr] of faces) { const v = new THREE.Vector3(...f), u = v.clone().sub(q), L = u.length(), o = new THREE.Vector3(a[0], a[1], a[2]).sub(q), k = o.dot(u) / L; if (k > 0 && k < L + 0.1 && o.addScaledVector(u, -k / L).length() < rr * k / L + 0.01) s = 0; } // the face stays readable
    return { p: a, d, s }; };
  let faces = [];
  // the freeze: from TUM to the end of "1, 2 ya 3" the cloud nearly stops in the air
  const area = (t, a, d) => { const u = cl((t - a) / d); return d * (u ** 3 - u ** 4 / 2) + Math.max(0, t - a - d); }, slow = (t) => t - 0.9 * (area(t, c.tum + 0.1, 0.35) - area(t, c.l7 - 0.1, 0.5));

  // people: Tum at the crease, Dadi by the pool, Bunty beside her, Neta ji near the path. Each adviser DOES the advice (Dadi turns to stone, Bunty jumps in, Neta ji runs to the room); no result is shown, the bees stay over Tum.
  const TU = [0, 0, 0], DA = [-1.15, 0, -1.55], BU = [-1.75, 0, -0.9], NE = [1.3, 0, -2.75], IN = [-2.4, 0, -3.05], DO = [2.2, 0, -5.55], life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.2, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  let env = null, rate = 60, tl = null; const talk = (n, t) => { const L = tl && env && tl.lines.find((l) => l.speaker === n && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const warm = 0xfff0dc, P = (id, name, at, s, act) => w.person(who(id), ...at, (t) => ({ ...life(t, s), talk: talk(name, t), ...act(t) }), warm);

  // Tum: scream -> ducks under the dive with the bat as a shield -> peeps out -> frozen, only the eyes go pool / room -> ball on the head -> pleads
  const bonk = c.jagah, R1 = track([[0, [196, -585]], [c.baadal - 0.3, [196, -600]], [c.baadal + 0.2, [176, -720]], [c.jhapat - 0.1, [170, -740]], [c.jhapat + 0.25, [150, -880]], [c.l6 - 0.2, [160, -840]], [c.tum - 0.1, [185, -660]], [c.l7, [188, -640]], [c.batting, [196, -700]], [c.l8, [196, -585]], [c.end, [200, -600]]]);
  const L1 = track([[0, [-66, -930]], [c.baadal, [-70, -930]], [c.jhapat + 0.25, [-60, -985]], [c.l6, [-70, -950]], [c.tum - 0.1, [-26, -752]], [bonk + 0.05, [-26, -752]], [bonk + 0.3, [-30, -1000]], [c.l8 - 0.1, [-34, -990]], [c.l8 + 0.25, [-40, -700]], [c.aur - 0.1, [-40, -700]], [c.aur + 0.2, [-104, -800]], [c.end, [-108, -806]]]);
  const duck = track([[0, 0], [c.l2, 0], [c.baadal, 0.08], [c.jhapat - 0.1, 0.1], [c.jhapat + 0.3, 0.42], [c.l6 - 0.3, 0.4], [c.jhund + 0.5, 0.2], [c.tum, 0.06], [c.l7, 0.05], [c.batting, 0], [c.end, 0]]), eyeX = track([[0, 1.3], [c.l2, 1.3], [c.baadal, -0.6], [c.jhapat, 0], [c.tum + 0.2, 0], [c.n1 - 0.05, 0], [c.n1 + 0.12, -2.6], [c.n3 - 0.1, -2.6], [c.n3 + 0.1, 2.6], [c.l7, 2.4], [c.l7 + 0.3, 0], [c.batting - 0.1, 0], [c.batting + 0.2, 2.2], [bonk - 0.3, 2.0], [bonk, 0.4], [c.l8, 0], [c.end, 0]]), eyeY = track([[0, -1.9], [c.jhapat + 0.3, -1.8], [c.jhund + 0.6, -1.8], [c.tum, 0], [c.n1, 0.2], [c.batting, 0], [bonk - 0.3, -0.2], [bonk + 0.1, -1.8], [c.l8, 0], [c.end, 0]]);
  P('c_tum', 'TUM', TU, 1, (t) => { const h = cl(1 - Math.abs(t - bonk - 0.06) / 0.12), still = inn(t, c.tum + 0.35, c.l7), shiver = t < c.tum ? Math.sin(t * 31) * 2.5 : still ? Math.sin(t * 24) * 1.5 : 0, a = R1(t), b = L1(t);
    return { view: 'three', facing: 1, expr: t < c.l3 ? 'terror' : t < c.batting ? 'scared' : t < bonk ? 'sad' : t < bonk + 0.45 ? 'shocked' : t < c.l8 ? 'sad' : t < c.aur ? 'scared' : 'scream', arm: 'reach', reach: { x: a[0] + shiver, y: a[1] }, reachL: { x: b[0], y: b[1] + shiver }, elbowOut: true, elbowLow: inn(t, c.tum - 0.1, bonk + 0.05), held: 'bat', heldText: 'up', crouch: duck(t), squash: h * 0.07, lookX: eyeX(t), lookY: eyeY(t), ...(still ? { lean: 0, tilt: eyeX(t) * 0.12 } : {}), ...(t > bonk && t < c.l8 ? { tilt: 0.7 * Math.exp(-(t - bonk) * 2) * Math.cos((t - bonk) * 14) } : {}), blink: t < 0.5 ? 0 : inn(t, bonk - 0.02, bonk + 0.22) ? 1 : still ? 0 : life(t, 1).blink }; });
  P('c_dadi', 'DADI', DA, 3, (t) => ({ view: 'three', facing: 1, ...(t > c.l3 - 0.2 ? { expr: 'angry', arm: 'reach', reach: { x: 26, y: -757 }, elbowLow: true, handMode: 'point', lean: 0, tilt: 0, blink: 0, lookX: mix(0, 0.7, ramp(t, c.patthar, 0.3) - ramp(t, c.chali, 0.3)), lookY: mix(0, 1.0, ramp(t, c.patthar, 0.3) - ramp(t, c.chali, 0.3)) } : { expr: 'scared', arm: 'throat', lookY: -1 }) }));
  // Bunty: points, runs, jumps over the rim, goes under, comes up smug and wet
  const jump = c.kood, land = jump + 0.42, up = c.dangk - 0.1, bun = (t) => { const r = cl((t - c.pool - 0.1) / (jump - c.pool - 0.1)), rim = [-2.05, 0, -1.95]; if (t < jump) return [mix(BU[0], rim[0], r), 0, mix(BU[2], rim[2], r)]; const q = cl((t - jump) / (land - jump)); return [mix(rim[0], IN[0], q), t < land ? 1.5 * q * (1 - q) * 1.6 + mix(0, -0.35, q) : mix(-0.35, -1.0, cl((t - land) / 0.12)) + 0.5 * sm((t - up) / 0.3) + (t > up + 0.3 ? Math.sin(t * 2.6) * 0.025 : 0), mix(rim[2], IN[2], q)]; };
  P('c_bunty', 'BUNTY', BU, 4, (t) => { const q = bun(t), d = { dx: q[0] - BU[0], dy: q[1], dz: q[2] - BU[2] }; if (t < c.l4 - 0.2) return { view: 'three', facing: 1, expr: 'shocked', arm: 'head', lookY: -1 }; if (t < c.pool + 0.1) return { view: 'three', facing: -1, expr: 'smug', arm: 'point', ...d }; if (t < land + 0.12) return { view: 'back', nape: 'short', expr: 'happy', arm: 'head', walk: t < jump ? 1 : 0.6, walkPhase: t * 17, lean: t < jump ? 0.3 : 0, ...d, dy: d.dy + (t < jump ? Math.abs(Math.sin(t * 17)) * 0.03 : 0) }; return { hide: t < up - 0.05, view: 'three', facing: 1, expr: 'smug', arm: 'down', lookX: t < c.l6 ? 0 : 1, ...d }; });
  // Neta ji: pulls the collar up, turns, runs along the path, stands in the lit doorway and waves
  const run0 = c.seedhi + 0.05, run1 = c.bhaago + 0.2, net = (t) => { const r = cl((t - run0) / (run1 - run0)), k = r * r * (1.6 - 0.6 * r); return [mix(NE[0], DO[0], k), mix(NE[2], DO[2], k)]; }, pull = (t) => ramp(t, c.l5 + 0.12, 0.42);
  P('c_neta', 'NETA', NE, 5, (t) => { const q = net(t), d = { dx: q[0] - NE[0], dz: q[1] - NE[2] }, k = pull(t), hands = { arm: 'reach', elbowLow: true, reach: { x: mix(58, 96, k), y: mix(-745, -842, k) }, reachL: { x: mix(-58, -82, k), y: mix(-745, -842, k) }, handMode: 'fist', collarUp: k }; if (t < c.l5 - 0.2) return { view: 'three', facing: 1, expr: 'scared', arm: 'throat', lookY: -1 }; if (t < run0) return { view: 'three', facing: 1, expr: 'angry', ...hands, ...d };
    if (t < run1 + 0.22) return { view: 'back', nape: 'short', arm: 'head', walk: t < run1 ? 1 : 0, walkPhase: t * 14, lean: t < run1 ? 0.25 : 0, ...d, dy: t < run1 ? Math.abs(Math.sin(t * 14)) * 0.035 : 0 }; return { view: 'three', facing: -1, expr: 'angry', arm: 'wave', collarUp: 1, ...d }; });

  // the pool answers the jump: rings on the water, a tall splash, a small one when he comes up, drops on his face
  park.rings.push({ t: land, x: IN[0], z: IN[2], r: 330 }, { t: up, x: IN[0], z: IN[2], r: 200 });
  const sc = document.createElement('canvas'); sc.width = 720; sc.height = 900; const sg = sc.getContext('2d'), sx = new THREE.CanvasTexture(sc); sx.colorSpace = THREE.SRGBColorSpace; const wet = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.25), w.flat({ map: sx, transparent: true, depthWrite: false })); wet.userData.face = true; wet.visible = false; wet.renderOrder = 4; S.add(wet); (w.cards ||= []).push(wet);
  const splash = (t) => { wet.visible = inn(t, land, c.l5 + 0.2); if (!wet.visible) return; const q = w.cam.position, f = new THREE.Vector3(q.x - IN[0], 0, q.z - IN[2]).normalize(); wet.position.set(IN[0] + f.x * 0.14, 0.37 + 1.0, IN[2] + f.z * 0.14); sg.clearRect(0, 0, 720, 900); const u = t - land, y = 850;
    if (u < 1.1) { WaterSplash(sg, { x: 360, y, t: u, count: 46, power: 1250, size: 20, dur: 1.0, gravity: 2100, arc: 1.7, spread: 190, seed: 3, crown: { rx: 150, ry: 34, h: 250, k: Math.sin(Math.min(1, u / 0.55) * Math.PI) } }); WaterSplash(sg, { x: 360, y, t: Math.max(0, u - 0.08), count: 26, power: 760, size: 13, dur: 0.8, gravity: 1900, arc: 2.6, spread: 230, seed: 9 }); }
    const z = t - up; if (z > 0) { if (z < 0.8) WaterSplash(sg, { x: 360, y, t: z, count: 20, power: 560, size: 12, dur: 0.7, gravity: 1800, arc: 2.6, spread: 160, seed: 5 }); if (z > 0.2) WaterDropletCluster(sg, { x: 360, y: 775, w: 120, h: 110, shape: 'ellipse', size: 6, density: 0.8, slideSpeed: 26, seed: 6, t }); } sx.needsUpdate = true; };
  // one bee tests Dadi: sits on her nose, she does not move, it flies off
  const one = new Swarm(S, { n: 1, size: 0.075 }), guest = (t) => { const q = w.cam.position, f = new THREE.Vector3(q.x - DA[0], 0, q.z - DA[2]).normalize(), nose = [DA[0] + f.x * 0.05 + 0.02, 1.405, DA[2] + f.z * 0.05 - 0.01], a = sm((t - c.patthar + 0.75) / 0.75), b = sm((t - c.chali) / 0.6), far = [nose[0] + 0.42, 1.95, nose[2] + 0.25], w1 = Math.sin(a * Math.PI) * 0.12, out = [nose[0] - 0.5, 2.0, nose[2] + 0.3]; one.pose(t, () => ({ p: [0, 1, 2].map((i) => mix(mix(far[i], nose[i], a), out[i], b) + (a < 1 || b > 0 ? Math.sin(t * (17 + i * 3)) * 0.012 : 0) + (i === 0 ? w1 * Math.sin(t * 9) : 0)), d: a < 1 ? [-0.6, -0.3, 0.2] : b > 0 ? [-0.8, 0.5, 0.2] : [0.15, 1, 0.1], s: inn(t, c.l3 - 0.2, c.l4) ? 1 : 0 })); };
  // the ball: stuck in the comb, falls out on "galat", hits his head on "jagah", hops away over the grass
  const fall0 = bonk - 0.5, top = [0.03, 1.75, 0.07], g = 9.8, ballAt = (t) => { if (t < fall0) return [hit.x, hit.y + 0.01, hit.z + 0.015]; if (t < bonk) { const u = t - fall0, k = u / 0.5; return [mix(hit.x, top[0], k), hit.y + ((top[1] - hit.y + g / 2 * 0.25) / 0.5) * u - g / 2 * u * u, mix(hit.z, top[2], k)]; } const u = t - bonk, T = 0.86; if (u < T) return [top[0] + 0.85 * u, top[1] + 2.25 * u - g / 2 * u * u, top[2] + 0.75 * u]; const v2 = u - T, T2 = 0.4, h = v2 < T2 ? 1.96 * v2 - g / 2 * v2 * v2 : 0; return [0.761 + 0.5 * (1 - Math.exp(-v2 * 1.6)), 0.075 + Math.max(0, h), 0.715 + 0.4 * (1 - Math.exp(-v2 * 1.6))]; };

  const hT = [0.0, 1.5, 0.1], hD = [DA[0], 1.4, DA[2]], hB = [BU[0], 1.1, BU[2]], hN = [NE[0], 1.53, NE[2]], face = (t) => [0, 1.5 - duck(t) * 0.43, 0.1];
  const rig = new Rig(w, [
    { t: 0, p: [-0.42, 1.12, 1.62], l: [0.17, 1.86, 0], fov: 70, roll: -0.07, y: 880, focus: 1.75 },                       // frame 0: low in front of Tum, the comb breaks over his head
    { t: c.ball, p: [-0.38, 1.16, 1.52], l: [0.17, 1.82, 0], fov: 69, roll: -0.05, y: 860, focus: 1.7 }, { t: c.chhatte - 0.62, p: [-0.3, 1.24, 1.44], l: [0.18, 1.86, 0], fov: 68, roll: -0.03, y: 850, focus: 1.65 },
    { t: c.chhatte, p: [0.28, 2.35, 0.42], l: [0.5, 2.62, -0.95], fov: 50, roll: 0.03, y: 880 },                              // "chhatte": the broken comb, honey, ball in the hole
    { t: c.l2 + 0.5, p: [0.42, 2.47, 0.06], l: [0.5, 2.62, -0.95], fov: 50, y: 880 },
    { t: c.gussail + 0.45, p: [0.95, 0.85, 2.6], l: [-0.1, 1.9, 0], fov: 66, roll: -0.05, y: 900, focus: 2.9 },              // thrown back: the cloud grows over the group
    { t: c.jhapat - 0.25, p: [0.75, 0.85, 2.35], l: [-0.1, 1.85, 0], fov: 66, roll: -0.07, y: 900, focus: 2.6 },
    { t: c.jhapat + 0.2, p: [0.3, 2.6, 1.2], l: [0.0, 1.35, 0.05], fov: 66, roll: -0.1, y: 960, focus: 1.6 },              // "jhapat": falls on Tum with the bees
    { t: c.l3 - 0.12, p: [0.26, 2.35, 1.1], l: [0.0, 1.32, 0.05], fov: 64, roll: -0.08, y: 960, focus: 1.5 },
    { t: c.l3 + 0.28, p: [-0.4, 1.42, -0.42], l: hD, fov: 52, roll: 0.04, y: 760 },                                           // Dadi turns to stone
    { t: c.l4 - 0.12, p: [-0.62, 1.42, -0.78], l: hD, fov: 47, y: 760 },
    { t: c.l4 + 0.25, p: [-1.95, 1.05, 0.55], l: [BU[0] - 0.12, 1.02, BU[2]], fov: 56, roll: -0.05, y: 780 },               // Bunty points at the pool
    { t: c.pool + 0.15, p: [-1.9, 1.15, 0.4], l: [BU[0] - 0.1, 0.98, BU[2] - 0.2], fov: 56, y: 790 },
    { t: land, p: [-1.8, 1.55, -0.55], l: [IN[0], 0.75, IN[2]], fov: 60, roll: 0.05, y: 850 },                                 // over the rim behind him: splash
    { t: c.l5 - 0.2, p: [-2.12, 1.02, -1.55], l: [IN[0], 0.62, IN[2]], fov: 54, y: 800 },
    { t: c.l5 + 0.02, p: [-0.7, 1.9, -0.9], l: [0.6, 1.5, -2.6], fov: 56, roll: 0.06, y: 780, ease: 'in' },
    { t: c.l5 + 0.26, p: [1.0, 1.5, -1.42], l: hN, fov: 52, roll: 0.03, y: 760, ease: 'out' },                                 // Neta ji pulls the collar up
    { t: c.seedhi, p: [1.02, 1.5, -1.52], l: hN, fov: 52, y: 760 },
    { t: c.kamre + 0.1, p: [1.42, 1.62, -2.35], l: [2.1, 1.2, -5.0], fov: 60, roll: -0.03, y: 850 },                         // behind him along the straight path
    { t: c.l6 - 0.15, p: [1.72, 1.45, -3.15], l: [2.16, 1.2, -5.6], fov: 58, y: 860 },
    { t: c.jhund + 0.1, p: [0.2, 0.42, 1.85], l: [0.05, 1.95, 0], fov: 78, roll: 0.05, y: 860, focus: 1.9 },                  // from the grass: the cloud fills the top half
    { t: c.tum - 0.15, p: [0.16, 0.5, 1.8], l: [0.05, 1.93, 0], fov: 77, roll: 0.03, y: 860, focus: 1.8 },
    { t: c.tum + 0.25, p: [-0.12, 1.42, 1.65], l: [0.05, 1.55, 0], fov: 60, y: 850, focus: 1.6 },                             // TUM
    { t: c.n1 - 0.25, p: [-0.1, 1.44, 1.55], l: [0.05, 1.55, 0], fov: 60, y: 850, focus: 1.5 },
    { t: c.n1 + 0.15, p: [0.0, 1.85, 3.95], l: [0.05, 1.45, -0.6], fov: 68, y: 880, focus: 4.0 },                             // back: pool left, Tum in the middle, room right
    { t: c.l7, p: [0.0, 1.8, 3.55], l: [0.05, 1.45, -0.6], fov: 67, y: 880, focus: 3.6 },
    { t: c.l8, p: [-0.03, 1.55, 2.1], l: hT, fov: 60, y: 980, focus: 2.0 }, { t: c.aur, p: [-0.05, 1.47, 1.8], l: hT, fov: 59, y: 990, focus: 1.7 }, { t: c.end, p: [-0.03, 1.45, 1.52], l: hT, fov: 58, y: 1000, focus: 1.45 },
  ], { drift: 0.01, smooth: 2, shake: [{ t: 0.03, amp: 0.02, dur: 0.6 }, { t: c.jhapat + 0.2, amp: 0.018, dur: 0.4 }, { t: land, amp: 0.012, dur: 0.35 }] });

  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null;
  const stage = (t) => { park.update(t); motes(t); hive.group.rotation.z = Math.exp(-t * 1.4) * Math.sin(t * 14 + 1.2) * 0.07; hive.pose(t, 0.55 + 0.45 * ramp(t, 0, 1)); bits(t + 0.3, hive.hit); const sp = Math.max(0, Math.min(t, bonk + 2.4) - fall0); ball.position.set(...ballAt(t)); ball.rotation.set(0.5 + sp * 6, 0.4, 0.5 - sp * 3); splash(t); guest(t); const H = face(t); faces = [...(t < c.l3 || t > c.l6 ? [[H, t > c.l7 ? 0.25 : 0.21]] : []), ...(inn(t, c.l3, c.l4) ? [[hD, 0.2]] : []), ...(inn(t, c.l5, c.seedhi) ? [[hN, 0.2]] : []), ...(inn(t, c.n1 - 0.2, c.l8) ? [[[DO[0], 1.5, DO[2]], 0.2], [[IN[0], 0.6, IN[2]], 0.2], [hD, 0.18], [[2.7, 2.24, -5.7], 0.75]] : []), ...(t < 1 ? [[hive.hit, 0.15]] : [])]; sw.pose(slow(t), fly); };
  return (ctx, t, opts, timeline) => { env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; rig.expose(t, () => { if (first) { first = false; stage(t); w.draw(t); } else w.shoot(true); }, g2); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); const out = []; for (const q of [face(t), hD, t < c.kood ? hB : [IN[0], 0.62, IN[2]], t < c.seedhi ? hN : [net(t)[0], 1.53, net(t)[1]]]) { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); } return out; };
}
