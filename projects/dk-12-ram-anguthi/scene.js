// dk-12 in 3D, one flying camera per place (RULES 8.0d, camera_plan.md). So far: frame 0, the hook in Patal lok. Ayodhya and the dive come after the OK.
import { World, THREE, patal } from '../../js/world3d/patal.js';
import { Actor } from '../../js/world3d/vaigai.js';
import { Rig } from '../../js/world3d/camera.js';
import { drawCharacter, pose } from '../../js/draw/character.js';

const W = 1080, H = 1920, M = 1.57; // metres of 100 drawing units
export async function build(p) {
  await document.fonts.load('900 40px "DK Deva"', 'राम');
  const w = new World(W, H, { mood: 'indoorWarm', env: 'day', envIntensity: 0.55, exposure: 1, bloom: 0.4, vignette: 0.45, dof: { aperture: 0.2, max: 12 }, ...(p.series.cinema || {}) }), set = patal(w), who = (id) => p.characters.find((c) => c.id === id);
  const han = new Actor(w, { cw: 1700, ch: 1900, ppm: 860, ax: 800, ay: 1840, mood: 'indoorWarm', shadow: [0.5, 0.24] }, (g, t, a) => { const po = pose({ t, view: 'three', facing: 1, arm: 'give', expr: 'wonder', talk: 0.5, browPop: 3, lookX: 1.1, tilt: -1.8 }); po.fx = { palmRing: 1, aura: 0.28, wind: 0.5 }; po.lt = 99; drawCharacter(g, who('c_hanuman'), po, { x: a.ax, y: a.ay, height: M * a.ppm, shadow: false }); });
  const B = [-0.36, 0, 0.3];
  const rig = new Rig(w, [
    { t: 0, p: [0.1, 0.72, 3.75], l: [0.1, 1.42, 0], fov: 55, y: 930, focus: 3.5 },
    { t: 3, p: [0.02, 0.85, 3.1], l: [0.04, 1.46, 0], fov: 55, y: 900, focus: 2.9 }], { drift: 0.008, smooth: 2 });
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null;
  const at = (q) => { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); return { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }; };
  return (ctx, t) => {
    if (last !== t) { last = t; let first = true; rig.smooth = t < 0.02 ? 0 : 2; w.t = t; rig.expose(t, () => { if (first) { set.update(t); han.pose(t, { x: B[0], y: 0, z: B[2] }); first = false; } han.face(); w.shoot(); }, g2); }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); return [at([B[0], 1.62, B[2]])];
  };
}
