// dk-11 in 3D: the home mandir (start and end) and the Ganga bank, one flying camera per place (RULES 8.0d, camera_plan.md). build(project) returns draw(ctx, t, opts) -> heads on screen.
// Every moment comes from the word clock: at(line, word) = the second that word starts.
import { World, THREE, mandir, SEAT } from '../../js/world3d/mandir.js';
import { ganga, SLAB, LEVEL, tex } from '../../js/world3d/ganga.js';
import { Actor } from '../../js/world3d/vaigai.js';
import { Rig, follow, orbit } from '../../js/world3d/camera.js';
import { drawCharacter, pose } from '../../js/draw/character.js';
import { durva, notHere, sprig, tulsiPlant, varmala } from '../../js/draw/tulsi.js';

const W = 1080, H = 1920, M = 1.57; // metres of 100 drawing units
const cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d), R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export async function build(p) {
  const L = p.script.lines.map((l) => l.text.split(/\s+/).length), at = (l, k = 0) => { let i = k; for (let q = 0; q < l; q++) i += L[q]; return p.voice.clock[i]?.t ?? 999; }, till = (l, k) => { let i = k; for (let q = 0; q < l; q++) i += L[q]; return p.voice.clock[i]?.end ?? 999; };
  const IN = at(2, 0) - 0.2, OUT = at(10, 0) - 0.2, who = (id) => p.characters.find((c) => c.id === id); // IN = through the flame to the Ganga, OUT = back
  const cine = { exposure: 0.96, bloom: 0.42, vignette: 0.42, dof: { aperture: 0.26, max: 14 }, ...(p.series.cinema || {}) };
  const wm = new World(W, H, { mood: 'indoorWarm', env: 'day', ...cine }), room = mandir(wm), wg = new World(W, H, { mood: 'day', env: 'day', ...cine, exposure: 1, dof: { aperture: 0.3, max: 16 } }), bank = ganga(wg);
  let talk = 0;
  const actor = (w, id, o, m = M) => { const a = new Actor(w, o, (g, t, q) => { const { fx, glow = 0, ...act } = a.act, po = pose({ t: t + (a.ph || 0), view: 'three', ...act }); po.fx = fx || {}; po.lt = 99; drawCharacter(g, who(id), po, { x: q.ax, y: q.ay, height: m * q.ppm, shadow: false });
      if (glow) { g.save(); g.globalCompositeOperation = 'source-atop'; const r = g.createLinearGradient(0, 0, 0, q.c.height); r.addColorStop(0, `rgba(255,226,140,${0.36 * glow})`); r.addColorStop(1, `rgba(255,190,70,${0.8 * glow})`); g.fillStyle = r; g.fillRect(0, 0, q.c.width, q.c.height); g.restore(); } }); a.act = {}; a.w = w; return a; };
  const go = (a, t, x, y, z, act, o = {}) => { a.act = act; a.on = true; a.pose(t, { x, y, z, ...o }); };
  // ---------- the people ----------
  const gan = actor(wm, 'c_ganesh', { cw: 1500, ch: 1500, ppm: 1000, ay: 1440, shadow: [0.5, 0.2], mood: 'indoorWarm' }, 1.12), bh = actor(wm, 'c_bhakt', { cw: 1500, ch: 1500, ppm: 800, ax: 560, mood: 'indoorWarm' });
  const GM = 1.36, dev = actor(wg, 'c_ganesh', { cw: 1500, ch: 1500, ppm: 820, ay: 1440, shadow: [0.62, 0.3] }, GM), tul = actor(wg, 'c_tulsi', { cw: 1160, ch: 1640, ppm: 840, ax: 560 }), rid = actor(wg, 'c_riddhi', { cw: 900, ch: 1300, ppm: 640 }, 1.5), sid = actor(wg, 'c_siddhi', { cw: 900, ch: 1300, ppm: 640 }, 1.5); sid.ph = 1.7; rid.ph = 0.6;
  for (const a of [tul, rid, sid]) a.m.material.alphaTest = 0.04;
  // the plant she becomes: painted live
  const pc = document.createElement('canvas'); pc.width = 900; pc.height = 960; const pT = new THREE.CanvasTexture(pc); pT.colorSpace = THREE.SRGBColorSpace; const plant = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6).translate(0, 0.76, 0), wg.flat({ map: pT, transparent: true, alphaTest: 0.08 })); plant.castShadow = true; plant.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: pT, alphaTest: 0.5 }); wg.scene.add(plant);
  // earth and stones round its foot; the shaligram of Vishnu ji
  const mound = new THREE.Group(), em = new THREE.MeshStandardMaterial({ color: '#7a4e30', roughness: 1 }), sg = new THREE.SphereGeometry(1, 20, 14); { const e = new THREE.Mesh(sg, em); e.scale.set(0.3, 0.09, 0.24); mound.add(e); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055 + R(i) * 0.02, 0), new THREE.MeshStandardMaterial({ color: i % 2 ? '#c9a27a' : '#a8845e', roughness: 0.9 })); s.position.set(Math.sin(a) * 0.32, 0.02, Math.cos(a) * 0.26); s.castShadow = true; mound.add(s); } } wg.scene.add(mound);
  const shal = new THREE.Group(); { const st = tex(512, 256, (g, a, b) => { g.fillStyle = '#2a2730'; g.fillRect(0, 0, a, b); for (let i = 0; i < 90; i++) { g.strokeStyle = i % 2 ? 'rgba(150,140,150,0.14)' : 'rgba(0,0,0,0.3)'; g.lineWidth = 1 + R(i) * 3; g.beginPath(); g.moveTo(R(i) * a, R(i + 9) * b); g.quadraticCurveTo(R(i + 3) * a, R(i + 4) * b, R(i + 5) * a, R(i + 6) * b); g.stroke(); } g.translate(a * 0.25, b * 0.5); g.lineCap = 'round'; g.strokeStyle = '#fff3d0'; g.lineWidth = 7; g.beginPath(); g.moveTo(-13, -42); g.quadraticCurveTo(-15, 26, 0, 30); g.quadraticCurveTo(15, 26, 13, -42); g.stroke(); g.strokeStyle = '#d8402a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 16); g.stroke(); }), b = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: st, roughness: 0.55 })); b.scale.set(0.115, 0.082, 0.095); b.position.y = 0.135; shal.add(b);
    const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.035, 32), new THREE.MeshStandardMaterial({ color: '#c0242c', roughness: 0.9 })), rm = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 10, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8b84a', roughness: 0.35, metalness: 0.6 })); bs.position.y = 0.02; rm.position.y = 0.04; shal.add(bs, rm); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.024, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? '#ffb02e' : '#ff7f1a', roughness: 0.9 })); m.position.set(Math.sin(a) * 0.13, 0.052, Math.cos(a) * 0.13); shal.add(m); }
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.13), wg.flat({ map: tex(340, 260, (g) => { g.scale(8, 8); sprig(g, 21, 32, 1.35, -1.75, 0, { n: 3, spike: 0 }); }), transparent: true, alphaTest: 0.3 })); tl.position.set(0, 0.255, 0.01); shal.add(tl); shal.traverse((q) => { q.castShadow = true; }); } wg.scene.add(shal);
  // the varmala when it leaves her hands, the two garlands of light
  const mk = (w, cw, ch, s, paint, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * ch / cw), o.add ? new THREE.MeshBasicMaterial({ map: tex(cw, ch, paint), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }) : w.flat({ map: tex(cw, ch, paint), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide })); w.scene.add(m); return m; };
  const loose = mk(wg, 560, 760, 0.42, (g) => { g.scale(20, 20); varmala(g, 6, 5, 22, 5, 25, 0); });
  const garT = (g) => { g.lineCap = 'round'; const n = 30, P = (k) => [256 + Math.cos(Math.PI * k) * -120 * (1 - 0.2 * Math.sin(k * Math.PI)), 60 + Math.pow(Math.sin(k * Math.PI), 0.62) * 400], dot = (x, y, r, c, al) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,252,226,${al})`); q.addColorStop(0.45, `rgba(${c},${al * 0.75})`); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    for (const [r, al] of [[44, 0.16], [21, 0.95]]) for (let i = 0; i <= n; i++) dot(...P(i / n), r * (i % 5 || i === 0 || i === n ? 1 : 1.3), i % 5 || i === 0 || i === n ? '255,204,96' : '255,140,80', al); for (let k = -1; k <= 1; k++) for (let i = 0; i < 6; i++) dot(256 + k * i * 5, 478 + i * 17, 11, '255,204,96', 0.8); }, ringA = mk(wg, 512, 640, 0.62, garT, { add: 1 }), ringB = mk(wg, 512, 640, 0.62, garT, { add: 1 }); // a varmala of light, hanging in the air
  // leaves: in the wind, and the spiral round her
  const leafT = tex(128, 80, (g) => { g.fillStyle = '#4b9a3c'; g.strokeStyle = '#1f4a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 40); g.quadraticCurveTo(50, -6, 122, 40); g.quadraticCurveTo(50, 86, 6, 40); g.fill(); g.stroke(); g.strokeStyle = '#a8d47a'; g.beginPath(); g.moveTo(10, 40); g.lineTo(112, 40); g.stroke(); }), NL = 230, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.105, 0.066), new THREE.MeshBasicMaterial({ map: leafT, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: 0xe4ffd0 }), NL), Q = new THREE.Object3D(); leaves.frustumCulled = false; wg.scene.add(leaves);
  const G = () => wg.glow(0, 0, 0, 1, 0xffd27a, 0), aura = G(), burst = G(), palm = G(), bless = G(), shG = G(), rsG = G(), sprG = wm.glow(0, 0, 0, 1, 0x9fe07a, 0), sprW = wm.glow(0, 0, 0, 1, 0xffe9a0, 0); aura.renderOrder = -2; for (const q of [aura, burst, palm, bless, shG, rsG, sprG, sprW]) q.material.fog = false; burst.material.depthTest = false;
  const raysT = tex(512, 512, (g, a) => { g.translate(a / 2, a / 2); for (let i = 0; i < 22; i++) { const an = i / 22 * 6.283 + R(i) * 0.12, wd = 0.05 + R(i + 4) * 0.07, q = g.createRadialGradient(0, 0, 20, 0, 0, a / 2); q.addColorStop(0, 'rgba(255,255,255,0.9)'); q.addColorStop(0.5, 'rgba(255,255,255,0.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, a / 2, an - wd, an + wd); g.closePath(); g.fill(); } }), rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: raysT, color: 0xffd48a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); rays.renderOrder = -3; wg.scene.add(rays);
  // the mandir: durva on the altar, the sprig laid at the pot
  const grass = mk(wm, 360, 300, 0.34, (g) => { g.scale(8, 8); durva(g, 14, 30, 1.25, -0.42, 0); durva(g, 30, 31, 1.25, -2.7, 0); durva(g, 22, 31, 1.3, -1.57, 0); }), laid = mk(wm, 300, 200, 0.26, (g) => { g.scale(8, 8); sprig(g, 6, 20, 1.25, -0.3, 0); });

  const F = [], fly = (w, from, keys, stage, o = {}) => F.push({ w, from, rig: new Rig(w, keys, { drift: 0.008, smooth: 2, ...o }), stage });
  const FX = { noDesk: 1, broken: 1, noMouse: 1, modak: 1 }, idol = (t, act = {}) => go(gan, t, ...SEAT, { view: 'front', arm: 'abhay', expr: 'happy', lookX: -1.1, blink: Math.max(0, 1 - Math.abs((t % 4.1) - 2.4) * 9), fx: FX, ...act });
  const B0 = [-0.7, 0, 0.02], TIP = [B0[0] + 0.615, 1.09, B0[2]];

  // ---------- 1. the hook, in the mandir ----------
  const PAV = at(0, 2), MANA = at(0, 10), KISKA = at(1, 0), SH = at(1, 4), DI = [0.68, 0.385, -0.3];
  fly(wm, 0, [
    { t: 0, p: [-0.02, 1.32, 3.35], l: [-0.06, 1.36, -0.4], fov: 52, y: 985, focus: 3.4 },
    { t: PAV - 0.38, p: [0.02, 1.3, 3.1], l: [-0.05, 1.35, -0.4], fov: 52, y: 985, focus: 3.1 },
    { t: PAV + 0.05, p: [-0.3, 0.98, 1.37], l: [-0.02, 1.155, 0.05], fov: 56, roll: -0.03, y: 930 },
    { t: at(0, 4) - 0.1, p: [-0.27, 0.98, 1.27], l: [0.0, 1.155, 0.0], fov: 55, y: 930 },
    { t: at(0, 6), p: [0.0, 1.32, 2.95], l: [-0.13, 1.36, -0.45], fov: 51, roll: 0.02, y: 930 },
    { t: at(0, 9) - 0.1, p: [-0.02, 1.3, 2.75], l: [-0.15, 1.32, -0.4], fov: 51, y: 930 },
    { t: MANA + 0.02, p: [-0.12, 1.26, 1.95], l: [-0.34, 1.17, 0.0], fov: 45, roll: -0.025, y: 930 },
    { t: KISKA - 0.12, p: [-0.15, 1.28, 1.78], l: [-0.36, 1.17, 0.0], fov: 45, y: 930 },
    { t: KISKA + 0.42, p: [0.55, 1.75, 0.85], l: [0.36, 1.66, -0.95], fov: 42, roll: 0.05, y: 900 },
    { t: SH - 0.1, p: [0.46, 1.68, 0.62], l: [0.35, 1.64, -0.95], fov: 38, y: 900 },
    { t: IN - 0.02, p: [DI[0] + 0.03, DI[1] + 0.05, DI[2] + 0.2], l: [DI[0], DI[1] + 0.02, DI[2]], fov: 38, y: 960, ease: 'in' }],
  (t) => { room.update(t, { bless: 0.3 * ramp(t, PAV - 0.3, 0.4) * (1 - ramp(t, at(0, 4), 0.5)) }); const no = t > MANA - 0.1;
    idol(t, t > KISKA ? { lookX: 0, expr: 'serene' } : {}); go(bh, t, ...B0, { facing: 1, arm: 'offer', held: 'tulsi', expr: t < 0.35 ? 'scared' : no ? 'scared' : t < at(0, 6) ? 'tender' : 'thinking', lookX: no ? 0.6 : 1.2, lookY: 0.9 });
    const g = ramp(t, PAV - 0.25, 0.35) * (1 - ramp(t, at(0, 5), 0.35)); sprG.position.set(TIP[0], TIP[1] + 0.1, TIP[2] - 0.2); sprG.scale.setScalar(0.75 + Math.sin(t * 4) * 0.04); sprG.material.opacity = 0.6 * g; sprW.position.copy(sprG.position); sprW.scale.setScalar(0.4); sprW.material.opacity = 0.4 * g; }, {});

  // ---------- 2. the Ganga ----------
  const TU = [0.68, 0, -0.18], GF = [SLAB[0], SLAB[1] + 1.12, SLAB[2]], TAP = at(2, 7), MOH = at(3, 2), PRA = at(3, 8), REF = at(4, 0), FALL = at(5, 0) - 0.12, KRO = at(5, 3), DO = at(5, 10), HE = at(6, 0), ASU = at(7, 2), SHK = at(7, 3), PAU = at(7, 8), KSH = at(8, 0), PIG = at(8, 5), VIS = at(9, 1), PAR = at(9, 7);
  const walkP = (t) => { const k = cl((t - at(3, 0) + 0.45) / 1.5); return [mix(2.15, TU[0], k), 0, mix(1.35, TU[2], k)]; }, malaAt = (t) => { const u = Math.max(0, t - FALL), y = Math.max(0.05, 0.98 - 3.1 * u * u); return [0.42 + Math.min(u, 0.55) * 0.1, y, 0.02]; }, landed = FALL + 0.55;
  const face = [TU[0] - 0.04, 1.34, TU[2]];
  fly(wg, IN, [
    { t: IN - 0.02, p: [9.6, LEVEL + 0.42, 4.2], l: [-1.0, 0.9, -3.2], fov: 62, roll: 0.06, y: 1010, focus: 9 },
    { t: at(2, 3) - 0.1, p: [4.6, 0.25, 3.2], l: [-0.75, 1.0, -1.2], fov: 56, roll: 0.03, y: 960, focus: 5 },
    { t: at(2, 5) + 0.05, p: [1.5, 0.75, 3.15], l: [SLAB[0], 1.12, SLAB[2]], fov: 50, y: 960 },
    { t: TAP, p: [0.0, 0.92, 2.35], l: [SLAB[0], 1.18, SLAB[2]], fov: 44, y: 930 },
    { t: at(3, 0) - 0.2, p: [-0.12, 0.95, 2.15], l: [SLAB[0], 1.2, SLAB[2]], fov: 43, y: 930 },
    { t: at(3, 0) + 0.18, p: [0.75, 1.1, 3.7], l: (t) => { const q = walkP(t); return [q[0] - 0.05, 0.86, q[2]]; }, fov: 50, roll: 0.03, y: 960 },
    { t: MOH + 0.02, p: [0.55, 1.28, 1.72], l: (t) => { const q = walkP(t); return [q[0] - 0.03, 1.33, q[2]]; }, fov: 38, roll: -0.02, y: 860 },
    { t: at(3, 5) - 0.15, p: [0.42, 1.3, 1.5], l: face, fov: 37, y: 860 },
    { t: at(3, 6) + 0.1, p: [0.0, 1.2, 4.35], l: [0.0, 0.98, -0.4], fov: 55, roll: 0.02, y: 960 },
    { t: PRA - 0.05, p: [0.1, 1.16, 3.95], l: [0.0, 0.98, -0.4], fov: 55, y: 960 },
    { t: REF - 0.1, p: [0.14, 1.16, 3.8], l: [0.01, 0.98, -0.4], fov: 55, y: 960 },
    { t: REF + 0.3, p: [0.3, 1.4, 1.5], l: GF, fov: 40, roll: 0.02, y: 900 },
    { t: FALL - 0.08, p: [0.16, 1.4, 1.25], l: GF, fov: 39, y: 900 },
    { t: FALL + 0.24, p: [0.36, 0.95, 2.6], l: (t) => { const q = malaAt(t); return [q[0] + 0.08, 0.55 + q[1] * 0.35, q[2]]; }, fov: 54, roll: -0.04, y: 960 },
    { t: KRO - 0.3, p: [0.36, 0.88, 2.45], l: (t) => { const q = malaAt(t); return [q[0] + 0.08, 0.55 + q[1] * 0.35, q[2]]; }, fov: 54, y: 960 },
    { t: KRO + 0.06, p: [0.28, 1.02, 1.35], l: face, fov: 42, roll: 0.06, y: 880 },
    { t: at(5, 7), p: [0.32, 1.06, 1.2], l: face, fov: 41, roll: 0.03, y: 880 },
    { t: at(5, 8) + 0.1, p: [-0.25, 1.05, 3.0], l: [SLAB[0] + 0.04, 1.6, SLAB[2]], fov: 54, roll: -0.03, y: 960 },
    { t: DO + 0.05, p: [-0.32, 1.06, 2.85], l: [SLAB[0] + 0.02, 1.6, SLAB[2]], fov: 54, y: 960 },
    { t: HE - 0.22, p: [-0.34, 1.07, 2.72], l: [SLAB[0] + 0.02, 1.6, SLAB[2]], fov: 54, y: 960 },
    { t: HE + 0.12, p: [-0.98, 0.62, 1.4], l: [SLAB[0], 1.36, SLAB[2]], fov: 48, roll: 0.05, y: 930 },
    { t: at(7, 1), p: [-0.86, 0.68, 1.22], l: [SLAB[0], 1.38, SLAB[2]], fov: 46, roll: 0.02, y: 930 },
    { t: ASU + 0.12, p: [0.0, 3.0, 3.7], l: [0.18, -0.3, -5.2], fov: 56, roll: -0.03, y: 900, focus: 7 },
    { t: at(7, 5), p: [0.06, 3.1, 3.5], l: [0.18, -0.3, -5.2], fov: 55, y: 900, focus: 7 },
    { t: at(7, 6) + 0.05, ...orbit([TU[0], 0.82, TU[2]], 2.75, 0.35, -0.42, 0.12, at(7, 5), KSH - 0.05), fov: 46, y: 930 },
    { t: KSH - 0.08, ...orbit([TU[0], 0.82, TU[2]], 2.75, 0.35, -0.42, 0.12, at(7, 5), KSH - 0.05), fov: 45, y: 930 },
    { t: at(8, 3) - 0.05, p: [0.62, 1.42, 1.62], l: [TU[0], 1.36, TU[2] - 0.2], fov: 44, y: 900 },
    { t: PIG - 0.22, p: [0.6, 1.42, 1.45], l: [TU[0], 1.36, TU[2] - 0.2], fov: 43, y: 900 },
    { t: PIG + 0.12, p: [0.1, 1.42, 1.4], l: GF, fov: 40, roll: -0.02, y: 890 },
    { t: at(9, 0) - 0.05, p: [0.02, 1.42, 1.2], l: GF, fov: 39, y: 890 },
    { t: VIS + 0.12, p: [0.6, 0.95, 2.45], l: [0.72, 0.56, TU[2]], fov: 46, roll: 0.02, y: 930 },
    { t: PAR - 0.22, p: [0.64, 0.9, 2.15], l: [0.73, 0.54, TU[2]], fov: 45, y: 930 },
    { t: PAR + 0.4, p: [-0.06, 1.3, 4.5], l: [-0.18, 1.0, -0.5], fov: 56, y: 960 },
    { t: OUT - 0.22, p: [-0.08, 1.34, 4.8], l: [-0.18, 1.02, -0.5], fov: 56, y: 960 },
    { t: OUT + 0.02, p: [0.7, 0.9, 1.0], l: [0.8, 0.75, TU[2]], fov: 46, y: 960, ease: 'in' }],
  (t) => {
    const fl = Math.max(...[KRO - 0.02, KRO + 0.16, PAU - 0.05].map((h, i) => (t < h ? 0 : Math.exp(-(t - h) * 11) * [0.9, 0.7, 0.5][i]))), storm = ramp(t, FALL + 0.1, 0.9) * (1 - ramp(t, PIG - 0.1, 0.95)), gold = ramp(t, PIG, 1.2), wind = storm;
    const A = ramp(t, ASU - 0.15, 0.5) * (1 - ramp(t, at(7, 6) + 0.1, 0.4)); bank.asurAt.x = mix(1.7, 0.1, sm((t - ASU + 0.1) / 1.5)); bank.update(t, { storm, gold, flash: fl, asur: A * 0.9, asurZ: -3.2 + 3 * (1 - ramp(t, ASU - 0.15, 0.9)) });
    // Ganesha: dhyan, then his eyes open; firm, never angry; then he melts
    const say = talk, g0 = t < at(3, 6) ? { arm: 'dhyan', expr: 'serene' } : t < REF - 0.25 ? { arm: 'dhyan', expr: 'serene' } : t < FALL ? { arm: 'abhay', armT: ramp(t, REF - 0.1, 0.4), expr: 'happy', lookX: 0.9, talk: say } : t < HE - 0.2 ? { arm: 'abhay', armT: 1 - ramp(t, FALL + 0.2, 0.5), expr: 'serene', lookX: 0.9, blink: 0 } : t < PIG - 0.05 ? { arm: 'abhay', armT: ramp(t, HE - 0.1, 0.35), expr: 'stern', lookX: t < ASU ? 0.4 : 1, talk: say } : { arm: 'abhay', expr: 'happy', lookX: 0.95, talk: say };
    go(dev, t, ...SLAB, { view: 'front', fx: { noDesk: 1, broken: 1, noMouse: 1, halo: 0.12 }, ...g0 });
    aura.position.set(SLAB[0], 1.4, SLAB[2] - 0.35); aura.scale.setScalar(3.1 + Math.sin(t * 1.6) * 0.15); aura.material.opacity = 0.42 * ramp(t, IN, 0.8) * (1 - storm * 0.45); rays.position.set(SLAB[0], 1.45, SLAB[2] - 0.4); rays.scale.setScalar(4.4); rays.material.rotation = t * 0.06; rays.material.opacity = (0.34 * ramp(t, at(2, 5), 1) * (1 - ramp(t, at(3, 5), 0.6)) + 0.22 * gold) * (1 - storm);
    // Devi Tulsi
    const gone = ramp(t, PAU - 0.12, 0.45), born = ramp(t, PAU - 0.05, 0.75), sorry = ramp(t, KSH - 0.1, 0.35), blessed = ramp(t, VIS, 0.7);
    if (t > at(3, 0) - 0.5 && gone < 1) { const q = walkP(t), mv = t < at(3, 0) + 1.0; const mala = t > at(3, 5) - 0.12 && t < FALL; let act = mala ? { arm: 'mala', held: 'mala', armT: ramp(t, at(3, 5) - 0.12, 0.35), expr: t > REF + 0.9 ? 'sad' : 'happy' } : t < FALL ? { arm: 'heart', armT: ramp(t, MOH - 0.1, 0.4), expr: 'tender', lookX: 1.3 } : t < KRO - 0.25 ? { arm: 'mala', held: 'none', armT: 1 - ramp(t, FALL + 0.1, 0.4), expr: 'sad' } : t < ASU - 0.2 ? { arm: 'raise', armT: ramp(t, KRO - 0.2, 0.25), expr: 'stern', talk: t > at(5, 7) - 0.05 && t < till(5, 12) ? 0.35 + 0.35 * Math.sin(t * 15) : 0 } : { arm: 'heart', armT: ramp(t, ASU - 0.2, 0.3), expr: 'scared' };
      go(tul, t, q[0], q[1] + (mv ? Math.abs(Math.sin(t * 6)) * 0.018 : 0), q[2], { facing: -1, wind, glow: gone, ...act }, { roll: mv ? Math.sin(t * 6) * 0.012 : 0 }); tul.m.material.opacity = 1 - gone; tul.sh.material.opacity = 0.46 * (1 - gone); }
    if (t > KSH - 0.15) { const k = sorry * (1 - ramp(t, at(9, 0) - 0.3, 0.3)); if (k > 0.01) { go(tul, t, TU[0], 0.16 + Math.sin(t * 1.6) * 0.012, TU[2] - 0.22, { facing: -1, arm: 'pranam', expr: t > PIG ? 'serene' : 'sad', glow: 0.8 }); tul.m.material.opacity = 0.9 * k; tul.sh.visible = false; } }
    loose.visible = t >= FALL; { const q = malaAt(t), u = t - FALL; loose.position.set(q[0], q[1] + 0.12 * (1 - ramp(t, landed - 0.1, 0.12)), q[2]); loose.rotation.set(-Math.PI / 2 * ramp(t, landed - 0.16, 0.18), 0, u < 0.55 ? u * 0.9 : 0.5); loose.position.y = Math.max(0.03, loose.position.y); }
    plant.visible = mound.visible = t > PAU - 0.1; if (plant.visible) { const g = pc.getContext('2d'); g.clearRect(0, 0, 900, 960); tulsiPlant(g, 450, 925, 11.6, t, { grow: born, glow: 0, pot: false }); pT.needsUpdate = true; plant.position.set(TU[0], 0.02, TU[2]); mound.position.set(TU[0], 0, TU[2]); mound.scale.setScalar(Math.max(0.01, born)); }
    shal.visible = t > VIS - 0.1; { const k = ramp(t, VIS - 0.05, 0.5); shal.position.set(TU[0] + 0.1, (1 - k) * 0.5, TU[2] + 0.46); shal.scale.setScalar(Math.max(0.01, k) * 1.25); shG.position.set(TU[0] + 0.1, 0.18, TU[2] + 0.36); shG.scale.setScalar(0.9 + 0.8 * Math.exp(-Math.max(0, t - VIS) * 3)); shG.material.opacity = 0.65 * k; }
    // two garlands of light on "एक ... दो"
    [[ringA, at(5, 8), -0.36, 0], [ringB, DO, 0.36, 1.4]].forEach(([r, a, x, ph]) => { const k = ramp(t, a - 0.05, 0.3) * (1 - ramp(t, HE - 0.15, 0.4)); r.position.set(SLAB[0] + x, 2.22 + Math.sin(t * 2 + ph) * 0.03, SLAB[2] - 0.3); r.rotation.z = Math.sin(t * 1.8 + ph) * 0.05; r.scale.setScalar(0.7 + 0.3 * k + 0.25 * Math.exp(-Math.max(0, t - a) * 6)); r.material.opacity = k; });
    // Riddhi and Siddhi come as light behind him
    const rs = ramp(t, PAR + 0.05, 0.7); if (rs > 0.01) { for (const [a, x, f] of [[rid, -1.34, 1], [sid, 0.12, -1]]) { go(a, t, x, 0, -1.5, { facing: f, arm: 'pranam', armT: 1, expr: 'serene', glow: 0.55 * (1 - rs) + 0.08 }); a.m.material.opacity = rs; a.sh.material.opacity = 0.46 * rs; } rsG.position.set(SLAB[0], 1.35, -1.8); rsG.scale.set(4.6, 3.2, 1); rsG.material.opacity = 0.5 * rs * (0.7 + 0.6 * Math.exp(-(t - PAR) * 2)); }
    bless.material.color.set(t < at(9, 0) ? 0xffa52e : 0xffd27a); if (t > KSH - 0.15 && t < at(9, 0)) { bless.position.set(TU[0], 1.3, TU[2] - 0.4); bless.scale.setScalar(2.6); bless.material.opacity = 0.95 * sorry; } burst.position.set(TU[0], 0.8, TU[2] + 0.3); burst.scale.setScalar(1 + 2.4 * ramp(t, PAU - 0.2, 0.6)); burst.material.opacity = t > PAU - 0.2 ? (t < PAU + 0.05 ? ramp(t, PAU - 0.2, 0.25) : Math.exp(-(t - PAU - 0.05) * 3.6)) * 0.9 : 0;
    { if (t >= at(9, 0)) bless.material.opacity = 0; const k = ramp(t, at(9, 0) - 0.1, 0.4) * (1 - ramp(t, at(9, 5), 0.5)), c = cl((t - at(9, 0)) / 0.7); palm.position.set(mix(SLAB[0] - 0.42, TU[0], c), mix(1.28, 0.6, c) + Math.sin(c * 3.1) * 0.3, mix(SLAB[2] + 0.2, TU[2] + 0.15, c)); palm.scale.setScalar(0.5 + c * 0.5); palm.material.opacity = k * 0.95; if (t >= at(9, 0)) { bless.position.set(TU[0], 0.62, TU[2] - 0.1); bless.scale.setScalar(2.1 + Math.sin(t * 2) * 0.08); } if (t >= at(9, 0)) bless.material.opacity = 0.34 * blessed * (1 - 0.6 * ramp(t, PAR, 0.5)); }
    // leaves on the wind, then the spiral
    const sp = ramp(t, at(7, 6) - 0.35, 0.5) * (1 - ramp(t, PAU + 0.3, 0.55)), lw = storm * (1 - ramp(t, PAU, 0.5)); leaves.visible = sp > 0.01 || lw > 0.01 || gold > 0.01; for (let i = 0; i < NL; i++) { const spiral = i < 170; let s = 0; if (spiral && sp > 0.01) { const u = (t - at(7, 6) + 0.35) * (0.75 + R(i) * 0.5) + R(i + 3) * 0.6, a = u * 5.2 + i * 2.4, k = cl(u / 1.3), r = mix(0.95, 0.34, k) + R(i + 6) * 0.14; Q.position.set(TU[0] + Math.cos(a) * r, 0.05 + ((k * 1.7 + R(i + 9) * 0.5) % 1.8), TU[2] + Math.sin(a) * r); Q.rotation.set(a, u * 6 + i, a * 0.7); s = sp * (0.7 + R(i + 1) * 0.7); } else if (!spiral && (lw > 0.01 || gold > 0.01)) { const u = ((t * (0.55 + R(i) * 0.4) * (lw > 0.05 ? 1 : 0.35) + R(i + 2) * 3) % 1.6) / 1.6; Q.position.set(mix(3.4, -3.4, u), 0.3 + R(i + 5) * 2.2 + Math.sin(u * 9 + i) * 0.25, 1.9 - R(i + 7) * 4.4); Q.rotation.set(u * 14 + i, u * 9, i); s = lw * 0.9; } Q.scale.setScalar(Math.max(0.0001, s)); Q.updateMatrix(); leaves.setMatrixAt(i, Q.matrix); } leaves.instanceMatrix.needsUpdate = true;
  }, { shake: [{ t: KRO, amp: 0.03, dur: 0.5 }, { t: PAU, amp: 0.012, dur: 0.4 }] });

  // ---------- 3. back in the mandir ----------
  const HAM = at(10, 4), AAJ = at(11, 0), SAA = at(11, 5), AIS = at(12, 0), FOL = at(12, 3), GAN = at(12, 8), PT = [1.62, 0, -1.6];
  fly(wm, OUT, [
    { t: OUT - 0.02, p: [0.5, 0.62, 0.12], l: [0.1, 0.9, -0.6], fov: 52, y: 960 },
    { t: OUT + 0.42, p: [0.1, 1.36, 2.85], l: [-0.14, 1.3, -0.3], fov: 48, roll: -0.02, y: 930 },
    { t: HAM - 0.2, p: [0.1, 1.35, 2.7], l: [-0.12, 1.3, -0.3], fov: 48, y: 930 },
    { t: HAM + 0.3, p: [0.3, 1.42, 1.95], l: [0.14, 1.28, -0.7], fov: 47, roll: 0.02, y: 930 },
    { t: AAJ - 0.2, p: [0.28, 1.42, 1.8], l: [0.14, 1.28, -0.7], fov: 47, y: 930 },
    { t: AAJ + 0.14, p: [-0.28, 1.36, 1.55], l: [B0[0] + 0.04, 1.3, 0.02], fov: 41, roll: -0.02, y: 880 },
    { t: AIS - 0.24, p: [-0.34, 1.35, 1.32], l: [B0[0] + 0.04, 1.32, 0.02], fov: 40, y: 880 },
    { t: AIS + 0.14, p: [1.62, 1.35, 0.95], l: [2.02, 0.98, -2.2], fov: 42, roll: 0.03, y: 930 },
    { t: FOL - 0.1, p: [1.68, 1.3, 0.75], l: [2.04, 0.95, -2.2], fov: 41, y: 930 },
    { t: FOL + 0.75, p: [0.98, 1.5, 3.3], l: [0.84, 1.34, -1.0], fov: 56, y: 930 },
    { t: 60, p: [0.7, 1.62, 6.4], l: [0.78, 1.4, -1.0], fov: 56, y: 930 }],
  (t) => { const end = ramp(t, FOL, 1.2); room.update(t, { bless: 0.25 + 0.55 * end }); idol(t, { lookX: t < AIS ? -1.1 : 0.7 * (1 - end) });
    const pot = t > AIS - 0.08, br = ramp(t, SAA - 0.15, 0.5) * (1 - ramp(t, SAA + 0.62, 0.45));
    if (!pot) { const d = t < HAM + 0.75; go(bh, t, B0[0] + 0.12 * ramp(t, OUT + 0.3, 0.6) * (1 - ramp(t, AAJ - 0.2, 0.3)), 0, 0.02, t < AAJ - 0.1 ? { facing: 1, arm: 'offer', held: d ? 'durva' : 'none', expr: d ? 'tender' : 'happy', lookX: 1.1, lookY: 0.4 } : { facing: 1, arm: 'heart', armT: ramp(t, AAJ - 0.1, 0.35), expr: br > 0.2 ? 'serene' : 'tender', blink: br > 0.3 ? 1 : 0, lookX: 0.4, lookY: 0 }, { dy: 0 }); bh.m.position.y = br * 0.022; }
    else go(bh, t, ...PT, t < FOL + 0.25 ? { facing: 1, arm: 'offer', held: t < AIS + 0.45 ? 'tulsi' : 'none', expr: 'happy', lookX: 1, lookY: 0.8 } : { facing: -1, arm: 'pranam', armT: ramp(t, FOL + 0.25, 0.4), expr: 'happy' });
    { const k = ramp(t, HAM + 0.72, 0.22); grass.visible = k > 0.01; grass.position.set(SEAT[0] - 0.36, 1.06 + (1 - k) * 0.1, SEAT[2] + 0.36); grass.scale.setScalar(Math.max(0.01, k)); sprW.position.set(SEAT[0] - 0.36, 1.1, SEAT[2] + 0.2); sprW.scale.setScalar(0.7); sprW.material.opacity = 0.5 * k * Math.exp(-Math.max(0, t - HAM - 0.8) * 1.2); }
    laid.visible = t > AIS + 0.45; laid.position.set(2.12, 0.6, -2.44); sprG.position.set(2.05, 1.0, -2.5); sprG.scale.setScalar(1.5); sprG.material.opacity = 0.3 * ramp(t, AIS + 0.2, 0.5); });

  const all = [gan, bh, dev, tul, rid, sid], glows = [aura, burst, palm, bless, shG, rsG, sprG, sprW, rays, ringA, ringB];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null, heads = [];
  const faceAll = (w) => { if (w === wg) bank.face(); const C = w.cam.position; for (const a of all) if (a.w === w && a.m.visible) a.face(); for (const m of w === wg ? [plant, ringA, ringB] : [grass, laid]) m.rotation.y = Math.atan2(C.x - m.position.x, C.z - m.position.z); };
  const px = (w, P) => { v.set(...P).project(w.cam); return { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, on: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 }; };
  return (ctx, t, opts = {}) => {
    if (last !== t) { last = t; let i = F.length - 1; while (i > 0 && t < F[i].from) i--; const f = F[i], rig = f.rig, w = f.w, env = opts.env, sp = [4, 7, 9].some((l) => t > at(l, 0) - 0.05 && t < at(l + 1, 0) - 0.15); talk = env && sp ? cl(env[Math.round(t * (opts.envRate || 60))] * 1.4 || 0) : 0;
      let first = true; rig.smooth = t < 0.02 ? 0 : 2; w.t = t;
      rig.expose(t, () => { if (first) { first = false; for (const a of all) { a.on = false; a.m.material.opacity = 1; a.sh.material.opacity = 0.46; } for (const g of glows) g.material.opacity = 0; grass.visible = laid.visible = false; f.stage(t); for (const a of all) if (!a.on) a.m.visible = a.sh.visible = false; for (const g of glows) g.visible = g.material.opacity > 0.003; } faceAll(w); w.shoot(); }, g2);
      if (i === 0) { const no = Math.max(1 - ramp(t, 0.18, 0.3), ramp(t, MANA - 0.03, 0.12)) * (1 - ramp(t, KISKA - 0.05, 0.25)), k = px(w, [TIP[0], TIP[1], TIP[2]]); if (no > 0.01) notHere(g2, k.x, k.y, (t < 1 ? 66 : 92 + 60 * Math.exp(-(t - MANA) * 9)) * 1, 0.96 * no, t); }
      const sweep = Math.max(0, 1 - Math.abs(t - IN) / 0.2, 1 - Math.abs(t - OUT) / 0.22); if (sweep > 0.01) { const k = sm(sweep), q = g2.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.72); q.addColorStop(0, `rgba(255,252,232,${Math.min(1, k * 1.15)})`); q.addColorStop(0.5, `rgba(255,214,130,${k * 0.95})`); q.addColorStop(1, `rgba(240,130,40,${k * 0.85})`); g2.fillStyle = q; g2.fillRect(0, 0, W, H); } // the light of the flame
      const ps = i === 0 ? 0 : i === 1 ? ramp(t, VIS, 0.8) : ramp(t, FOL, 1); if (ps > 0.01) for (let n = 0; n < 24; n++) { const s = 0.5 + R(n) * 0.8, y = ((R(n + 40) * 2100 + t * (90 + 80 * R(n + 7))) % 2100) - 90, x = R(n + 80) * W + Math.sin(t * 1.1 + n) * 46; g2.save(); g2.translate(x, y); g2.rotate(t * (R(n + 3) - 0.5) * 2 + n); g2.scale(s, s * (0.55 + 0.45 * Math.sin(t * 2 + n))); g2.globalAlpha = 0.85 * ps; g2.fillStyle = n % 3 ? '#ffb43a' : '#ff8a1f'; g2.strokeStyle = 'rgba(130,50,8,0.55)'; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(0, -17); g2.bezierCurveTo(15, -11, 13, 11, 0, 15); g2.bezierCurveTo(-13, 11, -15, -11, 0, -17); g2.fill(); g2.stroke(); g2.restore(); } // marigold petals
      heads = []; for (const a of all) if (a.w === w && a.m.visible) { const P = a.m.position, h = a === gan ? 0.86 : a === dev ? 1.08 : a === bh ? 1.42 : a === tul ? 1.48 : 1.4; const q = px(w, [P.x, P.y + h, P.z]); if (q.on) heads.push({ x: q.x, y: q.y, r: 200 / v.set(P.x, P.y + h, P.z).distanceTo(w.cam.position) }); } }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); return heads;
  };
}
