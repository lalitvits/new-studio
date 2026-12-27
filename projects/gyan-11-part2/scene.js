// Gyan #11 Part 2: one continuous 3D scene, the foggy night highway of Part 1, now showing each answer happen. build(project) returns draw(ctx, t, opts, timeline) -> heads on screen (for the QA).
// Moments come from project.series.cues (real word times). Units: metres, y up, the car drives towards -z. Right-hand drive (India):
// Tum drives on the right, Priya beside him, Rohan behind Priya, Bunty behind Tum. The car is in the left lane; the white edge line is at x = -1.6.
import { World, THREE, TEX } from '../../js/world3d/set.js';
import { hand } from '../../js/draw/real.js';
import { suvBody } from '../../js/world3d/car.js';
import { Rig } from '../../js/world3d/camera.js';
import { Post } from '../../js/world3d/look.js';

const W = 1080, H = 1920, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const inn = (t, a, b) => t >= a && t < b, ramp = (t, a, d) => sm((t - a) / d);
// piecewise smooth value: keys [[t, v], ...]
const track = (keys) => (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t < b) return mix(va, vb, sm((t - a) / Math.max(1e-3, b - a))); } return keys[keys.length - 1][1]; };

export async function build(p) {
  const c = p.series.cues, who = (id) => p.characters.find((x) => x.id === id), w = new World(W, H), S = w.scene;
  let env = null, rate = 60, tl = null;
  const talk = (name, t) => { if (!tl || !env) return 0; const L = tl.lines.find((l) => l.speaker === name && t >= l.start - 0.05 && t < l.end + 0.1); return L ? cl((env[Math.round(t * rate)] || 0) * 1.7) : 0; };
  const life = (t, s) => ({ blink: (t * 0.31 + s * 0.37) % 1 < 0.035 ? 1 : 0, lean: Math.sin(t * 1.7 + s) * 0.18, tilt: Math.sin(t * 1.1 + s * 2) * 0.35 });
  const loopT = (t) => (t >= c.loop ? t - c.loop : t); // the last 0.3 s replays frame 0, so the loop is seamless

  // ---- the story, as values over time. Part 2 shows each answer happening: 2 (high beam, hazards while moving), 3 (stopping
  //      on the highway: the truck), then 1 (low beam + fog lamps, slow, the white line) and where to stop (the dhaba). ----
  const tStop = c.dhabe + 0.8; // the car stands still at the dhaba
  const speed = track([[0, 14], [c.l4, 14], [c.rukna - 0.5, 6], [c.rukna + 0.5, 0], [c.l5 - 0.05, 0], [c.l5 + 0.05, 11], [c.speed - 0.1, 11], [c.speed + 1.2, 6], [c.bahar - 0.4, 5], [tStop, 0], [c.loop, 0]]); // m/s
  const dist = []; for (let i = 0, d = 0; i <= Math.ceil((c.loop + 1) * 60); i++) { dist.push(d); d += speed(i / 60) / 60; }
  const road = (t) => dist[Math.min(dist.length - 1, Math.max(0, Math.round(t * 60)))];
  const beam = track([[0, 0.6], [c.high - 0.1, 0.6], [c.high + 0.25, 1], [c.l3 - 0.05, 1], [c.l3 + 0.1, 0.6], [c.low - 0.05, 0.6], [c.low + 0.35, 0]]); // 0 low, 1 high
  const fogLamp = (t) => (t >= c.fog && t < c.loop ? ramp(t, c.fog, 0.25) : 0);
  const hazOn = (t) => inn(t, c.hazard - 0.25, c.l4) || inn(t, c.rukna + 0.3, c.l5);
  const blink = (t) => (hazOn(t) && ((t - c.hazard) % 0.8 + 0.8) % 0.8 < 0.42 ? 1 : 0);
  const fogD = track([[0, 0.27], [c.l6, 0.27], [c.dhabe, 0.2]]);
  const carX = track([[0, 0], [c.l4 + 0.3, 0], [c.rukna + 0.6, -1.25], [c.l5 - 0.05, -1.25], [c.l5 + 0.05, 0], [c.bahar - 0.9, 0], [tStop - 0.25, -6.6]]);
  const heading = (t) => { if (inn(t, c.l5 - 0.12, c.l5 + 0.12)) return 0; const dx = (carX(t + 0.05) - carX(t - 0.05)) / 0.1; return Math.max(-0.55, Math.min(0.55, Math.atan2(-dx, Math.max(speed(t), 2.5)))); }; // + turns left
  const wheelTurn = (t) => heading(t) * 2.2 + Math.sin(t * 0.9) * 0.05;
  const truckZ = (t) => (inn(t, c.l4, c.l5) ? 13 - 20 * (t - c.truck) : inn(t, c.l3, c.l4) ? track([[c.l3, 9], [c.ruki - 0.2, 8], [c.ruki + 0.8, 13]])(t) : 12); // metres behind the car
  const truckXf = (t) => (inn(t, c.l4, c.l5) ? track([[c.truck - 0.5, 0.2], [c.dikhegi - 0.2, 1.9]])(t) : inn(t, c.l3, c.l4) ? track([[c.ruki - 0.1, 0.2], [c.ruki + 0.7, 1.1]])(t) : 0.2);
  const truckYaw = (t) => (inn(t, c.l4, c.l5) ? -Math.sin(cl((t - c.truck + 0.5) / (c.dikhegi - c.truck + 0.3)) * Math.PI) * 0.12 : 0);
  const hornFlash = (t) => Math.max(...[0.05, c.truck - 0.2].map((a) => (t > a && t < a + 1.2 ? Math.exp(-(t - a) * 2.2) : 0)));
  const dhabaZ = (t) => -3 - (road(tStop) - road(t)); // the dhaba comes out of the fog as the car rolls up to it
  // ---- highway outside ----
  S.background = new THREE.Color('#3a3f4e'); S.fog = new THREE.FogExp2('#5d6374', 0.03); S.add(new THREE.HemisphereLight('#7c86b8', '#1a1a24', 0.85));
  const roadTex = TEX.paint(256, 1024, (g) => { g.fillStyle = '#34343c'; g.fillRect(0, 0, 256, 1024); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.05)`; g.fillRect((i * 97) % 256, (i * 233) % 1024, 3, 3); } }); roadTex.repeat.set(1, 12);
  const roadM = new THREE.Mesh(new THREE.PlaneGeometry(8, 240), new THREE.MeshLambertMaterial({ map: roadTex })); roadM.rotation.x = -Math.PI / 2; roadM.position.set(1.8, -0.35, -60); roadM.receiveShadow = true; S.add(roadM);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(44, 240), new THREE.MeshLambertMaterial({ color: '#2b2a22' })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(-4, -0.37, -60); S.add(dirt);
  const lineMat = new THREE.MeshLambertMaterial({ color: '#f2f2ea', emissive: '#3a3a36' }), edge = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 240), lineMat); edge.rotation.x = -Math.PI / 2; edge.position.set(-1.6, -0.345, -60); S.add(edge);
  const dashes = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 3), lineMat); d.rotation.x = -Math.PI / 2; S.add(d); dashes.push(d); }
  const studs = []; for (let i = 0; i < 30; i++) { const s = w.glow(0, 0, 0, 0.16, 0xffd27a, 0.9); s.material.fog = true; studs.push(s); }
  const props = []; // trees, a km stone, a sign: they pass by
  const tree = (x) => { const g = new THREE.Group(); S.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 8), new THREE.MeshLambertMaterial({ color: '#2a2018' })); tr.position.y = 0.85; g.add(tr); for (let k = 0; k < 3; k++) { const cn = new THREE.Mesh(new THREE.SphereGeometry(1.1 - k * 0.2, 10, 8), new THREE.MeshLambertMaterial({ color: k % 2 ? '#1f3326' : '#263d2c' })); cn.position.set((k - 1) * 0.5, 2.3 + k * 0.5, 0); g.add(cn); } props.push({ g, x, z0: -props.length * 13.7 }); };
  for (let i = 0; i < 16; i++) tree(i % 2 ? -4.4 - (i % 3) * 0.8 : 7.6 + (i % 3) * 0.6);
  const sign = new THREE.Group(); S.add(sign); w.box(0, -0.35, 0, 0.08, 1.7, 0.08, '#cfcfcf', { parent: sign, ink: 1.4 }); const signFace = w.box(0, 1.1, 0, 1.4, 0.7, 0.05, TEX.paint(280, 140, (g) => { g.fillStyle = '#1d7a3a'; g.fillRect(0, 0, 280, 140); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(8, 8, 264, 124); g.fillStyle = '#fff'; g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.fillText('DELHI', 140, 62); g.fillText('42 km', 140, 114); }), { parent: sign, ink: 1.4 }); signFace.material.emissive = new THREE.Color('#203a28');
  props.push({ g: sign, x: -2.8, z0: -26 });

  // light beam: bright at the lamp, fading along its length and towards its edges (no hard cone outline)
  const beamMat = (col, op) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) }, o: { value: op } },
    vertexShader: 'varying float l; varying vec3 n; varying vec3 e; void main(){ l = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 c; uniform float o; varying float l; varying vec3 n; varying vec3 e; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 2.5); gl_FragColor = vec4(c, o * 1.6 * f * l * l); }' }); m.opacity = op; m.onBeforeRender = () => {}; return m; };
  const showBeam = (m) => { m.material.uniforms.o.value = m.material.opacity; };
  // ---- the car (a group: it pulls onto the shoulder for answer 3, and off the highway to the dhaba at the end) ----
  const car = new THREE.Group(); S.add(car);
  const B = (x, y, z, ww, hh, dd, look, o = {}) => w.box(x, y, z, ww, hh, dd, look, { parent: car, ...o });
  const paint = '#b8262f', paintD = '#8a1c25', trim = '#141419', seat = '#2c2d36', seat2 = '#3a3b47';
  const body = suvBody(w, car);
  B(0, 0.22, 0.3, 1.5, 0.03, 2.6, '#22222a', { ink: 0 }); // cabin floor (hides everything below the seats)
  for (const s of [-1, 1]) { B(s * 0.735, 0.22, 0.3, 0.03, 0.63, 2.3, '#33343f', { ink: 1.2 }); B(s * 0.7, 0.62, 0.0, 0.05, 0.05, 0.6, '#4c4e5c', { ink: 1 }); } // door trims, armrests
  B(0, 1.585, 0.45, 1.46, 0.01, 1.85, '#4a4a55', { ink: 0 }); // headliner
  // dashboard, cluster, steering wheel, mirror, seats
  B(0, 0.4, -0.86, 1.5, 0.42, 0.42, '#1b1b22', { ink: 2 }); B(0, 0.82, -0.98, 1.5, 0.05, 0.2, '#25252e', { ink: 1.5 });
  const clusterC = document.createElement('canvas'); clusterC.width = 256; clusterC.height = 128; const clusterT = new THREE.CanvasTexture(clusterC); clusterT.colorSpace = THREE.SRGBColorSpace;
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: clusterT, fog: false })); cluster.position.set(0.36, 0.76, -0.645); cluster.rotation.x = -0.35; car.add(cluster);
  const paintCluster = (t, v) => { const g = clusterC.getContext('2d'); g.fillStyle = '#07070c'; g.fillRect(0, 0, 256, 128); for (const [cx, val, max] of [[70, v * 3.6, 180], [186, 2.4 + v * 0.1, 7]]) { g.strokeStyle = '#2c6fd6'; g.lineWidth = 6; g.beginPath(); g.arc(cx, 72, 50, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); const a = Math.PI * 0.8 + (val / max) * Math.PI * 1.4; g.strokeStyle = '#ff5b3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, 72); g.lineTo(cx + Math.cos(a) * 44, 72 + Math.sin(a) * 44); g.stroke(); }
    g.fillStyle = '#e8f0ff'; g.font = '900 26px sans-serif'; g.textAlign = 'center'; g.fillText(String(Math.round(v * 3.6)), 70, 112); g.font = '800 14px sans-serif'; g.fillText('km/h', 70, 60);
    if (blink(t)) { g.fillStyle = '#ff9a1f'; g.beginPath(); g.moveTo(128, 10); g.lineTo(146, 40); g.lineTo(110, 40); g.closePath(); g.fill(); }
    g.fillStyle = beam(t) > 0.5 ? '#3b82ff' : '#39d36a'; g.beginPath(); g.arc(128, 70, 10, 0, 7); g.fill(); if (fogLamp(t) > 0.5) { g.fillStyle = '#39d36a'; g.fillRect(118, 92, 20, 8); } clusterT.needsUpdate = true; };
  const wheel = new THREE.Group(); car.add(wheel); wheel.position.set(0.36, 0.86, -0.5); wheel.rotation.x = -0.45;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 10, 36), new THREE.MeshLambertMaterial({ color: '#16161c' })); wheel.add(rim); w.ink(rim.geometry, rim, 1.4);
  for (const a of [0, 2.2, 4.1]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.02), new THREE.MeshLambertMaterial({ color: '#2a2a33' })); sp.position.set(Math.sin(a) * 0.09, Math.cos(a) * 0.09, 0); sp.rotation.z = -a; wheel.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), new THREE.MeshLambertMaterial({ color: '#2a2a33' })); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  const mirC = document.createElement('canvas'); mirC.width = 320; mirC.height = 110; const mirT = new THREE.CanvasTexture(mirC); mirT.colorSpace = THREE.SRGBColorSpace;
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.103), new THREE.MeshBasicMaterial({ map: mirT, fog: false })); mirror.position.set(0.02, 1.36, -0.595); mirror.rotation.set(-0.08, 0.12, 0); car.add(mirror); const mirParts = [mirror, B(0.02, 1.4, -0.64, 0.03, 0.14, 0.03, trim, { ink: 1 })];
  mirParts.push(B(0.02, 1.3, -0.635, 0.33, 0.12, 0.02, '#2a2b33', { ink: 1.4 }));
  const paintMirror = (t, near) => { const g = mirC.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 110); q.addColorStop(0, '#262a36'); q.addColorStop(1, '#3a4050'); g.fillStyle = q; g.fillRect(0, 0, 320, 110);
    const f = hornFlash(t); for (const x of [110, 210]) { const r = 10 + near * 30 + f * 16, gl = g.createRadialGradient(x, 64, 0, x, 64, r); gl.addColorStop(0, 'rgba(255,255,240,1)'); gl.addColorStop(0.35, 'rgba(255,246,210,0.8)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gl; g.fillRect(0, 0, 320, 110); }
    g.fillStyle = 'rgba(6,6,12,0.92)'; g.fillRect(0, 96, 320, 14); g.beginPath(); g.ellipse(70, 110, 46, 40, 0, Math.PI, 0); g.ellipse(250, 110, 42, 36, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#0c0c12'; g.lineWidth = 12; g.strokeRect(0, 0, 320, 110); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 90); g.lineTo(90, 14); g.stroke(); mirT.needsUpdate = true; };
  for (const [x, z] of [[0.36, 0.08], [-0.36, 0.08]]) { B(x, 0.25, z - 0.25, 0.56, 0.32, 0.5, seat, { ink: 1.6 }); B(x, 0.55, z + 0.12, 0.54, 0.5, 0.12, seat2, { ink: 1.6 }); }
  B(0, 0.25, 0.95, 1.4, 0.32, 0.5, seat, { ink: 1.6 }); B(0, 0.55, 1.28, 1.42, 0.68, 0.16, seat2, { ink: 1.6 }); B(0, 0.3, -0.25, 0.22, 0.4, 0.6, '#1b1b22', { ink: 1.4 }); // back seat, centre console
  for (let i = 0; i < 4; i++) { const ba = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshLambertMaterial({ color: ['#ffd23f', '#e63946', '#3fb0ff', '#7ee08a'][i], emissive: '#222' })); ba.position.set(-0.05 + (i % 2) * 0.12, 1.25 - (i >> 1) * 0.1, 1.42); car.add(ba); } // party balloons on the parcel shelf
  const wsGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.0), new THREE.MeshBasicMaterial({ color: '#c9d4e6', transparent: true, opacity: 0.08, depthWrite: false, fog: false })); wsGlass.position.set(0, 1.21, -0.8); wsGlass.rotation.x = 0.63; car.add(wsGlass);
  const wipers = [-0.35, 0.3].map((x) => { const g = new THREE.Group(); g.position.set(x, 0.85, -1.1); g.rotation.x = 0.63; car.add(g); const b = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.55, 0.011), new THREE.MeshLambertMaterial({ color: '#0d0d10' })); b.position.y = 0.31; g.add(b); return g; });
  // lights: headlamps (beam cones + spot lights), fog lamps, hazards (4 corners + a cabin glow), tail lamps
  const cone = (x, y, z, r, len, col) => { const geo = new THREE.ConeGeometry(r, len, 28, 1, true); geo.translate(0, -len / 2, 0); geo.rotateX(Math.PI / 2); const m = new THREE.Mesh(geo, beamMat(col, 0.3)); m.position.set(x, y, z); car.add(m); return m; };
  const heads = [-0.62, 0.62].map((x) => { const g = w.glow(x, 0.44, -2.26, 0.55, 0xfff2cc, 0.8, car); g.material.fog = false; const b = cone(x, 0.44, -2.24, 1.4, 9, 0xfff0c8); const sp = new THREE.SpotLight('#fff2d0', 0, 26, 0.5, 0.6, 1.1); sp.position.set(x, 0.44, -2.24); car.add(sp); car.add(sp.target); return { g, b, sp }; });
  const fogLs = [-0.6, 0.6].map((x) => { const g = w.glow(x, 0.06, -2.3, 0.5, 0xfff0b0, 0, car); g.material.fog = false; const b = cone(x, 0.06, -2.26, 2.2, 5, 0xfff0b0); return { g, b }; });
  const haz = [[-0.8, 0.45, -2.2], [0.8, 0.45, -2.2], [-0.72, 0.53, 2.32], [0.72, 0.53, 2.32], [-1.02, 0.95, -0.88], [1.02, 0.95, -0.88]].map(([x, y, z]) => { const g = w.glow(x, y, z, 0.9, 0xff9a1f, 0, car); g.material.fog = false; return g; });
  const tails = [-0.62, 0.62].map((x) => { const g = w.glow(x, 0.6, 2.34, 0.6, 0xff3030, 0.7, car); g.material.fog = false; return g; });
  const cabin = new THREE.PointLight('#8fa6ff', 2.2, 3.2, 1.6); cabin.position.set(0, 1.05, -0.4); car.add(cabin); const hazL = new THREE.PointLight('#ff9a1f', 0, 3.5, 1.4); hazL.position.set(0, 1.0, 0.2); car.add(hazL);
  const moon = new THREE.DirectionalLight('#a9bcff', 1.1); moon.position.set(-5, 7, -6); S.add(moon);
  // ---- the truck behind: only its lights cut through the fog ----
  const truck = new THREE.Group(); S.add(truck); w.box(-0.2, 0, 0, 2.5, 2.8, 2.2, '#d9722a', { parent: truck, ink: 2.4 }); w.box(-0.2, 1.55, -1.12, 2.1, 0.8, 0.04, '#1b2230', { parent: truck, ink: 2 }); w.box(-0.2, 0.55, -1.12, 1.2, 0.7, 0.04, '#2a2a30', { parent: truck, ink: 2 }); w.box(-0.2, 0.1, -1.2, 2.6, 0.3, 0.2, '#e8c23a', { parent: truck, ink: 2 }); w.box(-0.2, 2.45, -1.13, 2.0, 0.3, 0.04, TEX.paint(400, 60, (g) => { g.fillStyle = '#c2271f'; g.fillRect(0, 0, 400, 60); g.fillStyle = '#ffe27a'; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.fillText('SHUBH YATRA', 200, 45); }), { parent: truck, ink: 1.6 });
  const tLights = [-1.0, 0.6].map((x) => { const g = w.glow(x, 1.0, -1.3, 2.4, 0xfff6dc, 0.9, truck); g.material.fog = false; return g; }); const tBeams = [-1.0, 0.6].map((x) => { const geo = new THREE.ConeGeometry(2.6, 16, 28, 1, true); geo.translate(0, -8, 0); geo.rotateX(Math.PI / 2); const m = new THREE.Mesh(geo, beamMat(0xfff6dc, 0.18)); m.position.set(x, 1.0, -1.15); m.rotation.x = -0.06; truck.add(m); return m; });
  const tSpot = new THREE.SpotLight('#fff6dc', 0, 30, 0.45, 0.7, 1.2); tSpot.position.set(-0.2, 0.6, -1.2); truck.add(tSpot); truck.add(tSpot.target); tSpot.target.position.set(-0.2, 0, -20);

  // ---- the dhaba off the highway, on the left: warm lights, a board, a chai stove, a charpai. Its front faces the road (+x). ----
  const dhaba = new THREE.Group(); S.add(dhaba);
  const D = (x, y, z, ww, hh, dd, look, o = {}) => w.box(x, y, z, ww, hh, dd, look, { parent: dhaba, ...o });
  D(0, 0.95, 0, 3.2, 2.6, 5.2, '#d9b26a', { ink: 2 }); D(0.2, 2.33, 0, 3.8, 0.16, 6.0, '#7a3b22', { ink: 2 });               // walls, roof slab
  D(1.62, 0.6, -0.9, 0.05, 1.9, 1.1, '#2a1a12', { ink: 1.5 }); D(1.62, 1.1, 1.3, 0.05, 0.8, 1.0, '#ffcf7a', { ink: 1.5 });    // door, lit window
  const board = D(1.72, 2.85, 0, 0.08, 0.84, 4.8, TEX.paint(640, 112, (g) => { g.fillStyle = '#c2271f'; g.fillRect(0, 0, 640, 112); g.strokeStyle = '#ffe27a'; g.lineWidth = 6; g.strokeRect(8, 8, 624, 96); g.fillStyle = '#ffe27a'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('GYAN DHABA · CHAI 24 GHANTE', 320, 76); }), { ink: 1.6 });
  board.material.emissive = new THREE.Color('#5a1410');
  D(3.0, 2.05, 0, 2.6, 0.05, 5.4, TEX.paint(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f0e0c0' : '#c0392b'; g.fillRect(i * 32, 0, 32, 64); } }), { ink: 1.2 }); // striped tarp
  for (const z of [-2.6, 2.6]) D(4.25, 0.85, z, 0.08, 2.4, 0.08, '#4a3020', { ink: 1.2 });                                       // tarp poles
  D(3.1, -0.08, -1.4, 1.0, 0.3, 1.9, '#8a5a2b', { ink: 1.6 }); D(3.1, 0.08, -1.4, 0.9, 0.04, 1.8, '#d8c79a', { ink: 0.8 });     // charpai
  D(2.7, 0.15, 1.6, 0.9, 1.0, 0.7, '#5a4030', { ink: 1.6 }); D(2.7, 0.72, 1.6, 0.5, 0.14, 0.5, '#2a2a2a', { ink: 1.2 });         // chai counter + stove
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 14), new THREE.MeshLambertMaterial({ color: '#b8b8be' })); kettle.position.set(2.7, 0.94, 1.6); dhaba.add(kettle); w.ink(kettle.geometry, kettle, 1.2);
  const fire = w.glow(2.7, 0.8, 1.6, 0.5, 0xff7a20, 0.8, dhaba); fire.material.fog = false;
  const bulbs = []; for (let i = 0; i < 11; i++) { const g = w.glow(4.25, 1.98, -2.5 + i * 0.5, 0.42, [0xffd27a, 0xff9a3a, 0xfff0b0][i % 3], 0.9, dhaba); g.material.fog = false; bulbs.push(g); }
  const lamp = new THREE.PointLight('#ffb060', 0, 16, 1.4); lamp.position.set(3.4, 1.8, 0); dhaba.add(lamp);
  const steamD = [0, 1, 2, 3].map((i) => { const s = w.glow(2.7, 1.1, 1.6, 0.5, 0xeef0f4, 0, dhaba); s.material.blending = THREE.NormalBlending; return s; });
  const roadSign = new THREE.Group(); dhaba.add(roadSign); D(9.5, 0.4, 10, 0.08, 1.5, 0.08, '#cfcfcf', { parent: roadSign, ink: 1.2 });
  const rsFace = D(9.5, 1.25, 10, 0.06, 0.6, 1.4, TEX.paint(280, 120, (g) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 280, 120); g.fillStyle = '#1b1b22'; g.font = '900 46px sans-serif'; g.textAlign = 'center'; g.fillText('DHABA', 140, 58); g.fillText('◀ 50 m', 140, 108); }), { parent: roadSign, ink: 1.2 });
  rsFace.material.emissive = new THREE.Color('#3a3010');
  // Bunty's chai: a small glass (kulhad-style cutting chai) in his hands, with a wisp of steam
  const glass = new THREE.Group(); car.add(glass);
  const gl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.029, 0.085, 14), new THREE.MeshBasicMaterial({ color: '#f3efe6', transparent: true, opacity: 0.25, depthWrite: false })); glass.add(gl1);
  const gl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.027, 0.065, 14), new THREE.MeshBasicMaterial({ color: '#c98a4a' })); gl2.position.y = -0.01; glass.add(gl2); w.ink(gl1.geometry, gl1, 0.8);
  const steamG = [0, 1, 2].map(() => { const s = w.glow(0, 0, 0, 0.12, 0xf4f4f8, 0, glass); s.material.blending = THREE.NormalBlending; s.material.fog = false; return s; });
  // ---- people: seated (the floor of the cabin hides the legs) ----
  const tum = who('c_tum'), priya = who('c_priya'), rohan = who('c_rohan'), bunty = who('c_bunty');
  const SEAT = { t: [0.36, -0.36, 0.06], p: [-0.36, -0.37, 0.06], r: [-0.4, -0.37, 0.98], b: [0.4, -0.1, 0.98] }, HEADY = { t: 1.2, p: 1.18, r: 1.19, b: 1.08 };
  const behind = (x, z) => w.cam.position.z - car.position.z > z + 0.25 && Math.abs(w.cam.position.x - car.position.x - x) < 1.6; // camera behind this person: draw the back
  const speaker = (t) => (inn(t, c.l5 - 0.1, c.l7 - 0.1) ? 'p' : inn(t, c.l7 - 0.1, c.l8 - 0.1) ? 'r' : inn(t, c.l8 - 0.1, c.l9 - 0.1) ? 'b' : 't'); // 't' = the narrator: all look ahead / at Tum
  const look = (me, t) => { const s = speaker(t); if (s === me) return { facing: 1, lookX: 0 }; const to = { t: 1, p: -1, r: -1, b: 1 }[s], back = { r: 1, b: 1 }[s] && !{ r: 1, b: 1 }[me]; return { facing: to, lookX: to * (back ? 1.4 : 1.1), lookY: back ? -0.3 : 0 }; };
  const view = (me, t) => (behind(SEAT[me][0], SEAT[me][2]) ? 'back' : speaker(t) === me || me === 't' ? 'front' : 'three');
  const glare = (t) => beam(t) * cl((fogD(t) - 0.12) / 0.15) * (inn(t, c.high, c.l3) ? 1 : 0);
  const X = (me, t) => { const h = heading(t), [sx, , sz] = SEAT[me]; return { dx: carX(t) + sx * Math.cos(h) + sz * Math.sin(h) - sx, dz: -sx * Math.sin(h) + sz * Math.cos(h) - sz }; }; // seats turn with the car
  const grip = (k, t) => { const a = wheelTurn(t), x = k * 0.19 * Math.cos(a), y = k * 0.19 * Math.sin(a); return [0.36 + x + carX(t), 0.86 + y * 0.9, -0.5 - y * 0.43]; }; // the hands at a quarter to three on the rim
  const onRim = (k, t) => { const q = grip(k, t), C = w.cam.position, z = SEAT.t[2]; if (C.z > -0.7) return null; const u = (z - C.z) / (q[2] - C.z); return { x: -(C.x + (q[0] - C.x) * u - SEAT.t[0] - carX(t)) / 0.00172, y: -(C.y + (q[1] - C.y) * u - SEAT.t[1]) / 0.00172 }; };
  const chai = (t) => t >= c.l8 - 0.2 && t < c.loop;
  w.person(tum, ...SEAT.t, (t) => { t = loopT(t); const wt = wheelTurn(t) * 120;
    const expr = glare(t) > 0.5 ? 'angry' : inn(t, c.truck - 0.4, c.l5) ? 'scream' : inn(t, c.l3, c.l5) ? 'scared' : t < c.l5 ? 'scared' : t < c.l7 ? 'neutral' : 'happy';
    return { ...life(t, 1), ...X('t', t), view: view('t', t), expr, arm: 'reach', reach: onRim(-1, t) || { x: 120 + wt * 0.3, y: -620 }, reachL: onRim(1, t) || { x: -120 + wt * 0.3, y: -620 },
      lookX: speaker(t) === 't' ? 0 : look('t', t).lookX, facing: 1, tilt: Math.sin(t * 1.3) * 0.25 }; }, 0xffffff);
  w.person(priya, ...SEAT.p, (t) => { t = loopT(t); const me = speaker(t) === 'p';
    return { ...life(t, 3), ...X('p', t), view: view('p', t), ...look('p', t), expr: me ? (t < c.l6 ? 'happy' : 'neutral') : t >= c.l7 ? 'happy' : inn(t, c.l4, c.l5) ? 'shocked' : 'scared', talk: talk('PRIYA', t),
      arm: me && (inn(t, c.low - 0.2, c.fog + 0.7) || inn(t, c.safed - 0.2, c.l6)) ? 'point' : 'down' }; }, 0xffffff);
  w.person(rohan, ...SEAT.r, (t) => { t = loopT(t); const me = speaker(t) === 'r';
    return { ...life(t, 5), ...X('r', t), view: view('r', t), ...look('r', t), expr: me ? (t < c.thank ? 'sad' : 'happy') : inn(t, c.l2, c.galat) ? 'smug' : inn(t, c.galat, c.l5) ? 'shocked' : t < c.l7 ? 'thinking' : 'laugh',
      talk: talk('ROHAN', t), arm: me && t < c.thank ? 'head' : 'down' }; }, 0xffffff);
  w.person(bunty, ...SEAT.b, (t) => { t = loopT(t); const me = speaker(t) === 'b';
    return { ...life(t, 4), ...X('b', t), view: view('b', t), ...look('b', t), expr: me ? 'laugh' : inn(t, c.l2, c.l5) ? 'scared' : 'happy', talk: talk('BUNTY', t),
      ...(chai(t) ? { arm: 'reach', reach: { x: -45, y: -545 }, reachL: { x: 45, y: -545 } } : { arm: 'down' }) }; }, 0xffffff);
  const people = w.people.slice();
  const fists = [-1, 1].map((k) => w.card(256, 256, 0.15, (g) => { g.clearRect(0, 0, 256, 256); g.translate(128, 128); g.scale(4, 4); hand(g, { x: 0, y: 0 }, -Math.PI / 2 - k * 0.5, tum.skin, k, 'fist'); }));

  // ---- camera (js/world3d/camera.js Rig). R = rides with the car; Dk = rides with the dhaba (the stopped-car spot is x -6.6, z 0);
  //      TP = the truck driver's eyes. A short gap between two keys is a whip. ----
  const fT = [0.36, HEADY.t, 0.06], fP = [-0.36, HEADY.p, 0.06], fR = [-0.4, HEADY.r, 0.98], fB = [0.4, HEADY.b, 0.98], wp = 0.17;
  const R = (q) => (t) => [q[0] + carX(t), q[1], q[2]];
  const Dk = (q) => (t) => [q[0], q[1], q[2] + dhabaZ(t) + 3];
  const TP = (t) => [truckXf(t) - 0.4, 2.05, truckZ(t) - 1.45];
  const arc = (c0, r0, r1, a0, a1, h0, h1, t0, t1) => (t) => { const k = sm((t - t0) / (t1 - t0)), a = mix(a0, a1, k), r = mix(r0, r1, k); return [c0[0] + carX(t) + Math.sin(a) * r, c0[1] + mix(h0, h1, k), c0[2] + Math.cos(a) * r]; };
  const frontArc = arc([0, 0.5, -0.8], 5.4, 4.6, -2.55, -2.86, 0.3, 0.2, c.low + 0.2, c.speed - 0.3);   // three-quarter front: the beams dip, fog lamps come on
  const truckLook = (t) => [truckXf(t), 1.1, truckZ(t)];
  const rig = new Rig(w, [
    { t: 0, p: R([0.3, 1.18, -1.75]), l: R(fT), y: 880, fov: 54, roll: 0.02 },   // frame 0 = the last frame of Part 1: Tum scared, truck lights behind
    { t: c.l2 - 0.25, p: R([0.37, 1.16, -1.48]), l: R(fT), y: 890, fov: 50, roll: -0.01 },
    { t: c.l2 + wp, p: R([0.15, 1.3, 0.7]), l: R([0.0, 0.95, -6]), y: 820, fov: 60, roll: 0 },   // over the shoulders: high beam comes on
    { t: c.aankhon - 0.15, p: R([0.13, 1.31, 0.58]), l: R([0.0, 0.95, -6]), y: 820, fov: 58, roll: 0.01 },
    { t: c.aankhon + wp, p: R([0.42, 1.13, -1.5]), l: R(fT), y: 900, fov: 50, roll: 0.02 },   // the light comes back into his eyes
    { t: c.deewar - 0.15, p: R([0.4, 1.14, -1.38]), l: R(fT), y: 900, fov: 48, roll: 0 },
    { t: c.deewar + wp, p: R([0.12, 1.33, 0.85]), l: R([0.0, 0.95, -6]), y: 820, fov: 66, roll: 0 },   // the white wall
    { t: c.l3 - 0.2, p: R([0.1, 1.34, 0.75]), l: R([0.0, 0.95, -6]), y: 820, fov: 64, roll: 0.01 },
    { t: c.l3 + wp, p: TP, l: R([0.0, 0.55, 0.5]), y: 900, fov: 46, roll: 0 },   // the truck driver's eyes: hazards blinking ahead = "it has stopped"
    { t: c.l4 - 0.2, p: TP, l: R([0.0, 0.55, 0.5]), y: 900, fov: 46, roll: -0.02 },
    { t: c.l4 + wp + 0.05, p: R([-3.0, 3.0, -4.9]), l: R([0.0, 0.4, 0.2]), y: 860, fov: 50, roll: 0 },   // high wide: the car stops on the shoulder
    { t: c.khatarnak - 0.2, p: R([-2.7, 2.7, -4.7]), l: R([0.0, 0.4, 0.2]), y: 860, fov: 50, roll: 0.01 },
    { t: c.khatarnak + wp, p: R([-1.6, 1.0, -5.6]), l: R([0.6, 0.8, 4.0]), y: 900, fov: 54, roll: 0 },   // low, ahead: the truck's lights out of the fog
    { t: c.truck, p: R([-1.55, 0.95, -5.3]), l: R([0.7, 0.8, 4.0]), y: 900, fov: 52, roll: -0.02 },
    { t: c.dikhegi + 0.3, p: R([-1.5, 0.95, -5.2]), l: truckLook, y: 900, fov: 56, roll: 0.02 },   // the truck roars past, the camera turns with it
    { t: c.l5 - 0.2, p: R([-1.5, 0.95, -5.2]), l: truckLook, y: 900, fov: 58, roll: 0 },
    { t: c.l5 + wp + 0.05, p: R([0.02, 1.2, -0.78]), l: R(fP), y: 790, fov: 68, roll: -0.03 },   // Priya: the right answer
    { t: c.low - 0.2, p: R([-0.04, 1.19, -0.76]), l: R(fP), y: 790, fov: 66, roll: 0 },
    { t: c.low + 0.2, p: frontArc, l: R([0.0, 0.5, -0.8]), y: 960, fov: 50, roll: 0 },   // outside, front: low beam, fog lamps on
    { t: c.speed - 0.3, p: frontArc, l: R([0.0, 0.5, -0.8]), y: 960, fov: 50, roll: 0.01 },
    { t: c.speed + wp, p: R([-1.5, 2.3, 7.6]), l: R([0.2, 0.2, -6]), y: 900, fov: 54, roll: 0 },   // behind, high: slow, the low beam lights the road and the white line under the fog
    { t: c.safed - 0.3, p: R([-1.4, 2.1, 6.8]), l: R([0.1, 0.2, -6]), y: 900, fov: 52, roll: 0.01 },
    { t: c.safed + wp, p: R([-2.2, 0.1, -5.4]), l: R([-0.6, 0.45, -1.0]), y: 900, fov: 48, roll: 0.03 },   // low on the white edge line, the car follows it
    { t: c.l6 - 0.2, p: R([-2.0, 0.14, -4.8]), l: R([-0.6, 0.45, -1.0]), y: 900, fov: 48, roll: 0.01 },
    { t: c.l6 + wp + 0.05, p: R([0.4, 2.6, 6.0]), l: R([-0.9, 0.2, -8]), y: 760, fov: 56, roll: 0 },   // high behind: the dhaba's lights out of the fog
    { t: c.bahar - 0.5, p: R([0.2, 2.8, 6.2]), l: R([-1.6, 0.2, -8]), y: 760, fov: 56, roll: 0 },
    { t: c.dhabe + 0.4, p: Dk([-2.5, 4.2, 6.0]), l: Dk([-9.0, 0.8, -2.5]), y: 900, fov: 52, roll: 0 },   // the car leaves the highway completely
    { t: c.l7 - 0.2, p: Dk([-2.3, 3.4, 5.2]), l: Dk([-8.6, 0.8, -1.8]), y: 900, fov: 50, roll: 0 },
    { t: c.l7 + wp, p: R([0.0, 1.1, -0.22]), l: R(fR), y: 790, fov: 56, roll: 0.03 },   // Rohan: "galti meri thi"
    { t: c.l8 - 0.2, p: R([0.02, 1.09, -0.12]), l: R(fR), y: 790, fov: 54, roll: 0.01 },
    { t: c.l8 + wp, p: R([0.15, 1.22, 0.32]), l: R([0.4, 0.85, 0.98]), y: 820, fov: 70, roll: -0.03 },   // Bunty and his chai
    { t: c.l9 - 0.2, p: R([0.17, 1.22, 0.4]), l: R([0.4, 0.85, 0.98]), y: 820, fov: 68, roll: 0 },
    { t: c.l9 + wp + 0.1, p: [-6.2, 1.5, -3.6], l: [-6.6, 1.0, 0.2], y: 900, fov: 54, roll: 0 },   // outside the windscreen, then a slow pull back
    { t: c.card, p: [-4.0, 3.8, -9.5], l: [-8.0, 0.9, -1.0], y: 900, fov: 50, roll: 0 },
    { t: c.card + 2, p: [-3.8, 3.9, -9.8], l: [-8.0, 0.9, -1.0], y: 900, fov: 50, roll: 0 },
  ], { drift: 0.01, jitter: (t) => { const sh = hornFlash(t) * 0.02 + (inn(t, c.dikhegi - 0.3, c.l5) ? 0.012 : 0) + (inn(t, c.ruki - 0.1, c.ruki + 0.4) ? 0.01 : 0), rum = speed(t) / 15 * 0.004; return [Math.sin(t * 53) * sh, Math.sin(t * 37) * rum + Math.sin(t * 61) * sh, 0]; } });
  const camAt = (t) => { const q = rig.at(t), x0 = carX(t); return { ...q, p: [q.p[0] - x0, q.p[1], q.p[2]], l: [q.l[0] - x0, q.l[1], q.l[2]] }; }; // relative to the car, for the checks below
  const place = (t) => rig.place(loopT(t));
  const outside = (t) => { const q = camAt(t); return Math.abs(q.p[0]) > 0.85 || q.p[2] < -1.0 || q.p[2] > 2.3 || q.p[1] > 1.7; };

  // ---- everything that moves ----
  const v = new THREE.Vector3();
  const warmC = new THREE.Color('#ffc890');
  const stage = (t) => {
    t = loopT(t); const d = road(t), x0 = carX(t), bm = beam(t), bl = blink(t), fl = fogLamp(t), tz = truckZ(t), near = cl((22 - tz) / 17), atD = cl((t - c.dhabe + 1.2) / 1.5) * (t < c.loop ? 1 : 0);
    car.position.set(x0, Math.sin(t * 23) * 0.004 * speed(t) / 15, 0); car.rotation.y = heading(t);
    S.fog.density = fogD(t) * (outside(t) ? 0.42 : 1); body.wheels.forEach((g) => { g.rotation.x = -d / 0.34; });
    roadTex.offset.y = (d / 20) % 1; dashes.forEach((m, i) => m.position.set(1.95, -0.345, 20 - ((i * 6 + d) % 240))); studs.forEach((s, i) => s.position.set(-1.68, -0.32, 20 - ((i * 8 + d) % 240)));
    props.forEach((o) => o.g.position.set(o.x, -0.35, 24 - (((o.z0 * -1) + d) % 220)));
    heads.forEach((h) => { h.b.scale.set(mix(0.7, 1.25, bm), mix(0.7, 1.25, bm), mix(0.55, 1.5, bm)); h.b.rotation.x = mix(-0.2, -0.02, bm); h.b.material.opacity = 0.12 + bm * 0.22; h.g.scale.setScalar(0.6 + bm * 0.5); h.sp.intensity = 20 + bm * 25; h.sp.angle = mix(0.42, 0.55, bm); h.sp.target.position.set(h.sp.position.x, mix(-0.4, 0.3, bm), mix(-8, -25, bm)); });
    fogLs.forEach((f) => { f.g.material.opacity = fl * 0.9; f.b.material.opacity = fl * 0.22; f.b.rotation.x = -0.12; f.b.scale.set(1, 0.35, 1); });
    haz.forEach((g) => { g.material.opacity = bl * 0.95; }); hazL.intensity = bl * 2.6; tails.forEach((g) => { g.material.opacity = 0.55 + bl * 0.35; });
    truck.position.set(truckXf(t), 0, tz); truck.rotation.y = truckYaw(t); truck.visible = t < c.l2 || inn(t, c.l3, c.l5);
    const tb = 0.55 + near * 0.45 + hornFlash(t) * 0.6; tLights.forEach((g) => { g.scale.setScalar(2.0 + near * 2.4 + hornFlash(t) * 1.5); g.material.opacity = Math.min(1, tb); }); tBeams.forEach((m) => { m.material.opacity = 0.05 + near * 0.1; }); tSpot.intensity = inn(t, c.l3, c.l4) ? 6 : 10 + near * 50; if (inn(t, c.l3, c.l4)) { tLights.forEach((g) => { g.material.opacity = 0.35; }); tBeams.forEach((m) => { m.material.opacity = 0.02; }); } // from the truck's cab its own lamps must not wash the car out
    for (const m of [...heads.map((h) => h.b), ...fogLs.map((f) => f.b), ...tBeams]) showBeam(m);
    dhaba.visible = inn(t, c.l6 - 0.3, c.loop); dhaba.position.set(-12.5, 0, dhabaZ(t)); lamp.intensity = dhaba.visible ? 9 : 0;
    bulbs.forEach((g, i) => { g.material.opacity = 0.75 + Math.sin(t * 3 + i * 1.7) * 0.15; }); fire.material.opacity = 0.6 + Math.sin(t * 17) * 0.15;
    steamD.forEach((s, i) => { const k = ((t * 0.5 + i / 4) % 1); s.position.set(2.7 + Math.sin(t + i) * 0.1, 1.15 + k * 1.1, 1.6); s.scale.setScalar(0.3 + k * 0.7); s.material.opacity = 0.35 * Math.sin(k * Math.PI); });
    glass.visible = chai(t); glass.position.set(0.4, 0.84, 0.9);
    steamG.forEach((s, i) => { const k = ((t * 0.7 + i / 3) % 1); s.position.set(Math.sin(t * 2 + i) * 0.02, 0.07 + k * 0.22, 0); s.scale.setScalar(0.03 + k * 0.05); s.material.opacity = 0.3 * Math.sin(k * Math.PI); });
    wipers.forEach((g, i) => { g.rotation.z = camAt(t).p[2] > 0 && !outside(t) && speed(t) > 1 ? 1.5 - Math.abs(Math.sin(t * 1.9 + i * 0.15)) * 1.7 : 1.5; });
    mirParts.forEach((m) => { m.visible = !outside(t); }); // from outside it would cover faces
    paintCluster(t, speed(t)); paintMirror(t, t < c.l2 ? near : 0);
    const cool = new THREE.Color('#b9c4f0').lerp(new THREE.Color('#ffc07a'), bl * 0.45).lerp(warmC, atD * 0.6).lerp(new THREE.Color('#ffffff'), glare(t) * 0.35 + hornFlash(t) * 0.3);
    people.forEach((pp) => pp.m.material.color.copy(cool)); fists.forEach((m) => m.material.color.copy(cool));
    fists.forEach((m, i) => { const q = grip(i ? 1 : -1, t), h = heading(t), lx = q[0] - x0, lz = q[2] + (w.cam.position.z < -0.6 ? -0.04 : 0.04); m.visible = true; m.position.set(x0 + lx * Math.cos(h) + lz * Math.sin(h), q[1], -lx * Math.sin(h) + lz * Math.cos(h)); m.userData.roll = 0; });
    rim.rotation.z = 0; wheel.children.forEach((ch) => { if (ch !== rim) ch.rotation.y = 0; }); wheel.rotation.z = wheelTurn(t);
  };
  const shotCanvas = document.createElement('canvas'); shotCanvas.width = W; shotCanvas.height = H; const g2 = shotCanvas.getContext('2d'); let last = null;
  w.r.shadowMap.enabled = false;
  w.post = new Post(w, { blur: 8, aperture: 0.07, nearBlur: 0.8, grain: 0.035, vignette: 0, contrast: 1.04, saturation: 1.04, lift: 0.0, warm: -0.03 }); // focus follows the camera's target
  return (ctx, t, opts, timeline) => {
    env = opts.env || null; rate = opts.envRate || 60; tl = timeline;
    if (last !== t) { last = t; const T = loopT(t); let first = true;
      rig.expose(T, () => { if (first) { first = false; stage(t); w.draw(t); } else w.shoot(); }, g2); // the story moves once per frame; the camera moves within it (motion blur)
      // high beam in fog: the light bounces back as a white wall in front of the eyes
      const fwd = new THREE.Vector3(); w.cam.getWorldDirection(fwd); const gl = 0.82 * glare(T) * cl(-fwd.z) * (outside(T) ? 0.4 : 1), hf = hornFlash(T) * 0.2;
      if (gl > 0.02) { const q = g2.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, H * 0.55); q.addColorStop(0, `rgba(255,255,250,${0.95 * gl})`); q.addColorStop(0.5, `rgba(240,244,250,${0.6 * gl})`); q.addColorStop(1, `rgba(220,226,240,${0.15 * gl})`); g2.fillStyle = q; g2.fillRect(0, 0, W, H); }
      if (blink(T)) { g2.fillStyle = 'rgba(255,150,40,0.09)'; g2.fillRect(0, 0, W, H); }
      if (hf > 0.01) { g2.fillStyle = `rgba(255,250,235,${hf})`; g2.fillRect(0, 0, W, H); }
      const q = g2.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.48, H * 0.66); q.addColorStop(0, 'rgba(8,8,20,0)'); q.addColorStop(1, 'rgba(8,8,20,0.6)'); g2.fillStyle = q; g2.fillRect(0, 0, W, H); }
    ctx.drawImage(shotCanvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
    const out = []; for (const k of ['t', 'p', 'r', 'b']) { const s = SEAT[k]; v.set(s[0] + carX(loopT(t)), HEADY[k], s[2]); const dd = v.distanceTo(w.cam.position); v.project(w.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) out.push({ x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2, r: 200 / dd }); } return out;
  };
}
