import { sceneById, sceneImg } from './scenes.js';
// Rendu d'un produit = crop CSS de la photo du showroom
export function cropInfo(p, ci = 0) {
  const c = p.colors[ci] || p.colors[0];
  const s = sceneById(c.scene);
  const [x, y, w, h] = c.crop;
  return { s, x, y, w, h, ratio: (w * s.w) / (h * s.h) };
}
export function cropStyle(p, ci = 0, res = 1600) {
  const { s, x, y, w, h } = cropInfo(p, ci);
  return `background-image:url('${sceneImg(s, res)}');background-size:${(100 / w) * 100}% ${(100 / h) * 100}%;background-position:${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%`;
}
// vignette carrée : le crop est centré dans un carré
export function cropBox(p, ci = 0, res = 1600, cls = '') {
  const { ratio } = cropInfo(p, ci);
  return `<span class="crop ${cls}"><span class="crop-in" style="aspect-ratio:${ratio};${ratio > 1 ? 'width:100%' : 'height:100%'};${cropStyle(p, ci, res)}"></span></span>`;
}
