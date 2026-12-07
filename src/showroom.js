import { PRODUCTS, byId, fmt } from './data.js';
import { SCENES, sceneImg } from './scenes.js';
import { cart } from './cart.js';
import { mountChrome, toast, icons } from './ui.js';
import { cropInfo, cropStyle } from './thumbs.js';
import './style.css';

mountChrome({ overlay: true });
const stage = document.querySelector('.stage');
const layers = stage.querySelector('.layers');
const tip = document.querySelector('.hover-tip');
let current = null;
const imgSize = {}; // tailles naturelles

/* ---------- Construction des scènes ---------- */
SCENES.forEach((s) => {
  const el = document.createElement('div');
  el.className = 'scene'; el.dataset.id = s.id;
  el.innerHTML = `<div class="plate"><img src="${sceneImg(s, innerWidth > 1600 ? 2800 : 2000)}" alt="${s.label}" draggable="false"><div class="spots"></div></div>`;
  layers.append(el);
  const img = el.querySelector('img');
  imgSize[s.id] = [s.w, s.h];
  const spots = el.querySelector('.spots');
  s.spots.forEach((sp) => {
    const p = byId(sp.id); if (!p) return;
    const b = document.createElement('button');
    b.className = 'spot'; b.style.left = sp.x + '%'; b.style.top = sp.y + '%';
    b.setAttribute('aria-label', p.name);
    b.innerHTML = '<i></i>';
    b.onmouseenter = () => { tip.innerHTML = `<b>${p.name}</b><span>${fmt(p.price)}</span>`; tip.classList.add('show'); };
    b.onmouseleave = () => tip.classList.remove('show');
    b.onclick = (e) => { e.stopPropagation(); openFocus(p.id, sp.c || 0, b); };
    spots.append(b);
  });
  (s.links || []).forEach((l) => {
    const b = document.createElement('button');
    b.className = 'go'; b.style.left = l.x + '%'; b.style.top = l.y + '%';
    b.innerHTML = `<span>${l.label}</span><em>→</em>`;
    b.onclick = (e) => { e.stopPropagation(); go(l.to, l); };
    spots.append(b);
  });
});
addEventListener('pointermove', (e) => { tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 12}px)`; });

// "object-fit: cover" maison pour garder les points alignés sur la photo
function layout() {
  stage.querySelectorAll('.scene').forEach((el) => {
    const [w, h] = imgSize[el.dataset.id] || [1536, 1024];
    const W = innerWidth, H = innerHeight;
    const k = Math.max(W / w, H / h) * 1.06;
    const plate = el.querySelector('.plate');
    plate.style.width = w * k + 'px'; plate.style.height = h * k + 'px';
    plate.style.left = (W - w * k) / 2 + 'px'; plate.style.top = (H - h * k) / 2 + 'px';
    // sur mobile, centrer sur la zone utile de la scène
    const s = SCENES.find((x) => x.id === el.dataset.id);
    if (s.focusY != null) plate.style.top = Math.min(0, Math.max(H - h * k, H / 2 - (s.focusY / 100) * h * k)) + 'px';
    if (W / H < 1 && s.focusX != null) plate.style.left = Math.min(0, Math.max(W - w * k, W / 2 - (s.focusX / 100) * w * k)) + 'px';
  });
}
addEventListener('resize', layout);

/* ---------- Navigation entre scènes ---------- */
const views = document.querySelector('.views');
views.innerHTML = SCENES.map((s) => `<button data-v="${s.id}"><span class="l">${s.label}</span><span class="s">${s.short}</span></button>`).join('');
views.querySelectorAll('button').forEach((b) => b.onclick = () => go(b.dataset.v));
function go(id, from) {
  if (current === id) return;
  const prev = stage.querySelector('.scene.on');
  const next = stage.querySelector(`.scene[data-id="${id}"]`);
  if (prev && from) { prev.style.transformOrigin = `${from.x}% ${from.y}%`; prev.classList.add('zoom-out'); }
  stage.querySelectorAll('.scene').forEach((s) => s.classList.remove('on'));
  next.classList.add('on', 'enter');
  setTimeout(() => { next.classList.remove('enter'); prev?.classList.remove('zoom-out'); }, 900);
  current = id;
  views.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.v === id));
}
layout();
go(new URLSearchParams(location.search).get('v') || 'rack');

/* ---------- Parallaxe ---------- */
let px = 0, py = 0, tx = 0, ty = 0;
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; } });
// glisser pour regarder (mobile)
let drag = null;
stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') drag = { x: e.clientX, tx }; });
addEventListener('pointermove', (e) => { if (drag) tx = Math.max(-0.5, Math.min(0.5, drag.tx - (e.clientX - drag.x) / innerWidth)); });
addEventListener('pointerup', () => (drag = null));
function loop() {
  px += (tx - px) * 0.06; py += (ty - py) * 0.06;
  const amt = innerWidth < innerHeight ? 70 : 26;
  layers.style.transform = `translate3d(${-px * amt}px, ${-py * 14}px, 0)`;
  if (focus.open) {
    fx += (ftx - fx) * 0.08; fy += (fty - fy) * 0.08;
    fImg.style.transform = `rotateY(${fx * 18}deg) rotateX(${-fy * 10}deg) translateY(${Math.sin(performance.now() / 700) * 6}px)`;
    fShadow.style.transform = `translateX(${fx * 30}px) scale(${1 - Math.sin(performance.now() / 700) * 0.04})`;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- Focus produit ---------- */
const focusEl = document.querySelector('.focus');
const fWrap = focusEl.querySelector('.f-photo');
const fImg = fWrap.querySelector('.f-img');
const fShadow = focusEl.querySelector('.f-shadow');
const focus = { open: false };
let fx = 0, fy = 0, ftx = 0, fty = 0, st = null;
focusEl.addEventListener('pointermove', (e) => { ftx = e.clientX / innerWidth - 0.5; fty = e.clientY / innerHeight - 0.5; });
function openFocus(id, color = 0, fromEl) {
  const p = byId(id); if (!p) return;
  st = { p, color, size: p.sizes.length === 1 ? p.sizes[0] : null };
  setPhoto();
  // FLIP depuis le point cliqué
  if (fromEl) {
    const r = fromEl.getBoundingClientRect();
    fWrap.style.transition = 'none';
    fWrap.style.transformOrigin = 'center';
    const cx = r.left + r.width / 2 - innerWidth / 2, cy = r.top + r.height / 2 - innerHeight / 2;
    fWrap.style.transform = `translate(${cx}px, ${cy}px) scale(.15)`;
    fWrap.offsetWidth;
    fWrap.style.transition = '';
  }
  renderPanel();
  focus.open = true;
  focusEl.classList.add('open'); document.body.classList.add('focusing'); tip.classList.remove('show');
  requestAnimationFrame(() => (fWrap.style.transform = ''));
  history.replaceState(null, '', '#p=' + id);
}
function setPhoto() {
  const { ratio } = cropInfo(st.p, st.color);
  const box = focusEl.querySelector('.f-stage').getBoundingClientRect();
  const maxW = Math.min(box.width * (innerWidth < innerHeight ? 0.9 : 0.42), 680);
  const maxH = box.height * 0.96;
  let w = maxW, h = w / ratio; if (h > maxH) { h = maxH; w = h * ratio; }
  fWrap.style.width = w + 'px'; fWrap.style.height = h + 'px';
  // aperçu basse déf. immédiat puis haute déf.
  fImg.setAttribute('style', cropStyle(st.p, st.color, 2000));
  const hi = new Image(); const url = cropStyle(st.p, st.color, 4000);
  hi.onload = () => fImg.setAttribute('style', url); hi.src = url.match(/url\('([^']+)'/)[1];
}
function closeFocus() {
  focus.open = false;
  focusEl.classList.remove('open'); document.body.classList.remove('focusing');
  history.replaceState(null, '', location.pathname + location.search);
}
function renderPanel() {
  const { p, color, size } = st;
  focusEl.querySelector('.f-info').innerHTML = `<span class="eyebrow">${p.cat}${p.badge ? ' · ' + p.badge : ''}</span>
    <h2>${p.name}</h2><p>${p.short}</p><strong class="price">${fmt(p.price)}</strong>
    <a class="link" href="produit.html?id=${p.id}">Voir la fiche complète →</a>`;
  const buy = focusEl.querySelector('.f-buy');
  buy.innerHTML = `
    <div class="chips sizes">${p.sizes.map((s) => `<button class="${s === size ? 'on' : ''}" data-s="${s}">${s}</button>`).join('')}</div>
    <div class="swatches">${p.colors.map((c, i) => `<button title="${c.name}" class="${i === color ? 'on' : ''}" data-c="${i}" style="--c:${c.hex}"></button>`).join('')}<span>${p.colors[color].name}</span></div>
    <button class="btn add">Ajouter au panier · ${fmt(p.price)}</button>`;
  buy.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { st.size = b.dataset.s; renderPanel(); });
  buy.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => {
    st.color = +b.dataset.c; fImg.classList.add('swap');
    setTimeout(() => { setPhoto(); setTimeout(() => fImg.classList.remove('swap'), 250); }, 180);
    renderPanel();
  });
  buy.querySelector('.add').onclick = () => {
    if (!st.size) { const s = buy.querySelector('.sizes'); s.classList.add('shake'); toast('Choisissez votre taille'); setTimeout(() => s.classList.remove('shake'), 500); return; }
    cart.add(p.id, st.size, st.color); toast(`${p.name} ajouté au panier`);
  };
}
focusEl.querySelector('.f-close').innerHTML = icons.close;
focusEl.querySelector('.f-close').onclick = closeFocus;
focusEl.querySelector('.f-bg').onclick = closeFocus;
addEventListener('keydown', (e) => e.key === 'Escape' && closeFocus());

/* ---------- Intro ---------- */
const loader = document.querySelector('.loader');
const first = stage.querySelector('.scene.on img');
const ready = () => loader.classList.add('ready');
first.complete ? ready() : first.addEventListener('load', ready);
loader.querySelector('.enter').onclick = () => { loader.classList.add('gone'); document.body.classList.add('entered'); setTimeout(() => loader.remove(), 900); };
if (window.__SHOT__) { loader.remove(); document.body.classList.add('entered'); }
if (location.hash.startsWith('#p=')) { loader.querySelector('.enter').click(); openFocus(location.hash.slice(3)); }
window.__store = { go, openFocus, closeFocus };
