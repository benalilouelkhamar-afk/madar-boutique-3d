import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PRODUCTS, byId, fmt, SHOP } from './data.js';
import { buildProduct } from './garments.js';
import { loadShoe, makeRenderer, envFor, fit, studioLights } from './scene-common.js';
import { cart } from './cart.js';
import { mountChrome, toast, icons } from './ui.js';
import './style.css';

const chrome = mountChrome({ overlay: true });
const canvas = document.getElementById('store');
const renderer = makeRenderer(canvas, { shadows: true });
const scene = new THREE.Scene();
scene.background = new THREE.Color('#d9cdbd');
scene.fog = new THREE.Fog('#d9cdbd', 9, 18);
envFor(renderer, scene, 0.45);

const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 50);
const isPortrait = () => innerHeight > innerWidth;

/* ---------------- Textures murs / sol ---------------- */
function tex(draw, size = 512, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const plaster = tex((g, s) => {
  g.fillStyle = '#e8dccb'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 20 + Math.random() * 90;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    const l = Math.random() > 0.5 ? '255,248,236' : '196,178,152';
    grd.addColorStop(0, `rgba(${l},0.06)`); grd.addColorStop(1, `rgba(${l},0)`);
    g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const img = g.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 10; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, 0);
}, 512, [2.2, 1]);
const floorTex = tex((g, s) => {
  g.fillStyle = '#cfc4b5'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 10 + Math.random() * 60;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(${Math.random() > 0.5 ? '240,232,220' : '170,158,142'},0.07)`); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.strokeStyle = 'rgba(120,108,94,0.25)'; g.lineWidth = 1.5;
  for (let i = 0; i <= s; i += s / 2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); }
}, 512, [6, 5]);
const glowTex = tex((g, s) => {
  const grd = g.createRadialGradient(s / 2, s * 0.35, 10, s / 2, s * 0.5, s * 0.75);
  grd.addColorStop(0, '#fff6e4'); grd.addColorStop(0.45, '#f1d9b4'); grd.addColorStop(1, '#c9a882');
  g.fillStyle = grd; g.fillRect(0, 0, s, s);
});

/* ---------------- Pièce ---------------- */
const W = 7, D = 8, H = 3.3, BACK = -3;
const wallMat = new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.95 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.05 }));
floor.rotation.x = -Math.PI / 2; floor.position.z = BACK + D / 2; floor.receiveShadow = true; scene.add(floor);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: '#efe7dc', roughness: 1 }));
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, BACK + D / 2); scene.add(ceil);

// mur du fond avec arche
const ARCH = { x: 0.25, w: 2.9, h: 2.75 };
const backShape = new THREE.Shape();
backShape.moveTo(-W / 2, 0); backShape.lineTo(W / 2, 0); backShape.lineTo(W / 2, H); backShape.lineTo(-W / 2, H); backShape.closePath();
const hole = new THREE.Path();
const r = ARCH.w / 2;
hole.moveTo(ARCH.x - r, 0); hole.lineTo(ARCH.x - r, ARCH.h - r);
hole.absarc(ARCH.x, ARCH.h - r, r, Math.PI, 0, true);
hole.lineTo(ARCH.x + r, 0); hole.closePath();
backShape.holes.push(hole);
const backGeo = new THREE.ExtrudeGeometry(backShape, { depth: 0.45, bevelEnabled: false, curveSegments: 48 });
backGeo.translate(0, 0, -0.45);
// UV monde pour le plâtre
const backTex = plaster.clone(); backTex.repeat.set(0.33, 0.45); backTex.needsUpdate = true;
const backWall = new THREE.Mesh(backGeo, new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.95 }));
backWall.position.z = BACK; backWall.receiveShadow = true; scene.add(backWall);
const niche = new THREE.Mesh(new THREE.PlaneGeometry(ARCH.w + 0.2, ARCH.h + 0.2), new THREE.MeshBasicMaterial({ map: glowTex, toneMapped: false }));
niche.position.set(ARCH.x, (ARCH.h + 0.2) / 2, BACK - 0.44); scene.add(niche);
const nicheFloor = new THREE.Mesh(new THREE.PlaneGeometry(ARCH.w, 0.45), floor.material);
nicheFloor.rotation.x = -Math.PI / 2; nicheFloor.position.set(ARCH.x, 0.001, BACK - 0.22); scene.add(nicheFloor);

const left = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
left.rotation.y = Math.PI / 2; left.position.set(-W / 2, H / 2, BACK + D / 2); left.receiveShadow = true; scene.add(left);
const right = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
right.rotation.y = -Math.PI / 2; right.position.set(W / 2, H / 2, BACK + D / 2); right.receiveShadow = true; scene.add(right);
// plinthes
const skirtMat = new THREE.MeshStandardMaterial({ color: '#d6c8b5', roughness: 0.8 });
[[-W / 2 + 0.01, Math.PI / 2], [W / 2 - 0.01, -Math.PI / 2]].forEach(([x, ry]) => {
  const s = new THREE.Mesh(new THREE.BoxGeometry(D, 0.08, 0.02), skirtMat); s.rotation.y = ry; s.position.set(x, 0.04, BACK + D / 2); scene.add(s);
});

/* ---------------- Lumières ---------------- */
scene.add(new THREE.HemisphereLight('#fff3e3', '#b9a690', 0.75));
const nicheLight = new THREE.PointLight('#ffd9a8', 6, 6, 1.6); nicheLight.position.set(ARCH.x, 2.2, BACK - 0.1); scene.add(nicheLight);
function spot(pos, target, intensity = 30, angle = 0.5, shadow = false) {
  const s = new THREE.SpotLight('#fff0dc', intensity, 9, angle, 0.6, 1.4);
  s.position.copy(pos); s.target.position.copy(target); scene.add(s, s.target);
  if (shadow) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0004; s.shadow.radius = 4; }
  // spot visible au plafond
  const fx = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 20), new THREE.MeshStandardMaterial({ color: '#2a2724', roughness: 0.4, metalness: 0.6 }));
  fx.position.set(pos.x, H - 0.06, pos.z); scene.add(fx);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({ color: '#fff6e6' }));
  lens.rotation.x = Math.PI / 2; lens.position.set(pos.x, H - 0.121, pos.z); scene.add(lens);
  return s;
}
spot(new THREE.Vector3(0.3, H - 0.1, -0.6), new THREE.Vector3(0.3, 1.2, -2.3), 42, 0.62, true);
spot(new THREE.Vector3(-2.2, H - 0.1, -0.6), new THREE.Vector3(-3.3, 1.1, -0.8), 30, 0.7, true);
spot(new THREE.Vector3(-1.4, H - 0.1, 0.4), new THREE.Vector3(-1.5, 0.6, 0.2), 18, 0.35);
spot(new THREE.Vector3(2.3, H - 0.1, -0.5), new THREE.Vector3(2.4, 0.7, -1.7), 24, 0.55);
const front = new THREE.DirectionalLight('#fff4e8', 0.7); front.position.set(0, 2.5, 5); scene.add(front);

/* ---------------- Mobilier ---------------- */
const metal = new THREE.MeshStandardMaterial({ color: '#b9b4ad', metalness: 1, roughness: 0.28 });
const wood = new THREE.MeshStandardMaterial({ color: '#c49a6c', roughness: 0.55 });
const plinthMat = new THREE.MeshStandardMaterial({ color: '#efe6da', roughness: 0.75 });

// portant
const RACK = { x0: -1.05, x1: 1.55, y: 1.86, z: -2.35 };
const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, RACK.x1 - RACK.x0 + 0.2, 20), metal);
bar.rotation.z = Math.PI / 2; bar.position.set((RACK.x0 + RACK.x1) / 2, RACK.y, RACK.z); bar.castShadow = true; scene.add(bar);
[RACK.x0 - 0.1, RACK.x1 + 0.1].forEach((x) => {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, RACK.y), metal); p.position.set(x, RACK.y / 2, RACK.z); p.castShadow = true; scene.add(p);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.5), metal); foot.position.set(x, 0.01, RACK.z); scene.add(foot);
});

// étagères chaussures (mur gauche)
const shelfMat = new THREE.MeshPhysicalMaterial({ color: '#f4efe6', roughness: 0.3, metalness: 0, clearcoat: 0.5 });
const led = new THREE.MeshBasicMaterial({ color: '#fff1d6', toneMapped: false });
const SHELVES = [0.55, 1.0, 1.45, 1.9];
const SHELF = { x: -W / 2 + 0.24, z0: -2.55, z1: -0.15 };
SHELVES.forEach((y) => {
  const s = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.035, SHELF.z1 - SHELF.z0, 2, 0.01), shelfMat);
  s.position.set(SHELF.x, y, (SHELF.z0 + SHELF.z1) / 2); s.castShadow = true; s.receiveShadow = true; scene.add(s);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.006, SHELF.z1 - SHELF.z0 - 0.06), led);
  strip.position.set(SHELF.x + 0.2, y - 0.02, (SHELF.z0 + SHELF.z1) / 2); scene.add(strip);
});
const shelfGlow = new THREE.PointLight('#ffe2b8', 2.5, 3, 2); shelfGlow.position.set(-W / 2 + 0.6, 1.3, -1.3); scene.add(shelfGlow);

// podium chaussure (avant gauche)
const podium = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.42, 64), plinthMat);
podium.position.set(-1.55, 0.21, 0.15); podium.castShadow = true; podium.receiveShadow = true; scene.add(podium);
const podiumTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.012, 64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.08, transmission: 0.0, clearcoat: 1 }));
podiumTop.position.set(-1.55, 0.426, 0.15); scene.add(podiumTop);

// cube droit + banc
const cube = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.62, 0.7, 4, 0.03), plinthMat);
cube.position.set(2.3, 0.31, -1.75); cube.castShadow = true; cube.receiveShadow = true; scene.add(cube);
const cube2 = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.36, 0.55, 4, 0.03), plinthMat);
cube2.position.set(1.65, 0.18, -1.35); cube2.castShadow = true; cube2.receiveShadow = true; scene.add(cube2);
const bench = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.07, 0.38, 3, 0.02), wood);
bench.position.set(2.45, 0.42, 0.1); bench.castShadow = true; scene.add(bench);
[-0.42, 0.42].forEach((dx) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.36), wood); l.position.set(2.45 + dx, 0.2, 0.1); l.castShadow = true; scene.add(l); });

// sac kraft déco
const kraft = new THREE.MeshStandardMaterial({ color: '#b38a5e', roughness: 0.9 });
const pbag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.16), kraft); pbag.position.set(1.05, 0.21, -1.95); pbag.rotation.y = 0.35; pbag.castShadow = true; scene.add(pbag);
const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: '#1e1e1e' }));
handle.position.set(1.05, 0.42, -1.95); handle.rotation.y = 0.35; scene.add(handle);

// vase + branches d'olivier
const vase = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.16, 0.02], [0.21, 0.2], [0.19, 0.42], [0.1, 0.56], [0.08, 0.62], [0.09, 0.64]].map(([x, y]) => new THREE.Vector2(x, y)), 48), new THREE.MeshStandardMaterial({ color: '#c8b49c', roughness: 0.7 }));
vase.position.set(3.0, 0, -2.6); vase.castShadow = true; scene.add(vase);
const stemMat = new THREE.MeshStandardMaterial({ color: '#6e5c49', roughness: 0.9 });
const leafMat = new THREE.MeshStandardMaterial({ color: '#8b9672', roughness: 0.8, side: THREE.DoubleSide });
const leafGeo = new THREE.SphereGeometry(0.03, 8, 6); leafGeo.scale(0.35, 1, 0.12);
const leaves = new THREE.InstancedMesh(leafGeo, leafMat, 420); let li = 0;
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler();
for (let b = 0; b < 7; b++) {
  const a = (b / 7) * Math.PI * 2 + Math.random() * 0.5, lean = 0.25 + Math.random() * 0.35, len = 1.1 + Math.random() * 0.8;
  const pts = [new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(Math.cos(a) * lean * 0.4, 0.55 + len * 0.5, Math.sin(a) * lean * 0.3), new THREE.Vector3(Math.cos(a) * lean, 0.55 + len, Math.sin(a) * lean * 0.6)];
  const curve = new THREE.CatmullRomCurve3(pts);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.006, 5), stemMat); stem.position.set(3.0, 0, -2.6); scene.add(stem);
  for (let k = 0; k < 60 && li < 420; k++) {
    const p = curve.getPoint(0.25 + (k / 60) * 0.75);
    e3.set((Math.random() - 0.5) * 2, Math.random() * 6, (Math.random() - 0.5) * 2.4);
    m4.compose(new THREE.Vector3(3.0 + p.x + (Math.random() - 0.5) * 0.05, p.y, -2.6 + p.z + (Math.random() - 0.5) * 0.05), q.setFromEuler(e3), new THREE.Vector3(1, 1, 1));
    leaves.setMatrixAt(li++, m4);
  }
}
leaves.castShadow = true; scene.add(leaves);

/* ---------------- Produits dans la scène ---------------- */
const clickable = [];
function place(obj, pos, rotY = 0, scale = 1) {
  obj.position.copy(pos); obj.rotation.y = rotY; obj.scale.setScalar(scale);
  obj.userData.baseScale = scale; obj.userData.baseY = pos.y;
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(obj); clickable.push(obj);
  return obj;
}
const rackLineup = [
  ['hoodie-atlas', 0], ['pull-creme', 0], ['hoodie-atlas', 1], ['tee-lourd', 0],
  ['surchemise', 0], ['veste-zip', 0], ['hoodie-atlas', 2], ['pull-creme', 1],
];
rackLineup.forEach(([id, c], i) => {
  const step = (RACK.x1 - RACK.x0) / (rackLineup.length - 1);
  const x = RACK.x0 + i * step;
  const o = buildProduct(byId(id), c);
  place(o, new THREE.Vector3(x, RACK.y - 0.06, RACK.z + (i % 2 ? 0.05 : -0.03)), (i % 2 ? -0.12 : 0.1), 0.95);
  o.userData.sway = Math.random() * Math.PI * 2;
});
// tote + tee plié sur cubes
place(buildProduct(byId('tote'), 0), new THREE.Vector3(2.45, 0.62, -1.8), -0.35, 0.95);
place(buildProduct(byId('tote'), 1), new THREE.Vector3(1.65, 0.36, -1.35), 0.5, 0.75);
// pile de t-shirts pliés
const teeStack = new THREE.Group();
['#f2efe8', '#1c1c1e', '#5d6343', '#f2efe8'].forEach((c, i) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.06, 0.28, 3, 0.025), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.3) }));
  m.position.y = 0.03 + i * 0.062; m.rotation.y = (Math.random() - 0.5) * 0.12; teeStack.add(m);
});
teeStack.userData.productId = 'tee-lourd'; teeStack.userData.colorIndex = 0;
place(teeStack, new THREE.Vector3(2.05, 0.62, -1.7), 0.15);

let shoe;
const shoeSlots = [];
async function addShoes() {
  shoe = await loadShoe(manager);
  const variants = byId('runner-01').colors;
  let k = 0;
  SHELVES.forEach((y, row) => {
    [-2.1, -1.35, -0.6].forEach((z, col) => {
      const ci = (row + col) % 3;
      const o = buildProduct(byId('runner-01'), ci, shoe);
      place(o, new THREE.Vector3(SHELF.x + 0.02, y + 0.018, z), Math.PI / 2 + 0.35 + (k++ % 2 ? 0.1 : -0.05), 1.15);
    });
  });
  const hero = buildProduct(byId('runner-01'), 0, shoe);
  place(hero, new THREE.Vector3(-1.55, 0.44, 0.15), 0.6, 1.9);
  hero.userData.spin = true;
}

/* ---------------- Chargement ---------------- */
const loaderEl = document.querySelector('.loader');
const manager = new THREE.LoadingManager();
manager.onProgress = (_, l, t) => { loaderEl.querySelector('.bar i').style.width = Math.round((l / t) * 100) + '%'; };
addShoes().then(() => {
  loaderEl.classList.add('ready');
  if (window.__SHOT__) { loaderEl.remove(); document.body.classList.add('entered'); }
  if (location.hash.startsWith('#p=')) { enter(); const id = location.hash.slice(3); if (byId(id)) openFocus(id, 0); }
});
function enter() { loaderEl.classList.add('gone'); document.body.classList.add('entered'); setTimeout(() => loaderEl.remove(), 900); }
loaderEl.querySelector('.enter').onclick = enter;

/* ---------------- Caméra / vues ---------------- */
const VIEWS = {
  all: { pos: [0.25, 1.62, 4.3], target: [0.0, 1.2, -1.6], label: 'Vue d’ensemble', short: 'Tout' },
  shoes: { pos: [-0.9, 1.35, 1.0], target: [-3.1, 1.15, -1.3], label: 'Chaussures' },
  clothes: { pos: [0.25, 1.45, 0.9], target: [0.25, 1.3, -2.3], label: 'Vêtements' },
  access: { pos: [1.0, 1.25, 0.7], target: [2.2, 0.7, -1.7], label: 'Accessoires' },
};
const cam = { pos: new THREE.Vector3(...VIEWS.all.pos), target: new THREE.Vector3(...VIEWS.all.target) };
const goal = { pos: cam.pos.clone(), target: cam.target.clone() };
let currentView = 'all';
function setView(name) {
  currentView = name;
  const v = VIEWS[name];
  goal.pos.set(...v.pos); goal.target.set(...v.target);
  if (isPortrait()) { const dir = goal.pos.clone().sub(goal.target).normalize(); goal.pos.addScaledVector(dir, name === 'all' ? 0.2 : 0.7); if (name === 'all') { goal.pos.y = 1.5; goal.target.y = 1.32; } }
  document.querySelectorAll('.views button').forEach((b) => b.classList.toggle('active', b.dataset.v === name));
}
const viewsEl = document.querySelector('.views');
viewsEl.innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button data-v="${k}"><span class="l">${v.label}</span><span class="s">${v.short || v.label}</span></button>`).join('');
viewsEl.querySelectorAll('button').forEach((b) => b.onclick = () => setView(b.dataset.v));
setView('all'); cam.pos.copy(goal.pos);

const pointer = new THREE.Vector2(9, 9), parallax = new THREE.Vector2();
let downAt = null;
canvas.addEventListener('pointermove', (e) => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (e.pointerType === 'mouse') parallax.copy(pointer);
  hoverTip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 12}px)`;
});
let downHit = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); downHit = pick(); });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return;
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const hit = pick() || downHit;
  if (hit) openFocus(hit.userData.productId, hit.userData.colorIndex);
});
// glisser pour regarder autour (mobile & desktop)
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', () => { drag = null; });
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = (e.clientX - drag.x) / innerWidth, dy = (e.clientY - drag.y) / innerHeight;
  drag = { x: e.clientX, y: e.clientY };
  const off = goal.target.clone().sub(goal.pos);
  off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dx * 2.2);
  goal.target.copy(goal.pos).add(off);
  goal.target.y = THREE.MathUtils.clamp(goal.target.y + dy * 3, 0.3, 2.4);
});

const ray = new THREE.Raycaster();
function rootOf(o) { while (o && !o.userData.productId) o = o.parent; return o; }
function pick() {
  ray.setFromCamera(pointer, camera);
  const hits = ray.intersectObjects(clickable, true);
  return hits.length ? rootOf(hits[0].object) : null;
}
const hoverTip = document.querySelector('.hover-tip');
let hovered = null;

/* ---------------- Focus produit ---------------- */
const focusEl = document.querySelector('.focus');
const fCanvas = focusEl.querySelector('canvas');
const fRenderer = makeRenderer(fCanvas, { alpha: true });
const fScene = new THREE.Scene();
envFor(fRenderer, fScene, 0.8);
studioLights(fScene);
const fCam = new THREE.PerspectiveCamera(32, 1, 0.01, 20);
fCam.position.set(0, 0.15, 3.2);
const controls = new OrbitControls(fCam, fCanvas);
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 2; controls.maxDistance = 4.5;
controls.autoRotate = true; controls.autoRotateSpeed = 1.6;
let fObj = null, fState = null, focusT = 0;

function openFocus(id, colorIndex = 0) {
  const p = byId(id); if (!p) return;
  fState = { p, color: colorIndex, size: null };
  renderFocusObj(); renderPanel();
  focusEl.classList.add('open'); document.body.classList.add('focusing'); hoverTip.classList.remove('show'); hovered = null;
  focusT = 0;
  history.replaceState(null, '', '#p=' + id);
}
function closeFocus() {
  focusEl.classList.remove('open'); document.body.classList.remove('focusing');
  history.replaceState(null, '', location.pathname);
}
function renderFocusObj() {
  if (fObj) fScene.remove(fObj);
  const raw = buildProduct(fState.p, fState.color, shoe, { withHanger: fState.p.type !== 'shoe' });
  fObj = fit(raw, (fState.p.type === 'shoe' ? 1.3 : 0.92) * (isPortrait() ? Math.min(1, camera.aspect * 1.55) : 1));
  if (fState.p.type === 'shoe') fObj.rotation.set(0.15, -0.6, 0);
  fScene.add(fObj);
  controls.reset(); fCam.position.set(0, 0.15, 3.2);
}
function renderPanel() {
  const { p, color, size } = fState;
  const info = focusEl.querySelector('.f-info');
  info.innerHTML = `<span class="eyebrow">${p.cat}${p.badge ? ' · ' + p.badge : ''}</span>
    <h2>${p.name}</h2><p>${p.short}</p><strong class="price">${fmt(p.price)}</strong>
    <a class="link" href="produit.html?id=${p.id}">Voir la fiche complète →</a>`;
  const buy = focusEl.querySelector('.f-buy');
  buy.innerHTML = `
    <div class="chips sizes">${p.sizes.map((s) => `<button class="${s === size ? 'on' : ''}" data-s="${s}">${s}</button>`).join('')}</div>
    <div class="swatches">${p.colors.map((c, i) => `<button title="${c.name}" class="${i === color ? 'on' : ''}" data-c="${i}" style="--c:${c.hex}"></button>`).join('')}<span>${p.colors[color].name}</span></div>
    <button class="btn add">Ajouter au panier · ${fmt(p.price)}</button>`;
  buy.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { fState.size = b.dataset.s; renderPanel(); });
  buy.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { fState.color = +b.dataset.c; renderFocusObj(); renderPanel(); });
  buy.querySelector('.add').onclick = () => {
    if (!fState.size && p.sizes.length > 1) { buy.querySelector('.sizes').classList.add('shake'); toast('Choisissez votre taille'); setTimeout(() => buy.querySelector('.sizes').classList.remove('shake'), 500); return; }
    cart.add(p.id, fState.size || p.sizes[0], fState.color);
    toast(`${p.name} ajouté au panier`);
  };
  if (p.sizes.length === 1) fState.size = p.sizes[0];
}
focusEl.querySelector('.f-close').onclick = closeFocus;
focusEl.querySelector('.f-bg').onclick = closeFocus;
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFocus(); });
focusEl.querySelector('.f-close').innerHTML = icons.close;

/* ---------------- Boucle ---------------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = isPortrait() ? 62 : 48; camera.updateProjectionMatrix();
  const fw = fCanvas.clientWidth, fh = fCanvas.clientHeight;
  fRenderer.setSize(fw, fh, false); fCam.aspect = fw / fh; fCam.updateProjectionMatrix();
  setView(currentView);
}
addEventListener('resize', resize); resize();
cam.pos.copy(goal.pos); cam.target.copy(goal.target);

const clock = new THREE.Timer();
const tmp = new THREE.Vector3();
renderer.setAnimationLoop(() => {
  clock.update(); const dt = Math.min(clock.getDelta(), 0.05), t = clock.getElapsed();
  cam.pos.lerp(goal.pos, 1 - Math.pow(0.02, dt));
  cam.target.lerp(goal.target, 1 - Math.pow(0.02, dt));
  camera.position.copy(cam.pos);
  camera.position.x += parallax.x * 0.18; camera.position.y += parallax.y * 0.08;
  tmp.copy(cam.target); camera.lookAt(tmp);

  if (!document.body.classList.contains('focusing') && !drag) {
    const h = pick();
    if (h !== hovered) {
      hovered = h;
      canvas.style.cursor = h ? 'pointer' : 'grab';
      if (h) { const p = byId(h.userData.productId); hoverTip.innerHTML = `<b>${p.name}</b><span>${fmt(p.price)}</span>`; }
      hoverTip.classList.toggle('show', !!h);
    }
  }
  for (const o of clickable) {
    const target = (o === hovered ? 1.06 : 1) * o.userData.baseScale;
    o.scale.setScalar(THREE.MathUtils.lerp(o.scale.x, target, 0.15));
    if (o.userData.sway !== undefined) o.rotation.z = Math.sin(t * 0.8 + o.userData.sway) * 0.012;
    if (o.userData.spin) o.rotation.y += dt * 0.5;
    if (o.userData.kind === 'shoe' && o === hovered) o.position.y = THREE.MathUtils.lerp(o.position.y, o.userData.baseY + 0.04, 0.15);
    else if (o.userData.kind === 'shoe') o.position.y = THREE.MathUtils.lerp(o.position.y, o.userData.baseY, 0.15);
  }
  renderer.render(scene, camera);

  if (focusEl.classList.contains('open') && fObj) {
    focusT = Math.min(1, focusT + dt * 2.2);
    const e = 1 - Math.pow(1 - focusT, 3);
    fObj.position.y = (isPortrait() ? 0.05 : 0.14) + (1 - e) * -0.6 + Math.sin(t * 1.4) * 0.025;
    controls.update();
    fRenderer.render(fScene, fCam);
  }
});

// exposé pour la capture des vignettes
window.__store = { setView, openFocus, closeFocus };
