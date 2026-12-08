import { SHOP, byId, fmt } from './data.js';
import { cart } from './cart.js';
import { thumb } from './thumbs.js';

const I = {
  bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
};
export { I as icons };

const NAV = [
  ['index.html', 'Boutique 3D'],
  ['collection.html', 'Collection'],
  ['apropos.html', 'Le concept'],
  ['contact.html', 'Contact'],
];

export function mountChrome({ overlay = false } = {}) {
  const here = location.pathname.split('/').pop() || 'index.html';
  const header = document.createElement('header');
  header.className = 'site-header' + (overlay ? ' overlay' : '');
  header.innerHTML = `
    <a class="logo" href="index.html">${SHOP.name}<span>°</span></a>
    <nav class="nav">${NAV.map(([h, t]) => `<a href="${h}" class="${here === h ? 'active' : ''}">${t}</a>`).join('')}</nav>
    <div class="head-actions">
      <button class="cart-btn" aria-label="Panier">${I.bag}<span class="cart-count">0</span></button>
      <button class="menu-btn" aria-label="Menu">${I.menu}</button>
    </div>`;
  document.body.prepend(header);

  const mob = document.createElement('div');
  mob.className = 'mobile-menu';
  mob.innerHTML = `<button class="mm-close" aria-label="Fermer">${I.close}</button>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<p class="mm-foot">${SHOP.shipping}</p>`;
  document.body.append(mob);
  header.querySelector('.menu-btn').onclick = () => mob.classList.add('open');
  mob.querySelector('.mm-close').onclick = () => mob.classList.remove('open');

  const drawer = document.createElement('aside');
  drawer.className = 'drawer';
  drawer.innerHTML = `<div class="drawer-scrim"></div><div class="drawer-panel">
    <div class="drawer-head"><h3>Votre panier</h3><button class="drawer-close" aria-label="Fermer">${I.close}</button></div>
    <div class="drawer-items"></div>
    <div class="drawer-foot"></div></div>`;
  document.body.append(drawer);
  const open = () => { renderDrawer(); drawer.classList.add('open'); };
  const close = () => drawer.classList.remove('open');
  header.querySelector('.cart-btn').onclick = open;
  drawer.querySelector('.drawer-close').onclick = close;
  drawer.querySelector('.drawer-scrim').onclick = close;

  function renderDrawer() {
    const items = cart.items();
    const box = drawer.querySelector('.drawer-items');
    if (!items.length) {
      box.innerHTML = `<div class="empty"><p>Votre panier est vide.</p><a class="btn ghost" href="index.html">Entrer dans la boutique</a></div>`;
      drawer.querySelector('.drawer-foot').innerHTML = '';
      return;
    }
    box.innerHTML = items.map((it, i) => {
      const p = byId(it.id); const c = p.colors[it.color] || p.colors[0];
      return `<div class="line"><img src="${thumb(p.id, it.color)}" alt=""><div class="line-info">
        <strong>${p.name}</strong><span>${c.name} · ${it.size}</span>
        <div class="qty"><button data-i="${i}" data-d="-1">−</button><span>${it.qty}</span><button data-i="${i}" data-d="1">+</button></div></div>
        <b>${fmt(p.price * it.qty)}</b></div>`;
    }).join('');
    box.querySelectorAll('.qty button').forEach((b) => b.onclick = () => {
      const i = +b.dataset.i; cart.setQty(i, cart.items()[i].qty + +b.dataset.d); renderDrawer();
    });
    const ship = cart.shipping();
    drawer.querySelector('.drawer-foot').innerHTML = `
      <div class="row"><span>Sous-total</span><span>${fmt(cart.subtotal())}</span></div>
      <div class="row"><span>Livraison</span><span>${ship ? fmt(ship) : 'Offerte'}</span></div>
      ${ship ? `<p class="hint">Plus que ${fmt(SHOP.freeShipping - cart.subtotal())} pour la livraison offerte</p>` : ''}
      <a class="btn" href="commande.html">Commander · ${fmt(cart.subtotal() + ship)}</a>
      <p class="hint">Paiement à la livraison · Échange sous 7 jours</p>`;
  }

  const upd = () => {
    const n = cart.count();
    const el = header.querySelector('.cart-count');
    el.textContent = n; el.classList.toggle('show', n > 0);
  };
  cart.on(() => { upd(); if (drawer.classList.contains('open')) renderDrawer(); });
  upd();
  return { openCart: open };
}

export function mountFooter() {
  const f = document.createElement('footer');
  f.className = 'site-footer';
  f.innerHTML = `<div class="f-grid">
    <div><a class="logo" href="index.html">${SHOP.name}<span>°</span></a><p>${SHOP.tagline}. Entrez dans la boutique, faites le tour, touchez du regard.</p></div>
    <div><h4>Boutique</h4><a href="index.html">Boutique 3D</a><a href="collection.html">Toute la collection</a><a href="commande.html">Panier & commande</a></div>
    <div><h4>Infos</h4><a href="apropos.html">Le concept</a><a href="apropos.html#livraison">Livraison & échanges</a><a href="contact.html">Contact</a></div>
    <div><h4>Showroom</h4><p>${SHOP.address}<br>${SHOP.hours}</p><a href="https://wa.me/${SHOP.whatsapp}" target="_blank" rel="noopener">WhatsApp</a><a href="https://instagram.com/${SHOP.instagram}" target="_blank" rel="noopener">Instagram</a></div>
  </div>
  <div class="f-bottom"><span>© ${new Date().getFullYear()} ${SHOP.name}. Tous droits réservés.</span><span>Photos produits : Unsplash · Textures, HDRI &amp; décor 3D : Poly Haven (CC0) · Chaussure 3D : Shopify, CC BY 4.0</span></div>`;
  document.body.append(f);
}

export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
}
