import '@fontsource-variable/jost';
import '@fontsource-variable/inter';
import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { renderAll } from './ui/render.js';
import * as UI from './ui/interactions.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
if (reduced) root.classList.add('rm');

renderAll();
UI.initMenu();
const openBooking = UI.initBooking();
UI.initSchedule(openBooking);
UI.initReviews();
UI.initFaq();
UI.initToggles();
UI.initNewsletter();
UI.initCursor();
UI.initPeek();

// ── Loader ──────────────────────────────────────────────────
const loader = $('.loader');
const pct = $('.loader__pct');
const bar = $('.loader__bar i');
let progress = 0;
const setPct = (v) => {
  progress = Math.max(progress, v);
  pct.textContent = Math.round(progress * 100);
  bar.style.transform = `scaleX(${progress})`;
};

const decode = (im) => (im.complete ? Promise.resolve() : new Promise((r) => ((im.onload = r), (im.onerror = r)))).then(() => im.decode?.().catch(() => {}));

async function boot() {
  const minTime = new Promise((r) => setTimeout(r, reduced ? 150 : 1300));
  setPct(0.06);
  const eager = $$('.intro img');
  let done = 0;
  const step = () => setPct(0.1 + (++done / (eager.length + 1)) * 0.85);
  await Promise.race([
    Promise.all([document.fonts.ready.then(step), ...eager.map((im) => decode(im).then(step))]),
    new Promise((r) => setTimeout(r, 6000)),
  ]);
  await minTime;
  setPct(1);
  start();
}

function start() {
  const lenis = reduced ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true });
  window.__lenis = lenis;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // nav + chapter indicator
  const nav = $('.nav');
  const intro = $('.intro');
  const railSecs = $$('[data-rail]');
  const railNow = $('.rail__now');
  const railName = $('.rail__name');
  const railFill = $('.rail__line i');
  let lastY = 0;
  let curRail = -2;
  function onScroll() {
    const y = scrollY;
    const introEnd = intro.offsetTop + intro.offsetHeight - innerHeight * 0.9;
    nav.classList.toggle('is-solid', y > introEnd);
    root.classList.toggle('past-intro', y > introEnd);
    const menuOpen = root.classList.contains('menu-open');
    if (y > lastY + 4 && y > innerHeight * 1.5 && !menuOpen) nav.classList.add('is-hidden');
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
    let cur = 0;
    railSecs.forEach((s, i) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.5) cur = i;
    });
    if (cur !== curRail) {
      curRail = cur;
      railNow.textContent = String(cur).padStart(2, '0');
      railName.textContent = railSecs[cur].dataset.rail;
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    railFill.style.transform = `scaleY(${max > 0 ? y / max : 0})`;
    root.classList.toggle('at-end', y > max - innerHeight * 1.2);
  }
  lenis ? lenis.on('scroll', onScroll) : addEventListener('scroll', onScroll, { passive: true });

  // anchor links through Lenis
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const t = id === '#top' ? document.body : $(id);
    if (!t) return;
    e.preventDefault();
    closeMobileNav();
    lenis ? lenis.scrollTo(t, { duration: 2, easing: (x) => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView();
  });

  // mobile nav
  const burger = $('.nav__burger');
  const mnav = $('.mnav');
  function closeMobileNav() {
    root.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
    if (!mnav.hidden) lenis?.start();
    mnav.hidden = true;
  }
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    if (!open) return closeMobileNav();
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Cerrar menú');
    root.classList.add('menu-open');
    mnav.hidden = false;
    lenis?.stop();
    if (!reduced) gsap.from(mnav.querySelectorAll('a, .btn'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out' });
  });
  mnav.addEventListener('click', (e) => e.target.closest('[data-book]') && closeMobileNav());
  addEventListener('keydown', (e) => e.key === 'Escape' && !mnav.hidden && closeMobileNav());

  motion();
  onScroll();
  hideLoader();
  requestAnimationFrame(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}

function hideLoader() {
  root.classList.add('is-ready');
  if (reduced) return loader.remove();
  const tl = gsap.timeline({ onComplete: () => loader.remove() });
  tl.to('.loader__logo, .loader__meta, .loader__bar', { opacity: 0, y: -14, duration: 0.5, stagger: 0.04, ease: 'power2.in' })
    .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.25, ease: 'expo.inOut' }, '-=0.15')
    .from('.intro__outside img', { scale: 1.3, duration: 2.2, ease: 'expo.out' }, '-=0.9')
    .from('.intro__logo', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out' }, '-=2.0')
    .from('.intro__title .line > span', { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'expo.out' }, '-=1.4')
    .from('.intro__brand .eyebrow, .intro__lead, .intro__actions, .intro__hint', { opacity: 0, y: 18, duration: 1, stagger: 0.08, ease: 'power3.out' }, '-=1.1')
    .from('.nav', { opacity: 0, duration: 1.2, ease: 'power2.out' }, '<');
}

// ── Scroll choreography ─────────────────────────────────────
const ARCH = (t, x, b = 0, r = 50) => `inset(${t}% ${x}% ${b}% ${x}% round ${r}vw ${r}vw 0vw 0vw)`;

function motion() {
  if (reduced) return;
  const mm = gsap.matchMedia();
  const isMobile = matchMedia('(max-width: 860px)').matches;

  // 1 · Facade → door opens → lobby
  const itl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.intro', start: 'top top', end: '+=240%', pin: '.intro__stage', scrub: 1, anticipatePin: 1 },
  });
  itl
    .to('.intro__hint', { opacity: 0, duration: 0.05 }, 0)
    .to('.intro__brand', { opacity: 0, y: -80, duration: 0.22 }, 0.02)
    .to('.intro__outside img', { scale: 1.18, duration: 0.3 }, 0)
    .fromTo('.intro__door', { clipPath: ARCH(100, 50) }, { clipPath: ARCH(isMobile ? 34 : 26, isMobile ? 30 : 39), duration: 0.28 }, 0.04)
    .to('.intro__door', { clipPath: ARCH(0, 0, 0, 0), duration: 0.46, ease: 'power2.inOut' }, 0.32)
    .fromTo('.intro__door img', { scale: 1.6 }, { scale: 1, duration: 0.74, ease: 'power1.out' }, 0.04)
    .to('.intro__outside img', { scale: 1.9, duration: 0.46, ease: 'power2.in' }, 0.32)
    .to('.intro__shade', { opacity: 1, duration: 0.3 }, 0.55)
    .from('.intro__inside .w > span', { yPercent: 115, duration: 0.16, stagger: 0.012, ease: 'power3.out' }, 0.62)
    .from('.intro__inside .eyebrow, .intro__inside .lead', { opacity: 0, y: 20, duration: 0.14, stagger: 0.04 }, 0.66)
    .to({}, { duration: 0.12 });

  // 2 · Chapter covers: an arched window grows until you're inside the room
  const chapterPin = (ch) => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: ch, start: 'top top', end: '+=140%', pin: ch.querySelector('.chapter__stage'), scrub: 1, anticipatePin: 1 },
    });
    tl.fromTo(ch.querySelector('.chapter__media'), { clipPath: ARCH(isMobile ? 22 : 14, isMobile ? 16 : 33) }, { clipPath: ARCH(0, 0, 0, 0), duration: 0.55, ease: 'power2.inOut' }, 0)
      .fromTo(ch.querySelector('.chapter__media img'), { scale: 1.45 }, { scale: 1, duration: 0.9, ease: 'power1.out' }, 0)
      .fromTo(ch.querySelector('.chapter__shade'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.35)
      .from(ch.querySelector('.chapter__index'), { yPercent: 60, opacity: 0, duration: 0.35, ease: 'power3.out' }, 0.38)
      .from(ch.querySelectorAll('.chapter__title .w > span'), { yPercent: 115, duration: 0.25, stagger: 0.015, ease: 'power3.out' }, 0.45)
      .from(ch.querySelectorAll('.chapter__copy .eyebrow, .chapter__copy .lead'), { opacity: 0, y: 24, duration: 0.2, stagger: 0.05 }, 0.5)
      .to({}, { duration: 0.15 });
    // entering from the previous section: the arch rises into view
    gsap.fromTo(ch.querySelector('.chapter__media'), { yPercent: 18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top top', scrub: true } });
  };

  const barraPin = () => {
    const track = $('.barra__track');
    const cards = $$('.drink');
    const now = $('.barra__now');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const htl = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.barra',
        start: 'top top',
        end: () => '+=' + dist(),
        pin: '.barra__pin',
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (st) => (now.textContent = String(Math.min(cards.length, 1 + Math.floor(st.progress * cards.length))).padStart(2, '0')),
      },
    });
    cards.forEach((c) => {
      gsap.fromTo(c.querySelector('img'), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: htl, start: 'left right', end: 'right left', scrub: true } });
    });

  };

  // Pins must be created in page order so each one accounts for the spacing of those above it.
  $$('.chapter, .barra').forEach((el) => (el.classList.contains('barra') ? barraPin() : chapterPin(el)));

  // 4 · Parallax photos
  $$('.collage .ph, .sauna__media .ph, .spa__media .ph, .closing__hero > .ph, .reviews__bg .ph').forEach((ph) => {
    const im = ph.querySelector('img');
    gsap.fromTo(im, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: ph, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  mm.add('(min-width: 861px)', () => {
    gsap.fromTo('.collage__b', { yPercent: 20 }, { yPercent: -20, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.collage__c', { yPercent: 40 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // 5 · Reveals
  $$('.sec-head, .barra__head, .sauna__body > .eyebrow').forEach((h) =>
    gsap.from(h.children.length ? h.children : h, { scrollTrigger: { trigger: h, start: 'top 85%' }, opacity: 0, y: 30, duration: 1.1, stagger: 0.08, ease: 'power3.out' })
  );
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: 'power3.out', overwrite: true }),
  });
  $$('.mcard__img, .spa__media, .sauna__media, .collage > div').forEach((el) =>
    gsap.fromTo(el, { clipPath: 'inset(18% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 45%', scrub: true } })
  );
  gsap.from('.closing__cta > *', { scrollTrigger: { trigger: '.closing__hero', start: 'top 60%' }, opacity: 0, y: 40, duration: 1.2, stagger: 0.1, ease: 'expo.out' });
  gsap.fromTo('.footer__mark', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top 80%', end: 'bottom bottom', scrub: true } });

  // sauna thermometer
  const deg = $('.sauna__deg');
  const o = { v: 24 };
  gsap.to(o, {
    v: 85,
    ease: 'none',
    scrollTrigger: { trigger: '.sauna', start: 'top 85%', end: 'center center', scrub: true },
    onUpdate: () => (deg.textContent = Math.round(o.v)),
  });
}

boot();
