/* ===== OUR PROPERTIES — add to the end of script.js (works on its own, safe if elements are missing) ===== */
(function () {
  'use strict';
  var sec = document.getElementById('stays');
  if (!sec) return;
  sec.classList.add('esc-js');

  var cards = Array.prototype.slice.call(sec.querySelectorAll('.esc-card'));
  var grid = sec.querySelector('#escGrid');
  var dots = Array.prototype.slice.call(sec.querySelectorAll('.esc__dots button'));
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. If a photo is missing, remove it so the painted vector scene shows (no broken-image icon) */
  Array.prototype.forEach.call(sec.querySelectorAll('.esc-photo'), function (img) {
    var drop = function () { if (img.parentNode) img.parentNode.removeChild(img); };
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) drop();
  });

  /* 2. Reveal cards when they scroll into view */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    cards.forEach(function (c) { io.observe(c); });
  } else { cards.forEach(function (c) { c.classList.add('is-in'); }); }

  /* 3. Soft light that follows the cursor (desktop only) */
  if (!reduce && window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        card.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* 4. Mobile carousel dots */
  if (grid && dots.length) {
    var setDot = function (i) { dots.forEach(function (d, n) { d.classList.toggle('is-on', n === i); }); };
    var tick = false;
    grid.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var max = grid.scrollWidth - grid.clientWidth;
        setDot(max > 0 && grid.scrollLeft > max / 2 ? 1 : 0);
      });
    }, { passive: true });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        if (cards[i]) grid.scrollTo({ left: cards[i].offsetLeft - grid.firstElementChild.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* 5. Tap to open / close details on touch & mobile (desktop uses hover + keyboard focus) */
  var touchMode = window.matchMedia ? matchMedia('(hover: none), (max-width: 760px)') : { matches: false };
  var setOpen = function (card, open) {
    card.classList.toggle('is-open', open);
    var t = card.querySelector('.esc-toggle');
    if (t) t.setAttribute('aria-expanded', String(open));
  };
  var closeAll = function (except) { cards.forEach(function (c) { if (c !== except) setOpen(c, false); }); };

  cards.forEach(function (card) {
    var t = card.querySelector('.esc-toggle');
    if (t) t.addEventListener('click', function (e) { e.stopPropagation(); closeAll(card); setOpen(card, !card.classList.contains('is-open')); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.esc-card')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  if (grid) grid.addEventListener('scroll', function () {
    var open = sec.querySelector('.esc-card.is-open');
    if (open) { var r = open.getBoundingClientRect(), g = grid.getBoundingClientRect(); if (r.left < g.left - 40 || r.right > g.right + 40) setOpen(open, false); }
  }, { passive: true });

  /* 6. Pre-select the stay in the enquiry form */
  var field = document.getElementById('stayField');
  Array.prototype.forEach.call(sec.querySelectorAll('[data-stay]'), function (el) {
    el.addEventListener('click', function (e) {
      var stay = el.getAttribute('data-stay');
      if (field && stay) field.value = stay;
      if (!el.classList.contains('esc-card') || e.target.closest('a,button')) return;
      if (touchMode.matches) {                       // mobile: card tap = show / hide details
        var open = !el.classList.contains('is-open');
        closeAll(el); setOpen(el, open);
      } else {                                       // desktop: card click = go to enquiry form
        var t = document.getElementById('contact');
        if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  });
})();