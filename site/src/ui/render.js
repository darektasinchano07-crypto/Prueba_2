import * as C from '../data/content.js';
import { logoSVG } from './logo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2).replace(/\.00$/, ''));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Line illustrations for the menu (single-stroke, drawn on tab change).
const ILL = {
  cup: `<path d="M22 52h60v14a26 26 0 0 1-26 26h-8a26 26 0 0 1-26-26Z"/><path d="M82 58h6a9 9 0 0 1 0 18h-8"/><path d="M14 100h80"/><path d="M42 40c-4-6 4-10 0-16M54 40c-4-6 4-10 0-16"/>`,
  glass: `<path d="M30 26h48l-6 78H36Z"/><path d="M33 58h42"/><path d="M42 66l6 6 8-4 8 6"/><path d="M60 26 70 6"/><path d="M38 80h32"/>`,
  pot: `<path d="M26 54a28 22 0 0 0 56 0Z"/><path d="M26 54h56"/><path d="M82 60c10 0 14-8 18-14"/><path d="M26 62c-8 0-10-6-12-10"/><path d="M48 46a6 4 0 0 1 12 0"/><path d="M30 98h48"/><path d="M54 30c-3-5 3-8 0-13"/>`,
  croissant: `<path d="M12 74c10-28 30-40 42-40s32 12 42 40c-8 6-18 4-22-2-6 6-14 8-20 8s-14-2-20-8c-4 6-14 8-22 2Z"/><path d="M34 46c4 10 6 20 6 34M74 46c-4 10-6 20-6 34M54 34v46"/>`,
  bowl: `<path d="M14 58h80a40 34 0 0 1-80 0Z"/><path d="M40 92h28"/><circle cx="36" cy="50" r="7"/><circle cx="54" cy="46" r="8"/><circle cx="72" cy="50" r="6"/><path d="M84 52c4-8 10-12 16-12"/>`,
};

const stars = (n) =>
  `<span class="stars" aria-label="${n} de 5 estrellas">${'★'.repeat(n)}<span class="stars__off">${'★'.repeat(5 - n)}</span></span>`;

export function renderAll() {
  $$('[data-logo]').forEach((el) => (el.innerHTML = logoSVG()));

  // hero
  $('[data-hero-eyebrow]').textContent = C.hero.eyebrow;
  $('[data-hero-title]').innerHTML = C.hero.title.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('');
  $('[data-hero-lead]').textContent = C.hero.lead;
  $('[data-hero-cta]').textContent = C.hero.cta;
  $('[data-hero-hint]').textContent = C.hero.scrollHint;

  // chapters
  $$('[data-chapter]').forEach((sec) => {
    const ch = C.chapters[sec.dataset.chapter];
    const target = sec.querySelector('.scene__copy') || sec;
    if (sec.classList.contains('chapter')) {
      sec.innerHTML = `<div class="scene__copy">
        <span class="chapter__index" aria-hidden="true">${ch.index}</span>
        <p class="eyebrow">${esc(ch.eyebrow)}</p>
        <h2 class="display chapter__title split">${esc(ch.title)}</h2>
        <p class="lead">${esc(ch.body)}</p>
      </div>`;
    } else {
      target.innerHTML = `<p class="eyebrow">${esc(ch.eyebrow)}</p><h2 class="display chapter__title split">${esc(ch.title)}</h2><p class="lead">${esc(ch.body)}</p>`;
    }
  });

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
      (c, i) => `<li class="class-item" data-reveal>
        <span class="class-item__n">0${i + 1}</span>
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
        <span class="mcard__n">0${i + 1}</span>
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
        <h3 class="plan__name display">${esc(p.name)}</h3>
        <p class="plan__pitch">${esc(p.pitch)}</p>
        <div class="plan__price"><span class="plan__cur">$</span><span class="plan__num" data-month="${p.price}">${p.price}</span><span class="plan__per">/mes</span></div>
        <p class="plan__bill" data-bill>Facturación mensual · sin permanencia</p>
        <ul class="plan__list">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <button class="btn ${p.recommended ? 'btn--gold' : 'btn--ghost'}" data-book="Membresía ${esc(p.name)}" data-cursor="Elegir">Elegir ${esc(p.name)}</button>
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
        <blockquote class="display review__text">“${esc(r.text)}”</blockquote>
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
  $('.footer__legal').innerHTML = `<span>© 2026 ${C.brand.name} Wellness Club · ${esc(C.brand.tagline)}</span><span>${esc(C.footer.legal)}</span>`;

  // mobile nav
  $('.mnav nav').innerHTML = $$('.nav__links a')
    .map((a) => `<a href="${a.getAttribute('href')}">${a.textContent}</a>`)
    .join('') + `<button class="btn btn--light" data-book>Reservar</button>`;

  // rail
  $('.rail__list').innerHTML = $$('[data-rail]')
    .map((s, i) => `<li data-rail-i="${i}"><a href="#${s.id}"><i></i><span>${esc(s.dataset.rail)}</span></a></li>`)
    .join('');
}

function rows(list, kind) {
  return list
    .map(
      (r) => `<div class="row" data-reveal>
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
  return `<div class="menu__feature">
      <svg class="menu__ill" viewBox="0 0 108 108" aria-hidden="true">${ILL[c.illustration]}</svg>
      <p class="menu__intro">${esc(c.intro)}</p>
      <div class="menu__featured"><span class="eyebrow">${esc(c.featured.note)}</span><strong class="display">${esc(c.featured.name)}</strong><span>${money(c.featured.price)}</span></div>
    </div>
    <ul class="menu__items">${c.items
      .map(
        (it) => `<li class="mi">
        <div class="mi__top"><span class="mi__name">${esc(it.name)}</span><span class="mi__lead" aria-hidden="true"></span><span class="mi__price">${money(it.price)}</span></div>
        <p class="mi__desc">${esc(it.desc)}${(it.tags || []).map((t) => ` <em class="tag">${esc(t)}</em>`).join('')}</p>
      </li>`
      )
      .join('')}</ul>`;
}

function mapSVG() {
  // Abstract map of South Beach: ocean on the right, Collins Ave, pin.
  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
    <rect width="400" height="260" fill="#e6dccd"/>
    <path d="M300 0C286 70 312 140 296 260H400V0Z" fill="#b9c3b4"/>
    <path d="M300 0C286 70 312 140 296 260" fill="none" stroke="#f3ede3" stroke-width="10"/>
    <g stroke="#f6f1e8" stroke-width="6" fill="none">
      <path d="M0 40H300M0 92H296M0 146H302M0 200H298"/>
      <path d="M70 0V260M150 0V260"/>
    </g>
    <path d="M232 0C226 80 240 170 230 260" stroke="#fffaf2" stroke-width="12" fill="none"/>
    <path d="M232 0C226 80 240 170 230 260" stroke="#c9a46a" stroke-width="1.5" stroke-dasharray="4 6" fill="none"/>
    <text x="238" y="30" transform="rotate(86 238 30)" font-size="10" fill="#7d7266" letter-spacing="2" font-family="Hanken Grotesk Variable, sans-serif">COLLINS AVE</text>
    <text x="318" y="210" font-size="10" fill="#5d6b5a" letter-spacing="3" font-family="Hanken Grotesk Variable, sans-serif">ATLÁNTICO</text>
    <text x="16" y="86" font-size="9" fill="#9b8f80" letter-spacing="2" font-family="Hanken Grotesk Variable, sans-serif">11TH ST</text>
    <text x="16" y="140" font-size="9" fill="#9b8f80" letter-spacing="2" font-family="Hanken Grotesk Variable, sans-serif">12TH ST</text>
    <g class="map__pin" transform="translate(222 118)">
      <circle r="22" fill="#c07a5a" opacity=".18"><animate attributeName="r" values="10;26;10" dur="3s" repeatCount="indefinite"/></circle>
      <path d="M-9 8V-4A9 9 0 0 1 9-4V8Z" fill="#1c1915"/>
      <path d="M-3.4 8A3.4 3.4 0 0 1 3.4 8Z" fill="#c9a46a"/>
    </g>
  </svg>`;
}
