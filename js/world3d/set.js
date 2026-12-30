// A small 3D set (three.js) for 2D cutout characters: boxes with ink edges, hand-painted canvas textures, warm and cold light.
// Units are metres, y is up. Everything is drawn by us; no external models or images.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { CinematicPost, Environment, bevelBox, cutout, guess, material } from '../fx/three/index.js';
import { litSubject } from '../fx/materials.js';
import { drawRealCharacter } from '../draw/real.js';
import { pose } from '../draw/character.js';

const R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w, h, paint, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t;
}
const blots = (g, w, h, n, col, r0, r1, seed) => { for (let i = 0; i < n; i++) { const x = R(i + seed) * w, y = R(i + seed + 50) * h, r = r0 + R(i + seed + 99) * (r1 - r0), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } };
export const TEX = {
  plaster: (base, seed = 1, cracks = 4) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); blots(g, w, h, 26, 'rgba(40,20,50,0.13)', 30, 120, seed); blots(g, w, h, 22, 'rgba(255,245,220,0.16)', 30, 110, seed + 7);
    g.strokeStyle = 'rgba(40,20,30,0.45)'; g.lineWidth = 2; for (let i = 0; i < cracks; i++) { let x = R(i + seed * 3) * w, y = R(i + seed * 5) * h * 0.7; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R(i * 9 + k + seed) - 0.5) * 34; y += 10 + R(i * 7 + k) * 20; g.lineTo(x, y); } g.stroke(); } }),
  brick: (a, b, line, rx, ry) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = line; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { const k = R(r * 31 + c * 7 + 3); g.fillStyle = k > 0.5 ? a : b; g.globalAlpha = 0.72 + 0.28 * R(r * 5 + c); g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } g.globalAlpha = 1; blots(g, w, h, 18, 'rgba(20,0,20,0.22)', 40, 120, 3); }, rx, ry),
  tiles: (base, line, rx, ry) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); blots(g, w, h, 46, 'rgba(30,20,50,0.20)', 16, 60, 11); blots(g, w, h, 30, 'rgba(255,240,230,0.16)', 16, 60, 21); g.strokeStyle = line; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, rx, ry),
  wood: (base, planks = 4) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(20,5,5,0.55)'; g.lineWidth = 4; for (let i = 0; i <= planks; i++) { g.beginPath(); g.moveTo(i * w / planks, 0); g.lineTo(i * w / planks, h); g.stroke(); } g.strokeStyle = 'rgba(20,5,5,0.18)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = R(i) * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.7, x + 3, h); g.stroke(); } }),
  paint: (w, h, fn) => canvasTex(w, h, fn),
};

export class World {
  // cinema: false = the old plain look; { mood, exposure, bloom, fog, env, quality } changes the CinematicFX pipeline (series.cinema). quality 0.5 = fast preview of mirrors
  constructor(W, H, cinema = {}) {
    const cine = cinema === false ? null : { mood: 'indoorWarm', env: 'night', exposure: 0.92, quality: 1, ...(cinema || {}) }; this.cine = cine; this.quality = cine?.quality ?? 1; this.fx = []; this.t = 0;
    this.r = new THREE.WebGLRenderer({ antialias: !cine, preserveDrawingBuffer: true }); this.r.setPixelRatio(1); this.r.setSize(W, H, false);
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, W / H, 0.05, 90);
    this.lines = []; this.res = new THREE.Vector2(W, H); this.people = []; this.W = W; this.H = H;
    if (cine) { this.post = new CinematicPost(this.r, W, H, cine); this.env = Environment(this.r, this.scene, cine.env, { intensity: cine.envIntensity }); }
  }
  ink(geo, parent, w = 2.6, col = 0x1d1024) { const m = new LineMaterial({ color: col, linewidth: w, resolution: this.res, transparent: true, fog: true }), l = new LineSegments2(new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(geo, 25)), m); parent.add(l); return l; }
  // box with its base centre at (x, y, z)
  box(x, y, z, w, h, d, look, { parent = this.scene, ink = 2.6, cast = true, basic = false, rot = 0, mat, bevel, glow = 0 } = {}) { // mat = a preset of fx/three/materials.js ('warmWood', 'fabric' ...); glow > 1 = a lit screen
    const plain = new THREE.BoxGeometry(w, h, d), geo = this.cine && !basic ? bevelBox(w, h, d, bevel) : plain, o = look && look.isTexture ? { map: look } : { color: look }, mk = (q) => (basic ? this.flat(q, glow) : this.cine ? material(mat || guess(look, w, h, d), q) : new THREE.MeshLambertMaterial(q));
    const m = new THREE.Mesh(geo, mk(o)); m.position.set(x, y + h / 2, z); m.rotation.y = rot; m.castShadow = cast; m.receiveShadow = !basic; if (ink) { const r = this.cine && !basic ? (bevel ?? Math.min(0.022, Math.min(w, h, d) * 0.28)) * 0.5 : 0; this.ink(r ? new THREE.BoxGeometry(w - r, h - r, d - r) : plain, m, this.cine ? ink * 0.8 : ink); } parent.add(m); return m; // the ink line lies on the rounded edge
  }
  // painted, unlit surface: keeps its exact colours through the tone curve; glow > 1 makes it a light source instead
  flat(q, glow = 0) { const m = new THREE.MeshBasicMaterial(q); if (!this.cine) return m; if (glow) { m.color.multiplyScalar(glow); return m; } const t = m.transparent; cutout(m, this.post.exposure); m.transparent = t || true; return m; }
  glow(x, y, z, size, col, a = 0.8, parent = this.scene) {
    const t = canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,255,255,0.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s); return s;
  }
  wire(a, b, sag = 0.5) { const p = []; for (let i = 0; i < 14; i++) for (const k of [i / 14, (i + 1) / 14]) p.push(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k);
    this.scene.add(new LineSegments2(new LineSegmentsGeometry().setPositions(p), new LineMaterial({ color: 0x0c0a18, linewidth: 2.4, resolution: this.res }))); }
  // a 2D character on a card that always turns to the camera; act(t) returns its pose for that moment
  person(ch, x, y, z, act, tint = 0xffffff, { cw = 760, chh = 1120 } = {}) { // a bigger card for raised arms; act may return ch (other clothes) and lift (metres off the floor)
    const c = document.createElement('canvas'); c.width = cw; c.height = chh; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const k = 1.72 / 1000, m = new THREE.Mesh(new THREE.PlaneGeometry(cw * k, chh * k), this.flat({ map: tex, transparent: true, alphaTest: 0.35, color: tint, side: THREE.DoubleSide }));
    m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }); this.scene.add(m);
    const b = this.glow(0, 0, 0, 1, 0xffffff, 0); b.visible = false; this.people.push({ ch, c, tex, m, act, x, y, z, k, chh, cw });
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ color: 0x12061c, transparent: true, opacity: 0.42, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, y + 0.012, z); sh.scale.set(1, 0.6, 1); this.scene.add(sh); this.people[this.people.length - 1].sh = sh; return m;
  }
  // a painted card (hand with a spoon, a glass ...) that faces the camera; move it with .position
  card(cw, ch, size, paint) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * ch / cw), this.flat({ map: canvasTex(cw, ch, paint), transparent: true, alphaTest: 0.3 })); m.userData.face = true; m.visible = false; this.scene.add(m); (this.cards ||= []).push(m); return m; }
  shoot(extra = false) { this.extra = extra; for (const m of this.cards || []) if (m.visible) { m.quaternion.copy(this.cam.quaternion); m.rotateZ(m.userData.roll || 0); } if (this.post) this.post.render(this.scene, this.cam, this.t, this); else this.r.render(this.scene, this.cam); }
  draw(t) { this.t = t; for (const f of this.fx) f.update(t);
    for (const p of this.people) { const a = p.act(t); p.m.visible = p.sh.visible = !a.hide; if (a.hide) continue; const g = p.c.getContext('2d'); g.clearRect(0, 0, p.cw, p.chh); const body = (c) => drawRealCharacter(c, a.ch || p.ch, pose({ t, view: 'three', ...a }), { x: p.cw / 2, y: p.chh - 30, height: 1000, shadow: false }); if (this.cine) litSubject(g, body, { size: 1000, mood: this.cine.mood, rim: 0.6 }); else body(g); p.tex.needsUpdate = true;
      const x = p.x + (a.dx || 0), z = p.z + (a.dz || 0); if (a.lie) { // on the floor: the card lies nearly flat, (x, z) is the middle of the body, lie = turn on the floor (radians)
        p.m.rotation.set(-Math.PI / 2 + (a.rise ?? 0.22), 0, a.lie, 'XYZ'); p.m.position.set(x, p.y + 0.17 + (a.dy || 0), z); p.sh.position.set(x, p.y + 0.03, z); p.sh.rotation.set(-Math.PI / 2, 0, a.lie); p.sh.scale.set(0.62, 2.2, 1);
      } else { p.m.rotation.set(0, Math.atan2(this.cam.position.x - x, this.cam.position.z - z), a.roll || 0, 'YXZ'); p.m.position.set(x, p.y + (p.chh / 2 - 30) * p.k + (a.lift || 0), z); p.sh.rotation.set(-Math.PI / 2, 0, 0); p.sh.scale.set(1, 0.6, 1); p.sh.position.set(x, p.y + 0.012, z); } }
    this.shoot();
  }
}
export { THREE };
