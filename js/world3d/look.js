// The "rich" look for the 3D set: sky, haze, a low sun with long soft shadows, and a finishing pass
// (depth of field by real depth, warm grade, paper grain, vignette). All drawn by us, nothing loaded.
//
//   const air = atmosphere(w, { preset: 'golden' });      // or 'morning', 'dusk', 'night', or own colours
//   w.post = new Post(w, { blur: 9, grain: 0.05 });        // from now on w.shoot() renders through the finish
//   (the camera Rig sets w.post.focus each frame; or set it yourself in metres)
import { THREE } from './set.js';

export const PRESETS = {
  golden: { top: '#5f78c8', mid: '#e9b98a', horizon: '#ffd9a0', fog: '#f0c99a', sun: '#ffd08a', sunPower: 2.6, sky: '#b8c4ff', ground: '#7a4a2e', fill: 1.15, dir: [-0.55, 0.32, -0.75], warm: 0.12 },
  morning: { top: '#7fa9e8', mid: '#cfe0f0', horizon: '#fff0d8', fog: '#e8eef2', sun: '#fff1d6', sunPower: 2.2, sky: '#cfe0ff', ground: '#6d6a52', fill: 1.3, dir: [0.5, 0.55, -0.6], warm: 0.04 },
  dusk: { top: '#2d2a6e', mid: '#a0569a', horizon: '#ff9a6a', fog: '#c27a8a', sun: '#ff9a5a', sunPower: 2.0, sky: '#8a7ad8', ground: '#4a2a3a', fill: 1.0, dir: [0.7, 0.16, -0.7], warm: 0.1 },
  night: { top: '#0b0f2e', mid: '#1c2458', horizon: '#33407a', fog: '#1e2654', sun: '#9fb4ff', sunPower: 1.1, sky: '#6f7fd8', ground: '#2a1d3a', fill: 1.1, dir: [0.4, 0.7, -0.5], warm: -0.05 },
};

// sky dome + fog + low sun + soft fill. near/far: where the haze starts and where it hides everything (metres).
// area: half size of the sun's shadow box around focus (metres); keep it as small as the action so shadows stay sharp.
export function atmosphere(w, o = {}) {
  const c = { ...PRESETS[o.preset || 'golden'], near: 12, far: 140, area: 14, focus: [0, 0, 0], sunDisc: true, ...o }, S = w.scene;
  w.cam.far = Math.max(w.cam.far, c.far * 1.6); w.cam.updateProjectionMatrix();
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 512; const g = cv.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 512);
  q.addColorStop(0, c.top); q.addColorStop(0.36, c.mid); q.addColorStop(0.5, c.horizon); q.addColorStop(0.53, c.fog); q.addColorStop(1, c.fog); g.fillStyle = q; g.fillRect(0, 0, 8, 512);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(c.far * 1.4, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -10; S.add(sky);
  S.userData.warm = c.warm; S.background = new THREE.Color(c.fog); S.fog = new THREE.Fog(c.fog, c.near, c.far);
  const d = new THREE.Vector3(...c.dir).normalize(), sun = new THREE.DirectionalLight(c.sun, c.sunPower); sun.position.set(...c.focus).addScaledVector(d, 40); sun.target.position.set(...c.focus); S.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -c.area, right: c.area, top: c.area, bottom: -c.area, near: 1, far: 90 });
  const hemi = new THREE.HemisphereLight(c.sky, c.ground, c.fill); S.add(hemi);
  let disc = null; if (c.sunDisc) { disc = w.glow(0, 0, 0, c.far * 0.5, new THREE.Color(c.sun).getHex(), 0.85); disc.material.fog = false; disc.position.copy(new THREE.Vector3(...c.focus).addScaledVector(d, c.far * 1.2)); disc.renderOrder = -9; }
  sky.onBeforeRender = () => sky.position.copy(w.cam.position); // the sky never comes closer
  return { sky, sun, hemi, disc, fog: S.fog, c };
}

// a soft cloud of dust/mist sprites that drift (layers of air between camera and far things); returns update(t)
export function dust(w, { n = 120, box = [[-10, 0.2, -10], [10, 4, 6]], size = 0.04, color = 0xfff2d0, opacity = 0.6, seed = 3 } = {}) {
  const R = (i) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([0, 1, 2].map((k) => box[0][k] + R(i * 3 + k) * (box[1][k] - box[0][k])));
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64);
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size, map: new THREE.CanvasTexture(cv), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); pts.frustumCulled = false; w.scene.add(pts);
  return (t) => { for (let i = 0; i < n; i++) { const b = base[i]; P[i * 3] = b[0] + Math.sin(t * 0.3 + i) * 0.4 + t * 0.15; P[i * 3 + 1] = b[1] + Math.sin(t * 0.5 + i * 1.7) * 0.25; P[i * 3 + 2] = b[2] + Math.cos(t * 0.4 + i * 0.7) * 0.4; } g.attributes.position.needsUpdate = true; };
}

// finishing pass: depth of field from the real depth buffer, warm grade, grain, vignette.
// focus: metres to the sharp plane (the Rig sets it). blur: max blur in px at 1080 wide. aperture: how fast blur grows away from focus.
// Speed (same picture): 1) the blur size of every pixel is worked out once in its own pass (stored with the colour), so the
// 28 blur taps read one texture instead of colour + depth + maths each; 2) for motion blur the Rig adds the exposures up in
// float (begin / render / end) and the finish runs once per frame, not once per exposure.
const QUAD_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export class Post {
  constructor(w, o = {}) {
    this.w = w; this.o = { blur: 9, aperture: 0.09, nearBlur: 1.6, grain: 0.045, vignette: 0.42, warm: null, contrast: 1.06, saturation: 1.08, lift: 0.015, ...o }; this.focus = 5; this.time = 0; this.acc = null;
    const W = w.W, H = w.H, F = { type: THREE.HalfFloatType, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(W, H); this.rt.depthTexture.type = THREE.FloatType;
    this.sum = new THREE.WebGLRenderTarget(W, H, F); // motion blur: exposures added up here
    this.cocRT = new THREE.WebGLRenderTarget(W, H, F); // rgb = colour, a = blur radius in px
    const quad = (mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); m.frustumCulled = false; const sc = new THREE.Scene(); sc.add(m); return sc; };
    this.addMat = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, a: { value: 1 } }, vertexShader: QUAD_V, fragmentShader: 'uniform sampler2D tC; uniform float a; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tC, vUv).rgb, a); }',
      transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, depthTest: false, depthWrite: false });
    this.cocMat = new THREE.ShaderMaterial({
      uniforms: { tC: { value: null }, tD: { value: this.rt.depthTexture }, near: { value: 0.05 }, far: { value: 90 }, focus: { value: 5 }, ap: { value: 0 }, nb: { value: 0 }, maxB: { value: 9 } }, vertexShader: QUAD_V,
      fragmentShader: `#include <packing>
        uniform sampler2D tC, tD; uniform float near, far, focus, ap, nb, maxB; varying vec2 vUv;
        void main(){ float d = -perspectiveDepthToViewZ(texture2D(tD, vUv).x, near, far);
          float k = d > focus ? (d - focus) / max(d, 0.001) * ap * 12.0 : (focus - d) / max(d, 0.001) * ap * nb * 12.0;
          gl_FragColor = vec4(texture2D(tC, vUv).rgb, clamp(k, 0.0, 1.0) * maxB); }`, depthTest: false, depthWrite: false });
    this.cocMat.uniforms.tD.value.minFilter = this.cocMat.uniforms.tD.value.magFilter = THREE.NearestFilter;
    this.cocRT.texture.minFilter = this.cocRT.texture.magFilter = THREE.NearestFilter; // each tap reads its own pixel, as before
    this.mat = new THREE.ShaderMaterial({
      uniforms: { tC: { value: this.cocRT.texture }, res: { value: new THREE.Vector2(W, H) }, grain: { value: 0 }, vig: { value: 0 }, warm: { value: 0 }, con: { value: 1 }, sat: { value: 1 }, lift: { value: 0 }, time: { value: 0 } }, vertexShader: QUAD_V,
      fragmentShader: `uniform sampler2D tC; uniform vec2 res; uniform float grain, vig, warm, con, sat, lift, time; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec4 s0 = texture2D(tC, vUv); float c0 = s0.a; vec3 col = s0.rgb; float wsum = 1.0;
          if (c0 > 0.6) { for (int i = 0; i < 28; i++) { float fi = float(i) + 0.5, r = sqrt(fi / 28.0) * c0, a = fi * 2.39996; vec4 s = texture2D(tC, vUv + vec2(cos(a), sin(a)) * r / res * (res.x / 1080.0));
              float wgt = smoothstep(r - 1.0, r + 1.0, max(s.a, c0 * 0.35)); col += s.rgb * wgt; wsum += wgt; } col /= wsum; }
          col = clamp(col, 0.0, 64.0); col = linearToOutputTexel(vec4(col, 1.0)).rgb;
          col = mix(col, col * vec3(1.0 + warm, 1.0 + warm * 0.35, 1.0 - warm * 0.6), 1.0);
          float l = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(vec3(l), col, sat); col = (col - 0.5) * con + 0.5 + lift;
          vec2 q = vUv - 0.5; q.x *= res.x / res.y; col *= 1.0 - vig * smoothstep(0.32, 0.95, length(q) * 1.25);
          float n = hash(vUv * res + fract(time * 7.13) * 91.0) - 0.5, paper = hash(floor(vUv * res / 3.0)) - 0.5; col += (n * 0.8 + paper * 0.35) * grain;
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0); }`,
      depthTest: false, depthWrite: false,
    });
    this.qAdd = quad(this.addMat); this.qCoc = quad(this.cocMat); this.qs = quad(this.mat); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  // motion blur: begin(n), then n renders (the last one at the frame's own time, its depth is used), then end() draws the frame
  begin(n) { this.acc = { n, i: 0 }; }
  end() { if (!this.acc) return; this.acc = null; this.finish(this.sum.texture); }
  render() {
    const { r, scene, cam } = this.w;
    r.setRenderTarget(this.rt); r.render(scene, cam);
    if (!this.acc) { r.setRenderTarget(null); this.finish(this.rt.texture); return; }
    const A = this.acc; this.addMat.uniforms.tC.value = this.rt.texture; this.addMat.uniforms.a.value = 1 / (A.i + 1); // running average, all exposures weigh the same
    const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(this.sum); r.render(this.qAdd, this.qc); r.autoClear = ac; r.setRenderTarget(null); A.i++; // no clear: the sum keeps the earlier exposures
  }
  finish(src) {
    const { r, scene, cam } = this.w, u = this.mat.uniforms, c = this.cocMat.uniforms, o = this.o, warm = o.warm ?? scene.userData.warm ?? 0;
    c.tC.value = src; c.near.value = cam.near; c.far.value = cam.far; c.focus.value = this.focus; c.ap.value = o.aperture; c.nb.value = o.nearBlur; c.maxB.value = o.blur;
    r.setRenderTarget(this.cocRT); r.render(this.qCoc, this.qc); r.setRenderTarget(null);
    u.grain.value = o.grain; u.vig.value = o.vignette; u.warm.value = warm; u.con.value = o.contrast; u.sat.value = o.saturation; u.lift.value = o.lift; u.time.value = this.time;
    r.render(this.qs, this.qc);
  }
}
