// Bambusa — interacciones. En modo grabación (window.__vt) el tiempo lo controla el grabador cuadro a cuadro.
const now = () => (typeof window.__vt === 'number' ? window.__vt : performance.now());
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ease = (t) => 1 - Math.pow(1 - t, 3);

// Videos que no existen todavía → se ocultan y queda la imagen de respaldo.
$$('video').forEach((v) => {
  v.addEventListener('error', () => v.classList.add('missing'), true);
  v.addEventListener('loadeddata', () => v.classList.add('ready'));
  if (v.hasAttribute('data-auto') && !window.__rec) v.play().catch(() => {});
});
const style = document.createElement('style');
style.textContent = 'video.missing{display:none}';
document.head.appendChild(style);

// Nav sólida al bajar
const nav = $('#nav');
const onScroll = () => {
  nav.classList.toggle('solid', scrollY > 60);
  scrub();
};
addEventListener('scroll', onScroll, {passive: true});

// Contadores del hero
const counters = $$('[data-count]');
let countStart = null;
const tickCounters = () => {
  if (countStart === null) countStart = now() + 900;
  const p = Math.min(1, Math.max(0, (now() - countStart) / 1600));
  counters.forEach((c) => (c.textContent = Math.round(ease(p) * +c.dataset.count)));
  if (p < 1) requestAnimationFrame(tickCounters);
};
requestAnimationFrame(tickCounters);

// Sección "Del bosque a tu mesa": el scroll mueve el video y los pasos
const origin = $('#origen');
const ov = $('#originVideo');
const steps = $$('.step');
function scrub() {
  const r = origin.getBoundingClientRect();
  const total = origin.offsetHeight - innerHeight;
  const p = Math.min(1, Math.max(0, -r.top / total));
  origin.style.setProperty('--p', p.toFixed(4));
  steps.forEach((s, i) => s.classList.toggle('on', p > i * 0.3 + 0.04));
  if (ov.duration && !ov.classList.contains('missing')) {
    const t = Math.max(0.02, p * (ov.duration - 0.05));
    if (Math.abs(ov.currentTime - t) > 0.01) ov.currentTime = t;
  }
}
scrub();

// Aparición al entrar en pantalla
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), {threshold: 0.12});
$$('.reveal').forEach((el) => io.observe(el));

// Filtros
$$('.chip').forEach((b) =>
  b.addEventListener('click', () => {
    $$('.chip').forEach((x) => x.classList.toggle('is-on', x === b));
    const f = b.dataset.filter;
    $$('.card').forEach((c) => c.classList.toggle('hide', f !== 'todo' && c.dataset.cat !== f));
  })
);

// Ficha de producto
const DATA = {
  platos: {t: 'Set de platos Ola', cat: 'Restaurantes', price: 18, d: 'Torneados en una sola pieza de bambú Moso. Livianos, resistentes y aptos para lavavajillas.', spin: true},
  cubiertos: {t: 'Cubiertos Raíz', cat: 'Restaurantes', price: 9, d: 'Juego de tenedor, cuchillo, cuchara y palitos. Acabado suave al tacto.'},
  bandeja: {t: 'Bandeja Alba', cat: 'Hoteles', price: 64, d: 'Bandeja de room service con asas, grabable con el logo de tu hotel.'},
  amenities: {t: 'Amenities Brote', cat: 'Hoteles', price: 4, d: 'Cepillo, peine y jabonera de bambú en caja de cartón reciclado.'},
};
const sheet = $('#sheet');
const spin = $('#spin');
let cur = DATA.platos;
let qty = 24;
const total = $('#total');
const fmt = (n) => 'S/ ' + n.toLocaleString('es-PE');
const engrave = $('.engrave');
engrave.addEventListener('click', () => { engrave.classList.toggle('on'); render(true); });
const render = (bump) => {
  $('#qty').textContent = qty;
  total.textContent = fmt(qty * (cur.price + (engrave.classList.contains('on') ? 2 : 0)));
  if (bump) { total.classList.remove('tick'); void total.offsetWidth; total.classList.add('tick'); }
};
function openSheet(id) {
  cur = DATA[id];
  qty = 24;
  $('#sheetTitle').textContent = cur.t;
  $('.sheet-info .eyebrow').textContent = cur.cat;
  $('.sheet-desc').textContent = cur.d;
  $('#sheetImg').src = `assets/${id}.jpg`;
  spin.style.visibility = cur.spin ? 'visible' : 'hidden';
  $('.badge360').style.display = cur.spin ? '' : 'none';
  $('#add').classList.remove('done');
  engrave.classList.remove('on');
  sheet.dataset.f = 'natural';
  $$('.finish').forEach((f) => f.classList.toggle('is-on', f.dataset.f === 'natural'));
  render();
  spin.dataset.t0 = now();
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  if (!window.__rec) spin.play().catch(() => {});
}
const closeSheet = () => { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); spin.pause(); };
$$('.card').forEach((c) => c.addEventListener('click', () => openSheet(c.dataset.id)));
$$('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
addEventListener('keydown', (e) => e.key === 'Escape' && closeSheet());
$$('.finish').forEach((f) =>
  f.addEventListener('click', () => {
    $$('.finish').forEach((x) => x.classList.toggle('is-on', x === f));
    sheet.dataset.f = f.dataset.f;
  })
);
$('#plus').addEventListener('click', () => { qty += 12; render(true); });
$('#minus').addEventListener('click', () => { qty = Math.max(12, qty - 12); render(true); });

let count = 0;
$('#add').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  btn.classList.add('done');
  // punto que vuela al carrito
  const a = btn.getBoundingClientRect();
  const b = $('#cart b').getBoundingClientRect();
  const dot = document.createElement('i');
  dot.className = 'fly';
  document.body.appendChild(dot);
  dot.animate(
    [
      {transform: `translate(${a.left + a.width / 2}px, ${a.top}px) scale(1)`},
      {transform: `translate(${(a.left + b.left) / 2}px, ${Math.min(a.top, b.top) - 160}px) scale(1.4)`, offset: 0.5},
      {transform: `translate(${b.left + 6}px, ${b.top + 6}px) scale(.6)`},
    ],
    {duration: 800, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards'}
  ).onfinish = () => {
    dot.remove();
    count += qty;
    $('#cartCount').textContent = count;
    const cart = $('#cart');
    cart.classList.remove('bump'); void cart.offsetWidth; cart.classList.add('bump');
  };
  const toast = $('#toast');
  toast.classList.add('show');
  const t0 = now();
  const hide = () => (now() - t0 > 2200 ? toast.classList.remove('show') : requestAnimationFrame(hide));
  requestAnimationFrame(hide);
});
