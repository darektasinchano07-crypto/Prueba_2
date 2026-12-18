/* Toti — scroll-scrubbed scenes and small interactions. No dependencies. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* Nav: solid after the hero, hides on scroll down, returns on scroll up */
  const nav = document.querySelector('[data-nav]');
  let lastY = scrollY;

  /* Scrub sections: --p goes 0 → 1 while the sticky child is pinned */
  const scrubs = [...document.querySelectorAll('[data-scrub]')];
  const progress = el => {
    const r = el.getBoundingClientRect();
    const span = r.height - innerHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  };

  /* Reformer scene */
  const reformer = document.querySelector('.reformer-scrub');
  const carriage = reformer?.querySelector('[data-carriage]');
  const springs = reformer ? [...reformer.querySelectorAll('[data-spring]')] : [];
  const steps = reformer ? [...reformer.querySelectorAll('[data-steps] li')] : [];
  const meter = reformer?.querySelector('[data-meter]');
  const coil = (x0, x1, y, turns) => {
    const len = x1 - x0, seg = len / (turns * 2);
    let d = `M${x0} ${y}`;
    for (let i = 1; i <= turns * 2; i++) d += ` L${(x0 + seg * i).toFixed(1)} ${y + (i % 2 ? -5 : 5)}`;
    return d + ` L${x1} ${y}`;
  };
  function drawReformer(p) {
    // The carriage goes out and back once per exercise, further as the class builds
    const phase = p * steps.length;
    const local = phase % 1;
    const reach = [110, 150, 230, 190, 70][Math.min(steps.length - 1, Math.floor(phase))] ?? 70;
    const x = 80 + Math.sin(local * Math.PI) * reach;
    carriage?.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    springs.forEach((s, i) => s.setAttribute('d', coil(54, x, 160 + i * 9, 9)));
    const active = Math.min(steps.length - 1, Math.floor(phase));
    steps.forEach((li, i) => li.classList.toggle('on', i === active));
    if (meter) meter.textContent = Math.round(p * 50);
  }

  /* Heat scene: temperature follows the ritual, colour follows the temperature */
  const heat = document.querySelector('.heat');
  const tempEl = heat?.querySelector('[data-temp]');
  const tempLabel = heat?.querySelector('[data-temp-label]');
  const ritual = [
    { at: 0, t: 24, label: 'Llegas de la clase' },
    { at: .2, t: 24, label: 'Entras en la sauna' },
    { at: .5, t: 85, label: 'Sauna finlandesa · 15 min' },
    { at: .62, t: 85, label: 'Sales al baño frío' },
    { at: .78, t: 10, label: 'Baño frío · 2 min' },
    { at: 1, t: 26, label: 'Tumbona junto a la ventana' }
  ];
  function drawHeat(p) {
    let i = 1;
    while (i < ritual.length - 1 && p > ritual[i].at) i++;
    const a = ritual[i - 1], b = ritual[i];
    const t = lerp(a.t, b.t, ease(clamp((p - a.at) / (b.at - a.at))));
    if (tempEl) tempEl.textContent = Math.round(t);
    if (tempLabel) tempLabel.textContent = b.label;
    heat.style.setProperty('--h', clamp((t - 10) / 75).toFixed(3));
  }

  /* Café track: horizontal distance to travel */
  const cafe = document.querySelector('[data-track]');
  const track = cafe?.querySelector('[data-track-inner]');
  const measureTrack = () => {
    if (!track) return;
    track.style.setProperty('--dist', Math.max(0, track.scrollWidth - innerWidth) + 'px');
  };

  /* Bowl list */
  const bowlItems = [...document.querySelectorAll('[data-bowl-list] li')];
  const drawBowl = p => bowlItems.forEach((li, i) => li.classList.toggle('on', p * 5.4 - i > .4));

  let frame = 0;
  function update() {
    frame = 0;
    const y = scrollY;
    if (nav) {
      nav.toggleAttribute('data-scrolled', y > 40);
      nav.toggleAttribute('data-hidden', y > innerHeight && y > lastY + 4);
      if (y < lastY - 4) nav.removeAttribute('data-hidden');
    }
    lastY = y;
    if (reduced.matches) return;
    for (const el of scrubs) {
      const p = progress(el);
      el.style.setProperty('--p', p.toFixed(4));
      if (el === reformer) drawReformer(p);
      else if (el === heat) drawHeat(p);
      else if (el.classList.contains('bowl')) drawBowl(p);
    }
  }
  const request = () => { if (!frame) frame = requestAnimationFrame(update); };

  function settle() {
    // Reduced motion: show every scene at its result
    if (!reduced.matches) return;
    scrubs.forEach(el => el.style.setProperty('--p', 1));
    drawReformer(.999);
    steps.forEach(li => li.classList.add('on'));
    if (heat) { heat.style.setProperty('--h', 1); if (tempEl) tempEl.textContent = 85; if (tempLabel) tempLabel.textContent = 'Sauna finlandesa · 15 min'; }
    bowlItems.forEach(li => li.classList.add('on'));
  }

  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => { measureTrack(); request(); });
  reduced.addEventListener?.('change', () => { settle(); request(); });
  document.fonts?.ready.then(() => { measureTrack(); request(); });
  measureTrack(); settle(); update();

  /* Reveal on entry */
  const revealTargets = document.querySelectorAll('.slide-in, .plan, .map, .choice__head, .class, .arrival__text, .route__copy, .pricing .ts-title, .hours, .plan-row, .booking__intro');
  revealTargets.forEach((el, i) => {
    if (!el.classList.contains('slide-in') && !el.matches('.plan, .map')) {
      el.setAttribute('data-reveal', '');
      if (el.matches('.class, .plan-row')) el.style.setProperty('--d', [...el.parentElement.children].indexOf(el));
    }
  });
  if ('IntersectionObserver' in window && !reduced.matches) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });
    revealTargets.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('in'));
  }

  /* Class filter */
  const classes = [...document.querySelectorAll('[data-classes] .class')];
  const empty = document.querySelector('[data-empty]');
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    const f = btn.dataset.filter;
    let k = 0;
    classes.forEach(c => {
      const show = f === 'all' || c.dataset.level === f;
      c.toggleAttribute('data-off', !show);
      c.classList.remove('enter');
      if (show) { c.classList.add('in'); void c.offsetWidth; c.style.setProperty('--k', k++); c.classList.add('enter'); }
    });
    if (empty) empty.hidden = k > 0;
  }));

  /* Billing toggle */
  document.querySelectorAll('[data-billing]').forEach(btn => btn.addEventListener('click', () => {
    const mode = btn.dataset.billing;
    document.querySelectorAll('[data-billing]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll('.plan-row').forEach(row => {
      const price = row.querySelector('[data-price]');
      const unit = row.querySelector('[data-unit]');
      const next = '$' + price.dataset[mode];
      if (price.textContent !== next) {
        price.textContent = next;
        price.classList.remove('flip'); void price.offsetWidth; price.classList.add('flip');
      }
      if (unit?.dataset[mode + 'Unit']) unit.textContent = unit.dataset[mode + 'Unit'];
    });
  }));

  /* Booking */
  const form = document.querySelector('[data-book]');
  if (form) {
    const schedule = {
      'Reformer Base': ['7:00', '12:15', '18:00'],
      'Toti Flow': ['6:00', '9:30', '17:00', '19:15'],
      'Jumpboard Burn': ['6:45', '18:30', '20:30'],
      'Stretch & Sauna': ['10:00', '16:00']
    };
    const weekend = new Set([0, 6]);
    const daysEl = form.querySelector('[data-days]');
    const timesEl = form.querySelector('[data-times]');
    const summary = form.querySelector('[data-summary]');
    const msg = form.querySelector('[data-msg]');
    const fmtDay = new Intl.DateTimeFormat('es-US', { weekday: 'short' });
    const fmtDate = new Intl.DateTimeFormat('es-US', { day: 'numeric', month: 'short' });
    const fmtLong = new Intl.DateTimeFormat('es-US', { weekday: 'long', day: 'numeric', month: 'long' });
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return d; });

    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const option = (name, value, html, checked) =>
      `<label><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span>${html}</span></label>`;

    function renderDays() {
      const cls = form.elements.clase.value;
      const onlyWeekend = cls === 'Stretch & Sauna';
      const current = form.elements.dia?.value;
      const valid = days.filter(d => !onlyWeekend || weekend.has(d.getDay()));
      const pick = valid.find(d => iso(d) === current) || valid[0];
      daysEl.innerHTML = valid.map(d => {
        const v = iso(d);
        const label = d.toDateString() === today.toDateString() ? 'Hoy' : fmtDay.format(d).replace('.', '');
        return option('dia', v, `${label}<small>${fmtDate.format(d)}</small>`, d === pick);
      }).join('');
    }
    function renderTimes() {
      const cls = form.elements.clase.value;
      const current = form.elements.hora?.value;
      const list = schedule[cls];
      const keep = list.includes(current) ? current : list[0];
      timesEl.innerHTML = list.map(t => option('hora', t, t, t === keep)).join('');
    }
    function renderSummary() {
      const cls = form.elements.clase.value;
      const d = new Date(form.elements.dia.value + 'T12:00:00');
      summary.textContent = `${cls} · ${fmtLong.format(d)} · ${form.elements.hora.value}`;
    }
    form.addEventListener('change', e => {
      if (e.target.name === 'clase') { renderDays(); renderTimes(); }
      if (e.target.name !== 'nombre' && e.target.name !== 'correo') renderSummary();
      msg.textContent = '';
    });
    form.addEventListener('input', e => { if (e.target.matches('.field input')) e.target.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [...form.querySelectorAll('.field input')].filter(i => !i.checkValidity());
      bad.forEach(i => i.setAttribute('aria-invalid', 'true'));
      if (bad.length) { msg.textContent = 'Falta tu nombre o un correo válido.'; bad[0].focus(); return; }
      msg.textContent = `Hecho, ${form.elements.nombre.value.trim().split(' ')[0]}. Esta es una web de ejemplo: no se ha enviado ninguna reserva.`;
    });
    renderDays(); renderTimes(); renderSummary();
  }
})();
