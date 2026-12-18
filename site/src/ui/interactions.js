import gsap from 'gsap';
import * as C from '../data/content.js';
import { renderMenuPanel, money } from './render.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Café menu ───────────────────────────────────────────────
export function initMenu() {
  const panel = $('.menu__panel');
  const tabs = $$('.menu__tab');
  const show = (id, first) => {
    tabs.forEach((t) => {
      const on = t.dataset.tab === id;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', 'tab-' + id);
    const swap = () => {
      panel.innerHTML = renderMenuPanel(id);
      bindPhoto(panel);
      if (reduced()) return;
      gsap.from(panel.querySelectorAll('.mi'), { y: 22, opacity: 0, duration: 0.7, stagger: 0.045, ease: 'power3.out' });
      gsap.fromTo(panel.querySelector('.menu__frame'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'expo.out' });
      gsap.fromTo(panel.querySelector('.menu__img.is-on'), { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
    };
    if (first || reduced()) swap();
    else gsap.to(panel, { opacity: 0, duration: 0.18, onComplete: () => (swap(), gsap.to(panel, { opacity: 1, duration: 0.25 })) });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.tab));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus();
      show(n.dataset.tab);
    });
  });
  show(C.cafeMenu[0].id, true);
}

// Hover / focus a menu item → crossfade the big photo to that product.
function bindPhoto(panel) {
  const imgs = [...panel.querySelectorAll('.menu__img')];
  const name = panel.querySelector('.menu__cap-name');
  const priceEl = panel.querySelector('.menu__cap-price');
  let cur = 0;
  let shown = imgs[0].getAttribute('src');
  const show = (li) => {
    const url = li.dataset.img;
    panel.querySelectorAll('.mi').forEach((m) => m.classList.toggle('is-active', m === li));
    name.textContent = li.dataset.name;
    priceEl.textContent = li.dataset.price;
    if (url === shown) return;
    shown = url;
    const next = imgs[1 - cur];
    const prev = imgs[cur];
    next.src = url;
    cur = 1 - cur;
    const go = () => {
      next.classList.add('is-on');
      prev.classList.remove('is-on');
      if (!reduced()) gsap.fromTo(next, { scale: 1.08 }, { scale: 1, duration: 1.2, ease: 'expo.out' });
    };
    if (next.complete) go();
    else next.onload = go;
  };
  panel.querySelectorAll('.mi').forEach((li) => {
    li.addEventListener('pointerenter', () => show(li));
    li.addEventListener('focus', () => show(li));
    li.addEventListener('click', () => show(li));
  });
}

// ── Floating image preview on the class list (desktop) ──────
export function initPeek() {
  const peek = $('.peek');
  if (!peek || !matchMedia('(hover: hover) and (pointer: fine)').matches || reduced()) return;
  const im = peek.querySelector('img');
  const xTo = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' });
  const yTo = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' });
  const rTo = gsap.quickTo(peek, 'rotation', { duration: 0.8, ease: 'power3' });
  let lx = 0;
  addEventListener('pointermove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
    rTo(gsap.utils.clamp(-8, 8, (e.clientX - lx) * 0.6));
    lx = e.clientX;
  });
  $$('[data-peek]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      im.src = el.dataset.peek;
      peek.classList.add('is-on');
    });
    el.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
  });
}

// ── Schedule ────────────────────────────────────────────────
export function initSchedule(openBooking) {
  const state = { type: 'all', level: 'all', day: (new Date().getDay() + 6) % 7 };
  const typeName = Object.fromEntries(C.classTypes.map((c) => [c.id, c.name]));
  const typeDur = Object.fromEntries(C.classTypes.map((c) => [c.id, c.duration]));
  const levelName = Object.fromEntries(C.levels.map((l) => [l.id, l.name]));

  const chip = (group, id, label, on) =>
    `<button class="chip${on ? ' is-on' : ''}" data-${group}="${id}" aria-pressed="${on}">${label}</button>`;
  $('[data-filter="type"]').innerHTML =
    chip('type', 'all', 'Todas', true) + C.classTypes.map((c) => chip('type', c.id, c.name.replace('Reformer ', ''), false)).join('');
  $('[data-filter="level"]').innerHTML =
    chip('level', 'all', 'Cualquier nivel', true) + C.levels.filter((l) => l.id !== 'todos').map((l) => chip('level', l.id, l.name, false)).join('');
  $('.sched__days').innerHTML = C.days
    .map((d, i) => `<button role="tab" class="sday${i === state.day ? ' is-on' : ''}" aria-selected="${i === state.day}" data-day="${i}">${d}</button>`)
    .join('');

  const grid = $('.sched__grid');
  const empty = $('.sched__empty');

  function match(c) {
    const okT = state.type === 'all' || c.type === state.type;
    const okL = state.level === 'all' || c.level === state.level || c.level === 'todos';
    return okT && okL;
  }

  function card(c) {
    const full = c.spots === 0;
    const dots = Array.from({ length: 6 }, (_, i) => `<i class="${i < Math.ceil(c.spots / 2) ? 'on' : ''}"></i>`).join('');
    const label = `${typeName[c.type]} · ${C.days[c.d]} ${c.time}`;
    return `<article class="slot${full ? ' slot--full' : ''}">
      <div class="slot__time">${c.time}<span>${typeDur[c.type]}′</span></div>
      <h4 class="slot__name">${typeName[c.type]}</h4>
      <p class="slot__meta">${C.instructors[c.who]} · ${levelName[c.level]}</p>
      <div class="slot__foot">
        <span class="slot__spots" title="${c.spots} plazas libres"><span class="spotdots">${dots}</span>${full ? 'Completa' : c.spots + (c.spots === 1 ? ' plaza' : ' plazas')}</span>
        <button class="slot__btn" data-slot-book="${label}" data-cursor="${full ? 'Esperar' : 'Reservar'}">${full ? 'Lista de espera' : 'Reservar'}</button>
      </div>
    </article>`;
  }

  function draw() {
    const items = C.schedule.filter(match);
    grid.innerHTML = C.days
      .map((d, i) => {
        const list = items.filter((c) => c.d === i);
        return `<div class="sched__col${i === state.day ? ' is-day' : ''}" data-col="${i}">
          <h4 class="sched__dname">${d}</h4>
          ${list.length ? list.map(card).join('') : '<p class="sched__none">—</p>'}
        </div>`;
      })
      .join('');
    empty.hidden = items.length > 0;
    if (!reduced()) gsap.from(grid.querySelectorAll('.slot'), { opacity: 0, y: 10, duration: 0.45, stagger: 0.012, ease: 'power2.out' });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-type],[data-level],[data-day],[data-slot-book]');
    if (!t) return;
    if (t.dataset.slotBook) return openBooking(t.dataset.slotBook);
    const key = t.dataset.type ? 'type' : t.dataset.level ? 'level' : 'day';
    state[key] = key === 'day' ? +t.dataset.day : t.dataset[key];
    const sel = key === 'day' ? '.sday' : `[data-${key}]`;
    $$(sel).forEach((b) => {
      const on = b === t;
      b.classList.toggle('is-on', on);
      b.setAttribute(key === 'day' ? 'aria-selected' : 'aria-pressed', on);
    });
    draw();
  });
  draw();
}

// ── Reviews carousel ────────────────────────────────────────
export function initReviews() {
  const slides = $$('.review');
  const dots = $$('.dot');
  let i = 0;
  let timer;
  const go = (n) => {
    const prev = slides[i];
    i = (n + slides.length) % slides.length;
    const next = slides[i];
    if (prev === next) return;
    prev.classList.remove('is-on');
    prev.setAttribute('aria-hidden', 'true');
    next.classList.add('is-on');
    next.setAttribute('aria-hidden', 'false');
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    if (!reduced()) gsap.fromTo(next.querySelectorAll('.review__text, figcaption, .stars'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out' });
    restart();
  };
  const restart = () => {
    clearInterval(timer);
    if (!reduced()) timer = setInterval(() => go(i + 1), 7000);
    dots.forEach((d, k) => d.classList.toggle('is-run', k === i && !reduced()));
  };
  $('[data-rev="prev"]').addEventListener('click', () => go(i - 1));
  $('[data-rev="next"]').addEventListener('click', () => go(i + 1));
  dots.forEach((d) => d.addEventListener('click', () => go(+d.dataset.dot)));
  // swipe
  const track = $('.reviews__track');
  let x0 = null;
  track.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  track.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  restart();
}

// ── FAQ accordion ───────────────────────────────────────────
export function initFaq() {
  $$('.qa__q').forEach((b) => {
    const a = document.getElementById(b.getAttribute('aria-controls'));
    a.style.height = '0px';
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open);
      b.closest('.qa').classList.toggle('is-open', !open);
      const h = a.scrollHeight;
      if (reduced()) a.style.height = open ? '0px' : 'auto';
      else gsap.fromTo(a, { height: open ? h : 0 }, { height: open ? 0 : h, duration: 0.5, ease: 'power3.inOut', onComplete: () => !open && (a.style.height = 'auto') });
    });
  });
}

// ── Massage durations + billing toggle ──────────────────────
export function initToggles() {
  document.addEventListener('click', (e) => {
    const s = e.target.closest('.seg__opt');
    if (!s) return;
    const card = s.closest('.mcard');
    card.querySelectorAll('.seg__opt').forEach((b) => {
      b.classList.toggle('is-on', b === s);
      b.setAttribute('aria-pressed', b === s);
    });
    const price = card.querySelector('.mcard__price');
    price.textContent = money(+s.dataset.price);
    const book = card.querySelector('.mcard__book');
    book.dataset.book = book.dataset.book.split(' (')[0] + ` (${s.dataset.dur})`;
    if (!reduced()) gsap.fromTo(price, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 });
  });

  $$('[data-billing]').forEach((b) =>
    b.addEventListener('click', () => {
      const year = b.dataset.billing === 'year';
      $$('[data-billing]').forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-pressed', x === b);
      });
      $$('.plan__num').forEach((n) => {
        const m = +n.dataset.month;
        const to = year ? Math.round((m * 10) / 12) : m;
        const o = { v: +n.textContent };
        if (reduced()) n.textContent = to;
        else gsap.to(o, { v: to, duration: 0.6, ease: 'power2.out', onUpdate: () => (n.textContent = Math.round(o.v)) });
        n.closest('.plan').querySelector('[data-bill]').textContent = year
          ? `Pago anual de $${m * 10} · ahorras $${m * 2}`
          : 'Facturación mensual · sin permanencia';
      });
    })
  );
}

// ── Booking drawer (demo, no backend) ───────────────────────
export function initBooking() {
  const drawer = $('.drawer');
  const body = $('.drawer__body');
  let lastFocus = null;
  const services = [
    'Primera visita · Reformer Signature',
    ...C.classTypes.map((c) => 'Clase · ' + c.name),
    ...C.saunaSessions.map((s) => 'Sauna · ' + s.name),
    ...C.spaTreatments.map((s) => 'Spa · ' + s.name),
    ...C.massages.map((m) => 'Masaje · ' + m.name),
    ...C.memberships.map((m) => 'Membresía ' + m.name),
  ];

  function form(pre) {
    const opts = (pre && !services.includes(pre) ? [pre, ...services] : services)
      .map((s) => `<option${s === pre ? ' selected' : ''}>${s}</option>`)
      .join('');
    body.innerHTML = `
      <p class="eyebrow">Reserva</p>
      <h2 class="display h3" id="drawer-title">${pre && pre.includes('·') && /\d{2}:\d{2}/.test(pre) ? 'Reservar clase' : 'Reserva tu visita'}</h2>
      <form class="bform" novalidate>
        <label>Qué quieres reservar<select name="what">${opts}</select></label>
        <div class="bform__row">
          <label>Nombre<input name="name" autocomplete="name" required placeholder="Tu nombre"></label>
          <label>Teléfono<input name="tel" type="tel" autocomplete="tel" placeholder="+1 305…"></label>
        </div>
        <label>Correo<input name="email" type="email" autocomplete="email" required placeholder="tu@correo.com"></label>
        <label>Notas (opcional)<textarea name="notes" rows="2" placeholder="Lesiones, preferencias de terapeuta…"></textarea></label>
        <p class="bform__err" role="alert"></p>
        <button class="btn btn--dark btn--block" type="submit">Confirmar reserva</button>
        <p class="bform__small">Web demo: no se envía ningún dato.</p>
      </form>`;
    body.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const err = f.querySelector('.bform__err');
      if (!f.name.value.trim()) return (err.textContent = 'Dinos tu nombre para guardarte la plaza.'), f.name.focus();
      if (!/^\S+@\S+\.\S+$/.test(f.email.value)) return (err.textContent = 'Revisa el correo: falta algo.'), f.email.focus();
      const what = f.what.value;
      const first = f.name.value.trim().split(' ')[0];
      body.innerHTML = `<div class="bdone">
        <svg viewBox="0 0 96 144" class="bdone__arch"><path d="M4 140V48A44 44 0 0 1 92 48V140"/><path d="M30 140A18 18 0 0 1 66 140" class="sun"/></svg>
        <p class="eyebrow">Reserva de demostración</p>
        <h2 class="display h3" id="drawer-title">Hecho, ${first}.</h2>
        <p>${what}. Te enviaríamos la confirmación a <strong>${f.email.value}</strong>.</p>
        <button class="btn btn--ghost-dark" data-close>Volver a la web</button>
      </div>`;
      if (!reduced()) gsap.from(body.querySelector('.bdone__arch path'), { strokeDasharray: 400, strokeDashoffset: 400, duration: 1.6, ease: 'power2.inOut' });
      body.querySelector('[data-close]').focus();
    });
  }

  function open(pre) {
    lastFocus = document.activeElement;
    form(typeof pre === 'string' ? pre : '');
    drawer.hidden = false;
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    setTimeout(() => body.querySelector('select')?.focus(), 50);
    window.__lenis?.stop();
  }
  function close() {
    drawer.classList.remove('is-open');
    document.documentElement.classList.remove('is-locked');
    window.__lenis?.start();
    setTimeout(() => (drawer.hidden = true), reduced() ? 0 : 500);
    lastFocus?.focus();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (b) {
      e.preventDefault();
      open(b.dataset.book || '');
    }
    if (e.target.closest('[data-close]')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (drawer.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...drawer.querySelectorAll('button, input, select, textarea, a[href]')].filter((x) => !x.disabled);
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) (last.focus(), e.preventDefault());
      else if (!e.shiftKey && document.activeElement === last) (first.focus(), e.preventDefault());
    }
  });
  return open;
}

// ── Newsletter ──────────────────────────────────────────────
export function initNewsletter() {
  const f = $('.newsletter');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = f.querySelector('.newsletter__msg');
    if (!/^\S+@\S+\.\S+$/.test(f.email.value)) {
      msg.textContent = 'Ese correo no parece completo.';
      return;
    }
    msg.textContent = 'Apuntado. La próxima carta sale el primer lunes del mes (demo).';
    f.reset();
  });
}

// ── Custom cursor + magnetic buttons ────────────────────────
export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = $('.cursor');
  const ring = $('.cursor__ring');
  const label = $('.cursor__label');
  document.documentElement.classList.add('has-cursor');
  const p = { x: innerWidth / 2, y: innerHeight / 2 };
  const r = { x: p.x, y: p.y };
  const xDot = gsap.quickSetter('.cursor__dot', 'css');
  addEventListener('pointermove', (e) => {
    p.x = e.clientX;
    p.y = e.clientY;
    xDot({ x: p.x, y: p.y });
    el.classList.add('is-in');
  });
  document.addEventListener('pointerleave', () => el.classList.remove('is-in'));
  gsap.ticker.add(() => {
    r.x += (p.x - r.x) * 0.18;
    r.y += (p.y - r.y) * 0.18;
    ring.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) translate(-50%, -50%)`;
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, [data-cursor], input, select, textarea, label');
    el.classList.toggle('is-hover', !!t);
    const txt = t && t.dataset.cursor;
    label.textContent = txt || '';
    el.classList.toggle('has-label', !!txt);
  });
  if (reduced()) return;
  $$('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const rc = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - rc.left - rc.width / 2) * 0.18, y: (e.clientY - rc.top - rc.height / 2) * 0.3, duration: 0.4, ease: 'power3.out' });
    });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' }));
  });
}
