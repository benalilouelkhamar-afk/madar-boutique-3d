import { chrome } from './page.js';
import { byId, fmt, SHOP } from './data.js';
import { cart } from './cart.js';
import { cropBox } from './thumbs.js';
const box = document.querySelector('.checkout');
function render() {
  const items = cart.items();
  if (!items.length) {
    box.outerHTML = `<div class="done wrap"><h1>Panier vide</h1><p>Faites un tour dans le showroom et ajoutez vos coups de cœur.</p><a class="btn" href="index.html">Entrer dans la boutique</a></div>`;
    return;
  }
  const ship = cart.shipping(), total = cart.subtotal() + ship;
  box.querySelector('.summary').innerHTML = `<h3>Récapitulatif</h3>
    ${items.map((it) => { const p = byId(it.id); const c = p.colors[it.color]; return `<div class="line"><span class="line-ph">${cropBox(p, it.color, 800)}</span><div class="line-info"><strong>${p.name} × ${it.qty}</strong><span>${c.name} · ${it.size}</span></div><b>${fmt(p.price * it.qty)}</b></div>`; }).join('')}
    <div class="row"><span>Sous-total</span><span>${fmt(cart.subtotal())}</span></div>
    <div class="row"><span>Livraison</span><span>${ship ? fmt(ship) : 'Offerte'}</span></div>
    <div class="row total"><span>Total</span><span>${fmt(total)}</span></div>`;
}
render();
const form = document.querySelector('form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const items = cart.items();
  const ref = 'MD-' + Date.now().toString(36).toUpperCase().slice(-6);
  const lines = items.map((it) => { const p = byId(it.id); return `• ${p.name} (${p.colors[it.color].name}, ${it.size}) × ${it.qty} = ${fmt(p.price * it.qty)}`; });
  const total = cart.subtotal() + cart.shipping();
  const msg = `Nouvelle commande ${ref}\n${lines.join('\n')}\nTotal : ${fmt(total)} (paiement à la livraison)\n\nNom : ${d.nom}\nTél : ${d.tel}\nVille : ${d.ville}\nAdresse : ${d.adresse}${d.note ? '\nNote : ' + d.note : ''}`;
  const orders = JSON.parse(localStorage.getItem('madar_orders') || '[]'); orders.push({ ref, d, items, total, at: new Date().toISOString() });
  localStorage.setItem('madar_orders', JSON.stringify(orders));
  cart.clear();
  document.querySelector('main').innerHTML = `<div class="done wrap"><span class="eyebrow">Commande ${ref}</span><h1>Merci ${d.nom.split(' ')[0]} !</h1>
    <p>Votre commande de <b>${fmt(total)}</b> est enregistrée. Envoyez-la nous sur WhatsApp pour la confirmer : nous vous appelons dans la journée.</p>
    <a class="btn wa-btn" target="_blank" rel="noopener" href="https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}">Confirmer sur WhatsApp</a>
    <a class="link" href="index.html">Retour à la boutique</a></div>`;
  scrollTo(0, 0);
});
