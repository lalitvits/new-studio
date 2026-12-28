// A scooty (3D, inked) with a seated rider: the rider's head and torso are the 2D character card, arms and legs are 3D so that
// hands really hold the grips and feet really stand on the floorboard from every side. Faces -z, wheels on y = 0.
import { THREE, loft, Limb, ik2, ball, flat, gloss, outline } from './toon.js';
import { TEX } from './set.js';
import { drawRealCharacter } from '../draw/real.js';
import { pose } from '../draw/character.js';

const K = 1.72 / 1000, CUT = -432; // figure units -> metres; below CUT the card is cleared (3D legs take over)
const mixv = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export class Scooty {
  constructor(w, parent, { paint = '#d6283c', dark = '#8e1626', plate = 'GYAN 13' } = {}) {
    this.w = w; const g = this.g = new THREE.Group(); parent.add(g); const P = gloss(paint), B = gloss('#1b1b22', 30), S = gloss('#c9ced8', 110), D = flat('#2a2a33');
    const add = (m, p) => { (p || g).add(m); return m; }, box = (x, y, z, a, b, c, mat, par = g, ink = 2.4, r = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), mat); m.position.set(x, y, z); m.rotation.set(...r); if (ink) w.ink(m.geometry, m, ink); par.add(m); return m; };
    const R = 0.225; this.R = R;
    // body
    add(loft([{ p: [0, 0.3, 0.02], rx: 0.14, ry: 0.05 }, { p: [0, 0.42, 0.14], rx: 0.15, ry: 0.13 }, { p: [0, 0.52, 0.36], rx: 0.165, ry: 0.16 }, { p: [0, 0.6, 0.6], rx: 0.13, ry: 0.11 }, { p: [0, 0.66, 0.82], rx: 0.07, ry: 0.05 }], { mat: P, steps: 34, seg: 26 }));
    add(loft([{ p: [0, 0.7, 0.03], rx: 0.1, ry: 0.035 }, { p: [0, 0.735, 0.16], rx: 0.14, ry: 0.05 }, { p: [0, 0.735, 0.38], rx: 0.14, ry: 0.05 }, { p: [0, 0.77, 0.55], rx: 0.13, ry: 0.05 }, { p: [0, 0.775, 0.72], rx: 0.085, ry: 0.035 }], { mat: B, steps: 26 }));
    box(0, 0.255, -0.12, 0.34, 0.05, 0.42, D); box(0, 0.283, -0.12, 0.3, 0.012, 0.38, flat('#4a4a55'), g, 0); for (let i = 0; i < 4; i++) box(0, 0.291, -0.25 + i * 0.09, 0.26, 0.008, 0.02, flat('#20202a'), g, 0); // floorboard with ribs
    add(loft([{ p: [0, 0.22, -0.36], rx: 0.16, ry: 0.035 }, { p: [0, 0.42, -0.41], rx: 0.215, ry: 0.05 }, { p: [0, 0.68, -0.38], rx: 0.185, ry: 0.055 }, { p: [0, 0.9, -0.33], rx: 0.1, ry: 0.06 }], { mat: P, steps: 26, seg: 26 })); // leg shield
    add(loft([{ p: [0, 0.4, -0.352], rx: 0.13, ry: 0.012 }, { p: [0, 0.78, -0.305], rx: 0.09, ry: 0.012 }], { mat: D, steps: 8, ink: 0 }));
    for (const s of [-1, 1]) { const l = ball(g, 0.036, new THREE.MeshBasicMaterial({ color: '#ff9a2a' }), [s * 0.15, 0.72, -0.43], [1.1, 0.6, 0.5], 1.8); l.rotation.y = s * 0.4; box(s * 0.155, 0.5, 0.38, 0.012, 0.03, 0.4, S, g, 1); }
    const pt = TEX.paint(256, 96, (x) => { x.fillStyle = '#f6f6ee'; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#111'; x.lineWidth = 6; x.strokeRect(6, 6, 244, 84); x.fillStyle = '#111'; x.font = '900 52px sans-serif'; x.textAlign = 'center'; x.fillText(plate, 128, 66, 220); }), pm = new THREE.MeshLambertMaterial({ map: pt, emissive: '#fff', emissiveMap: pt, emissiveIntensity: 0.25 });
    box(0, 0.44, 0.86, 0.24, 0.09, 0.012, pm, g, 1.4, [-0.12, 0, 0]); box(0, 0.3, 0.72, 0.13, 0.34, 0.03, B, g, 1.6, [0.5, 0, 0]);
    this.tail = box(0, 0.6, 0.86, 0.2, 0.07, 0.05, new THREE.MeshBasicMaterial({ color: '#ff2a2a' }), g, 1.8); for (const s of [-1, 1]) { ball(g, 0.026, new THREE.MeshBasicMaterial({ color: '#ff9a2a' }), [s * 0.14, 0.6, 0.83], [1, 1, 0.7], 1.4); }
    const bar = new Limb(g, 0.013, 0.013, S, 2); bar.set([-0.12, 0.8, 0.74], [-0.09, 0.83, 0.93]); const bar2 = new Limb(g, 0.013, 0.013, S, 2); bar2.set([0.12, 0.8, 0.74], [0.09, 0.83, 0.93]); const bar3 = new Limb(g, 0.013, 0.013, S, 2); bar3.set([-0.09, 0.83, 0.93], [0.09, 0.83, 0.93]);
    const ex = new Limb(g, 0.04, 0.048, S, 2.4); ex.set([0.2, 0.24, 0.42], [0.22, 0.32, 0.86]);
    // wheels
    const face = TEX.paint(256, 256, (x) => { x.fillStyle = '#121217'; x.fillRect(0, 0, 256, 256); x.beginPath(); x.arc(128, 128, 82, 0, 7); x.fillStyle = '#c9ced8'; x.fill(); x.fillStyle = '#23242c'; for (let i = 0; i < 5; i++) { const a = i * 1.2566; x.beginPath(); x.moveTo(128 + Math.cos(a - 0.4) * 30, 128 + Math.sin(a - 0.4) * 30); x.arc(128, 128, 70, a - 0.42, a + 0.42); x.lineTo(128 + Math.cos(a + 0.4) * 30, 128 + Math.sin(a + 0.4) * 30); x.fill(); } x.beginPath(); x.arc(128, 128, 18, 0, 7); x.fillStyle = '#8a90a0'; x.fill(); });
    const wheel = (par, z, y) => { const q = new THREE.Group(); q.position.set(0, y, z); par.add(q); const geo = new THREE.CylinderGeometry(R - 0.03, R - 0.03, 0.1, 32); geo.rotateZ(Math.PI / 2); const fm = new THREE.MeshLambertMaterial({ map: face }); q.add(new THREE.Mesh(geo, [flat('#121217'), fm, fm])); const ty = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.052, 14, 36), flat('#1c1c22')); ty.rotation.y = Math.PI / 2; outline(ty, 3); q.add(ty); return q; };
    this.rear = wheel(g, 0.6, R);
    // steering head: turns with the bars
    const st = this.steer = new THREE.Group(); st.position.set(0, 0, -0.34); g.add(st);
    this.front = wheel(st, -0.28, R); add(loft([-0.9, -0.3, 0.3, 0.9, 1.4].map((a) => ({ p: [0, R + Math.cos(a) * (R + 0.03), -0.28 - Math.sin(a) * (R + 0.03)], rx: 0.072, ry: 0.022 })), { mat: P, steps: 20 }), st);
    for (const s of [-1, 1]) { const f = new Limb(st, 0.018, 0.018, S, 2); f.set([s * 0.08, R, -0.28], [s * 0.07, 0.62, -0.08]); }
    add(loft([{ p: [0, 0.94, 0.06], rx: 0.1, ry: 0.05 }, { p: [0, 0.99, -0.02], rx: 0.135, ry: 0.075 }, { p: [0, 0.97, -0.1], rx: 0.115, ry: 0.07 }], { mat: P, steps: 18 }), st);
    this.lamp = ball(st, 0.07, new THREE.MeshBasicMaterial({ color: '#fff6da', fog: false }), [0, 0.97, -0.155], [1.15, 0.8, 0.5], 2.4);
    this.GR = [-1, 1].map((s) => [s * 0.33, 1.02, 0.06]); // grips, in the steering frame
    for (const s of [-1, 1]) { const h = new Limb(st, 0.014, 0.014, S, 2); h.set([s * 0.1, 1.0, 0.01], [s * 0.26, 1.02, 0.05]); const gr = new Limb(st, 0.02, 0.02, D, 2.4); gr.set([s * 0.265, 1.02, 0.052], [s * 0.4, 1.02, 0.068]);
      const mr = new Limb(st, 0.008, 0.008, B, 1.6); mr.set([s * 0.22, 1.03, 0.03], [s * 0.35, 1.12, 0.0]); box(s * 0.37, 1.15, 0, 0.115, 0.075, 0.025, B, st, 2, [0, -s * 0.2, 0]); box(s * 0.37, 1.15, 0.015, 0.098, 0.058, 0.006, flat('#8fa6cc', { emissive: '#20283a' }), st, 0, [0, -s * 0.2, 0]); }
    this.levers = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.25, 1.015, -0.0); st.add(p); const l = new Limb(p, 0.009, 0.007, S, 1.8); l.set([0, 0, 0], [s * 0.125, -0.004, -0.012]); return p; });
    this.hornB = ball(st, 0.016, flat('#f2c21a', { emissive: '#5a4200' }), [-0.235, 1.045, 0.055], [1, 0.7, 1], 1.4);
    // speedometer
    const c = this.dial = document.createElement('canvas'); c.width = 384; c.height = 256; this.dialT = new THREE.CanvasTexture(c); this.dialT.colorSpace = THREE.SRGBColorSpace; const dl = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.14), new THREE.MeshBasicMaterial({ map: this.dialT, fog: false })); dl.position.set(0, 1.078, 0.015); dl.rotation.x = -0.85; st.add(dl); box(0, 1.055, 0.0, 0.225, 0.03, 0.16, B, st, 1.8, [0.72, 0, 0]);
    // rider: legs and arms in 3D, body on a card
    this.legs = null;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ color: 0x0c0618, transparent: true, opacity: 0.5, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.set(0.62, 2, 1); sh.position.y = 0.013; parent.add(sh); this.sh = sh;
  }
  seat(ch) {
    this.ch = ch; const g = this.g, pants = flat(ch.pants), cloth = flat(ch.shirt), skin = flat(ch.skin), shoe = flat('#4a332a');
    this.leg = [-1, 1].map((s) => ({ s, up: new Limb(g, 0.078, 0.06, pants), lo: new Limb(g, 0.058, 0.042, pants), foot: loft([{ p: [0, 0.03, 0.07], rx: 0.036, ry: 0.034 }, { p: [0, 0.035, 0], rx: 0.042, ry: 0.038 }, { p: [0, 0.022, -0.13], rx: 0.044, ry: 0.024 }], { mat: shoe, steps: 12 }) })); this.leg.forEach((l) => g.add(l.foot));
    this.arm = [-1, 1].map((s) => { const hand = new THREE.Group(); g.add(hand); ball(hand, 0.04, skin, [0, 0.006, 0.006], [1.0, 0.72, 0.9], 2.4); const f = [0, 1, 2, 3].map((i) => { const l = new Limb(hand, 0.0125, 0.0115, skin, 1.8); return { i, l }; }), th = new Limb(hand, 0.013, 0.011, skin, 1.8); return { s, up: new Limb(g, 0.058, 0.048, cloth), lo: new Limb(g, 0.047, 0.036, cloth), wr: new Limb(g, 0.031, 0.029, skin), hand, f, th }; });
    const cv = document.createElement('canvas'); cv.width = 760; cv.height = 1240; this.cv = cv; this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    this.card = new THREE.Mesh(new THREE.PlaneGeometry(760 * K, 1240 * K), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.35 })); this.w.scene.add(this.card); return this;
  }
  tint(col) { if (this.card) this.card.material.color.copy(col); }
  // o: x, z, roll (lean), yaw, steer, spin (wheel angle), speed (km/h shown), brake 0..1, throttle 0..1, horn 0..1, kick (0..1) + kickTo (local point), rider (pose fields)
  pose(t, o = {}) {
    const g = this.g, { x = 0, z = 0, roll = 0, yaw = 0, steer = 0, spin = 0, speed = 30, brake = 0, throttle = 0, horn = 0, kick = 0, kickTo = [0.55, 0.35, 0.35] } = o;
    g.position.set(x, 0, z); g.rotation.set(0, yaw, roll, 'YXZ'); this.sh.position.set(x, 0.013, z); this.sh.rotation.z = yaw; this.steer.rotation.y = steer; this.front.rotation.x = this.rear.rotation.x = -spin; g.updateMatrixWorld(true);
    this.levers.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * -0.18 * (1 - brake) * -1; }); this.hornB.position.y = 1.045 - horn * 0.008;
    this.paintDial(speed, t);
    if (!this.ch) return;
    const Rst = new THREE.Matrix4().makeRotationY(steer).setPosition(0, 0, -0.34), toG = (p) => new THREE.Vector3(...p).applyMatrix4(Rst).toArray();
    for (const l of this.leg) { const s = l.s, hip = [s * 0.075, 0.8, 0.17], rest = [s * 0.115, 0.375, -0.17], k = s > 0 ? kick : 0, a = mixv(rest, kickTo, k), q = ik2(hip, a, 0.4, 0.42, mixv([s * 0.25, 1, -0.6], [0.2, 1, -0.2], k)); l.up.set(hip, q.e); l.lo.set(q.e, q.h); l.foot.position.set(q.h[0], q.h[1] - 0.075 * (1 - k * 0.3), q.h[2] - 0.02); l.foot.rotation.set(k * 0.5, -k * 1.2, 0, 'YXZ'); }
    for (const a of this.arm) { const s = a.s, grip = toG([s * 0.335, 1.022, 0.062]), wr = [grip[0] - s * 0.004, grip[1] + 0.034, grip[2] + 0.07], shd = [s * 0.145, 1.225, 0.155], q = ik2(shd, wr, 0.27, 0.25, [s * 0.8, -1, 0.35]); a.up.set(shd, q.e); const cuff = mixv(q.e, q.h, 0.86); a.lo.set(q.e, cuff); a.wr.set(cuff, q.h);
      a.hand.position.set(grip[0], grip[1] + 0.018, grip[2] + 0.018); const tw = s > 0 ? throttle * 0.5 : 0; a.hand.rotation.set(-tw, steer, 0);
      for (const { i, l } of a.f) { const fx = (i - 1.5) * 0.0235, lift = brake && i < 4 ? 1 - brake * 0.0 : 0; if (lift && brake > 0.02) l.set([fx, 0.022, -0.016], [fx, 0.0 - 0.02 * brake, -0.064 + brake * 0.02]); else l.set([fx, 0.012, -0.03], [fx, -0.022, -0.036]); }
      const press = s < 0 ? horn : 0; a.th.set([-s * 0.036, 0.0, 0.02], press ? [-s * -0 + 0.095, 0.02 - press * 0.01, 0.0] : [-s * 0.052, -0.018, -0.012]); }
    // the card: at the hips, turned to the camera, rolled with the scooty
    const C = this.w.cam.position, base = new THREE.Vector3(0, 0.77 + CUT * K, 0.16).applyMatrix4(g.matrixWorld), ang = Math.atan2(C.x - base.x, C.z - base.z), fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(g.quaternion), toCam = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang)), rt = new THREE.Vector3(toCam.z, 0, -toCam.x), f = fwd.dot(toCam), sd = fwd.dot(rt);
    const r = { t, arm: 'none', expr: 'scared', ...(o.rider || {}) }; let view = f > 0.93 ? 'front' : f > -0.45 ? 'three' : 'back'; if (r.lookBack && view === 'back') view = 'three'; const facing = sd < 0 ? -1 : 1; const x2 = this.cv.getContext('2d'); x2.clearRect(0, 0, 760, 1240); if (r.lookX) r.lookX *= facing;
    drawRealCharacter(x2, this.ch, pose({ ...r, view, facing: r.lookBack ? -facing : facing }), { x: 380, y: 1210, height: 1000, shadow: false }); x2.clearRect(0, 1210 + CUT, 760, 500); this.tex.needsUpdate = true;
    const rollC = roll * f * -1; this.card.visible = !o.hideCard; this.card.rotation.set(0, ang, rollC, 'YXZ'); const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(toCam, rollC); this.card.position.copy(base).addScaledVector(up, (1210 - 620) * K);
    this.head = base.clone().addScaledVector(up, 868 * K).toArray();
  }
  paintDial(v, t) { const x = this.dial.getContext('2d'); x.fillStyle = '#0b0d16'; x.fillRect(0, 0, 384, 256); const cx = 192, cy = 158, r = 122, A = (q) => Math.PI * (1.02 + q * 0.96); x.lineWidth = 16; x.strokeStyle = '#2f6fd0'; x.beginPath(); x.arc(cx, cy, r, A(0), A(0.6)); x.stroke(); x.strokeStyle = '#ff4a3a'; x.beginPath(); x.arc(cx, cy, r, A(0.6), A(1)); x.stroke();
    x.fillStyle = '#fff'; x.font = '900 26px sans-serif'; x.textAlign = 'center'; for (let i = 0; i <= 5; i++) { const a = A(i / 5); x.fillText(String(i * 20), cx + Math.cos(a) * (r - 34), cy + Math.sin(a) * (r - 34) + 8); }
    const a = A(Math.min(1, v / 100)); x.strokeStyle = '#ffd23f'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); x.stroke(); x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fillStyle = '#ffd23f'; x.fill(); x.fillStyle = '#eaf2ff'; x.font = '900 50px sans-serif'; x.fillText(String(Math.round(v)), cx, 226); x.font = '800 20px sans-serif'; x.fillText('km/h', cx, 248); this.dialT.needsUpdate = true; }
}
