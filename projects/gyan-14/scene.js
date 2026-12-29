// Gyan #14, hook in a real 3D kitchen (0 to 10.4 s) with a flying camera. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (QA).
// One scene, one continuous camera: scream -> whistle -> knob -> rubber ring -> steam -> lid -> whole kitchen. Every arrival lands on its spoken word (C).
import { World, THREE } from '../../js/world3d/set.js';
import { Rig } from '../../js/world3d/camera.js';
import { kitchen3d } from '../../js/world3d/kitchen.js';
import { limb, hand, across } from '../../js/draw/real.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d);
export const C = { seeti: 2.44, jaam: 3.02, tumne: 3.99, gas: 4.54, band: 4.82, rubber: 5.4, phoolne: 6.18, phuss: 6.86, dhakkan: 8.6, kaamp: 8.98, end: 10.38 }; // real word times (voice.clock)

export async function build(p) {
  const w = new World(W, H, { mood: 'indoorWarm', env: 'indoorWarm', exposure: 0.95, dof: { aperture: 0.62, max: 24 }, ...(p.series.cinema || {}) }), k = kitchen3d(w), S = w.scene;
  const tum = p.characters.find((x) => x.id === 'c_tum'), TX = -0.2, TZ = -0.52, face = [TX, 1.5, TZ], WH = [0, 1.385, 0], KN = [0.24, 0.944, 0.25], RB = [-0.17, 1.248, 0.03];
  // how hard the cooker shakes: always a little, more with the pressure, hard on "kaamp"
  const power = (t) => 0.35 + 0.25 * ramp(t, C.phoolne, 0.8) + 0.55 * ramp(t, C.kaamp - 0.1, 0.25);
  w.person(tum, TX, 0, TZ, (t) => { const back = ramp(t, C.phuss, 0.5) * (1 - ramp(t, C.dhakkan, 0.6)), knob = t > C.tumne - 0.1 && t < C.rubber;
    return { expr: t < C.seeti - 0.3 || (t > C.phuss && t < C.phuss + 0.7) || t > C.kaamp ? 'scream' : 'scared', arm: t < C.seeti - 0.3 || t > C.kaamp - 0.1 ? 'head' : knob ? 'down' : 'throat', facing: 1, lookX: 0.5, lookY: 0.7,
      blink: t > 2.2 && t < C.kaamp && (t * 0.37 + 0.4) % 1 < 0.04 ? 1 : 0, lean: Math.sin(t * 1.7) * 0.25, tilt: Math.sin(t * 2.3) * 0.5 + (t < 1.6 ? Math.sin(t * 17) * 0.35 : 0), dx: Math.sin(t * 19) * 0.003 - back * 0.12, dz: -back * 0.14 }; }, 0xfff2e2);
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
    { t: C.end + 1, p: [0.0, 1.70, 1.95], l: [-0.06, 1.20, -0.3], fov: 62, y: 1000, focus: 2.0 },
  ], { drift: 0.006, smooth: 2, shake: [{ t: C.phuss, amp: 0.02, dur: 0.6 }, { t: C.kaamp, amp: 0.008, dur: 0.5 }] });

  const stage = (t) => { const q = power(t), g = k.ck.group, L = k.ck.lid;
    g.position.x = Math.sin(t * 61) * 0.0028 * q; g.position.z = Math.sin(t * 47 + 1) * 0.0022 * q; g.rotation.set(Math.sin(t * 43) * 0.010 * q, Math.sin(t * 5.3) * 0.02 * q, Math.sin(t * 53 + 2) * 0.014 * q);
    const hop = Math.abs(Math.sin(t * 27)) * q; L.position.y = 0.2 + 0.006 * hop + 0.007 * ramp(t, C.kaamp, 0.2) * hop; L.rotation.set(Math.sin(t * 57) * 0.014 * q, 0, Math.sin(t * 49 + 1) * 0.022 * q);
    k.ck.whistle.rotation.set(Math.sin(t * 71) * 0.05 * q, 0, Math.sin(t * 67 + 1) * 0.06 * q); k.ck.bulge(0.25 + 0.75 * ramp(t, C.phoolne - 0.2, 0.7) + 0.05 * Math.sin(t * 31), t);
    const off = ramp(t, C.gas - 0.04, 0.26), before = t > C.jaam + 0.45 ? 1 : 0; k.knob.rotation.z = before ? (1 - off) * Math.PI / 2 : 0; k.setFlame(before ? 1 - ramp(t, C.gas + 0.1, 0.25) : 0, t); // frame 0 is after the gas went off; the knob move is shown on its word
    const slide = 1 - ramp(t, C.tumne - 0.05, 0.3) + ramp(t, C.band - 0.02, 0.22); arm.visible = t > C.tumne - 0.1 && t < C.band + 0.25; arm.position.set(0.332 + slide * 0.22, 0.903 - slide * 0.2, 0.305); arm.userData.roll = (1 - off) * -0.25;
    k.ladles.forEach((l, i) => { l.rotation.z = Math.sin(t * 6 + i) * 0.05; });
    const jet = (j, s, d, len) => { j.group.position.set(s * 0.165, 1.25, 0.05); j.group.rotation.z = -s * (1.28 + Math.sin(t * 7) * 0.05); j.group.scale.set(0.8, len, 1); j.density = d; };
    const big = ramp(t, C.phuss - 0.05, 0.15) * (1 - 0.35 * ramp(t, 8.3, 0.5)), swell = ramp(t, C.phoolne, 0.4); jet(k.jetL, -1, 0.36 + 0.3 * swell + 0.6 * big, 0.7 + 0.5 * big); jet(k.jetR, 1, 0.5 + 0.5 * big, 0.65 + 0.4 * big); k.cloud.density = 0.12 + 0.18 * big; k.cloud.group.position.set(0.1, 1.42, -0.28); };

  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null; w.r.shadowMap.autoUpdate = false;
  return (ctx, t) => {
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; // frame 0 is the first impression: no motion blur
      rig.expose(t, (tt) => { stage(tt); if (first) { w.r.shadowMap.needsUpdate = true; w.draw(tt); first = false; } else w.shoot(true); }, g2); stage(t); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); v.set(...face); const d = v.distanceTo(w.cam.position); v.project(w.cam); return v.z < 1 ? [{ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }] : [];
  };
}
