/* ===== GUEST REVIEWS — add to the end of script.js (safe if elements are missing) ===== */
(function () {
  'use strict';

  /* 1. PUT YOUR REAL GOOGLE REVIEW LINKS HERE (these two lines control every Google icon/button) */
  var LINKS = {
    dharamshala: 'https://www.google.com/travel/hotels/entity/CgoIp_KOzPvJw95tEAE/reviews?ei=DiQWapeVBLOe8LAP-Oy30Qs&sa=X&utm_campaign=sharing&utm_medium=link&utm_source=htls&ts=CAEaIAoCGgASGhIUCgcI6g8QCxgcEgcI6g8QCxgdGAEyAhAAKgkKBToDSU5SGgA&ap=ugEGcHJpY2Vz',
    gokarna: 'https://www.google.com/travel/hotels/entity/CgsI_sK40vvg-9XEARAB/reviews?q=acanti%20gokarna&g2lb=4965990%2C72471280%2C72573224%2C72686036%2C72803964%2C72882230%2C73064764%2C121529350%2C121608706%2C121921501%2C121951222%2C122078727%2C122097177%2C122134888&hl=en-IN&gl=in&cs=1&ssta=1&ts=CAEaSQorEicyJTB4M2JiZTg3NjA3YmVjZmIwZjoweGM0YWJlZjA3YmE0ZTIxN2UaABIaEhQKBwjqDxALGBwSBwjqDxALGB0YATICEAAqCQoFOgNJTlIaAA&qs=CAE4AkIJCX4hTroH76vE&ictx=111&utm_campaign=sharing&utm_medium=link&utm_source=htls'
  };

  var sec = document.getElementById('reviews');
  var track = document.getElementById('rvTrack');
  if (!sec || !track) return;
  sec.classList.add('rv-js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(sec.querySelectorAll('[data-gl]'), function (a) {
    var url = LINKS[a.getAttribute('data-gl')];
    if (url) a.setAttribute('href', url);
  });

  /* 2. Carousel */
  var cards = Array.prototype.slice.call(track.querySelectorAll('.rv-card'));
  var prev = document.getElementById('rvPrev'), next = document.getElementById('rvNext'), dotsBox = document.getElementById('rvDots');
  var dots = [], step = 1, maxIndex = 0;

  var measure = function () {
    var gap = parseFloat(getComputedStyle(track).columnGap) || 16;
    step = cards.length ? cards[0].offsetWidth + gap : 1;
    var max = track.scrollWidth - track.clientWidth;
    maxIndex = Math.max(0, Math.round(max / step));
    if (dotsBox && dots.length !== maxIndex + 1) {
      dotsBox.innerHTML = ''; dots = [];
      for (var i = 0; i <= maxIndex; i++) {
        (function (n) {
          var b = document.createElement('button');
          b.type = 'button'; b.setAttribute('aria-label', 'Go to reviews ' + (n + 1));
          b.addEventListener('click', function () { goTo(n); });
          dotsBox.appendChild(b); dots.push(b);
        })(i);
      }
    }
    update();
  };
  var current = function () { return Math.min(maxIndex, Math.max(0, Math.round(track.scrollLeft / step))); };
  var update = function () {
    var i = current(), max = track.scrollWidth - track.clientWidth;
    dots.forEach(function (d, n) { d.classList.toggle('is-on', n === i); d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max - 2;
  };
  var goTo = function (i) {
    track.scrollTo({ left: Math.max(0, Math.min(maxIndex, i)) * step, behavior: reduce ? 'auto' : 'smooth' });
  };
  if (prev) prev.addEventListener('click', function () { goTo(current() - 1); });
  if (next) next.addEventListener('click', function () { goTo(current() + 1); });

  var tick = false;
  track.addEventListener('scroll', function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { tick = false; update(); });
  }, { passive: true });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current() - 1); }
  });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measure, 150); });
  window.addEventListener('load', measure);
  measure();

  /* 3. Reveal + gentle autoplay (pauses on hover / touch / focus / off-screen) */
  var visible = false, paused = false, timer = null;
  var play = function () {
    if (reduce || timer) return;
    timer = setInterval(function () {
      if (!visible || paused || document.hidden) return;
      goTo(current() >= maxIndex ? 0 : current() + 1);
    }, 5500);
  };
  ['pointerenter', 'focusin', 'touchstart'].forEach(function (ev) { sec.addEventListener(ev, function () { paused = true; }, { passive: true }); });
  ['pointerleave', 'focusout'].forEach(function (ev) { sec.addEventListener(ev, function () { paused = false; }); });
  sec.addEventListener('touchend', function () { setTimeout(function () { paused = false; }, 8000); }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; if (visible) track.classList.add('is-in'); });
    }, { threshold: 0.25 }).observe(sec);
  } else { visible = true; track.classList.add('is-in'); }
  play();
})();