// Steam in a 3D set: several noise sheets behind each other that rise, curl and thin out. They melt into walls and tables (soft depth) and light up on the rim.
import * as THREE from 'three';
export const STEAM_LAYER = 2; // drawn by CinematicPost after the solid scene, because it reads the scene's depth
const FRAG = `uniform float t, seed, dens, k; uniform vec3 color, rim; uniform vec2 rimDir, res, nf; uniform sampler2D dep; varying vec2 v; varying float vz;
  float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
  float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
  float d(vec2 u){ float w = mix(.16, .5, pow(u.y, .7)), c = (fb(vec2(u.y * 2.2 - t * .55 + seed, seed * 3.)) - .47) * u.y * .9; float x = (u.x - .5 - c) / w; float q = fb(vec2(x * 1.6 + seed * 5. , u.y * 3.2 - t * .9 + seed) + fb(vec2(u.x * 3., u.y * 2. - t * .5) + seed) * 1.3);
    return smoothstep(.3, .78, q) * smoothstep(1., .25, abs(x)) * smoothstep(0., .1, u.y) * pow(1. - u.y, 1.2); }
  void main(){ float a = d(v); if (a < .003) discard; float z = texture2D(dep, gl_FragCoord.xy / res).x, sz = nf.x * nf.y / (nf.y - z * (nf.y - nf.x)); float soft = clamp((sz - vz) / .16, 0., 1.);
    float e = clamp((a - d(v + rimDir * .035)) * 2.2, 0., 1.); a *= dens * k * soft * smoothstep(.12, .5, vz); gl_FragColor = vec4((color + rim * e) * a, a); }`;
export function Steam(world, { at = [0, 1, 0], w = 0.35, h = 0.8, layers = 4, density = 0.5, color = '#cfd6ea', rim = '#ffcf9a', rimDir = [-1, 0.4], speed = 1, seed = 1, brightness = 0.6 } = {}) {
  const g = new THREE.Group(), us = []; g.position.set(...at); for (let i = 0; i < layers; i++) { const u = { t: { value: 0 }, seed: { value: seed * 1.7 + i * 2.31 }, dens: { value: density }, k: { value: 1.4 / layers }, color: { value: new THREE.Color(color).multiplyScalar(brightness) }, rim: { value: new THREE.Color(rim) }, rimDir: { value: new THREE.Vector2(...rimDir).normalize() }, res: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, dep: { value: null } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.2, h), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; varying float vz; void main(){ v = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vz = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: FRAG })); m.position.set(0, h / 2, (i - (layers - 1) / 2) * w * 0.22); m.layers.set(STEAM_LAYER); g.add(m); us.push(u); }
  world.scene.add(g); const me = { group: g, density, uniforms: us, update(t) { us.forEach((u, i) => { u.t.value = t * speed * (1 + i * 0.07); u.dens.value = me.density; }); }, prepare(cam, depth, W, H) { g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); us.forEach((u) => { u.dep.value = depth; u.res.value.set(W, H); u.nf.value.set(cam.near, cam.far); }); } };
  (world.fx ||= []).push(me); (world.steams ||= []).push(me); return me;
}
