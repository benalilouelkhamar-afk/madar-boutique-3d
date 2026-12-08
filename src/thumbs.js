import { byId } from './data.js';
// photo détourée pour les produits photo, vignette pré-rendue pour le modèle 3D
export const thumb = (id, color = 0) => {
  const p = byId(id);
  const c = p?.colors[color] || p?.colors[0];
  return c?.img || `img/products/${id}-${color}.webp`;
};
