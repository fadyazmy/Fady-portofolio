/* ==========================================================================
   MOTION LAYER
   GSAP + ScrollTrigger (motion), Lenis (smooth scroll, driven by the GSAP ticker),
   and three effects ported from React Bits as plain JS (no React):
   Blur Text, Light Rays (WebGL2) and Star Border (canvas).
   Everything is skipped when the visitor prefers reduced motion.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) { return; }   // existing static behaviour stays as is

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  var VERTEX = "#version 300 es\nconst vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));\nvoid main() {\n  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);\n}";
  var FRAGMENT = "#version 300 es\nprecision highp float;\nuniform vec2 uResolution;\nuniform float uScale;\nuniform float uTime;\nuniform vec2 uSource;\nuniform vec2 uAim;\nuniform float uReach;\nuniform vec3 uColor;\nuniform float uSpread;\nuniform float uLength;\nuniform float uFade;\nuniform float uSaturation;\nuniform float uPulsating;\nuniform float uNoise;\nuniform float uDistortion;\nuniform float uDensity;\nuniform float uSharpness;\nuniform float uGlow;\nuniform float uHaze;\nuniform float uAtmosphere;\nuniform float uIntensity;\nuniform vec4 uShadow;\nuniform vec4 uPulses[4];\nuniform vec2 uIntro;\nuniform float uLight;\nuniform float uOpacity;\nout vec4 fragColor;\n\nfloat hash(vec2 p) {\n  p = fract(p * vec2(123.34, 456.21));\n  p += dot(p, p + 45.32);\n  return fract(p.x * p.y);\n}\n\nfloat valueNoise(vec2 p) {\n  vec2 i = floor(p);\n  vec2 f = p - i;\n  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);\n  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y);\n}\n\nfloat shape(float strength, float width) {\n  float edge = max(mix(0.5, 0.08, uSharpness), width);\n  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);\n}\n\nvoid main() {\n  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;\n  vec2 delta = coord - uSource;\n  float distance = length(delta);\n  vec2 dir = delta / max(distance, 1e-4);\n  float cosAngle = dot(dir, uAim);\n  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;\n  float slope = fwidth(angle);\n  float depth = distance / uReach;\n\n  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;\n  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);\n  float spread = pow(max(angle, 0.0), 1.0 / uSpread);\n  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);\n  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);\n  float envelope = spread * lengthFalloff * fadeFalloff;\n  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));\n  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) {\n    fragColor = vec4(0.0);\n    return;\n  }\n\n  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;\n  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;\n  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;\n  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;\n  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);\n  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);\n  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;\n  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;\n  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0;\n  float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;\n  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);\n\n  if (uHaze > 0.0) {\n    float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);\n    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);\n    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);\n    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze);\n  }\n\n  if (uShadow.z > 0.0) {\n    vec2 toCursor = uShadow.xy - uSource;\n    float cursorDistance = length(toCursor);\n    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);\n    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);\n    float trail = max(along - 1.0, 0.0);\n    float width = uShadow.w * along + 0.22 * trail * cursorDistance;\n    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);\n    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind;\n    rayLight *= 1.0 - uShadow.z * 0.62 * shade;\n  }\n\n  float boost = 0.0;\n  for (int i = 0; i < 4; i++) {\n    vec4 wave = uPulses[i];\n    if (wave.z <= 0.0) continue;\n    float x = (depth - wave.x) / wave.y;\n    boost += wave.z * exp(-x * x);\n  }\n  float light = (rayLight * (1.0 + boost) + glowLight) * reveal;\n\n  if (uNoise > 0.0) {\n    float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123);\n    light *= 1.0 - uNoise + uNoise * n;\n  }\n\n  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);\n  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);\n  float gray = dot(tint, vec3(0.299, 0.587, 0.114));\n  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;\n\n  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;\n  if (uLight > 0.5) {\n    vec3 color = hue * light;\n    float energy = max(color.r, max(color.g, color.b));\n    vec3 tone = clamp(1.0 - (1.0 - hue / max(max(hue.r, max(hue.g, hue.b)), 1e-4)) * 1.8, 0.0, 1.0);\n    float warm = clamp((min(tone.r, tone.g) - tone.b) * 2.0, 0.0, 1.0);\n    vec3 ink = tone * (mix(0.66, 0.94, warm) - 0.1 * smoothstep(0.4, 1.2, energy));\n    float density = clamp(0.82 * (1.0 - exp(-1.5 * energy * energy)) * uOpacity + grain, 0.0, 1.0);\n    fragColor = vec4(ink * density, density);\n    return;\n  }\n  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));\n  float top = max(hue.r, max(hue.g, hue.b));\n  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);\n  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;\n  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity, level * uOpacity);\n}";

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var cssVar = function (name, fallback) {
    var v = getComputedStyle(root).getPropertyValue(name).trim();
    return v || fallback;
  };
  var isLightTheme = function () { return root.getAttribute('data-theme') === 'light'; };

  /* run a callback once the intro splash has finished (or straight away if there is none) */
  function afterIntro(cb) {
    if (!root.classList.contains('intro-hold')) { cb(); return; }
    var done = false;
    var go = function () { if (done) return; done = true; cb(); };
    window.addEventListener('intro:reveal', go, { once: true });
    window.setTimeout(go, 4700);                                  // same failsafe the intro uses
  }

  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') { init(); }

  var started = false;
  function init() {
    if (started) return;
    started = true;

    /* ------------------------------------------------------------------
       1. Lenis smooth scroll, driven by the GSAP ticker
       ------------------------------------------------------------------ */
    var lenis = null;
    if (window.Lenis) {
      lenis = new window.Lenis({
        lerp: 0.09,
        smoothWheel: true,
        anchors: false,
        // while the menu / lightbox lock the page (body overflow hidden) let the browser handle the wheel
        prevent: function () { return document.body.style.overflow === 'hidden'; }
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis;

      /* Programmatic scrolling (menu buttons, in-page jumps, scrollIntoView) goes through Lenis too.
         Two scrollers fighting over the same page (native smooth scroll vs Lenis) makes it stall half-way. */
      var nativeScrollTo = window.scrollTo.bind(window);
      var routeScroll = true;                       // ScrollTrigger scrolls the page itself while it measures: leave that alone
      ScrollTrigger.addEventListener('refreshInit', function () { routeScroll = false; });
      ScrollTrigger.addEventListener('refresh', function () { routeScroll = true; });
      var nativeScrollIntoView = Element.prototype.scrollIntoView;
      window.scrollTo = function (a, b) {
        var o = (a && typeof a === 'object') ? a : { left: a, top: b };
        if (!routeScroll || o.behavior === 'instant' || o.top == null || (o.left != null && o.left !== window.scrollX)) { return nativeScrollTo.apply(window, arguments); }
        lenis.scrollTo(o.top, { immediate: o.behavior !== 'smooth', duration: 1.1 });
      };
      Element.prototype.scrollIntoView = function (arg) {
        var opt = (arg && typeof arg === 'object') ? arg : {};
        var r = this.getBoundingClientRect(), y = window.pageYOffset, vh = window.innerHeight, block = opt.block || 'start', top;
        if (block === 'center') top = y + r.top - (vh - r.height) / 2;
        else if (block === 'end') top = y + r.bottom - vh;
        else if (block === 'nearest') { if (r.top >= 0 && r.bottom <= vh) return; top = r.top < 0 ? y + r.top : y + r.bottom - vh; }
        else top = y + r.top - (parseFloat(getComputedStyle(this).scrollMarginTop) || 0);
        lenis.scrollTo(Math.max(0, top), { immediate: opt.behavior !== 'smooth', duration: 1.1 });
      };
    }

    /* ------------------------------------------------------------------
       2. Blur Text on the hero title (React Bits: BlurText, animate by letters, from the top)
       ------------------------------------------------------------------ */
    (function blurText() {
      var h1 = document.querySelector('.hero-title');
      if (!h1) return;
      var text = h1.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      h1.textContent = '';
      var sr = document.createElement('span');
      sr.className = 'mo-sr';
      sr.textContent = text;
      h1.appendChild(sr);
      var visual = document.createElement('span');
      visual.className = 'bt-visual';
      visual.setAttribute('aria-hidden', 'true');
      var chars = [];
      text.split(' ').forEach(function (word, wi, all) {
        var w = document.createElement('span');
        w.className = 'bt-word';
        word.split('').forEach(function (ch) {
          var c = document.createElement('span');
          c.className = 'bt-ch';
          c.textContent = ch;
          w.appendChild(c);
          chars.push(c);
        });
        visual.appendChild(w);
        if (wi < all.length - 1) visual.appendChild(document.createTextNode(' '));
      });
      h1.appendChild(visual);
      gsap.set(chars, { opacity: 0, filter: 'blur(10px)', y: -38 });

      var played = false;
      function play() {
        if (played) return;
        played = true;
        gsap.to(chars, {
          keyframes: [
            { opacity: 0.5, filter: 'blur(5px)', y: 4, duration: 0.38, ease: 'power2.out' },
            { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.42, ease: 'power3.out' }
          ],
          stagger: 0.055,
          onComplete: function () { gsap.set(chars, { clearProps: 'filter,opacity,transform' }); }
        });
      }
      // the title is revealed by the existing observer (after the intro); start with it
      if (h1.classList.contains('revealed')) { play(); }
      else {
        var mo = new MutationObserver(function () {
          if (h1.classList.contains('revealed')) { mo.disconnect(); play(); }
        });
        mo.observe(h1, { attributes: true, attributeFilter: ['class'] });
        afterIntro(function () { window.setTimeout(play, 1500); });   // safety net
      }
    })();

    /* ------------------------------------------------------------------
       3. Light Rays behind the hero (React Bits: LightRays, WebGL2)
       ------------------------------------------------------------------ */
    (function lightRays() {
      var hero = document.getElementById('hero');
      if (!hero) return;
      var host = document.createElement('div');
      host.className = 'hero-rays';
      host.setAttribute('aria-hidden', 'true');
      var canvas = document.createElement('canvas');
      canvas.className = 'hero-rays__canvas';
      host.appendChild(canvas);

      var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
      if (!gl) return;

      function compile(type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
        return s;
      }
      var vs = compile(gl.VERTEX_SHADER, VERTEX);
      var fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
      if (!vs || !fs) return;
      var program = gl.createProgram();
      gl.attachShader(program, vs); gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      var uniforms = {};
      var n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < n; i++) {
        var info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, info.name);
      }
      var vao = gl.createVertexArray();

      hero.insertBefore(host, hero.firstChild);

      // calm settings, colours come from the site's own accent
      var S = {
        speed: 0.55, spread: 0.5, length: 2, density: 1, sharpness: 0.45, glow: 0.5, haze: 0.25,
        atmosphere: 0, intensity: 0.95, fade: 1, saturation: 1, follow: true, influence: 0.08,
        color: [0, 0.9, 0.6], light: false, opacity: 0.9
      };
      function readColor() {
        var c = cssVar('--accent-primary', '#00e599');
        var m = /^#?([0-9a-f]{6})$/i.exec(c);
        if (m) S.color = [0, 2, 4].map(function (k) { return parseInt(m[1].substr(k, 2), 16) / 255; });
        S.light = isLightTheme();
        S.opacity = S.light ? 0.75 : 0.9;
      }
      readColor();
      new MutationObserver(function () { readColor(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

      var size = { w: 1, h: 1, ratio: 1 };
      var pointer = { x: 0.5, y: 0.5, seen: false };
      var aim = { x: 0.5, y: 0.5 };
      var pulseData = new Float32Array(16);
      var time = 0, opening = 0, last = 0, raf = 0, visible = true, pageVisible = true, lost = false;

      function resize() {
        var rect = host.getBoundingClientRect();
        var cw = Math.max(1, rect.width), ch = Math.max(1, rect.height);
        var ratio = Math.min(window.devicePixelRatio || 1, 1.5, 0.75, Math.sqrt(2.4e6 / (cw * ch)));
        var w = Math.max(1, Math.round(cw * ratio)), h = Math.max(1, Math.round(ch * ratio));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        size.w = cw; size.h = ch; size.ratio = w / cw;
      }
      var smoother = function (t) { var x = clamp(t, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };

      function frame(now) {
        raf = 0;
        if (lost || !visible || !pageVisible) return;
        var dt = clamp((now - last) / 1000 || 0, 0, 0.05);
        last = now;
        time += dt * S.speed;
        if (opening < 1) opening = Math.min(1, opening + dt / 1.8);
        var steer = 1 - Math.exp(-dt / 0.25);
        var tx = S.follow && pointer.seen ? pointer.x : 0.5;
        var ty = S.follow && pointer.seen ? pointer.y : 0.5;
        aim.x += (tx - aim.x) * steer; aim.y += (ty - aim.y) * steer;

        var w = size.w, h = size.h;
        var sx = 0.5 * w, sy = -0.2 * h;
        var dx = 0, dy = 1;
        var mx = aim.x * w - sx, my = aim.y * h - sy, ml = Math.hypot(mx, my) || 1;
        var bx = dx + (mx / ml - dx) * S.influence, by = dy + (my / ml - dy) * S.influence, bl = Math.hypot(bx, by) || 1;
        dx = bx / bl; dy = by / bl;
        var eased = 1 - Math.pow(1 - opening, 3);

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        var u = uniforms;
        gl.uniform2f(u.uResolution, canvas.width, canvas.height);
        gl.uniform1f(u.uScale, size.ratio);
        gl.uniform1f(u.uTime, time);
        gl.uniform2f(u.uSource, sx, sy);
        gl.uniform2f(u.uAim, dx, dy);
        gl.uniform1f(u.uReach, Math.max(w, h));
        gl.uniform3f(u.uColor, S.color[0], S.color[1], S.color[2]);
        gl.uniform1f(u.uSpread, S.spread);
        gl.uniform1f(u.uLength, S.length);
        gl.uniform1f(u.uFade, S.fade);
        gl.uniform1f(u.uSaturation, S.saturation);
        gl.uniform1f(u.uPulsating, 0);
        gl.uniform1f(u.uNoise, 0);
        gl.uniform1f(u.uDistortion, 0);
        gl.uniform1f(u.uDensity, S.density);
        gl.uniform1f(u.uSharpness, S.sharpness);
        gl.uniform1f(u.uGlow, S.glow);
        gl.uniform1f(u.uHaze, S.haze);
        gl.uniform1f(u.uAtmosphere, S.atmosphere);
        gl.uniform1f(u.uIntensity, S.intensity);
        gl.uniform4f(u.uShadow, 0, 0, 0, 16);
        gl.uniform4fv(u.uPulses, pulseData);
        gl.uniform2f(u.uIntro, eased * 2.6, smoother(opening / 0.5));
        gl.uniform1f(u.uLight, S.light ? 1 : 0);
        gl.uniform1f(u.uOpacity, S.opacity);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        wake();
      }
      function wake() { if (!raf && visible && pageVisible && !lost) raf = requestAnimationFrame(frame); }

      window.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect();
        if (!r.width || !r.height) return;
        pointer.x = clamp((e.clientX - r.left) / r.width, 0, 1);
        pointer.y = clamp((e.clientY - r.top) / r.height, 0, 1);
        pointer.seen = true;
      }, { passive: true });
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; });
      new ResizeObserver(function () { resize(); wake(); }).observe(host);
      new IntersectionObserver(function (en) { visible = en.some(function (x) { return x.isIntersecting; }); last = performance.now(); wake(); }).observe(host);
      document.addEventListener('visibilitychange', function () { pageVisible = document.visibilityState !== 'hidden'; last = performance.now(); wake(); });
      resize();
      afterIntro(function () { last = performance.now(); wake(); });
    })();

    /* ------------------------------------------------------------------
       4. Star Border on the main hero button (React Bits: StarBorder, canvas light lap)
       ------------------------------------------------------------------ */
    (function starBorder() {
      var btn = document.querySelector('.hero-actions .btn-primary');
      if (!btn) return;
      var BLEED = 48, TAU = Math.PI * 2;
      var canvas = document.createElement('canvas');
      canvas.className = 'star-border__light';
      canvas.setAttribute('aria-hidden', 'true');
      btn.classList.add('star-border');
      btn.insertBefore(canvas, btn.firstChild);
      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      var st = { w: 0, h: 0, dpr: 1, r: 12 };
      var visible = true, pageVisible = true, raf = 0, last = 0, phase = 0;
      var DURATION = 4.2, THICK = 1, TRAIL = 0.3, GLOW = 0.55;
      var point = { x: 0, y: 0 };

      function measure() {
        st.w = btn.offsetWidth; st.h = btn.offsetHeight;
        st.dpr = Math.min(window.devicePixelRatio || 1, 2);
        st.r = parseFloat(getComputedStyle(btn).borderTopLeftRadius) || 12;
        canvas.width = Math.max(1, Math.round((st.w + BLEED * 2) * st.dpr));
        canvas.height = Math.max(1, Math.round((st.h + BLEED * 2) * st.dpr));
      }
      function outline(width, height, radius) {
        var r = Math.max(0, Math.min(radius, width / 2, height / 2));
        var arc = Math.PI * r / 2, across = Math.max(0, width - 2 * r), down = Math.max(0, height - 2 * r);
        var seg = [
          { l: across, x: r, y: 0, dx: 1, dy: 0, a: null },
          { l: arc, x: width - r, y: r, dx: 0, dy: 0, a: -Math.PI / 2 },
          { l: down, x: width, y: r, dx: 0, dy: 1, a: null },
          { l: arc, x: width - r, y: height - r, dx: 0, dy: 0, a: 0 },
          { l: across, x: width - r, y: height, dx: -1, dy: 0, a: null },
          { l: arc, x: r, y: height - r, dx: 0, dy: 0, a: Math.PI / 2 },
          { l: down, x: 0, y: height - r, dx: 0, dy: -1, a: null },
          { l: arc, x: r, y: r, dx: 0, dy: 0, a: Math.PI }
        ];
        var total = 0; seg.forEach(function (s) { total += s.l; });
        return { r: r, seg: seg, total: Math.max(1, total) };
      }
      function pointAt(shape, dist, p) {
        var s = ((dist % shape.total) + shape.total) % shape.total;
        for (var i = 0; i < shape.seg.length; i++) {
          var g = shape.seg[i];
          if (g.l > 0 && s <= g.l) {
            if (g.a === null) { p.x = g.x + g.dx * s; p.y = g.y + g.dy * s; }
            else { var a = g.a + s / shape.r; p.x = g.x + Math.cos(a) * shape.r; p.y = g.y + Math.sin(a) * shape.r; }
            return p;
          }
          s -= g.l;
        }
        return p;
      }
      function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
      function hex(c, fb) {
        var m = /^#?([0-9a-f]{6})$/i.exec(c || '');
        return m ? [0, 2, 4].map(function (k) { return parseInt(m[1].substr(k, 2), 16); }) : fb;
      }
      function stroke(x1, y1, x2, y2, w, style) {
        ctx.lineWidth = w; ctx.strokeStyle = style;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      function draw() {
        if (st.w < 2 || st.h < 2) return;
        var shape = outline(Math.max(1, st.w - THICK), Math.max(1, st.h - THICK), st.r - THICK / 2);
        var head = hex(cssVar('--accent-cyan', '#5ef3bd'), [94, 243, 189]);
        var tail = hex(cssVar('--accent-primary', '#00e599'), [0, 229, 153]);
        var white = [255, 255, 255];
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        var off = (BLEED + THICK / 2) * st.dpr;
        ctx.setTransform(st.dpr, 0, 0, st.dpr, off, off);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'butt';
        var length = shape.total * TRAIL, steps = clamp(Math.ceil(length / 2), 2, 90);
        var headPos = phase * shape.total;
        pointAt(shape, headPos, point);
        var px = point.x, py = point.y;
        for (var i = 1; i <= steps; i++) {
          pointAt(shape, headPos - length * (i / steps), point);
          var u = 1 - (i - 0.5) / steps, fade = u * u;
          var tone = [0, 1, 2].map(function (k) { return Math.round(tail[k] + (head[k] - tail[k]) * u); });
          tone = [0, 1, 2].map(function (k) { return Math.round(tone[k] + (white[k] - tone[k]) * Math.pow(u, 6) * 0.65); });
          ctx.lineCap = i === 1 ? 'round' : 'butt';
          stroke(px, py, point.x, point.y, 2 + 6 * GLOW, rgba(tone, fade * 0.2 * GLOW));
          stroke(px, py, point.x, point.y, THICK, rgba(tone, fade * 0.95));
          px = point.x; py = point.y;
        }
        pointAt(shape, headPos, point);
        var reach = 12 + 40 * GLOW;
        var bloom = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, reach);
        var strength = 0.4 * GLOW;
        bloom.addColorStop(0, rgba(head, strength));
        bloom.addColorStop(0.2, rgba(head, strength * 0.4));
        bloom.addColorStop(0.5, rgba(head, strength * 0.1));
        bloom.addColorStop(1, rgba(head, 0));
        ctx.fillStyle = bloom;
        ctx.fillRect(point.x - reach, point.y - reach, reach * 2, reach * 2);
      }
      function frame(now) {
        raf = 0;
        if (!visible || !pageVisible) return;
        var dt = clamp((now - last) / 1000 || 0, 0, 0.05);
        last = now;
        phase = (phase + dt / DURATION) % 1;
        draw();
        wake();
      }
      function wake() { if (!raf && visible && pageVisible) raf = requestAnimationFrame(frame); }

      measure();
      new ResizeObserver(function () { measure(); wake(); }).observe(btn);
      new IntersectionObserver(function (en) { visible = en.some(function (x) { return x.isIntersecting; }); last = performance.now(); wake(); }).observe(btn);
      document.addEventListener('visibilitychange', function () { pageVisible = document.visibilityState !== 'hidden'; last = performance.now(); wake(); });
      afterIntro(function () { last = performance.now(); wake(); });
    })();

    /* ------------------------------------------------------------------
       5. Counting numbers (the final text is always exactly the original text)
       ------------------------------------------------------------------ */
    var counterSel = '.stat-pill-value, .badge-achievement, .project-metric-pill, .waveform-count, .stat-highlight, .timeline-item strong';
    function wrapCounter(el) {
      if (el.__cnt) return;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var m = /\d[\d,]*(?:\.\d+)?/.exec(node.nodeValue);
        if (!m) continue;
        var raw = m[0];
        var value = parseFloat(raw.replace(/,/g, ''));
        if (!isFinite(value)) return;
        var dec = (raw.split('.')[1] || '').length;
        var commas = raw.indexOf(',') > -1;
        var before = node.nodeValue.slice(0, m.index), after = node.nodeValue.slice(m.index + raw.length);
        var wrap = document.createElement('span');
        wrap.className = 'cnt';
        wrap.setAttribute('data-final', raw);
        var vis = document.createElement('span');
        vis.className = 'cnt-v';
        vis.setAttribute('aria-hidden', 'true');
        vis.textContent = raw;
        var sr = document.createElement('span');
        sr.className = 'mo-sr';
        sr.textContent = raw;
        wrap.appendChild(vis); wrap.appendChild(sr);
        var frag = document.createDocumentFragment();
        if (before) frag.appendChild(document.createTextNode(before));
        frag.appendChild(wrap);
        if (after) frag.appendChild(document.createTextNode(after));
        node.parentNode.replaceChild(frag, node);
        var fmt = function (v) {
          return commas ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec);
        };
        el.__cnt = { vis: vis, value: value, raw: raw, fmt: fmt, done: false };
        return;
      }
    }
    function runCounter(el, delay) {
      var c = el.__cnt;
      if (!c || c.done) return;
      c.done = true;
      var o = { v: 0 };
      c.vis.textContent = c.fmt(0);
      gsap.to(o, {
        v: c.value, duration: 1.9, ease: 'power2.out', delay: delay || 0,
        onUpdate: function () { c.vis.textContent = c.fmt(o.v); },
        onComplete: function () { c.vis.textContent = c.raw; }
      });
    }

    /* ------------------------------------------------------------------
       6. Section reveals + counters, created only for what is on screen right now
          (the site shows one "page" at a time, so this runs again after every page switch)
       ------------------------------------------------------------------ */
    var seenReveal = new WeakSet();
    var seenCounter = new WeakSet();

    function live(el) {
      if (root.classList.contains('site-locked')) return false;
      return el.getClientRects().length > 0 && el.offsetHeight > 0;
    }

    function setupLive() {
      if (root.classList.contains('site-locked')) return;
      var created = 0;
      /* reveals */
      var list = [];
      document.querySelectorAll('[data-reveal]').forEach(function (el) {
        if (seenReveal.has(el)) return;
        if (el.closest('#hero') || el.classList.contains('about-profile-col')) return;   // hero + about card keep their own entrance
        if (!live(el)) return;
        seenReveal.add(el);
        el.classList.add('gsap-reveal');
        list.push(el);
      });
      if (list.length) {
        created += list.length;
        gsap.set(list, { opacity: 0, y: 34 });
        ScrollTrigger.batch(list, {
          start: 'top 90%',
          once: true,
          interval: 0.12,
          batchMax: 6,
          onEnter: function (batch) {
            batch.forEach(function (el) { el.classList.add('revealed'); });
            gsap.to(batch, {
              opacity: 1, y: 0, duration: 0.95, ease: 'power3.out', stagger: 0.09, overwrite: 'auto',
              onComplete: function () { gsap.set(batch, { clearProps: 'opacity,transform' }); }
            });
          }
        });
      }
      /* counters */
      document.querySelectorAll(counterSel).forEach(function (el) {
        if (seenCounter.has(el)) return;
        if (!/\d/.test(el.textContent)) return;
        if (!live(el) && !el.closest('#hero')) return;
        if (el.closest('#hero') && root.classList.contains('site-locked')) return;
        seenCounter.add(el);
        wrapCounter(el);
        if (!el.__cnt) return;
        created++;
        var inHero = !!el.closest('#hero');
        ScrollTrigger.create({
          trigger: el, start: 'top 94%', once: true,
          onEnter: function () {
            if (inHero) afterIntro(function () { runCounter(el, 0.5); });
            else runCounter(el, 0.25);
          }
        });
      });
      if (created) ScrollTrigger.refresh();
    }

    // hero counters are set up straight away (the hero is the landing page)
    var pending = 0;
    function schedule() {
      if (pending) return;
      pending = requestAnimationFrame(function () {
        pending = requestAnimationFrame(function () { pending = 0; setupLive(); });
      });
    }
    // hero counters + the first page
    (function heroCounters() {
      document.querySelectorAll('#hero ' + counterSel.split(', ').join(', #hero ')).forEach(function (el) {
        if (seenCounter.has(el) || !/\d/.test(el.textContent)) return;
        seenCounter.add(el);
        wrapCounter(el);
        if (!el.__cnt) return;
        ScrollTrigger.create({
          trigger: el, start: 'top 98%', once: true,
          onEnter: function () { afterIntro(function () { runCounter(el, 0.5); }); }
        });
      });
    })();
    schedule();
    new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['class', 'data-view'] });
    window.addEventListener('popstate', function () { window.setTimeout(schedule, 60); });
    window.addEventListener('load', function () { schedule(); ScrollTrigger.refresh(); });
    window.setTimeout(schedule, 800);   // picks up cards that script.js renders after start-up
    window.setTimeout(schedule, 2500);
  }
})();
