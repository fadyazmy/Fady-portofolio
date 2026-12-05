/* ==========================================================================
   EXPERIENCE: career timeline in the home-page style
   - sticky side panel: rolling year odometer, role counter, rail that fills as you read
   - cards enter in 3D, job titles roll in large, numbers spin into place, bullets draw in
   - the role being read is lit; the others step back
   The text of every role stays exactly as written in the page.
   ========================================================================== */
(function () {
  'use strict';
  var sec = document.getElementById('experience');
  if (!sec) return;
  var root = document.documentElement;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOVER = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  var container = sec.querySelector('.timeline-container');
  var items = [].slice.call(sec.querySelectorAll('.timeline-item'));
  if (!container || !items.length) return;
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ------------------------------------------------------------------ read the roles from the page */
  var roles = items.map(function (it) {
    var date = txt(it.querySelector('.date-tag'));
    var y = (date.match(/20\d\d/) || ['2024'])[0];
    return { title: txt(it.querySelector('.role-title')), company: txt(it.querySelector('.role-company')).split(/\s+[—-]\s+/)[0], date: date, year: y, live: /present/i.test(date) };
  });

  /* ------------------------------------------------------------------ side panel */
  var aside = document.createElement('aside');
  aside.className = 'xp-aside'; aside.setAttribute('aria-hidden', 'true');
  var cols = '';
  for (var c = 0; c < 4; c++) {
    var digits = ''; for (var d = 0; d < 10; d++) digits += '<span>' + d + '</span>';
    cols += '<span class="xp-col"><span class="xp-reel">' + digits + '</span></span>';
  }
  aside.innerHTML =
    '<div class="xp-a-top"><span class="xp-pulse"></span><span class="xp-since">Since</span></div>' +
    '<div class="xp-year">' + cols + '</div>' +
    '<div class="xp-a-meta"><span class="xp-count"><b class="xp-idx"><span class="xp-idx-in">01</span></b><i>/ ' + pad(roles.length) + '</i></span>' +
    '<span class="xp-a-role"><span class="xp-a-title"></span><span class="xp-a-co"></span><span class="xp-a-date"></span></span></div>' +
    '<ol class="xp-rail"><span class="xp-rail-fill"></span>' + roles.map(function (r, i) {
      return '<li data-i="' + i + '"><i></i><span><b>' + r.company + '</b><small>' + r.date + '</small></span></li>';
    }).join('') + '</ol>';
  var layout = document.createElement('div');
  layout.className = 'xp-layout';
  container.parentNode.insertBefore(layout, container);
  layout.appendChild(aside); layout.appendChild(container);
  var reels = [].slice.call(aside.querySelectorAll('.xp-reel'));
  var idxIn = aside.querySelector('.xp-idx-in'), aTitle = aside.querySelector('.xp-a-title'), aCo = aside.querySelector('.xp-a-co'), aDate = aside.querySelector('.xp-a-date');
  var railLis = [].slice.call(aside.querySelectorAll('.xp-rail li')), railFill = aside.querySelector('.xp-rail-fill'), pulse = aside.querySelector('.xp-pulse'), since = aside.querySelector('.xp-since');

  /* ------------------------------------------------------------------ cards */
  function rollDigits(el) {                                  // "35M+ cumulative views" -> digits become spinning reels
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    el.setAttribute('aria-label', txt(el));
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split('').forEach(function (ch, i) {
        if (/\d/.test(ch)) {
          var s = document.createElement('span'); s.className = 'xp-dg'; s.setAttribute('aria-hidden', 'true');
          var seq = '', dd = +ch; for (var k = 0; k < 10 + i % 4 * 2; k++) seq += '<span>' + ((dd + 1 + k) % 10) + '</span>';
          s.innerHTML = '<span class="xp-dg-in">' + seq + '<span>' + dd + '</span></span>';
          frag.appendChild(s);
        } else {
          var t = document.createElement('span'); t.setAttribute('aria-hidden', 'true'); t.textContent = ch; frag.appendChild(t);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
  }
  items.forEach(function (it, i) {
    it.classList.add('xp-item'); it.removeAttribute('data-reveal');
    var card = it.querySelector('.timeline-card');
    var num = document.createElement('span'); num.className = 'xp-num'; num.setAttribute('aria-hidden', 'true'); num.textContent = pad(i + 1);
    card.insertBefore(num, card.firstChild);
    var glow = document.createElement('span'); glow.className = 'xp-glow'; glow.setAttribute('aria-hidden', 'true'); card.insertBefore(glow, card.firstChild);
    var h = it.querySelector('.role-title');
    if (h) { var t = h.textContent.trim(); h.innerHTML = '<span class="xp-line"><span class="xp-line-in">' + t + '</span><span class="xp-ghost" aria-hidden="true">' + t + '</span></span>'; }
    var tag = it.querySelector('.date-tag');
    if (tag && roles[i].live) { var dot = document.createElement('span'); dot.className = 'xp-live'; dot.setAttribute('aria-hidden', 'true'); tag.insertBefore(dot, tag.firstChild); }
    [].slice.call(it.querySelectorAll('.achievement-callout strong')).forEach(rollDigits);
    /* light that follows the pointer + a slight tilt */
    if (HOVER && !RM) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        card.style.setProperty('--rx', ((.5 - y) * 4).toFixed(2) + 'deg'); card.style.setProperty('--ry', ((x - .5) * 5).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    }
  });
  sec.querySelectorAll('.section-header, .section-header [data-reveal]').forEach(function (e) { e.removeAttribute('data-reveal'); });
  var title = sec.querySelector('.section-title');
  if (title) {
    var words = title.textContent.trim().split(/\s+/);
    title.setAttribute('aria-label', title.textContent.trim());
    title.innerHTML = words.map(function (w) { return '<span class="xp-w" aria-hidden="true"><span class="xp-w-in">' + w + '</span></span>'; }).join(' ');
  }
  sec.classList.add('xp-ready');

  /* ------------------------------------------------------------------ the role being read */
  var active = -1;
  function setActive(i) {
    if (i === active || i < 0) return;
    var first = active < 0; active = i;
    var r = roles[i];
    r.year.split('').forEach(function (d, k) {
      reels[k].style.transitionDelay = (first || RM ? 0 : k * 70) + 'ms';
      reels[k].style.transform = 'translateY(' + (-d * 10) + '%)';
    });
    idxIn.textContent = pad(i + 1);
    if (!first && !RM) { idxIn.classList.remove('xp-pop'); void idxIn.offsetWidth; idxIn.classList.add('xp-pop'); }
    aTitle.textContent = r.title; aCo.textContent = r.company; aDate.textContent = r.date;
    aside.querySelector('.xp-a-role').classList.remove('xp-swap'); void aside.offsetWidth; if (!RM) aside.querySelector('.xp-a-role').classList.add('xp-swap');
    pulse.classList.toggle('is-live', r.live); since.textContent = r.live ? 'Since · Now' : 'Since';
    railLis.forEach(function (li, k) { li.classList.toggle('is-on', k === i); li.classList.toggle('is-past', k < i); });
    items.forEach(function (it, k) { it.classList.toggle('is-active', k === i); });
  }
  setActive(0);

  /* ------------------------------------------------------------------ motion (built the first time the page is shown) */
  var built = false;
  function visible() { return sec.offsetParent !== null && sec.offsetHeight > 0; }
  function build() {
    if (built || !visible()) return;
    built = true;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) { RM = true; }
    if (!RM) gsap.registerPlugin(ST);

    /* active role + rail fill (also without motion, so the panel stays in step) */
    var mid = function () { return window.innerWidth <= 900 ? '62%' : '55%'; };
    items.forEach(function (it, i) {
      if (ST) ST.create({ trigger: it, start: function () { return 'top ' + mid(); }, end: function () { return 'bottom ' + mid(); }, onToggle: function (s) { if (s.isActive) setActive(i); } });
      else {
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setActive(i); }); }, { rootMargin: '-45% 0px -45% 0px' }).observe(it);
      }
    });
    if (ST) ST.create({ trigger: container, start: 'top 60%', end: 'bottom 60%', onUpdate: function (s) { railFill.style.setProperty('--p', s.progress.toFixed(4)); } });
    if (RM) { railFill.style.setProperty('--p', 1); sec.classList.add('xp-static'); return; }

    /* header: words roll up, outline sweeps through */
    var head = sec.querySelector('.section-header');
    gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 85%', once: true } })
      .from(head.querySelector('.section-eyebrow'), { autoAlpha: 0, y: 14, duration: .6, ease: 'power2.out' })
      .from(head.querySelectorAll('.xp-w-in'), { yPercent: 115, rotate: 4, duration: 1, stagger: .08, ease: 'power4.out' }, .1)
      .from(head.querySelector('.section-rule'), { scaleX: 0, duration: .9, ease: 'power3.inOut' }, .4)
      .from(aside, { autoAlpha: 0, x: -30, duration: .9, ease: 'power3.out' }, .3);

    items.forEach(function (it, i) {
      var card = it.querySelector('.timeline-card');
      var num = it.querySelector('.xp-num');
      var tl = gsap.timeline({ scrollTrigger: { trigger: it, start: 'top 84%', once: true } });
      tl.fromTo(card, { autoAlpha: 0, y: 90, rotateX: 14, clipPath: 'inset(14% 0% 0% 0% round 22px)' },
                      { autoAlpha: 1, y: 0, rotateX: 0, clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.15, ease: 'power4.out', clearProps: 'clipPath,transform' })
        .from(num, { scale: 1.6, autoAlpha: 0, duration: 1.2, ease: 'power3.out' }, .1)
        .from(it.querySelector('.role-type-tag'), { autoAlpha: 0, y: 12, duration: .5 }, .25)
        .from(it.querySelectorAll('.xp-line-in'), { yPercent: 110, duration: .9, ease: 'power4.out' }, .3)
        .fromTo(it.querySelectorAll('.xp-ghost'), { yPercent: -110 }, { yPercent: 110, duration: 1.1, ease: 'power2.inOut' }, .32)
        .from(it.querySelector('.role-company-info'), { autoAlpha: 0, y: 12, duration: .5 }, .5)
        .from(it.querySelector('.role-badge-date'), { autoAlpha: 0, scale: .6, duration: .6, ease: 'back.out(2)' }, .55)
        .from(it.querySelectorAll('.role-highlight-text, .role-responsibilities-title'), { autoAlpha: 0, y: 16, duration: .6, stagger: .08 }, .62)
        .from(it.querySelectorAll('.achievement-callout'), { autoAlpha: 0, x: -30, duration: .7, stagger: .12, ease: 'power3.out' }, .65)
        .from(it.querySelectorAll('.role-bullets li'), { autoAlpha: 0, x: 24, duration: .6, stagger: .07, ease: 'power3.out' }, .75)
        .from(it.querySelectorAll('.role-bullets li'), { '--bar': 0, duration: .6, stagger: .07 }, .85);
      it.querySelectorAll('.xp-dg-in').forEach(function (col) {
        tl.fromTo(col, { yPercent: 0 }, { yPercent: function () { return -100 * (col.children.length - 1) / col.children.length; }, duration: 1.3, ease: 'power3.out' }, .8);
      });
      /* once the numbers have landed, put the plain text back (exact spacing, selectable) */
      tl.add(function () { it.querySelectorAll('.achievement-callout strong[aria-label]').forEach(function (s) { s.textContent = s.getAttribute('aria-label'); s.removeAttribute('aria-label'); }); });
      /* the big number drifts slower than the card */
      gsap.fromTo(num, { y: 70 }, { y: -70, ease: 'none', scrollTrigger: { trigger: it, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    });
    ST.refresh();
  }
  if (RM || !window.gsap) {                                  // no motion: plain numbers
    sec.querySelectorAll('.achievement-callout strong[aria-label]').forEach(function (s) { s.textContent = s.getAttribute('aria-label'); s.removeAttribute('aria-label'); });
  }
  build();
  window.addEventListener('load', build);
  var lastView = root.getAttribute('data-view');
  new MutationObserver(function () {
    var v = root.getAttribute('data-view'); if (v === lastView) return; lastView = v;
    setTimeout(function () { build(); if (built && window.ScrollTrigger) window.ScrollTrigger.refresh(); }, 80);
  }).observe(root, { attributes: true, attributeFilter: ['data-view'] });
})();
