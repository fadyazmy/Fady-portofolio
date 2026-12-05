/* ==========================================================================
   CONTACT: told in the same language as the home page
   - first screen: only "Let's Connect" with the Cairo location and live time
   - scrolling: "Let's Connect" shrinks to the top and stays there; everything passes underneath it
   - the channels are giant single lines of type that slide sideways with the scroll (like the home marquee);
     the line being read lights up, the others stay outlined
   - a pixel wipe, then "Send a Direct Email": a rolling title and plain lines to write on
   Every address, link and form field keeps working exactly as before (the form still posts to Formspree).
   ========================================================================== */
(function () {
  'use strict';
  var sec = document.getElementById('contact');
  if (!sec) return;
  var root = document.documentElement;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var head = sec.querySelector('.section-header'), title = sec.querySelector('.section-title');
  if (!head || !title) return;
  sec.querySelectorAll('[data-reveal]').forEach(function (e) { e.removeAttribute('data-reveal'); });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------------------------ "Let's Connect" */
  var label = title.textContent.trim();
  title.setAttribute('aria-label', label);
  title.innerHTML = label.split(' ').map(function (w) {
    return '<span class="ct-word" aria-hidden="true">' + w.split('').map(function (ch) { return '<span class="ct-ch"><span class="ct-ch-in">' + ch + '</span></span>'; }).join('') + '</span>';
  }).join('<span class="ct-sp" aria-hidden="true"> </span>');
  var headIn = document.createElement('div'); headIn.className = 'ct-head-in';
  while (head.firstChild) headIn.appendChild(head.firstChild);
  var band = document.createElement('div'); band.className = 'ct-band'; band.setAttribute('aria-hidden', 'true');
  head.appendChild(band); head.appendChild(headIn);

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

  var stamp = document.createElement('div');
  stamp.className = 'ct-stamp'; stamp.setAttribute('aria-hidden', 'true');
  stamp.innerHTML = '<svg viewBox="0 0 200 200"><defs><path id="ctCircle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>' +
    '<text><textPath href="#ctCircle" startOffset="0" textLength="486" lengthAdjust="spacing">SOCIAL MEDIA MANAGER · CAIRO, EGYPT · 45M+ VIEWS · </textPath></text></svg>' +
    '<span class="ct-stamp-core"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></span>';
  headIn.appendChild(stamp);

  /* ------------------------------------------------------------------ channels: giant single lines of type */
  var infoCol = sec.querySelector('.contact-info-col'), infoCard = sec.querySelector('.contact-details-card');
  var infoTitle = infoCard ? infoCard.querySelector('.contact-card-title') : null;
  var stage = document.createElement('div'); stage.className = 'ct-stage';
  var lines = document.createElement('div'); lines.className = 'ct-lines';
  var methods = [].slice.call(sec.querySelectorAll('.contact-method-item'));
  var socials = [].slice.call(sec.querySelectorAll('.social-btn'));
  var n = 0;
  function addLine(build) {
    n++;
    var row = document.createElement('div'); row.className = 'ct-line';
    var track = document.createElement('div'); track.className = 'ct-track';
    var k = document.createElement('span'); k.className = 'ct-k'; k.setAttribute('aria-hidden', 'true'); k.textContent = '0' + n;
    track.appendChild(k); build(track);
    row.appendChild(track); lines.appendChild(row);
  }
  methods.forEach(function (m) {
    var lab = m.querySelector('.method-label'), val = m.querySelector('.method-value'), copy = m.querySelector('.copy-btn');
    if (!val) return;
    addLine(function (track) {
      var tag = document.createElement('span'); tag.className = 'ct-tag'; tag.textContent = lab ? lab.textContent.trim() : '';
      track.appendChild(tag);
      val.classList.add('ct-v'); track.appendChild(val);
      if (val.tagName === 'A') { var ar = document.createElement('span'); ar.className = 'ct-arrow'; ar.setAttribute('aria-hidden', 'true'); ar.textContent = '↗'; val.appendChild(ar); }
      if (copy) { copy.classList.add('ct-copy'); track.appendChild(copy); }
    });
  });
  if (socials.length) addLine(function (track) {
    var tag = document.createElement('span'); tag.className = 'ct-tag'; tag.textContent = 'Social'; track.appendChild(tag);
    socials.forEach(function (s, i) {
      var nm = (s.querySelector('span') || s).textContent.trim();
      var a = document.createElement('a');
      a.href = s.getAttribute('href'); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.className = 'ct-v';
      a.setAttribute('aria-label', s.getAttribute('aria-label') || nm);
      a.innerHTML = esc(nm) + '<span class="ct-arrow" aria-hidden="true">↗</span>';
      if (i) { var dot = document.createElement('span'); dot.className = 'ct-dotsep'; dot.setAttribute('aria-hidden', 'true'); dot.textContent = '·'; track.appendChild(dot); }
      track.appendChild(a);
    });
  });
  if (infoTitle) { infoTitle.classList.add('ct-eyebrow'); stage.appendChild(infoTitle); }
  stage.appendChild(lines);
  if (infoCol) { infoCol.innerHTML = ''; infoCol.appendChild(stage); }
  var rows = [].slice.call(lines.children);

  /* ------------------------------------------------------------------ the email form: plain lines to write on */
  var formCol = sec.querySelector('.contact-form-col'), formCard = sec.querySelector('.contact-form-card');
  var formTitle = formCard ? formCard.querySelector('.form-title') : null;
  if (formTitle) {
    var ft = formTitle.textContent.trim();
    formTitle.setAttribute('aria-label', ft);
    formTitle.innerHTML = '<span class="ct-ft"><span class="ct-ft-in" aria-hidden="true">' + esc(ft) + '</span><span class="ct-ft-ghost" aria-hidden="true">' + esc(ft) + '</span></span>';
  }
  var groups = [].slice.call(sec.querySelectorAll('.form-group'));
  groups.forEach(function (g) {
    var b = document.createElement('span'); b.className = 'ct-base'; b.setAttribute('aria-hidden', 'true'); g.appendChild(b);
    var l = document.createElement('span'); l.className = 'ct-underline'; l.setAttribute('aria-hidden', 'true'); g.appendChild(l);
  });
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

  /* ------------------------------------------------------------------ pixel wipe (same as the home page) */
  var px = document.createElement('canvas'); px.className = 'ct-pixels'; px.setAttribute('aria-hidden', 'true');
  document.body.appendChild(px);
  var pctx = px.getContext('2d'), cells = [], COLS = 0, ROWS = 0, lastP = 0;
  function pxSize() {
    px.width = Math.round(window.innerWidth * DPR); px.height = Math.round(window.innerHeight * DPR);
    var cs = (window.innerWidth < 760 ? 34 : 54) * DPR;
    COLS = Math.ceil(px.width / cs); ROWS = Math.ceil(px.height / cs); cells = [];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) cells.push({ x: x, y: y, k: Math.min(1, ((ROWS - 1 - y) / ROWS) * .55 + Math.random() * .45), g: Math.random() });
    pxDraw(lastP);
  }
  function pxDraw(p) {
    lastP = p;
    if (p <= .001) { px.style.display = 'none'; return; }
    px.style.display = 'block';
    var bg = getComputedStyle(document.body).getPropertyValue('--bg-primary').trim() || '#0a0d14';
    var cw = px.width / COLS, ch = px.height / ROWS;
    pctx.clearRect(0, 0, px.width, px.height);
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (p >= c.k) { pctx.fillStyle = bg; pctx.fillRect(Math.floor(c.x * cw), Math.floor(c.y * ch), Math.ceil(cw), Math.ceil(ch)); }
      else if (p > c.k - .07) { pctx.fillStyle = c.g > .5 ? 'rgba(0,229,153,.55)' : 'rgba(120,128,125,.6)'; pctx.fillRect(Math.floor(c.x * cw), Math.floor(c.y * ch), Math.ceil(cw), Math.ceil(ch)); }
    }
  }
  pxSize(); window.addEventListener('resize', pxSize);

  /* ------------------------------------------------------------------ scroll story (rebuilt every time the page opens) */
  var parts = [];
  function kill() { parts.forEach(function (p) { if (p.scrollTrigger) p.scrollTrigger.kill(); if (p.kill) p.kill(); }); parts = []; pxDraw(0); }
  function setOn(i) { rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); }); }
  var bandH = 0, openTl = null;
  function build(opening) {
    kill();
    gsap.set([title, band].concat(rows.map(function (r) { return r.querySelector('.ct-track'); })), { clearProps: 'transform,opacity,visibility' });
    var vh = window.innerHeight, vw = window.innerWidth, mob = vw <= 760;
    var chars = title.querySelectorAll('.ct-ch-in');

    /* 1. opening: letters drop, the clock and stamp come in */
    if (opening !== false) { if (openTl) openTl.kill(); openTl = gsap.timeline()
      .fromTo(headIn.querySelector('.section-eyebrow'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }, 0)
      .fromTo(chars, { yPercent: 120, rotate: 8 }, { yPercent: 0, rotate: 0, duration: .9, stagger: .035, ease: 'back.out(1.6)' }, .1)
      .fromTo(headIn.querySelector('.section-rule'), { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power3.inOut' }, .5)
      .fromTo(live, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power3.out' }, .65)
      .fromTo(stamp, { autoAlpha: 0, scale: .4, rotate: -120 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'power3.out' }, .5); }

    /* 2. "Let's Connect" travels to the top, shrinks and stays; the location and time tuck in under it */
    var bar = 66, s = mob ? .52 : .4;
    /* measured from the layout (not the screen), so a running animation can't throw it off */
    var top0 = headIn.offsetTop + title.offsetTop, th = title.offsetHeight, liveTop = headIn.offsetTop + live.offsetTop, lh = live.offsetHeight;
    var titleY = -top0 + 10;
    var liveY = (10 + th * s + 8) - liveTop;
    bandH = 10 + th * s + 8 + lh + 18;
    var shrink = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=' + Math.round(vh * .6), scrub: .5 } });
    shrink.to(title, { y: titleY, scale: s, transformOrigin: '50% 0%', ease: 'none', duration: 1 }, 0)
      .to(live, { y: liveY, scale: mob ? .9 : 1, ease: 'none', duration: 1 }, 0)
      .to([headIn.querySelector('.section-eyebrow'), headIn.querySelector('.section-rule'), stamp], { autoAlpha: 0, duration: .4, ease: 'none' }, 0)
      .fromTo(band, { autoAlpha: 0, height: bandH }, { autoAlpha: 1, height: bandH, duration: .6, ease: 'none' }, .4);
    parts.push(shrink);

    /* 3. channels: giant single lines that slide sideways, one lights up at a time */
    var avail = vw - (mob ? 32 : 120);
    var tl = gsap.timeline({ scrollTrigger: { trigger: infoCol, start: 'top ' + Math.round(bar + bandH - 6), end: '+=' + Math.round(vh * (mob ? 2.2 : 2.4)), scrub: .7, pin: true, anticipatePin: 1,
      onUpdate: function (st) {
        var p = st.progress, idx = Math.min(rows.length - 1, Math.floor(Math.max(0, p - .12) / .78 * rows.length));
        setOn(p < .08 ? -1 : idx);
        pxDraw(p > .9 ? (p - .9) / .1 : 0);
      },
      onLeaveBack: function () { setOn(-1); pxDraw(0); } } });
    if (infoTitle) tl.fromTo(infoTitle, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .08, ease: 'power3.out' }, 0);
    rows.forEach(function (r, i) {
      var track = r.querySelector('.ct-track');
      var w = track.scrollWidth, over = Math.max(0, w - avail), dir = i % 2 ? 1 : -1, swing = vw * (mob ? .18 : .1);
      tl.fromTo(track, { yPercent: 110 }, { yPercent: 0, duration: .08, ease: 'power3.out' }, .02 + i * .025);
      tl.fromTo(track, { x: dir < 0 ? swing : -over - swing }, { x: dir < 0 ? -over - swing * .4 : swing * .4, duration: 1, ease: 'none' }, 0);
    });
    parts.push(tl);

    /* 4. the pixels open onto "Send a Direct Email": rolling title, lines draw one by one */
    parts.push(ST.create({ trigger: formCol, start: 'top bottom', end: 'top 40%', onUpdate: function (st) { pxDraw(1 - st.progress); }, onLeave: function () { pxDraw(0); } }));
    var ftl = gsap.timeline({ scrollTrigger: { trigger: formCol, start: 'top 75%', end: mob ? 'top 5%' : 'top 15%', scrub: .6 } });
    if (formTitle) {
      ftl.fromTo(formTitle.querySelector('.ct-ft-in'), { yPercent: 110 }, { yPercent: 0, duration: .35, ease: 'power3.out' }, 0)
         .fromTo(formTitle.querySelector('.ct-ft-ghost'), { yPercent: -110 }, { yPercent: 110, duration: .5, ease: 'power2.inOut' }, .05);
    }
    groups.forEach(function (g, i) {
      ftl.fromTo(g.querySelector('.ct-base'), { scaleX: 0 }, { scaleX: 1, duration: .3, ease: 'none' }, .25 + i * .14)
         .fromTo(g.querySelector('.form-label'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .2 }, .28 + i * .14);
    });
    if (btn) ftl.fromTo(btn, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .25, ease: 'power3.out' }, .3 + groups.length * .14);
    parts.push(ftl);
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
    else if (!v && showing) { showing = false; kill(); }
  }
  var lastView = root.getAttribute('data-view');
  new MutationObserver(function () { var v = root.getAttribute('data-view'); if (v === lastView) return; lastView = v; setTimeout(check, 60); })
    .observe(root, { attributes: true, attributeFilter: ['data-view'] });
  var rw = window.innerWidth, rT = 0;
  window.addEventListener('resize', function () {
    if (!showing || Math.abs(window.innerWidth - rw) < 40) return;
    rw = window.innerWidth; clearTimeout(rT); rT = setTimeout(function () { build(false); }, 200);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (showing) setTimeout(function () { build(false); }, 60); });
  check();
})();
