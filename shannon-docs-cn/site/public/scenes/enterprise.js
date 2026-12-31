/* Enterprise hero: everything moves except the ground in the middle. The lines
   are a true flow around a smooth round obstacle (the exact potential flow,
   from the conformal map of its outside). It arrives from the right, parts and
   streams on; no line ever crosses. Inside, nothing moves. Every line is the
   same. The pointer is a finger in the water: rings run out from it, and the
   lines ride over them. The rings die away before they reach the still ground. */
KG.scene('.kh-still', function (s) {
  var C = KG.C, GAP = 8, TILT = 0.13, ROUND = 0.62, lines = [], R = 1, cx = 0, cy = 0, hw = 1, hh = 1, far = 1, co = [], zx = 0, zy = 0, TX, TY;
  /* The water's surface: a real wave, worked out on a coarse grid 120 times a
     second whatever the screen does, and blended between steps. */
  var CELL = 12, PAD = 72, STEP = 1 / 120, SPEED = 230, BEAT = 1.7, TOP = 12, nx = 0, ny = 0, now, old, lift, hold, calm = true, left = 0, clock = 0, pace = 0, ox = 0, oy = 0;
  function ripple(mx, my, push) {
    var k, i, j, q = SPEED * STEP / CELL, a = now, b = old; q = q * q / 6;
    for (j = 1; j < ny - 1; j++) for (k = j * nx + 1, i = k + nx - 2; k < i; k++)
      b[k] = a[k] + (a[k] - b[k]) * hold[k] + q * (4 * (a[k - 1] + a[k + 1] + a[k - nx] + a[k + nx]) + a[k - nx - 1] + a[k - nx + 1] + a[k + nx - 1] + a[k + nx + 1] - 20 * a[k]);
    now = b; old = a; if (!push) return;
    var gx = (mx + PAD) / CELL, gy = (my + PAD) / CELL, i0 = Math.max(1, Math.ceil(gx - 8)), i1 = Math.min(nx - 2, gx + 8), j1 = Math.min(ny - 2, gy + 8);
    for (j = Math.max(1, Math.ceil(gy - 8)); j <= j1; j++) for (i = i0; i <= i1; i++) b[j * nx + i] += push * Math.exp(-((i - gx) * (i - gx) + (j - gy) * (j - gy)) / 9);
  }
  function series(x) { co = [1, -x]; for (var n = 2; n < 40; n++) co[n] = (2 * x * (n - 1.5) * co[n - 1] - (n - 3) * co[n - 2]) / n; }
  /* Circle to obstacle: z = the sum of c_n w^(1 - 2n) / (1 - 2n). That is a box;
     damping the later terms by ROUND takes its corners and straight sides away. */
  function map(a, b) {
    var d = a * a + b * b, ia = a / d, ib = -b / d, ta = (ia * ia - ib * ib) * ROUND, tb = 2 * ia * ib * ROUND, m = 1, step = Math.sqrt(ta * ta + tb * tb), pa = a, pb = b, q;
    zx = a; zy = b;
    for (var n = 1; n < 40; n++) { q = pa * ta - pb * tb; pb = pa * tb + pb * ta; pa = q; m *= step; q = co[n] / (1 - 2 * n); zx += q * pa; zy += q * pb; if (m < 1e-4) break; }
  }
  function side(al, up) { series(Math.cos(2 * al)); map(up ? 0 : 1, up ? 1 : 0); return up ? zy : zx; }
  /* A point of the flow from its potential and its line. */
  function at(ph, ps) {
    var a = ph * ph - ps * ps - 4, b = 2 * ph * ps, m = Math.sqrt(a * a + b * b), u = Math.sqrt(Math.max(0, (m + a) / 2)), v = Math.sqrt(Math.max(0, (m - a) / 2)); if (b < 0) v = -v;
    if (u * ph + v * ps < 0) { u = -u; v = -v; }
    u = (ph + u) / 2; v = (ps + v) / 2; var c = Math.cos(TILT), d = Math.sin(TILT); map(u * c - v * d, u * d + v * c); zx = cx - zx * R; zy = cy + zy * R;
  }
  /* How far outside the still ground a point is, about in pixels. */
  function out(x, y) { x = (x - cx) / hw; y = (y - cy) / hh; x *= x; y *= y; return (Math.sqrt(Math.sqrt(x * x + y * y)) - 1) * Math.min(hw, hh); }
  return {
    live: true, settle: 2900,
    build: function () {
      var r = KG.rng(5), lo = 0.02, hi = Math.PI / 2 - 0.02, i, j, mid, most = 0;
      /* The ground holds every word, its corners too, with room to spare. */
      var to = s.host.getBoundingClientRect(), walk = document.createTreeWalker(s.host.querySelector('.kh-plot'), NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), e, box = [1e4, 1e4, -1e4, -1e4], rg = document.createRange();
      while ((e = walk.nextNode())) { if (e.nodeType === 3 ? !e.data.trim() : !/^(img|svg)$/i.test(e.nodeName)) continue; rg.selectNode(e); e = rg.getBoundingClientRect(); if (e.width) box = [Math.min(box[0], e.left - to.left), Math.min(box[1], e.top - to.top), Math.max(box[2], e.right - to.left), Math.max(box[3], e.bottom - to.top)]; }
      GAP = s.small ? 7 : 8; cx = (box[0] + box[2]) / 2; cy = (box[1] + box[3]) / 2; hw = ((box[2] - box[0]) / 2 + (s.small ? 12 : 26)) * 1.2; hh = ((box[3] - box[1]) / 2 + (s.small ? 16 : 12)) * 1.2;
      for (i = 0; i < 40; i++) { mid = (lo + hi) / 2; if (side(mid) / side(mid, true) > hw / hh) lo = mid; else hi = mid; }
      R = hw / side(mid); series(Math.cos(2 * mid)); lines = []; far = 0;
      var reach = Math.hypot(s.W, s.H) / R + 1, g = GAP / R, n = Math.ceil(reach / g);
      for (i = -n; i < n; i++) {
        var ps = (i + 0.5) * g, ph = -reach, X = [], Y = [], V = [], t = [], tt = 0, px = 0, py = 0, sp = 1, on = false, last = 1, o = r(), w = 0.7 + r() * 0.6;
        while (ph < reach) {
          at(ph, ps); var d = Math.hypot(zx - px, zy - py), vis = zx > -60 && zx < s.W + 60 && zy > -60 && zy < s.H + 60;
          if (X.length && on) { sp = last / Math.max(0.001, d); tt += d / Math.max(0.08, sp); }
          if (vis) { X.push(zx); Y.push(zy); V.push(sp); t.push(tt); } else if (on && X.length > 4 && zx < -60) break; else if (!X.length) tt = 0;
          on = vis; px = zx; py = zy; last = Math.min(11, Math.max(1.2, 11 * sp)); ph += last / R;
        }
        if (X.length > 3) {
          var q = new Uint8Array(X.length); for (d = 0; d < q.length; d++) q[d] = V[d] > 1.22 ? 2 : V[d] > 0.8 ? 1 : 0;
          lines.push({ x: new Float32Array(X), y: new Float32Array(Y), q: q, t: new Float32Array(t), n: X.length, o: o, w: w });
          far = Math.max(far, Math.min(tt, s.W * 2.4)); most = Math.max(most, X.length);
        }
      }
      TX = new Float32Array(most); TY = new Float32Array(most);
      /* The water: it settles in about a second, at once by the frame's edge and by the still ground. */
      nx = Math.ceil((s.W + 2 * PAD) / CELL) + 2; ny = Math.ceil((s.H + 2 * PAD) / CELL) + 2; now = new Float32Array(nx * ny); old = new Float32Array(nx * ny); lift = new Float32Array(nx * ny); hold = new Float32Array(nx * ny); calm = true; left = 0;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { e = KG.clamp(Math.min(i, j, nx - 1 - i, ny - 1 - j) / 6, 0, 1) * KG.clamp(out(i * CELL - PAD, j * CELL - PAD) / 60, 0, 1); hold[j * nx + i] = Math.exp(-STEP / 1.1) * (0.9 + 0.1 * e); }
      /* For each point of each line: its place on that grid, and which way is across the current. */
      lines.forEach(function (l) {
        var n = l.n, k, a, b, d, m; l.c = new Int32Array(n); l.u = new Float32Array(n); l.v = new Float32Array(n); l.ax = new Float32Array(n); l.ay = new Float32Array(n);
        for (k = 0; k < n; k++) {
          a = (l.x[k] + PAD) / CELL; b = (l.y[k] + PAD) / CELL; l.c[k] = (b | 0) * nx + (a | 0); l.u[k] = a - (a | 0); l.v[k] = b - (b | 0);
          a = l.x[Math.min(n - 1, k + 1)] - l.x[Math.max(0, k - 1)]; b = l.y[Math.min(n - 1, k + 1)] - l.y[Math.max(0, k - 1)]; d = Math.hypot(a, b) || 1; m = KG.clamp(out(l.x[k], l.y[k]) / 110, 0, 1); m = m * m * (3 - 2 * m); l.ax[k] = -b / d * m; l.ay[k] = a / d * m;
        }
      });
    },
    draw: function (g, T, p) {
      var i, j, k, l, f, front = KG.ease(T / 2400) * (far + 40), flow = T * 0.045, P = 430, D = 150;
      /* Below 0.02 the pointer's place may step to where it came back in, so it
         touches the water only after that. It presses harder while it moves. */
      var dt = KG.clamp((T - clock) / 1000, 0, 0.05), touch = KG.clamp((p.on - 0.02) / 0.98, 0, 1) * KG.clamp(out(p.mx, p.my) / 70, 0, 1); clock = T;
      if (dt) pace += (Math.min(1, touch ? Math.hypot(p.mx - ox, p.my - oy) / dt / 420 : 0) - pace) * (1 - Math.exp(-dt / 0.16));
      if (touch > 0 || !calm) {
        for (left += dt; left >= STEP; left -= STEP) { f = 1 - (left - STEP) / (dt || 1); ripple(ox + (p.mx - ox) * KG.clamp(f, 0, 1), oy + (p.my - oy) * KG.clamp(f, 0, 1), touch * (0.6 + 0.4 * pace) * 0.22 * Math.cos((T / 1000 - left) * BEAT * 6.2832)); }
        var top = 0, mix = left / STEP; for (i = 0; i < lift.length; i++) { f = old[i] + (now[i] - old[i]) * mix; if (f > top) top = f; else if (-f > top) top = -f; lift[i] = f / Math.sqrt(1 + f * f / (TOP * TOP)); }   /* never so steep that two lines touch */
        calm = top < 0.03; if (calm && !touch) { now.fill(0); old.fill(0); }
      }
      ox = p.mx; oy = p.my;
      var tones = [C.stone, C.mist, C.cream], runs = [new Path2D(), new Path2D(), new Path2D()];
      g.strokeStyle = C.rule; g.beginPath();
      for (i = 0; i < lines.length; i++) {
        l = lines[i]; var X = l.x, Y = l.y, t = l.t, n = l.n, end = Math.min(front, t[n - 1]), x, y;
        if (!calm) {
          var c = l.c, U = l.u, V = l.v, ax = l.ax, ay = l.ay;
          for (j = 0; j < n; j++) { k = c[j]; x = U[j]; y = V[j]; f = (lift[k] * (1 - x) + lift[k + 1] * x) * (1 - y) + (lift[k + nx] * (1 - x) + lift[k + nx + 1] * x) * y; TX[j] = X[j] + ax[j] * f; TY[j] = Y[j] + ay[j] * f; }
          X = TX; Y = TY;
        }
        g.moveTo(X[0], Y[0]); for (j = 1; j < n && t[j] < end; j++) g.lineTo(X[j], Y[j]);
        if (j < n) { f = (end - t[j - 1]) / (t[j] - t[j - 1]); g.lineTo(X[j - 1] + (X[j] - X[j - 1]) * f, Y[j - 1] + (Y[j] - Y[j - 1]) * f); }
        /* The streaks: each is a stretch of time along its line, cut to the exact
           point, brighter where the flow runs faster. */
        var u = (flow - l.o * P) / P, v; u = ((u - Math.floor(u)) - 1) * P / l.w;
        for (j = 1; u < end; u += P / l.w) {
          v = Math.min(end, u + D / l.w); if (v <= 0) continue;
          var from = Math.max(0, u); while (j < n - 1 && t[j] <= from) j++;
          var was = l.q[j], path = runs[was]; f = (from - t[j - 1]) / (t[j] - t[j - 1]); path.moveTo(X[j - 1] + (X[j] - X[j - 1]) * f, Y[j - 1] + (Y[j] - Y[j - 1]) * f);
          for (; j < n && t[j] < v; j++) { path.lineTo(X[j], Y[j]); k = l.q[j + 1]; if (j + 1 < n && k !== was) { was = k; path = runs[k]; path.moveTo(X[j], Y[j]); } }
          if (j < n) { f = (v - t[j - 1]) / (t[j] - t[j - 1]); path.lineTo(X[j - 1] + (X[j] - X[j - 1]) * f, Y[j - 1] + (Y[j] - Y[j - 1]) * f); } else break;
        }
      }
      g.stroke();
      for (i = 0; i < 3; i++) { g.strokeStyle = tones[i]; g.stroke(runs[i]); }
    }
  };
});

/* Enterprise closing: rough ground that comes down to level ground. These are
   real contours of one terrain, a line for every step in height. The land
   falls to a winding shore beside the copy, so the lines gather there, thin out
   and end; the copy stands where nothing is left to climb. The pointer raises a
   hill in the land; the level ground stays level. */
KG.scene('.kc-contour', function (s) {
  var C = KG.C, A = 7, nx = 0, ny = 0, ox = 0, oy = 0, level = 11.5, land, keep, h, segs = [], count = [0, 0, 0, 0], tones = [C.rule, C.smoke, C.stone, C.cream], rest = document.createElement('canvas'), ready = false;
  /* Marching squares over one window of the grid, then one path for each tone. */
  function march(g, i0, i1, j0, j1) {
    var i, j, k, n, m, S, l; count[0] = count[1] = count[2] = count[3] = 0;
    for (j = j0; j < j1; j++) for (i = i0, n = j * nx + i0; i < i1; i++, n++) {
      var a = h[n], b = h[n + 1], c = h[n + nx + 1], d = h[n + nx], fa = Math.floor(a), fb = Math.floor(b), fc = Math.floor(c), fd = Math.floor(d);
      if (fa === fb && fb === fc && fc === fd) continue;
      var lo = Math.min(fa, fb, fc, fd), hi = Math.max(fa, fb, fc, fd), x = ox + i * A, y = oy + j * A;
      for (l = lo + 1; l <= hi; l++) {
        k = l % 5 === 0 ? 3 : l < 6 ? 0 : l < 20 ? 1 : 2; S = segs[k]; m = count[k]; if (m > 239990) break;
        if ((a < l) !== (b < l)) { S[m++] = x + A * (l - a) / (b - a); S[m++] = y; }
        if ((b < l) !== (c < l)) { S[m++] = x + A; S[m++] = y + A * (l - b) / (c - b); }
        if ((c < l) !== (d < l)) { S[m++] = x + A * (l - d) / (c - d); S[m++] = y + A; }
        if ((d < l) !== (a < l)) { S[m++] = x; S[m++] = y + A * (l - a) / (d - a); }
        count[k] = m;
      }
    }
    for (k = 0; k < 4; k++) { g.strokeStyle = tones[k]; g.beginPath(); for (S = segs[k], n = 0, m = count[k]; n < m; n += 4) { g.moveTo(S[n], S[n + 1]); g.lineTo(S[n + 2], S[n + 3]); } g.stroke(); }
  }
  return {
    settle: 2900,
    build: function () {
      var b = s.box('.kc-plot'), r = KG.rng(19), i, j, k, w = [], size = s.small ? 210 : 330, cx = (b.x + b.r) / 2, cy = (b.y + b.b) / 2, wide = s.small ? 90 : 210; A = s.small ? 6 : 7;
      ox = -A; oy = -A; nx = Math.ceil(s.W / A) + 3; ny = Math.ceil(s.H / A) + 3; ready = false;
      land = new Float32Array(nx * ny); keep = new Float32Array(nx * ny); h = new Float32Array(nx * ny);
      for (k = 0; k < 16; k++) { var a = r() * 6.2832, f = (0.5 + k * 0.27) * 6.2832 / size / 2; w.push([Math.cos(a) * f, Math.sin(a) * f, r() * 6.2832, 7.6 / (1 + k * 0.55)]); }
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var x = ox + i * A, y = oy + j * A, u = x + 46 * Math.sin(y / size * 2.1 + 1), v = y + 46 * Math.sin(x / size * 1.7), z = 12 + ((x - cx) * 0.34 - (y - cy) * 0.94) / (s.small ? 26 : 30);   /* a hillside: cut above the plot, filled below it */
        for (k = 0; k < w.length; k++) z += w[k][3] * Math.sin(u * w[k][0] + v * w[k][1] + w[k][2]);
        /* The shore winds in and out; the land takes its time to meet it. */
        var along = s.small ? x : y, shore = (s.small ? b.y + 4 : b.x - 14) + (s.small ? 16 : 46) * Math.sin(along / (s.small ? 61 : 127) + 0.6) + (s.small ? 9 : 24) * Math.sin(along / (s.small ? 27 : 53) + 3), q = KG.clamp((shore - (s.small ? y : x)) / wide, 0, 1);
        land[j * nx + i] = z - level; keep[j * nx + i] = q * q * (3 - 2 * q);
      }
      for (k = 0; k < 4; k++) segs[k] = segs[k] || new Float32Array(240000);
      rest.width = s.canvas.width; rest.height = s.canvas.height;
    },
    draw: function (g, T, p) {
      var rise = KG.ease(T / 2200), i, j, n, sg = s.small ? 88 : 148, hill = 11 * KG.clamp((p.on - 0.02) / 0.98, 0, 1) * KG.inout((T - 2200) / 650), w2 = 2 * sg * sg, R = sg * 3.2;
      if (rise < 1 || !ready) {
        for (n = 0; n < h.length; n++) h[n] = level + land[n] * keep[n] * rise;
        if (rise < 1) { march(g, 0, nx - 1, 0, ny - 1); return; }
        /* The land has settled: keep it as a picture, and only draw the hill. */
        var d = rest.getContext('2d', { alpha: false }); d.setTransform(1, 0, 0, 1, 0, 0); d.fillStyle = C.night; d.fillRect(0, 0, rest.width, rest.height); d.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); d.lineWidth = 1;
        march(d, 0, nx - 1, 0, ny - 1); ready = true;
      }
      g.drawImage(rest, 0, 0, rest.width / s.dpr, rest.height / s.dpr); if (hill < 0.004) return;
      var i0 = Math.max(0, Math.floor((p.mx - ox - R) / A)), i1 = Math.min(nx - 1, Math.ceil((p.mx - ox + R) / A)), j0 = Math.max(0, Math.floor((p.my - oy - R) / A)), j1 = Math.min(ny - 1, Math.ceil((p.my - oy + R) / A)); if (i1 <= i0 || j1 <= j0) return;
      for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { n = j * nx + i; var dx = ox + i * A - p.mx, dy = oy + j * A - p.my, r2 = dx * dx + dy * dy, e = 1 - r2 / (R * R); h[n] = level + (land[n] + (e > 0 ? hill * e * e * Math.exp(-r2 / w2) : 0)) * keep[n]; }
      g.save(); g.beginPath(); g.rect(ox + i0 * A, oy + j0 * A, (i1 - i0) * A, (j1 - j0) * A); g.clip(); g.fillStyle = C.night; g.fillRect(0, 0, s.W, s.H); march(g, i0, i1, j0, j1); g.restore();
    }
  };
});
