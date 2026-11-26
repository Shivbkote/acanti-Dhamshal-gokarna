/* ===== FOOTER — add to the end of script.js (safe if elements are missing) ===== */
(function () {
  'use strict';

  /* 1. PUT YOUR REAL SOCIAL LINKS HERE */
  var SOCIAL = {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    youtube: 'https://www.youtube.com/',
    x: 'https://x.com/'
  };

  var ft = document.getElementById('footer');
  if (!ft) return;
  ft.classList.add('ft-js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(ft.querySelectorAll('[data-soc]'), function (a) {
    var u = SOCIAL[a.getAttribute('data-soc')]; if (u) a.setAttribute('href', u);
  });
  var yr = document.getElementById('ftYear'); if (yr) yr.textContent = new Date().getFullYear();

  /* 2. Missing background photo? remove it so the painted forest scene shows */
  var img = ft.querySelector('.ft__img');
  if (img) {
    var drop = function () { if (img.parentNode) img.parentNode.removeChild(img); };
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0) drop();
  }

  /* 3. Back to top */
  var top = document.getElementById('ftTop');
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* 4. Gentle parallax with the cursor (desktop only) */
  if (!reduce && window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var raf = 0;
    ft.addEventListener('pointermove', function (e) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = ft.getBoundingClientRect();
        ft.style.setProperty('--mx', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
        ft.style.setProperty('--my', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
      });
    });
    ft.addEventListener('pointerleave', function () { ft.style.setProperty('--mx', 0); ft.style.setProperty('--my', 0); });
  }

  /* 5. Fireflies (canvas) — runs only while the footer is on screen */
  var cv = document.getElementById('ftFly');
  var ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  var flies = [], w = 0, h = 0, dpr = 1, running = false, last = 0;
  var size = function () {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = ft.clientWidth; h = ft.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = w < 760 ? 16 : 34;
    flies = [];
    for (var i = 0; i < n; i++) flies.push({
      x: Math.random() * w, y: h * (.25 + Math.random() * .7), r: 1 + Math.random() * 1.8,
      a: Math.random() * 6.28, sp: .15 + Math.random() * .35, ph: Math.random() * 6.28, hue: Math.random() < .6 ? '217,255,154' : '255,211,122'
    });
  };
  var draw = function (t) {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flies.length; i++) {
      var f = flies[i];
      f.a += (Math.sin(t / 2000 + f.ph) * .02);
      f.x += Math.cos(f.a) * f.sp; f.y += Math.sin(f.a) * f.sp * .6 - .04;
      if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10;
      if (f.y < h * .15) f.y = h * .95; if (f.y > h) f.y = h * .2;
      var glow = .35 + .65 * Math.abs(Math.sin(t / 900 + f.ph));
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 7);
      g.addColorStop(0, 'rgba(' + f.hue + ',' + (.9 * glow).toFixed(2) + ')');
      g.addColorStop(1, 'rgba(' + f.hue + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 7, 0, 6.283); ctx.fill();
    }
  };
  var loop = function (t) { if (!running) return; draw(t); requestAnimationFrame(loop); };

  if (ctx) {
    size();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    if (reduce) draw(0);
  }

  /* 6. Entrance + start/stop animation when visible */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          ft.classList.add('is-in');
          if (ctx && !reduce && !running) { running = true; requestAnimationFrame(loop); }
        } else { running = false; }
      });
    }, { threshold: 0.1 }).observe(ft);
  } else {
    ft.classList.add('is-in');
    if (ctx && !reduce) { running = true; requestAnimationFrame(loop); }
  }
})();