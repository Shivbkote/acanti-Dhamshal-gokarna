/* ===== CONTACT — validation + EmailJS (safe if elements are missing) ===== */
(function () {
  'use strict';

  /* ---------- 1. YOUR SETTINGS (edit these 4 lines) ---------- */
  var CFG = {
    PUBLIC_KEY: 'YOUR_PUBLIC_KEY',     // EmailJS → Account → General → Public Key
    SERVICE_ID: 'YOUR_SERVICE_ID',     // EmailJS → Email Services → Service ID
    TEMPLATE_ID: 'YOUR_TEMPLATE_ID',   // EmailJS → Email Templates → Template ID
    WHATSAPP: '91XXXXXXXXXX'           // your WhatsApp number with country code, digits only (optional)
  };

  var sec = document.getElementById('contact');
  var form = document.getElementById('ctForm');
  if (!sec || !form || !sec.classList.contains('ct')) return;
  sec.classList.add('js');

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    name: $('ctName'), phone: $('ctPhone'), cin: $('ctIn'), cout: $('ctOut'),
    rooms: $('ctRooms'), adults: $('ctAdults'), kids: $('ctKids'), msg: $('ctMsg'),
    btn: $('ctSend'), status: $('ctStatus'), done: $('ctDone'), trap: $('ctWebsite'),
    sum: $('ctSum'), wa: $('ctWa'), again: $('ctAgain')
  };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 2. Reveal when section scrolls into view ---------- */
  var reveal = function () { sec.classList.add('in'); };
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { reveal(); io.disconnect(); } });
    }, { threshold: 0.12 });
    io.observe(sec);
  } else reveal();

  /* ---------- 3. Dates ---------- */
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var parse = function (s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
  var addDays = function (d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
  var pretty = function (s) { var a = s.split('-'); return a[2] + '-' + a[1] + '-' + a[0]; };

  var today = new Date(); today.setHours(0, 0, 0, 0);
  el.cin.min = iso(today);
  el.cout.min = iso(addDays(today, 1));

  el.cin.addEventListener('change', function () {
    if (!el.cin.value) return;
    el.cout.min = iso(addDays(parse(el.cin.value), 1));
    if (el.cout.value && el.cout.value <= el.cin.value) el.cout.value = '';
  });

  /* ---------- 4. Errors ---------- */
  var setErr = function (input, text) {
    var f = input.closest('.ct-f'); if (!f) return;
    f.classList.add('is-bad');
    var s = f.querySelector('.ct-err'); if (s) s.textContent = text;
    input.setAttribute('aria-invalid', 'true');
  };
  var clearErr = function (input) {
    var f = input.closest('.ct-f'); if (!f) return;
    f.classList.remove('is-bad');
    var s = f.querySelector('.ct-err'); if (s) s.textContent = '';
    input.removeAttribute('aria-invalid');
  };
  [el.name, el.phone, el.cin, el.cout].forEach(function (i) {
    i.addEventListener('input', function () { clearErr(i); });
    i.addEventListener('change', function () { clearErr(i); if (i === el.cin) clearErr(el.cout); });
  });

  var validate = function () {
    var first = null, bad = function (i, t) { setErr(i, t); if (!first) first = i; };
    var name = el.name.value.trim();
    var digits = el.phone.value.replace(/\D/g, '');
    if (name.length < 2) bad(el.name, 'Please enter your full name.');
    if (digits.length < 10 || digits.length > 13 || !/^[+0-9\s\-()]+$/.test(el.phone.value.trim())) bad(el.phone, 'Enter a valid mobile number (10–13 digits).');
    if (!el.cin.value) bad(el.cin, 'Choose your check-in date.');
    else if (parse(el.cin.value) < today) bad(el.cin, 'Check-in cannot be in the past.');
    if (!el.cout.value) bad(el.cout, 'Choose your check-out date.');
    else if (el.cin.value && el.cout.value <= el.cin.value) bad(el.cout, 'Check-out must be after check-in.');
    return first;
  };

  /* ---------- 5. Helpers ---------- */
  var setStatus = function (text, isErr) {
    el.status.textContent = text || '';
    el.status.classList.toggle('is-err', !!isErr);
  };
  var busy = function (on) {
    el.btn.classList.toggle('is-busy', on);
    el.btn.disabled = on;
    el.btn.querySelector('.ct-btn__t').textContent = on ? 'Sending…' : 'Send Enquiry';
  };
  var configured = function () {
    return CFG.PUBLIC_KEY.indexOf('YOUR_') !== 0 && CFG.SERVICE_ID.indexOf('YOUR_') !== 0 && CFG.TEMPLATE_ID.indexOf('YOUR_') !== 0;
  };
  var getProp = function () {
    var r = form.querySelector('input[name="property"]:checked');
    return r ? r.value : '';
  };

  var showDone = function (d) {
    el.sum.textContent = 'Thank you, ' + d.from_name.split(' ')[0] + '! We received your enquiry for ' + d.property + ' (' + d.check_in + ' to ' + d.check_out + '). Our property manager will contact you shortly.';
    var num = (CFG.WHATSAPP || '').replace(/\D/g, '');
    if (num.length >= 10) {
      var t = 'Hi, I just sent an enquiry for ' + d.property + '. Name: ' + d.from_name + ', ' + d.check_in + ' to ' + d.check_out + ', ' + d.rooms + ' room(s), ' + d.adults + ' adult(s), ' + d.children + ' child(ren).';
      el.wa.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(t);
      el.wa.hidden = false;
    } else el.wa.hidden = true;
    form.hidden = true;
    el.done.hidden = false;
    var card = el.done.closest('.ct__card');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  };

  el.again.addEventListener('click', function () {
    form.reset();
    el.adults.value = '2';
    [el.name, el.phone, el.cin, el.cout].forEach(clearErr);
    el.cout.min = iso(addDays(today, 1));
    setStatus('');
    el.done.hidden = true;
    form.hidden = false;
    el.name.focus();
  });

  /* ---------- 6. Submit → EmailJS ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('');
    if (el.trap && el.trap.value) return;                 // bot caught

    var bad = validate();
    if (bad) { bad.focus(); setStatus('Please fix the highlighted fields.', true); return; }

    if (!configured()) {
      setStatus('EmailJS is not connected yet. Add your keys at the top of contact.js.', true);
      return;
    }
    if (!window.emailjs) {
      setStatus('Email service could not load. Check your internet and try again.', true);
      return;
    }

    var nights = Math.round((parse(el.cout.value) - parse(el.cin.value)) / 86400000);
    var d = {
      property: getProp(),
      from_name: el.name.value.trim(),
      phone: el.phone.value.trim(),
      check_in: pretty(el.cin.value),
      check_out: pretty(el.cout.value),
      nights: String(nights),
      rooms: el.rooms.options[el.rooms.selectedIndex].text,
      adults: el.adults.options[el.adults.selectedIndex].text,
      children: el.kids.options[el.kids.selectedIndex].text,
      message: el.msg.value.trim() || 'No special requirements',
      time: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    };

    busy(true);
    window.emailjs.send(CFG.SERVICE_ID, CFG.TEMPLATE_ID, d, { publicKey: CFG.PUBLIC_KEY }).then(function () {
      busy(false);
      showDone(d);
    }, function (err) {
      busy(false);
      if (window.console) console.error('EmailJS error:', err);
      setStatus('Sorry, we could not send your enquiry. Please try again or message us on WhatsApp.', true);
    });
  });
})();