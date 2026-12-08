import * as THREE from 'three';

// Produit "photo" : photo réelle détourée posée dans l'espace 3D (plan avec transparence)
const loader = new THREE.TextureLoader();
const cache = new Map();
export function photoTexture(url, renderer) {
  if (!cache.has(url)) {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(url, t);
  }
  return cache.get(url);
}

// anchor : 'top' (suspendu au portant) | 'bottom' (posé)
export function photoObject(product, colorIndex = 0, { basic = false } = {}) {
  const c = product.colors[colorIndex] || product.colors[0];
  const w = product.w, h = w * c.ar;
  const geo = new THREE.PlaneGeometry(w, h);
  const anchor = product.kind === 'hang' ? 'top' : 'bottom';
  geo.translate(0, anchor === 'top' ? -h / 2 : h / 2, 0);
  const map = photoTexture(c.img);
  const mat = basic
    ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, toneMapped: false })
    : new THREE.MeshStandardMaterial({
        map, emissiveMap: map, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.32,
        roughness: 0.92, metalness: 0, alphaTest: 0.45, side: THREE.DoubleSide,
      });
  if (!basic) mat.alphaToCoverage = true;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  const g = new THREE.Group();
  g.add(mesh);
  g.userData.photo = true;
  g.userData.kind = product.kind;
  g.userData.size = [w, h];
  return g;
}
