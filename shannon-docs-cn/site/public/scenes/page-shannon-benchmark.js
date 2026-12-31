/* The benchmark page's own drawings, between the hero and the closing.
   Black and white, hairlines, and every count and length true to the data. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }
  /* A smooth curve through points, sampled at u from 0 to 1. */
  function through(P, u, o) {
    var n = P.length - 1, k = Math.min(n - 1, Math.floor(u * n)), t = u * n - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(n, k + 2)], i;
    for (i = 0; i < 2; i++) o[i] = 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t); return o;
  }

  /* 1. Seven bugs, as seven moths. Each is as wide as its CVSS score, and it
     wears one solid band for every run that caught it. The last one was caught
     by nobody, and it is still on the wing. Rows and moths answer each other. */
  KG.scene('.sx-patched', function (s) {
    var CVSS = [9.8, 8.1, 8.1, 5.3, 5.3, 4.7, 4.3], CAUGHT = [3, 2, 1, 3, 1, 2, 0], NV = 25, NS = 12, f, rows, M, hot, W,
      WIDE = [[0.152, 0.45, -0.1], [0.388, 0.7, 0.16], [0.548, 0.27, -0.16], [0.672, 0.75, -0.3], [0.772, 0.36, 0.24], [0.872, 0.76, 0.1], [0.962, 0.25, 0.5]],
      NARROW = [[0.29, 0.2, -0.14], [0.73, 0.33, 0.2], [0.26, 0.5, 0.1], [0.76, 0.58, -0.25], [0.24, 0.73, -0.2], [0.62, 0.79, 0.22], [0.92, 0.94, 0.5]],
      BANDS = [[0.83, 0.955], [0.62, 0.735], [0.4, 0.505]], FORE, HIND, o = [0, 0], cx, cy, ca, sa, K, ct, lf;
    /* A wing is a fan between two edges, closed by a margin: s runs from the
       body out, t from the front edge to the back one. */
    function wing(front, back, margin) {
      var G = [], i, j, a = [0, 0], b = [0, 0], m = [0, 0], f1 = front[front.length - 1], b1 = back[back.length - 1], s, t;
      for (i = 0; i <= NV; i++) { t = i / NV; through(margin, t, m); var L = new Float32Array((NS + 1) * 2); for (j = 0; j <= NS; j++) { s = j / NS; through(front, s, a); through(back, s, b); L[j * 2] = lerp(a[0], b[0], t) + s * s * (m[0] - lerp(f1[0], b1[0], t)); L[j * 2 + 1] = lerp(a[1], b[1], t) + s * s * (m[1] - lerp(f1[1], b1[1], t)); } G.push(L); }
      return G;
    }
    function put(x, y, side) { var X = x * ct * side, Y = y - x * lf; o[0] = cx + K * (X * ca - Y * sa); o[1] = cy + K * (X * sa + Y * ca); return o; }
    function on(G, i, s, side) { var L = G[i], k = s * NS, j = Math.min(NS - 1, k | 0), u = k - j; return put(lerp(L[j * 2], L[j * 2 + 2], u), lerp(L[j * 2 + 1], L[j * 2 + 3], u), side); }
    function vein(g, G, i, s0, s1, side) { if (s1 <= s0) return; var j; on(G, i, s0, side); g.moveTo(o[0], o[1]); for (j = Math.floor(s0 * NS) + 1; j < s1 * NS; j++) { on(G, i, j / NS, side); g.lineTo(o[0], o[1]); } on(G, i, s1, side); g.lineTo(o[0], o[1]); }
    function outline(g, G, side, go) { var i; on(G, 0, 0.02, side); g.moveTo(o[0], o[1]); for (i = 1; i <= NS; i++) { on(G, 0, i / NS * go, side); g.lineTo(o[0], o[1]); } for (i = 1; i <= NV; i++) { on(G, i, go, side); g.lineTo(o[0], o[1]); } for (i = NS - 1; i >= 0; i--) { on(G, NV, Math.max(0.02, i / NS * go), side); g.lineTo(o[0], o[1]); } g.closePath(); }
    function band(g, G, side, a, b) { var i; for (i = 1; i < NV; i++) { on(G, i, b, side); if (i > 1) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (i = NV - 1; i > 0; i--) { on(G, i, a, side); g.lineTo(o[0], o[1]); } g.closePath(); }
    return {
      settle: 4200, live: true,
      build: function () {
        W = s.W; f = s.box('.sx-field'); var sm = W < 761, u = sm ? W / 20.5 : W / 36.5, P = sm ? NARROW : WIDE;
        rows = [].map.call(s.host.querySelectorAll('tbody tr'), function (e) { return s.box(e); }); hot = hot || [0, 0, 0, 0, 0, 0, 0];
        FORE = wing([[0.05, -0.1], [0.36, -0.36], [0.7, -0.53], [1, -0.56]], [[0.05, 0.0], [0.3, 0.03], [0.52, 0.06], [0.7, 0.06]], [[1, -0.56], [0.97, -0.37], [0.85, -0.12], [0.7, 0.06]]);
        HIND = wing([[0.05, 0.0], [0.3, 0.0], [0.6, 0.04], [0.8, 0.16]], [[0.05, 0.08], [0.08, 0.28], [0.12, 0.46], [0.2, 0.62]], [[0.8, 0.16], [0.76, 0.42], [0.5, 0.64], [0.2, 0.62]]);
        M = CVSS.map(function (c, i) { return { x: P[i][0] * W, y: f.y + P[i][1] * f.h, a: P[i][2], k: c * u / 2, n: CAUGHT[i], ph: i * 2.1 }; });
      },
      draw: function (g, T, p) {
        var i, j, k, w, m, ask = -1, best = 1e9, side, t = T / 1000;
        if (p.on > 0.2) { rows.forEach(function (b, i) { if (p.my > b.y && p.my < b.b) ask = i; }); if (ask < 0 && p.my < f.b + 20) M.forEach(function (m, i) { var d = Math.hypot(p.mx - m.x, p.my - m.y); if (d < m.k * 1.1 && d < best) { best = d; ask = i; } }); }
        for (i = 0; i < 7; i++) {
          hot[i] += ((ask === i ? 1 : 0) - hot[i]) * 0.07; m = M[i]; var free = !m.n, open = ease((T - 200 - i * 260) / 1700), h = hot[i]; if (open <= 0) continue;
          /* Those that were caught sit and breathe. The free one beats its wings. */
          var beat = free ? 0.44 + 0.36 * sin(t * 2.1) : 0.3 + 0.11 * sin(t * 0.8 + m.ph) - 0.16 * h, hind;
          cx = m.x + (free ? m.k * 0.2 * sin(t * 0.37) : 0); cy = m.y + (free ? m.k * 0.22 * sin(t * 0.53 + 1) - m.k * 0.05 * sin(t * 2.1) : 0); var a = m.a + 0.05 * sin(t * 0.3 + m.ph) + (free ? 0.12 * sin(t * 0.41) : 0); ca = cos(a); sa = sin(a); K = m.k * lerp(0.2, 1, open);
          for (w = 0; w < 2; w++) {
            var G = w ? FORE : HIND; hind = beat + (w ? 0 : 0.1); ct = cos(hind); lf = sin(hind) * 0.42;
            for (side = -1; side < 2; side += 2) {
              g.beginPath(); outline(g, G, side, open); g.fillStyle = C.night; g.fill();
              /* The hairs of the wing: more of them the further out, so the
                 light stays even, and more again when it is pointed at. */
              g.beginPath(); for (j = 1; j < NV; j += 2) vein(g, G, j, j % 4 === 1 ? 0.12 : 0.3, open, side); A.ink(g, free ? C.smoke : C.stone);
              if (!free) { g.beginPath(); for (j = 2; j < NV; j += 2) vein(g, G, j, lerp(0.62, 0.2, h), open, side); A.ink(g, C.mist); }
              g.beginPath(); for (k = 0; k < m.n; k++) { var q = BANDS[k], go = ease((T - 1500 - i * 260 - k * 220) / 900), mid = (q[0] + q[1]) / 2; if (go > 0) band(g, G, side, lerp(mid, q[0], go), lerp(mid, q[1], go)); } g.fillStyle = C.cream; g.fill();
              g.beginPath(); outline(g, G, side, open); A.ink(g, C.cream);
            }
          }
          body(g, m, free);
        }
        function body(g, m, free) {
          var i, n = 13, y, r, L = [], k2 = K; ct = 1; lf = 0;
          function wide(u) { return u < 0.3 ? 0.075 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.17) / 0.17, 2))) + 0.004 : 0.058 * Math.pow(1 - (u - 0.3) / 0.7, 0.55) * (1 + 0.08 * sin(u * 40)); }
          /* feelers */
          g.beginPath(); for (var sd = -1; sd < 2; sd += 2) for (i = 0; i <= 10; i++) { y = i / 10; put(0.02 + 0.2 * Math.pow(y, 0.8), -0.2 - 0.24 * y + 0.05 * y * y, sd); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } A.ink(g, C.cream);
          g.beginPath(); for (sd = -1; sd < 2; sd += 2) for (i = 2; i <= 12; i++) { y = i / 12; var ax = 0.02 + 0.2 * Math.pow(y, 0.8), ay = -0.2 - 0.24 * y + 0.05 * y * y, l = 0.05 * sin(y * PI * 0.94 + 0.12); put(ax, ay, sd); g.moveTo(o[0], o[1]); put(ax + l, ay + l * 0.1, sd); g.lineTo(o[0], o[1]); put(ax, ay, sd); g.moveTo(o[0], o[1]); put(ax - l * 0.3, ay - l, sd); g.lineTo(o[0], o[1]); } A.ink(g, C.mist);
          g.beginPath(); for (i = 0; i <= 24; i++) { y = i / 24; put(wide(y), -0.2 + y * 0.66, 1); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (i = 24; i >= 0; i--) { y = i / 24; put(wide(y), -0.2 + y * 0.66, -1); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = free ? C.night : C.cream; g.fill(); A.ink(g, C.cream);
          g.beginPath(); for (i = 1; i < n; i++) { y = 0.3 + 0.66 * i / n; r = wide(y); put(r, -0.2 + y * 0.66, -1); g.moveTo(o[0], o[1]); put(0, -0.185 + y * 0.66, 1); var mx = o[0], my = o[1]; put(r, -0.2 + y * 0.66, 1); g.quadraticCurveTo(mx, my, o[0], o[1]); } A.ink(g, free ? C.stone : C.night);
        }
      }
    };
  });

  /* 2. One outline, two readings. Every row is one line, cut twice by the same
     contour. When its middle is heavy you see a vase; when its ends are, two
     faces. The weight moves slowly from one to the other. */
  KG.scene('.sx-twice', function (s) {
    var W, x0, cx, y0, H, GAP, N, Y, HW, PR = [[0, 0.37], [0.025, 0.354], [0.075, 0.287], [0.13, 0.236], [0.19, 0.208], [0.25, 0.199], [0.3, 0.203], [0.335, 0.221], [0.36, 0.222], [0.4, 0.188], [0.445, 0.143], [0.47, 0.124], [0.488, 0.128], [0.503, 0.16], [0.516, 0.186], [0.535, 0.186], [0.555, 0.168], [0.574, 0.157], [0.59, 0.165], [0.603, 0.185], [0.618, 0.172], [0.638, 0.164], [0.658, 0.18], [0.68, 0.203], [0.71, 0.196], [0.745, 0.18], [0.78, 0.184], [0.815, 0.212], [0.85, 0.272], [0.885, 0.322], [0.93, 0.35], [1, 0.37]];
    function half(v) {                                     /* a monotone curve through the profile */
      var k = 0, n = PR.length - 1; while (k < n - 1 && v > PR[k + 1][0]) k++; var a = PR[k], b = PR[k + 1], h = b[0] - a[0], t = clamp((v - a[0]) / h, 0, 1);
      function m(i) { if (i <= 0 || i >= n) return 0; var p = (PR[i][1] - PR[i - 1][1]) / (PR[i][0] - PR[i - 1][0]), q = (PR[i + 1][1] - PR[i][1]) / (PR[i + 1][0] - PR[i][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); }
      return (1 + 2 * t) * (1 - t) * (1 - t) * a[1] + t * (1 - t) * (1 - t) * h * m(k) + t * t * (3 - 2 * t) * b[1] + t * t * (t - 1) * h * m(k + 1);
    }
    return {
      settle: 4200, live: true,
      build: function () {
        var a = s.box('.sx-art'), tx = s.box('.sx-text'), i; W = s.W; var side = a.x > 200;
        y0 = side ? 0 : a.y; H = (side ? a.b : a.b) - y0; x0 = side ? s.box('.sx-lead').r + 40 : -10; GAP = W < 761 ? 5.5 : clamp(H / 118, 7, 9); N = Math.floor(H / GAP);
        var hw = H * 0.37; cx = side ? Math.max(x0 + hw + (W - x0) * 0.16, W - hw * 1.42) : W * 0.56;
        Y = []; HW = []; for (i = 0; i <= N; i++) { Y.push(y0 + (i + 0.5) * GAP); HW.push(half((i + 0.5) / (N + 0.5)) * H); }
      },
      draw: function (g, T, p) {
        var i, v, L, w, a, b, go, t = T - 4200, inside = 0.5; if (p.on > 0.005) { i = clamp(Math.floor((p.my - y0) / GAP), 0, N); inside = step(HW[i] - Math.abs(p.mx - cx), -70, 70); }
        /* Row by row, not as one path: the edges then move by any fraction of a
           pixel, so the weight glides instead of ticking. */
        g.fillStyle = C.cream;
        for (i = 0; i <= N; i++) {
          v = i / N; go = inout((T - 200 - v * 1500) / 1900); if (go <= 0) continue; w = HW[i];
          L = 0.5 + 0.54 * Math.tanh(1.6 * sin(1.15 - v * 2.7 + t * 0.00042)); if (p.on > 0.005) L = lerp(L, inside, p.on * bell(Y[i] - p.my, H * 0.3) * step(p.mx, x0 - 160, x0 + 60));
          a = lerp(0.8, GAP * 0.66, L) / 2; b = lerp(GAP * 0.66, 0.8, L) / 2;
          g.fillRect(cx - w * go, Y[i] - a, 2 * w * go, 2 * a);
          /* The faces: full at the contour. The left one thins out to nothing. */
          var l = cx - w - 3, e = lerp(l, x0 + 26 * sin(i * 2.4) + 26, go); g.beginPath(); g.moveTo(l, Y[i] - b); g.lineTo(l, Y[i] + b); g.lineTo(e, Y[i] + b * 0.1); g.lineTo(e, Y[i] - b * 0.1); g.closePath(); g.fill();
          l = cx + w + 3; g.fillRect(l, Y[i] - b, (W - l) * go, 2 * b);
        }
      }
    };
  });

  /* 3. What a scan costs, in coins. Five stacks on one table, one scale, and
     every dollar the same height. They are counted out at the same speed; three
     of them are finished almost at once. */
  KG.scene('.sx-price-of', function (s) {
    var COST = [6.1, 35.07, 115, 4000, 4000], E = 0.23, W, li, X, gy, R, U, PI2, N, DX, NT = 64, hot, sm;
    function oval(g, x, y, r) { g.moveTo(x + r, y); g.ellipse(x, y, r, r * E, 0, 0, TAU); }
    return {
      settle: 4300, live: true,
      build: function () {
        W = s.W; sm = W < 761; var t = s.box('.bk-table-top'), a = s.box('.bk-above'), r = KG.rng(41), i, k, top; li = [].map.call(s.host.querySelectorAll('.bk-costs li'), function (e) { return s.box(e); }); hot = hot || [0, 0, 0, 0, 0];
        if (sm) { R = W / 5 * 0.41; X = [0, 1, 2, 3, 4].map(function (i) { return W / 5 * (i + 0.5); }); gy = t.b - 62 - R * E; top = t.y + 30; }
        else { R = (li[1].x - li[0].x) * 0.45; X = li.map(function (b) { return b.x + R; }); gy = li[0].y - 34 - R * E; top = W < 1001 ? t.y + 30 : 64; }
        U = (gy - top - R * E) / 4000; PI2 = sm ? 3.6 : clamp(W / 330, 4.2, 6.4); N = Math.ceil(4000 * U / PI2); DX = []; for (i = 0; i < 5; i++) { var d = []; for (k = 0; k <= N + 1; k++) d.push((r() - 0.5) * R * 0.028 + R * 0.012 * sin(k * 0.21 + i * 2)); DX.push(d); }
      },
      draw: function (g, T, p) {
        var i, k, j, h, y, x, n, count = 4000 * inout((T - 500) / 3300), ask = -1, go = ease(T / 900);
        if (p.on > 0.2) for (i = 0; i < 5; i++) if (p.mx > X[i] - R && p.mx < X[i] + R && p.my > gy - Math.max(60, COST[i] * U + R * E) && p.my < (sm ? gy + 60 : li[0].b)) ask = i;
        g.beginPath(); seg(g, 0, gy, W * go, gy); A.ink(g, C.smoke);
        var lamp = PI * (0.5 - 0.27 * sin(T * 0.00045 + 0.6)) ; lamp = lerp(lamp, PI * (0.5 - 0.34 * clamp(p.x, -1, 1)), p.on * 0.8);
        for (i = 0; i < 5; i++) {
          hot[i] += ((ask === i ? 1 : 0) - hot[i]) * 0.06; h = Math.min(count, COST[i]) * U; var d = DX[i], a = ease((T - 300) / 600); if (a <= 0) continue; x = X[i]; n = Math.floor(h / PI2);
          function dx(v) { var k = Math.min(N, Math.floor(v)), u = v - k; return lerp(d[k], d[k + 1], u); }
          if (i < 3) {                                     /* ours: solid */
            g.beginPath(); g.ellipse(x, gy, R * a, R * E * a, 0, 0, PI); g.lineTo(x - R * a, gy - h); g.ellipse(x, gy - h, R * a, R * E * a, 0, PI, TAU); g.closePath(); g.fillStyle = C.cream; g.fill();
            g.beginPath(); for (k = 1; k * PI2 < h - 1; k++) { g.moveTo(x + R, gy - k * PI2); g.ellipse(x, gy - k * PI2, R, R * E, 0, 0, PI); } if (h > 1.6) { g.moveTo(x + R, gy - h); g.ellipse(x, gy - h, R, R * E, 0, 0, PI); } g.moveTo(x + R * 0.8 * a, gy - h); g.ellipse(x, gy - h, R * 0.8 * a, R * E * 0.8 * a, 0, 0, TAU); A.ink(g, C.night); g.beginPath(); if (h > 3) for (j = 1; j < NT; j++) { k = PI * j / NT; seg(g, x + cos(k) * R, gy + sin(k) * R * E - 1, x + cos(k) * R, gy + sin(k) * R * E - h + 1); } A.ink(g, C.stone); continue;
          }
          /* The body first, so the table line stays behind it. */
          g.beginPath(); g.ellipse(x, gy, R * a, R * E * a, 0, 0, PI); g.lineTo(x - R * a, gy - h); g.ellipse(x, gy - h, R * a, R * E * a, 0, PI, TAU); g.closePath(); g.fillStyle = C.night; g.fill();
          g.beginPath(); for (k = 0; k <= n; k++) { y = gy - k * PI2; j = d[k]; g.moveTo(x + j + R * a, y); g.ellipse(x + j, y, R * a, R * E * a, 0, 0, PI); } A.ink(g, C.stone);
          /* The milled edges catch the light from one side. */
          g.beginPath();
          for (j = 0; j < NT; j++) for (k = 0; k < 2; k++) {
            var ph = PI * (j + 0.25 + k * 0.5) / NT, li2 = bell(ph - lamp, 0.4 + 0.5 * hot[i]) + hot[i] * 0.25, c = cos(ph) * R, e = sin(ph) * R * E, m; if (li2 < 0.04) continue; li2 = Math.min(1, li2 * 1.1) * PI2;
            for (m = k; m < n; m += 2) { y = gy - m * PI2 + e; g.moveTo(x + d[m] + c, y); g.lineTo(x + d[m] + c, y - li2); }
          }
          A.ink(g, C.cream);
          /* The coin on top. */
          y = gy - h; j = dx(h / PI2); g.beginPath(); oval(g, x + j, y, R * a); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream); g.beginPath(); oval(g, x + j, y, R * 0.8 * a); A.ink(g, C.stone);
          g.beginPath(); for (k = -7; k < 8; k++) { var q = k / 8 * R * 0.8, w = Math.sqrt(R * R * 0.64 - q * q) * a; seg(g, x + j - w, y + q * E, x + j + w, y + q * E); } A.ink(g, C.smoke);
        }
        if (sm) ['$6.10', '$35.07', '$115', '$4,000', '$4,000'].forEach(function (q, i) { A.t(g, q, X[i], gy + R * E + 30, { s: 15, w: 500, a: 'center' }); });
      }
    };
  });

  /* 4. Coverage. Two umbrellas, each over three of the seven candles, not the
     same three. Between them four stay lit; the other three are in the rain. */
  KG.scene('.sx-merge', function (s) {
    var W, sm, XR, SL, gy, cand, UM, RAIN, rows, hot, NT = 24, prof, o = [0, 0], LIT = [0, 1, 1, 1, 1, 0, 0], PIT = 0.2, Hc = 0.62, AR = 1.2, TALL = [0.82, 1.1, 0.9, 1.2, 1, 0.74, 1.06];
    function shape(q) { var a = Math.asin(clamp(Math.abs(q), 0, 1) * sin(AR)); return (cos(a) - cos(AR)) / (1 - cos(AR)) * Hc; }
    /* A point on the cloth: v from the tip to the rim, a round the stick. */
    function pt(u, v, a, sag) { var r = sin(v * AR) / sin(AR) * (1 - 0.075 * sag * v), z = (cos(v * AR) - cos(AR)) / (1 - cos(AR)) * Hc + 0.085 * sag * v * v, x = r * cos(a), d = r * sin(a), y = -z * cos(PIT) + d * sin(PIT); o[0] = u.x + u.R * (x * u.c - y * u.s); o[1] = u.y + u.R * (x * u.s + y * u.c); return o; }
    return {
      settle: 4400, live: true,
      build: function () {
        var a = s.box('.sx-art'), tx = s.box('.sx-text'), r = KG.rng(19), side = a.x < tx.x - 100, i, n, y; W = s.W; sm = W < 761;
        XR = side ? tx.x - 36 : W + 12; var top = side ? 0 : a.y; gy = a.b - (side ? 26 : 16); var H = gy - top; SL = Math.min(XR / 7, H / 5.9); var hi = Math.min(5.15, H / SL - 1.3); var ox = side ? Math.max(0, XR - 7 * SL - 10) : (W - 7 * SL) / 2;
        cand = TALL.map(function (t, i) { return { x: ox + (i + 0.5) * SL, h: SL * 0.95 * t, w: SL * 0.125, lit: LIT[i], ph: i * 1.9 }; });
        UM = [{ x: cand[2].x, y: gy - SL * hi, R: SL * 1.5, sp: 0.3 }, { x: cand[3].x, y: gy - SL * Math.min(3.2, hi - 1.6), R: SL * 1.5, sp: 1.1 }];
        rows = [].map.call(s.host.querySelectorAll('.bk-merge > div'), function (e) { return s.box(e); }); hot = hot || [0, 0];
        RAIN = [[], [], []]; n = Math.round((XR + 60) / (sm ? 4 : 4.4)); for (i = 0; i < n; i++) { var x = -40 + (i + r() * 0.8) * (XR + 60) / n; if (side && (x > XR - 4 || r() > 1.1 - step(x, XR - 110, XR + 6) * 0.95)) continue; RAIN[i % 3].push({ x: x, P: 170 + 150 * r(), d: 0.66 + 0.24 * r(), v: 0.05 + 0.025 * (i % 3) + 0.01 * r(), o: r() * 400 }); }
        s.top = top;
      },
      draw: function (g, T, p) {
        var i, j, k, u, x, y, t = T / 1000, wind = 0.035 + 0.015 * sin(t * 0.31) - p.x * 0.05 * p.on, ask = [0, 0]; if (p.on > 0.2) rows.forEach(function (b, i) { if (p.my > b.y && p.my < b.b) { ask[0] = i === 0 || i === 2 ? 1 : 0; ask[1] = i === 1 || i === 2 ? 1 : 0; } });
        for (i = 0; i < 2; i++) { hot[i] += (ask[i] - hot[i]) * 0.07; u = UM[i]; u.open = ease((T - 500 - i * 450) / 1500); u.a = 0.05 * sin(t * 0.43 + i * 2) + wind * 0.9 - 0.02; u.c = cos(u.a); u.s = sin(u.a); u.Y = u.Y || u.y; u.y = u.Y + SL * 0.05 * sin(t * 0.6 + i * 1.7); }
        /* Where a drop on this line comes to rest. */
        function land(x0) { var y = gy, q, i, z, n; for (i = 1; i >= 0; i--) { u = UM[i]; z = u.y; for (n = 0; n < 2; n++) { q = (x0 + (gy - z) * -wind - u.x) / u.R; if (Math.abs(q) < 1.0) z = u.y + u.R * (q * u.s - shape(q) * 0.98); else { z = 1e9; break; } } if (z < y) y = lerp(gy, z, u.open); } if (y === gy) for (i = 0; i < 7; i++) if (Math.abs(x0 - cand[i].x) < cand[i].w) y = gy - cand[i].h; return y; }
        for (k = 0; k < 3; k++) {
          g.beginPath();
          for (i = 0; i < RAIN[k].length; i++) { var q = RAIN[k][i], end = land(q.x), off = mod(q.o + T * q.v, q.P), fall = s.top + (gy - s.top) * 1.3 * inout(T / 2600); end = Math.min(end, fall); for (y = s.top - q.P + off; y < end; y += q.P) { var a = Math.max(s.top, y), b = Math.min(end, y + q.P * q.d); if (b > a) seg(g, q.x - wind * (gy - a), a, q.x - wind * (gy - b), b); } }
          A.ink(g, [C.rule, C.smoke, C.stone][k]);
        }
        g.beginPath(); seg(g, 0, gy, lerp(0, XR, ease(T / 1200)), gy); A.ink(g, C.mist);
        for (i = 0; i < 2; i++) brolly(g, UM[i], i);
        cand.forEach(function (c, i) { var h = c.h * ease((T - 200 - i * 90) / 900), e = c.w * 0.28, on = c.lit * ease((T - 2300 - i * 120) / 900); if (h <= 0) return;
          g.beginPath(); g.ellipse(c.x, gy, c.w, e, 0, 0, PI); g.lineTo(c.x - c.w, gy - h); g.ellipse(c.x, gy - h, c.w, e, 0, PI, TAU); g.closePath(); g.fillStyle = c.lit ? C.cream : C.night; g.fill();
          if (!c.lit) { A.ink(g, C.stone); g.beginPath(); g.ellipse(c.x, gy - h, c.w, e, 0, 0, TAU); for (j = -3; j < 4; j++) { var xx = j / 4 * c.w; seg(g, c.x + xx, gy - h + e * Math.sqrt(1 - j * j / 16), c.x + xx, gy + e * Math.sqrt(1 - j * j / 16)); } A.ink(g, C.smoke); } else { g.beginPath(); g.ellipse(c.x, gy - h, c.w, e, 0, 0, PI); A.ink(g, C.night); }
          var sway = 0.1 * sin(t * 1.3 + c.ph) + 0.06 * sin(t * 2.1 + c.ph * 2), fh = SL * 0.36 * on * (1 + 0.06 * sin(t * 1.7 + c.ph)), by = gy - h - SL * 0.05, fw = fh * 0.2; g.beginPath(); seg(g, c.x, gy - h, c.x + (c.lit ? 0 : 2), gy - h - SL * 0.1); A.ink(g, C.mist, 1.5);
          if (on > 0) { g.beginPath(); g.moveTo(c.x, by); g.bezierCurveTo(c.x - fw * 1.7, by - fh * 0.12, c.x - fw * 1.1 + sway * fh * 0.3, by - fh * 0.52, c.x + sway * fh, by - fh); g.bezierCurveTo(c.x + fw * 1.1 + sway * fh * 0.3, by - fh * 0.52, c.x + fw * 1.7, by - fh * 0.12, c.x, by); g.fillStyle = C.cream; g.fill(); } });
        function brolly(g, u, id) {
          var spin = u.sp + t * 0.09, n = 8, P = [], k, j, v, a0, a1, op = u.open; if (op <= 0.01) return; var R0 = u.R; u.R = R0 * lerp(0.2, 1, op);
          /* The stick and its hook. */
          var L = 0.84; function st(x, y) { o[0] = u.x + u.R * (x * u.c - y * u.s); o[1] = u.y + u.R * (x * u.s + y * u.c); return o; }
          g.beginPath(); st(0, -Hc - 0.13); g.moveTo(o[0], o[1]); st(0, L); g.lineTo(o[0], o[1]); for (k = 0; k <= 14; k++) { a0 = PI - PI * k / 14 * 1.06; st(0.085 + 0.085 * cos(a0), L + 0.085 * sin(a0)); g.lineTo(o[0], o[1]); } A.ink(g, C.cream, sm ? 2 : 3);
          for (k = 0; k < n; k++) P.push(k); P.sort(function (a, b) { return sin(spin + (a + 0.5) / n * TAU) - sin(spin + (b + 0.5) / n * TAU); });
          P.forEach(function (k) {
            a0 = spin + k / n * TAU; a1 = a0 + TAU / n; var LA = PI * 0.72 + 0.12 * sin(t * 0.23 + id);
            g.beginPath(); for (j = 0; j <= 8; j++) { pt(u, j / 8, a0, 0); if (j) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (j = 1; j <= 8; j++) { v = j / 8; pt(u, 1, lerp(a0, a1, v), 4 * v * (1 - v)); g.lineTo(o[0], o[1]); } for (j = 7; j >= 0; j--) { pt(u, j / 8, a1, 0); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = C.night; g.fill();
            var m = id ? 15 : 22, h = hot[id], q, from, to;
            function row(i, from, to) { var w; if (to - from < 0.01) return; for (w = 0; w <= 8; w++) { v = lerp(from, to, w / 8); if (id) pt(u, v, lerp(a0, a1, i), 4 * i * (1 - i)); else pt(u, i, lerp(a0, a1, v), 4 * v * (1 - v)); if (w) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } }
            g.beginPath(); for (j = 1; j < m; j++) row(j / m, id ? (j % 2 ? 0.34 : 0.12) : 0, 1); A.ink(g, C.stone);
            /* One soft patch of light on the cloth. It stays put while the
               panels turn through it, and covers the lot when asked for. */
            g.beginPath(); q = mod(a0 - LA + PI, TAU) - PI;
            for (j = 0; j < m; j++) {
              if (id) { from = bell(mod(lerp(q, q + TAU / n, (j + 0.5) / m) + PI, TAU) - PI, 0.62); row((j + 0.5) / m, 1 - 0.72 * Math.max(from, h), 1); }
              else { v = (j + 0.5) / m; from = lerp(0.62 * (0.35 + 0.65 * v) + 0.1 * sin(j * 2.4), PI, h); row(v, clamp((-from - q) / (TAU / n), 0, 1), clamp((from - q) / (TAU / n), 0, 1)); }
            }
            A.ink(g, C.cream);
            g.beginPath(); for (j = 0; j <= 8; j++) { pt(u, j / 8, a0, 0); if (j) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (j = 1; j <= 8; j++) { v = j / 8; pt(u, 1, lerp(a0, a1, v), 4 * v * (1 - v)); g.lineTo(o[0], o[1]); } A.ink(g, C.cream, 1.3);
          });
          u.R = R0;
        }
      }
    };
  });
})();
