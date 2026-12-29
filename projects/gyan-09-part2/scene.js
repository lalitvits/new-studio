// Gyan #9 Part 2: the answer, in the same 3D drawing room as Part 1. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (QA).
// Moments come from project.series.cues (real word times). Units: metres; Rohan lies on the rug in the middle (head at x -0.66).
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { livingRoom } from '../../js/world3d/rooms.js';
import { material } from '../../js/fx/three/index.js';
import { limb, hand, across } from '../../js/draw/real.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d);

export async function build(p) {
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id), w = new World(W, H, p.series.cinema), room = livingRoom(w), S = w.scene;
  let env = null, rate = 60, tl = null;
  const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });

  // ---- props ----
  const pg = new THREE.SphereGeometry(1, 36, 24), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const q = (x, e) => Math.sign(x) * Math.abs(x) ** e; pp.setXYZ(i, q(pp.getX(i), 0.45) * 0.3, pp.getY(i) * 0.1, q(pp.getZ(i), 0.45) * 0.2); } pg.computeVertexNormals(); // a soft cushion
  const pillow = new THREE.Mesh(pg, (w.cine ? (q) => material('fabric', q) : (q) => new THREE.MeshLambertMaterial(q))({ map: TEX.paint(128, 128, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7fa8d6' : '#dfe8f2'; g.fillRect(i * 16, 0, 16, 128); } }) })); pillow.castShadow = pillow.receiveShadow = true; S.add(pillow); pillow.visible = false;
  const danger = new THREE.Group(); room.table.add(danger); // what is sharp on the table: a glass and scissors
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.16, 40), w.cine ? material('frostedGlass', { color: '#bfe6f6', roughness: 0.12, opacity: 0.6 }) : new THREE.MeshLambertMaterial({ color: '#bfe6f6', transparent: true, opacity: 0.75 })); glass.position.set(-0.18, 0.54, 0.02); danger.add(glass); w.ink(glass.geometry, glass, 2);
  const sciss = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), w.flat({ transparent: true, alphaTest: 0.3, map: TEX.paint(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineJoin = 'round'; for (const s of [-1, 1]) { g.save(); g.translate(128, 130); g.rotate(s * 0.32); g.fillStyle = '#dfe6f0'; g.strokeStyle = '#1d1024'; g.lineWidth = 6; g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -118); g.lineTo(9, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#1d1024'; g.lineWidth = 26; g.beginPath(); g.ellipse(0, 62, 22, 34, 0, 0, 7); g.stroke(); g.strokeStyle = '#e63946'; g.lineWidth = 15; g.stroke(); g.restore(); } }) })); sciss.rotation.set(-Math.PI / 2, 0, 0.9); sciss.position.set(0.05, 0.475, 0.25); danger.add(sciss);
  // a hand from the edge of the picture holding something: painted card (forearm from the top right corner, fist at h)
  const armPaint = (g, cloth, skin, paint, h = { x: 560, y: 470 }, over) => { g.clearRect(0, 0, 1024, 1024); g.lineJoin = 'round'; const f = { x: 1010, y: 40 }, e = { x: 760, y: 278 }; paint(g, h); limb(g, f, h, 170, 118, across(g, f, h, 170, skin)); limb(g, f, e, 236, 206, across(g, f, e, 236, cloth)); g.save(); g.translate(h.x, h.y); g.scale(5.2, 5.2); hand(g, { x: 0, y: 0 }, Math.atan2(h.y - f.y, h.x - f.x), skin, -1, 'fist'); g.restore(); if (over) over(g, h, f); };
  const armCard = (cloth, skin, paint, size) => w.card(1024, 1024, size, (g) => armPaint(g, cloth, skin, paint));
  const stroke = (g, lw = 9) => { g.strokeStyle = '#2a1520'; g.lineWidth = lw; g.stroke(); };
  const chacha = who('c_chacha'), bunty = who('c_bunty'), priya = who('c_priya'), tum = who('c_tum');
  const spoonPaint = (g, h) => { g.save(); g.translate(h.x, h.y); g.rotate(-Math.PI * 0.27); g.fillStyle = '#d5dce6'; g.beginPath(); g.roundRect(-300, -15, 330, 30, 14); g.fill(); stroke(g); g.beginPath(); g.ellipse(-350, 0, 92, 56, 0, 0, 7); g.fillStyle = '#e9eef5'; g.fill(); stroke(g); g.beginPath(); g.ellipse(-352, 4, 62, 34, 0, 0, 7); g.fillStyle = '#b3bdcc'; g.fill(); g.restore(); };
  const spoon = armCard(chacha.shirt, chacha.skin, spoonPaint, 0.62), spoon2 = armCard(chacha.shirt, chacha.skin, spoonPaint, 0.62);
  const shoePaint = (g) => { g.beginPath(); g.moveTo(-250, 40); g.bezierCurveTo(-250, -50, -120, -40, -50, -70); g.lineTo(30, -150); g.bezierCurveTo(80, -170, 170, -165, 190, -140); g.lineTo(205, 60); g.closePath(); g.fillStyle = '#7a4a2c'; g.fill(); stroke(g); g.beginPath(); g.roundRect(-262, 38, 472, 46, 18); g.fillStyle = '#e8dcc4'; g.fill(); stroke(g); g.strokeStyle = '#f4ead6'; g.lineWidth = 9; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-60 + i * 30, -52 - i * 24); g.lineTo(-20 + i * 30, -20 - i * 22); g.stroke(); } };
  const shoe = armCard(chacha.shirt, chacha.skin, (g, h) => { g.save(); g.translate(h.x - 150, h.y + 130); g.rotate(-0.35); shoePaint(g); g.restore(); }, 0.66);
  const flyShoe = w.card(512, 320, 0.3, (g) => { g.clearRect(0, 0, 512, 320); g.lineJoin = 'round'; g.save(); g.translate(256, 190); g.scale(0.95, 0.95); shoePaint(g); g.restore(); }); // the shoe on its own, thrown away
  const tumbler = armCard(bunty.shirt, bunty.skin, (g, h) => { g.save(); g.translate(h.x - 40, h.y + 20); g.rotate(-2.0); g.beginPath(); g.moveTo(-90, -150); g.lineTo(90, -150); g.lineTo(66, 130); g.lineTo(-66, 130); g.closePath(); g.fillStyle = '#c9d4e2'; g.fill(); stroke(g); g.fillStyle = '#5fb8ec'; g.beginPath(); g.ellipse(0, -150, 90, 26, 0, 0, 7); g.fill(); stroke(g); g.restore(); }, 0.6);
  const drops = []; for (let i = 0; i < 44; i++) { const m = w.card(64, 96, 0.018 + (i % 4) * 0.006, (g) => { g.clearRect(0, 0, 64, 96); g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(62, 60, 32, 88); g.quadraticCurveTo(2, 60, 32, 6); g.fillStyle = '#9adcfb'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(24, 58, 6, 12, 0.3, 0, 7); g.fill(); }); drops.push(m); }
  // a painted card that is redrawn every frame (the watch counts, the phone dials)
  const liveCard = (size, paint) => { const m = w.card(1024, 1024, size, () => {}), cv = m.material.map.image, g = cv.getContext('2d'); m.userData.paint = (t) => { paint(g, t); m.material.map.needsUpdate = true; }; return m; };
  const watch = liveCard(0.5, (g, t) => armPaint(g, priya.shirt, priya.skin, () => {}, { x: 380, y: 700 }, (g2, h, f) => {
    const s = Math.floor(47 + Math.max(0, t - c.ghadi)), wx = h.x + (f.x - h.x) * 0.3, wy = h.y + (f.y - h.y) * 0.3, an = Math.atan2(f.y - h.y, f.x - h.x); g2.save(); g2.translate(wx, wy); g2.rotate(an + Math.PI / 2);
    g2.fillStyle = '#3a2a34'; g2.beginPath(); g2.roundRect(-62, -100, 124, 200, 22); g2.fill(); stroke(g2, 6); g2.rotate(-an - Math.PI / 2 - 0.1);
    g2.beginPath(); g2.arc(0, 0, 128, 0, 7); g2.fillStyle = '#d9b45a'; g2.fill(); stroke(g2, 10); g2.beginPath(); g2.arc(0, 0, 104, 0, 7); g2.fillStyle = '#10222e'; g2.fill();
    g2.fillStyle = '#7ee08a'; g2.font = 'bold 76px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(`0:${String(s % 60).padStart(2, '0')}`, 0, 4);
    g2.strokeStyle = '#7ee08a'; g2.lineWidth = 9; g2.beginPath(); g2.arc(0, 0, 116, -Math.PI / 2, -Math.PI / 2 + ((s % 60) / 60) * Math.PI * 2); g2.stroke(); g2.restore(); }));
  const phone = liveCard(0.46, (g, t) => armPaint(g, tum.shirt, tum.skin, (g2, h) => {
    g2.save(); g2.translate(h.x - 120, h.y + 10); g2.rotate(-0.4); g2.fillStyle = '#1c1826'; g2.beginPath(); g2.roundRect(-150, -290, 300, 560, 40); g2.fill(); stroke(g2, 8);
    g2.fillStyle = '#eaf4ff'; g2.beginPath(); g2.roundRect(-128, -262, 256, 500, 24); g2.fill();
    const n = t < c.call - 0.35 ? 0 : t < c.call - 0.15 ? 1 : t < c.call + 0.05 ? 2 : 3; g2.fillStyle = '#1c1826'; g2.font = 'bold 104px sans-serif'; g2.textAlign = 'center'; g2.fillText('112'.slice(0, n), 0, -110);
    if (t > c.call + 0.3) { g2.font = 'bold 40px sans-serif'; g2.fillStyle = '#2f8a55'; g2.fillText('CALLING...', 0, -30); }
    g2.beginPath(); g2.arc(0, 150, 56, 0, 7); g2.fillStyle = t > c.call + 0.3 ? '#3fbf6a' : '#9cc9a8'; g2.fill(); g2.fillStyle = '#fff'; g2.font = 'bold 54px sans-serif'; g2.fillText('✆', 0, 168); g2.restore(); }, { x: 600, y: 560 }));

  // ---- people ----
  const HEAD = [-0.66, 0.24, 0.52], loopT = c.loop;
  const side = (t) => (inn(t, c.karwat - 0.05, loopT) ? ramp(t, c.karwat, 0.75) : 0);                  // on the side from "karwat" to the end
  const shakeAmt = (t) => (t < c.karwat ? 1 : 1 - ramp(t, c.karwat + 0.2, c.hosh - c.karwat));       // the jerks fade out after he is on his side
  const grip3 = (t) => (inn(t, c.l3 - 0.2, c.galat2 + 0.25) ? ramp(t, c.l3 - 0.2, 0.3) : 0) * 1;     // "haath-pair pakadna": both hold him down, let go on "Galat"
  const spoonOn = (t) => inn(t, -1, c.galat1 + 0.15), awake = (t) => t > c.l6 - 0.35;
  w.person(who('c_rohan'), -0.1, 0, 0.85, (t) => { const s = side(t), q = shakeAmt(t), hold = grip3(t) > 0.5 ? 0.45 : 1;
    if (s > 0.5) { const up = awake(t); return { view: 'three', expr: up ? (t > c.shukriya - 0.1 ? 'happy' : 'sad') : 'neutral', blink: up ? (t * 0.31) % 1 < 0.04 ? 1 : 0 : 1, talk: talk('ROHAN', t), arm: 'type', t,
      tilt: q * Math.sin(t * 40) * 0.4, lie: Math.PI / 2, rise: mix(0.35, 1.18, (s - 0.5) * 2), dy: mix(0.05, 0.13, (s - 0.5) * 2), dz: -0.1 + q * Math.sin(t * 39) * 0.004 }; }
    return { view: 'front', expr: 'fit', arm: 'stiff', tilt: q * Math.sin(t * 40) * 0.7, dx: q * Math.sin(t * 47) * 0.008 * hold, dz: q * Math.sin(t * 39) * 0.008 * hold, lie: mix(1.02, Math.PI / 2, s * 2) + q * Math.sin(t * 34) * 0.022 * hold, rise: 0.22 + s * 0.25 }; }, 0xffe6d2);
  // Tum: hands on head, then thinks, then the phone, then happy
  const phoneT = (t) => inn(t, c.l7 - 0.2, c.l8 + 0.2);
  w.person(tum, -0.5, 0, -0.7, (t) => ({ ...life(t, 1), expr: t > c.l8 ? 'happy' : phoneT(t) ? 'scared' : t > c.l6 - 0.2 ? 'happy' : t > c.karwat ? 'thinking' : 'scared',
    arm: phoneT(t) ? 'phone' : t > c.l8 + 0.2 ? 'wave' : t > c.l4 ? 'down' : 'head', held: phoneT(t) ? 'phone' : 'none', facing: 1, lookX: phoneT(t) ? -0.4 : 0.6, lookY: phoneT(t) ? 0 : 1 }), 0xf6d6cc);
  // Chacha: kneels at the head with the spoon (frame 0), steps back on "Galat", holds the arms for line 3, tries the spoon again on line 5
  const ch5 = (t) => inn(t, c.l5 - 0.3, c.l5 + 1.0);
  w.person(chacha, 0.42, 0, -0.18, (t) => { const k0 = spoonOn(t) ? 1 : 0, g = Math.max(k0 * (1 - ramp(t, c.galat1, 0.35)), grip3(t), ch5(t) ? 0.5 : 0), back = t > c.galat1 ? 1 : 0;
    return { ...life(t, 2), expr: t > c.l6 - 0.2 ? 'happy' : (inn(t, c.galat1, c.l3 - 0.2) || inn(t, c.galat2, c.l4)) ? 'shocked' : ch5(t) ? 'sad' : 'scared', crouch: g * 0.85, arm: g > 0.3 ? 'reach' : t > c.l8 ? 'down' : inn(t, c.l4, c.l5 - 0.3) ? 'shrug' : 'head',
      reach: { x: 70, y: -440 }, reachL: { x: -120, y: -425 }, lean: g * 0.5, dx: -g * 0.62 + back * 0.1, dz: g * 0.66, facing: g > 0.3 ? 1 : -1, lookY: 0.6 }; }, 0xffdcc8);
  // Bunty: holds the legs (frame 0 and line 3), the glass at the mouth on "paani", then lets go
  const bGrip = (t) => Math.max(inn(t, -1, c.dekho + 0.3) ? 1 - ramp(t, c.dekho, 0.3) : 0, grip3(t));
  w.person(bunty, 1.05, 0, 0.45, (t) => { const g = bGrip(t); return { ...life(t, 4), expr: t > c.l6 - 0.2 ? 'happy' : inn(t, c.galat2, c.l4) ? 'shocked' : 'scared', crouch: g * 0.9, arm: g > 0.3 ? 'reach' : t > c.l8 ? 'down' : inn(t, c.l4, c.l6) ? 'shrug' : 'head',
    reach: { x: 60, y: -440 }, reachL: { x: -110, y: -425 }, dx: -g * 0.6, dz: g * 0.38, facing: g > 0.3 ? 1 : -1 }; }, 0xffe0c8);
  // Priya: the right answer; kneels by his head from "karwat", stops the spoon on line 5, stays with him
  const kneel = (t) => (t > c.karwat - 0.3 ? ramp(t, c.karwat - 0.3, 0.6) : 0);
  w.person(priya, -1.22, 0, 0.12, (t) => { const k = kneel(t); return { ...life(t, 3), expr: t > c.l6 - 0.2 ? 'happy' : t < c.l4 - 0.2 ? 'scared' : inn(t, c.l5 - 0.1, c.ghadi) ? 'angry' : 'neutral', talk: talk('PRIYA', t),
    arm: inn(t, c.l4 - 0.1, c.karwat) || inn(t, c.l5 - 0.1, c.ghadi) ? 'point' : k > 0.5 ? 'reach' : 'down', reach: { x: 120, y: -330 }, reachL: { x: -60, y: -360 }, crouch: k * 0.75, dx: k * 0.3, dz: k * 0.42, facing: 1, lookX: 0.6, lookY: k > 0.5 ? 0.7 : 0 }; }, 0xf3d6d0);

  // ---- camera: [time, position, target, screen y of the target, fov, roll]; a short gap between two keys is a whip ----
  const faceT = [-0.5, 1.54, -0.7], faceP = [-1.22, 1.49, 0.12], faceB = [1.05, 1.15, 0.45], wp = 0.17;
  const wide = (x, y, z, ty = 0.95, sy = 900) => [[x, y, z], [-0.05, ty, 0.1], sy, 71], K = [
    [0, [-0.75, 1.25, 1.85], [-0.6, 0.3, 0.55], 860, 52, 0.03],                          // frame 0: close, the spoon in his mouth, the jerks                        // frame 0: low medium, Chacha's spoon, Rohan shaking, Bunty on the legs
    [c.dekho - 0.25, [-0.58, 1.1, 1.6], [-0.62, 0.28, 0.55], 840, 48, -0.02],          // push in
    [c.dekho + 0.55, ...wide(0.15, 2.35, 4.25), 0],                                    // "Dekho": up to the wide, everyone
    [c.l2 - 0.15, ...wide(-0.05, 2.2, 4.0), 0],
    [c.l2 + 0.3, [0.15, 1.45, 2.6], [-0.4, 0.62, 0.45], 820, 58, -0.04],               // "Number 1": Chacha with the spoon
    [c.chammach + 0.1, [-0.5, 1.05, 1.55], HEAD, 820, 46, 0.05],                       // macro: spoon at the mouth
    [c.galat1 + 0.3, [-0.56, 1.0, 1.45], HEAD, 820, 45, 0.02],
    [c.joota - 0.1, [-0.2, 1.15, 2.2], [0.0, 0.45, 0.55], 900, 54, 0],                 // "joota bekaar": follow the shoe thrown right
    [c.l3 - 0.2, [0.25, 1.3, 2.6], [0.7, 0.2, 0.7], 900, 58, 0.03],
    [c.l3 + wp, [-0.1, 3.05, 1.75], [-0.1, 0.15, 0.78], 960, 60, 0.25],                // whip to top-down: they hold him down
    [c.galat2 - 0.1, [-0.05, 2.9, 1.65], [-0.1, 0.15, 0.78], 960, 58, 0.22],
    [c.haddi, [0.1, 1.55, 1.85], [0.1, 0.3, 0.8], 940, 54, 0.06],                       // "haddi": down to the body
    [c.paani - 0.15, [-0.5, 1.0, 1.55], HEAD, 820, 46, -0.04],                         // "paani": the glass at the mouth
    [c.l4 - 0.2, [-0.6, 0.95, 1.45], HEAD, 820, 45, -0.02],
    [c.l4 + wp, [-0.4, 1.35, 1.9], faceP, 690, 52, 0.04],                              // whip to Priya
    [c.nokeeli - 0.1, [-0.45, 1.35, 1.8], faceP, 690, 50, 0.02],
    [c.nokeeli + 0.35, [2.35, 1.4, 1.75], [1.75, 0.45, 0.2], 820, 52, 0],              // the table with the scissors
    [c.sar - 0.15, [2.2, 1.4, 1.85], [1.95, 0.45, 0.1], 820, 55, 0],
    [c.sar + 0.25, [-0.4, 0.95, 2.25], [-0.55, 0.28, 0.78], 860, 52, 0.02],             // the pillow under the head
    [c.karwat - 0.1, [-0.5, 0.9, 2.05], [-0.62, 0.28, 0.78], 850, 50, 0.03],
    [c.karwat + 0.35, [-0.25, 1.35, 3.95], [-0.35, 0.4, 0.6], 1000, 60, 0],             // wide front: turned on his side
    [c.l5 - 0.15, [-0.2, 1.25, 3.5], [-0.4, 0.4, 0.6], 1000, 58, 0],
    [c.l5 + 0.25, [-0.1, 1.4, 2.45], [-0.7, 0.62, 0.5], 820, 62, 0.04],              // Priya stops the spoon
    [c.ghadi - 0.1, [-0.15, 1.35, 2.3], [-0.7, 0.62, 0.5], 820, 60, 0.02],
    [c.ghadi + 0.25, [-1.0, 1.0, 1.95], [-0.95, 0.55, 0.6], 960, 50, -0.03],            // the watch counts
    [c.hosh - 0.1, [-1.05, 1.0, 1.85], [-0.95, 0.55, 0.6], 960, 48, -0.01],
    [c.hosh + 0.3, [-1.55, 0.85, 2.0], [-0.85, 0.42, 0.6], 940, 54, 0.03],              // Priya kneels by him
    [c.l6 - 0.3, [-1.45, 0.8, 1.85], [-0.8, 0.4, 0.6], 940, 52, 0.01],
    [c.l6, [-1.4, 0.55, 1.65], [-0.62, 0.3, 0.6], 740, 50, -0.03],                                  // floor level: Rohan wakes up
    [c.l7 - 0.3, [-1.3, 0.5, 1.5], [-0.62, 0.3, 0.6], 740, 48, 0],
    [c.l7 + wp, [-0.3, 1.45, 0.95], faceT, 860, 54, -0.04],                            // whip to Tum with the phone
    [c.call - 0.4, [-0.38, 1.5, 0.62], faceT, 860, 52, 0.02],
    [c.call + 0.2, [-0.4, 1.5, 0.55], faceT, 860, 50, 0],
    [c.l8 + 0.5, ...wide(0.4, 1.6, 4.35, 1.0), 0],                                      // everyone relieved
    [c.card, ...wide(-0.3, 1.55, 4.0, 1.02), 0],
    [c.card + 0.5, ...wide(-0.35, 1.55, 3.9, 1.02), 0],
  ];
  const camAt = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = sm((t - a[0]) / (b[0] - a[0])); return { p: mixv(a[1], b[1], k), l: mixv(a[2], b[2], k), y: mix(a[3], b[3], k), f: mix(a[4], b[4], k), r: mix(a[5], b[5], k) }; };
  const place = (t) => { const q = camAt(t), C = w.cam; C.position.set(q.p[0] + Math.sin(t * 1.3) * 0.012, q.p[1] + Math.sin(t * 1.9) * 0.012, q.p[2]); C.up.set(0, 1, 0); C.lookAt(...q.l); C.rotateZ(q.r); C.fov = q.f; C.setViewOffset(W, H, 0, 960 - q.y, W, H); C.updateMatrixWorld(); };

  // ---- things that move ----
  const v = new THREE.Vector3();
  const stage = (t) => {
    room.chair.position.set(0.8, 0.03, -0.5); room.chair.rotation.set(0, -0.55, -Math.PI / 2); // still on the floor from Part 1
    const away = t > c.hatao - 0.4 ? ramp(t, c.hatao - 0.35, 0.55) : 0; room.table.position.set(1.75 + away * 0.75, 0, 0.1 - away * 0.35);
    pillow.visible = t > c.naram - 0.35; const pk = ramp(t, c.naram - 0.3, 0.45); pillow.position.set(mix(-1.9, -0.8, pk), 0.09, 0.76); pillow.rotation.y = mix(0.7, 0.06, pk);
    const mouth = [-0.585, 0.27, 0.6], nose = [-0.63, 0.29, 0.57], ax = (k) => new THREE.Vector3().setFromMatrixColumn(w.cam.matrixWorld, k), R = ax(0), U = ax(1), Z = ax(2); // cards sit on the picture plane: right, up, towards us
    // a card slides in from the top right at a, out again at b
    const at = (m, a, b, to, dx, dy, roll = 0, wob = 0) => { m.visible = inn(t, a, b + 0.3); if (!m.visible) return; const k = 1 - ramp(t, a, 0.28) + ramp(t, b, 0.3); m.position.set(...to).addScaledVector(R, dx + k * 0.5 + Math.sin(t * 9) * wob).addScaledVector(U, dy + k * 0.5 + Math.sin(t * 7 + 1) * wob).addScaledVector(Z, 0.18); m.userData.roll = roll; };
    at(spoon, -1, c.dekho + 0.05, mouth, 0.205, 0.085, 0, 0.012); at(spoon2, c.chammach - 0.25, c.galat1 + 0.1, mouth, 0.205, 0.085, 0, 0.012);
    at(spoon5, c.l5 - 0.25, c.l5 + 0.75, [-0.6, 0.33, 0.66], 0.24, 0.12 + ramp(t, c.l5 + 0.35, 0.3) * 0.06, 0, 0.012); // tried again, stopped by Priya
    at(shoe, c.chammach + 0.35, c.joota - 0.05, nose, 0.27, 0.07, 0, 0.012);
    at(tumbler, c.paani - 0.35, c.l4 - 0.1, mouth, 0.2, 0.2, 0, 0.008);
    // the thrown shoe: flies right, spins and lands on the rug
    { const q = t - c.joota; flyShoe.visible = q > 0 && t < c.l4; if (flyShoe.visible) { const u = cl(q / 0.55); flyShoe.position.set(mix(-0.55, 1.05, u), 0.4 + Math.sin(u * Math.PI) * 0.45 - 0.25 * u, mix(0.58, 0.95, u)); flyShoe.userData.roll = u < 1 ? -u * 7 : -7 + Math.sin(q * 3) * 0.02; } }
    drops.forEach((m, i) => { const q = t - c.paani - (i % 9) * 0.035; m.visible = q > 0 && q < 0.75 && t < c.l4; const a = i * 2.4, r = 0.1 + (i % 5) * 0.07, u = cl(q / 0.16), s = Math.max(0, q - 0.16); m.position.set(mix(mouth[0] + 0.2, mouth[0] - 0.02, u) + Math.cos(a) * r * s * 3.4, mix(0.62, 0.32, u) + (1 + (i % 3) * 0.4) * s - 4.2 * s * s, mouth[2] + 0.16 + Math.sin(a) * r * s * 1.6); m.userData.roll = a; });
    // live cards held in front of the camera: the watch and the phone
    const front = (m, a, b, dx, dy, dist = 0.62) => { m.visible = inn(t, a, b + 0.3); if (!m.visible) return; m.userData.paint(t); const k = 1 - ramp(t, a, 0.3) + ramp(t, b, 0.3); m.position.copy(w.cam.position).addScaledVector(Z, -dist).addScaledVector(R, dx + k * 0.4 + Math.sin(t * 5) * 0.004).addScaledVector(U, dy + k * 0.4 + Math.sin(t * 4 + 1) * 0.004); m.userData.roll = Math.sin(t * 2) * 0.03; };
    front(watch, c.ghadi - 0.05, c.hosh - 0.15, 0.04, 0.02);
    front(phone, c.call - 0.55, c.l8 - 0.1, 0.05, -0.02);
    room.pulse(1 + (t < c.l4 ? Math.sin(t * 9) * 0.077 : 0));
  };
  const spoon5 = armCard(chacha.shirt, chacha.skin, (g, h) => { g.save(); g.translate(h.x, h.y); g.rotate(-Math.PI * 0.27); g.fillStyle = '#d5dce6'; g.beginPath(); g.roundRect(-300, -15, 330, 30, 14); g.fill(); stroke(g); g.beginPath(); g.ellipse(-350, 0, 92, 56, 0, 0, 7); g.fillStyle = '#e9eef5'; g.fill(); stroke(g); g.beginPath(); g.ellipse(-352, 4, 62, 34, 0, 0, 7); g.fillStyle = '#b3bdcc'; g.fill(); g.restore(); }, 0.62);
  const shotCanvas = document.createElement('canvas'); shotCanvas.width = W; shotCanvas.height = H; const g2 = shotCanvas.getContext('2d'); let last = null;
  w.r.shadowMap.autoUpdate = false;
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; place(t); stage(t);
      const a = camAt(t), b = camAt(t + 1 / 60), ang = Math.hypot(...a.l.map((x, i) => (x - a.p[i]) - (b.l[i] - b.p[i]))) + Math.hypot(...a.p.map((x, i) => x - b.p[i])) * 0.5, n = Math.min(10, Math.max(1, Math.round(ang * 55))); // fast camera = several exposures in one frame
      w.r.shadowMap.needsUpdate = true; w.draw(t); g2.globalAlpha = 1; g2.drawImage(w.r.domElement, 0, 0);
      for (let i = 1; i < n; i++) { place(t + (i / n) * (0.6 / 30)); stage(t); w.shoot(true); g2.globalAlpha = 1 / (i + 1); g2.drawImage(w.r.domElement, 0, 0); } g2.globalAlpha = 1; place(t); stage(t);
      const q = g2.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.48, H * 0.66); q.addColorStop(0, 'rgba(15,5,30,0)'); q.addColorStop(1, `rgba(15,5,30,${w.cine ? 0.12 : 0.58})`); g2.fillStyle = q; g2.fillRect(0, 0, W, H); }
    ctx.drawImage(shotCanvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const heads = []; for (const [n, q] of [['r', HEAD], ['t', faceT], ['p', faceP], ['b', faceB]]) { v.set(...q); const d = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1) heads.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / d }); } return heads;
  };
}
