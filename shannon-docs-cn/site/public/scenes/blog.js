/* Blog hero: a book seen from the end of its spine. Every sheet stands on the
   same line, bends on a parabola and is ruled like a page, and they turn over
   one after another, the way an archive is read. The pointer riffles them: the
   place where the book falls open follows it, and quick sheets lag and bend. */
KG.scene('.kh-pages', function (s) {
  var C = KG.C, N = 46, RULES = 22, SEG = 16, R = 1, S = [0, 0], V = [0, 0], FAR = 0.55, eye = 1.5, LO = 0.1, HI = 1.9, last = 0;
  var th, om, order = [], X, Y, K = [], ends = [], q = { x: 0.5, v: 0 }, TONE = [C.stone, C.smoke, C.rule];
  return {
    live: true, settle: 2700,
    build: function () {
      var small = s.small, h = s.box('h1'), i, j, r = KG.rng(5);
      N = small ? 30 : 48; RULES = small ? 16 : 26; th = new Float32Array(N); om = new Float32Array(N); order = []; for (i = 0; i < N; i++) order.push(i);
      X = new Float32Array((RULES + 1) * (SEG + 1)); Y = new Float32Array((RULES + 1) * (SEG + 1));
      if (small) { S = [s.W * 0.46, h.y - 26]; R = s.W * 0.98; V = [s.W * 0.56, S[1] - R * 1.25]; LO = 0.06; HI = 2.75; }
      else { S = [Math.max(s.W * 0.6, h.r + s.L * 0.26), s.L * 0.985]; R = s.L * 1.02; V = [S[0] + s.W * 0.06, s.L * -0.06]; LO = 0.03; HI = 1.97; }
      eye = Math.atan2(S[1] - V[1], V[0] - S[0]);
      /* Ruled lines sit at equal steps into the depth of the page. */
      K = []; for (j = 0; j <= RULES; j++) K.push(1 / (1 + (1 / FAR - 1) * j / RULES));
      /* Like text: some lines stop early. */
      ends = []; for (i = 0; i < N * RULES; i++) ends.push(r() < 0.2 ? 5 + Math.floor(r() * 8) : SEG - 1);
    },
    draw: function (g, T, p) {
      var now = performance.now(), dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, i, j, k, m, n, t = T / 1000, small = s.small; last = now;
      var into = KG.inout((T - 100) / 2400), want = KG.lerp(0.5 - 0.3 * Math.cos(t * 0.16), 0.5 + 0.46 * p.x, p.on);
      if (s.still || T < 60) { q.x = 0.5; q.v = 0; want = 0.5; } else KG.follow(q, want, dt, 0.4);
      for (i = 0; i < N; i++) {
        var u = (i + 0.5) / N, v = (u - q.x) * 7.5, a = v / Math.sqrt(1 + v * v), to = KG.lerp(LO + (u - 0.5) * 0.06, LO + (HI - LO) * (0.5 + 0.43 * a + 0.14 * (u - 0.5)), KG.clamp(into * 1.6 - (1 - u) * 0.6, 0, 1));
        var w = dt && th[i] ? (to - th[i]) / dt : 0; om[i] += (KG.clamp(w, -3, 3) - om[i]) * Math.min(1, dt * 9); th[i] = to;
      }
      order.sort(function (a, b) { return Math.abs(th[b] - eye) - Math.abs(th[a] - eye); });
      for (k = 0; k < N; k++) {
        i = order[k]; var A = th[i], ca = Math.cos(A), sa = -Math.sin(A), bend = KG.clamp((A - 1.45) * 0.5, -0.36, 0.5) - om[i] * 0.16;
        for (m = 0; m <= SEG; m++) {
          var r = m / SEG, b = bend * r * r * R, x = S[0] + r * R * ca + b * sa, y = S[1] + r * R * sa - b * ca;
          for (j = 0; j <= RULES; j++) { n = j * (SEG + 1) + m; X[n] = V[0] + (x - V[0]) * K[j]; Y[n] = V[1] + (y - V[1]) * K[j]; }
        }
        var e = RULES * (SEG + 1);
        g.fillStyle = C.night; g.beginPath(); g.moveTo(X[0], Y[0]); for (m = 1; m <= SEG; m++) g.lineTo(X[m], Y[m]); for (m = SEG; m >= 0; m--) g.lineTo(X[e + m], Y[e + m]); g.closePath(); g.fill();
        for (var c = 2; c >= 0; c--) {
          g.strokeStyle = TONE[c]; g.beginPath();
          for (j = 1 + Math.floor(c * (RULES - 1) / 3); j <= Math.floor((c + 1) * (RULES - 1) / 3); j++) { var z = ends[(i * 7 + j) % ends.length]; n = j * (SEG + 1); g.moveTo(X[n + 1], Y[n + 1]); for (m = 2; m <= z; m++) g.lineTo(X[n + m], Y[n + m]); }
          if (c === 2) { g.moveTo(X[e], Y[e]); for (m = 1; m <= SEG; m++) g.lineTo(X[e + m], Y[e + m]); }
          if (c === 1) { g.moveTo(X[SEG], Y[SEG]); g.lineTo(X[e + SEG], Y[e + SEG]); }
          g.stroke();
        }
        g.strokeStyle = C.cream; g.beginPath(); g.moveTo(X[0], Y[0]); for (m = 1; m <= SEG; m++) g.lineTo(X[m], Y[m]); g.stroke();
      }
    }
  };
});
/* Closing: writing that says nothing. It is one page of a longer hand: line
   after line of generated handwriting in one hairline, oldest lines darkest,
   coming down from above the frame and running off its right edge. Like any
   page it has a margin, and the margin is where the copy stands. The line
   starts waver the way a hand does on paper with no rule, and some lines end
   early. The last one, the finding, is the only one that means something. On a phone
   the writing is above the copy and stops where the headline starts. The
   pointer presses harder: letters swell under it. */
KG.scene('.kc-write', function (s) {
  var C = KG.C, words = [], rows = [], XH = 11, RAD = 150, tones = [C.rule, C.rule, C.smoke, C.smoke, C.stone, C.stone, C.mist, C.mist, C.cream], ramp = [];
  /* The steps between two tones: a word under the pointer comes up through
     them instead of switching from one tone to the next. */
  (function () {
    for (var i = 0, j, k, c; i < 8; i++) for (j = 0; j < 12; j++) { c = '#'; for (k = 1; k < 7; k += 2) c += ('0' + Math.round(KG.lerp(parseInt(tones[i].substr(k, 2), 16), parseInt(tones[i + 1].substr(k, 2), 16), j / 12)).toString(16)).slice(-2); ramp.push(c); }
    ramp.push(tones[8]);
  })();
  /* Strokes a hand makes, in x-heights: loops, combs and hooks, no letters. */
  var HAND = [
    /* a run of small coils */
    [0, 0.2, 0.5, 0.5, 0.62, 1.2, 0.3, 1.1, 0.34, -0.1, 0.9, 0.4, 1.04, 1.25, 0.7, 1.05, 0.78, -0.1, 1.3, 0.35, 1.42, 1.1, 1.14, 1, 1.2, 0, 1.6, 0.2],
    /* tall loop falling into a small one */
    [0, 0.2, 0.5, 0.9, 0.9, 2.5, 0.5, 2.9, 0.34, 1.4, 0.46, -0.2, 0.86, 0.3, 0.9, 0.9, 0.62, 0.7, 0.8, 0, 1.2, 0.2],
    /* deep loop */
    [0, 0.2, 0.22, 1, 0.42, 0.9, 0.5, -0.2, 0.36, -1.7, 0, -1.9, 0.06, -1, 0.7, 0, 1.2, 0.5],
    /* combs */
    [0, 0.1, 0.12, 1.15, 0.24, 1.1, 0.26, -0.15, 0.44, 1.3, 0.56, 1.1, 0.56, -0.15, 0.76, 1.1, 0.88, 0.9, 0.9, -0.15, 1.06, 0.8, 1.2, 0.1, 1.4, 0.2],
    [0, 0.2, 0.16, 1.2, 0.3, 0.2, 0.48, 1.35, 0.6, 0.1, 0.8, 1, 0.94, 0, 1.2, 0.25],
    /* a stroke in a hurry */
    [0, 0.2, 0.4, 0.5, 0.7, 0.05, 1.2, 0.4, 1.7, 0.1, 2.3, 0.25],
    /* knot */
    [0, 0.2, 0.6, 1.3, 0.2, 1.5, 0.16, 0.4, 0.7, -0.1, 0.9, 0.8, 0.4, 0.75, 0.5, 0.2, 1.2, 0.3],
    /* high and low through one point */
    [0, 0.2, 0.46, 1, 0.8, 2.7, 0.4, 3, 0.3, 1.2, 0.2, -1.2, -0.04, -2, 0.3, -2.1, 0.42, -0.6, 0.7, 0.2, 1.1, 0.3],
    /* leaning spike, then nothing much */
    [0, 0.2, 0.5, 1.8, 0.44, 0.4, 0.6, -0.1, 0.8, 0.8, 1, 0.2, 1.3, 0.2],
    /* backwards hook */
    [0, 0.2, 0.36, 0.1, 0.76, 0.6, 0.6, 1.3, 0.14, 1.1, 0.4, 0.5, 0.9, 0.7, 0.76, -0.2, 0.3, -0.4, 0.5, 0.1, 1.2, 0.3],
    /* overhand sweep */
    [0, 0.2, 0.2, 1.4, 1, 1.9, 1.3, 1.2, 0.7, 0.9, 0.56, 0, 1, 0.1, 1.4, 0.3]
  ], ODDS = [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10];
  function row(r, x, end, y, stops) {
    var start = x, jump = 0;
    while (x < end) {
      var n = 1 + Math.floor(r() * r() * 5 + r() * 5), size = XH * (0.92 + 0.18 * r()), pts = [], bars = [], lift = (r() - 0.5) * 1.6, x0 = x;
      for (var i = 0; i < n || x - x0 < size * 4.5; i++) {
        var k = ODDS[Math.floor(r() * ODDS.length)], h = HAND[k], wide = (0.86 + 0.6 * r()) * size, tall = size * (0.78 + 0.42 * r());
        for (var j = i ? 2 : 0; j < h.length; j += 2) pts.push(x + h[j] * wide + h[j + 1] * tall * 0.34 + (r() - 0.5) * size * 0.16, h[j + 1] * tall + lift + (r() - 0.5) * size * 0.16);
        if (k === 8 && r() < 0.3) bars.push([x + 0.2 * size, 1.5 * tall + lift, x + (1.6 + 2 * r()) * size, (1.7 + 0.4 * r()) * tall + lift]);
        x += h[h.length - 2] * wide;
      }
      if (stops && jump && x > end) break;
      words.push({ p: new Float32Array(pts), b: bars, x: x0, r: x, y: y, row: rows.length, path: null }); jump = x;
      x += size * (0.9 + 0.5 * r());
    }
    rows.push({ x: start, r: jump, y: y, late: 0 });
  }
  /* A smooth line through a word, up to the pen. Under the pointer it lifts off
     the base, by an amount that runs out to nothing before the reach ends. */
  function write(c, w, p, pen) {
    var q = w.p, n = q.length, ax, ay, i, f, big = p ? 1.25 * KG.inout(p.on) : 0;
    function at(i) {
      var x = q[i], h = q[i + 1]; if (!p) { ax = x; ay = w.y - h; return; }
      var dx = x - p.mx, dy = w.y - h * 0.5 - p.my; f = big * Math.max(0, Math.exp(-(dx * dx + dy * dy * 1.4) / (RAD * RAD / 2)) - 0.02); ax = x + dx * f * 0.42; ay = w.y - h * (1 + f);
    }
    at(0); c.moveTo(ax, ay); var lx = ax, ly = ay;
    for (i = 2; i < n; i += 2) { if (pen !== undefined && q[i] > pen) return; at(i); c.quadraticCurveTo(lx, ly, (lx + ax) / 2, (ly + ay) / 2); lx = ax; ly = ay; }
    c.lineTo(lx, ly);
    for (i = 0; i < w.b.length; i++) { f = w.b[i]; var t = [f[0], f[1], f[2], f[3]], o = q; w.p = q = t; at(0); c.moveTo(ax, ay); at(2); c.lineTo(ax, ay); w.p = q = o; }
  }
  return {
    settle: 3100,
    build: function () {
      var small = s.small, r = KG.rng(23), o = s.host.getBoundingClientRect(), edge = 0, i, y, x, end, para = 0, lean = 0;
      XH = small ? 8.8 : KG.clamp(s.W * 0.0086, 10.5, 15.5); RAD = small ? 90 : 170; words = []; rows = [];
      /* The margin is as wide as the copy; on a phone it is the copy's own. The
         last line ends above the fade into the footer, or above the headline. */
      s.host.querySelectorAll('h2, .kh-sub, .p2-btn').forEach(function (el) { var t = document.createRange(); t.selectNodeContents(el); [].forEach.call(t.getClientRects(), function (b) { edge = Math.max(edge, b.right - o.left + (el.tagName === 'A' ? 26 : 0)); }); });
      var left = small ? 17 : edge + KG.clamp(s.W * 0.05, 56, 96), step = XH * (small ? 3.55 : 3.5), foot = small ? s.box('h2').y - 54 : s.H - KG.clamp(s.H * 0.13, 72, 110) - 25, n = Math.ceil((foot + 12) / step), top = foot - (n - 1) * step;
      for (i = 0; i < n; i++) {
        /* A paragraph stops somewhere in the line, and the next one starts in. */
        y = top + i * step; var last = i === n - 1, stops = last || i > 1 && i < n - 2 && i - para > 2 && r() < 0.4;
        lean = KG.clamp(lean + (r() - 0.5) * XH * 0.9, 0, XH * 1.1); x = left + lean + (i && para === i ? XH * 4 : 0);
        end = last ? left + (s.W - left) * (s.W - left < 500 ? 0.8 : 0.64) : stops ? left + (s.W - left) * (0.3 + 0.45 * r()) : s.W + 20; if (stops) para = i + 1;
        row(r, x, end, y, stops);
      }
      words.forEach(function (w) { w.path = new Path2D(); write(w.path, w); });
    },
    draw: function (g, T, p) {
      var R = rows.length, i, t, hit = p.on > 0.004, pens = [];
      for (i = 0; i < R; i++) { t = KG.inout((T - i * 1900 / R) / 1000); pens.push(rows[i].x + (rows[i].r + 30 - rows[i].x) * t); }
      for (i = 0; i < words.length; i++) {
        var w = words[i], pen = pens[w.row]; if (w.x >= pen) continue;
        var near = hit && Math.abs(w.y - p.my) < RAD * 1.4 && w.r > p.mx - RAD * 1.5 && w.x < p.mx + RAD * 1.5;
        t = Math.round(w.row / (R - 1) * (tones.length - 1));
        if (near) { var dx = KG.clamp(p.mx, w.x, w.r) - p.mx, dy = w.y - p.my, k = KG.inout(p.on) * Math.max(0, Math.exp(-(dx * dx + dy * dy) / (RAD * RAD * 0.5)) - 0.02); t = Math.max(t, Math.min(8, k * 8.4)); }
        g.strokeStyle = w.row === R - 1 ? C.cream : ramp[Math.round(t * 12)];
        if (near) { g.beginPath(); write(g, w, p, w.r > pen ? pen : undefined); g.stroke(); }
        else if (w.r > pen) { g.beginPath(); write(g, w, null, pen); g.stroke(); }
        else g.stroke(w.path);
      }
    }
  };
});
