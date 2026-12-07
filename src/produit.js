import { chrome } from './page.js';
import { PRODUCTS, byId, fmt, SHOP } from './data.js';
import { sceneById, sceneImg } from './scenes.js';
import { cart } from './cart.js';
import { toast } from './ui.js';
import { cropBox, cropInfo } from './thumbs.js';
const id = new URLSearchParams(location.search).get('id');
const p = byId(id) || PRODUCTS[0];
document.title = `${p.name} — ${SHOP.name}°`;
const st = { color: 0, size: p.sizes.length === 1 ? p.sizes[0] : null };
const root = document.querySelector('.pdp');
root.innerHTML = `
  <div class="gallery"><div class="g-main"></div><a class="g-scene" href="index.html?v=${p.colors[0].scene}#p=${p.id}"><img alt="" loading="lazy"><span>Voir l’article dans la boutique →</span></a></div>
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
function render() {
  root.querySelector('.g-main').innerHTML = cropBox(p, st.color, 4000);
  const s = sceneById(p.colors[st.color].scene);
  root.querySelector('.g-scene img').src = sceneImg(s, 900);
  root.querySelector('.g-scene').href = `index.html?v=${s.id}#p=${p.id}`;
  root.querySelector('.cname').textContent = p.colors[st.color].name;
  root.querySelector('.swatches').innerHTML = p.colors.map((c, i) => `<button title="${c.name}" class="${i === st.color ? 'on' : ''}" style="--c:${c.hex}" data-c="${i}"></button>`).join('');
  root.querySelector('.sizes').innerHTML = p.sizes.map((s) => `<button class="${s === st.size ? 'on' : ''}">${s}</button>`).join('');
  root.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { st.color = +b.dataset.c; render(); });
  root.querySelectorAll('.sizes button').forEach((b) => b.onclick = () => { st.size = b.textContent; render(); });
  const msg = `Salam ${SHOP.name}, je veux commander : ${p.name} — ${p.colors[st.color].name}${st.size ? ', taille ' + st.size : ''} (${fmt(p.price)})`;
  root.querySelector('.wa-order').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}`;
}
root.querySelector('.add').onclick = () => {
  if (!st.size) { const s = root.querySelector('.sizes'); s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 500); toast('Choisissez votre taille'); return; }
  cart.add(p.id, st.size, st.color); toast(`${p.name} ajouté au panier`); chrome.openCart();
};
render();
document.querySelector('.related').innerHTML = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat).concat(PRODUCTS.filter((x) => x.cat !== p.cat)).slice(0, 4).map((x) => `
  <a class="card" href="produit.html?id=${x.id}"><div class="ph"><span class="solo">${cropBox(x, 0, 1600)}</span></div>
  <div class="card-row"><h3>${x.name}</h3><span>${fmt(x.price)}</span></div></a>`).join('');
