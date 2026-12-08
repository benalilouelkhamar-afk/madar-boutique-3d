import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { photoObject } from './photo.js';

/* ---------- Textures tissu (générées) ---------- */
const texCache = {};
function canvasTex(key, draw, size = 256) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  texCache[key] = t;
  return t;
}
function noise(g, s, a = 40, base = 128) {
  const img = g.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = base + (Math.random() - 0.5) * a;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}
export const fabricTex = {
  fleece: () => canvasTex('fleece', (g, s) => { noise(g, s, 60); }),
  jersey: () => canvasTex('jersey', (g, s) => {
    noise(g, s, 30);
    g.globalAlpha = 0.25;
    for (let y = 0; y < s; y += 3) { g.fillStyle = y % 6 ? '#999' : '#666'; g.fillRect(0, y, s, 1); }
  }),
  knit: () => canvasTex('knit', (g, s) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
    // côtes + torsades
    for (let x = 0; x < s; x += 8) {
      const grd = g.createLinearGradient(x, 0, x + 8, 0);
      grd.addColorStop(0, '#5a5a5a'); grd.addColorStop(0.5, '#b8b8b8'); grd.addColorStop(1, '#5a5a5a');
      g.fillStyle = grd; g.fillRect(x, 0, 8, s);
    }
    g.lineWidth = 9; g.strokeStyle = '#d8d8d8';
    for (let cx = 32; cx < s; cx += 64) {
      for (let y = -32; y < s + 32; y += 32) {
        g.beginPath(); g.moveTo(cx - 12, y); g.bezierCurveTo(cx - 12, y + 12, cx + 12, y + 20, cx + 12, y + 32); g.stroke();
        g.strokeStyle = '#4a4a4a';
        g.beginPath(); g.moveTo(cx + 12, y); g.bezierCurveTo(cx + 12, y + 12, cx - 12, y + 20, cx - 12, y + 32); g.stroke();
        g.strokeStyle = '#d8d8d8';
      }
    }
  }),
  cord: () => canvasTex('cord', (g, s) => {
    for (let x = 0; x < s; x += 6) {
      const grd = g.createLinearGradient(x, 0, x + 6, 0);
      grd.addColorStop(0, '#3c3c3c'); grd.addColorStop(0.5, '#cfcfcf'); grd.addColorStop(1, '#3c3c3c');
      g.fillStyle = grd; g.fillRect(x, 0, 6, s);
    }
  }),
  nylon: () => canvasTex('nylon', (g, s) => {
    noise(g, s, 14);
    g.globalAlpha = 0.18; g.strokeStyle = '#000';
    for (let i = 0; i < s; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); }
  }),
  canvas: () => canvasTex('canvas', (g, s) => {
    noise(g, s, 20);
    g.globalAlpha = 0.3;
    for (let i = 0; i < s; i += 2) { g.fillStyle = i % 4 ? '#777' : '#aaa'; g.fillRect(0, i, s, 1); g.fillRect(i, 0, 1, s); }
  }),
};

function fabricMat(hex, kind = 'fleece', opts = {}) {
  const bump = fabricTex[kind]();
  const col = new THREE.Color(hex);
  const m = new THREE.MeshPhysicalMaterial({
    color: col,
    roughness: opts.roughness ?? 0.92,
    metalness: 0,
    sheen: opts.sheen ?? 1,
    sheenRoughness: 0.55,
    sheenColor: col.clone().lerp(new THREE.Color('#ffffff'), 0.15),
    bumpMap: bump,
    bumpScale: opts.bump ?? 1.2,
    clearcoat: opts.clearcoat ?? 0,
    clearcoatRoughness: 0.4,
  });
  return m;
}
const darker = (hex, k = 0.82) => new THREE.Color(hex).multiplyScalar(k);

/* ---------- Silhouettes ---------- */
// moitié droite (x>=0), du col vers l'ourlet ; y=0 = épaules (accroche du cintre)
const SIL = {
  tee: { neck: [0.085, 0.0, 0.075], pts: [[0.25, -0.035], [0.4, -0.17], [0.33, -0.3], [0.265, -0.245], [0.27, -0.5], [0.275, -0.72], [0.0, -0.73]] },
  hoodie: { neck: [0.09, 0.0, 0.07], pts: [[0.26, -0.04], [0.37, -0.22], [0.41, -0.5], [0.4, -0.66], [0.31, -0.67], [0.3, -0.42], [0.275, -0.25], [0.285, -0.55], [0.29, -0.76], [0.0, -0.77]] },
  knit: { neck: [0.085, 0.0, 0.06], pts: [[0.25, -0.04], [0.36, -0.22], [0.4, -0.5], [0.39, -0.64], [0.31, -0.65], [0.29, -0.42], [0.265, -0.25], [0.275, -0.55], [0.275, -0.7], [0.0, -0.71]] },
  overshirt: { neck: [0.07, 0.0, 0.1], pts: [[0.25, -0.03], [0.36, -0.22], [0.39, -0.52], [0.38, -0.68], [0.3, -0.69], [0.29, -0.42], [0.27, -0.25], [0.28, -0.6], [0.285, -0.78], [0.0, -0.79]] },
  jacket: { neck: [0.075, 0.02, 0.04], pts: [[0.255, -0.035], [0.37, -0.22], [0.41, -0.5], [0.4, -0.64], [0.31, -0.66], [0.3, -0.42], [0.275, -0.25], [0.29, -0.55], [0.3, -0.72], [0.0, -0.73]] },
};

function silhouetteShape(def) {
  const [nx, ny, nd] = def.neck;
  const right = def.pts.slice(0, -1);
  const hemY = def.pts[def.pts.length - 1][1];
  const s = new THREE.Shape();
  s.moveTo(0, ny - nd);
  s.quadraticCurveTo(nx * 0.95, ny - nd, nx, ny);
  // arrondit chaque coin avec une courbe passant par le milieu des segments
  const loopR = [[nx, ny], ...right];
  const roundPath = (arr) => {
    for (let i = 1; i < arr.length; i++) {
      const p = arr[i], n = arr[i + 1];
      if (!n) { s.lineTo(p[0], p[1]); break; }
      const k = 0.35;
      const a = [p[0] + (arr[i - 1][0] - p[0]) * k, p[1] + (arr[i - 1][1] - p[1]) * k];
      const b = [p[0] + (n[0] - p[0]) * k, p[1] + (n[1] - p[1]) * k];
      s.lineTo(a[0], a[1]);
      s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
    }
  };
  roundPath(loopR);
  const last = right[right.length - 1];
  s.quadraticCurveTo(last[0] * 0.6, hemY - 0.004, 0, hemY);
  s.quadraticCurveTo(-last[0] * 0.6, hemY - 0.004, -last[0], last[1]);
  const loopL = [...right].reverse().map(([x, y]) => [-x, y]);
  loopL.push([-nx, ny]);
  roundPath(loopL);
  s.quadraticCurveTo(-nx * 0.95, ny - nd, 0, ny - nd);
  return s;
}

function puffyExtrude(shape, depth = 0.05, bevel = 0.022) {
  let geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 4, curveSegments: 14,
  });
  geo.translate(0, 0, -depth / 2);
  geo = new TessellateModifier(0.022, 10).modify(geo);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const side = Math.sign(v.z) || 1;
    const bulge = Math.max(0, 1 - (v.x / 0.32) ** 2) * Math.min(1, -v.y * 4 + 0.2);
    v.z += side * bulge * 0.035;
    // plis / drapé
    v.z += Math.sin(v.x * 23 + v.y * 6) * 0.006 * Math.min(1, -v.y * 2) + Math.sin(v.y * 14) * 0.004;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  const uv = geo.attributes.uv;
  geo.deleteAttribute('normal');
  const merged = mergeVertices(geo.deleteAttribute('uv'), 1e-4);
  // UV planaires (x,y) recalculées après fusion
  const p2 = merged.attributes.position, uvs = new Float32Array(p2.count * 2);
  for (let i = 0; i < p2.count; i++) { uvs[i * 2] = p2.getX(i); uvs[i * 2 + 1] = p2.getY(i); }
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeVertexNormals();
  return merged;
}

function setRepeat(mat, r) {
  if (mat.bumpMap) { mat.bumpMap = mat.bumpMap.clone(); mat.bumpMap.needsUpdate = true; mat.bumpMap.repeat.set(r, r); }
}

function hanger(wood = true) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: wood ? '#b78a5c' : '#c9c9c9', roughness: wood ? 0.55 : 0.25, metalness: wood ? 0 : 1 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, -0.055, 0.0), new THREE.Vector3(-0.1, -0.015, 0), new THREE.Vector3(0, 0.0, 0),
    new THREE.Vector3(0.1, -0.015, 0), new THREE.Vector3(0.22, -0.055, 0),
  ]);
  const bar = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.012, 10), mat);
  bar.scale.z = 1.6;
  g.add(bar);
  const hookMat = new THREE.MeshStandardMaterial({ color: '#d4d4d4', metalness: 1, roughness: 0.25 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.05), hookMat);
  stem.position.y = 0.025; g.add(stem);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.003, 8, 24, Math.PI * 1.3), hookMat);
  hook.position.set(-0.022, 0.05, 0); hook.rotation.z = -0.2; g.add(hook);
  return g;
}

/* ---------- Constructeurs de produits ---------- */
export function buildGarment(type, hex, { withHanger = true } = {}) {
  const g = new THREE.Group();
  const kind = { hoodie: 'fleece', knit: 'knit', tee: 'jersey', overshirt: 'cord', jacket: 'nylon' }[type];
  const mat = fabricMat(hex, kind, type === 'jacket' ? { roughness: 0.62, sheen: 0, clearcoat: 0, bump: 0 } : type === 'knit' ? { bump: 2.5 } : {});
  setRepeat(mat, { knit: 1.7, cord: 5, jersey: 6, fleece: 5, nylon: 6 }[kind]);
  const body = new THREE.Mesh(puffyExtrude(silhouetteShape(SIL[type])), mat);
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  const trim = fabricMat(darker(hex, 0.86).getStyle(), type === 'jacket' ? 'nylon' : 'knit', { bump: 1.5 });
  setRepeat(trim, 8);

  if (type === 'hoodie') {
    // capuche (dans le dos) + ouverture
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 20), mat);
    hood.scale.set(1.05, 0.62, 0.42); hood.position.set(0, -0.02, -0.055); g.add(hood);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 14, 40), trim);
    rim.scale.set(1.05, 0.6, 1); rim.position.set(0, -0.035, 0.04); rim.rotation.x = -0.35; g.add(rim);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.09, 32), new THREE.MeshStandardMaterial({ color: darker(hex, 0.35) }));
    hole.scale.set(1.05, 0.55, 1); hole.position.set(0, -0.032, 0.035); hole.rotation.x = -0.35; g.add(hole);
    // poche kangourou
    const ps = new THREE.Shape();
    ps.moveTo(-0.17, -0.67); ps.lineTo(0.17, -0.67); ps.lineTo(0.13, -0.5); ps.quadraticCurveTo(0, -0.47, -0.13, -0.5); ps.closePath();
    const pocket = new THREE.Mesh(puffyExtrude(ps, 0.005, 0.008), mat);
    pocket.position.z = 0.072; pocket.scale.z = 0.3; g.add(pocket);
    // cordons
    const cordMat = new THREE.MeshStandardMaterial({ color: '#f1ede4', roughness: 0.8 });
    [-0.045, 0.045].forEach((x, i) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2), cordMat);
      c.position.set(x, -0.16, 0.09); c.rotation.z = i ? -0.06 : 0.06; g.add(c);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.025), new THREE.MeshStandardMaterial({ color: '#cfcfcf', metalness: 1, roughness: 0.3 }));
      tip.position.set(x + (i ? 0.006 : -0.006), -0.27, 0.09); g.add(tip);
    });
    addBands(g, SIL.hoodie, trim, true);
  }
  if (type === 'knit') addBands(g, SIL.knit, trim, true, 0.06);
  if (type === 'tee') {
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.011, 10, 40, Math.PI), trim);
    col.rotation.z = Math.PI; col.scale.y = 0.9; col.position.set(0, 0.0, 0.05); g.add(col);
  }
  if (type === 'knit') {
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.016, 10, 40, Math.PI), trim);
    col.rotation.z = Math.PI; col.scale.y = 0.75; col.position.set(0, 0.0, 0.05); g.add(col);
  }
  if (type === 'overshirt') {
    // col
    [-1, 1].forEach((s) => {
      const cs = new THREE.Shape();
      cs.moveTo(0, -0.1); cs.lineTo(s * 0.13, 0.005); cs.lineTo(s * 0.07, 0.02); cs.closePath();
      const c = new THREE.Mesh(puffyExtrude(cs, 0.004, 0.006), mat); c.position.z = 0.075; c.scale.z = 0.3; g.add(c);
      const pk = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.12, 0.012, 3, 0.006), mat);
      pk.position.set(s * 0.14, -0.24, 0.083); g.add(pk);
    });
    const btn = new THREE.MeshStandardMaterial({ color: '#efe9dd', roughness: 0.2, metalness: 0.2 });
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16), btn);
      b.rotation.x = Math.PI / 2; b.position.set(0, -0.13 - i * 0.11, 0.092); g.add(b);
    }
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.004), mat);
    placket.position.set(0, -0.44, 0.087); g.add(placket);
  }
  if (type === 'jacket') {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.07, 32, 1, true, -Math.PI * 0.95, Math.PI * 1.9), mat);
    collar.position.set(0, 0.0, 0.0); collar.scale.z = 0.7; collar.rotation.y = Math.PI; g.add(collar);
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.74, 0.006), new THREE.MeshStandardMaterial({ color: '#bdbdbd', metalness: 1, roughness: 0.3 }));
    zip.position.set(0, -0.36, 0.09); g.add(zip);
    const puller = new THREE.Mesh(new RoundedBoxGeometry(0.018, 0.04, 0.006, 2, 0.003), zip.material);
    puller.position.set(0, -0.04, 0.095); g.add(puller);
    [-1, 1].forEach((s) => {
      const pz = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.13, 0.004), zip.material);
      pz.position.set(s * 0.17, -0.5, 0.088); pz.rotation.z = s * 0.25; g.add(pz);
    });
    addBands(g, SIL.jacket, trim, false, 0.035);
  }
  if (withHanger) { const h = hanger(type !== 'jacket'); h.position.set(0, 0.01, 0.0); g.add(h); }
  g.userData.kind = 'garment';
  return g;
}

function addBands(g, def, mat, cuffs, h = 0.05) {
  const hem = def.pts[def.pts.length - 2];
  const band = new THREE.Mesh(new RoundedBoxGeometry(hem[0] * 2 + 0.02, h, 0.13, 3, 0.02), mat);
  band.position.set(0, def.pts[def.pts.length - 1][1] + h / 2 - 0.01, 0); band.castShadow = true; g.add(band);
  if (!cuffs) return;
  const c1 = def.pts[3], c2 = def.pts[4];
  [-1, 1].forEach((s) => {
    const cuff = new THREE.Mesh(new RoundedBoxGeometry(Math.abs(c1[0] - c2[0]) + 0.015, 0.05, 0.11, 3, 0.02), mat);
    cuff.position.set(s * (c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2 + 0.01, 0); g.add(cuff);
  });
}

export function buildTote(hex) {
  const g = new THREE.Group();
  const mat = fabricMat(hex, 'canvas', { bump: 1.5, sheen: 0.4 });
  setRepeat(mat, 6);
  const bag = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.42, 0.06, 4, 0.025), mat);
  bag.castShadow = true; bag.receiveShadow = true;
  bag.geometry.translate(0, 0.21, 0);
  g.add(bag);
  const hmat = fabricMat(darker(hex, 0.9).getStyle(), 'canvas', { bump: 1 });
  [-0.03, 0.03].forEach((z) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, 0.38, z), new THREE.Vector3(-0.11, 0.62, z), new THREE.Vector3(0, 0.72, z),
      new THREE.Vector3(0.11, 0.62, z), new THREE.Vector3(0.1, 0.38, z),
    ]);
    const h = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.012, 8), hmat);
    h.scale.set(1, 1, 1); h.castShadow = true; g.add(h);
  });
  // petit logo cousu
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.03), new THREE.MeshStandardMaterial({ color: darker(hex, 0.55) }));
  lab.position.set(0, 0.16, 0.0581); g.add(lab);
  g.userData.kind = 'tote';
  return g;
}

/* ---------- Chaussure (glTF + variantes) ---------- */
export async function prepareShoe(gltf) {
  const parser = gltf.parser;
  const ext = gltf.userData.gltfExtensions?.KHR_materials_variants;
  const names = ext ? ext.variants.map((v) => v.name) : [];
  const byMesh = new Map(); // nom du mesh -> { variante: material }
  const jobs = [];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    if (!o.name) o.name = 'shoe_' + o.id;
    const maps = o.userData.gltfExtensions?.KHR_materials_variants?.mappings || [];
    const entry = {}; byMesh.set(o.name, entry);
    for (const map of maps) jobs.push(parser.getDependency('material', map.material).then((mat) => { for (const vi of map.variants) entry[names[vi]] = mat; }));
  });
  await Promise.all(jobs);
  return { template: gltf.scene, names, byMesh };
}
export function shoeInstance(shoe, variant) {
  const s = shoe.template.clone(true);
  applyVariant(s, variant, shoe);
  const g = new THREE.Group();
  g.add(s);
  g.userData.kind = 'shoe';
  return g;
}
export function applyVariant(obj, variant, shoe) {
  obj.traverse((o) => { const m = o.isMesh && shoe.byMesh.get(o.name)?.[variant]; if (m) o.material = m; });
}

export function buildProduct(product, colorIndex, shoe, opts) {
  const c = product.colors[colorIndex] || product.colors[0];
  let obj;
  if (product.type === 'photo') obj = photoObject(product, colorIndex, opts || {});
  else if (product.type === 'shoe') obj = shoeInstance(shoe, c.variant);
  else if (product.type === 'tote') obj = buildTote(c.hex);
  else obj = buildGarment(product.type, c.hex, opts);
  obj.userData.productId = product.id;
  obj.userData.colorIndex = colorIndex;
  return obj;
}
