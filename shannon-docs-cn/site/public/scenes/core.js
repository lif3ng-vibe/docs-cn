/* Scene runtime: what every drawn hero and closing scene shares. A scene says
   how to build itself for a size and how to draw one moment; this file owns
   the canvas, the clock, the pointer and the resizing, so all of them move the
   same way and stop working when nobody is looking.

   KG.scene('.kh-name', function (s) {
     return {
       build: function () {},             // size or type changed: s.W, s.H, s.L, s.box()
       draw: function (g, T, p) {},       // g is in CSS pixels, T is ms on screen
       settle: 2400,                      // ms until the intro is done
       // Set s.moving while a pointer-driven effect is settling.
       shade: true                        // a soft dark behind the words, see below
     };
   });                                                                        */
(function () {
  var KG = window.KG = window.KG || {};
  var dark = { night: '#121110', charcoal: '#1D1C19', graphite: '#282623', rule: '#3F3D39', smoke: '#64615C', stone: '#9A968E', mist: '#C5C0B6', oat: '#E6DDCB', cream: '#F2ECE0' };
  // Scene keys denote depth in the original dark drawings. Reverse the
  // neutral steps on Cream, keeping fine construction lighter than the ink.
  var light = { night: '#F2ECE0', charcoal: '#E6DDCB', graphite: '#C5C0B6', rule: '#9A968E', smoke: '#64615C', stone: '#3F3D39', mist: '#282623', oat: '#1D1C19', cream: '#1D1C19' };
  var C = KG.C = {}, paper;
  function palette() {
    Object.assign(C, document.documentElement.dataset.theme === 'light' ? light : dark);
    paper = [1, 3, 5].map(function (i) { return parseInt(C.night.slice(i, i + 2), 16); });
  }
  palette();
  window.addEventListener('kg-themechange', palette);
  function reduced() {
    return !!(window.__kgEmbed || (KG.pace && KG.pace.rest) || document.documentElement.dataset.motion === 'reduce' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  var still = KG.still = reduced();
  window.addEventListener('kg-motionchange', function () { still = KG.still = reduced(); });
  KG.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  KG.lerp = function (a, b, t) { return a + (b - a) * t; };
  /* The brand's easing is a parabola: out for arrivals, inout for travel. */
  KG.ease = function (x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - (1 - x) * (1 - x); };
  KG.inout = function (x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); };
  /* Seeded random numbers: the same drawing every time. */
  KG.rng = function (seed) { seed |= 0; return function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /* A critically damped spring timed by the clock: same on 60 and 120 Hz. */
  KG.follow = function (o, to, dt, tau) {
    var w = 2 / (tau || 0.32), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = o.x - to, t = (o.v + w * c) * dt;
    o.v = (o.v - w * t) * e; o.x = to + (c + t) * e;
  };
  /* Orbit camera. c.at(x, y, z) leaves screen x, y and depth in c.o; y is up. */
  KG.camera = function () {
    var c = { o: [0, 0, 0], cx: 0, cy: 0 }, m = [], ex, ey, ez, f;
    c.set = function (yaw, pitch, dist, scale, cx, cy, ty) {
      var cY = Math.cos(yaw), sY = Math.sin(yaw), cX = Math.cos(pitch), sX = Math.sin(pitch);
      c.cx = cx; c.cy = cy; f = scale * dist; ex = -dist * sY * cX; ey = (ty || 0) + dist * sX; ez = dist * cY * cX;
      m = [cY, 0, sY, sY * sX, cX, -cY * sX, sY * cX, -sX, -cY * cX]; c.eye = [ex, ey, ez];
    };
    c.at = function (x, y, z) {
      x -= ex; y -= ey; z -= ez; var d = m[6] * x + m[7] * y + m[8] * z;
      c.o[0] = c.cx + f * (m[0] * x + m[2] * z) / d; c.o[1] = c.cy - f * (m[3] * x + m[4] * y + m[5] * z) / d; c.o[2] = d; return c.o;
    };
    return c;
  };

  /* Lines in small batches. Without graphics acceleration a browser takes many
     times longer to paint one path of thousands of thin lines than the same
     lines a few at a time, so a long solid stroke is cut up between lines. The
     picture is the same. Drawings just call g.beginPath, g.moveTo, g.stroke. */
  var BATCH = 60;
  KG.batch = function (g) {
    var P = CanvasRenderingContext2D.prototype, log = new Float64Array(8192), n = 0, count = 0, plain = true, cut = false;
    function play(size) {   /* repeat the path from the log, stroking every so many steps; 0 only rebuilds it */
      var i = 0, k = 0, op; P.beginPath.call(g);
      while (i < n) {
        op = log[i++]; if (size && k >= size && op === 0) { P.stroke.call(g); P.beginPath.call(g); k = 0; } k++;
        if (op === 0) { P.moveTo.call(g, log[i], log[i + 1]); i += 2; } else if (op === 1) { P.lineTo.call(g, log[i], log[i + 1]); i += 2; }
        else if (op === 2) { P.quadraticCurveTo.call(g, log[i], log[i + 1], log[i + 2], log[i + 3]); i += 4; }
        else if (op === 3) { P.bezierCurveTo.call(g, log[i], log[i + 1], log[i + 2], log[i + 3], log[i + 4], log[i + 5]); i += 6; }
        else if (op === 4) { P.arc.call(g, log[i], log[i + 1], log[i + 2], log[i + 3], log[i + 4], !!log[i + 5]); i += 6; }
        else P.closePath.call(g);
      }
      if (size) P.stroke.call(g);
    }
    function whole() { if (cut) { cut = false; play(0); } }
    function room() { count++; if (n + 8 > log.length) { var b = new Float64Array(log.length * 2); b.set(log); log = b; } }
    g.beginPath = function () { n = count = 0; plain = true; cut = false; P.beginPath.call(g); };
    g.moveTo = function (x, y) { whole(); room(); log[n] = 0; log[n + 1] = x; log[n + 2] = y; n += 3; P.moveTo.call(g, x, y); };
    g.lineTo = function (x, y) { whole(); room(); log[n] = 1; log[n + 1] = x; log[n + 2] = y; n += 3; P.lineTo.call(g, x, y); };
    g.quadraticCurveTo = function (a, b, x, y) { whole(); room(); log[n] = 2; log[n + 1] = a; log[n + 2] = b; log[n + 3] = x; log[n + 4] = y; n += 5; P.quadraticCurveTo.call(g, a, b, x, y); };
    g.bezierCurveTo = function (a, b, c, d, x, y) { whole(); room(); log[n] = 3; log[n + 1] = a; log[n + 2] = b; log[n + 3] = c; log[n + 4] = d; log[n + 5] = x; log[n + 6] = y; n += 7; P.bezierCurveTo.call(g, a, b, c, d, x, y); };
    g.arc = function (x, y, r, a, b, back) { whole(); room(); log[n] = 4; log[n + 1] = x; log[n + 2] = y; log[n + 3] = r; log[n + 4] = a; log[n + 5] = b; log[n + 6] = back ? 1 : 0; n += 7; P.arc.call(g, x, y, r, a, b, !!back); };
    g.closePath = function () { whole(); room(); log[n++] = 5; P.closePath.call(g); };
    /* Anything else, or a path begun before the canvas was moved or turned, is painted whole. */
    ['rect', 'ellipse', 'arcTo', 'roundRect', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'resetTransform', 'restore'].forEach(function (k) {
      if (P[k]) g[k] = function () { whole(); if (n || k === 'rect' || k === 'ellipse' || k === 'arcTo' || k === 'roundRect') plain = false; return P[k].apply(g, arguments); };
    });
    ['fill', 'clip', 'isPointInPath', 'isPointInStroke'].forEach(function (k) { g[k] = function () { if (!(arguments[0] instanceof Path2D)) whole(); return P[k].apply(g, arguments); }; });
    g.stroke = function (path) {
      if (path) return P.stroke.call(g, path);
      if (count > BATCH * 2 && plain && g.globalAlpha === 1 && g.globalCompositeOperation === 'source-over' && !g.getLineDash().length && String(g.strokeStyle).length === 7) { play(BATCH); cut = true; } else { whole(); P.stroke.call(g); }
    };
    return g;
  };

  /* Pace. Working a drawing out is quick everywhere; painting it at full
     sharpness is slow on some computers. One that falls behind gets fewer pixels
     while something moves, and the full picture again the moment it rests. One
     that is still far behind gets the finished drawing without the movement.
     Computers that keep up never leave step 0. */
  var pace = KG.pace = { step: 0, rest: false }, gaps = [], sum = 0, tick = 0, before = 0, hold = 0, wait = 0, waits = 6, late = 0, KEY = 'kg-pace';
  try { pace.step = Math.min(2, Math.max(0, parseInt(sessionStorage.getItem(KEY), 10) || 0)); } catch (e) {}
  function step(d) { pace.step += d; try { sessionStorage.setItem(KEY, pace.step); } catch (e) {} }
  /* Pixels to paint per CSS pixel. At 1 or less a hairline is the browser's quickest line. */
  KG.pixels = function (full) { return pace.step === 0 ? full : pace.step === 1 ? (full > 1 ? 1 : full * 0.8) : Math.min(full, 1) * 0.65; };
  /* Every running loop reports the time since its last frame. */
  KG.watch = function (now, last) {
    if (!last || now === tick || pace.rest) return; tick = now; var gap = now - last; if (gap > 1000) return;
    gaps.push(gap); sum += gap; if (gaps.length < 10 && (gaps.length < 4 || sum < 320)) return;   /* ten frames, or four really slow ones */
    var m = gaps.sort(function (a, b) { return a - b; })[gaps.length >> 1]; gaps = []; sum = 0;
    if (hold > 0) { hold--; return; }
    if (before) {   /* fewer pixels did not help: the browser itself is holding the page to a slower beat, so stay sharp */
      var helped = m < before * 0.9; before = 0;
      if (!helped && m < 40) { step(-pace.step); hold = waits = Math.min(400, waits * 3); return; }
    }
    if (m > 28 && pace.step < 2) { before = m; step(m > 90 ? 2 - pace.step : 1); wait = late = 0; return; }
    if (m > 70) { if (++late > 2) { pace.rest = true; window.dispatchEvent(new Event('kg-motionchange')); } return; }
    late = 0;
    if (pace.step && m < 18) { if (++wait > waits) { wait = 0; waits = Math.min(400, waits * 4); step(-1); } } else wait = 0;
  };

  KG.scene = function (sel, make) {
    var host = document.querySelector(sel), cv = host && host.querySelector('.kh-canvas');
    var g = cv && cv.getContext && cv.getContext('2d', { alpha: false });
    if (!g) return;
    KG.batch(g);
    // On narrow split sections the canvas occupies just its illustration
    // column. Measure the copy, drawing and pointer in the same coordinate system.
    var boundsElement = host.querySelector(':scope > .sx-split') ? cv : host;
    var s = { host: host, canvas: cv, g: g, W: 0, H: 0, L: 0, dpr: 1, px: 1, wide: 0, high: 0, small: false, still: still };
    /* A piece of the copy, in the scene's own pixels. */
    s.box = function (el, pad) {
      el = typeof el === 'string' ? host.querySelector(el) : el; if (!el) return null; pad = pad || 0;
      var r = boundsElement.getBoundingClientRect(), b = el.getBoundingClientRect();
      return { x: b.left - r.left - pad, y: b.top - r.top - pad, r: b.right - r.left + pad, b: b.bottom - r.top + pad, w: b.width + 2 * pad, h: b.height + 2 * pad };
    };
    /* The shade: where a drawing runs under the copy, the page color gathers
       softly around the words themselves, line by line, the way the header
       fades over the page. Never a box. It is worked out once per size at an
       eighth of the resolution and laid over the drawing as a still layer, so
       it costs a frame nothing. shade can also be { pad, soft, also }: how far
       the dark reaches past the words, how gently it ends, and extra boxes
       { x, y, r, b } to cover. */
    var veil = null;
    function shade(o) {
      var K = 8, pad = o.pad || (s.small ? 20 : 32), soft = o.soft || (s.small ? 36 : 74), M = Math.ceil(soft * 2 / K), w = Math.ceil(s.W / K) + 2 * M, h = Math.ceil(s.H / K) + 2 * M, a = new Float32Array(w * h), b = new Float32Array(w * h), R = boundsElement.getBoundingClientRect(), boxes = (o.also || []).slice(), i, j, k, q, v;
      var list = host.querySelectorAll('h1, h2, h3, p, a, li, img, svg, .kh-words');
      for (i = 0; i < list.length; i++) {
        var el = list[i], rects; if (el.closest('.visually-hidden') || (el.parentElement.closest('a') && el.tagName !== 'A')) continue;
        if (/^(H1|H2|H3|P|LI)$/.test(el.tagName)) { var rg = document.createRange(); rg.selectNodeContents(el); rects = rg.getClientRects(); } else rects = [el.getBoundingClientRect()];
        for (j = 0; j < rects.length; j++) if (rects[j].width > 2) boxes.push({ x: rects[j].left - R.left, y: rects[j].top - R.top, r: rects[j].right - R.left, b: rects[j].bottom - R.top });
      }
      boxes.forEach(function (c) {
        var x0 = (c.x - pad) / K + M, x1 = (c.r + pad) / K + M, y0 = (c.y - pad * 0.7) / K + M, y1 = (c.b + pad * 0.7) / K + M;
        for (j = Math.max(0, Math.floor(y0)); j < Math.min(h, y1); j++) for (i = Math.max(0, Math.floor(x0)); i < Math.min(w, x1); i++) { v = Math.min(1, i + 1 - x0, x1 - i) * Math.min(1, j + 1 - y0, y1 - j); if (v > a[j * w + i]) a[j * w + i] = v; }
      });
      /* Three box blurs make a bell curve. */
      var rad = Math.max(1, Math.round(soft / K * 0.72)), n = 2 * rad + 1;
      for (k = 0; k < 3; k++) {
        for (j = 0; j < h; j++) { for (v = 0, i = -rad; i <= rad; i++) v += a[j * w + KG.clamp(i, 0, w - 1)]; for (i = 0; i < w; i++) { b[j * w + i] = v / n; v += a[j * w + Math.min(w - 1, i + rad + 1)] - a[j * w + Math.max(0, i - rad)]; } }
        for (i = 0; i < w; i++) { for (v = 0, j = -rad; j <= rad; j++) v += b[KG.clamp(j, 0, h - 1) * w + i]; for (j = 0; j < h; j++) { a[j * w + i] = v / n; v += b[Math.min(h - 1, j + rad + 1) * w + i] - b[Math.max(0, j - rad) * w + i]; } }
      }
      if (!veil) { veil = document.createElement('canvas'); veil.className = 'kh-shade'; veil.setAttribute('aria-hidden', 'true'); cv.insertAdjacentElement('afterend', veil); }
      var W = w - 2 * M, H = h - 2 * M, vg = veil.getContext('2d'), im; veil.width = W; veil.height = H; veil.style.width = W * K + 'px'; veil.style.height = H * K + 'px'; im = vg.createImageData(W, H);
      for (j = 0; j < H; j++) for (i = 0; i < W; i++) { q = (j * W + i) * 4; v = KG.clamp(a[(j + M) * w + i + M] * 1.9, 0, 1); im.data[q] = paper[0]; im.data[q + 1] = paper[1]; im.data[q + 2] = paper[2]; im.data[q + 3] = 255 * v * v * (3 - 2 * v); }
      vg.putImageData(im, 0, 0);
    }
    // Keep the timeline, but discard the drawing buffers and cached geometry
    // once a scene is well outside the viewport.
    var crisp = 0, scrolled = 0, near = false, rested = false, events, def, ready = false, settle = 0, T = 0, last = 0, raf = 0, started = false, seen = false;
    s.listen = function (el, type, fn) { el.addEventListener(type, fn, { signal: events.signal }); };
    function release() {
      if (!def) return;
      cancelAnimationFrame(raf);
      clearTimeout(crisp);
      raf = last = 0;
      events.abort();
      events = def = null;
      ready = rested = s.moving = false;
      cv.width = cv.height = 1;
      if (veil) { veil.remove(); veil = null; }
    }
    function begin() {
      if (def) return;
      events = new AbortController();
      def = make(s);
      settle = def.settle || 0;
    }
    function enter() {
      begin();
      resized();
      if (!rested || (started && T < settle)) kick();   /* a finished drawing is left as it is */
    }
    /* Work out a drawing that is about to be reached while the page is quiet,
       so arriving at it does not hold up the scroll. */
    function prepare() {
      if (seen || def || !near) return;
      begin();
      if (size()) paint(KG.pixels(s.dpr));
    }
    window.addEventListener('kg-themechange', function () {
      release();
      if (seen) enter();
    });
    /* p.x, p.y: pointer across the scene, -1 to 1, resting at 0.
       p.mx, p.my: pointer in pixels. p.on: 0 away, 1 present. All sprung. */
    var p = { x: 0, y: 0, mx: 0, my: 0, on: 0 }, sp = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, mx: { x: 0, v: 0 }, my: { x: 0, v: 0 }, on: { x: 0, v: 0 } };
    var to = { x: 0, y: 0, mx: 0, my: 0, on: 0 }, eps = { x: 0.0004, y: 0.0004, mx: 0.05, my: 0.05, on: 0.001 };
    function size(retry) {
      ready = rested = false;
      var r = boundsElement.getBoundingClientRect(); if (r.width < (boundsElement === cv ? 100 : 200) || r.height < 120) return false;   /* no layout yet, such as a tab opened in the background: wait for the resize */
      s.W = r.width; s.H = r.height; s.small = r.width < 700;
      s.L = s.H - (parseFloat(getComputedStyle(host).getPropertyValue('--run')) || 0);   /* the height to place things by: a hero runs on below it and fades out */
      s.dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(9e6 / (r.width * r.height)));
      s.wide = Math.round(s.W * s.dpr); s.high = Math.round(s.H * s.dpr); fit(s.dpr);
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.night; g.fillRect(0, 0, cv.width, cv.height);   /* never a black flash */
      if (def.build && def.build() === false) {
        // Retry once after layout settles. Later size changes use ResizeObserver.
        if (!retry) requestAnimationFrame(function () { if (seen && size(true)) { paint(KG.pixels(s.dpr)); kick(); } });
        return false;
      }
      if (def.shade) shade(def.shade === true ? {} : def.shade);
      ready = true;
      return true;
    }
    /* s.dpr is the full sharpness, for layers a scene keeps; s.px is what the canvas has right now. */
    function fit(px) { var w = Math.round(s.W * px), h = Math.round(s.H * px); s.px = px; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
    function paint(px) {
      if (!ready) return;
      fit(still || !px ? s.dpr : px);
      g.setTransform(s.px, 0, 0, s.px, 0, 0); g.globalAlpha = 1; g.lineWidth = 1; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.setLineDash([]);
      g.fillStyle = C.night; g.fillRect(0, 0, s.W, s.H); def.draw(g, still ? Math.max(settle, 1) : T, p);
    }
    /* The full picture, once nothing moves and the page is not being scrolled. */
    function sharpen() {
      clearTimeout(crisp);
      crisp = setTimeout(function () { if (!ready || !seen || raf) return; if (performance.now() - scrolled < 140) sharpen(); else { paint(); rested = true; } }, 90);
    }
    window.addEventListener('scroll', function () { scrolled = performance.now(); }, { passive: true });
    function frame(now) {
      raf = 0; if (!ready || !seen) return;
      KG.watch(now, last);
      var gap = last ? now - last : 0, dt = Math.min(0.05, gap / 1000), busy = false, k; last = now;
      if (started && seen) T += Math.min(120, gap);   /* on a slow computer the intro skips ahead instead of dragging on */
      for (k in sp) { if (dt) KG.follow(sp[k], to[k], dt); p[k] = sp[k].x; if (Math.abs(sp[k].x - to[k]) > eps[k] || Math.abs(sp[k].v) > eps[k] * 4) busy = true; }
      /* The last 2% of the pull is kept back, so a pointer that returns somewhere else can be moved there unseen. */
      p.on = KG.clamp((sp.on.x - 0.02) / 0.98, 0, 1);
      paint(KG.pixels(s.dpr));
      if (!still && (busy || s.moving || (started && T < settle))) kick(); else { last = 0; if (s.px !== s.dpr) sharpen(); else rested = true; }
    }
    window.addEventListener('kg-motionchange', function () {
      s.still = still;
      last = 0;
      if (still) {
        cancelAnimationFrame(raf);
        raf = 0;
        for (var k in sp) sp[k].x = sp[k].v = p[k] = to[k] = 0;
        paint();
      } else kick();
    });
    function kick() { rested = false; if (!raf && seen) raf = requestAnimationFrame(frame); }
    s.kick = kick; s.restart = function () { T = 0; kick(); }; (KG.scenes = KG.scenes || []).push(s);
    host.addEventListener('pointermove', function (e) {
      if (still || e.pointerType === 'touch') return;
      var r = boundsElement.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      to.x = x / s.W * 2 - 1; to.y = y / s.H * 2 - 1; to.mx = x; to.my = y;
      if (!to.on && sp.on.x < 0.02) { sp.mx.x = x; sp.my.x = y; sp.mx.v = sp.my.v = 0; }   /* arrive where the pointer is */
      to.on = 1; kick();
    });
    host.addEventListener('pointerleave', function () { to.x = to.y = to.on = 0; kick(); });
    /* Rebuild only when the scene's own size changes, and draw before it shows. */
    function resized() { if (!seen) return; var r = boundsElement.getBoundingClientRect(); if (!ready || Math.abs(r.width - s.W) > 0.5 || Math.abs(r.height - s.H) > 0.5) { if (size()) paint(KG.pixels(s.dpr)); kick(); } }
    if (window.ResizeObserver) new ResizeObserver(resized).observe(boundsElement); else window.addEventListener('resize', resized);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if ((ready || seen) && s.W && size()) { paint(KG.pixels(s.dpr)); kick(); } });
    /* Runs only while it can be seen. A hero starts at once; a closing scene
       waits until a quarter of it is on screen, so nobody misses the start. */
    var hero = host.classList.contains('kh');
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        seen = e.isIntersecting;
        if (!seen) { last = 0; return; }
        if (hero || e.intersectionRatio >= 0.25 || e.intersectionRect.height >= window.innerHeight * 0.3) started = true;
        enter();
      }, { threshold: [0, 0.1, 0.25, 0.4, 0.6] }).observe(host);
      // Keep nearby scenes warm when the user reverses scroll direction.
      new IntersectionObserver(function (es) {
        near = es[es.length - 1].isIntersecting;
        if (!near) release(); else if (!def && window.requestIdleCallback) requestIdleCallback(prepare);
      }, { rootMargin: '640px 0px' }).observe(host);
    } else {
      seen = started = true;
      enter();
    }
    return s;
  };
})();
