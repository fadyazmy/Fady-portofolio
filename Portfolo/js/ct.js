/* ==========================================================================
   CONTACT: the home-page style for the contact page
   - "Let's Connect": letters drop in, live Cairo clock, rotating stamp; the header stays pinned at the top
     and shrinks while the page scrolls under it
   - contact channels become cards that start as a shuffled stack and are dealt into place as you scroll
   - "Send a Direct Email": the card rises from the desk, its lines draw in one by one;
     a paper plane takes off when the email is sent
   Every address, link and form field keeps working exactly as before (the form still posts to Formspree).
   ========================================================================== */
(function () {
  'use strict';
  var sec = document.getElementById('contact');
  if (!sec) return;
  var root = document.documentElement;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOVER = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  var head = sec.querySelector('.section-header'), title = sec.querySelector('.section-title');
  if (!head || !title) return;
  sec.querySelectorAll('[data-reveal]').forEach(function (e) { e.removeAttribute('data-reveal'); });

  /* ------------------------------------------------------------------ title: one span per letter */
  var label = title.textContent.trim();
  title.setAttribute('aria-label', label);
  title.innerHTML = label.split(' ').map(function (w) {
    return '<span class="ct-word" aria-hidden="true">' + w.split('').map(function (ch) { return '<span class="ct-ch"><span class="ct-ch-in">' + ch + '</span></span>'; }).join('') + '</span>';
  }).join('<span class="ct-sp" aria-hidden="true"> </span>');
  var headIn = document.createElement('div'); headIn.className = 'ct-head-in';
  while (head.firstChild) headIn.appendChild(head.firstChild);
  head.appendChild(headIn);

  /* ------------------------------------------------------------------ live Cairo clock */
  var live = document.createElement('div');
  live.className = 'ct-live';
  live.innerHTML = '<span class="ct-dot" aria-hidden="true"></span><span>Cairo, Egypt</span><span class="ct-sep" aria-hidden="true">/</span><span>Local time <b class="ct-time">--:--</b></span>';
  headIn.appendChild(live);
  var timeEl = live.querySelector('.ct-time'), fmt;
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
  headIn.appendChild(stamp);

  /* ------------------------------------------------------------------ channels become a deck of cards */
  var infoCol = sec.querySelector('.contact-info-col'), infoCard = sec.querySelector('.contact-details-card');
  var deck = document.createElement('div'); deck.className = 'ct-deck';
  var methods = [].slice.call(sec.querySelectorAll('.contact-method-item'));
  var socials = [].slice.call(sec.querySelectorAll('.social-btn'));
  methods.concat(socials).forEach(function (el, i) {
    el.classList.add('ct-card');
    var f = document.createElement('span'); f.className = 'ct-fill'; f.setAttribute('aria-hidden', 'true'); el.insertBefore(f, el.firstChild);
    var n = document.createElement('span'); n.className = 'ct-card-n'; n.setAttribute('aria-hidden', 'true'); n.textContent = '0' + (i + 1); el.appendChild(n);
    if (el.querySelector('a[href^="mailto:"]')) el.classList.add('ct-card-main');
    if (el.querySelector('a[href^="tel:"]')) el.classList.add('ct-card-phone');
    deck.appendChild(el);
    if (HOVER && !RM) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--tx', (y * -6).toFixed(2) + 'deg'); el.style.setProperty('--ty', (x * 8).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
    }
  });
  var list = sec.querySelector('.contact-methods-list'), socialSec = sec.querySelector('.social-slots-section');
  if (list) list.parentNode.insertBefore(deck, list);
  if (list) list.remove();
  if (socialSec) socialSec.remove();
  var cards = [].slice.call(deck.children);
  cards.forEach(function (c, i) { c.style.zIndex = String(cards.length - i); });

  /* form: base lines that draw in, focus lines */
  var formCard = sec.querySelector('.contact-form-card');
  var groups = [].slice.call(sec.querySelectorAll('.form-group'));
  groups.forEach(function (g) {
    var b = document.createElement('span'); b.className = 'ct-base'; b.setAttribute('aria-hidden', 'true');
    var l = document.createElement('span'); l.className = 'ct-underline'; l.setAttribute('aria-hidden', 'true');
    var ctl = g.querySelector('.form-control');                    // the lines sit right under the field
    if (ctl) { ctl.insertAdjacentElement('afterend', l); ctl.insertAdjacentElement('afterend', b); } else { g.appendChild(b); g.appendChild(l); }
  });
  var email = deck.querySelector('a[href^="mailto:"]');
  sec.classList.add('ct-ready');

  /* ------------------------------------------------------------------ paper plane when the email is sent */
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
  sec.classList.add('ct-anim');

  /* ------------------------------------------------------------------ typing email */
  var typing = 0;
  function typeEmail() {
    if (!email) return;
    var full = email.getAttribute('href').replace(/^mailto:/, ''), i = 0;
    email.setAttribute('aria-label', full);
    clearInterval(typing);
    email.textContent = ''; email.classList.add('ct-typing');
    typing = setInterval(function () {
      i++; email.textContent = full.slice(0, i);
      if (i >= full.length) { clearInterval(typing); email.classList.remove('ct-typing'); }
    }, 38);
  }

  /* ------------------------------------------------------------------ scroll story (rebuilt every time the page opens) */
  var parts = [];
  function kill() { parts.forEach(function (p) { if (p.scrollTrigger) p.scrollTrigger.kill(); if (p.kill) p.kill(); }); parts = []; }
  var rnd = cards.map(function (c, i) { return { r: (i % 2 ? 1 : -1) * (5 + (i * 7) % 9), x: ((i * 37) % 30) - 15, y: ((i * 53) % 24) - 12 }; });
  function build() {
    kill();
    var wide = window.innerWidth > 900;
    var chars = title.querySelectorAll('.ct-ch-in');
    /* opening: letters drop, then clock and stamp */
    parts.push(gsap.timeline()
      .fromTo(headIn.querySelector('.section-eyebrow'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }, 0)
      .fromTo(chars, { yPercent: 120, rotate: 8 }, { yPercent: 0, rotate: 0, duration: .9, stagger: .035, ease: 'back.out(1.6)' }, .1)
      .fromTo(headIn.querySelector('.section-rule'), { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power3.inOut' }, .5)
      .fromTo(live, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, .65)
      .fromTo(stamp, { autoAlpha: 0, scale: .4, rotate: -120 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'power3.out' }, .5));

    /* the header stays pinned at the top and shrinks as the page scrolls under it */
    parts.push(gsap.fromTo(headIn, { scale: 1, y: 0 }, { scale: wide ? .46 : .6, y: 0, ease: 'none', transformOrigin: '50% 0%', immediateRender: false,
      scrollTrigger: { trigger: sec, start: 'top top', end: '+=' + Math.round(window.innerHeight * .5), scrub: .5 } }));
    parts.push(gsap.fromTo(head.querySelector('.ct-fade') || [live, stamp], { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: sec, start: 'top top', end: '+=' + Math.round(window.innerHeight * .3), scrub: .5 } }));

    /* channels: a shuffled stack dealt into place */
    var infoTitle = infoCard.querySelector('.contact-card-title');
    gsap.set(cards, { clearProps: 'transform,opacity,visibility' });
    if (wide) {
      var stack = function (c, i) {
        var d = deck.getBoundingClientRect(), r = c.getBoundingClientRect();
        return { x: d.left + d.width / 2 - (r.left + r.width / 2) + rnd[i].x, y: d.top + d.height / 2 - (r.top + r.height / 2) + rnd[i].y };
      };
      var origin = cards.map(function (c, i) { return stack(c, i); });   // measured while the cards sit in their real places
      var tl = gsap.timeline({ scrollTrigger: { trigger: infoCol, start: 'top 33%', end: '+=' + Math.round(window.innerHeight * 1.3), scrub: .7, pin: true, anticipatePin: 1 } });
      tl.fromTo(infoTitle, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .3, ease: 'power3.out' }, 0);
      cards.forEach(function (c, i) {
        tl.fromTo(c, { x: origin[i].x, y: origin[i].y, rotate: rnd[i].r, scale: .86 },
          { x: 0, y: 0, rotate: 0, scale: 1, duration: .55, ease: 'power3.inOut' }, .15 + i * .2);
      });
      tl.to({}, { duration: .25 });
      parts.push(tl);
    } else {
      parts.push(gsap.fromTo(infoTitle, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: 'power3.out', scrollTrigger: { trigger: infoTitle, start: 'top 92%', end: 'top 70%', scrub: .5 } }));
      cards.forEach(function (c, i) {
        parts.push(gsap.fromTo(c, { x: (i % 2 ? 1 : -1) * window.innerWidth * .55, rotate: (i % 2 ? 1 : -1) * 16, autoAlpha: 0 },
          { x: 0, rotate: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: c, start: 'top 98%', end: 'top 68%', scrub: .5 } }));
      });
    }

    /* the email card rises from the desk, then its lines draw in one by one */
    var ftl = gsap.timeline({ scrollTrigger: { trigger: formCard, start: 'top 96%', end: wide ? 'top 45%' : 'top 50%', scrub: .6 } });
    ftl.fromTo(formCard, { rotateX: 62, y: 90, autoAlpha: .2 }, { rotateX: 0, y: 0, autoAlpha: 1, duration: 1, ease: 'power2.out', transformOrigin: '50% 100%' }, 0)
      .fromTo(formCard.querySelector('.form-title'), { yPercent: 80, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .4 }, .35);
    groups.forEach(function (g, i) {
      ftl.fromTo(g.querySelector('.ct-base'), { scaleX: 0 }, { scaleX: 1, duration: .4, ease: 'none' }, .5 + i * .18)
         .fromTo(g.querySelector('.form-label'), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: .25 }, .55 + i * .18);
    });
    if (btn) ftl.fromTo(btn, { scale: .85, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .3, ease: 'back.out(2)' }, .55 + groups.length * .18);
    parts.push(ftl);
    parts.push(ST.create({ trigger: deck, start: 'top 75%', once: true, onEnter: typeEmail }));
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
  function check() {
    var v = visible();
    if (v && !showing) { showing = true; setTimeout(build, 40); }
    else if (!v && showing) { showing = false; kill(); gsap.set(cards.concat([formCard, headIn]), { clearProps: 'transform' }); }
  }
  var lastView = root.getAttribute('data-view');
  new MutationObserver(function () { var v = root.getAttribute('data-view'); if (v === lastView) return; lastView = v; setTimeout(check, 60); })
    .observe(root, { attributes: true, attributeFilter: ['data-view'] });
  var rw = window.innerWidth;
  window.addEventListener('resize', function () { if (showing && (rw > 900) !== (window.innerWidth > 900)) { rw = window.innerWidth; build(); } });
  check();
})();
