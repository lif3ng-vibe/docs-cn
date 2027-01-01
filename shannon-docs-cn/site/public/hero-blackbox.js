/* Blackbox hero: drawn by what hits it. Nobody sees inside the box, so it is
   never drawn. Probes leave one point outside on ballistic parabolas; each is
   intersected with a box in space, and where it lands it leaves a dot. The
   dots, and the lines the box hides, are the only evidence of its shape. One
   probe gets in. Everything is computed from a fixed seed. */
(function () {
  var host = document.querySelector('.kh-probe'), cv = host && host.querySelector('.kh-canvas');
  var ctx = cv && cv.getContext && cv.getContext('2d', { alpha: false });
  if (!ctx) return;
  var C = KG.C;
  var still = window.__kgEmbed || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seed = 0; function rnd() { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  /* World: y up, the box is 2 units on a side, standing on the ground. */
  var A = 1, TOP = 2, O = [-6, 0, 1.45], SEG = 46, SEED = 20261215;
  var lines = [], dots = [], finding = null, head = [0, 0, 0];
  /* A parabola from O to P whose highest point is `apex`: p(u), u in 0..1. */
  function arc(P, apex) {
    var h = Math.max(apex, Math.max(O[1], P[1]) + 0.05), a = Math.sqrt(h - O[1]), b = Math.sqrt(h - P[1]), k = (a + b) * (a + b), m = a / (a + b);
    return function (u) { return [O[0] + (P[0] - O[0]) * u, h - k * (u - m) * (u - m), O[2] + (P[2] - O[2]) * u]; };
  }
  function inside(p) { return p[0] > -A && p[0] < A && p[1] > 0 && p[1] < TOP && p[2] > -A && p[2] < A; }
  function clear(f, to) { for (var i = 1; i < 60; i++) if (inside(f(to * i / 60))) return false; return true; }
  /* Does an arc stay off the headline, even at the furthest turn? */
  function offCopy(f) {
    for (var i = 1; i <= 60; i++) { var p = f(i / 60); pr(p[0], p[1], p[2]); if (sp[0] > head[0] - 12 && sp[0] < head[1] && sp[1] > head[2] - 10) return false; }
    return true;
  }
  function cast() {
    var y0 = yaw.x, p0 = pitch.x; yaw.x = 0.05; pitch.x = 0.03; look();
    seed = SEED; lines = []; dots = [];
    var n = 0, guard = 0;
    /* Hits, stratified over the three faces a probe can reach and we can see. */
    var faces = [['front', 17, 17], ['left', 17, 17], ['top', 17, 17]], cells = [];
    faces.forEach(function (f) { for (var i = 0; i < f[1]; i++) for (var j = 0; j < f[2]; j++) cells.push([f[0], (i + 0.5) / f[1], (j + 0.5) / f[2]]); });
    for (var q = cells.length - 1; q > 0; q--) { var r = Math.floor(rnd() * (q + 1)), t = cells[q]; cells[q] = cells[r]; cells[r] = t; }
    cells.forEach(function (c) {
      var s = -A + 2 * A * c[1], v = c[2], P = c[0] === 'front' ? [s, TOP * v, A] : c[0] === 'left' ? [-A, TOP * v, s] : [s, TOP, -A + 2 * A * v];
      for (var k = 0; k < 14; k++) { var f = arc(P, Math.max(P[1], c[0] === 'top' ? 2.2 : 0.4) + 0.12 + rnd() * rnd() * 2.6); if (clear(f, 0.985)) { dots.push({ p: P, face: c[0], f: f }); return; } }
      dots.push({ p: P, face: c[0], f: null });
    });
    /* Lines kept on show: a sample of the hits, and the probes that missed. */
    dots.forEach(function (d) { if (d.f && n < 62 && rnd() < 0.13) { n++; if (offCopy(d.f)) { d.on = true; lines.push({ f: d.f, hit: true }); } } });
    dots.forEach(function (d) { if (lines.length < n && d.f && !d.on && offCopy(d.f)) lines.push({ f: d.f, hit: true }); });
    /* The misses land behind the box or past it, so the box shows as the
       place where lines go missing. */
    for (var m = 0; m < 66 && guard++ < 4000;) {
      var P = [-2.5 + rnd() * 12, 0, -1.3 - rnd() * 7], f = arc(P, 0.8 + rnd() * rnd() * 5);
      if (clear(f, 1) && offCopy(f)) { m++; lines.push({ f: f, hit: false }); }
    }
    lines.sort(function (a, b) { return a.hit - b.hit; });
    finding = { p: [0.1, 1.15, A], f: arc([0.1, 1.15, A], W <= 900 ? 2.25 : 2.5) };
    yaw.x = y0; pitch.x = p0;
    /* Every arc is sampled once; a frame only turns the samples. */
    lines.concat(finding).forEach(function (l) { l.w = new Float32Array((SEG + 1) * 3); for (var i = 0; i <= SEG; i++) l.w.set(l.f(i / SEG), i * 3); });
  }

  /* ── camera ───────────────────────────────────────────────────────────── */
  var W = 0, H = 0, dpr = 1, yawT = 0, pitchT = 0, yaw = { x: 0, v: 0 }, pitch = { x: 0, v: 0 }, last = 0, ox = 0, oy = 0,
    ex = 0, ey = 0, ez = 0, M = new Float64Array(9), FL = 1, sp = new Float64Array(4), U = 160, CX = 0, CY = 0;
  function look() {
    var Y = 0.42 + yaw.x, X = 0.2 + pitch.x, R = 14, cY = Math.cos(Y), sY = Math.sin(Y), cX = Math.cos(X), sX = Math.sin(X);
    ex = -R * sY * cX; ey = 1.02 + R * sX; ez = R * cY * cX; FL = U * R;
    M[0] = cY; M[1] = 0; M[2] = sY;                  /* right */
    M[3] = sY * sX; M[4] = cX; M[5] = -cY * sX;      /* up */
    M[6] = sY * cX; M[7] = -sX; M[8] = -cY * cX;     /* forward */
  }
  /* Screen x, y and depth of a world point, left in sp. */
  function pr(x, y, z) {
    x -= ex; y -= ey; z -= ez; var d = M[6] * x + M[7] * y + M[8] * z;
    sp[0] = CX + FL * (M[0] * x + M[2] * z) / d; sp[1] = CY - FL * (M[3] * x + M[4] * y + M[5] * z) / d; sp[2] = d;
  }
  /* Is the box between the eye and the point? */
  function hidden(x, y, z) {
    var dx = (x - ex) || 1e-9, dy = (y - ey) || 1e-9, dz = (z - ez) || 1e-9;
    var a = (-A - ex) / dx, b = (A - ex) / dx, c = -ey / dy, d = (TOP - ey) / dy, e = (-A - ez) / dz, f = (A - ez) / dz;
    return Math.max(0, Math.min(a, b), Math.min(c, d), Math.min(e, f)) < Math.min(0.9985, Math.max(a, b), Math.max(c, d), Math.max(e, f));
  }

  /* ── drawing ──────────────────────────────────────────────────────────── */
  var t0 = 0, raf = 0, vis = true, FIELD = 3600;
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x); }
  /* The figure follows the pointer on a critically damped spring, timed by the
     clock, so it moves the same on a 60 Hz and a 120 Hz screen. */
  function follow(o, to, dt) {
    var w = 2 / 0.32, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = o.x - to, t = (o.v + w * c) * dt;
    o.v = (o.v - w * t) * e; o.x = to + (c + t) * e;
  }
  function moving(o, to, eps) { return Math.abs(o.x - to) > eps || Math.abs(o.v) > eps * 4; }
  /* One arc up to `to`, cut exactly where the box covers it. */
  function trace(w, to, near, far, width) {
    var n = SEG * to, pen = null, x0 = w[0], y0 = w[1], z0 = w[2], h0 = hidden(x0, y0, z0), i, x1, y1, z1, h1, k, t, lo, hi;
    ctx.lineWidth = width; pr(x0, y0, z0); var X0 = sp[0], Y0 = sp[1];
    for (i = 1; i < n + 1; i++) {
      k = i * 3; x1 = w[k]; y1 = w[k + 1]; z1 = w[k + 2];
      if (i > n) { t = n - (i - 1); x1 = w[k - 3] + (x1 - w[k - 3]) * t; y1 = w[k - 2] + (y1 - w[k - 2]) * t; z1 = w[k - 1] + (z1 - w[k - 1]) * t; }
      h1 = hidden(x1, y1, z1);
      if (h0 !== h1) {
        for (lo = 0, hi = 1, k = 0; k < 7; k++) { t = (lo + hi) / 2; if (hidden(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t) === h0) lo = t; else hi = t; }
        pr(x0 + (x1 - x0) * lo, y0 + (y1 - y0) * lo, z0 + (z1 - z0) * lo); var XE = sp[0], YE = sp[1];
      }
      pr(x1, y1, z1); var tone = sp[2] < 14.5 ? near : far;
      if (!h0 || !h1) {
        if (pen !== tone || h0) { if (pen) ctx.stroke(); ctx.strokeStyle = pen = tone; ctx.beginPath(); ctx.moveTo(h0 ? XE : X0, h0 ? YE : Y0); }
        ctx.lineTo(h1 ? XE : sp[0], h1 ? YE : sp[1]);
        if (h1) { ctx.stroke(); pen = null; }
      }
      x0 = x1; y0 = y1; z0 = z1; h0 = h1; X0 = sp[0]; Y0 = sp[1];
    }
    if (pen) ctx.stroke();
  }
  /* The three dots, drawn once at screen size and then stamped. */
  var DOT = 1.7, cell = 0, stamps = document.createElement('canvas');
  function stamp() {
    var g = stamps.getContext('2d'), r = DOT * dpr * 1.2; cell = Math.ceil(r) * 2 + 4; stamps.width = cell * 3; stamps.height = cell;
    [C.cream, C.mist, C.stone].forEach(function (k, i) { g.fillStyle = k; g.beginPath(); g.arc(cell * (i + 0.5), cell / 2, r, 0, 6.2832); g.fill(); });
  }
  function frame(now) {
    raf = 0; if (!W) return; if (!t0) t0 = now;
    var T = still ? 1e6 : now - t0, i, dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; KG.watch(now, last); last = now;
    follow(yaw, yawT, dt); follow(pitch, pitchT, dt); look();
    fit(full ? dpr : KG.pixels(dpr)); full = false; ctx.setTransform(D, 0, 0, D, 0, 0); ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.lineJoin = 'round';
    for (i = 0; i < lines.length; i++) {
      var l = lines[i], g = ease((T - (i / lines.length) * (FIELD - 900)) / 900);
      if (g > 0) trace(l.w, g, l.hit ? C.stone : C.smoke, l.hit ? C.smoke : C.rule, 1);
    }
    for (i = 0; i < dots.length; i++) {
      var q = dots[i], gg = ease((T - 500 - (i / dots.length) * (FIELD - 700)) / 160); if (gg <= 0) continue;
      pr(q.p[0], q.p[1], q.p[2]); var rr = gg * 14 / sp[2] * cell / (2.4 * dpr);
      ctx.drawImage(stamps, q.face === 'left' ? 0 : q.face === 'top' ? cell : cell * 2, 0, cell, cell, sp[0] - rr, sp[1] - rr, rr * 2, rr * 2);
    }
    var go = ease((T - FIELD) / 800);
    if (go > 0) {
      trace(finding.w, go, C.night, C.night, heavy() + 6); trace(finding.w, go, C.cream, C.cream, heavy());
      var e = ease((T - FIELD - 800) / 200); pr(finding.p[0], finding.p[1], finding.p[2]);
      if (e > 0) { ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(sp[0], sp[1], (W < 700 ? 6 : 10) * e, 0, 6.2832); ctx.fill(); }
    }
    if (vis && (T < FIELD + 1100 || moving(yaw, yawT, 0.00005) || moving(pitch, pitchT, 0.00005))) kick(); else { last = 0; if (D !== dpr) sharpen(); }
  }
  function heavy() { return W < 700 ? 2 : 4; }
  /* A computer that falls behind paints fewer pixels while this moves, and the
     full picture once it rests. See KG.watch in scenes/core.js. */
  var D = 1, full = false, rest = 0;
  function fit(px) { var w = Math.round(W * px), h = Math.round(H * px); D = px; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function sharpen() { clearTimeout(rest); rest = setTimeout(function () { if (!raf && vis) { full = true; frame(performance.now()); } }, 90); }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function build() {
    var r = host.getBoundingClientRect(); if (!r.width) return;
    ox = r.left + window.scrollX; oy = r.top + window.scrollY; W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, cv.width, cv.height);   /* never a black flash */
    DOT = W < 700 ? 1 : 1.7; stamp();
    /* The figure owns everything between the header and the headline. */
    var base = host.querySelector('.kh-copy').getBoundingClientRect().top - r.top, top = 54;
    U = Math.min((base - top) * 0.315, W * 0.2);
    CX = W - Math.max(U * 1.75, (W - 1200) / 2 + U * 1.15); CY = base - U * (W <= 900 ? 1.85 : 1.56);
    var h = host.querySelector('h1').getBoundingClientRect(); head = [h.left - r.left, h.right - r.left, h.top - r.top + h.height * (W <= 900 ? 0.05 : 0.16)];
    var reach = -Math.max(2.6, (CX - W * 0.012) / U * 1.02);
    if (Math.abs(reach - O[0]) > 0.02 || !lines.length) { O[0] = reach; cast(); }
  }
  host.addEventListener('pointermove', function (e) { if (still || e.pointerType === 'touch') return;
    /* Eased so it turns further away from the headline than towards it. */
    var nx = (e.pageX - ox) / W * 2 - 1, ny = (e.pageY - oy) / H * 2 - 1;
    yawT = 0.12 * nx - 0.07 * nx * nx; pitchT = 0.05 * ny - 0.02 * ny * ny; kick(); });
  host.addEventListener('pointerleave', function () { yawT = pitchT = 0; kick(); });
  /* Rebuild only when the hero's own size changes, and draw before it shows. */
  window.addEventListener('kg-themechange', function () { build(); kick(); });
  function resized() { var r = host.getBoundingClientRect(); if (r.width !== W || r.height !== H) { build(); if (raf) cancelAnimationFrame(raf); frame(performance.now()); } }
  if (window.ResizeObserver) new ResizeObserver(resized).observe(host); else window.addEventListener('resize', resized);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; full = full || (!last && D === dpr); if (vis) kick(); }).observe(host);
  build(); kick();
})();
