// Gyan #9: one continuous 3D scene. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (for the QA).
// Moments come from project.series.cues (real word times). Units: metres; Rohan lies on the rug in the middle.
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { livingRoom } from '../../js/world3d/rooms.js';
import { material } from '../../js/fx/three/index.js';
import { limb, hand, across, sh } from '../../js/draw/real.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d);

export async function build(p) {
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id), w = new World(W, H, p.series.cinema), room = livingRoom(w), S = w.scene;
  let env = null, rate = 60, tl = null;
  const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });

  // ---- props ----
  const pg = new THREE.SphereGeometry(1, 36, 24), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const q = (x, e) => Math.sign(x) * Math.abs(x) ** e; pp.setXYZ(i, q(pp.getX(i), 0.45) * 0.3, pp.getY(i) * 0.1, q(pp.getZ(i), 0.45) * 0.2); } pg.computeVertexNormals(); // a soft cushion shape
  const pillow = new THREE.Mesh(pg, (w.cine ? (q) => material('fabric', q) : (q) => new THREE.MeshLambertMaterial(q))({ map: TEX.paint(128, 128, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7fa8d6' : '#dfe8f2'; g.fillRect(i * 16, 0, 16, 128); } }) })); pillow.castShadow = pillow.receiveShadow = true; S.add(pillow); pillow.visible = false;
  const danger = new THREE.Group(); room.table.add(danger); // what is sharp on the table: a glass and scissors
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.16, 40), w.cine ? material('frostedGlass', { color: '#bfe6f6', roughness: 0.12, opacity: 0.6 }) : new THREE.MeshLambertMaterial({ color: '#bfe6f6', transparent: true, opacity: 0.75 })); glass.position.set(-0.18, 0.54, 0.02); danger.add(glass); w.ink(glass.geometry, glass, 2);
  const sciss = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), w.flat({ transparent: true, alphaTest: 0.3, map: TEX.paint(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineJoin = 'round'; for (const s of [-1, 1]) { g.save(); g.translate(128, 130); g.rotate(s * 0.32); g.fillStyle = '#dfe6f0'; g.strokeStyle = '#1d1024'; g.lineWidth = 6; g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -118); g.lineTo(9, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#1d1024'; g.lineWidth = 26; g.beginPath(); g.ellipse(0, 62, 22, 34, 0, 0, 7); g.stroke(); g.strokeStyle = '#e63946'; g.lineWidth = 15; g.stroke(); g.restore(); } }) })); sciss.rotation.set(-Math.PI / 2, 0, 0.9); sciss.position.set(0.05, 0.475, 0.25); danger.add(sciss);
  // a hand from the edge of the picture holding something: painted card, the thing's tip is at (tx, ty)
  const armCard = (cloth, skin, paint, size) => w.card(1024, 1024, size, (g) => { g.clearRect(0, 0, 1024, 1024); g.lineJoin = 'round'; const f = { x: 1010, y: 40 }, h = { x: 560, y: 470 }, e = { x: 760, y: 278 }; paint(g, h); limb(g, f, h, 170, 118, across(g, f, h, 170, skin)); limb(g, f, e, 236, 206, across(g, f, e, 236, cloth)); g.save(); g.translate(h.x, h.y); g.scale(5.2, 5.2); hand(g, { x: 0, y: 0 }, Math.atan2(h.y - f.y, h.x - f.x), skin, -1, 'fist'); g.restore(); });
  const stroke = (g, lw = 9) => { g.strokeStyle = '#2a1520'; g.lineWidth = lw; g.stroke(); };
  const chacha = who('c_chacha'), bunty = who('c_bunty');
  const spoon = armCard(chacha.shirt, chacha.skin, (g, h) => { g.save(); g.translate(h.x, h.y); g.rotate(-Math.PI * 0.27); g.fillStyle = '#d5dce6'; g.beginPath(); g.roundRect(-300, -15, 330, 30, 14); g.fill(); stroke(g); g.beginPath(); g.ellipse(-350, 0, 92, 56, 0, 0, 7); g.fillStyle = '#e9eef5'; g.fill(); stroke(g); g.beginPath(); g.ellipse(-352, 4, 62, 34, 0, 0, 7); g.fillStyle = '#b3bdcc'; g.fill(); g.restore(); }, 0.62);
  const shoe = armCard(chacha.shirt, chacha.skin, (g, h) => { g.save(); g.translate(h.x - 150, h.y + 130); g.rotate(-0.35); g.beginPath(); g.moveTo(-250, 40); g.bezierCurveTo(-250, -50, -120, -40, -50, -70); g.lineTo(30, -150); g.bezierCurveTo(80, -170, 170, -165, 190, -140); g.lineTo(205, 60); g.closePath(); g.fillStyle = '#7a4a2c'; g.fill(); stroke(g); g.beginPath(); g.roundRect(-262, 38, 472, 46, 18); g.fillStyle = '#e8dcc4'; g.fill(); stroke(g); g.strokeStyle = '#f4ead6'; g.lineWidth = 9; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-60 + i * 30, -52 - i * 24); g.lineTo(-20 + i * 30, -20 - i * 22); g.stroke(); } g.restore(); }, 0.66);
  const onion = w.card(512, 512, 0.2, (g) => { g.clearRect(0, 0, 512, 512); g.beginPath(); g.moveTo(256, 60); g.bezierCurveTo(290, 150, 470, 170, 440, 330); g.bezierCurveTo(420, 460, 92, 460, 72, 330); g.bezierCurveTo(42, 170, 222, 150, 256, 60); g.fillStyle = '#b5487a'; g.fill(); stroke(g, 12); g.strokeStyle = 'rgba(255,210,235,0.75)'; g.lineWidth = 9; for (const k of [-110, -50, 50, 110]) { g.beginPath(); g.moveTo(256, 110); g.quadraticCurveTo(256 + k * 1.9, 270, 256 + k * 0.7, 420); g.stroke(); } });
  const tumbler = armCard(bunty.shirt, bunty.skin, (g, h) => { g.save(); g.translate(h.x - 40, h.y + 20); g.rotate(-2.0); g.beginPath(); g.moveTo(-90, -150); g.lineTo(90, -150); g.lineTo(66, 130); g.lineTo(-66, 130); g.closePath(); g.fillStyle = '#c9d4e2'; g.fill(); stroke(g); g.fillStyle = '#5fb8ec'; g.beginPath(); g.ellipse(0, -150, 90, 26, 0, 0, 7); g.fill(); stroke(g); g.restore(); }, 0.6);
  const drops = []; for (let i = 0; i < 44; i++) { const m = w.card(64, 96, 0.018 + (i % 4) * 0.006, (g) => { g.clearRect(0, 0, 64, 96); g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(62, 60, 32, 88); g.quadraticCurveTo(2, 60, 32, 6); g.fillStyle = '#9adcfb'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(24, 58, 6, 12, 0.3, 0, 7); g.fill(); }); drops.push(m); }

  // ---- people ----
  const HEAD = [-0.66, 0.24, 0.52], MID = [-0.1, 0.2, 0.85], loopT = c.loop, side = (t) => (inn(t, c.karwat - 0.05, c.l5 - 0.12) ? ramp(t, c.karwat, 0.75) : 0), calm = (t) => (inn(t, c.karwat + 0.4, c.l5 - 0.12) ? 1 : 0);
  w.person(who('c_rohan'), -0.1, 0, 0.85, (t) => { const s = side(t), q = calm(t) ? 0 : 1, hold = inn(t, c.sab + 0.5, c.l6) ? 0.45 : 1;
    if (s > 0.5) return { view: 'three', expr: 'neutral', blink: 1, arm: 'type', t, lie: Math.PI / 2, rise: mix(0.35, 1.18, (s - 0.5) * 2), dy: mix(0.05, 0.13, (s - 0.5) * 2), dz: -0.1 };
    return { view: 'front', expr: 'fit', arm: 'stiff', tilt: q * Math.sin(t * 40) * 0.7, dx: q * Math.sin(t * 47) * 0.008 * hold, dz: q * Math.sin(t * 39) * 0.008 * hold, lie: mix(1.02, Math.PI / 2, s * 2) + q * Math.sin(t * 34) * 0.022 * hold, rise: 0.22 + s * 0.25 }; }, 0xffe6d2);
  const runIn = (from, a, d = 0.9) => (t) => { const k = ramp(t, a, d); return { dx: from * (1 - k), walk: k > 0 && k < 1 ? 1 : 0, walkPhase: t * 13, hide: t < a }; };
  w.person(who('c_tum'), -0.5, 0, -0.7, (t) => ({ ...life(t, 1), expr: inn(t, c.karwat + 0.3, c.l5) ? 'thinking' : t > c.abhi && t < c.l3 ? 'shocked' : 'scared', arm: inn(t, c.l3, c.tum - 0.4) ? 'shrug' : 'head', facing: 1, lookX: t > c.tum - 0.3 ? Math.sin((t - c.tum) * 5) * 1.6 : 0.6, lookY: t > c.tum - 0.3 ? 0 : 1 }), 0xf6d6cc);
  const chIn = runIn(2.6, c.abhi - 0.1), prIn = runIn(-1.9, c.abhi + 0.15), buIn = runIn(2.2, c.abhi + 0.3);
  const grip = (t) => ramp(t, c.sab + 0.25, 0.35) * (t < c.l6 - 0.1 ? 1 : 0);
  w.person(chacha, 0.42, 0, -0.18, (t) => { const g = grip(t), me = inn(t, c.l3 - 0.2, c.l4 - 0.1), late = t > c.l6 - 0.1; return { ...life(t, 2), ...chIn(t), expr: t < c.l3 - 0.2 ? 'scared' : 'angry', talk: talk('CHACHA', t), crouch: g, arm: g > 0.3 ? 'reach' : me || late ? 'point' : t < c.l3 ? 'head' : 'shrug', reach: { x: 70, y: -440 }, reachL: { x: -120, y: -425 }, lean: g * 0.5, dx: chIn(t).dx - g * 0.62, dz: g * 0.66, facing: g > 0.3 ? 1 : -1, armT: g > 0.3 ? 1 : 1, lookY: 0.6 }; }, 0xffdcc8);
  w.person(who('c_priya'), -1.22, 0, 0.12, (t) => ({ ...life(t, 3), ...prIn(t), expr: inn(t, c.karwat + 0.3, c.l5 - 0.1) ? 'neutral' : t < c.l4 - 0.2 ? 'shocked' : 'angry', talk: talk('PRIYA', t), arm: inn(t, c.l4 - 0.1, c.l5 - 0.1) || t > c.l6 ? 'point' : 'down', facing: 1, lookX: 0.6 }), 0xf3d6d0);
  w.person(bunty, 1.05, 0, 0.45, (t) => { const g = grip(t), me = inn(t, c.l5 - 0.2, c.sab + 0.2), b = buIn(t); return { ...life(t, 4), ...b, expr: t > c.l5 - 0.2 ? 'angry' : 'scared', talk: talk('BUNTY', t), crouch: g * 0.9, arm: g > 0.3 ? 'reach' : me ? 'shrug' : t > c.l6 - 0.1 ? 'point' : 'head', reach: { x: 60, y: -440 }, reachL: { x: -110, y: -425 }, dx: b.dx - g * 0.6, dz: g * 0.38, facing: g > 0.3 ? 1 : -1 }; }, 0xffe0c8);

  // ---- camera: [time, position, target, screen y of the target, fov, roll]; a short gap between two keys is a whip ----
  const faceT = [-0.5, 1.54, -0.7], faceC = [0.42, 1.54, -0.18], faceP = [-1.22, 1.49, 0.12], faceB = [1.05, 1.15, 0.45], wp = 0.17;
  const wide = (x, y, z, ty = 0.95, sy = 900) => [[x, y, z], [-0.05, ty, 0.1], sy, 71], K = [
    [0, [-0.95, 1.3, 2.75], [-0.16, 0.86, 0.2], 960, 62, 0],
    [2.2, [-0.9, 1.28, 2.68], [-0.17, 0.85, 0.2], 960, 62, 0.012],
    [c.shareer - 0.1, [-0.95, 1.35, 1.75], [-0.5, 0.24, 0.55], 940, 54, -0.03],
    [c.l2 - 0.15, [-0.45, 1.25, 1.62], [-0.52, 0.24, 0.55], 920, 52, 0.04],
    [c.l2 + 0.75, [0.5, 2.55, 2.1], [-0.12, 0.2, 0.75], 960, 58, 0.12],
    [c.abhi - 0.2, [0.15, 2.35, 2.9], [-0.1, 0.5, 0.4], 980, 62, 0.04],
    [c.abhi + 0.6, ...wide(0.15, 1.75, 4.35), 0],
    [c.l3 - 0.2, ...wide(-0.1, 1.6, 4.05), 0],
    [c.l3 + wp, [-0.2, 0.95, 1.75], faceC, 690, 56, -0.06],
    [c.chammach - 0.32, [-0.12, 0.98, 1.6], faceC, 690, 54, -0.04],
    [c.chammach + 0.02, [-0.5, 1.12, 1.62], HEAD, 820, 46, 0.05],
    [c.naak - 0.1, [-0.56, 1.06, 1.5], HEAD, 820, 45, 0.02],
    [c.l4 - 0.22, [-0.74, 1.04, 1.52], HEAD, 820, 46, -0.03],
    [c.l4 + wp, [-0.4, 1.35, 1.9], faceP, 690, 52, 0.04],
    [c.aas - 0.1, [-0.45, 1.35, 1.8], faceP, 690, 50, 0.02],
    [c.aas + 0.3, [2.35, 1.4, 1.75], [1.75, 0.45, 0.2], 820, 52, 0],
    [c.karwat - 0.05, [2.2, 1.4, 1.85], [1.9, 0.45, 0.1], 820, 55, 0],
    [c.karwat + 0.3, [-0.25, 1.35, 3.95], [-0.25, 0.35, 0.75], 1000, 60, 0],
    [c.sar - 0.1, [-0.15, 1.25, 3.45], [-0.12, 0.35, 0.75], 1000, 58, 0],
    [c.takiya, [-0.4, 0.95, 2.25], [-0.55, 0.28, 0.78], 860, 52, 0.02],
    [c.l5 - 0.2, [-0.5, 0.9, 2.05], [-0.62, 0.28, 0.78], 850, 50, 0.03],
    [c.l5 + wp, [0.5, 0.8, 2.1], faceB, 700, 54, 0.06],
    [c.sab - 0.1, [0.4, 0.85, 1.9], faceB, 700, 52, 0.03],
    [c.sab + 0.45, [0.4, 1.75, 3.5], [0.12, 0.5, 0.6], 985, 63, 0],
    [c.chehre - 0.05, [0.1, 1.65, 3.15], [0.08, 0.48, 0.6], 985, 62, -0.02],
    [c.chehre + 0.3, [-0.72, 1.1, 1.6], HEAD, 820, 48, -0.05],
    [c.l6 - 0.15, [-0.62, 1.05, 1.5], HEAD, 820, 46, -0.02],
    [c.l6 + 0.6, ...wide(0.35, 2.5, 3.95, 0.8, 860), 0.04],
    [c.tum - 0.2, ...wide(-0.35, 2.35, 4.0, 0.8, 860), -0.04],
    [c.tum + 0.12, [-0.3, 1.45, 0.95], faceT, 860, 54, -0.04],
    [c.l7 - 0.15, [-0.38, 1.5, 0.62], faceT, 860, 54, 0.02],
    [c.l7 + 0.75, ...wide(0.4, 1.6, 4.35, 1.0), 0],
    [c.aur - 0.15, ...wide(-0.3, 1.55, 4.1, 1.02), 0],
    [c.aur + 0.3, [-0.62, 1.42, 1.2], faceT, 960, 56, 0.03],
    [c.card + 0.5, [-0.45, 1.5, 0.75], faceT, 960, 55, -0.02],
  ];
  const camAt = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sm((t - a[0]) / (b[0] - a[0])); return { p: mixv(a[1], b[1], k), l: mixv(a[2], b[2], k), y: mix(a[3], b[3], k), f: mix(a[4], b[4], k), r: mix(a[5], b[5], k) }; };
  const place = (t) => { const q = camAt(t), C = w.cam, shock = Math.max(0, 1 - Math.abs(t - 0.5) / 0.35) * 0.03; C.position.set(q.p[0] + Math.sin(t * 1.3) * 0.012, q.p[1] + Math.sin(t * 1.9) * 0.012 + Math.sin(t * 60) * shock, q.p[2]); C.up.set(0, 1, 0); C.lookAt(...q.l); C.rotateZ(q.r); C.fov = q.f; C.setViewOffset(W, H, 0, 960 - q.y, W, H); C.updateMatrixWorld(); };

  // ---- things that move ----
  const v = new THREE.Vector3();
  const stage = (t) => {
    const f = cl(t / 0.5), fall = f * f, bounce = t > 0.5 ? Math.exp(-(t - 0.5) * 9) * Math.abs(Math.sin((t - 0.5) * 20)) * 0.12 : 0; // the chair tips over at frame 0 and lands at 0.5 s
    room.chair.position.set(mix(0.62, 0.8, fall), mix(0.12, 0.03, fall), -0.5); room.chair.rotation.set(0.1 * (1 - fall), -0.55, mix(-0.8, -Math.PI / 2, fall) + bounce);
    const away = inn(t, c.hatao - 0.4, c.l5) ? ramp(t, c.hatao - 0.35, 0.55) : 0; room.table.position.set(1.75 + away * 0.75, 0, 0.1 - away * 0.35);
    pillow.visible = inn(t, c.takiya - 0.35, c.l5 - 0.1); const pk = ramp(t, c.takiya - 0.3, 0.45); pillow.position.set(mix(-1.9, -0.8, pk), 0.09, 0.76); pillow.rotation.y = mix(0.7, 0.06, pk);
    const mouth = [-0.585, 0.27, 0.6], nose = [-0.63, 0.29, 0.57], ax = (k) => new THREE.Vector3().setFromMatrixColumn(w.cam.matrixWorld, k), R = ax(0), U = ax(1), Z = ax(2); // cards are placed on the picture plane: right, up, towards us
    const at = (m, a, b, to, dx, dy, roll = 0, wob = 0) => { m.visible = inn(t, a, b); if (!m.visible) return; const k = 1 - ramp(t, a, 0.28); m.position.set(...to).addScaledVector(R, dx + k * 0.5 + Math.sin(t * 9) * wob).addScaledVector(U, dy + k * 0.5 + Math.sin(t * 7 + 1) * wob).addScaledVector(Z, 0.18); m.userData.roll = roll; };
    at(spoon, c.chammach - 0.1, c.joota - 0.12, mouth, 0.205, 0.085, 0, 0.012);
    at(shoe, c.joota - 0.25, c.l4 - 0.02, nose, 0.27, 0.07, 0, 0.012);
    at(onion, c.pyaaz - 0.15, c.l4 - 0.02, nose, -0.12, -0.13, Math.sin(t * 5) * 0.2, 0.01);
    at(tumbler, c.paani - 0.4, c.l6 + 0.1, mouth, 0.2, 0.2, 0, 0.008);
    drops.forEach((m, i) => { const q = t - c.paani - (i % 9) * 0.035; m.visible = q > 0 && q < 0.75 && t < c.l6 + 0.2; const a = i * 2.4, r = 0.1 + (i % 5) * 0.07, u = cl(q / 0.16), s = Math.max(0, q - 0.16); m.position.set(mix(mouth[0] + 0.2, mouth[0] - 0.02, u) + Math.cos(a) * r * s * 3.4, mix(0.62, 0.32, u) + (1 + (i % 3) * 0.4) * s - 4.2 * s * s, mouth[2] + 0.16 + Math.sin(a) * r * s * 1.6); m.userData.roll = a; });
    room.pulse(1 + (t > c.l6 && t < c.card ? Math.sin(t * 9) * 0.115 : 0));
  };
  const shotCanvas = document.createElement('canvas'); shotCanvas.width = W; shotCanvas.height = H; const g2 = shotCanvas.getContext('2d'); let last = null;
  w.r.shadowMap.autoUpdate = false;
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; place(t); stage(t);
      const a = camAt(t), b = camAt(t + 1 / 60), ang = Math.hypot(...a.l.map((x, i) => (x - a.p[i]) - (b.l[i] - b.p[i]))) + Math.hypot(...a.p.map((x, i) => x - b.p[i])) * 0.5, n = Math.min(10, Math.max(1, Math.round(ang * 55))); // fast camera = several exposures in one frame
      w.r.shadowMap.needsUpdate = true; w.draw(t); g2.globalAlpha = 1; g2.drawImage(w.r.domElement, 0, 0);
      for (let i = 1; i < n; i++) { place(t + (i / n) * (0.6 / 30)); w.shoot(true); g2.globalAlpha = 1 / (i + 1); g2.drawImage(w.r.domElement, 0, 0); } g2.globalAlpha = 1; place(t);
      const q = g2.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.48, H * 0.66); q.addColorStop(0, 'rgba(15,5,30,0)'); q.addColorStop(1, `rgba(15,5,30,${w.cine ? 0.12 : 0.58})`); g2.fillStyle = q; g2.fillRect(0, 0, W, H); }
    ctx.drawImage(shotCanvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const heads = []; for (const [n, q] of [['r', HEAD], ['t', faceT], ['c', faceC], ['p', faceP], ['b', faceB]]) { if (n !== 'r' && n !== 't' && t < c.l3) continue; v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1) heads.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); } return heads;
  };
}
