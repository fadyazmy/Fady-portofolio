/* ==========================================================================
   FADY GUIDE: a small round Fady that follows the visitor through the site,
   moves to each section, talks in a speech bubble (mouth moves while he talks),
   complains when the page is scrolled too fast and ducks when something nearly hits him.
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOUCH = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var SRC = '/images/hx/fady-azmy-portrait-cutout.webp';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var lastPick = new Map();
  function pick(a) {                                     // random, but never the same line twice in a row
    if (a.length < 2) return a[0];
    var prev = lastPick.get(a), i;
    do { i = Math.floor(Math.random() * a.length); } while (i === prev);
    lastPick.set(a, i); return a[i];
  }
  function onHome() { return root.classList.contains('site-locked'); }
  function mob() { return window.innerWidth <= 760; }

  /* ------------------------------------------------------------------ what he says
     Each moment has several versions; a different one is picked every time, so he never sounds scripted.
     Every number here comes from the site itself. */
  var LINES = {
    intro: [
      ["Hey, it's me, Fady! Let me walk you through my work."],
      ["Hi there! I'm Fady. Come on, I'll show you around."],
      ["Welcome! I'm Fady, and this is my work. Let's go."],
      ["Hey! Fady here. Scroll with me, I'll explain everything."]
    ],
    caseA: [
      ["This is one of my reels: 'A Message to My Manager'.", "Watch that line. That's the views going up."],
      ["'A Message to My Manager' is one of my favourite reels.", "See that line climbing? Those are real views."],
      ["This reel started as a simple idea.", "Then the views just kept climbing."]
    ],
    stats: [
      ["Look here! 45M+ views across all platforms.", "16M+ of them came from one single reel."],
      ["These numbers are real: 114M+ EGP in sales for Vea Ilcazar.", "And 500K+ views in one week for El Qady Auto."],
      ["45M+ views in total. Not bad, right?", "My Vea Ilcazar campaign generated 114M+ EGP in sales."],
      ["16M+ views on one reel. Still can't believe it.", "And El Qady Auto got 500K+ views in just 7 days."]
    ],
    top: [
      ["This is my top reel. 16M+ views across platforms!"],
      ["Here it is: 'A Message to My Manager'. 16M+ views."],
      ["My biggest reel so far. 16M+ views and counting."]
    ],
    works: [
      ["These are my reels. Tap any card to watch it."],
      ["Pick any reel and tap it. Each one has a story."],
      ["Real estate, cars, cafés, retail... I've made reels for all of them."]
    ],
    ads: [
      ["And these are static ads I designed."],
      ["Not just video. I design static ads too."],
      ["Static ads for real estate projects, designed by me."]
    ],
    sitesH: [
      ["I build websites too. Here's one of them."],
      ["Hover the screen. That's a live site I built."],
      ["Want to see every site I built? Tap the button below."]
    ],
    outro: [
      ["That's me. Want to work together? Hit Contact up there!"],
      ["Thanks for scrolling all the way! Let's talk, hit Contact."],
      ["Liked what you saw? Hit Contact up top."]
    ],
    about: [
      ["This is my story: from content creator to Social Media Manager."],
      ["How it all started: content creation, then 45M+ views."],
      ["A little about me. Grab a coffee."]
    ],
    skills: [
      ["These are the skills I bring to the table."],
      ["From the first idea to the final ad: these are my tools."],
      ["Creative direction, media buying and more. All here."]
    ],
    experience: [
      ["Here's where I've worked so far."],
      ["My journey, job by job."],
      ["Every role taught me something. Here they are."]
    ],
    projects: [
      ["Real results: 1.5M+ views for Afandina Cars Showroom.", "And 500K+ views in one week for El Qady Auto."],
      ["Numbers don't lie: 1.5M+ views for Afandina Cars Showroom."],
      ["El Qady Auto: 500K+ views in just one week."]
    ],
    reels: [
      ["My reels. Swipe through and tap one to watch it."],
      ["Tap any reel to watch it. My favourite? The 16M+ one."],
      ["Swipe through. Each reel was made to stop the scroll."]
    ],
    adsP: [
      ["Static ads I designed. Take a look."],
      ["Tap any design to see it bigger."],
      ["Real estate ads, designed to sell."]
    ],
    sites: [
      ["And yes, I build websites too."],
      ["Hover the screen. That's a live site I built."],
      ["Websites I built for real businesses. Open one."]
    ],
    contact: [
      ["Let's talk! Send me a message right here."],
      ["Got a project? Tell me about it here."],
      ["Drop me a message, I'd love to hear from you."]
    ]
  };
  var FAST = ["Hop! Wait, slow down!", "Easy, easy! Don't scroll so fast.", "Whoa! Slow down, you'll miss the good stuff.", "Hey hey, where are you running to?"];
  var DODGE = ["Whoa! You almost hit me!", "Hey, easy! That was close.", "Watch it! You nearly knocked me out.", "Phew! Missed me by an inch."];
  var POKE = ["Hi! Need anything? Contact is up top.", "Ha, that tickles!", "Keep scrolling, there's more to see.", "Yes? I'm listening.", "Psst, the best part is further down."];

  /* where he stands for each moment (centre of the circle, as a share of the screen) */
  var SPOT_D = { sitesH: [.9, .84], intro: [.88, .42], caseA: [.88, .62], stats: [.88, .58], top: [.88, .3], works: [.88, .5], ads: [.88, .3], outro: [.9, .84], dock: [-1, -1] };
  var SPOT_M = { sitesH: [.84, .17], intro: [.84, .2], caseA: [.84, .9], stats: [.84, .9], top: [.84, .2], works: [.84, .19], ads: [.84, .17], outro: [.84, .92], dock: [-1, -1] };

  /* ------------------------------------------------------------------ build */
  var el = document.createElement('button');
  el.type = 'button'; el.className = 'fb'; el.setAttribute('aria-label', 'Fady, your guide. Tap for a tip.');
  el.innerHTML = '<span class="fb-ring" aria-hidden="true"></span><span class="fb-face" aria-hidden="true">' +
    '<span class="fb-photo"><img class="fb-base" src="' + SRC + '" alt="" draggable="false"><i class="fb-mouth"></i><img class="fb-jaw" src="' + SRC + '" alt="" draggable="false"></span></span>' +
    '<span class="fb-wave" aria-hidden="true"></span>';
  var bub = document.createElement('div');
  bub.className = 'fb-bubble'; bub.setAttribute('aria-hidden', 'true');
  bub.innerHTML = '<span class="fb-name">Fady</span><span class="fb-text"></span>';
  document.body.appendChild(el); document.body.appendChild(bub);
  var txt = bub.querySelector('.fb-text'), jaw = el.querySelector('.fb-jaw'), mouth = el.querySelector('.fb-mouth');

  /* ------------------------------------------------------------------ speech */
  var queue = [], cur = null, curP = 0, curB = null, typed = 0, holdUntil = 0, lastChar = 0, open = 0, openT = 0, nextFlap = 0;
  var beatTag = null;
  function say(lines, p, tag) {
    p = p || 1;
    var fresh = (Array.isArray(lines) ? lines : [lines]).map(function (t) { return { t: t, p: p, b: tag || beatTag }; });
    if (cur && p < curP) { queue = queue.concat(fresh); return false; }          // wait for the reaction to finish
    var rest = [];
    if (cur && p > curP && curP === 1) rest = [{ t: cur, p: 1, b: curB }].concat(queue.filter(function (q) { return q.p === 1; }));   // resume the tour after a reaction
    queue = fresh.concat(rest);
    next(); return true;
  }
  function next() {
    var q = queue.shift() || null;
    cur = q ? q.t : null; curP = q ? q.p : 0; curB = q ? q.b : null;
    bub.classList.toggle('is-funny', !!q && q.b === 'funny'); typed = 0; txt.textContent = '';
    if (cur) { bub.classList.add('is-on'); if (RM) { txt.textContent = cur; typed = cur.length; holdUntil = performance.now() + Math.max(2600, cur.length * 55); } }
    else { bub.classList.remove('is-on'); }
  }
  function speechTick(now) {
    if (!cur) { openT = 0; return; }
    if (typed < cur.length) {
      if (now - lastChar > 30) {
        typed++; lastChar = now; txt.textContent = cur.slice(0, typed);
        if (typed === cur.length) holdUntil = now + Math.max(1800, cur.length * 45);
      }
      var ch = cur.charAt(typed - 1);
      if (now > nextFlap) { openT = /[\s.,!?']/.test(ch) ? .1 : .35 + Math.random() * .65; nextFlap = now + 70 + Math.random() * 60; }
    } else {
      openT = 0;
      if (now > holdUntil) next();
    }
  }

  /* ------------------------------------------------------------------ which moment are we in */
  var bodyId = null, sectionSeen = {}, lastBeat = null, beatSince = 0;
  function rectOf(id) { var e = document.getElementById(id); return e && e.offsetParent !== null ? e.getBoundingClientRect() : null; }
  function stActive(st) { if (!st) return false; var y = window.pageYOffset; return y >= st.start - 2 && y <= st.end + 2; }
  function beat() {
    var vh = window.innerHeight;
    if (document.querySelector('.hx-root.menu-open') || document.querySelector('.mobile-nav-drawer.is-open') || root.classList.contains('xp-intro-on')) return 'hide';
    if (onHome()) {
      var S = window.__hxST || {}, r;
      if ((r = rectOf('hero')) && r.top < vh * .55) return 'outro';
      if ((r = document.querySelector('.hx-sites')) && r.offsetParent !== null && r.getBoundingClientRect().top < vh * .55) return 'sitesH';
      if ((r = document.querySelector('.hx-ads')) && r.getBoundingClientRect().top < vh * .55) return 'ads';
      if (stActive(S.works) || ((r = rectOf('hx-works')) && r.top < vh * .45)) return 'works';
      if (stActive(S.nums) || ((r = rectOf('hx-numbers')) && r.top < vh * .45)) return 'top';
      if (S.feat && stActive(S.feat) && S.feat.progress > .58) return 'stats';
      if ((r = rectOf('hx-feature')) && r.top < vh * .5) return S.feat && stActive(S.feat) ? (S.feat.progress > .58 ? 'stats' : 'caseA') : 'caseA';
      if (S.stage ? S.stage.progress > .9 : ((r = rectOf('hx-stage')) && r.bottom < vh * .5)) return 'intro';
      return 'hide';
    }
    /* inner pages: the section nearest the middle of the screen */
    var best = null, bd = 1e9;
    ['about', 'skills', 'experience', 'projects', 'reels', 'ads', 'sites', 'credentials', 'contact'].forEach(function (id) {
      var e = document.getElementById(id); if (!e || e.offsetParent === null) return;
      var rr = e.getBoundingClientRect(); if (rr.bottom < vh * .25 || rr.top > vh * .75) return;
      var d = Math.abs(rr.top + Math.min(rr.height, vh) / 2 - vh / 2); if (d < bd) { bd = d; best = id; }
    });
    return best ? 'p:' + best : 'dock';
  }
  function linesFor(b) {
    var set = b.indexOf('p:') === 0 ? LINES[b.slice(2) === 'ads' ? 'adsP' : b.slice(2)] : LINES[b];
    return set ? pick(set) : null;
  }

  /* ------------------------------------------------------------------ motion */
  var R = 0;                                   // circle radius (px)
  var pos = { x: -200, y: -200, vx: 0, vy: 0 }, scl = 0, sclV = 0, rot = 0, spin = 0, spinV = 0;
  var obsTick = 0, dodge = { x: 0, y: 0 }, dodgeUntil = 0, lastDodgeSay = 0, lastFastSay = 0, fastFrames = 0;
  var speed = 0, lastY = window.pageYOffset, prevRects = new Map(), shy = { x: 0, y: 0 }, mouse = { x: -999, y: -999 };
  if (!TOUCH) window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  function spotFor(b) {
    var vw = window.innerWidth, vh = window.innerHeight, S = mob() ? SPOT_M : SPOT_D;
    var key = b.indexOf('p:') === 0 ? 'dock' : b, s = S[key] || S.dock;
    if (s[0] < 0) return { x: vw - R - (mob() ? 14 : 28), y: vh - R - (mob() ? 18 : 28) };
    return { x: s[0] * vw, y: s[1] * vh };
  }
  function obstacles(b) {
    var list = [];
    if (b === 'top') { var ph = document.getElementById('hx-phone'); if (ph) list.push(ph); }
    if (b === 'works') list = list.concat([].slice.call(document.querySelectorAll('.hx-card-img')));
    return list;
  }

  /* one tap: a tip. Two quick taps: a funny reaction */
  var FUNNY = ["Oops! Double tap? I'm not an Instagram post!", "Hey! Two taps means you like me, right?", "Hahaha stop it, that tickles!", "Oops! Easy, I bruise easily.", "Did you just double tap my face? Bold move."];
  var tapTimer = 0, lastTap = 0;
  el.addEventListener('click', function () {
    var now = performance.now();
    if (now - lastTap < 380) {
      clearTimeout(tapTimer); lastTap = 0;
      spinV += 24; sclV += .6;
      bub.classList.add('is-funny'); say(pick(FUNNY), 4, 'funny');
      return;
    }
    lastTap = now;
    sclV -= .3;
    tapTimer = setTimeout(function () { spinV += 0; bub.classList.remove('is-funny'); say(pick(POKE), 2, 'poke'); }, 380);
  });

  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    R = mob() ? 30 : 44;
    el.style.setProperty('--fb-size', (R * 2) + 'px');
    var b = beat();
    var visible = b !== 'hide';
    if (b !== lastBeat) {
      lastBeat = b; beatSince = now;
      beatTag = b; queue = queue.filter(function (q) { return q.p > 1 || q.b === b; });
      if (cur && curP === 1 && curB !== b && typed >= cur.length) next();
      if (visible && b !== 'dock') {
        /* first visit: speak right away; coming back later: a different version, after a short pause */
        if (!sectionSeen[b] || now - sectionSeen[b] > 20000) {
          sectionSeen[b] = now;
          setTimeout(function (bb) { return function () { if (lastBeat === bb) { var L = linesFor(bb); if (L) say(L, 1, bb); } }; }(b), RM ? 0 : 450);
        }
      }
      if (!visible) { queue = []; next(); }
    }

    /* scrolling too fast */
    var y = window.pageYOffset, dt = Math.max(8, now - (frame.last || now - 16)); frame.last = now;
    var v = Math.abs(y - lastY) / dt; lastY = y;
    speed = lerp(speed, v, .12);
    if (!RM && visible) {
      fastFrames = speed > (TOUCH ? 2.2 : 2.5) ? fastFrames + dt : 0;
      if (fastFrames > 200 && now - lastFastSay > 7000) {
        lastFastSay = now; fastFrames = 0; spinV += 20; sclV -= .4;
        say(pick(FAST), 3, 'fast');
      }
    }

    /* something about to hit him */
    var target = spotFor(b);
    if (!RM && visible) {
      var obs = (++obsTick % 4 === 0) ? obstacles(b) : [], hit = null;   // checked every 4th frame
      for (var i = 0; i < obs.length; i++) {
        var r = obs[i].getBoundingClientRect(), prev = prevRects.get(obs[i]);
        prevRects.set(obs[i], r);
        var moving = prev && (Math.abs(prev.left - r.left) + Math.abs(prev.top - r.top) > 1.5);
        var cx = clamp(target.x, r.left, r.right), cy = clamp(target.y, r.top, r.bottom);
        var d = Math.hypot(target.x - cx, target.y - cy);
        if (moving && d < R + 46) { hit = r; break; }
      }
      if (hit) {
        var hy = (hit.top + hit.bottom) / 2, up = target.y > hy ? 1 : -1;
        var room = up > 0 ? window.innerHeight - target.y : target.y;
        if (room < R * 3.2) up = -up;
        dodge.x = (target.x > (hit.left + hit.right) / 2 ? 1 : -1) * R * .6;
        dodge.y = up * (Math.min(hit.height / 2, 220) + R * .8);
        dodgeUntil = now + 900;
        if (now - lastDodgeSay > 6500) { lastDodgeSay = now; spinV += (dodge.x > 0 ? 1 : -1) * 8; sclV -= .3; say(pick(DODGE), 3, 'dodge'); }
      } else if (now > dodgeUntil) { dodge.x *= .92; dodge.y *= .92; }
      /* the cursor coming close: lean away a little */
      var mdx = target.x + dodge.x - mouse.x, mdy = target.y + dodge.y - mouse.y, md = Math.hypot(mdx, mdy);
      var push = md < R * 2.4 ? (R * 2.4 - md) * .55 : 0;
      shy.x = lerp(shy.x, md ? mdx / md * push : 0, .15); shy.y = lerp(shy.y, md ? mdy / md * push : 0, .15);
    }

    var t = now / 1000;
    var bob = RM ? 0 : Math.sin(t * 1.6) * 3, sway = 0;
    var tx = target.x + dodge.x + shy.x + sway, ty = target.y + dodge.y + shy.y + bob;
    if (pos.x < -100 || RM) { pos.x = tx; pos.y = ty; pos.vx = pos.vy = 0; }
    var nx = lerp(pos.x, tx, .075), ny = lerp(pos.y, ty, .075);
    pos.vx = nx - pos.x; pos.vy = ny - pos.y; pos.x = nx; pos.y = ny;

    sclV += ((visible ? 1 : 0) - scl) * .1; sclV *= .7; scl += sclV; if (RM) scl = visible ? 1 : 0;
    spin += spinV; spinV *= .9; spin *= .93;
    rot = lerp(rot, clamp(pos.vx * .5, -8, 8), .12);

    speechTick(now);
    open = lerp(open, openT, .45);
    var talk = open;
    jaw.style.transform = 'translateY(' + (talk * 1.6).toFixed(3) + '%)';
    mouth.style.transform = 'translate(-50%, -50%) scaleY(' + talk.toFixed(3) + ')';
    el.classList.toggle('is-talking', !!cur && typed < (cur ? cur.length : 0));

    var s = Math.max(0, scl) * (1 + talk * .035);
    el.style.transform = 'translate3d(' + (pos.x - R).toFixed(1) + 'px,' + (pos.y - R).toFixed(1) + 'px,0) rotate(' + (rot + spin).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ',' + (s * (1 - talk * .02)).toFixed(3) + ')';
    el.style.visibility = scl < .02 ? 'hidden' : 'visible';

    /* bubble next to him, on the side with room */
    if (cur && scl > .5) {
      var vw = window.innerWidth, vh = window.innerHeight, bw = bub.offsetWidth, bh = bub.offsetHeight, gap = 14;
      var bx, byy, side;
      if (vw - (pos.x + R) - gap >= bw + 10) { side = 'r'; bx = pos.x + R + gap; byy = pos.y - bh / 2; }
      else if (pos.x - R - gap >= bw + 10) { side = 'l'; bx = pos.x - R - gap - bw; byy = pos.y - bh / 2; }
      else if (pos.y + R + gap + bh < vh - 10) { side = 'b'; bx = pos.x - bw / 2; byy = pos.y + R + gap; }
      else { side = 't'; bx = pos.x - bw / 2; byy = pos.y - R - gap - bh; }
      bx = clamp(bx, 10, vw - bw - 10); byy = clamp(byy, 66, vh - bh - 10);
      bub.setAttribute('data-side', side);
      bub.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + byy.toFixed(1) + 'px,0)';
      var tail = side === 'r' || side === 'l' ? clamp(pos.y - byy, 14, bh - 14) : clamp(pos.x - bx, 18, bw - 18);
      bub.style.setProperty('--tail', tail.toFixed(1) + 'px');
    } else if (!cur) { bub.classList.remove('is-on'); }
  }
  requestAnimationFrame(frame);

  /* a new page view: let him introduce the new sections again */
  var wasHome = onHome(), wasView = root.getAttribute('data-view');
  new MutationObserver(function () {
    var h = onHome(), v = root.getAttribute('data-view');
    if (h === wasHome && v === wasView) return;
    wasHome = h; wasView = v; sectionSeen = {}; queue = []; next();
  }).observe(root, { attributes: true, attributeFilter: ['class', 'data-view'] });
})();
