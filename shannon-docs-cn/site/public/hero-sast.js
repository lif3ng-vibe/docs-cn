/* SAST hero: type is the image. The headline is the sink; the analyzer traces
   backward from it, so the same letters step back as hairline outlines along a
   parabola, smaller and brighter as they close on the one point the data came
   from. Each copy is filled with the ground, so nearer letters hide the ones
   behind them. Letters are placed from the live headline, so any font works.
   Each copy is drawn once and then only moved, so the trail swings smoothly. */
(function () {
  var host = document.querySelector('.kh-trace'), cv = host && host.querySelector('.kh-canvas');
  var h1 = host && host.querySelector('h1'), ctx = cv && cv.getContext && cv.getContext('2d', { alpha: false });
  if (!ctx) return;
  var C = KG.C;
  var still = window.__kgEmbed || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, glyphs = [], font = '', box = null, N = 56, HALO = 20, S0 = [0, 0], tx = 0, ty = 0, ox = 0, oy = 0;
  var sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 }, last = 0, sets = {}, copies = [], halo = null, D = 1, full = false, rest = 0, fs = 100, ext = null;
  function build() {
    var r = host.getBoundingClientRect(); if (!r.width) return;
    ox = r.left + window.scrollX; oy = r.top + window.scrollY; W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, cv.width, cv.height);   /* never a black flash */
    var st = getComputedStyle(h1); font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; ctx.font = font;
    var m = ctx.measureText('H'), up = m.fontBoundingBoxAscent, dn = m.fontBoundingBoxDescent, right = 0; glyphs = [];
    h1.querySelectorAll('span').forEach(function (sp) {
      var node = sp.firstChild, rg = document.createRange();
      for (var i = 0; i < node.length; i++) {
        if (!node.data[i].trim()) continue;
        rg.setStart(node, i); rg.setEnd(node, i + 1); var b = rg.getBoundingClientRect();
        right = Math.max(right, b.right - r.left);
        glyphs.push([node.data[i], b.left - r.left, b.top - r.top + (b.height - up - dn) / 2 + up]);
      }
    });
    var h = h1.getBoundingClientRect(); box = { x: h.left - r.left, y: h.top - r.top, w: h.width, h: h.height };
    sets = {}; use(dpr);
    var small = W < 700; N = small ? 34 : 56; fs = parseFloat(st.fontSize); HALO = fs * 0.16;
    /* What one copy covers, with room for overhangs and descenders. */
    ext = { x: box.x - fs * 0.12, y: box.y - fs * 0.14, r: right + fs * 0.12, b: box.y + box.h + fs * 0.26 };
    /* The source: upper right, on the last column. */
    S0 = small ? [W - 44, 112] : [W - Math.max(96, (W - 1152) / 2), 132];
  }
  var t0 = 0, raf = 0, vis = true;
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x); }
  /* The figure follows the pointer on a critically damped spring, timed by the
     clock, so it moves the same on a 60 Hz and a 120 Hz screen. */
  function follow(o, to, dt) {
    var w = 2 / 0.32, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = o.x - to, t = (o.v + w * c) * dt;
    o.v = (o.v - w * t) * e; o.x = to + (c + t) * e;
  }
  function moving(o, to, eps) { return Math.abs(o.x - to) > eps || Math.abs(o.v) > eps * 4; }
  /* A computer that falls behind paints fewer pixels while this moves, and the
     full picture once it rests. The copies are kept for each sharpness. See
     KG.watch in scenes/core.js. */
  function use(px, only) { var k = sets[px] || (sets[px] = { copies: [], halo: null }); D = px; copies = k.copies; halo = k.halo; if (only) return; var w = Math.round(W * px), h = Math.round(H * px); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function sharpen(soon) {
    clearTimeout(rest); rest = setTimeout(function () {
      if (raf || !vis) return; var was = D, i, n = 0; use(dpr, 1);
      for (i = N; i >= 1 && n < 5; i--) if (!copies[i]) { copy(i); n++; }
      if (n) { use(was, 1); sharpen(16); } else { full = true; frame(performance.now()); }
    }, soon || 90);
  }
  /* Copy i at rest: where its corner lands, and a picture of it made there. */
  function copy(i) {
    if (copies[i]) return copies[i];
    var u = Math.pow(i / N, 0.85), s = Math.max(0.004, (1 - u) * (1 - u * 0.35)), kx = 2 * u - u * u;
    var ax = box.x, ay = box.y + box.h, px = ax + (S0[0] - ax) * kx, py = ay + (S0[1] - ay) * u;
    var left = D * (px + (ext.x - ax) * s) - 2, top = D * (py + (ext.y - ay) * s) - 2, X = Math.floor(left), Y = Math.floor(top);
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.ceil(D * (ext.r - ext.x) * s) + 5; c.height = Math.ceil(D * (ext.b - ext.y) * s) + 5;
    g.font = font; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.strokeStyle = u > 0.8 ? C.cream : [C.rule, C.smoke, C.stone, C.mist][Math.min(3, Math.floor(u * 5))]; g.fillStyle = C.night; g.lineWidth = 2.2 / s;
    g.setTransform(D * s, 0, 0, D * s, D * (px - ax * s) - X, D * (py - ay * s) - Y);
    for (var n = 0; n < glyphs.length; n++) g.strokeText(glyphs[n][0], glyphs[n][1], glyphs[n][2]);
    for (n = 0; n < glyphs.length; n++) g.fillText(glyphs[n][0], glyphs[n][1], glyphs[n][2]);
    return (copies[i] = { u: u, kx: kx, c: c, X: X, Y: Y });
  }
  /* Clear ground around the live headline, so it reads first. */
  function clearing() {
    var c = document.createElement('canvas'), g = c.getContext('2d'); halo = sets[D].halo = { c: c, X: Math.floor(D * ext.x), Y: Math.floor(D * ext.y) };
    c.width = Math.ceil(D * (ext.r - ext.x)); c.height = Math.ceil(D * (ext.b - ext.y));
    g.font = font; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.strokeStyle = C.night; g.lineWidth = HALO;
    g.setTransform(D, 0, 0, D, -halo.X, -halo.Y);
    for (var n = 0; n < glyphs.length; n++) g.strokeText(glyphs[n][0], glyphs[n][1], glyphs[n][2]);
    return halo;
  }
  function frame(now) {
    raf = 0; if (!box) return; if (!t0) t0 = now;
    var T = still ? 1e6 : now - t0, dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; KG.watch(now, last); last = now;
    follow(sx, tx, dt); follow(sy, ty, dt);
    use(full ? dpr : KG.pixels(dpr)); full = false; var snap = D === dpr ? function (v) { return v; } : Math.round;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.night; ctx.fillRect(0, 0, cv.width, cv.height);
    /* The copies shrink about the headline's own left baseline, and that anchor
       rides a parabola to the source. Moving the source only slides them. */
    var shown = ease((T - 300) / 1800), dx = D * sx.x, dy = D * sy.x;
    /* A few new copies a frame; until its own is made, the sharp one stands in. */
    var sharp = sets[dpr].copies, z = D / dpr, made = 0;
    for (var i = N; i >= 1; i--) {
      if (Math.pow(i / N, 0.85) > shown) continue;
      if (!copies[i] && sharp[i] && ++made > 3) { q = sharp[i]; ctx.drawImage(q.c, q.X * z + dx * q.kx, q.Y * z + dy * q.u, q.c.width * z, q.c.height * z); continue; }
      var q = copy(i); ctx.drawImage(q.c, snap(q.X + dx * q.kx), snap(q.Y + dy * q.u));
    }
    var h = halo || clearing(); ctx.drawImage(h.c, h.X, h.Y);
    var d = ease((T - 2200) / 200);
    if (d > 0) { ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(D * S0[0] + dx, D * S0[1] + dy, D * (W < 700 ? 6 : 10) * d, 0, 6.2832); ctx.fill(); }
    if (vis && (T < 2500 || moving(sx, tx, 0.02) || moving(sy, ty, 0.02))) kick(); else { last = 0; if (D !== dpr) sharpen(); }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  host.addEventListener('pointermove', function (e) { if (still || e.pointerType === 'touch') return;
    tx = ((e.pageX - ox) / W - 0.5) * 90; ty = ((e.pageY - oy) / H - 0.5) * 70; kick(); });
  host.addEventListener('pointerleave', function () { tx = ty = 0; kick(); });
  /* Rebuild only when the hero's own size changes, and draw before it shows. */
  window.addEventListener('kg-themechange', function () { build(); kick(); });
  function resized() { var r = host.getBoundingClientRect(); if (r.width !== W || r.height !== H) { build(); if (raf) cancelAnimationFrame(raf); frame(performance.now()); } }
  if (window.ResizeObserver) new ResizeObserver(resized).observe(host); else window.addEventListener('resize', resized);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { build(); kick(); });
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; full = full || (!last && D === dpr); if (vis) kick(); }).observe(host);
  build(); kick();
})();
