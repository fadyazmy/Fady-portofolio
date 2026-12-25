/* ==========================================================================
   HOME STORY + 3D CONTOUR BACKGROUND
   - Contour background: WebGL terrain lines seen in perspective, drifting with scroll (every page)
   - Home: clear glass frame drifting over the eyes (no blur), glass ring around the head, cursor reveal mask (only while the visitor moves the cursor or a finger), message card with signature,
     pixel wipes, case study with rolling numbers, top-reel phone pass, 3D horizontal work gallery.
   Respects prefers-reduced-motion (static layout, no pinning, one still frame of the background).
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) root.classList.add('hx-rm');
  (function () {
    var h = document.getElementById('hero'); if (!h) return; h.classList.add('fx-fin');
    if (!RM) return;                                          /* no letter animation: colour the surname directly */
    var t = h.querySelector('.hero-title'); if (!t || t.querySelector('.bt-word')) return;
    var m = /^(\s*\S+\s+)(\S+)(\s*)$/.exec(t.textContent); if (!m) return;
    t.textContent = m[1]; var s = document.createElement('span'); s.className = 'fin-acc'; s.textContent = m[2]; t.appendChild(s);
  })();   /* finale styling applies with or without motion */
  var TOUCH = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  var hxRoot = document.getElementById('hx-root');
  function onHome() { return root.classList.contains('site-locked'); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ------------------------------------------------------------------ 3D contour background */
  var bg = (function () {
    var cv = document.createElement('canvas');
    cv.className = 'hx-bgfx'; cv.setAttribute('aria-hidden', 'true');
    var back = document.createElement('div'); back.className = 'hx-backdrop';
    document.body.insertBefore(cv, document.body.firstChild);
    document.body.insertBefore(back, document.body.firstChild);
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { cv.remove(); return { back: back }; }
    var der = gl.getExtension('OES_standard_derivatives');
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = (der ? '#extension GL_OES_standard_derivatives : enable\n' : '') +
      'precision highp float;uniform vec2 R;uniform float T,S,D,V;uniform vec2 M;' +
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float fb(vec2 p){float s=0.,a=.55;mat2 r=mat2(.8,-.6,.6,.8);for(int i=0;i<4;i++){s+=a*n(p);p=r*p*2.03;a*=.5;}return s;}' +
      'void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;' +
      'float pit=-.95+.10*sin(S*.00045)+M.y*.05;float yaw=M.x*.08+.06*sin(S*.0003);' +
      'vec3 rd=normalize(vec3(uv.x,uv.y,-1.15));' +
      'float c=cos(pit),s=sin(pit);rd=vec3(rd.x,c*rd.y-s*rd.z,s*rd.y+c*rd.z);' +
      'float cy=cos(yaw),sy=sin(yaw);rd=vec3(cy*rd.x+sy*rd.z,rd.y,-sy*rd.x+cy*rd.z);' +
      'if(rd.y>-.02){gl_FragColor=vec4(0.);return;}' +
      'float t=1.6/-rd.y;vec2 q=vec2(rd.x,rd.z)*t*.16+vec2(T*.006,-S*.00055-T*.004);' +
      'float e=fb(q*1.6)+.45*fb(q*.6+3.1);float L=e*15.;float f=fract(L);' +
      (der ? 'float w=fwidth(L)*1.15;' : 'float w=.03;') +
      'float d=min(f,1.-f);float ln=1.-smoothstep(w*.6,w*1.6,d);' +
      'float major=1.-step(.01,abs(mod(floor(L+.5),5.)));' +
      'float fade=exp(-t*.12)*smoothstep(-.02,-.12,rd.y);' +
      'float a=ln*fade*(.24+.3*major)*(.7+.3*V);' +
      'vec3 col=mix(vec3(0.,.36,.22),vec3(0.,.9,.6),D);' +
      'gl_FragColor=vec4(col*a,a);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return { back: back }; }
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 'T', 'S', 'D', 'V', 'M'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var scale = 1;
    var lastW = 0, lastH = 0;
    function tallest() { return Math.max(window.innerHeight, document.documentElement.clientHeight, TOUCH ? (window.screen && screen.height) || 0 : 0); }
    function size() {
      var w = window.innerWidth, h = tallest();
      if (w === lastW && h <= lastH) return;          /* the mobile address bar only changes the height: keep the canvas as it is */
      lastW = w; lastH = Math.max(h, w === lastW ? lastH : 0);
      scale = TOUCH ? Math.min(DPR, 1.5) * .6 : Math.min(DPR, 1.5) * (w > 1600 ? .8 : 1);
      cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
      cv.style.height = h + 'px';
      gl.viewport(0, 0, cv.width, cv.height);
    }
    size(); window.addEventListener('resize', size);
    var mx = 0, my = 0, tmx = 0, tmy = 0;
    if (!TOUCH) window.addEventListener('pointermove', function (e) { tmx = e.clientX / window.innerWidth - .5; tmy = e.clientY / window.innerHeight - .5; }, { passive: true });
    var t0 = performance.now(), lastS = window.pageYOffset, vel = 0, lastOp = '', lastLz = null, busyUntil = 0;
    /* the lines drift very slowly on their own, so when nothing moves they are redrawn less often (same look, much less work);
       while the page scrolls or the cursor moves they run at full speed */
    function busy() { busyUntil = performance.now() + 400; }
    window.addEventListener('scroll', busy, { passive: true });
    window.addEventListener('pointermove', busy, { passive: true });
    window.addEventListener('wheel', busy, { passive: true });
    window.addEventListener('touchmove', busy, { passive: true });
    function draw(now) {
      var s = window.pageYOffset;
      vel = lerp(vel, Math.min(1, Math.abs(s - lastS) / 40), .08); lastS = s;
      mx = lerp(mx, tmx, .04); my = lerp(my, tmy, .04);
      var dark = root.getAttribute('data-theme') !== 'light';
      var stage = 0;                                                   // how much of the dark home story fills the screen
      if (onHome() && hxRoot) { var r = hxRoot.getBoundingClientRect(); stage = clamp(r.bottom / window.innerHeight, 0, 1); }
      var D = dark ? 1 : stage;
      /* only touch the page when something changed: writing styles every frame made the other animations re-measure the page each frame */
      var op = (dark ? 0 : stage).toFixed(3), lz = !dark && (!onHome() || stage < .35);
      if (op !== lastOp) { lastOp = op; back.style.opacity = op; }
      if (hxRoot && !onHome() && hxRoot.classList.contains('is-message')) hxRoot.classList.remove('is-message');
      if (hxRoot && lz !== lastLz) { lastLz = lz; hxRoot.classList.toggle('is-light-zone', lz); }
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, RM ? 0 : (now - t0) / 1000);
      gl.uniform1f(U.S, s); gl.uniform1f(U.D, D); gl.uniform1f(U.V, RM ? 0 : vel); gl.uniform2f(U.M, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (RM) { draw(t0); window.addEventListener('scroll', function () { draw(performance.now()); }, { passive: true }); window.addEventListener('resize', function () { draw(performance.now()); }); new MutationObserver(function () { draw(performance.now()); }).observe(root, { attributes: true }); }
    else { var n = 0; (function loop(now) { n++; var every = now < busyUntil ? (TOUCH ? 2 : 1) : (TOUCH ? 3 : 2); if (!document.hidden && n % every === 0 && !root.classList.contains('xp-intro-cover')) draw(now); requestAnimationFrame(loop); })(t0); }
    return { back: back };
  })();

  if (!hxRoot) return;

  /* ------------------------------------------------------------------ bar + menu (the theme buttons are handled in script.js) */
  var burger = document.getElementById('hx-burger'), menu = document.getElementById('hx-menu');
  function setMenu(open) {
    hxRoot.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (window.__lenis) { open ? window.__lenis.stop() : window.__lenis.start(); }
  }
  function markCurrent() {
    var path = location.pathname.replace(/\/$/, '') || '/', hash = location.hash, fileMode = location.protocol === 'file:';
    var view = root.getAttribute('data-view') || (onHome() ? 'home' : '');
    var map = { home: '/', about: '/about', skills: '/skills', experience: '/experience', projects: '/results', contact: '/contact' };
    [].slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      var href = a.getAttribute('href'), cur;
      if (view === 'work') cur = href === (/#ads/.test(hash) ? '/work#ads' : /#sites/.test(hash) ? '/work#sites' : '/work#reels');
      else cur = href === (map[view] || (fileMode ? '' : path));
      a.classList.toggle('is-current', !!cur);
      if (cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  burger.addEventListener('click', function () { markCurrent(); setMenu(!hxRoot.classList.contains('menu-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('popstate', function () { if (hxRoot.classList.contains('menu-open')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hxRoot.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });

  /* the story below lives only on the home page (each page is its own file) */
  if (!document.getElementById('hx-stage')) return;

  /* ------------------------------------------------------------------ work gallery + ads strip (from the site's own data) */
  var track = document.getElementById('hx-track');
  var vids = (typeof portfolioVideos !== 'undefined' && Array.isArray(portfolioVideos)) ? portfolioVideos.filter(Boolean) : [];
  /* the 480px copy of a thumbnail or ad for small spots (same picture, a third of the size) */
  var small = function (src, sizes) {
    if (!/^\/images\/(thumbs|ads)\/.+\.webp$/.test(src)) return '';
    return ' srcset="' + esc(src.replace(/\.webp$/, '-480.webp')) + ' 480w, ' + esc(src) + (/\/thumbs\//.test(src) ? ' 720w' : ' 800w') + '" sizes="' + sizes + '"';
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  vids.forEach(function (v, i) {
    var el = document.createElement('article'); el.className = 'hx-card';
    var href = v.instagramUrl || '/work#reels', ext = /^https?:/.test(href);
    el.innerHTML = '<span class="hx-card-idx" aria-hidden="true">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
      '<a href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + ' aria-label="' + esc(v.title) + (ext ? ' (opens in a new tab)' : '') + '">' +
      '<span class="hx-card-img"><img src="' + esc(v.thumbnail) + '"' + small(v.thumbnail, '300px') + ' alt="" loading="lazy" width="300" height="533">' +
      '<span class="hx-card-play" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></span></span>' +
      '<span class="hx-card-meta"><span class="hx-card-t">' + esc(v.title) + '</span>' + (v.views ? '<span class="hx-card-v">' + esc(v.views) + '</span>' : '') + '</span></a>';
    track.appendChild(el);
  });
  var adsRun = document.getElementById('hx-ads-run');
  var adImgs = [].slice.call(document.querySelectorAll('#ads img')).map(function (im) { return im.getAttribute('src'); }).filter(Boolean);
  if (!adImgs.length && adsRun && adsRun.getAttribute('data-ads')) adImgs = adsRun.getAttribute('data-ads').split(' ').filter(Boolean);   /* home: list written by tools/build_pages.py */
  if (adImgs.length && adsRun) {
    var html = adImgs.map(function (s) { return '<img src="' + esc(s) + '"' + small(s, '240px') + ' alt="" width="800" height="1000" decoding="async" draggable="false">'; }).join('');
    adsRun.innerHTML = html + html;
  } else if (adsRun) { adsRun.closest('.hx-ads').style.display = 'none'; }

  /* websites on home: the featured card is written in by tools/build_pages.py; the standalone file copies it from #sites */
  var sitesBox = document.getElementById('hx-sites-feature');
  if (sitesBox && !sitesBox.querySelector('.site-card')) {
    var srcCard = document.querySelector('#sites .site-card[data-featured]') || document.querySelector('#sites .site-card');
    if (srcCard) { var cl = srcCard.cloneNode(true); cl.removeAttribute('data-reveal'); cl.removeAttribute('data-featured'); cl.classList.remove('revealed', 'gsap-reveal'); cl.removeAttribute('style'); [].slice.call(cl.querySelectorAll('.site-num, .site-desc, .site-tags')).forEach(function (n) { n.remove(); }); sitesBox.appendChild(cl); }
    else sitesBox.closest('.hx-sites').style.display = 'none';
  }
  if (sitesBox) {
    var sitesSec = sitesBox.closest('.hx-sites');
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) sitesSec.classList.add('is-in'); else if (e.boundingClientRect.top > 0) sitesSec.classList.remove('is-in'); });
    }, { rootMargin: '0px 0px -18% 0px' }).observe(sitesSec);
    else sitesSec.classList.add('is-in');
  }

  /* ------------------------------------------------------------------ portrait: halo, reveal mask */
  var stage = document.getElementById('hx-stage'), pin = stage.querySelector('.hx-pin');
  var photo = document.getElementById('hx-photo'), lens = document.getElementById('hx-lens'), halo = document.querySelector('#hx-face .hx-halo');
  var cv = document.getElementById('hx-reveal'), ctx = cv.getContext('2d');
  var mk = document.createElement('canvas'), mx = mk.getContext('2d');
  var fog = document.createElement('canvas'), fx = fog.getContext('2d');
  var base = document.getElementById('hx-base');
  var alt = new Image(); alt.decoding = 'async'; alt.src = base.getAttribute('data-alt');
  /* opening: once the photo is ready it rises gently from below with a fade, together with the glass ring and frame.
     Played from here and not as a CSS animation: ScrollTrigger moves the pinned scene in the page on every refresh, and that restarts CSS animations */
  function rise() {
    stage.classList.add('is-open');
    if (RM) return;
    [base, halo, lens].forEach(function (el) {
      el.animate({ opacity: [0, getComputedStyle(el).opacity], translate: ['0 clamp(60px, 11vh, 110px)', '0 0'] },
        { duration: 1500, easing: 'cubic-bezier(.22,.7,.2,1)' });
    });
  }
  if (base.decode) base.decode().then(rise, rise); else rise();
  var W = 0, H = 0;
  function makeFog() {                                                       // grey smoke seen where the mask passes over empty background
    fog.width = 320; fog.height = 180;
    var s = document.createElement('canvas'); s.width = 16; s.height = 9; var sx = s.getContext('2d');
    var s2 = document.createElement('canvas'); s2.width = 40; s2.height = 23; var sx2 = s2.getContext('2d');
    for (var y = 0; y < 9; y++) for (var x = 0; x < 16; x++) { var g = 38 + Math.random() * 50; sx.fillStyle = 'rgb(' + g + ',' + (g + 3) + ',' + (g + 1) + ')'; sx.fillRect(x, y, 1, 1); }
    for (y = 0; y < 23; y++) for (x = 0; x < 40; x++) { var a = Math.random() * .22; sx2.fillStyle = 'rgba(255,255,255,' + a + ')'; sx2.fillRect(x, y, 1, 1); }
    fx.imageSmoothingEnabled = true; fx.imageSmoothingQuality = 'high';
    fx.drawImage(s, 0, 0, 320, 180); fx.globalCompositeOperation = 'overlay'; fx.drawImage(s2, 0, 0, 320, 180); fx.globalCompositeOperation = 'source-over';
  }
  makeFog();
  function size() {
    W = Math.round(pin.clientWidth * DPR); H = Math.round(pin.clientHeight * DPR);
    cv.width = mk.width = W; cv.height = mk.height = H;
  }
  size(); window.addEventListener('resize', size);

  var N = 16, seeds = []; for (var i = 0; i < N; i++) seeds.push({ a: Math.random() * 6.283, s: .5 + Math.random() * 1.5 });
  var P = { x: -1, y: -1, tx: -1, ty: -1, vx: 0, vy: 0, lastMove: -1e9, has: false };
  function blob(cx, cy, R, t) {
    var pts = [];
    for (var i = 0; i < N; i++) {
      var an = i / N * 6.2832, k = 1 + .34 * Math.sin(t * seeds[i].s * 1.9 + seeds[i].a) + .2 * Math.sin(t * 2.7 + i * 2.1);
      pts.push([cx + Math.cos(an) * R * k, cy + Math.sin(an) * R * k * .9]);
    }
    mx.beginPath();
    var m0 = [(pts[N - 1][0] + pts[0][0]) / 2, (pts[N - 1][1] + pts[0][1]) / 2]; mx.moveTo(m0[0], m0[1]);
    for (var j = 0; j < N; j++) { var c = pts[j], d = pts[(j + 1) % N]; mx.quadraticCurveTo(c[0], c[1], (c[0] + d[0]) / 2, (c[1] + d[1]) / 2); }
    mx.closePath(); mx.fill();
  }
  function face() {                                                           // face centre in stage pixels (device px)
    var pr = photo.getBoundingClientRect(), sr = pin.getBoundingClientRect();
    return { x: (pr.left - sr.left + pr.width * .5525) * DPR, y: (pr.top - sr.top + pr.height * .30) * DPR, w: pr.width * DPR, h: pr.height * DPR, r: pr, s: sr };
  }
  function pointer(e) {
    var r = pin.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
    if (!p) return;
    P.tx = (p.clientX - r.left) * DPR; P.ty = (p.clientY - r.top) * DPR; P.lastMove = performance.now(); P.has = true;
    if (P.x < 0) { P.x = P.tx; P.y = P.ty; }
  }
  pin.addEventListener('pointermove', pointer, { passive: true });
  pin.addEventListener('touchstart', pointer, { passive: true });
  pin.addEventListener('touchmove', pointer, { passive: true });

  var stageOn = true, quiet = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { stageOn = es[0].isIntersecting; }).observe(stage);
  var revealOn = true, lensX = 0, lensY = 0, t0 = performance.now(), hintGone = false, haloSpin = 0, lastSY = window.pageYOffset;
  var hint = document.getElementById('hx-hint');
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || !onHome() || !stageOn) return;
    if (!W || !H || W !== Math.round(pin.clientWidth * DPR)) { size(); if (!W || !H) return; }
    var t = (now - t0) / 1000, F = face();
    /* the face stays clean; only the thin glass ring around the head moves, and it turns a little more while the page scrolls */
    var sy = window.pageYOffset; haloSpin += clamp(sy - lastSY, -60, 60) * .12; lastSY = sy;
    /* clear glass frame: drifts and breathes over the eyes, leaning a little toward the cursor */
    if (lens) {
      var pull = 0, pdx = 0, pdy = 0;
      if (P.has && now - P.lastMove < 2500) { pdx = (P.tx - F.x) / DPR; pdy = (P.ty - F.y) / DPR; pull = clamp(1 - Math.hypot(pdx, pdy) / 420, 0, 1) * .16; }
      var wx = Math.sin(t * .9) * F.w / DPR * .045 + Math.sin(t * 2.3) * F.w / DPR * .012, wy = Math.sin(t * 1.3 + 1) * F.h / DPR * .014;
      lensX = lerp(lensX, wx + pdx * pull, .08); lensY = lerp(lensY, wy + pdy * pull * .6, .08);
      var lr = Math.sin(t * .7) * 3.5, ls = 1 + Math.sin(t * 1.7) * .04;
      lens.style.transform = 'translate(-50%,-50%) translate(' + lensX.toFixed(1) + 'px,' + lensY.toFixed(1) + 'px) rotate(' + lr.toFixed(2) + 'deg) scale(' + ls.toFixed(3) + ',' + (2 - ls).toFixed(3) + ')';
      var r1 = 44 + Math.sin(t * 1.1) * 8, r2 = 56 + Math.sin(t * 1.6 + 2) * 8, r3 = 52 + Math.sin(t * 1.3 + 4) * 10, r4 = 48 + Math.sin(t * .9 + 1) * 10;
      lens.style.borderRadius = r1.toFixed(0) + '% ' + (100 - r1).toFixed(0) + '% ' + r2.toFixed(0) + '% ' + (100 - r2).toFixed(0) + '% / ' + r3.toFixed(0) + '% ' + r4.toFixed(0) + '% ' + (100 - r4).toFixed(0) + '% ' + (100 - r3).toFixed(0) + '%';
    }
    if (halo) halo.style.transform = 'perspective(600px) rotateY(' + (Math.sin(t * .6) * 14).toFixed(2) + 'deg) rotateX(' + (Math.sin(t * .45) * 6).toFixed(2) + 'deg) rotateZ(' + (Math.sin(t * .3) * 3 + haloSpin).toFixed(2) + 'deg)';

    if (!revealOn || !alt.complete || !alt.naturalWidth) return;
    /* the reveal only follows a real cursor or finger: nothing covers the face on its own */
    var live = P.has && now - P.lastMove < (TOUCH ? 700 : 5000);
    quiet = live ? 0 : quiet + 1;
    if (quiet > 90) return;                                     // the mask has fully faded: nothing left to draw
    var px0 = P.x, py0 = P.y;
    P.vx += (P.tx - P.x) * .16; P.vy += (P.ty - P.y) * .16; P.vx *= .68; P.vy *= .68; P.x += P.vx; P.y += P.vy;
    mx.globalCompositeOperation = 'destination-out'; mx.fillStyle = 'rgba(0,0,0,' + (live ? .055 : .09) + ')'; mx.fillRect(0, 0, W, H);
    mx.globalCompositeOperation = 'source-over'; mx.fillStyle = '#fff';
    if (live && P.x >= 0) {
      var sp = clamp(Math.hypot(P.vx, P.vy) / (18 * DPR), 0, 1);
      var R = (TOUCH ? .055 : .068 + sp * .05) * Math.min(W * (TOUCH ? 1.4 : 1), H * 1.1);
      var steps = Math.max(1, Math.ceil(Math.hypot(P.x - px0, P.y - py0) / (R * .45)));
      for (var k = 1; k <= steps; k++) blob(lerp(px0, P.x, k / steps), lerp(py0, P.y, k / steps), R * (k === steps ? 1 : .85), t + k * .05);
    }
    /* compose: grey smoke + halftone portrait, kept only where the mask is */
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = .9; ctx.drawImage(fog, 0, 0, W, H); ctx.globalAlpha = 1;
    var ox = (F.r.left - F.s.left) * DPR, oy = (F.r.top - F.s.top) * DPR;
    ctx.drawImage(alt, ox, oy, F.w, F.h);
    ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mk, 0, 0);
    if (!hintGone && P.has && hint) { hintGone = true; hint.style.transition = 'opacity .6s'; hint.style.opacity = '0'; }
  }
  if (!RM) requestAnimationFrame(frame);
  else { revealOn = false; }

  /* ------------------------------------------------------------------ pixel wipe */
  var px = document.createElement('canvas'); px.className = 'hx-pixels'; px.setAttribute('aria-hidden', 'true');
  hxRoot.appendChild(px);
  var pctx = px.getContext('2d'), cells = [], COLS = 0, ROWS = 0;
  var pxW = 0, pxH = 0;
  function pxSize() {
    var w = window.innerWidth, h = Math.max(window.innerHeight, TOUCH ? (window.screen && screen.height) || 0 : 0);
    if (w === pxW && h <= pxH) return;                /* height-only change (address bar): keep the grid */
    pxW = w; pxH = h;
    var cs = w < 760 ? 34 : 54;
    COLS = Math.ceil(w / cs); ROWS = Math.ceil(h / cs); cells = [];
    px.width = COLS; px.height = ROWS; px.style.height = h + 'px';            // one canvas pixel per square, enlarged by CSS: a full-size canvas redrawn on every scroll step stuttered
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var bias = (ROWS - 1 - y) / ROWS;                                     // fills from the bottom up
      cells.push({ x: x, y: y, k: clamp(bias * .55 + Math.random() * .45, 0, 1), g: Math.random() });
    }
    pxDraw(lastP);
  }
  var lastP = 0;
  function pxDraw(p) {
    lastP = p;
    if (p <= 0.001) { px.style.display = 'none'; return; }
    px.style.display = 'block';
    pctx.clearRect(0, 0, COLS, ROWS);
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (p <= c.k - .07) continue;
      pctx.fillStyle = p >= c.k ? '#050807' : c.g > .5 ? 'rgba(0,229,153,.55)' : 'rgba(120,128,125,.7)';
      pctx.fillRect(c.x, c.y, 1, 1);
    }
  }
  pxSize(); window.addEventListener('resize', pxSize);

  /* ------------------------------------------------------------------ rolling stats (each character rolls into place) */
  var stats = [].slice.call(hxRoot.querySelectorAll('.hx-stats dd'));
  stats.forEach(function (dd) {
    var txt = dd.getAttribute('data-roll') || dd.textContent;
    dd.setAttribute('aria-label', txt); dd.textContent = '';
    txt.split('').forEach(function (ch, i) {
      var col = document.createElement('span'); col.className = 'col'; col.setAttribute('aria-hidden', 'true');
      if (/\d/.test(ch)) {
        var d = +ch, seq = [];
        for (var k = 0; k < 10 + i * 2; k++) seq.push((d + 1 + k) % 10);
        seq.push(d);
        col.innerHTML = seq.map(function (n) { return '<span class="ch">' + n + '</span>'; }).join('');
      } else { col.innerHTML = '<span class="ch">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>'; }
      dd.appendChild(col);
    });
  });

  /* title ghosts (outlined copy that rolls through the line) */
  [].slice.call(hxRoot.querySelectorAll('.hx-stack-l')).forEach(function (l) {
    var g = document.createElement('span'); g.className = 'hx-ghost'; g.setAttribute('aria-hidden', 'true'); g.textContent = l.textContent; l.appendChild(g);
  });

  /* ------------------------------------------------------------------ scroll story */
  if (RM || !window.gsap || !window.ScrollTrigger) {
    stats.forEach(function (dd) { [].slice.call(dd.querySelectorAll('.col')).forEach(function (c) { c.style.transform = 'translateY(' + -(c.children.length - 1) + 'em)'; }); });
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  var sig = hxRoot.querySelector('#hx-sig path'), sigLen = sig.getTotalLength();
  sig.style.strokeDasharray = sigLen; sig.style.strokeDashoffset = sigLen;
  var rows = [].slice.call(hxRoot.querySelectorAll('.hx-row'));

  /* growth line: redrawing its glow on every scroll step is what stuttered here, most of all on phones. So the line and its glow are
     painted once into a picture, and scrolling only slides a window open over it (two transforms, nothing is repainted) */
  var growth = (function () {
    var chart = document.getElementById('hx-chart'), svg = chart.querySelector('svg'), line = svg.querySelector('.hx-chart-line'), glow = svg.querySelector('#hxGlow');
    var win = document.createElement('div'), cv = document.createElement('canvas'), total = line.getTotalLength();
    win.className = 'hx-chart-draw'; win.appendChild(cv); chart.appendChild(win);
    line.style.display = 'none';
    var pts = [], STEPS = 240, w = 0, h = 0, dpr = 0, len = [], q = 0, job = 0;
    for (var i = 0; i <= STEPS; i++) pts.push(line.getPointAtLength(total * i / STEPS));
    function show() {                                          /* q: 0 = nothing drawn, 1 = the whole line */
      if (!w) return;
      var want = q * Math.max(total, len[STEPS]), k = 0, x = w;
      if (want < len[STEPS]) {
        while (len[k + 1] < want) k++;
        x = lerp(pts[k].x, pts[k + 1].x, (want - len[k]) / (len[k + 1] - len[k])) * w / 1000;
      }
      var off = w - Math.round(x * dpr) / dpr;
      win.style.visibility = q > 0 ? 'visible' : 'hidden';
      win.style.transform = 'translate3d(' + -off + 'px,0,0)'; cv.style.transform = 'translate3d(' + off + 'px,0,0)';
    }
    function paint() {
      var nw = chart.offsetWidth, nh = chart.offsetHeight, nd = Math.min(window.devicePixelRatio || 1, 3);
      if (!nw || !nh || (nw === w && nh === h && nd === dpr)) return;
      w = nw; h = nh; dpr = nd; len = [0];
      for (var i = 1; i <= STEPS; i++) len.push(len[i - 1] + Math.hypot((pts[i].x - pts[i - 1].x) * w / 1000, (pts[i].y - pts[i - 1].y) * h / 420));
      var pad = Math.ceil(h * .08), W = Math.round(w * dpr), H = Math.round((h + pad * 2) * dpr), id = ++job, img = new Image(), cs = getComputedStyle(line);
      win.style.top = -pad + 'px'; win.style.height = h + pad * 2 + 'px';
      img.onload = function () { if (id !== job) return; cv.width = W; cv.height = H; cv.getContext('2d').drawImage(img, 0, 0, W, H); };
      img.onerror = function () { if (id !== job) return; win.style.display = 'none'; line.style.display = ''; };       /* never leave the chart without its line */
      img.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><svg y="' + pad * dpr + '" width="' + W + '" height="' + h * dpr +
        '" viewBox="0 0 1000 420" preserveAspectRatio="none" overflow="visible">' + new XMLSerializer().serializeToString(glow) +
        '<path d="' + line.getAttribute('d') + '" fill="none" stroke="' + cs.stroke + '" stroke-width="' + parseFloat(cs.strokeWidth) * dpr + '" vector-effect="non-scaling-stroke" filter="url(#hxGlow)"/></svg></svg>');
      show();
    }
    paint(); ST.addEventListener('refresh', paint);
    return { get q() { return q; }, set q(v) { q = v; show(); } };
  })();

  var stageST = null, mm = gsap.matchMedia();
  mm.add({ mob: '(max-width: 760px)', desk: '(min-width: 761px)' }, function (c) {
    var mob = c.conditions.mob;

    /* 1. portrait -> grey message card, marquee, signature, then pixels close the scene */
    var s1 = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: stage, start: 'top top', end: '+=240%', scrub: .8, pin: pin, anticipatePin: 1,
        onUpdate: function (self) {
          hxRoot.classList.toggle('is-message', self.progress > .3 && self.progress < .97);
          revealOn = self.progress < .12;
          pxDraw(self.progress > .86 ? (self.progress - .86) / .14 : 0);
        } }
    });
    stageST = s1.scrollTrigger;
    s1.to('.hx-next, .hx-hint, .hx-scroll', { autoAlpha: 0, y: 24, duration: .2 }, 0)
      .to('.hx-reveal, #hx-face', { autoAlpha: 0, duration: .18 }, 0)
      .to(photo, { scale: mob ? .56 : .4, y: function () { var s = mob ? .56 : .4, h = photo.offsetHeight, ph = pin.clientHeight; return -(ph - h * s) / 2 + (mob ? -10 : 0); }, duration: 1 }, 0)
      .to('.hx-cardbg', { opacity: 1, duration: .45 }, .3)
      .to('#hx-base', { filter: 'grayscale(1) contrast(1.06)', duration: .5 }, .3)
      .to('.hx-marq', { opacity: 1, duration: .4 }, .3)
      .fromTo(rows[0], { xPercent: 0 }, { xPercent: -40, duration: 2.4, ease: 'none' }, .2)
      .fromTo(rows[1], { xPercent: -45 }, { xPercent: -5, duration: 2.4, ease: 'none' }, .2)
      .to('#hx-sig', { opacity: 1, duration: .1 }, .85)
      .to(sig, { strokeDashoffset: 0, duration: .8, ease: 'power1.inOut' }, .85)
      .to({}, { duration: .55 });

    /* 2. case study: pixels open, title rolls in, growth line draws, stats roll */
    var feat = document.getElementById('hx-feature');
    var fpin = feat.querySelector('.hx-pin');
    var lines = feat.querySelectorAll('.hx-stack-l');
    /* held in place by the browser itself (position: sticky): pinning from script grabbed the section up to 30px early, a visible jolt on touch scrolling */
    function room() { feat.style.height = fpin.offsetHeight + window.innerHeight * 2.3 + 'px'; }
    gsap.set(fpin, { position: 'sticky', top: 0 });
    room(); ST.addEventListener('refreshInit', room);
    var s2 = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: feat, start: 'top top', end: '+=230%', scrub: .8 }
    });
    ST.create({ trigger: feat, start: 'top bottom', end: 'top 25%', onUpdate: function (self) { if (self.progress > 0) pxDraw(1 - self.progress); }, onLeave: function () { pxDraw(0); } });
    gsap.set(feat.querySelectorAll('.hx-stack-l'), { yPercent: 105 });
    gsap.set(feat.querySelectorAll('.hx-ghost'), { yPercent: -105 });
    gsap.set(feat.querySelector('.hx-eyebrow'), { autoAlpha: 0 });
    gsap.set('.hx-stats > div', { autoAlpha: 0, y: 30 });
    s2.to({}, { duration: .05 })
      .to(feat.querySelector('.hx-eyebrow'), { autoAlpha: 1, duration: .2 }, .2)
      .to(lines, { yPercent: 0, duration: .5, stagger: .1 }, .25)
      .to(feat.querySelectorAll('.hx-ghost'), { yPercent: 105, duration: .6, stagger: .1, ease: 'power2.inOut' }, .3)
      .fromTo(growth, { q: 0 }, { q: 1, duration: 1, ease: 'none' }, .35)
      .to('.hx-chart-dot', { opacity: 1, duration: .1 }, 1.3)
      .to('.hx-chart-fill', { opacity: 1, duration: .5 }, 1.2)
      .to('.hx-feat-head', { y: mob ? -40 : -70, scale: .72, duration: .6, ease: 'power2.inOut' }, 1.35)
      .to('.hx-chart', { scaleY: .55, opacity: .55, duration: .6, ease: 'power2.inOut' }, 1.35)
      .to('.hx-stats > div', { autoAlpha: 1, y: 0, duration: .4, stagger: .08 }, 1.5);
    stats.forEach(function (dd, i) {
      [].slice.call(dd.querySelectorAll('.col')).forEach(function (col) {
        var n = col.children.length, at = 1.55 + i * .08;
        /* phones: move by a share of the column's own height, because clientHeight is rounded and the error adds up over every digit */
        if (mob) s2.fromTo(col, { yPercent: 0 }, { yPercent: -100 * (n - 1) / n, duration: .7, ease: 'power3.out' }, at);
        else s2.fromTo(col, { y: 0 }, { y: function () { return -(n - 1) * dd.clientHeight; }, duration: .7, ease: 'power3.out' }, at);
      });
    });
    s2.to({}, { duration: .4 });

    /* 3. top reel: the phone passes across the outlined number */
    var nums = document.getElementById('hx-numbers');
    gsap.timeline({ scrollTrigger: { trigger: nums, start: 'top top', end: '+=' + (mob ? 110 : 140) + '%', scrub: .6, pin: nums.querySelector('.hx-num-sticky'), anticipatePin: 1 } })
      .fromTo('.hx-big', { scale: 1.15, opacity: .4 }, { scale: .92, opacity: 1, ease: 'none', duration: 1 }, 0)
      .fromTo('#hx-phone', { x: function () { return window.innerWidth * .7; }, rotate: 12, rotateY: -35 },
        { x: function () { return -window.innerWidth * .7; }, rotate: -10, rotateY: 35, ease: 'none', duration: 1 }, 0)
      .fromTo('.hx-num-cap', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .2 }, .25)
      .to('.hx-num-cap', { autoAlpha: 0, y: -30, duration: .15 }, .8).scrollTrigger;

    /* 4. selected work: horizontal track, cards turn in 3D as they cross the centre */
    var works = document.getElementById('hx-works'), wpin = works.querySelector('.hx-pin');
    var cards = [].slice.call(track.children), bar = document.getElementById('hx-progress');
    function dist() { return Math.max(0, track.scrollWidth - window.innerWidth); }
    /* card centres are measured once (on refresh); while scrolling only the track position is read */
    var centres = [], base = 0;
    function measure() {
      var x = +gsap.getProperty(track, 'x') || 0;
      base = track.getBoundingClientRect().left - x;
      centres = cards.map(function (cd) { return cd.offsetLeft + cd.offsetWidth / 2; });
    }
    function turn() {
      if (!centres.length) measure();
      var vw = window.innerWidth, cx = vw / 2, x = +gsap.getProperty(track, 'x') || 0;
      for (var k = 0; k < cards.length; k++) {
        var a = clamp((base + x + centres[k] - cx) / vw, -1, 1), cd = cards[k];
        cd.style.transform = 'rotateY(' + (-a * (mob ? 18 : 38)).toFixed(2) + 'deg) translateZ(' + (-Math.abs(a) * (mob ? 120 : 220)).toFixed(1) + 'px) translateY(' + (Math.abs(a) * 30).toFixed(1) + 'px)';
        cd.style.opacity = (1 - Math.abs(a) * .45).toFixed(3);
      }
    }
    gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: works, start: 'top top', end: function () { return '+=' + Math.max(window.innerHeight, dist()); }, scrub: .7, pin: wpin, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (self) { bar.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')'; turn(); }, onRefresh: function () { measure(); turn(); } }
    }).scrollTrigger;
    turn();
    return function () { pxDraw(0); ST.removeEventListener('refreshInit', room); feat.style.height = ''; };
  });

  /* ------------------------------------------------------------------ finale: name, role, bio and buttons at the end of the home page */
  (function finale() {
    var hero = document.getElementById('hero');
    if (!hero) return;
    hero.classList.add('fx-fin');
    var role = hero.querySelector('.hero-role'), loc = hero.querySelector('.hero-location'), intro = hero.querySelector('.hero-intro'), acts = hero.querySelector('.hero-actions');
    [role, loc, intro, acts].forEach(function (e) { if (e) e.removeAttribute('data-reveal'); });
    /* the bio lights up word by word as you read down */
    var words = [];
    if (intro) {
      var walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT), nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.nodeValue.replace(/\s+/g, ' ').split(/(\s)/).forEach(function (part) {
          if (!part) return;
          if (part === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'fw'; s.textContent = part; frag.appendChild(s); words.push(s);
        });
        node.parentNode.replaceChild(frag, node);
      });
    }
    var vis = hero.querySelector('.bt-visual') || hero.querySelector('.hero-title');
    gsap.fromTo(vis, { scale: .82, transformOrigin: '50% 50%' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top bottom', end: 'top 25%', scrub: .6 } });
    if (role) gsap.fromTo(role, { autoAlpha: 0, y: 30, letterSpacing: '.18em' }, { autoAlpha: 1, y: 0, letterSpacing: '0em', duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: role, start: 'top 88%', toggleActions: 'play none none reverse' } });
    if (loc) gsap.fromTo(loc, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .7, delay: .15, ease: 'power3.out', scrollTrigger: { trigger: loc, start: 'top 90%', toggleActions: 'play none none reverse' } });
    if (words.length) {
      var lastLit = -1;
      var light = function (p) {                     /* words light up in reading order as the page scrolls */
        var N = words.length, head = p * (N + 10);
        if (Math.abs(head - lastLit) < .05) return; lastLit = head;
        for (var k = 0; k < N; k++) words[k].style.opacity = (.14 + .86 * clamp((head - k) / 10, 0, 1)).toFixed(3);
      };
      light(0);
      ST.create({ trigger: intro, start: 'top 82%', end: function () { var e = intro.getBoundingClientRect().bottom + window.pageYOffset - window.innerHeight * .6; return Math.min(e, ST.maxScroll(window) - 40); },
        invalidateOnRefresh: true, onUpdate: function (self) { light(self.progress); }, onRefresh: function (self) { light(self.progress); } });   /* fully lit before the page ends */
    }
    if (acts) gsap.fromTo(acts.children, { autoAlpha: 0, y: 34, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, stagger: .1, ease: 'back.out(1.7)', scrollTrigger: { trigger: acts, start: 'top 92%', toggleActions: 'play none none reverse' } });
  })();

  /* the story only exists on the home address: re-measure whenever the page view changes */
  var refreshT, wasHome = onHome(), wasView = root.getAttribute('data-view');
  new MutationObserver(function () {
    var h = onHome(), v = root.getAttribute('data-view');
    if (h === wasHome && v === wasView) return;
    wasHome = h; wasView = v;
    clearTimeout(refreshT);
    refreshT = setTimeout(function () {
      size(); ST.refresh();
      var sp = stageST ? stageST.progress : 0;   // redraw the wipe for where the page really is
      pxDraw(onHome() && sp > .86 && sp < 1 ? (sp - .86) / .14 : 0);
    }, 60);
  }).observe(root, { attributes: true, attributeFilter: ['class', 'data-view'] });
  window.addEventListener('load', function () { ST.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
