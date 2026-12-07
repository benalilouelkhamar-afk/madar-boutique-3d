import { chrome } from './page.js';
import { PRODUCTS, fmt } from './data.js';
import { cropBox } from './thumbs.js';
const grid = document.querySelector('.grid');
const cats = ['Tout', ...new Set(PRODUCTS.map((p) => p.cat))];
const f = document.querySelector('.filters');
let cur = new URLSearchParams(location.search).get('cat') || 'Tout';
function render() {
  f.innerHTML = cats.map((c) => `<button class="${c === cur ? 'on' : ''}">${c}</button>`).join('');
  f.querySelectorAll('button').forEach((b) => b.onclick = () => { cur = b.textContent; render(); });
  grid.innerHTML = PRODUCTS.filter((p) => cur === 'Tout' || p.cat === cur).map((p) => `
    <a class="card" href="produit.html?id=${p.id}">
      <div class="ph">${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        <span class="main ${p.colors[1] ? 'has-alt' : ''}">${cropBox(p, 0, 1600)}</span>
        ${p.colors[1] ? `<span class="alt">${cropBox(p, 1, 1600)}</span>` : ''}</div>
      <div class="card-row"><h3>${p.name}</h3><span>${fmt(p.price)}</span></div>
      <div class="card-row"><span class="meta">${p.short}</span></div>
      <div class="dots">${p.colors.map((c) => `<i style="background:${c.hex}"></i>`).join('')}</div>
    </a>`).join('');
}
render();
