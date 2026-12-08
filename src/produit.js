import { chrome } from './page.js';
import { PRODUCTS, byId, fmt, SHOP } from './data.js';
import { cart } from './cart.js';
import { toast } from './ui.js';
import { thumb } from './thumbs.js';
import { mountViewer } from './viewer.js';
const id = new URLSearchParams(location.search).get('id');
const p = byId(id) || PRODUCTS[0];
document.title = `${p.name} — ${SHOP.name}°`;
const st = { color: 0, size: p.sizes.length === 1 ? p.sizes[0] : null };
const root = document.querySelector('.pdp');
root.innerHTML = `
  <div class="viewer"><canvas></canvas><span class="v-tag">${p.type === 'photo' ? 'Photo réelle · glissez pour incliner' : '3D · glissez pour tourner'}</span><a class="btn light v-store" href="index.html#p=${p.id}">Voir en boutique 3D</a></div>
  <div class="pdp-info">
    <div><span class="eyebrow">${p.cat}${p.badge ? ' · ' + p.badge : ''}</span><h1>${p.name}</h1></div>
    <strong class="price">${fmt(p.price)}</strong>
    <p class="desc">${p.desc}</p>
    <div><div class="label"><span>Couleur : <span class="cname"></span></span></div><div class="swatches"></div></div>
    <div><div class="label"><span>Taille</span><a href="apropos.html#tailles">Guide des tailles</a></div><div class="chips sizes"></div></div>
    <button class="btn add">Ajouter au panier</button>
    <a class="btn ghost wa-order" target="_blank" rel="noopener">Commander sur WhatsApp</a>
    <div class="perks"><div>🚚 <span>${SHOP.shipping}</span></div><div>↺ <span>Échange gratuit sous 7 jours</span></div><div>✓ <span>Livraison offerte dès ${fmt(SHOP.freeShipping)}</span></div></div>
  </div>`;
document.querySelector('.crumbs').innerHTML = `<a href="collection.html">Collection</a> / <a href="collection.html?cat=${encodeURIComponent(p.cat)}">${p.cat}</a> / ${p.name}`;
let viewer;
mountViewer(root.querySelector('canvas'), p, 0).then((v) => (viewer = v));
function render() {
  root.querySelector('.cname').textContent = p.colors[st.color].name;
  root.querySelector('.swatches').innerHTML = p.colors.map((c, i) => `<button title="${c.name}" class="${i === st.color ? 'on' : ''}" style="--c:${c.hex}" data-c="${i}"></button>`).join('');
  root.querySelector('.sizes').innerHTML = p.sizes.map((s) => `<button class="${s === st.size ? 'on' : ''}">${s}</button>`).join('');
  root.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { st.color = +b.dataset.c; viewer?.setColor(st.color); render(); });
  root.querySelectorAll('.sizes button').forEach((b) => b.onclick = () => { st.size = b.textContent; render(); });
  const msg = `Salam ${SHOP.name}, je veux commander : ${p.name} — ${p.colors[st.color].name}${st.size ? ', taille ' + st.size : ''} (${fmt(p.price)})`;
  root.querySelector('.wa-order').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}`;
}
root.querySelector('.add').onclick = () => {
  if (!st.size) { const s = root.querySelector('.sizes'); s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 500); toast('Choisissez votre taille'); return; }
  cart.add(p.id, st.size, st.color); toast(`${p.name} ajouté au panier`); chrome.openCart();
};
render();
document.querySelector('.related').innerHTML = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4).map((x) => `
  <a class="card" href="produit.html?id=${x.id}"><div class="ph"><img src="${thumb(x.id)}" alt="${x.name}" loading="lazy"></div>
  <div class="card-row"><h3>${x.name}</h3><span>${fmt(x.price)}</span></div></a>`).join('');
