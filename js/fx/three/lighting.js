// Image based light, painted here (no files): 'night' = NightHDRI (deep blue sky, moon, warm windows far off), 'indoorWarm', 'day'.
import * as THREE from 'three';
import { makeCanvas, rnd } from '../core.js';
const SKY = {
  night: { stops: [[0, '#0d1440'], [0.36, '#26347c'], [0.5, '#4a4a8c'], [0.52, '#15162e'], [1, '#0a0c1c']], moon: ['#dfe8ff', 0.7, 0.24, 7], windows: 34, intensity: 0.35 },
  indoorWarm: { stops: [[0, '#8d7c74'], [0.4, '#a58c7a'], [0.55, '#75606a'], [1, '#3b2c38']], moon: ['#ffe9c4', 0.25, 0.14, 34], windows: 0, intensity: 0.45 },
  day: { stops: [[0, '#4f86cc'], [0.45, '#cfe2f2'], [0.52, '#b3a58c'], [1, '#6d6250']], moon: ['#fff6dc', 0.7, 0.2, 14], windows: 0, intensity: 0.6 },
};
// rotation in radians around y, exposure multiplies the light; returns { set({ rotation, exposure, intensity }) } for moves over time
export function Environment(renderer, scene, preset = 'night', { intensity, rotation = 0, exposure = 1, background = false } = {}) {
  const s = SKY[preset], c = makeCanvas(512, 256), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); s.stops.forEach(([k, col]) => q.addColorStop(k, col)); g.fillStyle = q; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < s.windows; i++) { g.fillStyle = i % 3 ? '#ffb765' : '#ffe0a8'; g.fillRect(rnd(3, i) * 512, 122 + rnd(5, i) * 9, 2 + rnd(7, i) * 5, 2 + rnd(9, i) * 4); }
  const [col, mx, my, mr] = s.moon, X = mx * 512, Y = my * 256, m = g.createRadialGradient(X, Y, 0, X, Y, mr * 3); m.addColorStop(0, '#ffffff'); m.addColorStop(0.3, col); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(X - mr * 3, Y - mr * 3, mr * 6, mr * 6);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose();
  const st = { intensity: intensity ?? s.intensity, exposure, rotation }, set = (o = {}) => { Object.assign(st, o); scene.environmentIntensity = st.intensity * st.exposure; scene.environmentRotation.set(0, st.rotation, 0); scene.backgroundRotation.set(0, st.rotation, 0); }; scene.environment = env; if (background) scene.background = t; set(); return { set, texture: env };
}
export const NightHDRI = (renderer, scene, o = {}) => Environment(renderer, scene, 'night', { ...o, intensity: Math.min(0.45, Math.max(0.25, o.intensity ?? 0.35)) }); // always inside the range that keeps shadows rich
