/* ===== ABOUT — living background + living title (safe if elements are missing) ===== */
(function () {
  'use strict';
  var sec = document.getElementById('about');
  if (!sec) return;
  var scene = sec.querySelector('.abt__scene'), title = sec.querySelector('.abt__title'),
      wrap = sec.querySelector('.abt__wrap'), btn = sec.querySelector('.abt__toggle');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  /* 1. Missing painting? Remove the arch */
  var pimg = sec.querySelector('.abt__portrait img');
  if (pimg) {
    var drop = function () { var p = sec.querySelector('.abt__portrait'); if (p && p.parentNode) p.parentNode.removeChild(p); };
    pimg.addEventListener('error', drop);
    if (pimg.complete && pimg.naturalWidth === 0 && pimg.getAttribute('src')) drop();
  }

  /* 2. Split ACANTI into letters (each one floats, shines and reacts) */
  var letters = [];
  if (title) {
    var word = title.textContent.trim();
    title.setAttribute('aria-label', word);
    title.textContent = '';
    word.split('').forEach(function (ch, n) {
      var i = document.createElement('i');
      i.textContent = ch; i.setAttribute('data-ch', ch); i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--i', n);
      title.appendChild(i); letters.push(i);
    });
    title.classList.add('is-split');
  }

  /* 3. Reveal once on screen */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { sec.classList.add('is-in'); io.disconnect(); } });
    }, { threshold: 0.25 });
    io.observe(sec);
  } else { sec.classList.add('is-in'); }

  /* 4. Phones: frame the scene on the peak + sun */
  var mq = window.matchMedia ? matchMedia('(max-width: 760px)') : { matches: false };
  var setView = function () { if (scene) scene.setAttribute('viewBox', mq.matches ? '700 0 560 600' : '0 0 1600 600'); };
  setView();

  /* 5. "Read our story": on mobile AND desktop the rest of the story stays folded
        until the visitor clicks the button. It folds again by itself when the
        visitor scrolls away from the section. */
  if (btn) sec.classList.add('is-collapsible');          /* always collapsible (button always visible) */

  var setOpen = function (open) {
    sec.classList.toggle('is-open', open);
    if (btn) {
      btn.setAttribute('aria-expanded', String(open));
      btn.firstElementChild.textContent = open ? 'Show less' : 'Read our story';
    }
  };

  if (btn) btn.addEventListener('click', function () {
    var open = !sec.classList.contains('is-open');
    setOpen(open);
    if (!open) sec.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  });

  /* auto-close when the section leaves the screen (user scrolled down or up past it) */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting && sec.classList.contains('is-open')) setOpen(false);
    }, { threshold: 0 }).observe(sec);
  }

  /* close with the Escape key too */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sec.classList.contains('is-open')) setOpen(false);
  });

  var timer;
  var refit = function () { clearTimeout(timer); timer = setTimeout(setView, 120); };
  window.addEventListener('resize', refit);

  if (reduce) return;

  /* 6. Rising embers and falling petals */
  var small = window.matchMedia && matchMedia('(max-width: 760px)').matches;
  var motes = sec.querySelector('.abt__motes'), petals = sec.querySelector('.abt__petals'), el, k;
  var pc = ['#e07a5f', '#c25b6c', '#f3c6c1', '#f0a07a'];
  for (k = 0; k < (small ? 10 : 22); k++) {
    el = document.createElement('i'); el.className = 'abt-mote';
    el.style.cssText = '--x:' + rnd(2, 98).toFixed(1) + '%;--s:' + rnd(2, 4.5).toFixed(1) + 'px;--t:' + rnd(9, 18).toFixed(1) + 's;--dl:' + rnd(0, 14).toFixed(1) + 's;--dx:' + rnd(-40, 40).toFixed(0) + 'px';
    motes && motes.appendChild(el);
  }
  for (k = 0; k < (small ? 4 : 9); k++) {
    el = document.createElement('i'); el.className = 'abt-petal';
    el.style.cssText = '--x:' + rnd(30, 98).toFixed(1) + '%;--s:' + rnd(7, 12).toFixed(0) + 'px;--c:' + pick(pc) + ';--t:' + rnd(10, 16).toFixed(1) + 's;--dl:' + rnd(0, 12).toFixed(1) + 's';
    petals && petals.appendChild(el);
  }

  /* 7. Parallax on scroll; on desktop also mouse parallax, soft spotlight and reacting letters */
  var layers = Array.prototype.slice.call(sec.querySelectorAll('[data-depth]'));
  var mx = 0, my = 0, sy = 0, cx = 0, cy = 0, busy = false, visible = false;
  var paint = function () {
    busy = false;
    layers.forEach(function (l) {
      var d = parseFloat(l.getAttribute('data-depth')) || 0;
      l.style.transform = 'translate3d(' + (mx * d).toFixed(1) + 'px,' + (my * d * 0.6 + sy * d * 0.5).toFixed(1) + 'px,0)';
    });
    if (fine && sec.classList.contains('is-hover')) {
      var r = sec.getBoundingClientRect();
      sec.style.setProperty('--sx', (cx - r.left) + 'px'); sec.style.setProperty('--sy', (cy - r.top) + 'px');
      var spot = sec.querySelector('.abt__spot');
      if (spot) { spot.style.setProperty('--sx', (cx - r.left) + 'px'); spot.style.setProperty('--sy', (cy - r.top) + 'px'); }
      letters.forEach(function (l) {
        var b = l.getBoundingClientRect(), dx = cx - (b.left + b.width / 2), dy = cy - (b.top + b.height / 2);
        var f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 170);
        l.style.setProperty('--k', (1 + 0.22 * f).toFixed(3)); l.style.setProperty('--b', (1 + 0.5 * f).toFixed(2));
      });
    }
  };
  var ask = function () { if (!busy) { busy = true; requestAnimationFrame(paint); } };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(sec);
  window.addEventListener('scroll', function () {
    if (!visible) return;
    var r = sec.getBoundingClientRect();
    sy = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)); ask();
  }, { passive: true });
  if (fine) {
    sec.addEventListener('pointermove', function (e) {
      var r = sec.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
      cx = e.clientX; cy = e.clientY; sec.classList.add('is-hover'); ask();
    });
    sec.addEventListener('pointerleave', function () {
      mx = my = 0; sec.classList.remove('is-hover');
      letters.forEach(function (l) { l.style.removeProperty('--k'); l.style.removeProperty('--b'); });
      ask();
    });
  }
})();
