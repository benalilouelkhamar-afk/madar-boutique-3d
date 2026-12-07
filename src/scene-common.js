import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { prepareShoe } from './garments.js';

let shoePromise;
export function loadShoe(manager) {
  if (!shoePromise) {
    const loader = new GLTFLoader(manager);
    loader.setMeshoptDecoder(MeshoptDecoder);
    shoePromise = loader.loadAsync('models/shoe.glb').then(prepareShoe);
  }
  return shoePromise;
}

export function makeRenderer(canvas, { alpha = false, shadows = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: !!window.__SHOT__ });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  if (shadows) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; }
  return r;
}

export function envFor(renderer, scene, intensity = 0.6) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = intensity;
}

// Normalise un objet : centré, taille max = size
export function fit(obj, size = 1) {
  const box = new THREE.Box3().setFromObject(obj);
  const s = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const k = size / Math.max(s.x, s.y, s.z);
  const wrap = new THREE.Group();
  obj.position.sub(c);
  wrap.add(obj);
  wrap.scale.setScalar(k);
  return wrap;
}

// Studio de présentation (fiche produit, focus, vignettes)
export function studioLights(scene) {
  scene.add(new THREE.HemisphereLight('#fff6ea', '#a8977f', 0.45));
  const key = new THREE.DirectionalLight('#fff1dc', 1.7); key.position.set(2.5, 3, 2.5); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 1.3); rim.position.set(-3, 2, -2.5); scene.add(rim);
  const fill = new THREE.DirectionalLight('#ffe9d6', 0.35); fill.position.set(-2.5, 0.3, 3); scene.add(fill);
}
