import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/hanken-grotesk';
import './styles/main.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { renderAll } from './ui/render.js';
import * as UI from './ui/interactions.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
const params = new URLSearchParams(location.search);

renderAll();
UI.initMenu();
const openBooking = UI.initBooking();
UI.initSchedule(openBooking);
UI.initReviews();
UI.initFaq();
UI.initToggles();
UI.initNewsletter();
UI.initCursor();
splitWords();

// ── Loader + world ──────────────────────────────────────────
const loader = $('.loader');
const pct = $('.loader__pct');
let progress = 0;
const setPct = (v) => {
  progress = Math.max(progress, v);
  pct.textContent = Math.round(progress * 100);
};

let world = null;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

async function boot() {
  const minTime = new Promise((r) => setTimeout(r, reduced ? 200 : 1400));
  setPct(0.08);
  await document.fonts.ready;
  setPct(0.2);
  if (hasWebGL() && params.get('nowebgl') === null) {
    try {
      const { createWorld } = await import('./world/world.js');
      setPct(0.35);
      world = createWorld($('.world'), { mobile, reduced });
      await world.warm((p) => setPct(0.35 + p * 0.6));
    } catch (e) {
      console.error(e);
      world = null;
    }
  }
  if (!world) document.documentElement.classList.add('no-webgl');
  await minTime;
  setPct(1);
  start();
}

function start() {
  const lenis = reduced ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  window.__lenis = lenis;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // anchors: [scrollY, cameraS]
  let anchors = [];
  function measure() {
    const vh = innerHeight;
    anchors = [];
    $$('[data-cam]').forEach((el) => {
      const top = el.getBoundingClientRect().top + scrollY;
      anchors.push([top, +el.dataset.cam]);
      if (el.dataset.camEnd) anchors.push([top + el.offsetHeight - vh, +el.dataset.camEnd]);
    });
    anchors.sort((a, b) => a[0] - b[0]);
  }
  function camAt(y) {
    if (!anchors.length) return 0;
    if (y <= anchors[0][0]) return anchors[0][1];
    for (let i = 0; i < anchors.length - 1; i++) {
      const [y0, s0] = anchors[i];
      const [y1, s1] = anchors[i + 1];
      if (y >= y0 && y <= y1) return y1 === y0 ? s1 : s0 + ((y - y0) / (y1 - y0)) * (s1 - s0);
    }
    return anchors[anchors.length - 1][1];
  }
  measure();
  ScrollTrigger.addEventListener('refresh', measure);

  const debugKey = params.get('key');
  if (world) {
    world.jump(debugKey !== null ? +debugKey : camAt(scrollY));
    world.start();
    addEventListener('resize', () => world.resize());
    if (!mobile)
      addEventListener('pointermove', (e) => world.pointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));
  }

  // rail + nav state
  const railItems = $$('.rail__list li');
  const railSecs = $$('[data-rail]');
  const railNow = $('.rail__now');
  const nav = $('.nav');
  const sheets = [...$$('.sheet'), $('.footer')];
  let lastY = 0;
  function onScroll() {
    const y = scrollY;
    if (world && debugKey === null) {
      const s = camAt(y);
      reduced ? world.jump(s) : world.setTarget(s);
    }
    nav.classList.toggle('is-solid', y > innerHeight * 0.6);
    nav.classList.toggle('is-hidden', y > lastY + 4 && y > innerHeight && !document.documentElement.classList.contains('menu-open'));
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
    let cur = -1;
    railSecs.forEach((s, i) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.55) cur = i;
    });
    railItems.forEach((li, i) => li.classList.toggle('is-on', i === cur));
    railNow.textContent = String(cur + 1).padStart(2, '0');
    document.documentElement.classList.toggle('past-hero', y > innerHeight * 0.4);
    const mid = innerHeight / 2;
    document.documentElement.classList.toggle(
      'over-sheet',
      sheets.some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < mid + 160 && r.bottom > mid - 160;
      })
    );
  }
  lenis ? lenis.on('scroll', onScroll) : addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // anchor links through Lenis
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const t = id === '#top' ? document.body : $(id);
    if (!t) return;
    e.preventDefault();
    closeMobileNav();
    lenis ? lenis.scrollTo(t, { duration: 2.2, easing: (x) => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView();
  });

  // mobile nav
  const burger = $('.nav__burger');
  const mnav = $('.mnav');
  function closeMobileNav() {
    document.documentElement.classList.remove('menu-open');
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
    document.documentElement.classList.add('menu-open');
    mnav.hidden = false;
    lenis?.stop();
    if (!reduced) gsap.from(mnav.querySelectorAll('a, .btn'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out' });
  });
  mnav.addEventListener('click', (e) => e.target.closest('[data-book]') && closeMobileNav());
  addEventListener('keydown', (e) => e.key === 'Escape' && !mnav.hidden && closeMobileNav());

  reveal(lenis);
  hideLoader();
  requestAnimationFrame(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}

function hideLoader() {
  document.documentElement.classList.add('is-ready');
  if (reduced) {
    loader.remove();
    return;
  }
  const tl = gsap.timeline({ onComplete: () => loader.remove() });
  tl.to('.loader__inner', { opacity: 0, y: -16, duration: 0.5, ease: 'power2.in' })
    .to('.loader__door--l', { xPercent: -100, duration: 1.3, ease: 'expo.inOut' }, '-=0.1')
    .to('.loader__door--r', { xPercent: 100, duration: 1.3, ease: 'expo.inOut' }, '<')
    .from('.hero__title .line > span', { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'expo.out' }, '-=0.55')
    .from('.hero .eyebrow, .hero .lead, .hero__actions, .hero__scroll', { opacity: 0, y: 18, duration: 1, stagger: 0.08, ease: 'power3.out' }, '-=1.0')
    .from('.nav', { opacity: 0, duration: 1.2, ease: 'power2.out' }, '<');
}

// ── Text + element reveals ──────────────────────────────────
function splitWords() {
  $$('.split').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });
}

function reveal() {
  if (reduced) return;
  $$('.scene__copy').forEach((copy) => {
    if (copy.closest('.hero')) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: copy, start: 'top 82%', toggleActions: 'play none none reverse' } });
    tl.from(copy.querySelectorAll('.w > span'), { yPercent: 115, duration: 1.1, stagger: 0.035, ease: 'expo.out' })
      .from(copy.querySelectorAll('.eyebrow, .lead'), { opacity: 0, y: 16, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=0.9')
      .from(copy.querySelectorAll('.chapter__index'), { opacity: 0, yPercent: 30, duration: 1.4, ease: 'expo.out' }, 0);
  });
  $$('.sheet__head').forEach((h) =>
    gsap.from(h.children, { scrollTrigger: { trigger: h, start: 'top 85%' }, opacity: 0, y: 26, duration: 1, stagger: 0.08, ease: 'power3.out' })
  );
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', overwrite: true }),
  });
  // sheets lift in over the scene
  $$('.sheet').forEach((s) =>
    gsap.fromTo(s, { '--lift': '6vh' }, { '--lift': '0vh', ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 40%', scrub: true } })
  );
  // travel words drift
  $$('.travel__word').forEach((w) =>
    gsap.fromTo(w, { xPercent: 18, opacity: 0 }, { xPercent: -18, opacity: 1, ease: 'none', scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
  );
  // sauna thermometer
  const deg = $('.sauna__deg');
  const o = { v: 24 };
  gsap.to(o, {
    v: 85,
    ease: 'none',
    scrollTrigger: { trigger: '.sauna', start: 'top 80%', end: 'center center', scrub: true },
    onUpdate: () => (deg.textContent = Math.round(o.v)),
  });
  // hero copy fades as the doors approach
  gsap.to('.hero__copy, .hero__scroll', { opacity: 0, y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });
}

boot();
