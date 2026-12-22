// Furnished 3D rooms for set.js. Each returns its moving parts so a scene can animate them.
import { TEX, THREE } from './set.js';

// Evening drawing room, open towards +z (the camera side). x -3.2..3.2, back wall z = -2.6, floor y = 0.
export function livingRoom(w) {
  const S = w.scene, B = (...a) => w.box(...a), wood = TEX.wood('#7a4430'), dark = TEX.wood('#4c2a26');
  const floor = (x, z, sx, sz, tex, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; };
  S.background = new THREE.Color('#171338'); S.add(new THREE.HemisphereLight('#a9a4e8', '#5a3038', 1.35));
  floor(0, 0.9, 6.4, 7, TEX.tiles('#a68f94', 'rgba(50,26,50,0.5)', 3, 3.3), 0);
  B(0, 0, -2.66, 6.5, 3.1, 0.12, TEX.plaster('#d6a184', 4, 3)); B(-3.26, 0, 0.9, 0.12, 3.1, 7, TEX.plaster('#8f86b8', 8, 2)); B(3.26, 0, 0.9, 0.12, 3.1, 7, TEX.plaster('#8f86b8', 5, 2)); B(0, 3.1, 0.9, 6.6, 0.12, 7, '#8a7f9c');
  B(0, 0, -2.58, 6.4, 0.14, 0.04, '#6b3a30', { ink: 2 }); B(0, 2.72, -2.58, 6.4, 0.1, 0.05, '#e6cf9f', { ink: 2 }); B(-3.18, 0, 0.9, 0.04, 0.14, 7, '#4f4678', { ink: 2 }); B(3.18, 0, 0.9, 0.04, 0.14, 7, '#4f4678', { ink: 2 });
  // rug
  const rug = TEX.paint(512, 512, (g) => { g.fillStyle = '#7d2438'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#e8b85a'; g.lineWidth = 12; g.strokeRect(26, 26, 460, 460); g.lineWidth = 5; g.strokeRect(52, 52, 408, 408); for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const x = 96 + c * 80, y = 96 + r * 80; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = (r + c) % 2 ? '#e8b85a' : '#2f7f83'; g.fillRect(-17, -17, 34, 34); g.fillStyle = '#7d2438'; g.fillRect(-7, -7, 14, 14); g.restore(); } });
  B(0.05, 0, 0.55, 3.5, 0.025, 2.5, rug, { cast: false, ink: 2 });
  // sofa with cushions
  const so = '#3f6f8f', so2 = '#355f7d'; B(-0.75, 0.1, -2.05, 2.5, 0.34, 0.85, so); B(-0.75, 0.44, -2.36, 2.5, 0.55, 0.24, so2); B(-2.08, 0.1, -2.05, 0.24, 0.62, 0.9, so2); B(0.58, 0.1, -2.05, 0.24, 0.62, 0.9, so2); B(-1.36, 0.44, -1.98, 1.14, 0.12, 0.72, '#4d83a6', { ink: 2 }); B(-0.14, 0.44, -1.98, 1.14, 0.12, 0.72, '#4d83a6', { ink: 2 });
  for (const [x, c, r] of [[-1.72, '#e8a13a', 0.25], [0.22, '#c2415a', -0.2]]) { const q = B(x, 0.56, -2.12, 0.42, 0.42, 0.13, c, { rot: r }); q.rotation.x = -0.25; }
  // window: evening sky, curtains, sill
  B(-0.75, 1.35, -2.58, 1.5, 1.1, 0.05, TEX.paint(300, 220, (g) => { const q = g.createLinearGradient(0, 0, 0, 220); q.addColorStop(0, '#2b2f7a'); q.addColorStop(0.6, '#a4558c'); q.addColorStop(1, '#ff9d5c'); g.fillStyle = q; g.fillRect(0, 0, 300, 220); g.fillStyle = '#251d48'; [[0, 60, 90], [62, 44, 60], [110, 70, 110], [182, 40, 74], [226, 74, 96]].forEach(([x, ww, h]) => { g.fillRect(x, 220 - h, ww, h); }); g.fillStyle = '#ffd27a'; for (let i = 0; i < 12; i++) g.fillRect(12 + (i * 53) % 270, 150 + (i * 31) % 58, 8, 9); }), { basic: true });
  B(-0.75, 1.35, -2.54, 0.05, 1.1, 0.04, '#5a2c24', { ink: 1.6 }); B(-0.75, 1.28, -2.5, 1.7, 0.07, 0.16, '#5a2c24');
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(-0.75 + s * (0.62 + i * 0.1), 1.0, -2.5, 0.1, 1.56, 0.06 + (i % 2) * 0.05, i % 2 ? '#d9824a' : '#c66f3c', { ink: 1.4 }); B(-0.75, 2.55, -2.48, 2.2, 0.05, 0.05, '#f0c86a', { ink: 1.6 });
  // TV unit, TV, books, plant
  B(1.95, 0, -2.3, 1.7, 0.5, 0.5, wood); for (const x of [1.4, 1.95, 2.5]) B(x, 0.07, -2.04, 0.48, 0.36, 0.02, '#94583c', { ink: 1.8 }); B(1.95, 0.56, -2.35, 0.3, 0.05, 0.2, '#1c1826', { ink: 0 }); B(1.95, 0.6, -2.36, 1.25, 0.74, 0.06, '#1c1826');
  const tv = B(1.95, 0.65, -2.32, 1.15, 0.64, 0.02, TEX.paint(256, 144, (g) => { const q = g.createLinearGradient(0, 0, 0, 144); q.addColorStop(0, '#5fb4e8'); q.addColorStop(1, '#bfe6f6'); g.fillStyle = q; g.fillRect(0, 0, 256, 144); g.fillStyle = '#3f9b52'; g.fillRect(0, 88, 256, 56); g.fillStyle = '#d8b77a'; g.fillRect(104, 92, 46, 52); g.fillStyle = '#fff'; g.fillRect(122, 74, 5, 22); g.fillRect(130, 74, 5, 22); g.fillStyle = '#143a78'; g.fillRect(8, 10, 86, 24); g.fillStyle = '#fff'; g.font = '800 15px sans-serif'; g.fillText('IND 184/4', 14, 28); }), { basic: true, ink: 1.6 }); w.glow(1.95, 1.0, -2.1, 2.2, 0x6fb8ff, 0.28);
  B(1.95, 1.75, -2.5, 1.5, 0.05, 0.24, dark); ['#c2415a', '#e8a13a', '#2f7f83', '#6a5aa8', '#d9cdb4', '#3f6f8f'].forEach((c, i) => B(1.4 + i * 0.09, 1.8, -2.5, 0.075, 0.28 + (i % 3) * 0.04, 0.17, c, { ink: 1.6 })); B(2.4, 1.8, -2.5, 0.16, 0.2, 0.16, '#d9824a', { ink: 1.8 });
  B(2.85, 0, -1.35, 0.34, 0.36, 0.34, '#b5563a'); for (let i = 0; i < 9; i++) { const a = i * 0.7, l = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.85, 4), new THREE.MeshLambertMaterial({ color: i % 2 ? '#2f8a55' : '#3fa566' })); l.position.set(2.85 + Math.cos(a) * 0.17, 0.72 + (i % 3) * 0.07, -1.35 + Math.sin(a) * 0.17); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); l.castShadow = true; S.add(l); }
  // pictures, clock, side door, floor lamp
  const pic = (x, y, ww, hh, a, b) => B(x, y, -2.57, ww, hh, 0.04, TEX.paint(200, 200, (g) => { g.fillStyle = '#5a2c24'; g.fillRect(0, 0, 200, 200); g.fillStyle = a; g.fillRect(16, 16, 168, 168); g.fillStyle = b; g.beginPath(); g.arc(75, 90, 24, 0, 7); g.arc(128, 96, 20, 0, 7); g.fill(); g.beginPath(); g.ellipse(75, 184, 42, 62, 0, Math.PI, 0); g.ellipse(130, 184, 36, 54, 0, Math.PI, 0); g.fill(); }), { cast: false });
  pic(-2.15, 1.75, 0.5, 0.5, '#f2d9a8', '#7a4a5a'); pic(-2.7, 1.45, 0.38, 0.38, '#a8d4c8', '#3f5a6a'); pic(0.62, 1.95, 0.42, 0.42, '#f2c0a0', '#6a3f5a');
  B(-3.17, 0, 0.3, 0.06, 2.15, 1.0, wood); B(-3.12, 1.0, 0.68, 0.05, 0.1, 0.06, '#f0c86a', { ink: 1.4 });
  B(-2.62, 0, -2.1, 0.3, 0.04, 0.3, '#3a2a34'); B(-2.62, 0.04, -2.1, 0.04, 1.35, 0.04, '#3a2a34', { ink: 1.6 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.32, 20), new THREE.MeshBasicMaterial({ color: '#ffe2a0' })); sh.position.set(-2.62, 1.52, -2.1); S.add(sh); w.glow(-2.62, 1.5, -1.95, 2.4, 0xffa850, 0.6);
  // low table with a glass edge and cups, and the chair that falls
  const tb = new THREE.Group(); S.add(tb); tb.position.set(1.75, 0, 0.1); B(0, 0.4, 0, 0.75, 0.06, 1.2, wood, { parent: tb }); for (const [a, b] of [[-0.3, -0.52], [0.3, -0.52], [-0.3, 0.52], [0.3, 0.52]]) B(a, 0, b, 0.07, 0.4, 0.07, dark, { parent: tb, ink: 1.6 }); B(-0.1, 0.46, 0.3, 0.12, 0.13, 0.12, '#f4ead6', { parent: tb, ink: 1.8 }); B(0.12, 0.46, -0.2, 0.3, 0.03, 0.22, '#e8a13a', { parent: tb, ink: 1.6 });
  const ch = new THREE.Group(); S.add(ch); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) B(a, 0, b, 0.055, 0.45, 0.055, dark, { parent: ch, ink: 1.8 }); B(0, 0.45, 0, 0.5, 0.06, 0.5, wood, { parent: ch }); for (const a of [-0.2, 0.2]) B(a, 0.5, -0.22, 0.055, 0.55, 0.055, dark, { parent: ch, ink: 1.8 }); for (const y of [0.66, 0.86]) B(0, y, -0.22, 0.42, 0.12, 0.035, '#2f8f8a', { parent: ch, ink: 1.8 });
  // light: lamp + ceiling light, both warm; the window side stays violet
  const key = new THREE.PointLight('#ffc184', 26, 12, 1.4); key.position.set(0.5, 2.75, 1.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.003; key.shadow.radius = 4; S.add(key);
  const lamp = new THREE.PointLight('#ff9d4a', 9, 6, 1.5); lamp.position.set(-2.4, 1.5, -1.8); S.add(lamp);
  return { table: tb, chair: ch, key, tv };
}
