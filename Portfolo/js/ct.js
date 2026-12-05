/* ==========================================================================
   CONTACT: the home-page style for the contact page
   - giant "Let's Connect" whose letters drop in, a live Cairo clock, a rotating stamp
   - contact rows that fill green on hover, the email types itself out when the page opens
   - form with drawing underlines; a paper plane takes off when a message is sent
   Every address, link and form field stays exactly as it was (the form still posts to Formspree).
   ========================================================================== */
(function () {
  'use strict';
  var sec = document.getElementById('contact');
  if (!sec) return;
  var root = document.documentElement;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var head = sec.querySelector('.section-header'), title = sec.querySelector('.section-title');
  if (!head || !title) return;
  sec.querySelectorAll('[data-reveal]').forEach(function (e) { e.removeAttribute('data-reveal'); });

  /* ------------------------------------------------------------------ title: one span per letter */
  var label = title.textContent.trim();
  title.setAttribute('aria-label', label);
  title.innerHTML = label.split(' ').map(function (w) {
    return '<span class="ct-word" aria-hidden="true">' + w.split('').map(function (ch) { return '<span class="ct-ch"><span class="ct-ch-in">' + ch + '</span></span>'; }).join('') + '</span>';
  }).join('<span class="ct-sp" aria-hidden="true"> </span>');

  /* ------------------------------------------------------------------ live Cairo clock */
  var live = document.createElement('div');
  live.className = 'ct-live';
  live.innerHTML = '<span class="ct-dot" aria-hidden="true"></span><span>Cairo, Egypt</span><span class="ct-sep" aria-hidden="true">/</span><span>Local time <b class="ct-time">--:--</b></span>';
  head.appendChild(live);
  var timeEl = live.querySelector('.ct-time');
  var fmt;
  try { fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: true }); } catch (e) { fmt = null; }
  function tick() {
    if (!fmt) { live.querySelector('.ct-sep').style.display = 'none'; timeEl.parentNode.style.display = 'none'; return; }
    timeEl.textContent = fmt.format(new Date());
  }
  tick(); setInterval(tick, 15000);

  /* ------------------------------------------------------------------ rotating stamp */
  var stamp = document.createElement('div');
  stamp.className = 'ct-stamp'; stamp.setAttribute('aria-hidden', 'true');
  stamp.innerHTML = '<svg viewBox="0 0 200 200"><defs><path id="ctCircle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>' +
    '<text><textPath href="#ctCircle" startOffset="0" textLength="486" lengthAdjust="spacing">SOCIAL MEDIA MANAGER · CAIRO, EGYPT · 45M+ VIEWS · </textPath></text></svg>' +
    '<span class="ct-stamp-core"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></span>';
  head.appendChild(stamp);

  /* ------------------------------------------------------------------ rows, form lines, plane */
  var rows = [].slice.call(sec.querySelectorAll('.contact-method-item'));
  rows.forEach(function (r) { var f = document.createElement('span'); f.className = 'ct-fill'; f.setAttribute('aria-hidden', 'true'); r.insertBefore(f, r.firstChild); });
  var groups = [].slice.call(sec.querySelectorAll('.form-group'));
  groups.forEach(function (g) { var l = document.createElement('span'); l.className = 'ct-underline'; l.setAttribute('aria-hidden', 'true'); g.appendChild(l); });
  var email = sec.querySelector('.contact-method-item a[href^="mailto:"]');
  sec.classList.add('ct-ready');

  var btn = document.getElementById('submit-btn'), notice = document.getElementById('form-feedback-notice'), fbTitle = document.getElementById('feedback-title');
  function launch() {
    if (RM || !btn) return;
    var r = btn.getBoundingClientRect(), plane = btn.querySelector('svg');
    var p0 = plane ? plane.getBoundingClientRect() : { left: r.right - 40, top: r.top + r.height / 2 - 9 };
    var ghost = document.createElement('div'); ghost.className = 'ct-plane'; ghost.setAttribute('aria-hidden', 'true');
    ghost.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';
    ghost.style.left = p0.left + 'px'; ghost.style.top = p0.top + 'px';
    document.body.appendChild(ghost);
    var dx = window.innerWidth - p0.left + 80, dy = -p0.top - 80;
    ghost.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * .35 + 'px,' + (dy * .15 + 30) + 'px) rotate(-8deg) scale(1.3)', opacity: 1, offset: .35 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-24deg) scale(.6)', opacity: 0 }
    ], { duration: 1400, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = function () { ghost.remove(); };
    for (var i = 0; i < 14; i++) {
      var d = document.createElement('span'); d.className = 'ct-spark'; d.setAttribute('aria-hidden', 'true');
      d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px';
      document.body.appendChild(d);
      var a = i / 14 * Math.PI * 2, dist = 60 + Math.random() * 70;
      d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * dist + 'px), calc(-50% + ' + Math.sin(a) * dist + 'px)) scale(.2)', opacity: 0 }],
        { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(d);
    }
  }
  if (notice && fbTitle) {
    new MutationObserver(function () {
      if (!notice.classList.contains('hidden') && /sent/i.test(fbTitle.textContent) && !/not/i.test(fbTitle.textContent)) launch();
    }).observe(notice, { attributes: true, attributeFilter: ['class'] });
  }

  if (RM || !window.gsap || !window.ScrollTrigger) { sec.classList.add('ct-static'); return; }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  /* ------------------------------------------------------------------ every time the Contact page is opened */
  var chars = title.querySelectorAll('.ct-ch-in');
  var items = [].slice.call(sec.querySelectorAll('.contact-card-title, .contact-card-intro, .contact-method-item, .social-slots-section, .form-title, .form-subtitle, .form-group, .submit-btn'));
  var trig = [], typing = 0;
  function typeEmail() {
    if (!email) return;
    var full = email.getAttribute('href').replace(/^mailto:/, ''), i = 0;
    email.setAttribute('aria-label', full);
    clearInterval(typing);
    email.textContent = '';
    email.classList.add('ct-typing');
    typing = setInterval(function () {
      i++; email.textContent = full.slice(0, i);
      if (i >= full.length) { clearInterval(typing); email.classList.remove('ct-typing'); }
    }, 38);
  }
  function open() {
    trig.forEach(function (t) { t.kill(); }); trig = [];
    gsap.timeline()
      .fromTo(head.querySelector('.section-eyebrow'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }, 0)
      .fromTo(chars, { yPercent: 120, rotate: 8 }, { yPercent: 0, rotate: 0, duration: .9, stagger: .035, ease: 'back.out(1.6)' }, .1)
      .fromTo(head.querySelector('.section-rule'), { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power3.inOut' }, .5)
      .fromTo(live, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, .65)
      .fromTo(stamp, { autoAlpha: 0, scale: .4, rotate: -120 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'power3.out' }, .5)
      .call(typeEmail, null, 1.0);
    items.forEach(function (el, k) {
      gsap.set(el, { autoAlpha: 0, y: 34 });
      trig.push(ST.create({ trigger: el, start: 'top 94%',
        onEnter: function () { gsap.to(el, { autoAlpha: 1, y: 0, duration: .8, delay: Math.min(k, 8) * .06 + .25, ease: 'power3.out', overwrite: true }); },
        onLeaveBack: function () { gsap.to(el, { autoAlpha: 0, y: 34, duration: .4, ease: 'power2.in', overwrite: true }); } }));
    });
    ST.refresh();
  }
  /* the stamp turns faster while the page scrolls */
  var spin = 0, lastY = window.pageYOffset;
  gsap.ticker.add(function () {
    var y = window.pageYOffset; spin += .15 + Math.min(Math.abs(y - lastY), 60) * .25; lastY = y;
    stamp.firstChild.style.transform = 'rotate(' + spin.toFixed(1) + 'deg)';
  });
  function visible() { return root.getAttribute('data-view') === 'contact'; }
  var showing = false;
  function check() { var v = visible(); if (v && !showing) { showing = true; setTimeout(open, 40); } else if (!v) showing = false; }
  var lastView = root.getAttribute('data-view');
  new MutationObserver(function () { var v = root.getAttribute('data-view'); if (v === lastView) return; lastView = v; setTimeout(check, 60); })
    .observe(root, { attributes: true, attributeFilter: ['data-view'] });
  check();
})();
