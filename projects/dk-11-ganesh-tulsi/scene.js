// dk-11 in 3D, one flying camera (RULES 8.0d). So far: frame 0, the hook in the home mandir. The Ganga bank comes after the OK.
import { World, THREE, mandir, SEAT } from '../../js/world3d/mandir.js';
import { Actor } from '../../js/world3d/vaigai.js';
import { Rig } from '../../js/world3d/camera.js';
import { drawCharacter, pose } from '../../js/draw/character.js';
import { notHere } from '../../js/draw/tulsi.js';

const W = 1080, H = 1920, M = 1.57; // metres of 100 drawing units
export async function build(p) {
  const w = new World(W, H, { mood: 'indoorWarm', env: 'day', exposure: 0.96, bloom: 0.42, vignette: 0.42, dof: { aperture: 0.26, max: 14 }, ...(p.series.cinema || {}) }), set = mandir(w), who = (id) => p.characters.find((c) => c.id === id);
  const draw = (id, act, m = M) => (g, t, a) => { const { fx, ...q } = act(t), po = pose({ t, view: 'front', ...q }); po.fx = fx || {}; po.lt = 99; drawCharacter(g, who(id), po, { x: a.ax, y: a.ay, height: m * a.ppm, shadow: false }); };
  const gan = new Actor(w, { cw: 1500, ch: 1500, ppm: 1000, ay: 1440, shadow: [0.5, 0.2], mood: 'indoorWarm' }, draw('c_ganesh', (t) => ({ arm: 'abhay', expr: 'happy', lookX: -1.1, blink: Math.max(0, 1 - Math.abs(t - 2.2) * 9), fx: { noDesk: 1, broken: 1, noMouse: 1, modak: 1 } }), 1.12));
  const bh = new Actor(w, { cw: 1500, ch: 1500, ppm: 800, ax: 560, mood: 'indoorWarm' }, draw('c_bhakt', (t) => ({ view: 'three', facing: 1, arm: 'offer', held: 'tulsi', expr: 'scared', lookX: 1.2, lookY: 0.9 })));
  const B0 = [-0.7, 0, 0.02], TIP = [B0[0] + 0.615, 1.09, B0[2]];
  const rig = new Rig(w, [
    { t: 0, p: [-0.02, 1.32, 3.35], l: [-0.06, 1.36, -0.4], fov: 52, y: 985, focus: 3.4 },
    { t: 3, p: [0.05, 1.28, 2.75], l: [-0.02, 1.33, -0.4], fov: 52, y: 985, focus: 2.8 }], { drift: 0.008, smooth: 2 });
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null;
  const at = (q) => { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); return { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }; };
  return (ctx, t) => {
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; w.t = t;
      rig.expose(t, () => { if (first) { set.update(t); gan.pose(t, { x: SEAT[0], y: SEAT[1], z: SEAT[2] }); bh.pose(t, { x: B0[0], y: 0, z: B0[2] }); first = false; } gan.face(); bh.face(); w.shoot(); }, g2);
      const k = at(TIP); notHere(g2, k.x, k.y, 66, 0.96, t); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height);
    return [[B0[0], 1.5, B0[2]], [SEAT[0], 1.7, SEAT[2]]].map(at);
  };
}
