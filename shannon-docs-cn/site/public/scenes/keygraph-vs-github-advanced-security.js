/* GitHub Advanced Security hero: no matter where the code lives. A rail yard
   from straight above. Tracks come in from every side of the left of the
   frame, pass over and under one another, and join one by one on parabolas
   until a single main line is left, and that line ends on the proof. Trains
   keep running. The pointer sets the route of the track beside it, all the way
   from the edge to the end of the line. */
KG.scene('.kh-yard', function (s) {
  var C = KG.C, TR = [], main = null, zone = null, LAY = [], end = [0, 0], G = 13, IN = 1400, last = 0;
  /* A track: corners turned on parabolas, r back from each corner. */
  function track(pts, o) {
    var t = { p: new Path2D(), q: [], lit: { x: 0, v: 0 }, at: 0 }, k, i, a, b, c, l1, l2, ax, ay, bx, by, u, v, L = 0, X, Y;
    for (k in o) t[k] = o[k];
    function add(x, y) { if (t.q.length) L += Math.hypot(x - X, y - Y); t.q.push(x, y, L); X = x; Y = y; }
    t.p.moveTo(pts[0][0], pts[0][1]); add(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) {
      b = pts[i]; if (i === pts.length - 1 || !b[2]) { t.p.lineTo(b[0], b[1]); add(b[0], b[1]); continue; }
      a = pts[i - 1]; c = pts[i + 1]; l1 = Math.hypot(a[0] - b[0], a[1] - b[1]); l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      ax = b[0] + (a[0] - b[0]) * b[2] / l1; ay = b[1] + (a[1] - b[1]) * b[2] / l1; bx = b[0] + (c[0] - b[0]) * b[2] / l2; by = b[1] + (c[1] - b[1]) * b[2] / l2;
      t.p.lineTo(ax, ay); add(ax, ay); t.p.quadraticCurveTo(b[0], b[1], bx, by);
      for (u = 0.1; u < 1.01; u += 0.1) { v = 1 - u; add(v * v * ax + 2 * u * v * b[0] + u * u * bx, v * v * ay + 2 * u * v * b[1] + u * u * by); }
    }
    t.L = L; TR.push(t); return t;
  }
  /* The track nearest a point: how far off, and how far along. */
  function near(t, x, y) {
    var q = t.q, i, dx, dy, u, d, best = 1e9; t.s = 0;
    for (i = 0; i + 5 < q.length; i += 3) {
      dx = q[i + 3] - q[i]; dy = q[i + 4] - q[i + 1]; u = dx * dx + dy * dy; if (!u) continue;
      u = KG.clamp(((x - q[i]) * dx + (y - q[i + 1]) * dy) / u, 0, 1); d = Math.hypot(q[i] + u * dx - x, q[i + 1] + u * dy - y);
      if (d < best) { best = d; t.s = q[i + 2] + u * (q[i + 5] - q[i + 2]); }
    }
    return t.d = best;
  }
  function wide() {
    var c = s.box('h1'), f = s.box('.kh-foot'), RX = Math.min(s.W - 24, f.r) - 12, X0 = c.x - 48, top, lanes = [], i, j, x, y, r, M, n, th, m = 16;
    G = KG.clamp(s.W / 1440 * 13, 11, 15); top = Math.max(f.b + 44, s.H - 70 - 13 * G);
    while (m > 4 && X0 * 0.917 - (m + 16) * G - (m / 4 - 1) * 1.2 * G < 0) m -= 4;
    for (i = 0; i < 12; i++) lanes.push(top + i * G + (i > 3 ? G : 0) + (i > 7 ? G : 0));
    if (lanes[11] > s.H - 34) lanes = lanes.map(function (y) { return top + (y - top) * (s.H - 34 - top) / (lanes[11] - top); });
    M = lanes[9]; end = [RX, M];
    /* How a lane reaches the main line: the nearest first, the top one last. */
    function throat(i) {
      var dy = Math.abs(M - lanes[i]), a = Math.min(100 + dy * 3.2, (RX - X0) * 0.75), x = (i < 9 ? KG.lerp(X0 + (RX - X0) * 0.3, RX - 40, dy / (M - top)) : X0 + 60 + (i - 9) * 90) - a;
      return dy ? [[x + a * 0.25, lanes[i], a * 0.25], [x + a * 0.75, M, a * 0.25], [s.W + 20, M]] : [[s.W + 20, M]];
    }
    /* From the top edge, round the lower left corner, each into its own lane. */
    for (i = 0; i < 12; i++) {
      j = 11 - i; x = X0 * 0.083 + j * G + Math.floor(j / 4) * G * 2; r = 70 + i * 1.52 * G;
      n = track([[x, -10], [x, lanes[i], r]].concat(throat(i)), { lay: j > 7 ? 2 : j > 3 ? 0 : 2, tone: i % 4 === 1 ? C.stone : C.smoke }); if (i === 9) main = n;
    }
    /* From the left edge, across those, round and down into the top lane. The
       last bend is done before that lane starts to turn. */
    th = throat(0);
    for (i = 0; i < m; i++) {
      j = Math.floor(i / 4); y = 88 + i * G + j * G * 1.6; x = X0 - i * G - j * G * 1.2; r = 60 + (m - 1 - i) * 1.52 * G;
      track([[-10, y], [x, y, r], [x, lanes[0], Math.min(130, th[0][0] - th[0][2] - x)]].concat(th), { lay: 1, tone: i % 4 === 2 ? C.mist : C.stone });
    }
    zone = [0, 0, Math.round(X0 * 0.083 + 18 * G), Math.round(y + G)];
  }
  function tall() {
    var top = s.box('.kh-foot').b + 38, X = Math.round(s.W * 0.5) + 0.5, B = s.H + 20, i, k, n; G = 10; end = [X, B];
    function down(x) { k = 7 - i; var a = 40 + Math.abs(X - x), y = top + 22 * G + k * 4; return [[x, y + a * 0.25, a * 0.25], [X, y + a * 0.75, a * 0.25], [X, B]]; }
    /* Eight from the right go under eight from the left, and all turn down. */
    for (i = 0; i < 8; i++) { n = X - G * 1.5 - (7 - i) * G - (i < 4 ? G : 0); n = track([[s.W + 10, top + (11 + i + (i > 3 ? 1 : 0)) * G], [n, top + (11 + i + (i > 3 ? 1 : 0)) * G, 18 + (7 - i) * 1.4 * G]].concat(down(n)), { lay: 0, tone: i % 4 === 1 ? C.stone : C.smoke }); if (i === 7) main = n; }
    for (i = 0; i < 8; i++) { n = X + G * 1.5 + (7 - i) * G + (i < 4 ? G : 0); track([[-10, top + (i + (i > 3 ? 1 : 0)) * G], [n, top + (i + (i > 3 ? 1 : 0)) * G, 18 + (7 - i) * 1.4 * G]].concat(down(n)), { lay: 2, tone: i % 4 === 2 ? C.mist : C.stone }); }
    zone = [Math.round(X + 4), Math.round(top + 10 * G), Math.ceil(s.W), Math.round(top + 20.5 * G)];
  }
  return {
    live: true, settle: 3200,
    build: function () {
      var rnd = KG.rng(9), i; TR = []; if (s.small) tall(); else wide();
      TR.forEach(function (t) { t.t0 = t === main ? 1 : rnd() * 0.9; t.v = 110 + 70 * rnd(); t.len = (s.small ? 30 : 56) + 80 * rnd(); t.ph = rnd(); });
      LAY = [0, 1, 2].map(function (k) { return TR.filter(function (t) { return t.lay === k; }); });
    },
    draw: function (g, T, p) {
      var dt = KG.clamp((T - last) / 1000, 0, 0.05), lo = 1e9, e, run = KG.clamp((T - IN) / 1000, 0, 1e9); last = T;
      if (p.on > 0.01) TR.forEach(function (t) { lo = Math.min(lo, near(t, p.mx, p.my)); });
      TR.forEach(function (t) {
        var w = p.on > 0.01 ? KG.clamp(1 - (t.d - lo) / (G * 0.8), 0, 1) * KG.clamp(2 - lo / 60, 0, 1) * p.on : 0;
        if (t.lit.x < 2) t.at = t.s || 0; else t.at += (t.s - t.at) * Math.min(1, dt * 14);
        if (dt) KG.follow(t.lit, w * w * (3 - 2 * w) * t.L * 1.05, dt, 0.2);
      });
      function stroke(list, w, col) {
        g.lineWidth = w; list.forEach(function (t) {
          var u = KG.inout((T - t.t0 * 900) / IN); if (u <= 0) return; g.strokeStyle = col || t.tone;
          if (u < 1) g.setLineDash([t.L * u, 1e5]); g.stroke(t.p); if (u < 1) g.setLineDash([]);
        });
      }
      /* What runs between the rails: trains, the route set by the pointer, and
         the main line itself. */
      function inside(list) {
        g.strokeStyle = C.mist;
        list.forEach(function (t) {
          var d = t.L + t.len + 400, a = (run * t.v + t.ph * d) % d - t.len, b; g.lineWidth = 1;
          if (run > 0 && a < t.L) { b = Math.min(t.len, run * t.v, t.L - a); g.setLineDash([b, 1e5]); g.lineDashOffset = -(a + t.len - b); if (a + t.len - b < t.L) g.stroke(t.p); }
          if (t.lit.x > 1) { a = Math.max(0, t.at - t.lit.x); b = Math.min(t.L, t.at + t.lit.x); g.setLineDash([b - a, 1e5]); g.lineDashOffset = -a; g.stroke(t.p); }
          
        });
        g.setLineDash([]); g.lineDashOffset = 0;
      }
      stroke(TR, 5); stroke(TR, 3, C.night); inside(TR);
      /* Where tracks cross, the bundle on top hides the one below. */
      g.save(); g.beginPath(); g.rect(zone[0], zone[1], zone[2] - zone[0], zone[3] - zone[1]); g.clip(); g.fillStyle = C.night; g.fillRect(zone[0], zone[1], zone[2], zone[3]);
      LAY.forEach(function (list) { stroke(list, G + 6, C.night); stroke(list, 5); stroke(list, 3, C.night); inside(list); }); g.restore();
    }
  };
});

/* GitHub Advanced Security closing: prediction against proof. Balls drop
   through a triangle of pegs and fill the curve everyone predicted, as they
   always do. One of them goes the same way at every peg and lands far outside
   the curve, and its whole path is kept, because that is the one worth
   seeing. The pointer tips the board: the pile leans off the curve, and the
   one that was found stays where it landed. The pegs start at the drop, under
   the words, and widen by one a row, as far as a ball can get; the rest is
   open. The floor stands just clear of the fade into the footer. */
KG.scene('.kc-galton', function (s) {
  var C = KG.C, N = 14, DX = 56, DY = 28, R = 4.5, B = 1.15, HOP = 78, X0 = 0, Y0 = 0, TOP = 0, FL = 0, PEAK = 0, SIG = 1, pegs = [], board = null, cols = [], trail = [], GO = 1500, FULL = 3000, sp;
  /* The predicted curve: height above the floor, and nothing at its ends. */
  function bell(x) { var u = (x - X0) / SIG; return (PEAK + R) * Math.exp(-u * u / 2); }
  /* How long the last drop takes, in hops, to fall d below the last peg. */
  function drop(d) { return (B + Math.sqrt(B * B + 4 * (1 + B) * d / DY)) / (2 * (1 + B)); }
  /* Where a ball is, u hops after its first peg. A bounce is a parabola. It
     starts at rest two hops before, at TOP. */
  var o = [0, 0];
  function place(b, u) {
    if (u < 0) { o[0] = X0; o[1] = Y0 - R - 3 + DY * (1 + B) * u * (2 + u * 0.5) * 0.5; return o; }
    var k = Math.min(N - 1, Math.floor(u)), f = u - k, x = X0 + b.p[k] * DX / 2, last = k === N - 1, e;
    e = last ? b.x : X0 + b.p[k + 1] * DX / 2; o[0] = x + (e - x) * (last ? f / b.e : f); o[1] = Y0 + k * DY - R - 3 + DY * ((1 + B) * f * f - B * f); return o;
  }
  return {
    live: true, settle: 3600,
    build: function () {
      var words = document.createRange(), c, f = s.box('.p2-cta-row'), x, y, k, j, i, n, rnd = KG.rng(21); words.selectNodeContents(s.host.querySelector('h2')); c = s.box(words);
      R = s.small ? 3.1 : 4.5; DX = s.small ? s.W * 0.064 : KG.clamp(s.W * 0.039, 40, 64); X0 = Math.round(s.W * (s.small ? 0.36 : 0.53));
      /* The drop starts clear of the words. */
      TOP = (f.x < c.r ? f.b : c.b) + (s.small ? 24 : 34); FL = Math.round(s.H * 0.9); PEAK = (FL - TOP) * 0.35;
      DY = (FL - TOP - PEAK - R - 37) / (N - 1 + 1 + B); Y0 = TOP + R + 3 + DY * (1 + B); SIG = Math.sqrt(N - 1) * DX / 2;
      pegs = []; board = null; for (k = 0; k < N; k++) for (n = -k - 2; n <= k + 2; n += 2) pegs.push([X0 + n * DX / 2, Y0 + k * DY, k + Math.abs(n) * 0.35]);
      /* One column of the pile per ball width; balls k = 0, 1, 2 from the floor up. */
      cols = []; n = Math.floor(SIG * 2.9 / (2 * R)); for (i = -n; i <= n; i++) { x = X0 + i * 2 * R; cols.push({ x: x, c: bell(x), m: {}, f: rnd() * 2 * R, i: i }); }
      sp = { p: [], x: X0 + (N - 1) * DX / 2 + DX * 0.5, e: 0 }; for (k = 0; k < N; k++) sp.p.push(k); sp.e = drop(FL - (s.small ? 7 : 10) - (Y0 + (N - 1) * DY - R - 3));
      trail = []; for (j = 0; j <= 240; j++) { k = j / 240 * (N - 1 + sp.e); place(sp, k); trail.push(o[0], o[1]); }
    },
    draw: function (g, T, p) {
      var i, j, k, c, b, u, e, n, x, y, r, tip = p.x * p.on * 0.05, lean = p.x * p.on * 0.5, V = 7, sink, rate, a, when, h, q;
      function X(x, y) { return x + tip * (FL - y); }
      function dot(to, x, y, r) { to.moveTo(x + r, y); to.arc(x, y, r, 0, 6.2832); }
      /* The pegs, seen end on. Once they are all there they are one shape. */
      var up = board || new Path2D(); if (!board) { for (i = 0, n = 0; i < pegs.length; i++) { q = pegs[i]; e = KG.ease((T - 48 * q[2]) / 320) * 2.8; if (e > 0.1) dot(up, q[0], q[1], e); if (e > 2.799) n++; } if (n === pegs.length) board = up; }
      g.save(); g.transform(1, 0, -tip, 1, tip * FL, 0); g.strokeStyle = C.smoke; g.stroke(up); g.restore();
      /* The prediction. Its flat ends are the floor, and go dark on the way out. */
      e = s.W * KG.ease((T - 300) / 1000);
      for (i = 4; i >= 0; i--) {
        u = SIG * [3, 4.5, 5.3, 6.1, 6.9][i]; a = i ? SIG * [0, 3, 4.5, 5.3, 6.1][i] : 0; g.strokeStyle = [C.stone, C.smoke, C.rule, C.graphite, C.charcoal][i]; g.beginPath();
        for (k = -1; k <= (i ? 1 : 0); k += 2) { x = Math.max(0, k < 0 ? X0 - u : X0 + a); n = Math.min(e, k < 0 ? (i ? X0 - a : X0 + u) : X0 + u); if (x >= n) continue; g.moveTo(X(x, FL - 0.5 - bell(x)), FL - 0.5 - bell(x)); for (j = 1, r = Math.ceil((n - x) / 4); j <= r; j++) { q = x + (n - x) * j / r; y = FL - 0.5 - bell(q); g.lineTo(X(q, y), y); } }
        g.stroke();
      }
      /* The pile fills to the curve, then settles slowly into the floor as
         fast as new balls reach it: a ball on the floor shrinks to nothing. */
      var rest = new Path2D(), fly = new Path2D(); a = Math.max(0, T - FULL) / 1000; a = a < 1 ? a * a / 2 : a - 0.5;
      for (i = 0; i < cols.length; i++) {
        c = cols[i]; if (c.c < R) continue; rate = V * c.c / PEAK; sink = rate * a;
        for (k = Math.max(0, Math.floor((sink + c.f) / (2 * R)) - 1); ; k++) {
          h = (k + 1) * 2 * R - c.f;                                       /* when the column is this tall, ball k lands */
          if (h <= c.c) when = GO + (FULL - GO) * h / c.c; else { u = (h - c.c) / rate; when = FULL + 1000 * (u < 0.5 ? Math.sqrt(2 * u) : u + 0.5); }
          y = FL - h + R + sink; b = c.m[k];
          if (T >= when) { r = Math.min(R, FL - y); if (r > 0.1) dot(rest, c.x + lean * (FL - y), y, r); continue; }
          if (when - T > HOP * (N + 9)) break;
          if (!b) {
            var z = KG.rng(c.i * 977 + k * 131 + 7), S = (c.x - X0) / (DX / 2), m = N - 1, right; right = KG.clamp(Math.floor((S + m) / 2 + z()), 0, m); b = { p: [0], x: c.x, e: 0 };
            for (j = 0, n = right; j < m; j++) { if (z() < n / (m - j)) { b.p.push(b.p[j] + 1); n--; } else b.p.push(b.p[j] - 1); }
            c.m[k] = b;
          }
          b.e = drop(Math.max(1, (h <= c.c ? FL - h + R : FL - c.c + R) - (Y0 + (N - 1) * DY - R - 3)));
          u = N - 1 + b.e - (when - T) / HOP; if (u < -2) continue;
          place(b, u); x = X(o[0], o[1]); if (u > N - 1) { e = (u - N + 1) / b.e; x += (lean - tip) * (FL - o[1]) * e * e; } r = Math.min(R, R * (u + 2) / 0.8, Math.max(0.1, FL - o[1])); dot(fly, x, o[1], r);
        }
        for (k in c.m) if (+k < Math.floor((sink + c.f) / (2 * R)) - 2) delete c.m[k];
      }
      g.fillStyle = C.mist; g.fill(rest); g.fillStyle = C.cream; g.fill(fly);
      /* The one nobody predicted, and the way it went. */
      u = (T - 1750) / HOP; n = KG.clamp(u / (N - 1 + sp.e), 0, 1); e = Math.floor(n * 240);
      if (u > -2) {
        g.strokeStyle = C.stone; g.lineWidth = 1; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(X0, TOP), TOP); if (u > 0) for (j = 0; j <= e; j++) g.lineTo(X(trail[j * 2], trail[j * 2 + 1]), trail[j * 2 + 1]); place(sp, Math.min(u, N - 1 + sp.e)); x = X(o[0], o[1]); g.lineTo(x, o[1]); g.stroke(); g.lineWidth = 1;
        g.fillStyle = C.cream; g.beginPath(); dot(g, x, o[1], R * Math.min(1, (u + 2) / 1.6)); g.fill();
      }
    }
  };
});
