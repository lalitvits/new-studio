// Design sheet: the scooty with Tum, and the five dogs. ?v=name picks the view.
import { World, THREE } from '../../../js/world3d/set.js';
import { Scooty } from '../../../js/world3d/scooty.js';
import { Dog, DOGS } from '../../../js/world3d/dog.js';
export async function run(tum, cv) {
  const w = new World(1080, 1080); w.r.shadowMap.enabled = false; w.scene.background = new THREE.Color('#5a6590'); w.scene.add(new THREE.HemisphereLight('#c9d2ff', '#6a5a70', 1.9)); const d = new THREE.DirectionalLight('#ffe2b0', 2.2); d.position.set(-3, 5, -4); w.scene.add(d);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ color: '#4a4c62' })); f.rotation.x = -Math.PI / 2; w.scene.add(f);
  const s = new Scooty(w, w.scene).seat(tum), dogs = Object.values(DOGS).map((k) => new Dog(w.scene, k)), g = cv.getContext('2d');
  const shot = (p, l, fov, x, y, wd, h, dogMode, so = {}) => { w.r.setSize(wd, h, false); w.cam.aspect = wd / h; w.cam.fov = fov; w.cam.position.set(...p); w.cam.lookAt(...l); w.cam.updateProjectionMatrix(); w.cam.updateMatrixWorld(); w.res.set(wd, h);
    s.g.visible = s.card.visible = s.sh.visible = !dogMode; s.pose(0.4, { speed: 28, rider: { expr: 'scared' }, hideCard: !!dogMode, ...so }); dogs.forEach((q, i) => { q.g.visible = q.sh.visible = !!dogMode; q.pose(dogMode === 'side' ? { x: 0, z: -2 + i * 1.02, phase: i * 1.3, bark: i % 2 ? 0.2 : 1 } : { x: -1.3 + i * 0.65, z: (i % 2) * 0.2, phase: i * 1.3, bark: i % 2 ? 1 : 0.35, look: (2 - i) * 0.1 }); }); w.shoot(); g.drawImage(w.r.domElement, x, y); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  shot([1.6, 1.4, -2.6], [0, 0.85, 0], 38, 0, 0, 640, 760); shot([-3.1, 1.1, 0.1], [0, 0.85, 0.05], 38, 640, 0, 640, 760); shot([-1.2, 1.5, 2.9], [0, 0.85, 0], 38, 1280, 0, 640, 760); shot([0, 1.1, -3.2], [0, 0.9, 0], 36, 1920, 0, 480, 760, null, { rider: { expr: 'scream' } });
  shot([-6.4, 0.8, 0], [0, 0.42, 0], 16.5, 0, 760, 1920, 620, 'side'); shot([0, 0.7, -3.4], [0, 0.42, 0], 21, 0, 1380, 1920, 620, 'front');
  shot([0, 1.5, 0.2], [0, 1.02, -0.36], 58, 1920, 760, 480, 620, null, { speed: 60, throttle: 1, hideCard: true }); shot([0.25, 0.75, -1.05], [0, 0.63, -0.4], 30, 1920, 1380, 480, 620, 'front');
}
