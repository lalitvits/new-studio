// PBR surfaces for three.js: base colour (never pure black or white), roughness and normal maps made here, true metalness, clearcoat when wet.
import * as THREE from 'three';
import { fbm, noise2, rnd, makeCanvas, clamp } from '../core.js';

const T = 128, MAPS = new Map();
const HEIGHT = { // 0..1 at pixel x, y; repeats at the tile edge
  smooth: (x, y, s) => fbm(x / 32, y / 32, s, 3, 4) * 0.4 + 0.3,
  plaster: (x, y, s) => fbm(x / 16, y / 16, s, 4, 8),
  brushed: (x, y, s) => noise2(0, y / 1.5, s) * 0.7 + rnd(s, y * T + (x >> 5)) * 0.3,
  wood: (x, y, s) => 0.5 + 0.35 * Math.sin((x / T) * Math.PI * 16 + fbm(x / 32, y / 128, s, 3, 4) * 7) + (rnd(s, x * T) - 0.5) * 0.25,
  fabric: (x, y, s) => 0.5 + 0.3 * Math.sin((x / T) * Math.PI * 64) * Math.sin((y / T) * Math.PI * 64) + (rnd(s, y * T + x) - 0.5) * 0.25,
  asphalt: (x, y, s) => clamp(noise2(x / 4, y / 4, s, 32) * 0.7 + rnd(s, y * T + x) * 0.3),
};
function detail(kind, seed, strength) { // { normal, rough }: both on the second UV set, which is in metres (geometry.js), so the grain has one size on every object
  const key = kind + seed + strength; if (MAPS.has(key)) return MAPS.get(key); const H = new Float32Array(T * T); for (let i = 0; i < T * T; i++) H[i] = HEIGHT[kind](i % T, Math.floor(i / T), seed); const at = (x, y) => H[((y + T) % T) * T + ((x + T) % T)];
  const tex = (f) => { const c = makeCanvas(T, T), g = c.getContext('2d'), im = g.createImageData(T, T); for (let i = 0; i < T * T; i++) { const [r, gg, b] = f(i % T, Math.floor(i / T)); im.data.set([r * 255, gg * 255, b * 255, 255], i * 4); } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.channel = 1; t.anisotropy = 4; return t; };
  const out = { normal: tex((x, y) => { const v = new THREE.Vector3((at(x - 1, y) - at(x + 1, y)) * strength, (at(x, y + 1) - at(x, y - 1)) * strength, 1).normalize(); return [v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, v.z * 0.5 + 0.5]; }), rough: tex((x, y) => { const q = 0.72 + 0.28 * at(x, y); return [1, q, 1]; }) }; MAPS.set(key, out); return out;
}
export const PBR = {
  wetAsphalt: { color: '#2c323e', roughness: 0.62, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, kind: 'asphalt', bump: 0.7 },
  brushedMetal: { color: '#aeb6bf', roughness: 0.4, metalness: 1, kind: 'brushed', bump: 0.6 },
  warmWood: { color: '#8f5a34', roughness: 0.58, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.4, kind: 'wood', bump: 0.3 },
  frostedGlass: { color: '#dcebf0', roughness: 0.32, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 1, clearcoatRoughness: 0.15, kind: 'smooth', bump: 0.4 }, // see-through by opacity: real transmission needs one more full render per frame
  ceramic: { color: '#e9eae4', roughness: 0.24, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.08, kind: 'smooth', bump: 0.25 },
  fabric: { color: '#8f4a52', roughness: 0.95, metalness: 0, kind: 'fabric', bump: 0.4 },
  plaster: { color: '#c9b79c', roughness: 0.9, metalness: 0, kind: 'plaster', bump: 0.35 },
  plastic: { color: '#c2415a', roughness: 0.42, metalness: 0, kind: 'smooth', bump: 0.2 },
};
// material('warmWood', { color | map, ...any PBR value }); wet 0..1 makes anything darker, smoother and coated
export function material(name = 'plaster', o = {}) {
  const { kind, bump, wet = 0, seed = 1, map, ...rest } = { ...PBR[name], ...o }, d = detail(kind, seed, bump), p = { ...rest }; const c = new THREE.Color(map ? '#ffffff' : p.color), hsl = c.getHSL({}); if (!map) c.setHSL(hsl.h, hsl.s, clamp(hsl.l, 0.03, 0.9)); else c.setScalar(0.94);
  if (wet > 0) { c.multiplyScalar(1 - 0.35 * wet); p.roughness *= 1 - 0.55 * wet; p.clearcoat = Math.max(p.clearcoat || 0, wet); p.clearcoatRoughness = 0.1; }
  if (!(p.clearcoat > 0)) { delete p.clearcoat; delete p.clearcoatRoughness; } // without a coat the cheaper material is enough
  return new (p.clearcoat > 0 ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ ...p, color: c, ...(map && { map }), normalMap: d.normal, roughnessMap: d.rough });
}
export const guess = (look, w, h, d) => (Math.max(w, d) > 4 || h > 2.5 ? 'plaster' : 'plastic'); // for boxes that name no material
