// PlanarReflection: the scene seen in a polished or wet plane. It blurs with roughness x distance and fades with distance, like a real floor.
import * as THREE from 'three';
// geometry lies in its own xy plane (z = up out of the mirror). resolution 0.5 preview, 1 final (world.quality sets it). hide = objects not to show (the floor itself)
export class PlanarReflection {
  constructor(world, { at = [0, 0.003, 0], size = [6, 6], geometry, rotation = [-Math.PI / 2, 0, 0], strength = 0.4, roughness = 0.25, falloff = 1.6, resolution, tint = '#ffffff', hide = [] } = {}) {
    const k = resolution ?? world.quality ?? 1, w = Math.round(world.W * k / 2) * 2, h = Math.round(world.H * k / 2) * 2; this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); this.rt.depthTexture = new THREE.DepthTexture(w, h); this.cam = new THREE.PerspectiveCamera(); this.hide = hide; this.world = world;
    this.u = { tex: { value: this.rt.texture }, dep: { value: this.rt.depthTexture }, M: { value: new THREE.Matrix4() }, nf: { value: new THREE.Vector2() }, strength: { value: strength }, rough: { value: roughness }, fall: { value: falloff }, tint: { value: new THREE.Color(tint) }, asp: { value: h / w } };
    this.mesh = new THREE.Mesh(geometry || new THREE.PlaneGeometry(...size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, uniforms: this.u,
      vertexShader: 'uniform mat4 M; varying vec4 q; varying vec3 p, n; void main(){ q = M * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * vec3(0., 0., 1.)); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tex, dep; uniform vec2 nf; uniform float strength, rough, fall, asp; uniform vec3 tint; varying vec4 q; varying vec3 p, n;
        float lin(float d){ return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
        void main(){ vec2 uv = q.xy / q.w; float z0 = q.w; float go = 0.; for (int i = 0; i < 5; i++) { vec2 o = vec2(float(i - 2)) * vec2(.004, .003); go += max(0., lin(texture2D(dep, uv + o).x) - z0); } go /= 5.; float r = clamp(rough * go / max(z0, .3) * .16, .0004, .05);
          vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, d = sqrt((float(i) + .5) / 16.); vec2 s = uv + vec2(cos(a), sin(a) / asp) * d * r; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) continue; c += min(texture2D(tex, s).rgb, vec3(4.)); w += 1.; }
          if (w < 1.) discard; float f = pow(1. - abs(dot(normalize(cameraPosition - p), n)), 2.5); gl_FragColor = vec4(c / w * tint, strength * mix(.35, 1., f) * exp(-go / fall)); }` }));
    this.mesh.position.set(...at); this.mesh.rotation.set(...rotation); this.mesh.renderOrder = -5; world.scene.add(this.mesh); (world.mirrors ||= []).push(this);
  }
  update(r, scene, cam) { // same picture from the mirrored camera
    const m = this.mesh; if (!m.visible) return; m.updateMatrixWorld(); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion())), o = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), e = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld), d = e.clone().sub(o); if (d.dot(n) <= 0) return;
    const V = this.cam, flip = (v) => v.sub(o).reflect(n).add(o), dir = new THREE.Vector3(0, 0, -1).transformDirection(cam.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(cam.matrixWorld);
    V.position.copy(flip(e.clone())); V.up.copy(up.reflect(n)); V.lookAt(flip(e.clone().add(dir))); V.near = cam.near; V.far = cam.far; V.updateMatrixWorld(); V.projectionMatrix.copy(cam.projectionMatrix); V.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    this.u.nf.value.set(cam.near, cam.far); this.u.M.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse).multiply(m.matrixWorld);
    const vis = [m, ...this.hide].map((x) => [x, x.visible]); vis.forEach(([x]) => { x.visible = false; }); const su = r.shadowMap.autoUpdate, sn = r.shadowMap.needsUpdate; r.setRenderTarget(this.rt); r.clear(); r.render(scene, V); r.setRenderTarget(null); r.shadowMap.autoUpdate = su; if (sn) r.shadowMap.needsUpdate = false; vis.forEach(([x, v]) => { x.visible = v; });
  }
}
