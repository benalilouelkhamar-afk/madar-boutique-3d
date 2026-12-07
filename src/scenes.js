import { PRODUCTS } from './data.js';
const U = (id) => `https://images.unsplash.com/${id}`;
// Photos du showroom (Unsplash, licence libre)
export const SCENES = [
  { id: 'rack', label: 'Vêtements', short: 'Vêtements', src: U('photo-1665815844395-06f64f44b5e3'), w: 1500, h: 1000, focusX: 26, focusY: 52 },
  { id: 'shoes', label: 'Sneakers', short: 'Sneakers', src: U('photo-1768225286074-9039931bb9d3'), w: 1500, h: 1000, focusX: 45, focusY: 38 },
  { id: 'bags', label: 'Sacs & bottes', short: 'Sacs', src: U('photo-1789098286012-c085db27219f'), w: 1500, h: 1126, focusX: 45, focusY: 27 },
];
export const sceneById = (id) => SCENES.find((s) => s.id === id);
// points cliquables = centre de chaque crop
for (const s of SCENES) {
  s.spots = [];
  PRODUCTS.forEach((p) => p.colors.forEach((c, ci) => {
    if (c.scene === s.id) s.spots.push({ id: p.id, c: ci, x: c.crop[0] + c.crop[2] / 2, y: c.crop[1] + c.crop[3] * 0.4 });
  }));
}
export const sceneImg = (s, w) => `${s.src}?w=${w}&q=80&auto=format`;
