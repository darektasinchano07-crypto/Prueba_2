import * as C from '../data/content.js';
import { logoSVG } from './logo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2).replace(/\.00$/, ''));
const price = (n) => (n === 0 ? 'Cortesía' : money(n));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const BASE = import.meta.env.BASE_URL;
export const src = (name) => `${BASE}img/${name}.webp`;
export const img = (name, alt = '', eager = false) =>
  `<img src="${src(name)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" draggable="false" />`;

const stars = (n) =>
  `<span class="stars" aria-label="${n} de 5 estrellas">${'★'.repeat(n)}<span class="stars__off">${'★'.repeat(5 - n)}</span></span>`;

// Split a title into words wrapped for a masked rise animation.
const words = (t) =>
  esc(t)
    .split(' ')
    .map((w) => `<span class="w"><span>${w}</span></span>`)
    .join(' ');

export function renderAll() {
  $$('[data-logo]').forEach((el) => (el.innerHTML = logoSVG()));

  // photo placeholders declared in HTML
  $$('.ph[data-img]').forEach((el) => (el.innerHTML = img(el.dataset.img, '', el.hasAttribute('data-eager'))));

  // hero
  $('[data-hero-eyebrow]').textContent = C.hero.eyebrow;
  $('[data-hero-title]').innerHTML = C.hero.title.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('');
  $('[data-hero-lead]').textContent = C.hero.lead;
  $('[data-hero-cta]').textContent = C.hero.cta;
  $('[data-hero-hint]').textContent = C.hero.scrollHint;

  const d = C.chapters.doors;
  $('.intro__inside').innerHTML = `<p class="eyebrow">${esc(d.eyebrow)}</p><h2 class="h1">${words(d.title)}</h2><p class="lead">${esc(d.body)}</p>`;

  // chapter covers
  $$('.chapter[data-chapter]').forEach((sec) => {
    const ch = C.chapters[sec.dataset.chapter];
    sec.innerHTML = `<div class="chapter__stage">
        <div class="chapter__media"><div class="ph">${img(ch.img, '')}</div></div>
        <div class="chapter__shade"></div>
        <div class="chapter__copy">
          <span class="chapter__index" aria-hidden="true">${ch.index}</span>
          <p class="eyebrow">${esc(ch.eyebrow)}</p>
          <h2 class="chapter__title">${words(ch.title)}</h2>
          <p class="lead">${esc(ch.body)}</p>
        </div>
      </div>`;
  });

  // la barra
  $('.barra__track').innerHTML = C.signature
    .map(
      (s, i) => `<article class="drink" data-cursor="${esc(s.cat)}">
        <div class="drink__img">${img(s.img, s.name)}</div>
        <div class="drink__meta"><span class="drink__n">${String(i + 1).padStart(2, '0')}</span><span class="drink__cat">${esc(s.cat)}</span></div>
        <h3 class="drink__name">${esc(s.name)}</h3>
        <span class="drink__price">${money(s.price)}</span>
      </article>`
    )
    .join('');
  $('.barra__total').textContent = String(C.signature.length).padStart(2, '0');

  // café menu tabs
  $('.menu__tabs').innerHTML = C.cafeMenu
    .map(
      (c, i) =>
        `<button role="tab" id="tab-${c.id}" aria-selected="${i === 0}" aria-controls="menu-panel" data-tab="${c.id}" class="menu__tab${i === 0 ? ' is-on' : ''}"><span class="menu__tab-n">0${i + 1}</span>${esc(c.label)}</button>`
    )
    .join('');
  $('.menu__panel').id = 'menu-panel';

  // classes
  $('.class-list').innerHTML = C.classTypes
    .map(
      (c, i) => `<li class="class-item" data-peek="${src(c.img)}" data-reveal>
        <span class="class-item__n">0${i + 1}</span>
        <span class="class-item__thumb">${img(c.img, '')}</span>
        <h3 class="class-item__name">${esc(c.name)}</h3>
        <p class="class-item__desc">${esc(c.desc)}</p>
        <span class="class-item__dur">${c.duration} min</span>
      </li>`
    )
    .join('');

  // sauna
  $('.benefits').innerHTML = C.saunaBenefits
    .map((b) => `<div class="benefit" data-reveal><span class="benefit__k">${esc(b.k)}</span><h3>${esc(b.t)}</h3><p>${esc(b.d)}</p></div>`)
    .join('');
  $('.sauna__sessions').innerHTML = rows(C.saunaSessions, 'Sauna');

  // spa
  $('.spa__rows').innerHTML = rows(C.spaTreatments, 'Spa');

  // massages
  $('.mcards').innerHTML = C.massages
    .map(
      (m, i) => `<article class="mcard" data-reveal>
        <div class="mcard__img">${img(m.img, '')}<span class="mcard__n">0${i + 1}</span></div>
        <h3 class="mcard__name">${esc(m.name)}</h3>
        <p class="mcard__desc">${esc(m.desc)}</p>
        <div class="mcard__foot">
          <div class="seg" role="group" aria-label="Duración de ${esc(m.name)}">
            ${m.durations
              .map(
                ([d, p], j) =>
                  `<button class="seg__opt${j === 0 ? ' is-on' : ''}" aria-pressed="${j === 0}" data-price="${p}" data-dur="${d}">${d}</button>`
              )
              .join('')}
          </div>
          <span class="mcard__price">${money(m.durations[0][1])}</span>
        </div>
        <button class="mcard__book link-arrow" data-book="Masaje · ${esc(m.name)}" data-cursor="Reservar">Reservar</button>
      </article>`
    )
    .join('');

  // plans
  $('.plans__grid').innerHTML = C.memberships
    .map(
      (p) => `<article class="plan${p.recommended ? ' plan--rec' : ''}" data-reveal>
        ${p.recommended ? '<span class="plan__badge">Recomendada</span>' : ''}
        <h3 class="plan__name">${esc(p.name)}</h3>
        <p class="plan__pitch">${esc(p.pitch)}</p>
        <div class="plan__price"><span class="plan__cur">$</span><span class="plan__num" data-month="${p.price}">${p.price}</span><span class="plan__per">/mes</span></div>
        <p class="plan__bill" data-bill>Facturación mensual · sin permanencia</p>
        <ul class="plan__list">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <button class="btn ${p.recommended ? 'btn--light' : 'btn--dark'} btn--block" data-book="Membresía ${esc(p.name)}" data-cursor="Elegir">Elegir ${esc(p.name)}</button>
      </article>`
    )
    .join('');
  $('.passes').innerHTML =
    `<p class="passes__title">¿Sin membresía?</p>` +
    C.passes
      .map((p) => `<div class="pass"><span class="pass__name">${esc(p.name)}</span><span class="pass__price">${money(p.price)}</span><span class="pass__note">${esc(p.note)}</span></div>`)
      .join('');

  // reviews
  $('.reviews__track').innerHTML = C.reviews
    .map(
      (r, i) => `<figure class="review${i === 0 ? ' is-on' : ''}" data-i="${i}" aria-hidden="${i !== 0}">
        ${stars(r.stars)}
        <blockquote class="review__text">“${esc(r.text)}”</blockquote>
        <figcaption><strong>${esc(r.name)}</strong><span>${esc(r.role)}</span></figcaption>
      </figure>`
    )
    .join('');
  $('.reviews__dots').innerHTML = C.reviews
    .map((_, i) => `<button class="dot${i === 0 ? ' is-on' : ''}" data-dot="${i}" aria-label="Reseña ${i + 1}"><i></i></button>`)
    .join('');

  // faq
  $('.faq__list').innerHTML = C.faq
    .map(
      (f, i) => `<div class="qa">
        <h4><button class="qa__q" aria-expanded="false" aria-controls="qa-${i}" id="qa-b-${i}">${esc(f.q)}<span class="qa__icon" aria-hidden="true"></span></button></h4>
        <div class="qa__a" id="qa-${i}" role="region" aria-labelledby="qa-b-${i}"><p>${esc(f.a)}</p></div>
      </div>`
    )
    .join('');

  // visit
  $('.visit__addr').innerHTML = `<strong>${esc(C.brand.address)}</strong><span>${esc(C.brand.addressNote)}</span>
    <span class="visit__contact"><a href="tel:${C.brand.phone.replace(/[^+\d]/g, '')}">${esc(C.brand.phone)}</a> · <a href="mailto:${C.brand.email}">${esc(C.brand.email)}</a></span>`;
  $('.visit__hours').innerHTML = C.brand.hours.map((h) => `<div><dt>${esc(h.days)}</dt><dd>${esc(h.time)}</dd></div>`).join('');
  $('.map').innerHTML = mapSVG();

  // footer
  $('[data-nl-title]').textContent = C.footer.newsletterTitle;
  $('[data-nl-body]').textContent = C.footer.newsletterBody;
  $('.footer__cols').innerHTML = `
    <div><h4>Club</h4><a href="#cafe">Café Toti</a><a href="#pilates">Pilates</a><a href="#sauna">Sauna</a><a href="#spa">Spa</a><a href="#masajes">Masajes</a></div>
    <div><h4>Visita</h4><a href="#horario">Horario de clases</a><a href="#membresias">Membresías</a><a href="#visita">Cómo llegar</a><button class="linklike" data-book>Reservar</button></div>
    <div><h4>Social</h4>${C.brand.socials.map((s) => `<a href="${s.href}">${esc(s.label)}</a>`).join('')}</div>`;
  $('.footer__legal').innerHTML = `<span>© 2026 ${C.brand.name} Wellness Club · ${esc(C.brand.tagline)}</span><span>${esc(C.footer.legal)} Fotografía: Unsplash (licencia libre).</span>`;

  // mobile nav
  $('.mnav nav').innerHTML =
    $$('.nav__links a')
      .map((a) => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`)
      .join('') + `<button class="btn btn--dark" data-book>Reservar</button>`;
}

function rows(list, kind) {
  return list
    .map(
      (r) => `<div class="row" data-reveal>
        <span class="row__thumb">${img(r.img, '')}</span>
        <h3 class="row__name">${esc(r.name)}</h3>
        <p class="row__desc">${esc(r.desc)}</p>
        <span class="row__dur">${esc(r.duration)}</span>
        <span class="row__price">${money(r.price)}</span>
        <button class="row__book" data-book="${kind} · ${esc(r.name)}" aria-label="Reservar ${esc(r.name)}" data-cursor="Reservar">+</button>
      </div>`
    )
    .join('');
}

export function renderMenuPanel(id) {
  const c = C.cafeMenu.find((x) => x.id === id);
  return `<div class="menu__stage">
      <figure class="menu__photo">
        <div class="menu__frame">
          <img class="menu__img is-on" src="${src(c.cover)}" alt="" decoding="async" />
          <img class="menu__img" alt="" decoding="async" />
        </div>
        <figcaption class="menu__cap"><span class="menu__cap-name">${esc(c.featured.name)}</span><span class="menu__cap-price">${money(c.featured.price)}</span></figcaption>
      </figure>
      <div class="menu__side">
        <div class="menu__intro">
          <p>${esc(c.intro)}</p>
          <p class="menu__featured"><span class="eyebrow">${esc(c.featured.note)}</span> ${esc(c.featured.name)}</p>
        </div>
        <ul class="menu__items">${c.items
          .map(
            (it) => `<li class="mi" tabindex="0" data-img="${src(it.img || c.cover)}" data-name="${esc(it.name)}" data-price="${price(it.price)}">
            <span class="mi__thumb">${img(it.img || c.cover, '')}</span>
            <div class="mi__body">
              <div class="mi__top"><span class="mi__name">${esc(it.name)}</span><span class="mi__lead" aria-hidden="true"></span><span class="mi__price">${price(it.price)}</span></div>
              <p class="mi__desc">${esc(it.desc)}${(it.tags || []).map((t) => ` <em class="tag">${esc(t)}</em>`).join('')}</p>
            </div>
          </li>`
          )
          .join('')}</ul>
      </div>
    </div>`;
}

function mapSVG() {
  // Abstract map of South Beach: ocean on the right, Collins Ave, pin.
  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="260" fill="#e9e4dc"/>
    <path d="M300 0C286 70 312 140 296 260H400V0Z" fill="#cdd3c8"/>
    <path d="M300 0C286 70 312 140 296 260" fill="none" stroke="#f4f1ec" stroke-width="10"/>
    <g stroke="#f7f5f1" stroke-width="6" fill="none">
      <path d="M0 40H300M0 92H296M0 146H302M0 200H298"/>
      <path d="M70 0V260M150 0V260"/>
    </g>
    <path d="M232 0C226 80 240 170 230 260" stroke="#fff" stroke-width="12" fill="none"/>
    <text x="238" y="30" transform="rotate(86 238 30)" font-size="9" fill="#77716a" letter-spacing="3" font-family="Jost Variable, sans-serif">COLLINS AVE</text>
    <text x="318" y="210" font-size="9" fill="#5f6a5c" letter-spacing="3" font-family="Jost Variable, sans-serif">ATLÁNTICO</text>
    <text x="16" y="86" font-size="8" fill="#9a948c" letter-spacing="2" font-family="Jost Variable, sans-serif">11TH ST</text>
    <text x="16" y="140" font-size="8" fill="#9a948c" letter-spacing="2" font-family="Jost Variable, sans-serif">12TH ST</text>
    <g transform="translate(222 118)">
      <circle r="22" fill="#141414" opacity=".08"><animate attributeName="r" values="10;26;10" dur="3s" repeatCount="indefinite"/></circle>
      <circle r="9" fill="#141414"/><circle r="5.6" fill="#f4f1ec"/>
    </g>
  </svg>`;
}
