// Gyan #14 in a real 3D kitchen (0 to 33.2 s, then the end card) with a flying camera. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (QA).
// One scene, one continuous camera: scream -> whistle -> knob -> rubber ring -> steam -> lid -> whole kitchen -> Neta ji and the tongs -> Dadi and the door
// -> Bunty, the sink and the tap -> steam -> Tum, 1, 2, 3 -> the friend who cooks -> the asks. Every arrival lands on its spoken word (C).
// What an adviser says is played for a moment as "what if"; the result is never shown (the answer comes in Part 2).
import { World, THREE } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { kitchen3d, outline } from '../../js/world3d/kitchen.js';
import { limb, hand, across } from '../../js/draw/real.js';
import { Limb, ik2, ball, flat } from '../../js/world3d/toon.js';
import { Steam, bevelBox, cylinder, material, turned } from '../../js/fx/three/index.js';
import { WaterStream, WaterSplash, WaterDropletCluster } from '../../js/fx/index.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d);
export const C = { seeti: 2.44, jaam: 3.02, tumne: 3.99, gas: 4.54, band: 4.82, rubber: 5.4, phoolne: 6.18, phuss: 6.86, dhakkan: 8.6, kaamp: 8.98, end: 10.38,
  neta: 10.38, seetiN: 10.98, halke: 11.28, uthao: 11.73, nikalte: 12.4, sab: 12.88, dadi: 14.37, chhua: 15.96, kitchen: 16.82, baahar: 17.9, bhaago: 18.24, bunty: 19.19, sink: 20.02, jaakar: 20.78, thanda: 20.96, chala: 21.52,
  pressure: 22.54, tum: 23.34, n1: 24.22, n2: 24.68, n3: 25.1, dost: 25.9, kal: 28.83, follow: 29.74, aur: 30.38, comment: 30.86, stop: 33.2 }; // real word times (voice.clock)

export async function build(p) {
  const Q = p.series.previewScale || 1, w = new World(W * Q, H * Q, { mood: 'indoorWarm', env: 'indoorWarm', exposure: 0.95, dof: { aperture: 0.62, max: 24 * Q }, ...(p.series.cinema || {}) }), SX = 1.15, DZ = -0.75, k = kitchen3d(w, { sink: SX, door: DZ }), S = w.scene;
  let env = null, rate = 60, tl = null; const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const inn = (t, a, b) => t >= a && t < b, blink = (t, s) => ((t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0);
  const tum = p.characters.find((x) => x.id === 'c_tum'), TX = -0.2, TZ = -0.52, face = [TX, 1.5, TZ], WH = [0, 1.385, 0], KN = [0.24, 0.944, 0.25], RB = [-0.17, 1.248, 0.03];
  // how hard the cooker shakes: always a little, more with the pressure, hard on "kaamp"
  const power = (t) => 0.35 + 0.25 * ramp(t, C.phoolne, 0.8) + 0.55 * ramp(t, C.kaamp - 0.1, 0.25) - 0.35 * ramp(t, C.neta, 0.6) + 0.45 * ramp(t, C.pressure - 0.1, 0.3) - 0.35 * ramp(t, C.tum + 0.3, 0.5) + 0.3 * ramp(t, C.aur, 0.3);
  w.person(tum, TX, 0, TZ, (t) => { const back = ramp(t, C.phuss, 0.5) * (1 - ramp(t, C.dhakkan, 0.6)), knob = t > C.tumne - 0.1 && t < C.rubber, L = { lean: Math.sin(t * 1.7) * 0.25, tilt: Math.sin(t * 2.3) * 0.5 + (t < 1.6 ? Math.sin(t * 17) * 0.35 : 0), dx: Math.sin(t * 19) * 0.003 - back * 0.12, dz: -back * 0.14, facing: 1 };
    if (t >= C.end + 0.35) { const cry = inn(t, C.pressure - 0.5, C.tum) || t > C.aur - 0.02, ask = inn(t, C.kal - 0.4, C.aur - 0.02); // the advisers talk: he listens; then it is his turn
      const aside = ramp(t, C.end + 0.35, 0.3) * (1 - ramp(t, C.dadi - 0.4, 0.3)); return { ...L, dx: Math.sin(t * 19) * 0.002 + 0.5 * aside, dz: -0.2 * aside, hide: inn(t, C.dost - 0.15, C.kal - 0.42), expr: cry ? 'scream' : 'scared', arm: cry ? 'head' : ask ? 'shrug' : 'throat', facing: t < C.dadi - 0.3 ? -1 : 1, lookX: t < C.tum ? 1.2 : ask || inn(t, C.tum, C.n1) ? 0 : 0.4, lookY: ask || inn(t, C.tum, C.n1) ? 0 : 0.3, blink: cry ? 0 : blink(t, 1) }; }
    return { ...L, expr: t < C.seeti - 0.3 || (t > C.phuss && t < C.phuss + 0.7) || t > C.kaamp ? 'scream' : 'scared', arm: t < C.seeti - 0.3 || t > C.kaamp - 0.1 ? 'head' : knob ? 'down' : 'throat', lookX: 0.5, lookY: 0.7, blink: t > 2.2 && t < C.kaamp && (t * 0.37 + 0.4) % 1 < 0.04 ? 1 : 0 }; }, 0xfff2e2);

  // ---------- the advisers, the friend, and what they do ----------
  const who = (id) => p.characters.find((x) => x.id === id), K1 = 1.72 / 1000, WARM = 0xfff2e2, ASK = (t) => t > C.aur - 0.05, GROUP = (t) => inn(t, C.pressure + 0.2, C.dost - 0.1) || ASK(t);
  // world place of a point drawn on a person's card (units of the character: feet 0, chin -778)
  const onCard = (x, y0, z, sc, f, ux, uy) => { const a = Math.atan2(w.cam.position.x - x, w.cam.position.z - z), q = ux * f * sc * K1; return [x + Math.cos(a) * q, y0 - uy * sc * K1, z - Math.sin(a) * q]; };
  // where the cooker is: on the stove; in Bunty's hands and then in the sink ("what if"); lifting off the burner at the end
  const HOLD = [0.6, 0.96, 0.0], IN = [SX, 0.722, 0.0], STOVE = [0, 1.047, 0], swapA = C.bunty - 0.3, swapB = C.pressure - 0.32;
  const ckAt = (t) => { if (inn(t, swapA, swapB)) { const a = ramp(t, C.sink - 0.02, 0.62), b = ramp(t, C.jaakar - 0.18, 0.34), lift = Math.sin(Math.PI * cl((t - C.sink) / 0.8)) * 0.05; return [mix(HOLD[0], IN[0], a), mix(HOLD[1] + 0.008 * Math.sin(t * 9) + lift, IN[1], b), 0]; }
    const up = 0.115 * ramp(t, C.pressure, 0.35) * (1 - 0.75 * ramp(t, C.tum + 0.1, 0.35)) + 0.03 * ramp(t, C.aur, 0.3); return [STOVE[0], STOVE[1] + up * (1 + 0.12 * Math.sin(t * 8)), STOVE[2]]; };
  const tug = (t) => ramp(t, C.uthao, 0.15) * (1 - ramp(t, C.sab, 0.25)) * (0.75 + 0.25 * Math.sin(t * 40));

  // 1: Neta ji, long tongs in his fist. The tip goes to the whistle on "halke"
  const NE = who('c_neta'), NX = -0.74, NZ = -0.42, tipUp = [-0.26, 1.80, -0.12], tipOn = [0, 1.392, 0], down1 = (t) => ramp(t, C.seetiN - 0.05, 0.36) * (1 - ramp(t, C.sab - 0.22, 0.4)), hold1 = (t) => { const d = down1(t), g = GROUP(t); return { x: mix(g ? 175 : 205, 245, d), y: mix(g ? -715 : -760, -840, d) - 6 * Math.sin(t * 3) * (1 - d) }; }, NXa = (t) => (t > C.dost + 1 ? -0.68 : NX), DXa = (t) => (t > C.dost + 1 ? 0.38 : DX);
  const seenN = (t) => (inn(t, C.end + 0.12, C.sink) || GROUP(t)); w.person(NE, NX, 0, NZ, (t) => ({ hide: !seenN(t), dx: NXa(t) - NX, expr: 'smug', arm: 'reach', reach: hold1(t), handMode: 'fist', facing: 1, talk: talk('NETA', t), blink: blink(t, 3), lookX: down1(t) > 0.5 ? 1 : 0, lookY: down1(t) > 0.5 ? 0.6 : 0, lean: 0.4 + Math.sin(t * 1.5) * 0.3, tilt: Math.sin(t * 2.1) * 1.2 }), WARM);
  const tongs = new THREE.Group(), blades = []; S.add(tongs); const steelT = material('brushedMetal', { metalness: 0.4, roughness: 0.28, bump: 0.05, color: '#c4cad6' });
  for (const s1 of [-1, 1]) { const g = new THREE.Group(), m = new THREE.Mesh(bevelBox(0.007, 0.026, 0.52, 0.003), steelT), e = new THREE.Mesh(bevelBox(0.01, 0.034, 0.05, 0.004), steelT); m.position.z = 0.20; e.position.z = 0.445; for (const x of [m, e]) { x.castShadow = true; outline(x, 0.0025); g.add(x); } tongs.add(g); blades.push([s1, g]); }
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 10, 24), steelT); r.position.z = -0.065; outline(r, 0.002); tongs.add(r); }

  // 2: Dadi, and Tum running out of the door
  const DA = who('c_dadi'), DX = 0.5, DZ2 = -0.62; w.person(DA, DX, 0, DZ2, (t) => { const pt = inn(t, C.dadi - 0.5, C.kitchen + 0.3), g = GROUP(t); return { hide: !(inn(t, C.dadi - 0.42, swapA + 0.04) || g), expr: inn(t, 0, C.chhua) ? 'shocked' : 'angry', arm: pt || inn(t, C.n2 - 0.3, C.dost) || ASK(t) ? 'point' : 'down', facing: 1, talk: talk('DADI', t), blink: blink(t, 5), lookX: g ? 0 : -0.6, lean: Math.sin(t * 2.2) * 0.4, tilt: Math.sin(t * 5.1) * (t < 17 ? 1.5 : 0.7), dx: Math.sin(t * 7) * 0.004 + DXa(t) - DX }; }, WARM);
  const runX = (t) => 2.35 + 1.9 * Math.max(0, t - C.kitchen + 0.1); w.person(tum, 0, 0, DZ, (t) => { const f = (t - C.kitchen) * 14; return { hide: !inn(t, C.kitchen - 0.45, swapA + 0.2), view: 'back', arm: 'down', walk: 1, walkPhase: f, dx: runX(t), dz: 0.05 * Math.sin(t * 3), roll: Math.sin(f) * 0.03, lean: 1 }; }, 0xffffff); const runner = w.people[w.people.length - 1];

  // 3: Bunty on a stool. He holds the cooker by its ears with 3D arms, walks it to the sink and lets go; then he points at the tap
  const BU = who('c_bunty'), BZ = -0.40, holds = (t) => inn(t, swapA, C.thanda - 0.02), bx = (t) => (GROUP(t) || t > swapB ? (t > C.dost + 1 ? 0.78 : 0.98) : ckAt(t)[0] - 0.02 - 0.30 * ramp(t, C.thanda - 0.05, 0.35)), by = (t) => (t > swapB ? 0.16 : 0.42 - 0.24 * ramp(t, C.thanda - 0.05, 0.35));
  w.person(BU, 0, 0, BZ, (t) => { const f = (t - C.sink) * 14, wk = inn(t, C.sink, C.sink + 0.62) ? 1 : 0; return { hide: !(inn(t, swapA, swapB) || GROUP(t)), expr: t < C.chala - 0.1 ? 'angry' : 'smug', arm: holds(t) ? 'none' : inn(t, C.thanda, swapB) ? 'point' : 'shrug', facing: 1, talk: talk('BUNTY', t), blink: blink(t, 7), lookX: holds(t) ? 0 : 0.6, dx: bx(t), dy: 0, walk: wk, walkPhase: f, lean: Math.sin(t * 2.6) * 0.4, tilt: Math.sin(t * 4.7) * 1.4 }; }, WARM); const bunty = w.people[w.people.length - 1];
  const dim = (c, k1) => new THREE.Color(c).multiplyScalar(k1), shirtB = flat(dim(BU.shirt, 0.5)), skinB = flat(dim(BU.skin, 0.72)), armsB = [-1, 1].map((s1) => ({ s1, up: new Limb(S, 0.037, 0.031, shirtB, 3.2), lo: new Limb(S, 0.027, 0.021, skinB, 3.2), hand: ball(S, 0.034, skinB, [0, 0, 0], [0.9, 1.1, 1], 3.2) }));
  // water from the tap (WaterFX painted on cards that face the camera): the stream, the splash on the lid, drops on the pot
  const waterCard = (cw, ch, size) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * ch / cw), w.flat({ map: tex, transparent: true, depthWrite: false })); m.material.color.multiplyScalar(0.86); m.visible = false; m.userData.face = true; m.renderOrder = 4; S.add(m); (w.cards ||= []).push(m); return { m, g: c.getContext('2d'), tex, cw, ch, ppm: cw / size }; };
  const wet = waterCard(900, 1000, 0.72), water = (t) => { const on = ramp(t, C.thanda - 0.06, 0.16), show = inn(t, C.thanda - 0.06, swapB); wet.m.visible = show; if (!show) return; const g = wet.g, P = wet.ppm, cx = 450, top = 150, y2 = top + (1.28 - 1.085) * P; g.clearRect(0, 0, 900, 1000);
    const at = ckAt(t), toC = new THREE.Vector3().subVectors(w.cam.position, new THREE.Vector3(...at)).setY(0).normalize(); wet.m.position.set(SX + toC.x * 0.05, 1.28 + (top - 500) / P, toC.z * 0.05);
    WaterStream(g, { x: cx, y: top, x2: cx, y2, w: 30, head: on, seed: 4, t }); if (on >= 1) WaterSplash(g, { x: cx, y: y2 - 4, loop: true, every: 0.42, dur: 0.42, count: 20, power: 420, gravity: 1700, size: 14, seed: 6, t }); wet.tex.needsUpdate = true; };
  const drops = waterCard(620, 420, 0.40), wetPot = (t) => { const k1 = ramp(t, C.thanda + 0.12, 0.35); drops.m.visible = k1 > 0 && t < swapB; if (!drops.m.visible) return; const g = drops.g, at = ckAt(t); g.clearRect(0, 0, 620, 420); const toC = new THREE.Vector3().subVectors(w.cam.position, new THREE.Vector3(...at)).setY(0).normalize(); drops.m.position.set(at[0] + toC.x * 0.18, at[1] + 0.17, at[2] + toC.z * 0.18);
    WaterDropletCluster(g, { x: 110, y: 60, w: 400, h: 190, seed: 7, wetness: 0.9 * k1, slideSpeed: 90, t }); drops.tex.needsUpdate = true; };

  // the friend who cooks for himself: his own small burner at the left end of the counter, golden pakoras in hot oil
  const RO = who('c_rohan'), RX = -1.52, KX = -1.22; w.person(RO, RX, 0, -0.5, (t) => ({ hide: !inn(t, C.dost - 0.4, C.kal - 0.1), expr: inn(t, C.dost + 1.45, C.dost + 2.2) ? 'laugh' : 'happy', arm: 'reach', reach: { x: 205 + Math.sin(t * 5) * 14, y: -628 + Math.cos(t * 5) * 10 }, handMode: 'fist', facing: 1, blink: blink(t, 9), lookX: t < 26.6 ? 0 : 0.7, lookY: t < 26.6 ? 0 : 0.6, lean: Math.sin(t * 1.9) * 0.5, tilt: Math.sin(t * 2.5) * 1.5 }), WARM);
  const wok = new THREE.Group(); wok.position.set(KX, 0.955, 0.0); S.add(wok); const addW = (geo, mat, x, y, z, o = 0.003) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (o) outline(m, o); wok.add(m); return m; }, iron = () => material('plastic', { color: '#2f2c36', roughness: 0.4, side: THREE.DoubleSide });
  addW(cylinder(0.11, 0.12, 0.056, 36), material('brushedMetal', { metalness: 0.35, color: '#a9afbd', roughness: 0.35 }), 0, -0.027, 0); addW(cylinder(0.11, 0.12, 0.05, 36), material('brushedMetal', { metalness: 0.35, color: '#a9afbd', roughness: 0.35 }), 0, 0.025, 0); addW(turned([[0, 0.05], [0.07, 0.052], [0.14, 0.09], [0.19, 0.15], [0.205, 0.155], [0.19, 0.158], [0.135, 0.1], [0.06, 0.062], [0, 0.06]], 48), iron(), 0, 0, 0); for (const s1 of [-1, 1]) { const h = addW(new THREE.TorusGeometry(0.035, 0.008, 10, 20), iron(), s1 * 0.215, 0.155, 0); h.rotation.x = Math.PI / 2; }
  addW(new THREE.CylinderGeometry(0.168, 0.168, 0.004, 48), material('ceramic', { color: '#e2a02c', roughness: 0.18 }), 0, 0.13, 0, 0); const pak = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.03 + 0.038 * Math.sqrt(i), m = addW(new THREE.SphereGeometry(0.028, 14, 10), material('ceramic', { color: i % 2 ? '#c9762a' : '#d88a35', roughness: 0.6 }), Math.cos(a) * r, 0.136, Math.sin(a) * r, 0.002); m.scale.set(1.15, 0.7, 0.95); return m; });
  // jhara: slotted steel spoon from his fist into the oil
  const jh = new THREE.Group(); S.add(jh); { const a = new THREE.Mesh(cylinder(0.0065, 0.0065, 0.44, 12), steelT); a.rotation.x = Math.PI / 2; a.position.z = 0.14; outline(a, 0.0025); const b = new THREE.Mesh(turned([[0, 0], [0.052, 0.004], [0.056, 0.014], [0.05, 0.01], [0, 0.006]], 36), steelT); b.position.z = 0.385; b.rotation.x = 0.5; outline(b, 0.0025); jh.add(a, b); }
  const wokSteam = Steam(w, { at: [KX, 1.3, -0.02], w: 0.3, h: 0.6, layers: 4, density: 0, color: '#ffffff', rim: '#fff1d8', brightness: 0.85, speed: 1.4, seed: 9 });
  // steam that comes up into the lens on "pressure badh raha hai", and a wisp at the whistle while the tongs hold it
  const veil = [[0.03, 1.15, 0.36, 11], [-0.03, 1.2, 0.28, 13]].map(([x, y, z, seed]) => Steam(w, { at: [x, y, z], w: 0.75, h: 1.25, layers: 6, density: 0, color: '#ffffff', rim: '#fff6e6', brightness: 0.95, speed: 2.4, seed })), wisp = Steam(w, { at: [0, 1.52, 0], w: 0.12, h: 0.3, layers: 4, density: 0, color: '#ffffff', rim: '#fff1d8', brightness: 0.95, speed: 2.6, seed: 21 });
  const fog = (t) => ramp(t, C.pressure + 0.08, 0.55) * (1 - ramp(t, C.tum + 0.02, 0.42));

  const tv = new THREE.Vector3(), rest = (t, at) => { // everything after the hook
    const f = down1(t), h = hold1(t), hp = onCard(NXa(t), 0, NZ, 1.02, 1, h.x + 14, h.y - 8), wave = GROUP(t) ? 0.05 * Math.sin(t * 9) : 0.02 * Math.sin(t * 5), tip = tipUp.map((v, i) => mix((GROUP(t) ? [NXa(t) + 0.325, 1.76, -0.2][i] : v) + (i ? 0 : wave), tipOn[i] + (i === 1 ? 0.012 * tug(t) : 0), f)); tongs.visible = seenN(t); tongs.position.set(...hp); tongs.lookAt(tv.set(...tip)); tongs.scale.z = mix(0.9, Math.max(0.8, Math.hypot(...tip.map((v, i) => v - hp[i])) / 0.445), f);
    const open = mix(GROUP(t) ? 0.055 + 0.015 * Math.sin(t * 6) : 0.13 + 0.03 * Math.sin(t * 6), 0.058, ramp(t, C.halke, 0.18) * (1 - ramp(t, C.sab - 0.2, 0.2))); blades.forEach(([s1, g]) => { g.rotation.y = s1 * open; });
    wisp.density = 0.9 * ramp(t, C.uthao, 0.2) * (1 - ramp(t, C.sab + 0.2, 0.5)); runner.y = 0; bunty.y = by(t); bunty.sh.visible = false;
    const hold = holds(t), X = bx(t); armsB.forEach((a) => { const ear = [at[0] + a.s1 * 0.215, at[1] + 0.14, at[2] - 0.01], sh = onCard(X, by(t), BZ, 0.74, 1, a.s1 * 70, -706); for (const l of [a.up, a.lo]) l.show(hold); a.hand.visible = hold; if (!hold) return; sh[2] += 0.05; const j = ik2(sh, ear, 0.27, 0.27, [a.s1 * 0.8, -0.7, 0.1]); a.up.set(sh, j.e); a.lo.set(j.e, j.h); a.hand.position.set(...ear); });
    if (k.tap?.lever) k.tap.lever.rotation.y = -0.9 * ramp(t, C.thanda - 0.12, 0.14) * (t < swapB ? 1 : 0); water(t); wetPot(t);
    wok.visible = inn(t, C.dost - 0.45, C.kal - 0.05); wokSteam.density = wok.visible ? 0.5 : 0; jh.visible = wok.visible; if (wok.visible) { const q = onCard(RX, 0, -0.5, 1, 1, 205 + Math.sin(t * 5) * 14 + 12, -628 + Math.cos(t * 5) * 10 - 4), e = [KX - 0.03 + Math.sin(t * 5) * 0.03, 1.1, 0.02 + Math.cos(t * 5) * 0.02]; jh.position.set(...q); jh.lookAt(tv.set(...e)); jh.scale.z = Math.hypot(...e.map((v, i) => v - q[i])) / 0.385; } pak.forEach((m, i) => { m.position.y = 0.136 + 0.004 * Math.sin(t * 13 + i * 2); m.rotation.y = i + Math.sin(t * 2 + i) * 0.3; });
    veil.forEach((v) => { v.density = 1.9 * fog(t); }); k.ck.group.visible = true; };

  // the hand that turns the gas off
  const arm = w.card(1024, 1024, 0.27, (g) => { const h = { x: 330, y: 420 }, f = { x: 1010, y: 1000 }, e = { x: 700, y: 735 }, a = Math.atan2(h.y - f.y, h.x - f.x); g.clearRect(0, 0, 1024, 1024); g.lineJoin = 'round';
    g.save(); g.translate(h.x, h.y); g.scale(6.4, 6.4); hand(g, { x: 0, y: 0 }, a, tum.skin, -1, 'fist'); g.restore(); limb(g, f, h, 200, 130, across(g, f, h, 200, tum.skin)); limb(g, f, e, 280, 236, across(g, f, e, 280, tum.shirt)); });

  const rig = new Rig(w, [
    { t: 0, p: [-0.60, 1.03, 0.62], l: [-0.11, 1.325, -0.1], fov: 72, roll: 0.14, y: 1010, focus: 1.15 },                    // frame 0: low, right at the shaking cooker, Tum screaming over it
    { t: 1.10, p: [0.03, 1.36, 1.04], l: [-0.10, 1.36, -0.2], fov: 60, roll: -0.05, y: 1000, focus: 1.25, ease: 'out' },                    // swings up and round the front of it
    { t: 1.95, p: [-0.05, 1.37, 0.76], l: [-0.09, 1.37, -0.2], fov: 56, roll: -0.02, y: 1000, focus: 1.1 },
    { t: C.seeti + 0.05, p: [-0.055, 1.365, 0.39], l: [-0.035, 1.395, 0], fov: 54, roll: 0.05, y: 890 },                      // "seeti": dives to the jammed whistle, his face behind it
    { t: 3.62, p: [-0.015, 1.37, 0.27], l: [-0.03, 1.395, 0], fov: 50, roll: -0.01, y: 890 },                                // slow push on "jaam ho gayi"
    { t: 4.12, p: [0.37, 1.02, 0.62], l: [0.225, 0.965, 0.2], fov: 48, roll: 0.06, y: 830 },                                 // drops down the pot to the knob
    { t: 5.14, p: [0.28, 0.97, 0.53], l: [0.215, 0.965, 0.2], fov: 44, roll: 0.01, y: 830 },
    { t: C.rubber + 0.14, p: [-0.46, 1.20, 0.46], l: [-0.10, 1.255, 0.02], fov: 50, roll: -0.08, y: 900 },                   // up and round to the rubber ring
    { t: C.phuss - 0.1, p: [-0.43, 1.275, 0.33], l: [-0.13, 1.262, 0.02], fov: 48, roll: -0.03, y: 900 },                 // creeps in while it swells
    { t: C.phuss + 0.32, p: [-0.62, 1.10, 1.22], l: [-0.06, 1.36, -0.15], fov: 64, roll: 0.09, y: 1000, ease: 'out', focus: 1.35 }, // "phuss": the jet throws the camera back
    { t: 8.25, p: [0.84, 1.20, 0.94], l: [-0.06, 1.35, -0.12], fov: 58, roll: -0.05, y: 1000, focus: 1.35 },                 // swings past the front
    { t: C.dhakkan + 0.12, p: [0.33, 1.36, 0.42], l: [-0.03, 1.32, 0], fov: 60, roll: 0.05, y: 960, ease: 'in' },             // "dhakkan": crash in on the lid
    { t: 9.45, p: [0.27, 1.34, 0.40], l: [-0.04, 1.32, 0], fov: 57, roll: -0.03, y: 960 },
    { t: C.end, p: [0.10, 1.72, 2.05], l: [-0.06, 1.20, -0.3], fov: 62, roll: 0, y: 1000, focus: 2.1 },                      // lets go: the whole kitchen, one person, one bomb
    // 1: whip to Neta ji, down the tongs to the whistle, back up to the smile
    { t: C.end + 0.38, p: [-0.36, 1.56, 0.86], l: [-0.54, 1.46, -0.42], fov: 54, roll: -0.05, y: 800 },
    { t: C.seetiN + 0.04, p: [-0.35, 1.56, 0.80], l: [-0.54, 1.46, -0.42], fov: 54, roll: -0.03, y: 800 },
    { t: C.halke + 0.14, p: [0.10, 1.60, 0.56], l: [-0.07, 1.43, -0.06], fov: 52, roll: 0.07, y: 760 },
    { t: C.nikalte, p: [0.05, 1.55, 0.44], l: [-0.05, 1.43, -0.05], fov: 50, roll: 0.02, y: 760 },
    { t: C.sab + 0.04, p: [-0.26, 1.36, 0.72], l: [-0.60, 1.42, -0.42], fov: 56, roll: -0.07, y: 800 },
    { t: 13.92, p: [-0.34, 1.37, 0.58], l: [-0.62, 1.42, -0.42], fov: 54, roll: -0.03, y: 800 },
    // 2: whip to Dadi's finger, then past her and out of the door
    { t: C.dadi + 0.02, p: [1.06, 1.42, 0.78], l: [0.74, 1.24, -0.62], fov: 56, roll: 0.06, y: 850 },
    { t: 16.42, p: [0.92, 1.42, 0.54], l: [0.62, 1.24, -0.62], fov: 54, roll: 0.01, y: 860 },
    { t: C.kitchen + 0.06, p: [1.28, 1.56, -0.20], l: [3.2, 1.16, DZ], fov: 60, roll: -0.05, y: 760, focus: 2.2 },
    { t: 18.72, p: [2.05, 1.46, -0.62], l: [4.2, 1.16, DZ], fov: 57, roll: 0.0, y: 760, focus: 3.4 },
    // 3: whip to Bunty with the cooker in his hands, along to the sink, down to the tap
    { t: C.bunty + 0.0, p: [0.84, 1.56, 1.22], l: [0.60, 1.33, -0.2], fov: 56, roll: 0.05, y: 780 },
    { t: C.sink - 0.02, p: [0.74, 1.54, 1.08], l: [0.60, 1.34, -0.2], fov: 55, roll: 0.0, y: 830 },
    { t: C.jaakar + 0.02, p: [1.06, 1.52, 1.12], l: [1.06, 1.30, -0.05], fov: 56, roll: -0.05, y: 880, ease: 'smooth' },
    { t: C.thanda + 0.24, p: [1.36, 1.42, 0.98], l: [1.08, 1.14, 0], fov: 53, roll: 0.05, y: 860 },
    { t: 22.0, p: [1.28, 1.36, 0.76], l: [1.09, 1.14, 0], fov: 52, roll: 0.02, y: 850 },
    // under the cooker as it lifts, into the steam
    { t: C.pressure - 0.1, p: [0.24, 1.05, 0.86], l: [0.02, 1.24, 0], fov: 57, roll: 0.09, y: 760 },
    { t: C.tum - 0.14, p: [0.10, 1.03, 0.78], l: [0.0, 1.33, 0], fov: 60, roll: 0.03, y: 760 },
    // out of the steam: YOU; then one stop each on 1, 2, 3
    { t: C.tum + 0.22, p: [-0.16, 1.60, 0.96], l: [-0.19, 1.44, -0.52], fov: 54, roll: -0.03, y: 940 },
    { t: C.n1 - 0.26, p: [-0.17, 1.58, 0.86], l: [-0.19, 1.44, -0.52], fov: 53, roll: -0.01, y: 940 },
    { t: C.n1 + 0.08, p: [-0.46, 1.58, 1.24], l: [-0.55, 1.42, -0.45], fov: 54, roll: -0.05, y: 880 },
    { t: C.n1 + 0.22, p: [-0.44, 1.58, 1.20], l: [-0.54, 1.42, -0.45], fov: 54, roll: -0.04, y: 880 },
    { t: C.n2 + 0.10, p: [0.36, 1.56, 1.14], l: [0.46, 1.32, -0.6], fov: 54, roll: 0.0, y: 860 },
    { t: C.n2 + 0.22, p: [0.40, 1.56, 1.10], l: [0.48, 1.32, -0.6], fov: 54, roll: 0.01, y: 860 },
    { t: C.n3 + 0.12, p: [0.82, 1.46, 1.02], l: [0.92, 1.24, -0.45], fov: 54, roll: 0.05, y: 830 },
    { t: 25.52, p: [0.80, 1.44, 0.94], l: [0.92, 1.24, -0.45], fov: 53, roll: 0.04, y: 830 },
    // the friend, then the asks: calm, the texts must be easy to read
    { t: C.dost + 0.08, p: [-1.20, 1.52, 1.72], l: [-1.36, 1.24, -0.35], fov: 57, roll: 0.02, y: 915 },
    { t: 28.40, p: [-1.24, 1.50, 1.58], l: [-1.35, 1.24, -0.35], fov: 56, roll: 0.0, y: 950 },
    { t: C.kal + 0.10, p: [-0.02, 1.64, 1.22], l: [-0.16, 1.36, -0.4], fov: 56, roll: -0.02, y: 1120 },
    { t: C.aur - 0.22, p: [-0.06, 1.61, 1.04], l: [-0.16, 1.36, -0.4], fov: 55, roll: 0.0, y: 1130 },
    { t: C.comment + 0.14, p: [0.07, 1.68, 2.62], l: [0.05, 1.28, -0.35], fov: 61, roll: 0.0, y: 1150 },
    { t: C.stop + 0.2, p: [0.05, 1.62, 2.44], l: [0.05, 1.28, -0.35], fov: 61, roll: 0.0, y: 1150 },
  ], { W, H, drift: 0.006, smooth: 2, shake: [{ t: C.phuss, amp: 0.02, dur: 0.6 }, { t: C.kaamp, amp: 0.008, dur: 0.5 }, { t: C.pressure, amp: 0.014, dur: 0.7 }, { t: C.aur, amp: 0.008, dur: 0.5 }] });

  const stage = (t) => { const q = power(t), g = k.ck.group, L = k.ck.lid;
    const at = ckAt(t); g.position.set(at[0] + Math.sin(t * 61) * 0.0028 * q, at[1], at[2] + Math.sin(t * 47 + 1) * 0.0022 * q); g.rotation.set(Math.sin(t * 43) * 0.010 * q, Math.sin(t * 5.3) * 0.02 * q, Math.sin(t * 53 + 2) * 0.014 * q);
    const hop = Math.abs(Math.sin(t * 27)) * q; L.position.y = 0.2 + 0.006 * hop + 0.007 * ramp(t, C.kaamp, 0.2) * hop; L.rotation.set(Math.sin(t * 57) * 0.014 * q, 0, Math.sin(t * 49 + 1) * 0.022 * q);
    k.ck.whistle.position.y = 0.083 + 0.012 * tug(t); k.ck.whistle.rotation.set(Math.sin(t * 71) * 0.05 * q, 0, Math.sin(t * 67 + 1) * 0.06 * q); k.ck.bulge(0.25 + 0.75 * ramp(t, C.phoolne - 0.2, 0.7) + 0.05 * Math.sin(t * 31), t);
    const off = ramp(t, C.gas - 0.04, 0.26), before = t > C.jaam + 0.45 ? 1 : 0; k.knob.rotation.z = before ? (1 - off) * Math.PI / 2 : 0; k.setFlame(before ? 1 - ramp(t, C.gas + 0.1, 0.25) : 0, t); // frame 0 is after the gas went off; the knob move is shown on its word
    const slide = 1 - ramp(t, C.tumne - 0.05, 0.3) + ramp(t, C.band - 0.02, 0.22); arm.visible = t > C.tumne - 0.1 && t < C.band + 0.25; arm.position.set(0.332 + slide * 0.22, 0.903 - slide * 0.2, 0.305); arm.userData.roll = (1 - off) * -0.25;
    k.ladles.forEach((l, i) => { l.rotation.z = Math.sin(t * 6 + i) * 0.05; });
    const jet = (j, s, d, len) => { j.group.position.set(at[0] + s * 0.165, at[1] + 0.203, at[2] + 0.05); j.group.rotation.z = -s * (1.28 + Math.sin(t * 7) * 0.05); j.group.scale.set(0.8, len, 1); j.density = d; };
    const big = ramp(t, C.phuss - 0.05, 0.15) * (1 - 0.35 * ramp(t, 8.3, 0.5)) * (1 - 0.5 * ramp(t, C.neta, 0.5) + 0.7 * ramp(t, C.pressure - 0.1, 0.3) - 0.5 * ramp(t, C.tum + 0.2, 0.5) + 0.35 * ramp(t, C.aur, 0.4)), swell = ramp(t, C.phoolne, 0.4); const calm = ASK(t) ? 0.45 : 1; jet(k.jetL, -1, (0.36 + 0.3 * swell + 0.6 * big) * calm, (0.7 + 0.5 * big) * (ASK(t) ? 0.6 : 1)); jet(k.jetR, 1, (0.5 + 0.5 * big) * calm, (0.65 + 0.4 * big) * (ASK(t) ? 0.6 : 1)); k.cloud.density = 0.12 + 0.18 * big; k.cloud.group.position.set(at[0] + 0.1, at[1] + 0.373, at[2] - 0.28); rest(t, at); };

  const cv = document.createElement('canvas'); cv.width = W * Q; cv.height = H * Q; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null; w.r.shadowMap.autoUpdate = false;
  const HEADS = [[() => face, 0, 34], [(t) => [NXa(t), 1.47, NZ], seenN], [(t) => [DXa(t), 1.33, DZ2], (t) => inn(t, C.dadi - 0.4, C.kitchen - 0.1) || GROUP(t)], [(t) => [bx(t), by(t) + 1.07, BZ], (t) => inn(t, swapA, swapB) || GROUP(t)], [() => [RX, 1.46, -0.5], (t) => inn(t, C.dost, C.kal - 0.1)]];
  return (ctx, t, opts = {}, timeline = null) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; // frame 0 is the first impression: no motion blur
      rig.expose(t, (tt) => { stage(tt); if (first) { w.r.shadowMap.needsUpdate = true; w.draw(tt); first = false; } else w.shoot(true); }, g2); stage(t); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); const out = [];
    for (const [at, ok] of HEADS) { if (typeof ok === 'function' ? !ok(t) : inn(t, C.dost - 0.15, C.kal - 0.42)) continue; v.set(...at(t)); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); }
    return out;
  };
}
