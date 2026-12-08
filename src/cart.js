import { byId, SHOP } from './data.js';
const KEY = 'madar_cart_v3';
const listeners = new Set();
export const cart = {
  items() { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter((i) => byId(i.id) && byId(i.id).colors[i.color]); } catch { return []; } },
  save(items) { localStorage.setItem(KEY, JSON.stringify(items)); listeners.forEach((f) => f(items)); },
  add(id, size, colorIndex, qty = 1) {
    const items = this.items();
    const f = items.find((i) => i.id === id && i.size === size && i.color === colorIndex);
    if (f) f.qty += qty; else items.push({ id, size, color: colorIndex, qty });
    this.save(items);
  },
  setQty(idx, qty) { const items = this.items(); if (qty <= 0) items.splice(idx, 1); else items[idx].qty = qty; this.save(items); },
  clear() { this.save([]); },
  count() { return this.items().reduce((a, i) => a + i.qty, 0); },
  subtotal() { return this.items().reduce((a, i) => a + (byId(i.id)?.price || 0) * i.qty, 0); },
  shipping() { const s = this.subtotal(); return s === 0 || s >= SHOP.freeShipping ? 0 : SHOP.shippingFee; },
  on(f) { listeners.add(f); },
};
