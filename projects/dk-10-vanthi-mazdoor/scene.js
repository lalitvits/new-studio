// dk-10 in 3D: the embankment on the flooded Vaigai, one flying camera (RULES 8.0d). So far: frame 0, the hook set-up.
import { World, THREE, vaigai, Actor, ground } from '../../js/world3d/vaigai.js';
import { Rig } from '../../js/world3d/camera.js';
import { drawCharacter, pose } from '../../js/draw/character.js';
import { mounted } from '../../js/draw/madurai.js';
import { WaterRain, WaterSplash } from '../../js/fx/index.js';

const W = 1080, H = 1920, M = 1.57; // metres of 100 drawing units
export async function build(p) {
  const w = new World(W, H, { mood: 'day', env: 'day', exposure: 1, bloom: 0.5, vignette: 0.5, dof: { aperture: 0.3, max: 16 }, ...(p.series.cinema || {}) }), set = vaigai(w), who = (id) => p.characters.find((c) => c.id === id);
  const draw = (id, act) => (g, t, a) => { const po = pose({ view: 'three', t, ...act(t) }); drawCharacter(g, who(id), po, { x: a.ax, y: a.ay, height: M * a.ppm, shadow: false }); };
  const shram = new Actor(w, { cw: 900, ch: 1720, ppm: 640 }, draw('c_shramik', (t) => ({ arm: 'carry', held: 'basket', expr: 'tender', step: 0.7, facing: 1, lookX: 0.4 })));
  const raja = new Actor(w, { cw: 1560, ch: 1700, ppm: 480, shadow: [1.15, 0.4] }, (g, t, a) => { const c = who('c_raja'), po = pose({ view: 'three', t, expr: 'stern', arm: 'strike', held: 'reins', swing: 0, lookX: 1.4, lookY: 1.2 }); po.facing = 1; mounted(g, c, t, { x: a.ax, y: a.ay, height: M * a.ppm, wind: 0.5 }, (q, o) => drawCharacter(q, c, po, o)); });
  const crew = [['#8a5a3a', '#e6d9bd', '#c9b48a', '#3a5a6a'], ['#a06c48', '#d8c9a4', '#a83a2a', '#6a3a1a'], ['#7a4c30', '#efe4c8', '#e0c070', '#7a2a1a'], ['#93613f', '#d9d2b8', '#4f7f78', '#8a5a1a'], ['#a8704a', '#e9dcbd', '#b5562a', '#5a3a1a']].map(([skin, pants, cloth, accent], i) => ({ ...who('c_shramik'), id: 'crew' + i, skin, pants, cloth, accent, height: 0.86 + (i % 3) * 0.03, accessory: 'shramik+mustache' }));
  const men = [[-0.95, -4.6, 1], [0.75, -5.6, -1], [-0.2, -9.6, 1], [0.9, -11.5, -1], [-0.8, -14, 1]].map(([x, z, f], i) => { const a = new Actor(w, { cw: 560, ch: 960, ppm: 340 }, (g, t, q) => drawCharacter(g, crew[i], pose({ view: 'three', t: t + i, facing: f, expr: 'scared', arm: i % 2 ? 'carry' : 'lift', held: 'basket', step: Math.sin(t * 5 + i * 2) }), { x: q.ax, y: q.ay, height: M * q.ppm, shadow: false })); a.at = [x, z]; return a; });
  const S0 = [0.74, 0, 0.95], R0 = [-0.62, 0, 0.1];
  const rig = new Rig(w, [
    { t: 0, p: [-0.34, 0.62, 4.2], l: [0.05, 1.55, 0.2], fov: 59, roll: -0.045, y: 1060, focus: 3.0 },
    { t: 3, p: [0.2, 0.9, 3.4], l: [-0.02, 1.55, 0.2], fov: 60, roll: 0, y: 1010, focus: 2.6 }], { drift: 0.01, smooth: 2 });
  const stage = (t) => { set.update(t, 0, 0); shram.pose(t, { x: S0[0], y: ground(S0[0], S0[2]), z: S0[2] }); raja.pose(t, { x: R0[0], y: ground(R0[0], R0[2]), z: R0[2] }); men.forEach((m) => m.pose(t, { x: m.at[0], y: ground(...m.at), z: m.at[1] })); };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null;
  const faces = () => { set.face(); shram.face(); raja.face(); men.forEach((m) => m.face()); };
  return (ctx, t) => {
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; w.t = t; rig.expose(t, () => { if (first) { stage(t); first = false; } faces(); w.shoot(); }, g2);
      WaterRain(g2, { x: 0, y: 0, w: W, h: H, k: 0.4, slant: 0.18, seed: 3, alpha: 0.6, t }); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return [[S0[0], 1.5, S0[2]], [R0[0], 2.4, R0[2]]].map((q) => { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); return { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }; });
  };
}
