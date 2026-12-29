// A compact SUV for set.js: body from one curved side silhouette, hollow so cameras can also sit inside. Drives towards -z, ground at y = -0.35.
import { TEX, THREE } from './set.js';

const SIDE = Math.PI / 2;
// body(w, group, {paint, dark, plate}) -> { wheels, lampZ, tailZ }
export function suvBody(w, car, { paint = '#d02a35', dark = '#17171d', plate = 'GYANCHORDAS' } = {}) {
  const gloss = (c, sh = 70) => new THREE.MeshPhongMaterial({ color: c, specular: '#8d95b5', shininess: sh }), flat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const red = gloss(paint), blk = gloss(dark, 30), chrome = gloss('#c9ced8', 120);
  const put = (geo, mat, ink = 0) => { const m = new THREE.Mesh(geo, mat); car.add(m); if (ink) w.ink(geo, m, ink); return m; };
  const box = (x, y, z, a, b, c, mat, ink = 0, rx = 0, ry = 0) => { const m = put(new THREE.BoxGeometry(a, b, c), mat, ink); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m; };
  // shape drawn in (z, y), extruded across x and centred on x0
  const across = (shape, width, x0, mat, ink = 2, bevel = 0) => { const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 18 }); g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-SIDE); g.translate(x0, 0, 0); return put(g, mat, ink); };
  const ribbon = (pts, t, width, mat, ink = 2) => { const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(26), low = c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(); return new THREE.Vector2(p.x + d.y * t, p.y - d.x * t); }); return across(new THREE.Shape([...c, ...low.reverse()]), width, 0, mat, ink); };
  const poly = (Cls, pts) => { const s = new Cls(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p); s.closePath(); return s; };

  // ---- sides: silhouette with wheel arches and two windows ----
  const FW = -1.42, RW = 1.42, AR = 0.42, base = -0.12;
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(-2.16, base); sh.lineTo(FW - AR, base); sh.absarc(FW, 0, AR, Math.PI, 0, true); sh.lineTo(FW + AR, base); sh.lineTo(RW - AR, base); sh.absarc(RW, 0, AR, Math.PI, 0, true); sh.lineTo(RW + AR, base); sh.lineTo(2.16, base);
    sh.quadraticCurveTo(2.27, 0.3, 2.2, 0.78); sh.lineTo(1.96, 0.98); sh.quadraticCurveTo(1.78, 1.42, 1.5, 1.6); sh.quadraticCurveTo(0.4, 1.74, -0.5, 1.6); sh.lineTo(-1.08, 0.82); sh.quadraticCurveTo(-1.7, 0.78, -2.02, 0.62); sh.quadraticCurveTo(-2.24, 0.5, -2.16, base);
    sh.holes.push(poly(THREE.Path, [[-0.86, 0.87], [-0.38, 1.5], [0.05, 1.57, 0.5, 1.57], [0.5, 0.87]]), poly(THREE.Path, [[0.6, 0.87], [0.6, 1.57], [1.0, 1.57, 1.38, 1.5], [1.6, 1.3, 1.72, 0.98], [1.66, 0.87]]));
    across(sh, 0.07, s * 0.79, red, 2.2, 0.012);
    const X = s * 0.832;
    for (const z of [FW, RW]) { const a = new THREE.Shape(); a.absarc(0, 0, AR + 0.07, -0.25, Math.PI + 0.25, false); a.absarc(0, 0, AR - 0.01, Math.PI + 0.25, -0.25, true); across(a, 0.05, X, blk, 1.6).position.z = z; } // black arch cladding
    box(X, -0.1, 0, 0.05, 0.16, 1.9, blk, 1.6); box(X, 0.06, 0, 0.02, 0.025, 1.86, chrome); box(X - s * 0.004, 0.8, 0.35, 0.02, 0.022, 2.6, chrome); // sill, chrome strips
    for (const z of [-0.88, 0.55, 1.3]) box(X - s * 0.002, z === 1.3 ? 0.62 : 0.4, z, 0.012, z === 1.3 ? 0.4 : 0.82, 0.014, flat('#4a0d14')); // door gaps
    for (const z of [0.36, 1.12]) box(X + s * 0.012, 0.66, z, 0.035, 0.04, 0.19, chrome, 1); // handles
    box(X - s * 0.006, 0.52, 0.0, 0.012, 0.012, 3.0, flat('#8e1a24')); // body crease
    box(s * 0.93, 0.95, -0.8, 0.2, 0.14, 0.1, red, 1.8); box(s * 0.85, 0.89, -0.8, 0.1, 0.04, 0.05, blk); box(s * 0.93, 0.95, -0.745, 0.17, 0.11, 0.01, flat('#a8b6cc')); box(s * 1.0, 0.95, -0.853, 0.06, 0.03, 0.01, flat('#ff9a1f')); // door mirror
    box(s * 0.7, 1.73, 0.45, 0.035, 0.03, 1.6, chrome, 1); for (const z of [-0.25, 1.15]) box(s * 0.7, 1.69, z, 0.03, 0.06, 0.06, blk); // roof rails
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.72), new THREE.MeshBasicMaterial({ color: '#b9cdf0', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })); gl.rotation.y = SIDE; gl.position.set(s * 0.78, 1.2, 0.42); car.add(gl);
  }
  // ---- skins across the car ----
  ribbon([[-1.05, 0.83], [-1.45, 0.8], [-1.8, 0.73], [-2.04, 0.61], [-2.14, 0.5]], 0.04, 1.56, red); // bonnet
  for (const x of [-0.42, 0.42]) box(x, 0.8, -1.5, 0.02, 0.02, 0.75, flat('#9b1c27'), 0, 0.13);
  ribbon([[1.52, 1.6], [0.9, 1.675], [0.3, 1.685], [-0.2, 1.65], [-0.52, 1.595]].reverse().map((p) => p), -0.045, 1.56, red); // roof
  box(0, 0.33, -2.1, 1.56, 0.34, 0.1, red, 0); box(0, 0.02, -2.14, 1.6, 0.3, 0.16, blk, 1.8); box(0, -0.1, -2.19, 1.0, 0.07, 0.12, chrome, 1); // nose, bumper, skid plate
  box(0, 0.38, -2.165, 0.86, 0.2, 0.03, flat('#0c0c11'), 1.6); for (let i = 0; i < 9; i++) box(-0.36 + i * 0.09, 0.38, -2.185, 0.018, 0.17, 0.02, chrome); box(0, 0.49, -2.185, 0.9, 0.022, 0.03, chrome); // grille
  const badge = put(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20), gloss('#ffd23f', 90), 1); badge.rotation.x = SIDE; badge.position.set(0, 0.39, -2.2);
  const plateT = TEX.paint(512, 96, (g) => { g.fillStyle = '#f6f6ee'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(6, 6, 500, 84); g.fillStyle = '#111'; g.font = '900 60px sans-serif'; g.textAlign = 'center'; g.fillText(plate, 256, 70, 476); }), pm = new THREE.MeshLambertMaterial({ map: plateT, emissive: '#ffffff', emissiveMap: plateT, emissiveIntensity: 0.35 });
  box(0, 0.12, -2.235, 0.72, 0.135, 0.02, pm, 1.2); box(0, 0.34, 2.265, 0.72, 0.135, 0.02, pm, 1.2);
  for (const s of [-1, 1]) { // headlamps: dark housing, two projectors, a bright brow; fog-lamp pockets; tail lamps
    box(s * 0.62, 0.45, -2.165, 0.34, 0.15, 0.05, flat('#22242e'), 1.8, 0, s * 0.12); for (const dx of [-0.075, 0.075]) { const l = put(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20), new THREE.MeshBasicMaterial({ color: '#fffaf0', fog: false }), 1); l.rotation.x = SIDE; l.position.set(s * 0.62 + dx, 0.44, -2.2); }
    box(s * 0.62, 0.52, -2.19, 0.32, 0.018, 0.03, new THREE.MeshBasicMaterial({ color: '#eaf3ff', fog: false }), 0, 0, s * 0.12);
    const f = put(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 18), flat('#e9e2c4'), 1.2); f.rotation.x = SIDE; f.position.set(s * 0.6, 0.06, -2.235);
    box(s * 0.64, 0.6, 2.22, 0.26, 0.26, 0.06, new THREE.MeshBasicMaterial({ color: '#c81622' }), 1.8); box(s * 0.64, 0.53, 2.255, 0.22, 0.05, 0.01, new THREE.MeshBasicMaterial({ color: '#ffb347' }));
  }
  box(0, 0.45, 2.18, 1.56, 0.66, 0.1, red, 0); box(0, 0, 2.18, 1.6, 0.26, 0.16, blk, 1.8); box(0, 0.82, 2.12, 1.56, 0.06, 0.2, red, 1.4); box(0, 0.62, 2.235, 1.0, 0.025, 0.02, chrome); // tailgate
  box(0, 1.62, 1.6, 1.4, 0.035, 0.24, red, 1.6, 0.12); const fin = new THREE.Shape([[0, 0], [0.2, 0], [0.18, 0.1]].map((p) => new THREE.Vector2(...p))); across(fin, 0.03, 0, blk, 1).position.set(0, 1.67, 1.1); // spoiler, fin
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ color: '#b9cdf0', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); rg.position.set(0, 1.27, 1.76); rg.rotation.x = -0.6; car.add(rg);
  box(0, 0.25, -1.55, 1.0, 0.6, 1.0, flat('#0b0b10')); box(0, 0.0, 0.2, 1.3, 0.3, 2.0, flat('#0b0b10')); box(0, 0.25, 1.75, 1.0, 0.5, 0.75, flat('#0b0b10')); // engine bay, pan, boot floor
  // ---- wheels ----
  const face = TEX.paint(256, 256, (g) => { const c = 128; g.fillStyle = '#121217'; g.fillRect(0, 0, 256, 256); g.beginPath(); g.arc(c, c, 92, 0, 7); g.fillStyle = '#2b2d36'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#d5dae4'; g.stroke(); for (let i = 0; i < 5; i++) for (const d of [-0.16, 0.16]) { const a = i * Math.PI * 0.4; g.strokeStyle = '#d5dae4'; g.lineWidth = 13; g.beginPath(); g.moveTo(c + Math.cos(a) * 18, c + Math.sin(a) * 18); g.lineTo(c + Math.cos(a + d) * 88, c + Math.sin(a + d) * 88); g.stroke(); } g.beginPath(); g.arc(c, c, 24, 0, 7); g.fillStyle = '#aab0bd'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1d1024'; g.stroke(); });
  const wheels = []; for (const s of [-1, 1]) for (const z of [FW, RW]) { const g = new THREE.Group(); g.position.set(s * 0.72, -0.01, z); car.add(g); const geo = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 36), fm = new THREE.MeshLambertMaterial({ map: face }), m = new THREE.Mesh(geo, [flat('#121217'), fm, fm]); geo.rotateZ(SIDE); g.add(m); w.ink(geo, m, 1.8); wheels.push(g); }
  return { wheels, lampZ: -2.24, tailZ: 2.3 };
}
