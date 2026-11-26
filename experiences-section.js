/* ===== EXPERIENCES — add to the end of script.js (safe if elements are missing) ===== */
(function () {
  'use strict';
  var sec = document.getElementById('experiences');
  var grid = document.getElementById('expGrid');
  if (!sec || !grid) return;
  sec.classList.add('exp-js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Missing photo? Remove it so the coloured placeholder shows (no broken-image icon) */
  Array.prototype.forEach.call(grid.querySelectorAll('.exp-media img'), function (img) {
    var drop = function () { if (img.parentNode) img.parentNode.removeChild(img); };
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0) drop();
  });

  /* 2. Reveal the cards (staggered by CSS) when the grid enters the screen */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { grid.classList.add('is-in'); io.disconnect(); } });
    }, { threshold: 0.08 });
    io.observe(grid);
  } else { grid.classList.add('is-in'); }

  /* 3. Swipe row controls (tablet / mobile): arrows + progress bar */
  var prev = document.getElementById('expPrev'), next = document.getElementById('expNext'), bar = document.getElementById('expBar');
  var update = function () {
    var max = grid.scrollWidth - grid.clientWidth;
    if (max <= 2) { if (bar) { bar.style.width = '100%'; bar.style.marginLeft = '0'; } if (prev) prev.disabled = true; if (next) next.disabled = true; return; }
    var ratio = grid.clientWidth / grid.scrollWidth, pos = grid.scrollLeft / max;
    if (bar) { bar.style.width = Math.max(ratio * 100, 18) + '%'; bar.style.marginLeft = (pos * (100 - Math.max(ratio * 100, 18))) + '%'; }
    if (prev) prev.disabled = grid.scrollLeft <= 2;
    if (next) next.disabled = grid.scrollLeft >= max - 2;
  };
  var step = function () { var c = grid.querySelector('.exp-card'); return c ? (c.offsetWidth + 14) * 2 : 300; };
  var go = function (dir) { grid.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' }); };
  if (prev) prev.addEventListener('click', function () { go(-1); });
  if (next) next.addEventListener('click', function () { go(1); });
  var tick = false;
  grid.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; update(); }); }, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();

  /* 4. "Explore" pre-fills the enquiry message */
  var msg = document.querySelector('#enquiry [name="msg"]');
  Array.prototype.forEach.call(grid.querySelectorAll('.exp-link'), function (a) {
    a.addEventListener('click', function () {
      var name = a.getAttribute('data-exp');
      if (msg && name && !msg.value.trim()) msg.value = "I'm interested in: " + name;
    });
  });
})();