(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  document.documentElement.classList.add('js');
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* Sticky navbar state */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeDrop(); } });
  window.matchMedia('(min-width:1025px)').addEventListener('change', e => e.matches && setMenu(false));

  /* Stays dropdown (click/keyboard; hover handled in CSS on desktop) */
  const drop = $('.dropdown'), dropBtn = $('.dropdown__btn');
  function closeDrop() { drop.classList.remove('is-open'); dropBtn.setAttribute('aria-expanded', 'false'); }
  dropBtn.addEventListener('click', () => {
    const open = drop.classList.toggle('is-open');
    dropBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => { if (!drop.contains(e.target)) closeDrop(); });
  $$('.dropdown__panel a').forEach(a => a.addEventListener('click', closeDrop));

  /* Scroll spy */
  const links = $$('.menu__link[href^="#"]');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const id = en.target.id === 'stays' ? 'stays' : en.target.id;
        links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + id));
        dropBtn.classList.toggle('is-active', id === 'stays');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'stays', 'experiences', 'about', 'gallery', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* Reveal on scroll */
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: .15 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('is-visible'));

  /* Property card -> preselect stay in form */
  $$('[data-stay]').forEach(c => c.addEventListener('click', () => { $('#stayField').value = c.dataset.stay; }));

  /* Enquiry form */
  const form = $('#enquiry'), msg = $('#formMsg');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email)) {
      msg.className = 'err'; msg.textContent = 'Please enter your name and a valid email.'; return;
    }
    msg.className = ''; msg.textContent = 'Sending…';
    try {
      // TODO: replace with your endpoint (Formspree, Netlify Forms, your API…)
      // const r = await fetch('/api/enquiry', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(d) });
      // if (!r.ok) throw new Error();
      await new Promise(r => setTimeout(r, 600));
      msg.textContent = 'Thank you! We will reply within a day.'; form.reset();
    } catch { msg.className = 'err'; msg.textContent = 'Something went wrong. Please try again.'; }
  });
})();