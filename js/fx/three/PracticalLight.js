// A lamp you can see, 3D: a mesh that glows (brighter than 1, so it blooms) + a physical light (decay 2) of the same colour.
import * as THREE from 'three';
import { flicker, kelvin } from '../core.js';
// world: a World of set.js. at [x, y, z]; k = kelvin (2700-3400 at home); power = candela; type 'point' | 'spot' (target [x, y, z], angle, penumbra);
// shape = geometry of the glowing part (default a bulb) or null; emissive = its brightness; flicker 0..1; shadow = casts soft shadows
export function PracticalLight(world, { at = [0, 1, 0], k = 3000, color, power = 10, type = 'point', target = [0, 0, 0], angle = 0.7, penumbra = 0.6, distance = 0, shape, emissive = 3, flicker: fl = 0, seed = 1, shadow = false, mapSize = 1024, parent, halo = 0 } = {}) {
  const c = color ? new THREE.Color(color) : new THREE.Color().setRGB(...kelvin(k).map((v) => v / 255), THREE.SRGBColorSpace), S = parent || world.scene, light = type === 'spot' ? new THREE.SpotLight(c, power, distance, angle, penumbra, 2) : new THREE.PointLight(c, power, distance, 2);
  light.position.set(...at); if (type === 'spot') { light.target.position.set(...target); S.add(light.target); } if (shadow) { light.castShadow = true; light.shadow.mapSize.set(mapSize, mapSize); light.shadow.bias = -0.002; light.shadow.normalBias = 0.02; light.shadow.radius = 5; } S.add(light);
  let mesh = null; if (shape !== null) { mesh = new THREE.Mesh(shape || new THREE.SphereGeometry(0.045, 24, 16), new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(emissive) })); mesh.position.set(...at); S.add(mesh); }
  const h = halo && world.glow ? world.glow(...at, halo, c.getHex(), 0.35, S) : null, me = { light, mesh, halo: h, power, on: 1, update(t) { const f = flicker(t, seed, fl) * me.on; light.intensity = me.power * f; if (mesh) mesh.material.color.copy(c).multiplyScalar(Math.max(0.05, emissive * f)); if (h) h.material.opacity = 0.35 * f; } }; me.update(0); (world.fx ||= []).push(me); return me;
}
