// dk-10 in 3D: the flooded Vaigai at Madurai, one flying camera per place (RULES 8.0d, camera_plan.md). build(project) returns draw(ctx, t, opts) -> heads on screen.
// Every moment comes from the word clock: at(line, word) = the second that word starts.
import { World, THREE, vaigai, Actor, ground, shivling, tex } from '../../js/world3d/vaigai.js';
import { Rig, follow } from '../../js/world3d/camera.js';
import { drawCharacter, pose } from '../../js/draw/character.js';
import { mounted, mudBasket } from '../../js/draw/madurai.js';
import { WaterRain, WaterSplash } from '../../js/fx/index.js';

const W = 1080, H = 1920, M = 1.57; // metres of 100 drawing units
const cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d), R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export async function build(p) {
  const L = p.script.lines.map((l) => l.text.split(/\s+/).length), at = (l, k = 0) => { let i = k; for (let q = 0; q < l; q++) i += L[q]; return p.voice.clock[i]?.t ?? 999; };
  const HIT = at(0, 7) + 0.05, HIT2 = at(7, 5) + 0.02, POUR = at(8, 4) - 0.05, STILL = at(8, 7), GONE = at(8, 11) + 0.12, DEV = at(9, 3), KNEEL = at(10, 3), MAZ = at(11, 5);
  const w = new World(W, H, { mood: 'day', env: 'day', exposure: 1, bloom: 0.5, vignette: 0.5, dof: { aperture: 0.3, max: 16 }, ...(p.series.cinema || {}) }), set = vaigai(w), S = w.scene, who = (id) => p.characters.find((c) => c.id === id);
  let talk = 0; const G = (x, z, c = 1) => ground(x, z, c);
  // an actor whose pose for this moment is set by the flight: act = {expr, arm, held ...}
  const person = (c, o, size = M) => { const a = new Actor(w, o, (g, t, q) => { const { kneel = 0, ...act } = a.act || {}, po = pose({ view: 'three', t: t + (a.ph || 0), ...act }), u = size * q.ppm * (c.height || 1) / 100;
      if (!kneel) return drawCharacter(g, c, po, { x: q.ax, y: q.ay, height: size * q.ppm, shadow: false });
      g.save(); g.beginPath(); g.rect(0, 0, q.c.width, q.ay + 1); g.clip(); drawCharacter(g, c, po, { x: q.ax, y: q.ay + kneel * 27 * u, height: size * q.ppm, shadow: false }); g.restore(); // on his knees: the shins lie behind him, the cloth spreads on the earth
      if (kneel > 0.25) { const k = sm((kneel - 0.25) / 0.75), P = new Path2D(), X = q.ax, Y = q.ay, b = mix(13, 20, k); P.moveTo(X - 12.6 * u, Y - 27 * u); P.bezierCurveTo(X - 15 * u, Y - 18 * u, X - (b + 1) * u, Y - 11 * u, X - b * u, Y - 2.5 * u); P.quadraticCurveTo(X - (b - 1) * u, Y + 1.4 * u, X - (b - 5) * u, Y + 1.2 * u); P.quadraticCurveTo(X, Y - 0.6 * u, X + (b - 5) * u, Y + 1.2 * u); P.quadraticCurveTo(X + (b - 1) * u, Y + 1.4 * u, X + b * u, Y - 2.5 * u); P.bezierCurveTo(X + (b + 1) * u, Y - 11 * u, X + 15 * u, Y - 18 * u, X + 12.6 * u, Y - 27 * u); P.closePath();
        const gr = g.createLinearGradient(X - b * u, 0, X + b * u, 0); gr.addColorStop(0, '#a8324a'); gr.addColorStop(0.5, c.pants); gr.addColorStop(1, '#4c0d17'); g.fillStyle = gr; g.fill(P); g.save(); g.clip(P); for (let i = -9; i <= 9; i++) { g.strokeStyle = i % 2 ? 'rgba(50,6,14,0.55)' : 'rgba(230,130,130,0.4)'; g.lineWidth = 0.7 * u; g.beginPath(); g.moveTo(X + i * 1.3 * u, Y - 28 * u); g.quadraticCurveTo(X + i * 1.9 * u, Y - 10 * u, X + i * 2.2 * u, Y + 2 * u); g.stroke(); }
        for (const s of [-1, 1]) { const h = g.createRadialGradient(X + s * 9 * u, Y - 8 * u, 0, X + s * 9 * u, Y - 8 * u, 9 * u); h.addColorStop(0, 'rgba(255,190,180,0.32)'); h.addColorStop(1, 'rgba(255,190,180,0)'); g.fillStyle = h; g.fillRect(X - 30 * u, Y - 30 * u, 60 * u, 34 * u); } g.strokeStyle = c.accent; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(X - (b + 0.5) * u, Y - 2.4 * u); g.quadraticCurveTo(X - (b - 3) * u, Y - 0.6 * u, X, Y - 2 * u); g.quadraticCurveTo(X + (b - 3) * u, Y - 0.6 * u, X + (b + 0.5) * u, Y - 2.4 * u); g.stroke(); g.restore(); g.strokeStyle = '#33080f'; g.lineWidth = 0.4 * u; g.stroke(P); } });
    a.act = {}; return a; };
  const go = (a, t, x, z, act, o = {}) => { a.act = act; a.on = true; a.pose(t, { x, y: G(x, z, o.closed ?? 1) + (o.dy || 0), z, ...o }); };

  const shram = person(who('c_shramik'), { cw: 1160, ch: 1780, ppm: 640, ax: 580 });
  const raja = new Actor(w, { cw: 1560, ch: 1700, ppm: 480, shadow: [1.15, 0.4] }, (g, t, a) => { const c = who('c_raja'), po = pose({ view: 'three', t, lookX: 1.4, lookY: 1.2, ...a.act }); po.facing = 1; mounted(g, c, t, { x: a.ax, y: a.ay, height: M * a.ppm, wind: 0.5, rear: a.rear || 0 }, (q, o) => drawCharacter(q, c, po, o)); });
  const rajaF = person(who('c_raja'), { cw: 900, ch: 1500, ppm: 560 }), amma = person(who('c_vanthi'), { cw: 1000, ch: 1360, ppm: 760 });
  const looks = [['#8a5a3a', '#e6d9bd', '#c9b48a', '#3a5a6a'], ['#a06c48', '#d8c9a4', '#a83a2a', '#6a3a1a'], ['#7a4c30', '#efe4c8', '#e0c070', '#7a2a1a'], ['#93613f', '#d9d2b8', '#4f7f78', '#8a5a1a'], ['#a8704a', '#e9dcbd', '#b5562a', '#5a3a1a']];
  const men = looks.map(([skin, pants, cloth, accent], i) => { const a = person({ ...who('c_shramik'), id: 'crew' + i, skin, pants, cloth, accent, height: 0.86 + (i % 3) * 0.03, accessory: i === 2 ? 'shramik' : 'shramik+mustache' }, { cw: 900, ch: 1240, ppm: 460 }); a.ph = i * 1.7; return a; });
  const M2 = 8.4, sky = person(who('c_shiv'), { cw: 1260, ch: 2760, ppm: 200, ax: 560, ay: 2700, shadow: [0.001, 0.001] }, M2), skyMan = person(who('c_shramik'), { cw: 1260, ch: 2760, ppm: 200, ax: 560, ay: 2700, shadow: [0.001, 0.001] }, M2);
  const tokri = new Actor(w, { cw: 620, ch: 560, ppm: 900, ay: 420, shadow: [0.3, 0.14] }, (g, t, a) => { g.save(); g.translate(a.ax, a.ay - 10); g.scale(M * 0.92 * a.ppm / 100, M * 0.92 * a.ppm / 100); g.translate(0, -7); g.rotate(a.tilt || 0); mudBasket(g, 0, 7, t, 1, a.full || 0); g.restore(); });
  const lingT = tex(520, 620, (g, a, b) => shivling(g, a, b)), ling = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.74).translate(0, 0.37, 0), w.flat({ map: lingT, transparent: true, alphaTest: 0.4 })), LG = [-5.62, -4.55]; ling.position.set(LG[0], G(...LG) - 0.02, LG[1]); S.add(ling);
  const flame = w.glow(LG[0] + 0.215, G(...LG) + 0.235, LG[1] + 0.08, 0.3, 0xffb347, 0.9), spark = w.glow(0, 0, 0, 1, 0xfff0c0, 0), blue = w.glow(0, 0, 0, 1, 0x7cc4ff, 0), leafG = w.glow(0, 0, 0, 1, 0xffd27a, 0), halo = w.glow(0, 0, 0, 1, 0xffb14e, 0), halo2 = w.glow(0, 0, 0, 1, 0x9fd0ff, 0);
  for (const h of [halo, halo2]) h.renderOrder = -5; for (const h of [spark, blue]) h.material.depthTest = false; for (const h of [flame, spark, blue, leafG, halo, halo2]) h.material.fog = false;
  // the light he leaves behind: a soft shaft from the basket to the sky
  const shaftT = tex(256, 512, (g, a, b) => { const q = g.createLinearGradient(0, 0, a, 0); for (const [k, o] of [[0, 0], [0.3, 0.25], [0.5, 0.95], [0.7, 0.25], [1, 0]]) q.addColorStop(k, `rgba(255,255,255,${o})`); g.fillStyle = q; g.fillRect(0, 0, a, b); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, b); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.25, 'rgba(0,0,0,0.7)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = v; g.fillRect(0, 0, a, b); });
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: shaftT, color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })); S.add(shaft);
  const raysT = tex(512, 512, (g, a) => { g.translate(a / 2, a / 2); for (let i = 0; i < 22; i++) { const an = i / 22 * 6.283 + R(i) * 0.12, wd = 0.05 + R(i + 4) * 0.07, q = g.createRadialGradient(0, 0, 20, 0, 0, a / 2); q.addColorStop(0, 'rgba(255,255,255,0.9)'); q.addColorStop(0.5, 'rgba(255,255,255,0.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, a / 2, an - wd, an + wd); g.closePath(); g.fill(); } });
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: raysT, color: 0xffd48a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); rays.renderOrder = -6; S.add(rays);
  const puff = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.1), new THREE.MeshBasicMaterial({ map: set.clouds[i % 3], color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = 6; S.add(m); return m; }); // golden clouds at his feet
  const SK = [0.4, 1.9, -17]; // Mahadev over the temples
  const clod = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.034, 0), new THREE.MeshStandardMaterial({ color: '#8a5a38', roughness: 1, flatShading: true }), 240), Q = new THREE.Object3D(); clod.castShadow = true; clod.frustumCulled = false; S.add(clod);

  // ---------- the flights ----------
  const F = [], fly = (from, keys, stage, o = {}) => F.push({ from, rig: new Rig(w, keys, { drift: 0.01, smooth: 2, ...o }), stage, rain: o.rain || 0 });
  const S0 = [0.74, 0.95], R0 = [-0.62, 0.1], crew0 = [[-0.75, -3.4, 1], [0.6, -4.6, -1], [-0.35, -6.6, 1], [0.7, -8.6, -1], [-0.6, -11, 1]];
  const crew = (t, hurt, closed = 0) => men.forEach((m, i) => { const [x, z, f] = crew0[i], h = ramp(t, hurt + i * 0.045, 0.12); go(m, t, x, z, h > 0.5 ? { arm: 'back', expr: 'pain', facing: f, talk: 0.55 + 0.3 * Math.sin(t * 7 + i) } : { arm: i % 2 ? 'carry' : 'lift', held: 'basket', expr: 'scared', facing: f, step: Math.sin(t * 5 + i * 2) * 0.7 }, { closed, roll: h * f * 0.13 + h * Math.sin(t * 8 + i) * 0.015 }); });
  const kingOn = (t, hit, x, z, closed = 0) => { const sw = sm((t - hit + 0.16) / 0.16), h = t > hit + 0.2; raja.act = h ? { arm: 'back', expr: 'pain', talk: 0.8 + 0.2 * Math.sin(t * 7), tilt: Math.sin(t * 5) * 0.8 } : { expr: 'stern', arm: 'strike', held: 'reins', swing: t < hit - 0.16 ? -0.0 : sw, tilt: 0 }; raja.rear = t > hit && t < hit + 0.9 ? Math.sin((t - hit) / 0.9 * Math.PI) * 0.12 : 0; raja.on = true; raja.pose(t, { x, y: G(x, z, closed), z, roll: h ? 0.03 + Math.sin(t * 9) * 0.012 : 0 }); };

  // 1. the hook: the blow, the king's pain, everybody's pain, and the calm smile
  fly(0, [
    { t: 0, p: [-0.34, 0.62, 4.2], l: [0.05, 1.55, 0.2], fov: 59, roll: -0.045, y: 1060, focus: 3.4 },
    { t: HIT - 0.75, p: [0.12, 1.0, 3.7], l: [0.16, 1.62, 0.3], fov: 56, roll: -0.01, y: 1000, focus: 2.9 },
    { t: HIT, p: [0.24, 1.12, 3.35], l: [0.28, 1.6, 0.3], fov: 56, roll: 0.02, y: 980, focus: 2.4 },
    { t: HIT + 0.32, p: [0.12, 1.3, 4.3], l: [0.04, 1.6, 0.2], fov: 62, roll: 0.05, y: 980, focus: 3.6, ease: 'out' }, // the blow throws the camera back
    { t: at(0, 10) + 0.05, p: [-0.42, 1.85, 2.35], l: [-0.6, 2.02, 0.1], fov: 48, roll: -0.03, y: 960 },
    { t: at(1, 0) - 0.1, p: [-0.5, 1.9, 2.05], l: [-0.62, 2.04, 0.1], fov: 47, roll: 0, y: 960 },
    { t: at(1, 1) - 0.05, p: [1.75, 1.75, 0.0], l: [0.05, 1.0, -5], fov: 54, roll: -0.05, y: 960 },
    { t: at(1, 4) - 0.25, p: [1.45, 1.4, -1.5], l: [0.0, 1.0, -6], fov: 48, roll: 0, y: 960 },
    { t: at(1, 6) - 0.05, p: [1.9, 1.35, 2.75], l: [0.76, 1.36, 0.95], fov: 44, roll: 0.03, y: 860 },
    { t: at(2, 0), p: [1.7, 1.38, 2.5], l: [0.77, 1.38, 0.95], fov: 41, y: 850 }],
  (t) => { set.update(t, 0, 0); go(shram, t, ...S0, { arm: 'carry', held: 'basket', expr: t < at(1, 4) ? 'tender' : 'serene', step: 0.7, facing: 1, lookX: t < at(1, 4) ? 0.4 : 0.9 }, { closed: 0, roll: t > HIT ? Math.exp(-(t - HIT) * 6) * -0.03 : 0 }); kingOn(t, HIT, ...R0); crew(t, HIT + 0.05); },
  { rain: 0.4, shake: [{ t: HIT, amp: 0.05, dur: 0.5 }] });

  // 2. the flood and the order
  const walk = [[-0.5, -10.2], [0.5, -11.6], [-0.35, -13.4], [0.45, -15.2], [-0.4, -9.0]];
  fly(at(2, 0) - 0.06, [
    { t: at(2, 0) - 0.06, p: [7.5, 0.35, 10], l: [6.2, 3.2, -40], fov: 66, roll: 0.05, y: 1050, focus: 14 },
    { t: at(2, 2) - 0.3, p: [4.2, 0.75, 0.6], l: [3.4, 4.2, -40], fov: 62, roll: -0.03, y: 1050, focus: 14 },
    { t: at(2, 2) + 0.18, p: [1.9, 1.5, -4.6], l: [-0.4, -0.35, -7.7], fov: 58, roll: 0.03, y: 940 },
    { t: at(2, 4) - 0.12, p: [1.7, 1.35, -4.9], l: [-0.6, -0.4, -7.7], fov: 56, y: 940 },
    { t: at(2, 5), p: [1.25, 1.2, -0.35], l: [-0.42, 1.75, -3.4], fov: 50, roll: -0.03, y: 900 },
    { t: at(2, 8) - 0.1, p: [1.0, 1.3, -0.55], l: [-0.4, 1.85, -3.4], fov: 46, y: 890 },
    { t: at(2, 9), p: [0.55, 2.35, -4.9], l: [0, 0.75, -11], fov: 50, roll: 0.02, y: 960 },
    { t: at(2, 13), p: [0.35, 1.8, -5.4], l: [0.05, 0.75, -11], fov: 48, y: 950 },
    { t: at(3, 0), p: [0.8, 1.35, -5.0], l: [-0.1, 0.2, -8.2], fov: 52, y: 930 }],
  (t) => { set.update(t, 0, 0); raja.act = { expr: 'stern', arm: 'strike', held: 'reins', swing: 0.75 + Math.sin(t * 5) * 0.08, talk: t > at(2, 6) && t < at(2, 11) ? 0.35 + 0.35 * Math.sin(t * 14) : 0 }; raja.rear = 0; raja.on = t < at(2, 9) - 0.25; if (raja.on) raja.pose(t, { x: -0.45, y: G(-0.45, -3.4), z: -3.4 });
    men.forEach((m, i) => { const [x, z] = walk[i], z2 = Math.min(-8.75 - (i === 4 ? 0 : i * 0.55), z + (t - at(2, 4)) * 0.75), tip = i === 4 ? ramp(t, at(2, 13) - 0.1, 0.45) : 0; go(m, t, x, z2, i === 4 ? { arm: 'tip', held: 'basket', tip, full: 1 - tip * 0.9, expr: 'resolute', facing: 1 } : { arm: i % 2 ? 'lift' : 'carry', held: 'basket', expr: 'resolute', facing: i % 2 ? -1 : 1, step: Math.sin(t * 6.4 + i * 1.6) * 0.9 }, { closed: 0, dy: Math.abs(Math.sin(t * 6.4 + i * 1.6)) * 0.025 }); });
    spill(t, at(2, 13), [-0.1, 0.95, -8.75], [0.1, -0.7, -7.9], 0.6); },
  { rain: 0.9 });

  // 3. Vanthi amma at her hut
  const AM = [-4.75, -4.4], gy = G(...AM), LX = (t) => mix(-1.75, -3.42, ramp(t, at(4, 0) - 0.4, 1.4)), eat = at(6, 0) - 0.05, handLeaf = [AM[0] + 0.33, gy + 0.92, AM[1]];
  fly(at(3, 0) - 0.06, [
    { t: at(3, 0) - 0.06, p: [-2.9, 1.25, 1.2], l: [-5.0, 0.1, -5.2], fov: 58, roll: 0.05, y: 1000 },
    { t: at(3, 1) + 0.1, p: [-3.9, 0.05, -1.3], l: [-4.9, -0.35, -4.6], fov: 52, roll: 0, y: 930 },
    { t: at(3, 5) - 0.3, p: [-4.1, -0.05, -1.9], l: [-4.85, -0.32, -4.5], fov: 48, y: 930 },
    { t: at(3, 5) + 0.05, p: [-4.5, 0.02, -3.0], l: [-4.74, -0.1, -4.4], fov: 36, roll: -0.03, y: 850 },
    { t: at(3, 6) + 0.1, p: [-4.52, 0.02, -3.08], l: [-4.76, -0.1, -4.4], fov: 35, y: 850 },
    { t: at(3, 7) + 0.12, p: [-4.95, -0.2, -1.55], l: [-5.16, -0.55, -4.45], fov: 47, y: 900 },
    { t: at(4, 0) - 0.1, p: [-4.92, -0.18, -1.7], l: [-5.14, -0.52, -4.45], fov: 46, y: 900 },
    { t: at(4, 2), p: [-3.6, -0.05, -0.9], l: [-3.25, -0.2, -4.35], fov: 52, roll: 0.03, y: 900 },
    { t: at(5, 0) - 0.12, p: [-3.7, 0.0, -1.2], l: [-3.6, -0.18, -4.35], fov: 50, y: 900 },
    { t: at(5, 0) + 0.12, p: [-3.76, 0.18, -2.75], l: [-3.44, 0.12, -4.3], fov: 38, roll: -0.02, y: 850 },
    { t: at(5, 1), p: [-3.76, 0.18, -2.85], l: [-3.44, 0.12, -4.3], fov: 37, y: 850 },
    { t: at(5, 2) + 0.05, p: [-3.95, -0.12, -3.35], l: [handLeaf[0], handLeaf[1] + 0.02, handLeaf[2]], fov: 38, roll: 0.03, y: 850 },
    { t: at(5, 5) - 0.1, p: [-4.0, -0.14, -3.42], l: [handLeaf[0], handLeaf[1] + 0.02, handLeaf[2]], fov: 36, y: 850 },
    { t: at(5, 5) + 0.28, p: [-4.05, -0.05, -0.55], l: [-4.02, -0.3, -4.35], fov: 50, y: 900 },
    { t: eat, p: [-3.98, 0.0, -0.95], l: [-3.98, -0.26, -4.35], fov: 50, y: 900 },
    { t: eat + 0.32, p: [-3.76, 0.12, -2.65], l: [-3.44, 0.06, -4.3], fov: 40, roll: -0.03, y: 860 },
    { t: at(6, 2), p: [-3.72, 0.14, -2.75], l: [-3.44, 0.08, -4.3], fov: 38, y: 860 }],
  (t) => { set.update(t, 0, 0); const call = t > at(3, 5) - 0.25 && t < at(4, 1), gives = t > at(5, 1) - 0.1, his = t > eat;
    go(amma, t, ...AM, call ? { arm: 'pranam', expr: 'sad', facing: -1, armT: ramp(t, at(3, 5) - 0.25, 0.35), blink: 1, weep: 1 } : gives && !his ? { arm: 'give', held: 'pittu', expr: 'happy', facing: 1, armT: ramp(t, at(5, 1) - 0.1, 0.3) } : t > at(4, 1) ? { arm: his ? 'pranam' : 'down', armT: his ? ramp(t, eat, 0.4) : 1, expr: his ? 'happy' : t > at(5, 0) ? 'tender' : 'thinking', facing: 1 } : { arm: 'down', expr: 'sad', facing: 1, lookY: 1, weep: 0.8 });
    if (t > at(4, 0) - 0.4) { const x = LX(t), mv = t < at(4, 0) + 0.95; go(shram, t, x, -4.3, his ? { arm: 'eat', held: 'pittu', left: 1 - ramp(t, eat + 0.2, 0.9) * 0.75, expr: 'happy', facing: -1 } : { arm: 'carry', held: 'basket', full: 0, expr: t > at(5, 5) ? 'happy' : 'tender', facing: -1, step: mv ? Math.sin(t * 9) : 0.4, talk }, { dy: mv ? Math.abs(Math.sin(t * 9)) * 0.03 : 0 }); }
    if (his) { tokri.full = 0; tokri.tilt = 0; tokri.on = true; tokri.pose(t, { x: -2.95, y: G(-2.95, -4.0), z: -4.0 }); } },
  { rain: 0.35 });

  // 4. he dances on the bank, then sleeps on it
  const DZ = 1.0, d0 = at(6, 2) - 0.1, lie0 = at(6, 6) - 0.05, lie = (t) => ramp(t, lie0, 0.42);
  fly(d0, [
    { t: d0, p: [1.35, 1.0, 3.75], l: [0, 0.95, DZ], fov: 58, roll: 0.06, y: 960 },
    { t: d0 + 1.05, p: [-0.75, 1.15, 3.7], l: [0, 0.92, DZ], fov: 56, roll: -0.02, y: 960, ease: 'linear' },
    { t: lie0 - 0.05, p: [-0.85, 1.12, 3.65], l: [0, 0.92, DZ], fov: 56, y: 960 },
    { t: lie0 + 0.4, p: [-0.35, 0.8, 4.1], l: [-0.05, 0.3, DZ], fov: 50, roll: 0.03, y: 860 },
    { t: at(7, 0), p: [-0.45, 0.68, 3.75], l: [-0.12, 0.3, DZ], fov: 48, y: 860 }],
  (t) => { set.update(t, 0, 0); const k = lie(t), b = (t - d0) * 7.4; go(shram, t, 0.72 * k, DZ, k < 0.35 ? { arm: 'dance', beat: b, expr: 'happy', step: Math.sin(b) * 1.1, facing: Math.sin(b * 0.5) > 0 ? 1 : -1 } : { arm: 'cheek', armT: sm((k - 0.35) * 2), expr: 'serene', blink: 1, facing: 1 }, { closed: 0, roll: k * Math.PI / 2 + (1 - k) * Math.sin(b) * 0.05, dy: k * 0.2 + (1 - k) * Math.abs(Math.sin(b)) * 0.07 });
    shram.sh.visible = k < 0.3; tokri.full = 0; tokri.tilt = Math.PI; tokri.on = true; tokri.pose(t, { x: -0.86, y: G(-0.86, DZ - 0.3, 0), z: DZ - 0.3 }); crewCalm(t); },
  { rain: 0.25 });
  const crewCalm = (t) => men.slice(1, 5).forEach((m, i) => { const [x, z, f] = crew0[i + 1]; go(m, t, x, z - 1.2, { arm: 'carry', held: 'basket', expr: 'thinking', facing: f, step: Math.sin(t * 5 + i * 2) * 0.8 }, { closed: 0 }); });

  // 5. the same blow, seen whole
  fly(at(7, 0) - 0.06, [
    { t: at(7, 0) - 0.06, p: [-1.45, 0.4, 2.5], l: [-0.55, 1.5, 0], fov: 64, roll: 0.08, y: 1000 },
    { t: at(7, 3), p: [-0.75, 0.8, 3.1], l: [-0.1, 1.85, 0], fov: 58, roll: 0.02, y: 940 },
    { t: HIT2, p: [-0.3, 1.15, 2.95], l: [0.1, 1.65, 0.2], fov: 56, y: 960 },
    { t: HIT2 + 0.4, p: [0.35, 2.0, 4.7], l: [-0.05, 1.35, -0.6], fov: 62, roll: -0.05, y: 980, ease: 'out' },
    { t: at(7, 8), p: [0.4, 2.25, 4.6], l: [-0.05, 1.3, -0.8], fov: 61, roll: -0.02, y: 980 },
    { t: at(7, 9) + 0.1, p: [1.15, 2.6, 0.9], l: [-0.1, 0.75, -5.4], fov: 56, roll: 0.02, y: 900 },
    { t: at(8, 0), p: [1.05, 2.4, 0.2], l: [-0.1, 0.75, -5.6], fov: 53, y: 900 }],
  (t) => { set.update(t, 0, 0); go(shram, t, ...S0, { arm: 'carry', held: 'basket', expr: 'serene', step: 0.7, facing: 1, lookX: 0.4 }, { closed: 0 }); kingOn(t, HIT2, ...R0); crew(t, HIT2 + 0.12); },
  { rain: 0.5, shake: [{ t: HIT2, amp: 0.06, dur: 0.6 }] });

  // 6. one basket of earth; he is gone; up the light to Mahadev
  const B0 = [-0.2, -6.15], by = G(...B0), src = [0.12, by + 1.02, -6.55], dst = [0.05, -0.55, -7.5], close = (t) => ramp(t, POUR + 0.25, 0.95), gold = (t) => ramp(t, at(9, 0) + 0.2, 1.7), closing = at(10, 0) - 0.1;
  fly(at(8, 0) - 0.06, [
    { t: at(8, 0) - 0.06, p: [2.3, 1.55, -3.7], l: [0.0, 0.95, -6.5], fov: 56, roll: -0.05, y: 960 },
    { t: at(8, 3), p: [1.95, 1.4, -4.35], l: [0.02, 0.95, -6.55], fov: 53, y: 930 },
    { t: at(8, 5) + 0.1, p: [2.15, 1.05, -4.5], l: [-0.02, 0.3, -6.95], fov: 60, roll: 0.03, y: 950 }, // rides down with the mud
    { t: at(8, 6), p: [2.0, 1.15, -4.4], l: [0.0, 0.35, -6.95], fov: 60, y: 950 },
    { t: STILL + 0.15, p: [-0.95, 1.75, -2.9], l: [1.5, 0.35, -8.6], fov: 62, roll: -0.02, y: 1000 },
    { t: at(8, 9), p: [-0.75, 1.65, -3.1], l: [1.3, 0.4, -8.4], fov: 61, y: 1000 },
    { t: at(8, 11) - 0.05, p: [0.35, 1.15, -3.7], l: [-0.18, 0.95, -6.15], fov: 48, y: 900 },
    { t: GONE + 0.55, p: [0.3, 0.85, -3.9], l: [-0.2, 0.4, -6.15], fov: 48, y: 930 },
    { t: at(9, 1) + 0.18, p: [0.2, 0.62, -4.25], l: [-0.2, 0.36, -6.15], fov: 47, y: 930 },
    { t: at(9, 1) + 0.75, p: [0.15, 0.9, -3.9], l: [2.95, 12.75, -17], fov: 19, roll: 0.03, y: 900, focus: 14 }, // the trishul
    { t: at(9, 2) + 0.12, p: [0.15, 0.9, -3.9], l: [2.95, 12.8, -17], fov: 18, y: 900, focus: 14 },
    { t: DEV + 0.12, p: [0.12, 1.0, -3.8], l: [0.75, 9.9, -17], fov: 36, roll: 0, y: 860, focus: 14 },
    { t: closing + 0.1, p: [0.1, 1.05, -3.6], l: [0.75, 9.8, -17], fov: 39, y: 870, focus: 14 }],
  (t) => { const c = close(t), g = gold(t); set.update(t, g, c, Math.max(ramp(t, STILL - 0.1, 0.6), g)); const tip = ramp(t, POUR - 0.25, 0.6) * (1 - ramp(t, at(8, 6), 0.4)), held = t > at(8, 6) + 0.1;
    if (t < GONE + 0.14) go(shram, t, ...B0, { arm: 'tip', held: 'basket', tip, full: t < POUR ? 1 : 1 - ramp(t, POUR, 0.45), expr: held ? 'serene' : 'tender', facing: 1, lookX: held ? 0 : 1, lookY: held ? 0 : 1 }, { closed: 1 });
    spill(t, POUR, src, dst, 0.75);
    if (t >= GONE + 0.1) { const u = t - GONE - 0.1, f = cl(u / 0.45); tokri.full = 0; tokri.tilt = Math.exp(-u * 2.2) * Math.sin(u * 13) * 0.5; tokri.on = true; tokri.pose(t, { x: B0[0], y: by + (1 - f * f) * 0.95, z: B0[1] }); }
    const b = t > GONE - 0.18 ? (t < GONE ? sm((t - GONE + 0.18) / 0.18) : Math.exp(-(t - GONE) * 3.2)) : 0, y = by + 0.85; spark.position.set(B0[0], y, B0[1] + 0.3); spark.scale.setScalar(1.2 + 1.9 * ramp(t, GONE - 0.18, 0.5)); spark.material.opacity = b; blue.position.set(B0[0], y, B0[1] + 0.25); blue.scale.setScalar(2.2 + 2.6 * ramp(t, GONE - 0.18, 0.7)); blue.material.opacity = b * 0.7;
    leafG.position.set(B0[0], by + 0.25, B0[1] + 0.2); leafG.scale.setScalar(0.9); leafG.material.opacity = 0.3 * ramp(t, GONE + 0.3, 0.6);
    shaft.position.set(B0[0], by, B0[1] - 0.35); shaft.scale.set(0.8 + Math.sin(t * 3) * 0.08, 14, 1); shaft.material.opacity = 0.3 * ramp(t, GONE, 0.5) * (1 - ramp(t, DEV, 0.8)); heaven(t, ramp(t, at(9, 1) + 0.4, 0.5), 0); },
  { rain: 0.4, shake: [{ t: POUR + 0.45, amp: 0.02, dur: 0.4 }] });

  // 7. the king on his knees, Amma's leaf, the lesson
  const RF = [0.12, -4.3], A2 = [-0.62, -3.7], A3 = [-0.42, -3.2];
  fly(closing, [
    { t: closing, p: [0.95, 0.95, -1.0], l: [0.3, 2.5, -8], fov: 62, roll: 0.03, y: 960, focus: 3.4 },
    { t: KNEEL + 0.25, p: [0.8, 0.6, -1.5], l: [0.2, 2.4, -8], fov: 62, y: 960, focus: 2.9 },
    { t: at(11, 0) - 0.12, p: [0.72, 0.58, -1.75], l: [0.2, 2.35, -8], fov: 60, y: 960, focus: 2.6 },
    { t: at(11, 1), p: [-0.2, 1.1, -2.05], l: [-0.55, 0.95, -3.7], fov: 45, roll: -0.02, y: 900 },
    { t: at(11, 3), p: [-0.22, 1.08, -2.15], l: [-0.55, 0.98, -3.7], fov: 43, y: 900 },
    { t: at(11, 4) + 0.1, p: [0.0, 2.0, -2.1], l: [0.75, 7.6, -17], fov: 50, y: 930, focus: 14 },
    { t: at(12, 0) - 0.12, p: [0.05, 2.0, -1.9], l: [0.7, 7.5, -17], fov: 48, y: 930, focus: 14 },
    { t: at(12, 1), p: [0.25, 1.15, -0.15], l: [-0.02, 0.95, -3.2], fov: 46, y: 930 },
    { t: at(13, 0) - 0.1, p: [0.15, 1.2, 0.15], l: [-0.02, 1.0, -3.2], fov: 46, y: 930 },
    { t: at(13, 0) + 1.5, p: [0.1, 1.9, 2.4], l: [0.1, 3.5, -8], fov: 62, y: 960, focus: 6 },
    { t: 60, p: [0.05, 2.1, 3.6], l: [0.1, 3.7, -8], fov: 62, y: 960, focus: 7 }],
  (t) => { set.update(t, 1, 1, 1); const help = t > at(12, 0) - 0.12, k = ramp(t, KNEEL - 0.1, 0.32), end = t > at(13, 0) + 0.3;
    if (!help || end) go(rajaF, t, end ? 1.0 : RF[0], end ? -3.9 : RF[1], { arm: 'pranam', armT: end ? 1 : ramp(t, KNEEL + 0.05, 0.4), expr: 'sad', weep: ramp(t, at(10, 0), 0.5), facing: end ? -1 : 1, kneel: end ? 1 : k }, { dy: t > KNEEL + 0.2 && t < KNEEL + 0.5 ? -0.01 : 0 });
    if (t > at(11, 0) - 0.4) { const a = help ? A3 : A2, tm = Math.min(t, at(13, 0) + 1.2), mv = help && t < at(13, 0) + 1.2; go(amma, t, a[0], a[1] + (help ? (tm - at(12, 0)) * 0.12 : 0), help ? { arm: end ? 'pranam' : 'give', held: end ? 'none' : 'pittu', armT: end ? ramp(t, at(13, 0) + 0.3, 0.3) : 1, expr: 'happy', facing: 1 } : { arm: 'give', held: 'pittu', expr: 'happy', facing: 1 }, { dy: mv ? Math.abs(Math.sin(t * 4)) * 0.012 : 0 });
      const g = end ? 1 - ramp(t, at(13, 0) + 0.3, 0.4) : 1; leafG.position.set(a[0] + 0.42, G(...a) + 0.97, a[1] + 0.12 + (help ? (tm - at(12, 0)) * 0.12 : 0)); leafG.scale.setScalar(0.5 + Math.sin(t * 4) * 0.04); leafG.material.opacity = 0.6 * g * (help ? 0.5 : 1); }
    if (help) { const m = men[2], tm = Math.min(t, at(13, 0) + 1.2), mv = t < at(13, 0) + 1.2; go(m, t, 0.4, -3.3 + (tm - at(12, 0)) * 0.12, { arm: 'carry', held: 'basket', expr: 'happy', facing: -1, step: mv ? Math.sin(t * 4) * 0.7 : 0.3 }, { dy: mv ? Math.abs(Math.sin(t * 4)) * 0.015 : 0 }); }
    if (end) [0, 1, 3, 4].forEach((i) => { const [x, z] = [[-1.15, -5.2], [1.15, -5.8], [-0.7, -7.0], [0.7, -7.4]][[0, 1, 3, 4].indexOf(i)]; go(men[i], t, x, z, { arm: 'pranam', expr: 'happy', facing: x > 0 ? -1 : 1 }); });
    heaven(t, t < at(11, 2) ? 1 - ramp(t, at(11, 0) - 0.02, 0.25) : t < at(12, 1) ? ramp(t, at(11, 3) - 0.1, 0.35) * (1 - ramp(t, at(12, 0) - 0.02, 0.22)) : ramp(t, at(13, 0), 0.8), t > MAZ - 0.05 && t < at(12, 1) ? ramp(t, MAZ - 0.05, 0.25) : 0); },
  { shake: [{ t: KNEEL + 0.18, amp: 0.02, dur: 0.35 }] });

  // Mahadev in the golden sky (k = how much he is there); m = the labourer stands in his place ("मज़दूर भी बन जाते हैं")
  function heaven(t, k, m) {
    if (k <= 0) return; const bob = Math.sin(t * 0.9) * 0.08, swap = m > 0 && m < 1 ? Math.sin(m * Math.PI) : 0;
    const a = m > 0.5 ? skyMan : sky; a.act = m > 0.5 ? { arm: 'carry', held: 'basket', expr: 'serene', facing: 1, step: 0.4 } : { arm: 'abhay', held: 'trishul', expr: 'serene', facing: 1 }; a.on = true; a.pose(t, { x: SK[0], y: SK[1] + bob, z: SK[2] }); a.sh.visible = false; a.m.material.opacity = k;
    halo.position.set(SK[0], SK[1] + 7.4, SK[2] - 0.6); halo.scale.setScalar(15 + Math.sin(t * 1.4) * 0.5); halo.material.opacity = 0.3 * k + 0.35 * swap; halo2.position.set(SK[0], SK[1] + 8.6, SK[2] - 0.4); halo2.scale.setScalar(8.5); halo2.material.opacity = 0.14 * k; rays.position.set(SK[0], SK[1] + 7.6, SK[2] - 0.8); rays.scale.setScalar(26); rays.material.rotation = t * 0.05; rays.material.opacity = 0.34 * k;
    if (swap) { spark.position.set(SK[0], SK[1] + 5, SK[2] + 1); spark.scale.setScalar(12); spark.material.opacity = swap * 0.9; }
    puff.forEach((q, i) => { q.position.set(SK[0] + (i - 2) * 3.1 + Math.sin(t * 0.3 + i) * 0.3, SK[1] - 0.6 + (i % 2) * 0.6, SK[2] + 0.8 + (i % 2) * 0.5); q.material.opacity = 0.95 * k; }); }
  // earth falling from a basket: from a to b, starting at t0
  function spill(t, t0, a, b, dur) { const u0 = t - t0; clod.visible = u0 > 0 && u0 < dur + 0.75; if (!clod.visible) return; for (let i = 0; i < 240; i++) { const s = R(i) * dur * 0.6, u = (u0 - s) / 0.5, k = cl(u), sz = u <= 0 || u > 1.25 ? 0 : (0.35 + R(i + 5) * 1.25) * (u > 1 ? 1 - (u - 1) / 0.25 : 1), j = R(i + 9) - 0.5, q = R(i + 17) - 0.5; Q.position.set(mix(a[0], b[0], k) + j * (0.2 + 0.7 * k), mix(a[1], b[1], k * k) + 0.1 * Math.sin(k * Math.PI), mix(a[2], b[2], k) + q * (0.2 + 0.8 * k)); Q.rotation.set(u * 5 + i, u * 4, i); Q.scale.set(sz * (0.7 + R(i + 2)), sz * (0.5 + 0.6 * R(i + 4)), sz); Q.updateMatrix(); clod.setMatrixAt(i, Q.matrix); } clod.instanceMatrix.needsUpdate = true; }

  const all = [shram, raja, rajaF, amma, sky, skyMan, tokri, ...men], glows = [rays, spark, blue, leafG, halo, halo2, shaft, ...puff];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null, heads = [];
  const faces = () => { set.face(); for (const a of all) if (a.m.visible) a.face(); const C = w.cam.position; for (const m of [ling, shaft]) m.rotation.y = Math.atan2(C.x - m.position.x, C.z - m.position.z); };
  const flashAt = (t, h) => (t < h - 0.02 ? 0 : Math.exp(-(t - h + 0.02) * 9)); // the blow is covered by light, never shown on his skin
  return (ctx, t, opts = {}) => {
    const key = t; if (last !== key) { last = key; let i = F.length - 1; while (i > 0 && t < F[i].from) i--; const f = F[i], rig = f.rig, env = opts.env, sp = t > at(5, 0) - 0.05 && t < at(6, 0) - 0.15; talk = env && sp ? cl(env[Math.round(t * (opts.envRate || 60))] * 1.4 || 0) : 0;
      let first = true; rig.smooth = t < 0.02 ? 0 : 2; w.t = t; w.cam.far = 260;
      rig.expose(t, () => { if (first) { first = false; for (const a of all) { a.on = false; a.m.material.opacity = 1; } for (const g of glows) g.material.opacity = 0; clod.visible = false; flame.material.opacity = 0.75 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3); f.stage(t); for (const a of all) if (!a.on) a.m.visible = a.sh.visible = false; for (const g of glows) g.visible = g.material.opacity > 0.003; } faces(); w.shoot(); }, g2);
      const rn = f.rain * (i === 5 ? 1 - ramp(t, STILL - 0.3, 0.8) : 1); if (rn > 0.01) WaterRain(g2, { x: 0, y: 0, w: W, h: H, k: rn, slant: 0.18, seed: 3, alpha: 0.6, t });
      if (i === 5 && t > POUR + 0.5 && t < STILL - 0.1) { v.set(0.4, -0.35, -7.3).project(w.cam); WaterSplash(g2, { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, count: 26, power: 760, size: 15, dur: 0.8, arc: 2.4, spread: 260, seed: 7, t: t - POUR - 0.5 }); }
      const fl = Math.max(flashAt(t, HIT), t > at(7, 0) ? flashAt(t, HIT2) : 0); if (fl > 0.01) { g2.fillStyle = `rgba(255,250,236,${Math.min(1, fl * 1.05)})`; g2.fillRect(0, 0, W, H); }
      if (t > at(11, 0)) { const k = ramp(t, at(11, 0), 1.2); for (let n = 0; n < 26; n++) { const s = 0.5 + R(n) * 0.8, y = ((R(n + 40) * 2100 + t * (90 + 80 * R(n + 7))) % 2100) - 90, x = R(n + 80) * W + Math.sin(t * 1.1 + n) * 46; g2.save(); g2.translate(x, y); g2.rotate(t * (R(n + 3) - 0.5) * 2 + n); g2.scale(s, s * (0.55 + 0.45 * Math.sin(t * 2 + n))); g2.globalAlpha = 0.85 * k; g2.fillStyle = n % 3 ? '#ffb43a' : '#ff8a1f'; g2.strokeStyle = 'rgba(130,50,8,0.55)'; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(0, -17); g2.bezierCurveTo(15, -11, 13, 11, 0, 15); g2.bezierCurveTo(-13, 11, -15, -11, 0, -17); g2.fill(); g2.stroke(); g2.restore(); } } // marigold petals
      heads = []; for (const a of all) if (a.m.visible && a !== tokri) { const P = a.m.position, hh = a === raja ? 2.05 : a === amma ? 1.3 : a === sky || a === skyMan ? 8.7 : a.act?.kneel ? 1.02 : 1.5; if (a === shram && a.roll > 1) v.set(P.x - 1.45, P.y, P.z); else v.set(P.x, P.y + hh, P.z); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) heads.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: (a === sky || a === skyMan ? 1100 : 200) / d }); } }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); return heads;
  };
}
