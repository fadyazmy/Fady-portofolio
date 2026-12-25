/* ==========================================================================
   EXPERIENCE: career timeline in the home-page style
   - opening sequence every time the page is opened: Since 2024 -> the four roles on a line -> Now -> Let's start,
     then the big year shrinks into the side panel and the rest of the intro melts into the page
   - sticky side panel: rolling year odometer, role counter, rail that fills as you read
   - each card flips over when you reach it, then its lines appear one by one as you scroll;
     scrolling back up flips the card back and hides its lines again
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
  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  /* ------------------------------------------------------------------ read the roles from the page */
  var roles = items.map(function (it) {
    var date = txt(it.querySelector('.date-tag'));
    var m = date.match(/([A-Za-z]+)\s+(20\d\d)/) || [0, 'jan', '2024'];
    var mi = Math.max(0, MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()));
    return { title: txt(it.querySelector('.role-title')), company: txt(it.querySelector('.role-company')).split(/\s+[—-]\s+/)[0],
             date: date, year: m[2], start: +m[2] * 12 + mi, live: /present/i.test(date) };
  });
  var first = roles.reduce(function (a, r) { return Math.min(a, r.start); }, 1e9);
  var nowD = new Date(), nowM = Math.max(nowD.getFullYear() * 12 + nowD.getMonth(), first + 1);
  var firstYear = Math.floor(first / 12);

  function reelCols(cls) {
    var cols = '';
    for (var c = 0; c < 4; c++) {
      var digits = ''; for (var d = 0; d < 10; d++) digits += '<span>' + d + '</span>';
      cols += '<span class="xp-col"><span class="' + cls + '">' + digits + '</span></span>';
    }
    return cols;
  }
  function setReels(reels, year, stagger) {
    String(year).split('').forEach(function (d, k) {
      var moving = reels[k].getAnimations && reels[k].getAnimations().length;     // already rolling: carry on without a pause
      reels[k].style.transitionDelay = (stagger && !moving ? k * 70 : 0) + 'ms';
      reels[k].style.transform = 'translateY(' + (-d * 10) + '%)';
    });
  }

  /* ------------------------------------------------------------------ side panel */
  var aside = document.createElement('aside');
  aside.className = 'xp-aside'; aside.setAttribute('aria-hidden', 'true');
  aside.innerHTML =
    '<div class="xp-a-top"><span class="xp-pulse"></span><span class="xp-since">Since</span></div>' +
    '<div class="xp-year">' + reelCols('xp-reel') + '</div>' +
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

  /* ------------------------------------------------------------------ cards: a front (the role, as written) and a back cover */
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
  function plainDigits(scope) {
    scope.querySelectorAll('.achievement-callout strong[aria-label]').forEach(function (s) { s.textContent = s.getAttribute('aria-label'); s.removeAttribute('aria-label'); });
  }
  var cards = items.map(function (it, i) {
    it.classList.add('xp-item'); it.removeAttribute('data-reveal');
    var card = it.querySelector('.timeline-card');
    var front = document.createElement('div'); front.className = 'xp-front';
    while (card.firstChild) front.appendChild(card.firstChild);
    card.appendChild(front);
    var back = document.createElement('div'); back.className = 'xp-back'; back.setAttribute('aria-hidden', 'true');
    back.innerHTML = '<span class="xp-back-num">' + pad(i + 1) + '</span><span class="xp-back-t">' + roles[i].title + '</span><span class="xp-back-co">' + roles[i].company + '</span><span class="xp-back-d">' + roles[i].date + '</span>';
    card.appendChild(back);
    var num = document.createElement('span'); num.className = 'xp-num'; num.setAttribute('aria-hidden', 'true'); num.textContent = pad(i + 1);
    front.insertBefore(num, front.firstChild);
    var glow = document.createElement('span'); glow.className = 'xp-glow'; glow.setAttribute('aria-hidden', 'true'); front.insertBefore(glow, front.firstChild);
    var h = it.querySelector('.role-title');
    if (h) { var t = h.textContent.trim(); h.innerHTML = '<span class="xp-line"><span class="xp-line-in">' + t + '</span><span class="xp-ghost" aria-hidden="true">' + t + '</span></span>'; }
    var tag = it.querySelector('.date-tag');
    if (tag && roles[i].live) { var dot = document.createElement('span'); dot.className = 'xp-live'; dot.setAttribute('aria-hidden', 'true'); tag.insertBefore(dot, tag.firstChild); }
    [].slice.call(it.querySelectorAll('.achievement-callout strong')).forEach(rollDigits);
    if (HOVER && !RM) {
      front.addEventListener('pointermove', function (e) {
        var r = front.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        front.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); front.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        front.style.setProperty('--rx', ((.5 - y) * 4).toFixed(2) + 'deg'); front.style.setProperty('--ry', ((x - .5) * 5).toFixed(2) + 'deg');
      });
      front.addEventListener('pointerleave', function () { front.style.setProperty('--rx', '0deg'); front.style.setProperty('--ry', '0deg'); });
    }
    /* the lines that appear one by one */
    var steps = [].slice.call(it.querySelectorAll('.role-type-tag, .role-title, .role-company-info, .role-badge-date, .role-highlight-text, .achievement-callout, .role-responsibilities-title, .role-bullets li'));
    steps.forEach(function (s) { s.classList.add('xp-step'); });
    return { it: it, card: card, front: front, num: num, steps: steps, flipped: false, pending: [], tweens: [] };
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
  function setActive(i, force) {
    if ((i === active && !force) || i < 0) return;
    var firstSet = active < 0; active = i;
    var r = roles[i];
    setReels(reels, r.year, !firstSet && !RM);
    idxIn.textContent = pad(i + 1);
    if (!firstSet && !RM) { idxIn.classList.remove('xp-pop'); void idxIn.offsetWidth; idxIn.classList.add('xp-pop'); }
    aTitle.textContent = r.title; aCo.textContent = r.company; aDate.textContent = r.date;
    var ar = aside.querySelector('.xp-a-role'); ar.classList.remove('xp-swap'); void ar.offsetWidth; if (!RM) ar.classList.add('xp-swap');
    pulse.classList.toggle('is-live', r.live); since.textContent = r.live ? 'Since · Now' : 'Since';
    railLis.forEach(function (li, k) { li.classList.toggle('is-on', k === i); li.classList.toggle('is-past', k < i); });
    items.forEach(function (it, k) { it.classList.toggle('is-active', k === i); });
  }
  setActive(0);

  if (RM || !window.gsap || !window.ScrollTrigger) {         // no motion: everything shown as it is
    plainDigits(sec);
    sec.classList.add('xp-static');
    var io = function (i) { return function (es) { es.forEach(function (e) { if (e.isIntersecting) setActive(i); }); }; };
    items.forEach(function (it, i) { new IntersectionObserver(io(i), { rootMargin: '-45% 0px -45% 0px' }).observe(it); });
    railFill.style.setProperty('--p', 1);
    return;
  }

  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  sec.classList.add('xp-anim');

  /* ------------------------------------------------------------------ opening sequence */
  var intro = document.createElement('div');
  intro.className = 'xp-intro';
  var span = nowM - first;
  var dots = roles.slice().sort(function (a, b) { return a.start - b.start; }).map(function (r, k) {
    var p = (r.start - first) / span;
    return '<li style="--x:' + (p * 100).toFixed(2) + '%" class="' + (k % 2 ? 'up' : 'down') + '" data-p="' + p.toFixed(4) + '"><i></i><span><b>' + r.company + '</b><small>' + r.date.split(/\s+[–-]\s+/)[0] + '</small></span></li>';
  }).join('');
  intro.innerHTML =
    '<div class="xpi-bg"></div>' +
    '<div class="xpi-inner" aria-hidden="true">' +
      '<p class="xpi-eyebrow"><span>My Experience</span></p>' +
      '<div class="xpi-since"><span>Since</span></div>' +
      '<div class="xpi-year">' + reelCols('xpi-reel') + '</div>' +
      '<div class="xpi-track"><span class="xpi-line"><span class="xpi-line-fill"></span></span><span class="xpi-head"></span><ol>' + dots + '</ol><span class="xpi-now">Now</span></div>' +
      '<div class="xpi-start"><span class="xpi-start-in">Let\'s start</span><span class="xpi-start-ghost">Let\'s start</span></div>' +
    '</div>';
  document.body.appendChild(intro);
  var iReels = [].slice.call(intro.querySelectorAll('.xpi-reel'));
  var iBg = intro.querySelector('.xpi-bg'), iYear = intro.querySelector('.xpi-year');
  var iRest = [intro.querySelector('.xpi-eyebrow'), intro.querySelector('.xpi-since'), intro.querySelector('.xpi-track'), intro.querySelector('.xpi-start')];
  var aYear = aside.querySelector('.xp-year'), aRest = [aside.querySelector('.xp-a-top'), aside.querySelector('.xp-a-meta'), aside.querySelector('.xp-rail')];
  var introTl = null;

  function lock(on) {
    root.classList.toggle('xp-intro-on', on);
    root.classList.toggle('xp-intro-cover', on);               // fully covered: hx.js rests the background until the cover fades
    if (window.__lenis) { on ? window.__lenis.stop() : window.__lenis.start(); }
  }
  function endIntro() {
    if (introTl) { introTl.kill(); introTl = null; }
    gsap.set(intro, { autoAlpha: 0 });
    gsap.set([aYear].concat(aRest), { autoAlpha: 1, y: 0 });
    lock(false);
  }
  function playIntro(done) {
    if (introTl) introTl.kill();
    window.scrollTo({ top: 0, behavior: 'instant' });
    lock(true);
    iReels.forEach(function (r) { r.style.transitionDuration = ''; });
    setReels(iReels, firstYear, false);
    var line = intro.querySelector('.xpi-line-fill'), head = intro.querySelector('.xpi-head'), track = intro.querySelector('.xpi-track'), lis = [].slice.call(intro.querySelectorAll('.xpi-track li'));
    gsap.set(intro, { autoAlpha: 1, pointerEvents: 'auto' });
    gsap.set(iBg, { autoAlpha: 1 });
    gsap.set(iRest, { autoAlpha: 1, y: 0 });
    gsap.set(iYear, { x: 0, y: 0, scale: 1, transformOrigin: '0 0' });
    gsap.set(lis, { autoAlpha: 0, scale: .4 });
    var T0 = 1.0, DUR = 1.7, X = T0 + DUR + 1.05;
    var tl = introTl = gsap.timeline({ onComplete: function () { introTl = null; lock(false); gsap.set(intro, { autoAlpha: 0 }); done(); } });
    tl.fromTo(intro.querySelector('.xpi-eyebrow span'), { yPercent: 110 }, { yPercent: 0, duration: .6, ease: 'power3.out' }, 0)
      .fromTo(intro.querySelector('.xpi-since span'), { yPercent: 110 }, { yPercent: 0, duration: .7, ease: 'power4.out' }, .15)
      .fromTo(intro.querySelectorAll('.xpi-year .xp-col'), { yPercent: 110 }, { yPercent: 0, duration: .8, stagger: .07, ease: 'power4.out' }, .3)
      .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: 'power1.inOut' }, T0)
      .fromTo(head, { x: 0, autoAlpha: 0 }, { x: function () { return track.offsetWidth; }, autoAlpha: 1, duration: DUR, ease: 'power1.inOut' }, T0)
      .fromTo(intro.querySelector('.xpi-now'), { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: .4 }, T0 + DUR - .15);
    /* each role pops when the line reaches it; the year rolls through to today in one move while the line crosses the years */
    var ease = gsap.parseEase('power1.inOut');
    var timeAt = function (p) { var lo = 0, hi = 1; for (var k = 0; k < 24; k++) { var m = (lo + hi) / 2; if (ease(m) < p) lo = m; else hi = m; } return T0 + lo * DUR; };
    lis.forEach(function (li) { tl.to(li, { autoAlpha: 1, scale: 1, duration: .45, ease: 'back.out(2.4)' }, timeAt(+li.getAttribute('data-p'))); });
    var lastYear = Math.floor(nowM / 12);
    if (lastYear > firstYear) {
      var yearAt = function (y) { return timeAt((y * 12 - first) / span); }, from = yearAt(firstYear + 1);
      tl.call(function () {
        iReels.forEach(function (r) { r.style.transitionDuration = (yearAt(lastYear) + .7 - from).toFixed(2) + 's'; });
        setReels(iReels, lastYear, false);
      }, null, from);
    }
    tl.fromTo(intro.querySelector('.xpi-start-in'), { yPercent: 110 }, { yPercent: 0, duration: .8, ease: 'power4.out' }, T0 + DUR + .15)
      .fromTo(intro.querySelector('.xpi-start-ghost'), { yPercent: -110 }, { yPercent: 110, duration: 1, ease: 'power2.inOut' }, T0 + DUR + .2);

    /* the intro becomes the page: the big year shrinks and flies into the side panel, everything else melts away */
    var fly = { dx: 0, dy: 0, s: 1 };
    tl.call(function () {
      setReels(iReels, roles[Math.max(0, active)].year, false);
      var f = iYear.getBoundingClientRect(), t = aYear.getBoundingClientRect();
      fly.s = t.height / f.height; fly.dx = t.left - f.left; fly.dy = t.top - f.top;
      gsap.set(intro, { pointerEvents: 'none' });
      root.classList.remove('xp-intro-cover');
      playHeader();
    }, null, X - .02)
      .to(iBg, { autoAlpha: 0, duration: 1.1, ease: 'power2.inOut' }, X)
      .to(iRest, { autoAlpha: 0, y: -26, duration: .55, stagger: .05, ease: 'power2.in' }, X)
      .to(iYear, { x: function () { return fly.dx; }, y: function () { return fly.dy; }, scale: function () { return fly.s; }, duration: 1.1, ease: 'power3.inOut' }, X + .05)
      .call(function () { gsap.set(aYear, { autoAlpha: 1 }); gsap.set(iYear, { autoAlpha: 0 }); }, null, X + 1.15)
      .fromTo(aRest, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .09, ease: 'power3.out' }, X + 1.05)
      .set(iYear, { autoAlpha: 1 }, X + 1.75);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && introTl) introTl.progress(1); });

  /* ------------------------------------------------------------------ cards: flip, then lines one by one; all of it reverses when scrolling back up */
  var triggers = [];
  function past(st) { return st && st.scroll() > st.start; }
  function show(s) {
    if (s.classList.contains('is-in')) return;
    s.classList.add('is-in');
    if (s.classList.contains('achievement-callout')) {
      var cols = s.querySelectorAll('.xp-dg-in');
      cols.forEach(function (col) { gsap.fromTo(col, { yPercent: 0 }, { yPercent: -100 * (col.children.length - 1) / col.children.length, duration: 1.3, ease: 'power3.out' }); });
      clearTimeout(s.__plain);
      if (cols.length) s.__plain = setTimeout(function () { if (s.classList.contains('is-in')) plainDigits(s); }, 1400);
    }
  }
  function hide(s) {
    if (!s.classList.contains('is-in')) return;
    s.classList.remove('is-in');
    if (s.classList.contains('achievement-callout')) {
      clearTimeout(s.__plain);
      s.querySelectorAll('.xp-dg-in').forEach(function (col) { gsap.killTweensOf(col); });
      s.querySelectorAll('strong').forEach(function (st) { if (!st.hasAttribute('aria-label')) rollDigits(st); });
    }
  }
  function flipTo(c, front) {
    if (c.flip) c.flip.kill();
    c.flipped = false;
    c.flip = gsap.to(c.card, { rotateY: front ? 0 : 180, y: front ? 0 : 40, duration: front ? 1.15 : .8, ease: 'power3.inOut', onComplete: function () {
      if (!front) return;
      c.flipped = true;
      var k = 0;                                               // lines already scrolled past come in one after another
      c.steps.forEach(function (s) { if (past(s.__st)) { var d = k++ * 120; setTimeout(function () { if (c.flipped && past(s.__st)) show(s); }, d); } });
    } });
  }
  function resetCards() {
    triggers.forEach(function (t) { t.kill(); }); triggers = [];
    cards.forEach(function (c) {
      if (c.flip) c.flip.kill();
      c.tweens.forEach(function (t) { t.kill(); }); c.tweens = [];
      c.flipped = false;
      gsap.set(c.card, { rotateY: 180, y: 40 });
      c.steps.forEach(hide);
    });
  }
  function armCards() {
    cards.forEach(function (c) {
      triggers.push(ST.create({ trigger: c.it, start: 'top 84%',
        onEnter: function () { flipTo(c, true); },
        onLeaveBack: function () { c.steps.forEach(hide); flipTo(c, false); } }));
      c.steps.forEach(function (s) {
        s.__st = ST.create({ trigger: s, start: 'top 90%',
          onEnter: function () { if (c.flipped) show(s); },
          onLeaveBack: function () { hide(s); } });
        triggers.push(s.__st);
      });
      c.tweens.push(gsap.fromTo(c.num, { y: 70 }, { y: -70, ease: 'none', scrollTrigger: { trigger: c.it, start: 'top bottom', end: 'bottom top', scrub: .6 } }));
    });
  }

  /* ------------------------------------------------------------------ panel + header */
  var mid = function () { return window.innerWidth <= 900 ? '62%' : '55%'; };
  items.forEach(function (it, i) {
    ST.create({ trigger: it, start: function () { return 'top ' + mid(); }, end: function () { return 'bottom ' + mid(); }, onToggle: function (s) { if (s.isActive) setActive(i); } });
  });
  ST.create({ trigger: container, start: 'top 60%', end: 'bottom 60%', onUpdate: function (s) { railFill.style.setProperty('--p', s.progress.toFixed(4)); } });
  var headEl = sec.querySelector('.section-header');
  function playHeader() {
    gsap.timeline()
      .fromTo(headEl.querySelector('.section-eyebrow'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out' })
      .fromTo(headEl.querySelectorAll('.xp-w-in'), { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1, stagger: .08, ease: 'power4.out' }, .05)
      .fromTo(headEl.querySelector('.section-rule'), { scaleX: 0 }, { scaleX: 1, duration: .9, ease: 'power3.inOut' }, .3);
  }

  /* ------------------------------------------------------------------ every time the Experience page is opened */
  function visible() { return root.getAttribute('data-view') === 'experience' && sec.offsetParent !== null; }
  var showing = false;
  function open() {
    showing = true;
    resetCards();
    gsap.set(headEl.querySelectorAll('.xp-w-in'), { yPercent: 115 });
    gsap.set(headEl.querySelector('.section-eyebrow'), { autoAlpha: 0 });
    gsap.set(headEl.querySelector('.section-rule'), { scaleX: 0 });
    gsap.set([aYear].concat(aRest), { autoAlpha: 0 });
    setActive(0, true);
    ST.refresh();
    playIntro(function () { armCards(); ST.refresh(); });
  }
  function close() { showing = false; endIntro(); }
  function check() { var v = visible(); if (v && !showing) open(); else if (!v && showing) close(); }
  var lastView = root.getAttribute('data-view');
  new MutationObserver(function () {
    var v = root.getAttribute('data-view'); if (v === lastView) return; lastView = v;
    setTimeout(check, 60);
  }).observe(root, { attributes: true, attributeFilter: ['data-view'] });
  if (document.readyState === 'complete') check(); else window.addEventListener('load', check);
  setTimeout(check, 50);
})();
