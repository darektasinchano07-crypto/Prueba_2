/* Toti — scroll scenes, schedule and booking. No dependencies. */
{
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const span = (p, a, b) => clamp((p - a) / (b - a));

  const nav = document.querySelector('[data-nav]');
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const parallax = [...document.querySelectorAll('[data-speed]')];
  const progress = el => {
    const r = el.getBoundingClientRect();
    const run = r.height - innerHeight;
    return run > 0 ? clamp(-r.top / run) : 0;
  };

  /* Sauna ritual: the temperature follows the visit, the light follows the temperature */
  const tempEl = document.querySelector('[data-temp]');
  const tempLabel = document.querySelector('[data-temp-label]');
  const ritual = [
    { at: 0, t: 24, label: 'Llegas de la clase' },
    { at: .15, t: 24, label: 'Entras en la sauna' },
    { at: .5, t: 85, label: 'Banco alto, 15 minutos' },
    { at: .6, t: 85, label: 'Sales al baño frío' },
    { at: .78, t: 10, label: 'Baño frío, 2 minutos' },
    { at: 1, t: 26, label: 'Tumbona y agua con menta' }
  ];
  function heat(el, p) {
    let i = 1;
    while (i < ritual.length - 1 && p > ritual[i].at) i++;
    const a = ritual[i - 1], b = ritual[i];
    const t = a.t + (b.t - a.t) * ease(span(p, a.at, b.at));
    tempEl.textContent = Math.round(t);
    tempLabel.textContent = b.label;
    el.style.setProperty('--h', ((t - 10) / 75).toFixed(3));
  }

  const draw = {
    entrance(el, p) {
      const walk = easeInOut(span(p, .05, .72));
      el.style.setProperty('--z', (1 + walk * 3.6).toFixed(3));
      el.style.setProperty('--out', (1 - span(p, 0, .18)).toFixed(3));
      el.style.setProperty('--in', ease(span(p, .38, .7)).toFixed(3));
      el.style.setProperty('--arr', ease(span(p, .72, .88)).toFixed(3));
    },
    arch(el, p) {
      el.style.setProperty('--a', (1 - easeInOut(span(p, .05, .7))).toFixed(3));
      el.style.setProperty('--c', ease(span(p, .68, .88)).toFixed(3));
    },
    heat(el, p) {
      el.style.setProperty('--p', p.toFixed(3));
      heat(el, p);
    }
  };

  let lastY = scrollY, frame = 0;
  function update() {
    frame = 0;
    const y = scrollY;
    nav.toggleAttribute('data-scrolled', y > 40);
    if (y > innerHeight && y > lastY + 6) nav.setAttribute('data-hidden', '');
    else if (y < lastY - 6 || y < innerHeight) nav.removeAttribute('data-hidden');
    lastY = y;
    if (reduced.matches) return;
    for (const el of scenes) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      draw[el.dataset.scene](el, progress(el));
    }
    for (const el of parallax) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) continue;
      const off = (r.top + r.height / 2 - innerHeight / 2) * +el.dataset.speed;
      el.style.setProperty('--py', off.toFixed(1) + 'px');
    }
  }
  const request = () => { if (!frame) frame = requestAnimationFrame(update); };
  function settle() {
    if (!reduced.matches) return;
    for (const el of scenes) draw[el.dataset.scene](el, el.dataset.scene === 'entrance' ? 0 : 1);
    heat(document.querySelector('.heat'), .5);
  }
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  reduced.addEventListener?.('change', () => { settle(); request(); });
  settle(); update();

  /* Reveal */
  const reveals = document.querySelectorAll('[data-reveal]');
  reveals.forEach(el => { if (el.matches('.plan')) el.style.setProperty('--d', [...el.parentElement.children].indexOf(el)); });
  if ('IntersectionObserver' in window && !reduced.matches) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px', threshold: .1 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  /* Schedule: a week of sample classes */
  const classes = {
    base: ['Reformer Base', 'Para empezar', 'Suave'],
    flow: ['Toti Flow', 'Secuencias continuas', 'Medio'],
    jump: ['Jumpboard Burn', 'Cardio en reformer', 'Intenso'],
    mat: ['Mat & Stretch', 'Sala de ventanales', 'Suave'],
    natal: ['Pre y posnatal', 'Con fisioterapeuta', 'Suave'],
    heat: ['Stretch & Sauna', 'Clase + 20 min de sauna', 'Suave']
  };
  const teachers = ['Camila', 'Valentina', 'Andrés', 'Sofía', 'Daniela', 'Mateo'];
  const weekday = [['6:00', 'flow'], ['7:00', 'base'], ['8:15', 'jump'], ['9:30', 'flow'], ['12:15', 'base'], ['17:00', 'flow'], ['18:00', 'base'], ['18:30', 'jump'], ['19:15', 'flow'], ['20:30', 'jump']];
  const plan = [
    [['8:30', 'mat'], ['10:00', 'heat'], ['11:15', 'flow'], ['16:00', 'heat']],
    weekday, [...weekday.slice(0, 5), ['10:45', 'natal'], ...weekday.slice(5)], weekday,
    [...weekday.slice(0, 5), ['10:45', 'natal'], ...weekday.slice(5)], weekday,
    [['7:30', 'flow'], ['8:30', 'mat'], ['9:30', 'jump'], ['10:00', 'heat'], ['11:15', 'base'], ['16:00', 'heat']]
  ];
  const seed = (d, i) => (d * 7 + i * 13 + 5) % 15;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmtDay = new Intl.DateTimeFormat('es-US', { weekday: 'short' });
  const fmtDate = new Intl.DateTimeFormat('es-US', { day: 'numeric', month: 'short' });
  const fmtLong = new Intl.DateTimeFormat('es-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return d; });
  const nowMin = today.getHours() * 60 + today.getMinutes();
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  const slotsFor = (d, di) => plan[d.getDay()].map(([time, key], i) => {
    const [name, sub, level] = classes[key];
    const left = seed(di + d.getDate(), i);
    const past = di === 0 && toMin(time) <= nowMin;
    return { id: `${iso(d)}-${time}`, date: d, time, name, sub, level, left, past, teacher: teachers[(i + d.getDay()) % teachers.length] };
  });

  const daysEl = document.querySelector('[data-days]');
  const table = document.querySelector('[data-timetable]');
  const select = document.querySelector('[data-class-select]');
  const picked = document.querySelector('[data-picked]');
  let current = 0;

  daysEl.innerHTML = days.map((d, i) => `<button type="button" role="tab" id="day-${i}" aria-selected="${i === 0}" data-day="${i}">${i === 0 ? 'Hoy' : fmtDay.format(d).replace('.', '')}<small>${fmtDate.format(d)}</small></button>`).join('');

  function renderDay(i) {
    current = i;
    daysEl.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    table.setAttribute('aria-labelledby', `day-${i}`);
    const slots = slotsFor(days[i], i);
    table.innerHTML = slots.map((s, k) => {
      const full = s.left === 0;
      const state = s.past ? 'Terminada' : full ? 'Completa' : s.left <= 3 ? `Quedan ${s.left}` : `${s.left} plazas`;
      return `<div class="slot" style="--k:${k}">
        <time>${s.time}</time>
        <p class="cls">${s.name}<small>${s.sub} · con ${s.teacher}</small></p>
        <p class="lvl">${s.level}</p>
        <p class="left${!s.past && !full && s.left <= 3 ? ' low' : ''}">${state}</p>
        ${s.past ? '<span></span>' : `<button type="button" data-book="${s.id}"${full ? ' disabled' : ''}>${full ? 'Completa' : 'Reservar'}</button>`}
      </div>`;
    }).join('');
  }
  daysEl.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) renderDay(+b.dataset.day); });
  daysEl.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (current + (e.key === 'ArrowRight' ? 1 : 6)) % 7;
    renderDay(n); daysEl.children[n].focus();
  });

  /* Booking select: every open class this week */
  const open = days.flatMap((d, i) => slotsFor(d, i)).filter(s => !s.past && s.left > 0);
  const label = s => `${s.name} · ${fmtLong.format(s.date)} · ${s.time}`;
  select.innerHTML = open.map(s => `<option value="${s.id}">${label(s)}</option>`).join('');
  const describe = () => { const s = open.find(o => o.id === select.value); picked.textContent = s ? `${s.name}, ${fmtLong.format(s.date)} a las ${s.time} con ${s.teacher}.` : 'Elige una clase.'; };
  select.addEventListener('change', describe);
  table.addEventListener('click', e => {
    const b = e.target.closest('[data-book]');
    if (!b || b.disabled) return;
    select.value = b.dataset.book; describe();
    document.getElementById('reservar').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    setTimeout(() => document.getElementById('nombre').focus({ preventScroll: true }), reduced.matches ? 0 : 700);
  });
  renderDay(0); describe();

  const form = document.querySelector('form[data-book]');
  const msg = form.querySelector('[data-msg]');
  form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('input')].filter(i => !i.checkValidity());
    bad.forEach(i => i.setAttribute('aria-invalid', 'true'));
    if (bad.length) { msg.textContent = 'Falta tu nombre o un correo válido.'; bad[0].focus(); return; }
    msg.textContent = `Gracias, ${form.elements.nombre.value.trim().split(' ')[0]}. Esto es una web de ejemplo: no se ha enviado ninguna reserva.`;
  });

  /* Billing toggle */
  document.querySelectorAll('[data-billing]').forEach(btn => btn.addEventListener('click', () => {
    const mode = btn.dataset.billing;
    document.querySelectorAll('[data-billing]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    document.querySelectorAll('[data-price]').forEach(p => {
      const next = '$' + p.dataset[mode];
      if (p.textContent !== next) { p.textContent = next; p.classList.remove('flip'); void p.offsetWidth; p.classList.add('flip'); }
    });
    document.querySelectorAll('[data-per]').forEach(p => { p.textContent = p.dataset[mode + 'Per']; });
  }));
}
