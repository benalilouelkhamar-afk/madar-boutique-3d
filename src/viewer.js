import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildProduct } from './garments.js';
import { loadShoe, makeRenderer, envFor, fit, studioLights } from './scene-common.js';

// Visionneuse 3D d'un produit (fiche produit + vignettes)
export async function mountViewer(canvas, product, colorIndex = 0, { autoRotate = true, interactive = true } = {}) {
  const renderer = makeRenderer(canvas, { alpha: true });
  const scene = new THREE.Scene();
  envFor(renderer, scene, 0.8);
  studioLights(scene);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  cam.position.set(0, 0.12, 3.1);
  const controls = new OrbitControls(cam, canvas);
  controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = interactive; controls.enableRotate = interactive;
  controls.minDistance = 1.8; controls.maxDistance = 4.5; controls.autoRotate = autoRotate && product.type !== 'photo'; controls.autoRotateSpeed = 1.5;
  if (product.type === 'photo') { controls.minAzimuthAngle = -0.6; controls.maxAzimuthAngle = 0.6; }
  const shoe = product.type === 'shoe' ? await loadShoe() : null;
  let obj;
  const set = (ci) => {
    if (obj) scene.remove(obj);
    const raw = buildProduct(product, ci, shoe, { withHanger: product.type !== 'shoe', basic: true });
    obj = fit(raw, product.type === 'shoe' ? 1.4 : 1.2);
    if (product.type === 'shoe') obj.rotation.set(0.12, -0.55, 0);
    if (product.type === 'tote') obj.rotation.y = -0.35;
    scene.add(obj);
  };
  set(colorIndex);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();
  let t = 0;
  renderer.setAnimationLoop(() => {
    t += 0.016;
    if (obj && autoRotate) obj.position.y = Math.sin(t * 1.3) * 0.02;
    if (obj && product.type === 'photo') obj.rotation.y = Math.sin(t * 0.7) * 0.16;
    controls.update();
    renderer.render(scene, cam);
  });
  return { setColor: set, renderer };
}
