// Gyan #14 Part 2: the 3D kitchen of Part 1, one flight. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (QA).
// scream -> all four -> 1: whistle up, steam and daal out -> 3: Bunty hugs the cooker -> 2: Dadi, knob OFF, hands off, out of the door -> the pressure falls by itself
// -> wall clock -> nobody opens the lid -> the door: daal joke, follow -> the friend -> the nali -> "warna..." steam -> frame 0 again. Cues: project.series.cues.
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { kitchen3d, cooker3d, outline } from '../../js/world3d/kitchen.js';
import { flat } from '../../js/world3d/toon.js';
import { limb, hand, across } from '../../js/draw/real.js';
import { Steam, bevelBox, cylinder, material, turned } from '../../js/fx/three/index.js';
import { WaterStream, WaterSplash, Steam as Steam2D } from '../../js/fx/index.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d), inn = (t, a, b) => t >= a && t < b;
const blink = (t, s) => ((t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0), K1 = 1.72 / 1000, WARM = 0xfff2e2;

export async function build(p) {
  const c = p.series.cues, END = c.end, LOOP = END - 0.3, Q = p.series.previewScale || 1, SX = 1.15, DZ = -0.75;
  const w = new World(W * Q, H * Q, { mood: 'indoorWarm', env: 'indoorWarm', exposure: 0.95, dof: { aperture: 0.62, max: 24 * Q }, ...(p.series.cinema || {}) }), k = kitchen3d(w, { sink: SX, door: DZ }), S = w.scene, tv = new THREE.Vector3();
  let env = null, rate = 60, tl = null, vt = 0; const talk = (name) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && vt >= l.start - 0.05 && vt < l.end + 0.1); return L ? cl((env[Math.round(vt * rate)] || 0) * 1.7) : 0; };
  const loopT = (t) => (t >= LOOP ? t - END : t), who = (id) => p.characters.find((x) => x.id === id), tum = who('c_tum'), NE = who('c_neta'), DA = who('c_dadi'), BU = who('c_bunty'), RO = who('c_rohan');
  const onCard = (x, y0, z, sc, f, ux, uy) => { const a = Math.atan2(w.cam.position.x - x, w.cam.position.z - z), q = ux * f * sc * K1; return [x + Math.cos(a) * q, y0 - uy * sc * K1, z - Math.sin(a) * q]; };

  // body units of the spot on a person's card that covers world point q on screen (so a drawn hand sits on a 3D thing)
  const reachTo = (x, y0, z, sc, f, q) => { const C = w.cam.position, nx = C.x - x, nz = C.z - z, n = Math.hypot(nx, nz), d = [q[0] - C.x, q[1] - C.y, q[2] - C.z], k1 = -(nx * nx + nz * nz) / (d[0] * nx + d[2] * nz), P = [C.x + d[0] * k1, C.y + d[1] * k1, C.z + d[2] * k1]; return { x: ((P[0] - x) * nz - (P[2] - z) * nx) / n / (f * sc * K1), y: -(P[1] - y0) / (sc * K1) }; };

  // ---------- when is who where ----------
  const GROUP = (t) => inn(t, c.dekho - 0.25, c.l2 + 0.1), ONE = (t) => inn(t, c.l2 - 0.05, c.l3 - 0.02), THREE3 = (t) => inn(t, c.l3 - 0.02, c.l4 - 0.02), TWO = (t) => inn(t, c.l4 - 0.02, c.seedha4 + 0.25), RUN = (t) => inn(t, c.seedha4 - 0.1, c.l5 + 0.02);
  const LID = (t) => inn(t, c.tak - 0.15, c.l7 - 0.22), DOOR = (t) => inn(t, c.l7 - 0.22, c.video - 0.02), COOK = (t) => inn(t, c.video - 0.02, LOOP + 9), HOOK = (t) => t < c.dekho - 0.25;
  const press = (t) => 1 - ramp(t, c.band5, c.girega + 0.35 - c.band5), TX = -0.2, TZ = -0.52;

  // the lid stays shut: Tum's hand comes down to it, Dadi's hand stops it on "mat"
  const go = (t) => ramp(t, c.tak, c.dhakkan + 0.2 - c.tak), stop = (t) => ramp(t, c.mat6 - 0.16, 0.16), away = (t) => ramp(t, c.mat6 + 0.06, 0.25), handT = (t) => [mix(-0.16, -0.02, go(t)) - 0.20 * away(t), mix(1.54, 1.38, go(t)) + 0.004 * Math.sin(t * 20), 0];

  // ---------- Tum ----------
  const tumX = (t) => (LID(t) ? -0.42 : ONE(t) ? 0.42 : TWO(t) ? -0.3 : TX);
  w.person(tum, 0, 0, TZ, (t) => { const no = ramp(t, c.mat - 0.05, 0.18), L = { facing: 1, dx: tumX(t) + Math.sin(t * 19) * 0.003 * press(t), lean: Math.sin(t * 1.7) * 0.25, tilt: Math.sin(t * 2.3) * 0.5, blink: blink(t, 1) };
    if (HOOK(t)) return { ...L, expr: 'scream', arm: 'head', tilt: Math.sin(t * 17) * 0.35, lookX: 0.5, lookY: 0.7, blink: 0 };
    if (GROUP(t)) return { ...L, expr: 'scared', arm: 'throat', lookX: Math.sin((t - c.dekho) * 5) * 1.4 };
    if (ONE(t)) return { ...L, facing: -1, expr: t > c.galat2 ? 'terror' : 'scared', arm: t > c.galat2 ? 'head' : 'throat', lookX: 1 };
    if (TWO(t)) return { ...L, expr: t > c.mat ? 'scared' : 'shocked', arm: 'reach', reach: { x: mix(205, 120, no) + (t > c.mat ? Math.sin(t * 30) * 3 : 0), y: mix(-690, -800, no) }, lookX: 0.8, lookY: 0.4 };
    if (LID(t)) return { ...L, expr: t > c.mat6 ? 'scared' : 'happy', arm: 'reach', reach: reachTo(tumX(t), 0, TZ, 1, 1, handT(t)), lookX: 0.9, lookY: t > c.mat6 ? 0 : 0.8 };
    return { hide: true }; }, WARM);
  // running out of the door, then peeping round its frame
  const runX = (t) => 2.1 + 1.9 * Math.max(0, t - c.seedha4 + 0.1);
  w.person(tum, 0, 0, DZ, (t) => { const f = (t - c.seedha4) * 14; return { hide: !RUN(t) || runX(t) > 7, view: 'back', arm: 'down', walk: 1, walkPhase: f, dx: runX(t), dz: 0.05 * Math.sin(t * 3), roll: Math.sin(f) * 0.03, lean: 1 }; }, 0xffffff); const runner = w.people[w.people.length - 1];
  const PX = 3.06, PZ = -0.43, peek = (t) => 0.16 * (1 - ramp(t, c.l8 - 0.1, 0.35)) + 0.16 * (1 - ramp(t, c.l7 - 0.1, 0.4)), calm = (t) => ramp(t, c.l9 - 0.15, 0.4), tug = (t) => ramp(t, c.chhodo - 0.1, 0.16) * (1 - ramp(t, c.gaya + 0.05, 0.3));
  w.person(tum, PX, 0, PZ, (t) => { const q = tug(t), j = q * Math.sin(t * 26); return { hide: !DOOR(t), facing: -1, dz: peek(t) - 0.20 * calm(t) - 0.02 * j, expr: t < c.chhodo - 0.05 ? 'scared' : q > 0.3 ? 'shocked' : t < c.gaya + 0.35 ? 'neutral' : 'happy', arm: 'down', talk: talk('TUM'), blink: blink(t, 1) || (inn(t, c.gaya + 0.28, c.gaya + 0.38) ? 1 : 0),
    lookX: t < c.l8 ? 0.4 : t < c.gaya + 0.2 ? 1.2 : 0, lookY: 0, tilt: 2.4 * q + 0.9 * j + Math.sin(t * 2.2) * 0.8 + 3 * (1 - calm(t)), lean: Math.sin(t * 1.8) * 0.4 }; }, 0xffffff);

  // ---------- 1: Neta ji and the tongs ----------
  const NX = -0.74, NZ = -0.42, GE = c.galat2 - 0.04, seenN = (t) => GROUP(t) || ONE(t), down1 = (t) => ramp(t, c.chimte + 0.05, c.seeti2 + 0.1 - c.chimte) * (1 - ramp(t, GE + 0.1, 0.2)), shockN = (t) => ramp(t, GE + 0.02, 0.18), hold1 = (t) => ({ x: mix(GROUP(t) ? 175 : 205, 245, down1(t)) - 40 * shockN(t), y: mix(-745, -840, down1(t)) - 6 * Math.sin(t * 3) });
  const nX = (t) => NX - 0.06 * shockN(t) * (ONE(t) ? 1 : 0);
  w.person(NE, 0, 0, NZ, (t) => { const q = ONE(t) ? shockN(t) : 0; return { hide: !seenN(t), dx: nX(t), expr: q > 0.3 ? (t > c.chehre ? 'terror' : 'shocked') : 'smug', droop: ONE(t) ? ramp(t, c.daal2, 0.5) : 0, arm: 'reach', reach: hold1(t), handMode: 'fist', facing: 1, blink: q ? 0 : blink(t, 3), lookX: down1(t) > 0.5 || q ? 1 : 0, lookY: down1(t) > 0.5 ? 0.6 : q ? -0.4 : 0, lean: (0.4 + Math.sin(t * 1.5) * 0.3) * (1 - q), tilt: Math.sin(t * 2.1) * 1.2 - 2.5 * q + Math.sin(t * 21) * 0.5 * q }; }, WARM);
  const tongs = new THREE.Group(), blades = []; S.add(tongs); const steelT = material('brushedMetal', { metalness: 0.4, roughness: 0.28, bump: 0.05, color: '#c4cad6' });
  for (const s1 of [-1, 1]) { const g = new THREE.Group(), m = new THREE.Mesh(bevelBox(0.007, 0.026, 0.52, 0.003), steelT), e = new THREE.Mesh(bevelBox(0.01, 0.034, 0.05, 0.004), steelT); m.position.z = 0.20; e.position.z = 0.445; for (const x of [m, e]) { x.castShadow = true; outline(x, 0.0025); g.add(x); } tongs.add(g); blades.push([s1, g]); }
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 10, 24), steelT); r.position.z = -0.065; outline(r, 0.002); tongs.add(r); }
  const tipUp = [-0.26, 1.80, -0.12], tipOn = [0, 1.392, 0], lifted = (t) => ramp(t, c.uthao, 0.25);
  const geyser = [[0, 0.26, 1.35, 31], [0.03, 0.36, 1.1, 33]].map(([x, ww, h, seed]) => Steam(w, { at: [x, 1.26, -0.02], w: ww, h, layers: 6, density: 0, color: '#ffffff', rim: '#fff1d8', brightness: 0.95, speed: 3.6, seed })), toFace = Steam(w, { at: [-0.04, 1.42, -0.04], w: 0.26, h: 0.8, layers: 5, density: 0, color: '#ffffff', rim: '#fff1d8', brightness: 0.95, speed: 3.4, seed: 35 });
  const dalM = material('ceramic', { color: '#e3a52e', roughness: 0.25 }), blobs = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.011 + (i % 5) * 0.0035, 14, 10), dalM); outline(m, 0.002); m.visible = false; S.add(m); return m; });
  const spray = (t) => blobs.forEach((m, i) => { const t0 = c.daal2 - 0.35 + i * 0.045, u = t - t0, a = i * 2.4, r = 0.18 + 0.5 * ((i * 0.618) % 1), vy = 2.3 + 1.2 * ((i * 0.37) % 1); m.visible = ONE(t) && u > 0 && u < 1.1; if (!m.visible) return; const y = 1.42 + vy * u - 4.9 * u * u; m.position.set(Math.cos(a) * r * u - 0.25 * u, y, 0.02 + Math.abs(Math.sin(a)) * r * u * 0.6); if (y < 0.95) m.visible = false; const v = vy - 9.8 * u; m.scale.set(1, 1 + Math.min(0.9, Math.abs(v) * 0.2), 1); });


  // ---------- 2: Dadi ----------
  const DZ2 = -0.50, dX = (t) => (LID(t) ? 0.48 : 0.5), wag = (t) => Math.sin(t * 13) * 26 * (inn(t, c.chhoona - 0.1, c.seedha4) ? 1 : 0);
  w.person(DA, 0, 0, DZ2, (t) => ({ hide: !(GROUP(t) || TWO(t) || LID(t)), dx: dX(t) + Math.sin(t * 7) * 0.003, expr: GROUP(t) ? 'angry' : LID(t) ? 'angry' : t < c.gas ? 'smug' : 'neutral', arm: LID(t) ? 'reach' : GROUP(t) ? 'point' : 'reach', reach: LID(t) ? reachTo(dX(t), 0, DZ2, 1, -1, [0.24, 1.58, 0].map((v, i) => mix(v, [0.085, 1.475, 0][i], stop(t)))) : { x: 176 + wag(t) + 5 * Math.sin(t * 6), y: -850 }, handMode: LID(t) ? 'open' : 'point', facing: LID(t) ? -1 : 1, talk: talk('DADI'), blink: blink(t, 5), lookX: GROUP(t) || t < c.gas ? 0 : LID(t) ? 1 : -1, tilt: Math.sin(t * 5.1) * 1.2, lean: Math.sin(t * 2.2) * 0.4 }), WARM);
  const ear = (t) => [2.97, 1.50, PZ + peek(t) - 0.20 * calm(t) - 0.27];
  w.person(DA, 2.95, 0, -0.98, (t) => { const q = ramp(t, c.l8 - 0.12, 0.25) * (1 - ramp(t, c.gaya + 0.1, 0.3)); return { hide: !DOOR(t) || t < c.l7 - 0.2, dz: -0.30 * (1 - ramp(t, c.bach7, 0.45)) - 0.16 * calm(t), facing: 1, expr: t < c.tu ? 'angry' : 'happy', arm: 'reach', handMode: q > 0.6 ? 'fist' : 'open', reach: (() => { const a = reachTo(2.95, 0, -0.98 - 0.30 * (1 - ramp(t, c.bach7, 0.45)) - 0.16 * calm(t), 1, 1, ear(t)); return { x: mix(110, a.x, q) + 3 * Math.sin(t * 26) * tug(t), y: mix(-560, a.y, q) }; })(), talk: talk('DADI'), blink: blink(t, 5), lookX: t < c.l9 ? 1.2 : 0, lookY: -0.3, tilt: Math.sin(t * 4.4) * 1.3, lean: 0.6 }; }, 0xffffff);

  // ---------- 3: Bunty hugs the cooker ----------
  const STOVE = [0, 1.047, 0], BZ = -0.36, bx = (t) => (GROUP(t) ? 0.98 : mix(0.38, 0.72, ramp(t, c.sink - 0.1, 0.75))), hug = (t) => ramp(t, c.seene - 0.12, 0.3), by = (t) => (GROUP(t) ? 0.16 : 0.42);
  const ckAt = (t) => { if (THREE3(t)) return [bx(t) + 0.02, 0.97 + 0.007 * Math.sin(t * 9) + 0.03 * hug(t), mix(-0.03, -0.12, hug(t))]; const up = 0.03 * (HOOK(t) ? 1 : 0); return [STOVE[0], STOVE[1] + up * Math.abs(Math.sin(t * 8)), STOVE[2]]; };
  const grab = (t, s1) => { const a = ckAt(t); return reachTo(bx(t), by(t), BZ, 0.74, 1, [a[0] + s1 * 0.222, a[1] + 0.145, a[2] - 0.02]); };
  w.person(BU, 0, 0, BZ, (t) => { const wk = inn(t, c.sink - 0.1, c.sink + 0.65) ? 1 : 0; return { hide: !(THREE3(t) || GROUP(t)), dx: bx(t), expr: GROUP(t) ? 'smug' : t < c.galat3 - 0.03 ? 'smug' : t < c.seene ? 'shocked' : 'terror', arm: THREE3(t) ? 'reach' : 'point', ...(THREE3(t) ? { reach: grab(t, 1), reachL: grab(t, -1), handMode: 'fist' } : {}), facing: GROUP(t) ? -1 : 1, blink: t > c.galat3 ? 0 : blink(t, 7), lookX: t < c.galat3 ? 0.6 : 0, lookY: t > c.phatne ? 1.6 : 0, walk: wk, walkPhase: (t - c.sink) * 14, lean: Math.sin(t * 2.6) * 0.4, tilt: Math.sin(t * 4.7) * 1.4 + (t > c.seene ? Math.sin(t * 24) * 0.9 : 0) }; }, WARM); const bunty = w.people[w.people.length - 1];
  const wet = (() => { const cv = document.createElement('canvas'); cv.width = 900; cv.height = 1000; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.8), w.flat({ map: tex, transparent: true, depthWrite: false })); m.material.color.multiplyScalar(0.86); m.visible = false; m.userData.face = true; m.renderOrder = 4; S.add(m); (w.cards ||= []).push(m); return { m, g: cv.getContext('2d'), tex }; })();
  const water = (t) => { const show = THREE3(t); wet.m.visible = show; if (!show) return; const g = wet.g, y2 = 150 + (1.28 - 0.74) * 1250; g.clearRect(0, 0, 900, 1000); const C = tv.subVectors(w.cam.position, new THREE.Vector3(SX, 1, 0)).setY(0).normalize(); wet.m.position.set(SX + C.x * 0.03, 1.0, C.z * 0.03); WaterStream(g, { x: 450, y: 150, x2: 450, y2, w: 30, head: 1, seed: 4, t }); WaterSplash(g, { x: 450, y: y2 - 4, loop: true, every: 0.42, dur: 0.42, count: 16, power: 300, gravity: 1700, size: 12, seed: 6, t }); wet.tex.needsUpdate = true; };

  // ---------- the wall clock ----------
  const clk = new THREE.Group(); clk.position.set(-0.17, 2.04, -2.27); S.add(clk); { const rim = new THREE.Mesh(turned([[0, 0], [0.18, 0], [0.185, 0.02], [0.17, 0.035], [0.155, 0.03]], 56), material('plastic', { color: '#c4603c', roughness: 0.35 })); rim.rotation.x = Math.PI / 2; outline(rim, 0.004); clk.add(rim);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.157, 56), w.flat({ map: TEX.paint(512, 512, (g) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#2a2028'; g.font = '900 62px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(String(i), 256 + Math.sin(a) * 196, 260 - Math.cos(a) * 196); } }) })); f.position.z = 0.032; clk.add(f); }
  const hands = [[0.008, 0.085, 0.018], [0.006, 0.125, 0.012]].map(([r, len, ww], i) => { const g = new THREE.Group(), m = new THREE.Mesh(bevelBox(ww, len, 0.005, 0.002), flat(i ? '#c8202a' : '#2a2028')); m.position.y = len / 2 - 0.012; g.add(m); g.position.z = 0.04 + i * 0.007; clk.add(g); return g; });
  const hours = (t) => 1.05 + 2.1 * ramp(t, c.l6 - 0.25, c.tak + 0.1 - c.l6 + 0.25);

  // ---------- the friend, his wok, and the clean nali ----------
  const RX = -1.52, KX = -1.22, NAL = (t) => t > c.aur9 - 0.1, lidAt = [-1.27, 1.30, -0.06], stir = (t) => [Math.sin(t * 5), Math.cos(t * 5)];
  // a spare lid without its whistle: dried daal round the nali, a pin pushes it clean on "check"
  const sp = cooker3d(w), lid2 = sp.lid; S.add(lid2); lid2.visible = false; const wg = sp.whistle, dal2 = lid2.children.filter((x) => x.isGroup && x !== wg)[0]; wg.children.forEach((m, i) => { m.visible = i === 0; }); wg.children[0].scale.set(1.25, 1.5, 1.25);
  { const h = new THREE.Mesh(new THREE.CircleGeometry(0.0095, 28), new THREE.MeshBasicMaterial({ color: '#0d0910' })); h.rotation.x = -Math.PI / 2; h.position.y = 0.0293; wg.add(h); } const plug = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 18, 12), dalM); plug.position.y = 0.029; outline(plug, 0.0015); wg.add(plug);
  const pin = new THREE.Group(); lid2.add(pin); { const a = new THREE.Mesh(cylinder(0.003, 0.0016, 0.15, 12), steelT); a.position.y = 0.075; outline(a, 0.0015); const b = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 10, 24), material('plastic', { color: '#d9303c', roughness: 0.3 })); b.position.y = 0.163; outline(b, 0.0015); pin.add(a, b); } const shine = w.glow(0, 0, 0, 0.16, 0xfff2c0, 0);

  const pinArm = w.card(1024, 1024, 0.15, (g) => { const h = { x: 330, y: 420 }, f1 = { x: 1010, y: 1000 }, e = { x: 700, y: 735 }, a = Math.atan2(h.y - f1.y, h.x - f1.x); g.clearRect(0, 0, 1024, 1024); g.lineJoin = 'round'; g.save(); g.translate(h.x, h.y); g.scale(6.4, 6.4); hand(g, { x: 0, y: 0 }, a, RO.skin, -1, 'fist'); g.restore(); limb(g, f1, h, 200, 130, across(g, f1, h, 200, RO.skin)); limb(g, f1, e, 280, 236, across(g, f1, e, 280, RO.shirt)); });
  const rim = (x) => lid2.localToWorld(new THREE.Vector3(x, 0.02, 0)).toArray();
  w.person(RO, RX, 0, -0.5, (t) => ({ hide: !COOK(t), expr: NAL(t) ? (t > c.check ? 'happy' : 'thinking') : inn(t, c.dost - 0.2, c.dost + 0.8) ? 'laugh' : 'happy', arm: 'reach', reach: NAL(t) ? reachTo(RX, 0, -0.5, 1, 1, rim(0.27)) : { x: 205 + stir(t)[0] * 14, y: -628 + stir(t)[1] * 10 }, handMode: 'fist', facing: 1, blink: blink(t, 9), lookX: NAL(t) ? 0.9 : 0.2, lookY: NAL(t) ? 1.0 : 0, lean: Math.sin(t * 1.9) * 0.5, tilt: Math.sin(t * 2.5) * 1.5 }), WARM);
  const wok = new THREE.Group(); wok.position.set(KX, 0.955, 0.0); S.add(wok); const addW = (geo, mat, x, y, z, o = 0.003) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (o) outline(m, o); wok.add(m); return m; }, iron = () => material('plastic', { color: '#2f2c36', roughness: 0.4, side: THREE.DoubleSide });
  addW(cylinder(0.11, 0.12, 0.05, 36), material('brushedMetal', { metalness: 0.35, color: '#a9afbd', roughness: 0.35 }), 0, 0.0, 0); addW(turned([[0, 0.05], [0.07, 0.052], [0.14, 0.09], [0.19, 0.15], [0.205, 0.155], [0.19, 0.158], [0.135, 0.1], [0.06, 0.062], [0, 0.06]], 48), iron(), 0, 0, 0);
  for (const s1 of [-1, 1]) { const h = addW(new THREE.TorusGeometry(0.035, 0.008, 10, 20), iron(), s1 * 0.215, 0.155, 0); h.rotation.x = Math.PI / 2; } addW(new THREE.CylinderGeometry(0.168, 0.168, 0.004, 48), material('ceramic', { color: '#e2a02c', roughness: 0.18 }), 0, 0.13, 0, 0);
  const pak = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.03 + 0.038 * Math.sqrt(i), m = addW(new THREE.SphereGeometry(0.028, 14, 10), material('ceramic', { color: i % 2 ? '#c9762a' : '#d88a35', roughness: 0.6 }), Math.cos(a) * r, 0.136, Math.sin(a) * r, 0.002); m.scale.set(1.15, 0.7, 0.95); return m; });
  const jh = new THREE.Group(); S.add(jh); { const a = new THREE.Mesh(cylinder(0.0065, 0.0065, 0.44, 12), steelT); a.rotation.x = Math.PI / 2; a.position.z = 0.14; outline(a, 0.0025); const b = new THREE.Mesh(turned([[0, 0], [0.052, 0.004], [0.056, 0.014], [0.05, 0.01], [0, 0.006]], 36), steelT); b.position.z = 0.385; b.rotation.x = 0.5; outline(b, 0.0025); jh.add(a, b); }
  const wokSteam = Steam(w, { at: [KX, 1.3, -0.02], w: 0.3, h: 0.6, layers: 4, density: 0, color: '#ffffff', rim: '#fff1d8', brightness: 0.85, speed: 1.4, seed: 9 });
  const jet = (j, at, s, d, len) => { j.group.position.set(at[0] + s * 0.165, at[1] + 0.203, at[2] + 0.05); j.group.rotation.z = -s * (1.28 + Math.sin(vt * 7) * 0.05); j.group.scale.set(0.8, len, 1); j.density = d; };
  const stage = (t) => {
    const at = ckAt(t), q = press(t) * (HOOK(t) ? 1 : THREE3(t) ? 0.85 : TWO(t) ? 0.55 : 0.75), g = k.ck.group, L = k.ck.lid, P = press(t);
    g.position.set(at[0] + Math.sin(t * 61) * 0.0028 * q, at[1], at[2] + Math.sin(t * 47 + 1) * 0.0022 * q); g.rotation.set(Math.sin(t * 43) * 0.01 * q, Math.sin(t * 5.3) * 0.02 * q, Math.sin(t * 53 + 2) * 0.014 * q);
    const hop = Math.abs(Math.sin(t * 27)) * q; L.position.y = 0.2 + 0.011 * hop; L.rotation.set(Math.sin(t * 57) * 0.014 * q, 0, Math.sin(t * 49 + 1) * 0.022 * q);
    const lf = ONE(t) ? lifted(t) : 0; k.ck.whistle.position.y = 0.083 + 0.05 * lf * (1 - ramp(t, GE, 0.1)) + (ONE(t) && t > GE ? 0.9 * ramp(t, GE, 0.14) : 0); k.ck.whistle.visible = !(ONE(t) && t > GE + 0.14); k.ck.whistle.rotation.set(Math.sin(t * 71) * 0.05 * q, 0, Math.sin(t * 67 + 1) * 0.06 * q); k.ck.bulge(P * (0.95 + 0.05 * Math.sin(t * 31)) * (THREE3(t) ? 1 + 0.25 * ramp(t, c.phatne, 0.5) : 1), t);
    k.setFlame(0, t); k.knob.rotation.z = 0; k.ladles.forEach((l, i) => { l.rotation.z = Math.sin(t * 6 + i) * 0.05; });
    const big = THREE3(t) ? 0.5 : HOOK(t) ? 1 : 0.55; for (const [j, s] of [[k.jetL, -1], [k.jetR, 1]]) jet(j, at, s, (0.3 + 0.75 * big) * P * (HOOK(t) && s < 0 ? 0.4 : (GROUP(t) || TWO(t)) && s > 0 ? 0.3 : 1), (0.55 + 0.6 * big) * (0.25 + 0.75 * P)); k.cloud.density = (ONE(t) && t > GE ? 0.35 : 0.2) * P; k.cloud.group.position.set(at[0] + 0.1, at[1] + 0.373, at[2] - 0.28);
    const dk = 1 - 0.5 * (ONE(t) ? ramp(t, GE, 0.15) : 0) - 0.3 * (HOOK(t) ? 1 : 0) - 0.35 * (inn(t, c.l5 - 0.1, c.l6) ? 1 - ramp(t, c.pressure, 1.2) : 0); for (const l of [k.key, k.lamp, k.fill, k.rim]) l.on = dk; // danger: the room goes darker, so the steam shows
    // 1
    const f = down1(t), h = hold1(t), hp = onCard(nX(t), 0, NZ, 1.02, 1, h.x + 14, h.y - 8), G = GROUP(t), sw = ONE(t) ? shockN(t) : 0, tip = tipUp.map((v, i) => mix(mix((G ? [NX + 0.325, 1.76, -0.2][i] : v), [-0.35, 2.02, -0.2][i], sw) + (i ? 0 : 0.03 * Math.sin(t * 8)), tipOn[i] + (i === 1 ? 0.05 * lf : 0), f));
    tongs.visible = seenN(t); tongs.position.set(...hp); tongs.lookAt(tv.set(...tip)); tongs.scale.z = mix(0.9, Math.max(0.8, Math.hypot(...tip.map((v, i) => v - hp[i])) / 0.445), f); blades.forEach(([s1, b]) => { b.rotation.y = s1 * mix(0.1, 0.058, f); });
    const gs = ONE(t) ? ramp(t, GE, 0.12) * (1 - 0.35 * ramp(t, c.chehre, 0.6)) : 0; geyser.forEach((v, i) => { v.density = gs * (i ? 3.2 : 4.5); v.group.scale.set(1, 0.5 + 0.5 * ramp(t, GE, 0.25), 1); }); toFace.density = ONE(t) ? 3 * ramp(t, c.seedha2, 0.25) : 0; toFace.group.rotation.z = 1.25; spray(t);
    // 3
    bunty.y = by(t); bunty.sh.visible = false; runner.y = 0; const hold = THREE3(t); if (k.tap?.lever) k.tap.lever.rotation.y = hold ? -0.9 : 0; water(t);
    const hh = hours(t); hands[0].rotation.z = -hh * Math.PI / 6; hands[1].rotation.z = -hh * Math.PI * 2;
    // the friend
    const ck = COOK(t), na = ck && NAL(t); wok.visible = ck; wokSteam.density = ck ? (na ? 0.15 : 0.5) : 0; jh.visible = ck && !na; if (jh.visible) { const [s0, c0] = stir(t), a = onCard(RX, 0, -0.5, 1, 1, 217 + s0 * 14, -632 + c0 * 10), e = [KX - 0.03 + s0 * 0.03, 1.1, 0.02 + c0 * 0.02]; jh.position.set(...a); jh.lookAt(tv.set(...e)); jh.scale.z = Math.hypot(...e.map((v, i) => v - a[i])) / 0.385; } pak.forEach((m, i) => { m.position.y = 0.136 + 0.004 * Math.sin(t * 13 + i * 2); m.rotation.y = i + Math.sin(t * 2 + i) * 0.3; });
    lid2.visible = na; const push = ramp(t, c.nali, c.check + 0.02 - c.nali), clean = t > c.check; lid2.position.set(lidAt[0], lidAt[1] + 0.004 * Math.sin(t * 3), lidAt[2]); lid2.rotation.set(1.12, 0, 0.1 + 0.03 * Math.sin(t * 2)); dal2.visible = !clean; plug.visible = !clean; pin.position.set(0, mix(0.19, 0.075, push) + 0.14 * ramp(t, c.check + 0.12, 0.25), 0); pin.visible = na && t > c.aur9 + 0.2; lid2.updateMatrixWorld(); pinArm.visible = pin.visible; if (pin.visible) { pin.localToWorld(pinArm.position.set(0, 0.16, 0)); const ro = -1.75, ox = 0.0267, oy = -0.0135; pinArm.userData.roll = ro; pinArm.position.add(tv.set(ox * Math.cos(ro) - oy * Math.sin(ro), ox * Math.sin(ro) + oy * Math.cos(ro), 0.004).applyQuaternion(w.cam.quaternion)); } wg.localToWorld(tv.set(0, 0.035, 0)); shine.position.copy(tv); shine.material.opacity = na ? 0.55 * ramp(t, c.check, 0.08) * (1 - 0.85 * ramp(t, c.check + 0.08, 0.2)) : 0;
  };

  const face = [TX, 1.44, TZ];
  const K = [
    { t: -0.5, p: [-0.60, 1.03, 0.62], l: [-0.11, 1.325, -0.1], fov: 72, roll: 0.14, y: 1010, focus: 1.15 },
    { t: 0, p: [-0.60, 1.03, 0.62], l: [-0.11, 1.325, -0.1], fov: 72, roll: 0.14, y: 1010, focus: 1.15 },                       // frame 0 = Part 1's first picture
    { t: 1.05, p: [0.03, 1.36, 1.0], l: [-0.10, 1.36, -0.2], fov: 60, roll: -0.05, y: 1000, focus: 1.25, ease: 'out' },
    { t: c.dekho - 0.32, p: [-0.03, 1.38, 0.78], l: [-0.08, 1.37, -0.2], fov: 56, roll: -0.01, y: 1000, focus: 1.1 },
    { t: c.dekho + 0.12, p: [0.17, 1.66, 2.68], l: [0.16, 1.28, -0.35], fov: 62, y: 1000, ease: 'out' }, // all four
    { t: c.l2 - 0.18, p: [0.16, 1.62, 2.5], l: [0.16, 1.28, -0.35], fov: 62, y: 1000 },
    { t: c.l2 + 0.16, p: [-0.34, 1.56, 0.86], l: [-0.54, 1.46, -0.42], fov: 54, roll: -0.05, y: 900 },                          // 1
    { t: c.chimte + 0.05, p: [-0.32, 1.56, 0.80], l: [-0.52, 1.46, -0.42], fov: 54, roll: -0.03, y: 900 },
    { t: c.seeti2 + 0.12, p: [0.10, 1.60, 0.56], l: [-0.07, 1.43, -0.06], fov: 52, roll: 0.07, y: 850 },                        // down the tongs to the whistle
    { t: GE, p: [0.06, 1.55, 0.46], l: [-0.05, 1.45, -0.05], fov: 50, roll: 0.02, y: 850 },
    { t: GE + 0.3, p: [-0.16, 1.26, 1.80], l: [-0.42, 1.48, -0.25], fov: 63, roll: 0.06, y: 960, ease: 'out' }, // thrown back
    { t: c.daal2 + 0.2, p: [-0.24, 1.28, 1.62], l: [-0.44, 1.48, -0.25], fov: 61, roll: 0.02, y: 960 },
    { t: c.haath + 0.12, p: [-0.42, 1.42, 1.15], l: [-0.66, 1.46, -0.4], fov: 57, roll: -0.04, y: 980 }, // hand, then face
    { t: c.l3 - 0.3, p: [-0.60, 1.46, 0.80], l: [-0.76, 1.44, -0.42], fov: 55, roll: -0.03, y: 980 },
    { t: c.l3 + 0.1, p: [0.72, 1.56, 1.25], l: [0.46, 1.33, -0.2], fov: 56, roll: 0.05, y: 900 },                               // 3
    { t: c.thanda3 + 0.2, p: [1.38, 1.44, 1.18], l: [0.94, 1.20, -0.05], fov: 57, roll: -0.04, y: 930 },                        // the running tap in front of him
    { t: c.galat3, p: [1.20, 1.42, 1.05], l: [0.82, 1.24, -0.1], fov: 55, roll: 0, y: 930 },
    { t: c.phatne + 0.25, p: [0.48, 1.26, 1.00], l: [0.70, 1.27, -0.1], fov: 54, roll: 0.07, y: 1000, ease: 'out' }, // the bomb
    { t: c.aur3 - 0.02, p: [0.54, 1.25, 0.86], l: [0.71, 1.27, -0.1], fov: 52, roll: 0.03, y: 1000 },
    { t: c.seene + 0.14, p: [0.66, 1.46, 0.90], l: [0.73, 1.34, -0.25], fov: 54, roll: -0.05, y: 1010 }, // up to his face
    { t: c.l4 - 0.28, p: [0.70, 1.45, 0.74], l: [0.73, 1.35, -0.25], fov: 53, roll: -0.01, y: 1010 },
    { t: c.l4 + 0.1, p: [0.82, 1.46, 0.72], l: [0.54, 1.30, -0.50], fov: 53, roll: 0.05, y: 1000 }, // 2
    { t: c.gas - 0.22, p: [0.72, 1.44, 0.56], l: [0.53, 1.30, -0.50], fov: 51, roll: 0.01, y: 1010 },
    { t: c.gas + 0.12, p: [0.36, 1.03, 0.62], l: [0.225, 0.958, 0.2], fov: 46, roll: 0.05, y: 860 },                            // the knob: OFF
    { t: c.chhoona - 0.2, p: [0.28, 0.98, 0.51], l: [0.22, 0.958, 0.2], fov: 43, roll: 0.01, y: 860 },
    { t: c.chhoona + 0.14, p: [0.14, 1.54, 1.55], l: [0.10, 1.33, -0.3], fov: 57, roll: -0.03, y: 960 }, // hands off
    { t: c.seedha4 - 0.2, p: [0.16, 1.53, 1.36], l: [0.10, 1.33, -0.3], fov: 57, y: 960 },
    { t: c.seedha4 + 0.2, p: [1.22, 1.56, -0.30], l: [3.2, 1.16, DZ], fov: 60, roll: -0.05, y: 860, focus: 2.0 },                  // out of the door
    { t: c.l5 - 0.16, p: [2.0, 1.46, -0.64], l: [4.2, 1.16, DZ], fov: 57, y: 860, focus: 3.4 },
    { t: c.l5 + 0.32, p: [1.75, 1.44, 0.95], l: [0.05, 1.22, 0], fov: 50, roll: 0.05, y: 930, ease: 'smooth' },                   // back at the lonely cooker
    { t: c.pressure, p: [0.72, 1.33, 0.95], l: [0.0, 1.24, 0], fov: 48, roll: 0.01, y: 930 },
    { t: c.girega + 0.2, p: [-0.36, 1.27, 0.66], l: [-0.06, 1.25, 0], fov: 48, roll: -0.04, y: 930 },                            // round to the rubber ring going down
    { t: c.l6 - 0.16, p: [-0.38, 1.27, 0.60], l: [-0.06, 1.25, 0], fov: 47, roll: -0.03, y: 930 },
    { t: c.l6 + 0.22, p: [-0.10, 1.86, -1.05], l: [-0.17, 2.02, -2.27], fov: 42, roll: 0.03, y: 930 },                            // the wall clock
    { t: c.tak - 0.1, p: [-0.13, 1.90, -1.22], l: [-0.17, 2.03, -2.27], fov: 41, roll: 0, y: 930 },
    { t: c.dhakkan - 0.02, p: [0.10, 1.60, 1.40], l: [0.03, 1.36, -0.25], fov: 57, roll: -0.04, y: 960 }, // the hand over the lid
    { t: c.mat6 + 0.05, p: [0.08, 1.58, 1.26], l: [0.03, 1.36, -0.25], fov: 57, roll: 0.02, y: 960 },
    { t: c.l7 - 0.4, p: [0.04, 1.56, 1.14], l: [0.03, 1.36, -0.25], fov: 57, y: 960 },
    { t: c.l7 - 0.02, p: [1.22, 1.50, -0.62], l: [3.0, 1.38, -0.50], fov: 48, roll: -0.04, y: 930, focus: 1.8 }, // the door
    { t: c.l8 - 0.1, p: [1.40, 1.50, -0.64], l: [3.0, 1.38, -0.54], fov: 47, roll: -0.01, y: 930, focus: 1.6 },
    { t: c.tu, p: [1.62, 1.50, -0.66], l: [3.0, 1.39, -0.60], fov: 47, roll: 0.03, y: 930, focus: 1.4 },
    { t: c.gaya + 0.5, p: [1.98, 1.50, -0.56], l: [3.05, 1.42, -0.46], fov: 48, roll: 0.01, y: 930, focus: 1.1 }, // held on his face
    { t: c.l9 + 0.1, p: [1.58, 1.50, -0.72], l: [3.05, 1.38, -0.74], fov: 50, y: 1180, focus: 1.45 }, // follow
    { t: c.video - 0.2, p: [1.72, 1.50, -0.73], l: [3.05, 1.38, -0.75], fov: 49, y: 1180, focus: 1.3 },
    { t: c.video + 0.16, p: [-1.16, 1.52, 1.72], l: [-1.36, 1.24, -0.35], fov: 57, roll: 0.02, y: 1000 }, // the friend
    { t: c.aur9 - 0.1, p: [-1.24, 1.50, 1.18], l: [-1.38, 1.26, -0.35], fov: 54, y: 1060 },
    { t: c.seeti9 + 0.05, p: [-1.16, 1.58, 0.72], l: [-1.31, 1.32, -0.10], fov: 52, roll: -0.03, y: 1080 }, // the lid in his hands
    { t: c.nali + 0.1, p: [-1.23, 1.52, 0.36], l: [-1.27, 1.34, 0.0], fov: 46, roll: 0.03, y: 930 }, // the nali
    { t: c.warna, p: [-1.24, 1.50, 0.27], l: [-1.27, 1.34, 0.01], fov: 44, roll: 0, y: 930 },
    { t: LOOP, p: [-1.26, 1.42, 0.13], l: [-1.27, 1.34, 0.02], fov: 42, roll: 0.05, y: 930, ease: 'in' }, // into it: steam
    { t: END + 1, p: [-1.26, 1.42, 0.13], l: [-1.27, 1.34, 0.02], fov: 42, roll: 0.05, y: 930 },
  ];
  for (let i = 1; i < K.length; i++) if (K[i].t <= K[i - 1].t) throw new Error(`camera key ${i} at ${K[i].t} is not after ${K[i - 1].t}`);
  const rig = new Rig(w, K, { W, H, drift: 0.006, smooth: 2, shake: [{ t: 0.02, amp: 0.008, dur: 0.6 }, { t: GE, amp: 0.03, dur: 0.7 }, { t: c.galat3, amp: 0.01, dur: 0.4 }, { t: c.mat6, amp: 0.01, dur: 0.3 }] });

  const cv = document.createElement('canvas'); cv.width = W * Q; cv.height = H * Q; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null; w.r.shadowMap.autoUpdate = false;
  const veil = (t) => (t > LOOP - 0.5 ? ramp(t, LOOP - 0.2, 0.19) * (1 - ramp(t, LOOP + 0.04, 0.25)) : 0); // steam over the jump back to frame 0
  const HEADS = [[(t) => [tumX(t), 1.5, TZ], (t) => HOOK(t) || GROUP(t) || ONE(t) || TWO(t) || LID(t)], [(t) => [nX(t), 1.47, NZ], seenN], [(t) => [dX(t), 1.33, DZ2], (t) => GROUP(t) || TWO(t) || LID(t)], [(t) => [bx(t), by(t) + 1.07, BZ], (t) => GROUP(t) || THREE3(t)], [() => [RX, 1.46, -0.5], COOK], [(t) => [PX, 1.5, PZ + peek(t) - 0.2 * calm(t)], DOOR], [() => [3.0, 1.33, -0.98], DOOR]];
  return (ctx, t, opts = {}, timeline = null) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline; const T = loopT(t);
    if (last !== t) { last = t; vt = t; let first = true; rig.smooth = Math.abs(T) < 0.02 ? 0 : 2; // frame 0 stays sharp
      rig.expose(T, (tt) => { stage(tt); if (first) { w.r.shadowMap.needsUpdate = true; w.draw(tt); first = false; } else w.shoot(true); }, g2); stage(T);
      const f = veil(t); if (f > 0.01) { g2.save(); g2.scale(Q, Q); g2.globalAlpha = f; g2.fillStyle = 'rgba(255,246,232,0.93)'; g2.fillRect(0, 0, W, H); Steam2D(g2, { x: 540, y: 2050, w: 1500, h: 2300, alpha: 0.9 * f, seed: 5, t }); g2.restore(); } }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); const out = [];
    for (const [at, ok] of HEADS) { if (!ok(T)) continue; v.set(...at(T)); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); }
    return out;
  };
}
