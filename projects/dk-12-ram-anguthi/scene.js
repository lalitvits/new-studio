// dk-12 in 3D, one flying camera per place (RULES 8.0d, camera_plan.md): Patal lok, Ayodhya (palace and gate), the dive through the crack, Patal lok again.
// build(project) returns draw(ctx, t, opts) -> heads on screen. Every moment comes from the word clock: at(line, word) = the second that word starts.
import { World, THREE, patal, PEAK, heapY } from '../../js/world3d/patal.js';
import { ayodhya3d, dive, mid, CRACK, GX } from '../../js/world3d/ayodhya3d.js';
import { Actor } from '../../js/world3d/vaigai.js';
import { Rig } from '../../js/world3d/camera.js';
import { drawCharacter, pose } from '../../js/draw/character.js';

const W = 1080, H = 1920, M = 1.57; // metres of 100 drawing units
const cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ramp = (t, a, d) => sm((t - a) / d), R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, blinkAt = (t, n = 3.7) => Math.max(0, 1 - Math.abs((t % n) - n * 0.6) * 9);
const lerp3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

export async function build(p) {
  await document.fonts.load('900 40px "DK Deva"', 'राम');
  const L = p.script.lines.map((l) => l.text.split(/\s+/).length), idx = (l, k) => { let i = k; for (let q = 0; q < l; q++) i += L[q]; return i; }, at = (l, k = 0) => p.voice.clock[idx(l, k)]?.t ?? 999, till = (l, k) => p.voice.clock[idx(l, k)]?.end ?? 999, who = (id) => p.characters.find((c) => c.id === id);
  const cine = { mood: 'indoorWarm', env: 'day', envIntensity: 0.55, exposure: 1, bloom: 0.4, vignette: 0.45, dof: { aperture: 0.2, max: 12 }, ...(p.series.cinema || {}) };
  const wp = new World(W, H, cine), cave = patal(wp), wa = new World(W, H, { ...cine, mood: 'day', envIntensity: 0.5, exposure: 0.94, bloom: 0.35 }), ay = ayodhya3d(wa), wd = new World(W, H, { ...cine, bloom: 0.5 }), hole = dive(wd);
  wp.cam.near = 0.03; let talk = 0;
  const actor = (w, id, o, m = M) => { const a = new Actor(w, { mood: 'indoorWarm', ...o }, (g, t, q) => { const { fx, lt = 99, ...act } = a.act, po = pose({ t: t + (a.ph || 0), view: 'three', blink: blinkAt(t + (a.ph || 0)), ...act }); po.fx = fx || {}; po.lt = lt; drawCharacter(g, who(id), po, { x: q.ax, y: q.ay, height: m * q.ppm, shadow: false }); }); a.act = {}; a.w = w; return a; };
  const go = (a, t, x, y, z, act, o = {}) => { a.act = act; a.on = true; a.pose(t, { x, y, z, ...o }); const s = o.size ?? 1; a.m.scale.setScalar(s); a.sh.scale.set(a.sw[0] * s, a.sw[1] * s, 1); if (o.air) a.sh.visible = false; };
  // ---------- the people ----------
  const han = actor(wp, 'c_hanuman', { cw: 1700, ch: 1900, ppm: 860, ax: 800, ay: 1840, shadow: [0.5, 0.24] });
  const vas = actor(wp, 'c_vasuki', { cw: 1900, ch: 1900, ppm: 400, ay: 1800, shadow: [0.1, 0.1] }, 3.5); vas.m.material.alphaTest = 0.34;
  const ram = actor(wa, 'c_ram', { cw: 1500, ch: 1900, ppm: 880, ax: 700, mood: 'day', shadow: [0.42, 0.2] }, 1.6), yam = actor(wa, 'c_yam', { cw: 1500, ch: 1900, ppm: 800, ax: 700, mood: 'day' }, 1.62);
  const hg = actor(wa, 'c_hanuman', { cw: 1800, ch: 1900, ppm: 800, ax: 900, ay: 1840, mood: 'day', shadow: [0.5, 0.24] }), hd = actor(wd, 'c_hanuman', { cw: 1700, ch: 1700, ppm: 620, ax: 850, ay: 1400, shadow: [0.01, 0.01] });
  const all = [han, vas, ram, yam, hg, hd]; for (const a of all) a.sw = [a.sh.scale.x, a.sh.scale.y];
  // ---------- rings that act ----------
  const ringIn = (w, s) => { const G = new THREE.Group(), src = cave.one(0, -50, 0, s, 0, 0, 0); cave.hide = src; src.parent.remove(src); src.position.set(0, 0, 0); G.add(src); w.scene.add(G); G.userData.s = s; return G; };
  const give = ringIn(wp, 0.085), rA = ringIn(wp, 0.125), rB = ringIn(wp, 0.125), fall = ringIn(wa, 0.06), deep = ringIn(wd, 0.13), held = ringIn(wa, 0.06);
  // big seals on the slope for the macro flight, faces to the camera
  const PATH = [[-0.3, 4.55], [0.55, 4.5], [1.35, 4.42], [2.1, 4.3], [0.2, 3.95], [1.0, 3.9], [1.75, 3.85]].map(([x, r], i) => { const z = PEAK[2] + Math.sqrt(Math.max(0, r * r - (x - PEAK[0]) ** 2)), y = heapY(x, z) + 0.36, g = cave.one(x, y, z, 0.24, 1.15 + (R(i) - 0.5) * 0.3, (R(i + 3) - 0.5) * 0.5, 0); return { g, p: [x, y, z] }; });
  // Vasuki's neck comes out of three heaped coils beside the mountain
  const VP = [-2.55, 0.7, -2.7], coil = new THREE.Group(); [[1.0, 0.36, 0.34], [0.86, 0.9, 0.32], [0.66, 1.36, 0.28]].forEach(([r, y, th], i) => { const t = new THREE.TorusGeometry(r, th, 20, 90).rotateX(Math.PI / 2), m = new THREE.Mesh(t, cave.skin.clone()); m.material.map = cave.skin.map.clone(); m.material.map.repeat.set(20, 3); m.material.map.needsUpdate = true; m.position.set(Math.sin(i * 2) * 0.06, y, 0); m.rotation.z = (i - 1) * 0.05; m.castShadow = m.receiveShadow = true; coil.add(m); }); coil.position.set(VP[0], 0, VP[2]); wp.scene.add(coil);
  const vg = wp.glow(VP[0], 3.9, VP[2] - 0.5, 5, 0xffc860, 0), stone = wp.glow(0, 0, 0, 1, 0xfff0b0, 0); vg.renderOrder = -2;
  // ---------- the wheel of ages: a turning ring of stars; in each of its lights the same small scene plays ----------
  const WC = [0.75, 7.0, -3.2], WR = 1.95, NS = 8, wheel = new THREE.Group(); wheel.position.set(...WC); wp.scene.add(wheel);
  const galT = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.translate(512, 512); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5200; i++) { const arm = i % 4, k = Math.pow(R(i), 0.7), a = arm * Math.PI / 2 + k * 4.4 + (R(i + 3) - 0.5) * (0.9 - k * 0.3), r = 60 + k * 440, s = 1 + R(i + 9) ** 6 * 6, col = R(i + 5) > 0.72 ? '150,210,255' : R(i + 5) > 0.3 ? '255,216,140' : '255,150,110'; const q = g.createRadialGradient(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * r, Math.sin(a) * r, s * 3); q.addColorStop(0, `rgba(${col},${(0.9 - k * 0.45)})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(Math.cos(a) * r - s * 3, Math.sin(a) * r - s * 3, s * 6, s * 6); } const q = g.createRadialGradient(0, 0, 0, 0, 0, 500); q.addColorStop(0, 'rgba(255,226,150,0.5)'); q.addColorStop(0.3, 'rgba(255,170,90,0.18)'); q.addColorStop(1, 'rgba(120,80,200,0)'); g.fillStyle = q; g.fillRect(-512, -512, 1024, 1024); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const gal = new THREE.Mesh(new THREE.PlaneGeometry(WR * 3.5, WR * 3.5), new THREE.MeshBasicMaterial({ map: galT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); gal.position.z = -0.2; wheel.add(gal);
  const goldM = new THREE.MeshStandardMaterial({ color: '#ffb23a', roughness: 0.28, metalness: 0.95, emissive: '#7a3a00', emissiveIntensity: 0.5, transparent: true }); const rimW = new THREE.Mesh(new THREE.TorusGeometry(WR, 0.028, 12, 120), goldM); wheel.add(rimW);
  const cs = document.createElement('canvas'); cs.width = 480; cs.height = 480 * 2; const sT = [0, 1].map((k) => { const c = document.createElement('canvas'); c.width = c.height = 480; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t, k }; });
  const tiny = pose({ t: 0, view: 'three', facing: 1, arm: 'heart', expr: 'happy' }); // the small scene: a crack of light, the ring falls, Hanuman ji arrives beside the mountain and looks up
  const play = (S, t) => { const g = S.c.getContext('2d'), u = (((t - at(11, 6) + 0.05) * 0.26 + S.k * 0.5 + 9) % 1), C = 240; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 480, 480); g.save(); g.beginPath(); g.arc(C, C, 216, 0, 7); g.clip(); const q = g.createRadialGradient(C, 90, 10, C, C, 300); q.addColorStop(0, '#ffcf78'); q.addColorStop(0.3, '#a8502c'); q.addColorStop(1, '#2a1030'); g.fillStyle = q; g.fillRect(0, 0, 480, 480); g.fillStyle = 'rgba(255,232,170,0.35)'; g.beginPath(); g.moveTo(C - 16, 0); g.lineTo(C + 16, 0); g.lineTo(C + 90, 480); g.lineTo(C - 90, 480); g.fill();
    g.fillStyle = '#c87a1e'; g.beginPath(); g.moveTo(250, 440); g.quadraticCurveTo(330, 330, 366, 232); g.quadraticCurveTo(410, 330, 500, 440); g.fill(); for (let i = 0; i < 90; i++) { const y = 250 + R(i) * 185, x = 366 + (R(i + 4) - 0.5) * (y - 226) * 1.1; g.strokeStyle = i % 3 ? '#ffd468' : '#fff2b8'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(x, y, 7, 5, R(i) * 3, 0, 7); g.stroke(); } g.fillStyle = '#3a1830'; g.fillRect(0, 436, 480, 50);
    const f = cl(u / 0.42), x = mix(C + 4, 352, f * f), y = mix(20, 262, f * f); if (u < 0.5) { g.save(); g.translate(x, y); g.rotate(u * 16); g.strokeStyle = '#7a3c08'; g.lineWidth = 15; g.beginPath(); g.ellipse(0, 0, 25, 25 * Math.abs(Math.cos(u * 11)) + 5, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffdc74'; g.lineWidth = 9; g.stroke(); g.restore(); }
    const e = sm((u - 0.3) / 0.3) * (1 - sm((u - 0.92) / 0.08)); if (e > 0.01) { const po = { ...tiny, t, lt: 99, fx: { aura: 0.2, pose: u < 0.56 ? 'fly' : 'stand' } }; drawCharacter(g, who('c_hanuman'), po, { x: mix(-50, 158, e), y: 438 - (1 - e) * 130, height: 248, shadow: false }); } g.restore();
    g.lineWidth = 17; const r = g.createLinearGradient(0, 20, 0, 460); r.addColorStop(0, '#fff2b4'); r.addColorStop(0.5, '#e8a02c'); r.addColorStop(1, '#8a5210'); g.strokeStyle = r; g.beginPath(); g.arc(C, C, 222, 0, 7); g.stroke(); S.t.needsUpdate = true; };
  const disc = Array.from({ length: NS }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.64, 48), wp.flat({ map: sT[i % 2].t, transparent: true, fog: false })), g = wp.glow(0, 0, -0.05, 2, 0xffc468, 0, wheel); wheel.add(m); return { m, g, i }; });
  const turn = (t) => { const a = at(11, 1) - 0.4; return (t - a) * 0.16 + 0.5 * ramp(t, at(13, 2) - 0.1, 1.1); };
  const discAt = (t) => { const a = turn(t) + 6 / NS * Math.PI * 2; return [WC[0] + Math.cos(a) * WR, WC[1] + Math.sin(a) * WR, WC[2]]; };
  const wheelAt = (t, k) => { wheel.visible = k > 0.005; if (!wheel.visible) return; const A = turn(t); wheel.rotation.x = -0.02; wheel.scale.setScalar(0.72 + 0.28 * k); gal.rotation.z = -t * 0.12; gal.material.opacity = 0.85 * k; goldM.opacity = k; for (const S of sT) play(S, t); for (const d of disc) { const a = A + d.i / NS * Math.PI * 2, kk = ramp(t, at(11, 1) - 0.2 + d.i * 0.13, 0.35) * k; d.m.position.set(Math.cos(a) * WR, Math.sin(a) * WR, 0.03); d.m.scale.setScalar(Math.max(0.01, kk)); d.g.position.set(Math.cos(a) * WR, Math.sin(a) * WR, -0.06); d.g.scale.setScalar(1.9); d.g.material.opacity = 0.4 * kk; d.g.visible = true; } };

  const F = [], fly = (w, from, keys, stage, o = {}, move = null) => F.push({ w, from, rig: new Rig(w, keys, { drift: 0.008, smooth: 2, ...o }), stage, move }) /* move(tt): things the camera rides with, placed again in every exposure so they stay sharp */;
  const B = [-0.36, 0, 0.3], PALM = [0.06, 1.0, 0.32];

  // ---------- 1. the hook: Patal lok ----------
  const EK = at(0, 2), MIL = at(0, 7), PAH = at(0, 13), HAR = at(1, 0), SHR = at(1, 3), AY = at(2, 0) - 0.15;
  const SE = PATH[1].p;
  fly(wp, 0, [
    { t: 0, p: [0.1, 0.72, 3.75], l: [0.1, 1.42, 0], fov: 55, y: 930, focus: 3.5 },
    { t: EK - 0.25, p: [0.06, 0.78, 3.4], l: [0.08, 1.43, 0], fov: 55, y: 930, focus: 3.1 },
    { t: EK + 0.15, p: [0.34, 1.0, 2.0], l: [-0.08, 1.24, 0.3], fov: 47, roll: -0.03, y: 1080 },
    { t: at(0, 4) - 0.05, p: [0.28, 1.03, 1.82], l: [-0.08, 1.25, 0.3], fov: 46, y: 1080 },
    { t: at(0, 5), p: [-0.05, 1.42, 1.85], l: [B[0] + 0.02, 1.48, 0.3], fov: 45, y: 1060 },
    { t: MIL - 0.1, p: [-0.1, 1.46, 1.7], l: [B[0] + 0.03, 1.5, 0.3], fov: 45, y: 1060 },
    { t: MIL + 0.45, p: [1.5, 1.1, 1.1], l: [1.0, 1.4, -4.0], fov: 56, roll: 0.05, y: 960 },
    { t: at(0, 11), p: [1.7, 2.1, 0.5], l: [0.95, 2.7, -5], fov: 58, roll: 0.02, y: 960 },
    { t: PAH + 0.12, p: [1.2, 4.6, 3.3], l: [0.8, 3.5, -5.6], fov: 60, y: 960 },
    { t: HAR - 0.2, p: [1.1, 4.5, 3.0], l: [0.8, 3.5, -5.6], fov: 60, y: 960 },
    { t: HAR + 0.25, p: [SE[0] - 0.3, SE[1] + 0.85, SE[2] + 1.75], l: [SE[0] + 0.05, SE[1] + 0.1, SE[2]], fov: 44, roll: 0.03, y: 900 },
    { t: SHR - 0.1, p: [SE[0] - 0.12, SE[1] + 0.72, SE[2] + 1.35], l: SE, fov: 43, y: 900, ease: 'linear' },
    { t: AY - 0.28, p: [SE[0], SE[1] + 0.62, SE[2] + 1.02], l: SE, fov: 42, y: 900, ease: 'linear' },
    { t: AY + 0.02, p: [SE[0], SE[1] + 0.13, SE[2] + 0.2], l: SE, fov: 42, y: 930, ease: 'in' }],
  (t) => { cave.update(t, { glow: 0.5 * ramp(t, PAH - 0.1, 0.3) * (1 - ramp(t, HAR, 0.4)) }); coil.visible = false; wheel.visible = false; give.visible = rA.visible = rB.visible = false;
    if (t < MIL + 0.9) go(han, t, ...B, { facing: 1, arm: 'give', expr: 'wonder', talk: 0.5 - 0.3 * ramp(t, 0.4, 0.5), browPop: 3, lookX: t > EK - 0.2 && t < at(0, 5) ? 0.4 : 1.1, lookY: t > EK - 0.2 && t < at(0, 5) ? 0.9 : 0, tilt: -1.8, blink: t < 2.1 ? 0 : blinkAt(t + 1.2), fx: { palmRing: 1, aura: 0.28, wind: 0.5 } }); });

  // ---------- 2. Ayodhya: the palace, the gate, the palace ----------
  const RP = [-0.1, 0, -0.85], GA = at(3, 0) - 0.12, AAH = at(3, 4), DWR = at(3, 10), HJI = at(3, 12), PA2 = at(4, 0) - 0.12, ANG = at(4, 4), GIR = at(4, 9), HN = at(5, 0) - 0.14, NAN = at(5, 2), DIVE = at(5, 5) - 0.05;
  const HAND = [RP[0] + 0.45, 1.15, RP[2] + 0.04], RF = [RP[0] + 0.03, 1.72, RP[2]], FT = GIR + 0.02, fallAt = (t) => { const u = Math.max(0, t - FT), k = cl(u / 0.5); return [mix(HAND[0], CRACK[0], k), Math.max(-1.5, HAND[1] - 4.3 * u * u), mix(HAND[2], CRACK[2], k)]; };
  fly(wa, AY, [
    { t: AY - 0.02, p: [1.9, 2.1, 1.4], l: [0.55, 2.0, -4], fov: 60, roll: 0.05, y: 960 },
    { t: at(2, 3) + 0.25, p: [0.75, 1.3, 2.15], l: [0.12, 1.42, -0.9], fov: 53, y: 960 },
    { t: at(2, 9), p: [0.35, 1.45, 1.35], l: [RF[0] + 0.1, 1.55, RF[2]], fov: 50, roll: -0.01, y: 930 },
    { t: GA + 0.02, p: [0.25, 1.5, 1.05], l: [RF[0] + 0.1, 1.6, RF[2]], fov: 49, y: 930 }],
  (t) => { ay.aim('palace'); ay.update(t); fall.visible = held.visible = false; go(ram, t, ...RP, { facing: 1, arm: 'down', expr: t < at(2, 9) - 0.2 ? 'serene' : 'happy', lookX: 1.1 - 1.0 * ramp(t, at(2, 9) - 0.2, 0.5) }); });
  const YP = [GX - 0.85, 0, 0.55], HP = [GX + 0.42, 0.28, -2.2];
  fly(wa, GA, [
    { t: GA - 0.02, p: [GX - 0.2, 5.4, 7.5], l: [GX, 4.3, -3], fov: 60, roll: -0.05, y: 960 },
    { t: at(3, 1) + 0.35, p: [GX + 0.55, 1.2, 4.0], l: [GX - 0.25, 1.75, -1], fov: 57, y: 960 },
    { t: AAH - 0.1, p: [GX + 0.2, 1.45, 2.35], l: [YP[0] + 0.12, 1.5, YP[2]], fov: 47, roll: 0.02, y: 930 },
    { t: DWR - 0.14, p: [GX + 0.12, 1.46, 2.15], l: [YP[0] + 0.12, 1.5, YP[2]], fov: 47, y: 930 },
    { t: DWR + 0.24, p: [GX - 0.1, 1.15, 1.5], l: [HP[0] - 0.05, 1.5, HP[2]], fov: 52, roll: -0.04, y: 960 },
    { t: PA2 + 0.02, p: [GX + 0.02, 1.25, 0.95], l: [HP[0] - 0.03, 1.56, HP[2]], fov: 50, y: 960 }],
  (t) => { ay.aim('gate'); ay.update(t); const stop = ramp(t, AAH - 0.15, 0.3), x = mix(YP[0] - 0.75, YP[0], ramp(t, GA, 1.1)), back = 0.1 * Math.sin(cl((t - at(3, 6)) / 0.5) * Math.PI);
    if (t < DWR + 0.5) go(yam, t, x - back, t < at(3, 2) ? Math.abs(Math.sin(t * 6)) * 0.018 : 0, YP[2], { facing: 1, held: 'trishul', arm: 'down', expr: stop > 0.5 ? 'thinking' : 'neutral', lookX: 1.2 });
    go(hg, t, ...HP, { facing: -1, arm: 'gada', held: 'gada', expr: 'happy', lookX: t < HJI ? 1 : 0.2, browPop: 1.5 * Math.exp(-Math.max(0, t - HJI) * 4) * (t > HJI ? 1 : 0), fx: { aura: 0.35, wind: 0.6 } }); });
  const TH = [0.98, 0, -0.1];
  fly(wa, PA2, [
    { t: PA2 - 0.02, p: [0.5, 1.56, 0.75], l: [RF[0] + 0.05, 1.56, RF[2]], fov: 46, roll: 0.03, y: 920 },
    { t: at(4, 3), p: [0.3, 1.58, 0.35], l: [RF[0] + 0.02, 1.62, RF[2]], fov: 44, y: 900 },
    { t: ANG - 0.12, p: [0.28, 1.58, 0.28], l: [RF[0] + 0.02, 1.62, RF[2]], fov: 44, y: 900 },
    { t: ANG + 0.25, p: [0.5, 1.42, 0.85], l: [HAND[0] - 0.2, HAND[1] + 0.2, HAND[2]], fov: 47, roll: -0.03, y: 930 },
    { t: FT - 0.04, p: [0.52, 1.42, 0.7], l: [HAND[0] - 0.15, HAND[1] + 0.16, HAND[2]], fov: 46, y: 930 },
    { t: FT + 0.34, p: (t) => { const q = fallAt(t); return [q[0] + 0.22, q[1] + 0.7, q[2] + 0.95]; }, l: fallAt, fov: 48, roll: 0.04, y: 940 },
    { t: FT + 0.62, p: [0.72, 0.85, 0.75], l: [CRACK[0], 0.02, CRACK[2]], fov: 50, y: 940 },
    { t: HN + 0.16, p: [0.8, 1.05, 2.3], l: [0.72, 0.95, -0.2], fov: 54, roll: -0.02, y: 980 },
    { t: NAN - 0.06, p: [0.8, 1.05, 2.2], l: [0.72, 0.95, -0.2], fov: 54, y: 980 },
    { t: NAN + 0.3, p: [0.8, 0.95, 2.05], l: [0.76, 0.8, -0.2], fov: 54, y: 980 },
    { t: NAN + 0.64, p: [0.86, 0.3, 0.55], l: [0.95, 0.1, -0.12], fov: 50, roll: 0.03, y: 980 },
    { t: DIVE - 0.38, p: [0.84, 0.29, 0.5], l: [0.94, 0.1, -0.13], fov: 50, y: 980 },
    { t: DIVE - 0.1, p: [0.56, 0.36, 0.4], l: [CRACK[0] + 0.04, 0.06, CRACK[2]], fov: 50, y: 980 },
    { t: DIVE + 0.03, p: [CRACK[0], 0.1, CRACK[2] + 0.07], l: [CRACK[0], -0.4, CRACK[2] - 0.03], fov: 55, y: 980, ease: 'in' }],
  (t) => { ay.aim('palace'); ay.update(t); const has = t > ANG - 0.5; held.visible = has && t < FT; fall.visible = t >= FT && t < FT + 0.62;
    if (t < NAN + 0.15) go(ram, t, ...RP, { facing: 1, arm: 'give', armT: 1, expr: 'happy', lookX: t < at(4, 3) ? 0 : 0.9, lookY: t < at(4, 3) ? 0 : t < HN ? 1 : 0.5 }); held.position.set(HAND[0], HAND[1] + Math.sin(t * 2) * 0.005, HAND[2] + 0.05); held.rotation.set(0.9, 0.3, 0); if (fall.visible) { fall.position.set(...fallAt(t)); fall.rotation.set((t - FT) * 9, 0.4, (t - FT) * 5); }
    if (t > HN - 0.02) { const k = ramp(t, NAN - 0.02, 0.36), s = mix(1, 0.1, k), j = cl((t - (DIVE - 0.34)) / 0.3), x = mix(TH[0], CRACK[0], j), z = mix(TH[2], CRACK[2], j), y = Math.sin(j * Math.PI) * 0.16 - (j >= 1 ? 0.5 : 0); if (j < 1) go(hg, t, x, y, z, { facing: -1, arm: t < NAN ? 'pranam' : 'heart', expr: 'happy', lookX: 0.8, lookY: 0.5, fx: { aura: 0.4 + 0.5 * k, wind: 0.5 } }, { size: s, air: j > 0 }); tg.position.set(x, y + 0.75 * s, z - 0.05); tg.scale.setScalar(0.5 + 2.2 * Math.exp(-Math.max(0, t - NAN) * 5)); tg.material.opacity = 0.7 * ramp(t, NAN - 0.08, 0.15) * (j < 1 ? 1 : 0); } }, {}, (t) => { if (t >= FT) fall.position.set(...fallAt(t)); });
  const tg = wa.glow(0, 0, 0, 1, 0xffc860, 0); tg.material.depthTest = false;

  // ---------- 3. down the throat of rock ----------
  const PAT = at(5, 8) + 0.15, zAt = (t) => 3 + 24 * Math.pow(cl((t - DIVE) / (PAT - DIVE + 0.1)), 1.15);
  const HZ = (t) => { const z = zAt(t), m = mid(z); return [m[0] + Math.sin(t * 5) * 0.12, m[1] - 0.25 + Math.cos(t * 4) * 0.08, z]; }, RZ = (t) => { const z = zAt(t) + 1.25, m = mid(z); return [m[0] + 0.42 + Math.cos(t * 6) * 0.1, m[1] - 0.2 + Math.sin(t * 7) * 0.12, z]; };
  fly(wd, DIVE, [
    { t: DIVE - 0.02, p: (t) => { const z = zAt(t) + 4.6, m = mid(z); return [m[0], m[1] + 0.2, z]; }, l: HZ, fov: 62, roll: -0.35, y: 960 },
    { t: mix(DIVE, PAT, 0.5), p: (t) => { const z = zAt(t) + 3.2, m = mid(z); return [m[0] - 0.3, m[1] + 0.1, z]; }, l: HZ, fov: 62, roll: 0.16, y: 960 },
    { t: PAT + 0.02, p: (t) => { const z = zAt(t) + 2.5, m = mid(z); return [m[0] + 0.2, m[1] - 0.2, z]; }, l: HZ, fov: 64, roll: -0.05, y: 960 }],
  (t) => { const q = HZ(t); hole.update(t, q[2]); go(hd, t, q[0], q[1] - 0.55, q[2], { facing: 1, arm: 'heart', expr: 'happy', lookX: 0.8, fx: { pose: 'fly', aura: 0.4 } }, { size: 0.95, roll: Math.sin(t * 4) * 0.1, air: true }); deep.visible = true; deep.position.set(...RZ(t)); deep.rotation.set(t * 7, t * 3, t * 4); }, {}, (t) => { const q = HZ(t); hd.m.position.set(q[0], q[1] - 0.55, q[2]); deep.position.set(...RZ(t)); });

  // ---------- 4. Patal lok: Vasuki, the secret, the end ----------
  const NAG = at(6, 1), VAS = at(6, 2), DIK = at(6, 5), CHU = at(7, 0), HC = at(8, 0), SAB = at(8, 4), JAI = at(8, 6), RAZ = at(9, 0), KAL = at(11, 1), ANGR = at(11, 6), TUM = at(11, 10), JAB = at(12, 0), LEE = at(12, 3), SAM = at(13, 0), CHK = at(13, 2), JO = at(14, 0), USE = at(14, 4), PRE = at(14, 6), SVI = at(14, 8);
  const H2 = [0.35, 0, 0.1], HF = [H2[0] - 0.02, 1.5, H2[2]], VF = [VP[0], VP[1] + 2.7, VP[2]], SPOT = [-0.2, heapY(-0.2, -2.5) + 0.34, -2.5];
  const hands = { a: [H2[0] - 0.41, 1.36, H2[2] + 0.42], b: [H2[0] + 0.37, 1.36, H2[2] + 0.42] };
  fly(wp, PAT, [
    { t: PAT - 0.02, p: [0.4, 11, 1.5], l: [0.6, 2.0, -2.2], fov: 64, roll: 0.25, y: 960 },
    { t: NAG + 0.05, p: [1.7, 1.5, 4.0], l: [-0.1, 1.7, -2.0], fov: 60, roll: 0.03, y: 960 },
    { t: VAS + 0.3, p: [-0.15, 1.05, 3.2], l: [-1.25, 2.35, -1.7], fov: 60, y: 980 },
    { t: DIK, p: [0.05, 1.1, 3.9], l: [-0.55, 2.25, -1.9], fov: 62, y: 980 },
    { t: CHU - 0.15, p: [0.0, 1.15, 3.95], l: [-0.6, 2.25, -1.9], fov: 62, y: 980 },
    { t: CHU + 0.25, p: [-0.9, 2.3, 1.6], l: [VF[0] + 0.12, VF[1] - 0.12, VF[2]], fov: 50, roll: 0.02, y: 930 },
    { t: HC - 0.2, p: [-1.05, 2.45, 1.2], l: [VF[0] + 0.1, VF[1] - 0.08, VF[2]], fov: 50, y: 930 },
    { t: HC + 0.18, p: [0.2, 1.42, 2.35], l: [HF[0], HF[1] - 0.1, HF[2]], fov: 46, roll: -0.02, y: 900 },
    { t: SAB - 0.1, p: [0.24, 1.38, 2.25], l: [HF[0], HF[1] - 0.14, HF[2]], fov: 46, y: 900 },
    { t: SAB + 0.3, p: [0.34, 1.38, 2.75], l: [H2[0] - 0.03, 1.36, H2[2] + 0.1], fov: 48, y: 930 },
    { t: RAZ - 0.15, p: [0.33, 1.38, 2.65], l: [H2[0] - 0.03, 1.36, H2[2] + 0.1], fov: 48, y: 930 },
    { t: RAZ + 0.5, p: [0.2, 1.5, 4.05], l: [-0.35, 2.05, -1.5], fov: 60, y: 850 },
    { t: at(11, 0) - 0.1, p: [0.0, 1.55, 3.55], l: [-0.45, 2.15, -1.5], fov: 60, y: 850 },
    { t: KAL + 0.3, p: [-0.5, 1.6, 4.0], l: [-0.35, 4.0, -2.6], fov: 66, roll: 0.02, y: 1000 },
    { t: ANGR - 0.25, p: [-0.15, 2.2, 4.0], l: [0.3, 5.6, -3.0], fov: 62, y: 960 },
    { t: ANGR + 0.1, p: [0.7, 5.2, 4.3], l: [WC[0], WC[1] - 0.1, WC[2]], fov: 64, roll: -0.03, y: 930 },
    { t: at(11, 8) + 0.1, p: (t) => { const q = discAt(t); return [q[0] - 0.1, q[1] + 0.1, q[2] + 2.9]; }, l: discAt, fov: 52, y: 900 },
    { t: JAB - 0.3, p: (t) => { const q = discAt(t); return [q[0] - 0.05, q[1] + 0.05, q[2] + 2.3]; }, l: discAt, fov: 50, y: 900 },
    { t: JAB + 0.35, p: [-0.9, 2.3, 1.75], l: [VF[0] + 0.14, VF[1] - 0.12, VF[2]], fov: 50, roll: 0.02, y: 930 },
    { t: LEE - 0.2, p: [-0.95, 2.35, 1.6], l: [VF[0] + 0.14, VF[1] - 0.1, VF[2]], fov: 50, y: 930 },
    { t: LEE + 0.25, p: [0.25, 1.46, 2.2], l: HF, fov: 44, roll: -0.01, y: 900 },
    { t: SAM - 0.25, p: [0.3, 1.49, 1.35], l: [HF[0], HF[1] + 0.03, HF[2]], fov: 42, y: 900 },
    { t: CHK + 0.15, p: [0.6, 1.0, 4.3], l: [0.5, 4.5, -2.6], fov: 72, roll: 0.02, y: 1000 },
    { t: JO - 0.15, p: [0.4, 1.05, 4.5], l: [0.45, 4.3, -2.6], fov: 72, y: 1000 },
    { t: JO + 0.35, p: [1.15, 1.45, 1.9], l: [0.12, 1.22, -0.6], fov: 52, roll: -0.02, y: 940 },
    { t: USE + 0.1, p: [0.95, 1.5, 2.1], l: [0.02, 1.2, -0.9], fov: 52, y: 940 },
    { t: PRE + 0.2, p: [0.8, 1.5, 2.4], l: [0.02, 1.3, -0.9], fov: 52, y: 940 },
    { t: SVI + 0.25, p: [0.3, 1.55, 4.4], l: [0.1, 2.0, -1.5], fov: 62, y: 950 },
    { t: p.voice.audioDuration + 0.1, p: [0.2, 2.1, 7.4], l: [0.1, 2.9, -2.2], fov: 66, y: 960 }],
  (t) => {
    const W0 = ramp(t, KAL - 0.35, 0.9), quiet = ramp(t, at(12, 8) + 0.35, 0.2) * (1 - ramp(t, SAM - 0.1, 0.3)), tt = t; cave.update(tt, { glow: 0.6 * ramp(t, SVI - 0.1, 0.8) + 0.25 * W0 });
    const say = talk, rise = ramp(t, NAG - 0.1, 0.75), vy = mix(VP[1] - 2.3, VP[1], rise); coil.visible = true; coil.rotation.y = -0.5 * rise - Math.sin(t * 0.7) * 0.05; coil.position.y = Math.sin(t * 0.9) * 0.02;
    go(vas, t, VP[0], vy, VP[2], { view: 'front', facing: 1, expr: 'happy', talk: say, lookX: 0.9, lookY: 0.5, tilt: Math.sin(t * 1.1) * 0.5 + 0.5, blink: blinkAt(t, 5.1) }, { air: true }); vg.position.y = vy + 2.9; vg.material.opacity = 0.34 * rise; stone.position.set(VP[0], vy + 3.45, VP[2] + 0.06); stone.scale.setScalar(0.8 + 0.1 * Math.sin(t * 5) + 1.4 * Math.exp(-Math.abs(t - VAS) * 4)); stone.material.opacity = 0.5 * rise;
    wheelAt(t, W0 * (1 - 0.55 * ramp(t, JO, 0.5) + 0.55 * ramp(t, SVI - 0.1, 0.8)));
    // Hanuman ji
    const land = ramp(t, PAT + 0.1, 0.55), two = ramp(t, SAB - 0.25, 0.35), put = ramp(t, USE - 0.1, 0.5), q = [H2[0], (1 - land) * 3.2, H2[2]]; let act;
    if (t < HC - 0.1) act = { facing: -1, arm: land < 1 ? 'heart' : 'pranam', armT: 1, expr: t < DIK - 0.1 ? 'happy' : 'wonder', lookX: 1, lookY: -0.8 };
    else if (t < RAZ - 0.1) act = { facing: 1, arm: 'give', armT: two, expr: 'wonder', browPop: 3 * Math.exp(-Math.max(0, t - at(8, 2)) * 1.2), lookX: t < SAB ? 0 : t < JAI ? -0.9 : 0.9, lookY: t < SAB ? 0 : 0.8, talk: 0.5 * ramp(t, at(8, 2) - 0.05, 0.15) * (1 - 0.6 * ramp(t, JAI, 0.3)), blink: 0 };
    else if (t < JAB - 0.1) act = { facing: -1, arm: 'give', expr: t < KAL ? 'thinking' : 'wonder', lookX: 1, lookY: -0.9 };
    else if (t < SAM - 0.15) act = { facing: 1, arm: 'give', expr: t < at(12, 5) ? 'wonder' : 'serene', lookX: -0.3 * (1 - ramp(t, LEE, 0.4)), lookY: 0.3 * quiet, blink: t > at(12, 7) ? 0 : blinkAt(t) };
    else if (t < JO - 0.05) act = { facing: 1, arm: 'give', expr: 'serene', lookX: 0.4, lookY: -1 };
    else if (t < SVI - 0.28) act = { facing: -1, arm: 'give', armT: 1 - 0.6 * put, expr: 'serene', lookX: 1, lookY: 0.5 };
    else act = { facing: -1, arm: 'pranam', armT: ramp(t, SVI - 0.28, 0.3), expr: 'happy', lookX: 0.6, lookY: -0.3 };
    const Hx = t > JO - 0.05 ? 0.6 : H2[0]; act.fx = { aura: 0.28 + 0.3 * ramp(t, SVI, 0.6), wind: land < 1 ? 1 : 0.3, pose: land < 0.9 ? 'fly' : 'stand', palmRing: t >= RAZ - 0.1 && t < USE - 0.02 ? 1 : 0 }; go(han, t, Hx, q[1], q[2], act, { air: land < 0.9 });
    // the two rings that are the same: out of the mountain, side by side before him
    const fromA = [-0.5, heapY(-0.5, -2) + 0.2, -2], out = 1 - ramp(t, RAZ - 0.05, 0.3); for (const [r, h, s0, d] of [[rA, hands.a, SAB - 0.25, 0], [rB, hands.b, JAI - 0.35, 1]]) { const k = ramp(t, s0, 0.42); r.visible = k > 0.01 && out > 0.02; if (r.visible) { const P = lerp3([fromA[0] + d * 1.6, fromA[1], fromA[2]], h, k); r.position.set(P[0], P[1] + Math.sin(k * Math.PI) * 0.5 + Math.sin(t * 2.2 + d) * 0.01, P[2]); r.rotation.set(0.72, (1 - k) * 5 + Math.sin(t * 1.3) * 0.12, 0); r.scale.setScalar(Math.max(0.01, out)); } const G = d ? gB : gA; G.position.set(r.position.x, r.position.y, r.position.z - 0.12); G.scale.setScalar(0.42 + 0.3 * Math.exp(-Math.max(0, t - s0 - 0.4) * 5)); G.material.opacity = r.visible ? 0.34 * k * out : 0; }
    // he lets the one ring go back
    { const k = ramp(t, USE, 1.05); give.visible = t > USE - 0.03; if (give.visible) { const P = lerp3([Hx - 0.43, 1.06, H2[2] + 0.04], SPOT, k); give.position.set(P[0], P[1] + Math.sin(k * Math.PI) * 0.16, P[2]); give.rotation.set(mix(0.75, 1.0, k), Math.sin(k * 6.283) * 0.45, 0); give.scale.setScalar(1 + 1.5 * sm(k * 2)); gg.position.set(P[0], give.position.y, P[2] + 0.06); gg.scale.setScalar(0.5 + 1.6 * Math.exp(-Math.max(0, t - USE - 1.0) * 3) * (t > USE + 0.95 ? 1 : 0)); gg.material.opacity = 0.5; } else gg.material.opacity = 0; } });
  const gg = wp.glow(0, 0, 0, 1, 0xffdc90, 0), gA = wp.glow(0, 0, 0, 1, 0xffe2a0, 0), gB = wp.glow(0, 0, 0, 1, 0xffe2a0, 0);

  const glows = [vg, stone, tg, gg, gA, gB], cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d'), v = new THREE.Vector3(); let last = null, heads = [];
  const HEAD = new Map([[han, 1.5], [vas, 2.75], [ram, 1.68], [yam, 1.7], [hg, 1.5], [hd, 0.9]]), SW = [[AY, 0.22], [GA, 0.16], [PA2, 0.16], [DIVE, 0.14], [PAT, 0.18]];
  const px = (w, P) => { v.set(...P).project(w.cam); return { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, on: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 }; };
  return (ctx, t, opts = {}) => {
    if (last !== t) { last = t; let i = F.length - 1; while (i > 0 && t < F[i].from) i--; const f = F[i], rig = f.rig, w = f.w, env = opts.env, sp = [7, 11, 12].some((l) => t > at(l, 0) - 0.05 && t < at(l + 1, 0) - 0.15); talk = env && sp ? cl(env[Math.round(t * (opts.envRate || 60))] * 1.4 || 0) : 0;
      let first = true; rig.smooth = t < 0.02 ? 0 : 2; w.t = t;
      rig.expose(t, (tt) => { if (first) { first = false; for (const a of all) a.on = false; for (const g of glows) g.material.opacity = 0; f.stage(t); for (const a of all) if (!a.on) a.m.visible = a.sh.visible = false; for (const g of glows) g.visible = g.material.opacity > 0.003; for (const q of PATH) q.g.visible = i === 0; } if (f.move) f.move(tt); for (const a of all) if (a.w === w && a.m.visible) a.face(); w.shoot(); }, g2);
      const sweep = Math.max(0, ...SW.map(([a, d]) => 1 - Math.abs(t - a) / d)); if (sweep > 0.01) { const k = sm(sweep), q = g2.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.72); q.addColorStop(0, `rgba(255,252,232,${Math.min(1, k * 1.15)})`); q.addColorStop(0.5, `rgba(255,214,130,${k * 0.95})`); q.addColorStop(1, `rgba(240,130,40,${k * 0.85})`); g2.fillStyle = q; g2.fillRect(0, 0, W, H); } // through the light
      heads = []; for (const a of all) if (a.w === w && a.m.visible) { const P = a.m.position, h = HEAD.get(a) * a.m.scale.x, q = px(w, [P.x, P.y + h, P.z]); if (q.on) heads.push({ x: q.x, y: q.y, r: (a === vas ? 320 : 200) * a.m.scale.x / v.set(P.x, P.y + h, P.z).distanceTo(w.cam.position) }); } }
    ctx.drawImage(cv, 0, 0, ctx.canvas.width, ctx.canvas.height); return heads;
  };
}
