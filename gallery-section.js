/* ===== GALLERY — filter, zoom tiles and photo viewer (safe if elements are missing) ===== */
(function () {
  'use strict';
  var sec = document.getElementById('gallery');
  var grid = document.getElementById('galGrid');
  if (!sec || !grid || !sec.classList.contains('gal')) return;
  var tiles = Array.prototype.slice.call(grid.querySelectorAll('.gtile'));
  var tabs = Array.prototype.slice.call(sec.querySelectorAll('.gal__tab'));
  var pill = sec.querySelector('.gal__pill');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var names = { d: 'Acanti Dharamshala', g: 'Acanti Gokarna' };
  var filter = 'all', shown = false;

  /* 1. Missing photo? Remove it so the painted placeholder shows */
  tiles.forEach(function (t) {
    var img = t.querySelector('img');
    if (!img) return;
    var drop = function () { if (img.parentNode) img.parentNode.removeChild(img); t.setAttribute('data-noimg', '1'); };
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) drop();
  });

  var visible = function () { return tiles.filter(function (t) { return !t.hidden; }); };
  var replay = function () { if (!shown) return; grid.classList.remove('go'); void grid.offsetWidth; grid.classList.add('go'); };

  /* 2. Counts on the tabs */
  tabs.forEach(function (tab) {
    var f = tab.getAttribute('data-filter'), b = tab.querySelector('b');
    var n = tiles.filter(function (t) { return f === 'all' || t.getAttribute('data-prop') === f; }).length;
    if (b) b.textContent = n;
  });

  /* 3. Sliding pill + layout + filter */
  var movePill = function () {
    var a = sec.querySelector('.gal__tab.is-active');
    if (!a || !pill) return;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  };
  var layout = function () {
    grid.setAttribute('data-mode', filter === 'all' ? 'all' : 'one');
    visible().forEach(function (t, i) {
      t.style.setProperty('--n', i);
      t.classList.toggle('is-wide', filter === 'all' && i % 5 === 0);
      t.classList.toggle('is-hero', filter !== 'all' && i === 0);
    });
  };
  var setFilter = function (f) {
    filter = f;
    tiles.forEach(function (t) { t.hidden = f !== 'all' && t.getAttribute('data-prop') !== f; });
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-filter') === f;
      tab.classList.toggle('is-active', on); tab.setAttribute('aria-pressed', String(on));
    });
    grid.scrollLeft = 0; grid.scrollTop = 0;
    movePill(); layout(); replay();
  };
  tabs.forEach(function (tab) { tab.addEventListener('click', function () { setFilter(tab.getAttribute('data-filter')); }); });
  layout(); movePill();
  window.addEventListener('resize', movePill);
  window.addEventListener('load', movePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);

  /* 4. Animate in when the section is on screen */
  var start = function () { shown = true; grid.classList.add('go'); };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } }); }, { threshold: 0.15 });
    io.observe(sec);
  } else start();

  /* 5. Arrows for the swipe rows (tablet / phone) */
  var go = function (dir) { grid.scrollBy({ left: dir * grid.clientWidth * 0.75, behavior: reduce ? 'auto' : 'smooth' }); };
  var prev = document.getElementById('galPrev'), next = document.getElementById('galNext');
  if (prev) prev.addEventListener('click', function () { go(-1); });
  if (next) next.addEventListener('click', function () { go(1); });

  /* 6. Photo viewer */
  var lb = document.getElementById('galLb');
  if (!lb) return;
  var lbImg = lb.querySelector('.gal-lb__media img'), lbPh = lb.querySelector('.gal-lb__ph'),
      lbChip = lb.querySelector('.gal-lb__chip'), lbCap = lb.querySelector('.gal-lb__cap'),
      lbCount = lb.querySelector('.gal-lb__count'), lbFig = lb.querySelector('.gal-lb__fig');
  var list = [], cur = 0;

  var show = function (i) {
    list = visible(); if (!list.length) return;
    cur = (i + list.length) % list.length;
    var t = list[cur], img = t.querySelector('img'), p = t.getAttribute('data-prop'), cap = t.getAttribute('data-cap') || '';
    lb.setAttribute('data-prop', p);
    if (img) {
      lbImg.hidden = false; lbPh.hidden = true;
      lbImg.src = t.getAttribute('data-full') || img.currentSrc || img.src;
      lbImg.alt = names[p] + ' – ' + cap;
    } else { lbImg.hidden = true; lbImg.removeAttribute('src'); lbPh.hidden = false; }
    var chip = t.querySelector('.gtile__chip');
    lbChip.innerHTML = chip ? chip.innerHTML : ''; lbCap.textContent = cap;
    lbCount.textContent = (cur + 1) + ' / ' + list.length;
    if (!reduce) { lbFig.style.animation = 'none'; void lbFig.offsetWidth; lbFig.style.animation = ''; }
  };
  var openAt = function (t) {
    list = visible();
    show(Math.max(0, list.indexOf(t)));
    if (lb.showModal) { if (!lb.open) lb.showModal(); } else lb.setAttribute('open', '');
    document.documentElement.classList.add('gal-lock');
  };
  var close = function () { if (lb.close) lb.close(); else lb.removeAttribute('open'); document.documentElement.classList.remove('gal-lock'); };

  tiles.forEach(function (t) { var b = t.querySelector('.gtile__btn'); if (b) b.addEventListener('click', function () { openAt(t); }); });
  lb.querySelector('.gal-lb__x').addEventListener('click', close);
  lb.querySelector('.gal-lb__prev').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.gal-lb__next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('close', function () { document.documentElement.classList.remove('gal-lock'); });
  lb.addEventListener('click', function (e) { if (!e.target.closest('.gal-lb__media, figcaption, .gal-lb__nav, .gal-lb__x')) close(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
  });
  var sx = null;
  lbFig.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lbFig.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();