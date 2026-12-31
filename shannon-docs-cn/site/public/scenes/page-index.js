/* The home page's own drawings, between the demo and the closing: the year as
   a fence, the ground in three layers, the run as six sieves. The rest are in
   page-index-2.js and page-index-3.js. Black and white, hairlines. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;

  /* 1. A year. One post for every day, running over the hills. At first one
     post stands, the yearly pentest; then all the others come up beside it. */
  KG.scene('.sx-days', function (s) {
    var N = 365, P, iy, land, f, hy, ch = 2.5, cx, top;
    function ground(x, z) { var k = step(z, 2, 16); return k * (0.95 * sin(x * 0.2 + z * 0.16 + 0.5) + 0.75 * sin(z * 0.24 - x * 0.09 + 1.9)) + 0.012 * z - 0.1; }
    function sx(x, z) { return cx + f * x / z; }
    function sy(y, z) { return hy + f * (ch - y) / z; }
    return {
      settle: 4200, live: true,
      build: function () {
        var b = s.box('.sx-field'), i, k, n, q, z, x, y, sm = s.small; top = b.y; hy = b.y + b.h * (sm ? 0.2 : 0.17); cx = s.W * 0.5; f = sm ? s.W * 1.05 : Math.min(s.W * 0.62, 1120);
        /* The line the fence follows, then 365 equal steps along it. */
        var W = [[3.4, 2.1], [0.9, 3.5], [-2.6, 6.4], [-3.4, 10.5], [1.2, 14], [7.6, 18], [9.2, 24], [1.5, 31], [-12, 38], [-19, 48], [-8, 60], [14, 72], [33, 92]], D = [], L = [0];
        if (sm) W = [[1.1, 2.2], [0.3, 3.4], [-1.2, 5.6], [-1.4, 9], [1, 13], [3.6, 18], [3.6, 25], [-0.6, 32], [-7, 40], [-9, 50], [-2, 62], [8, 76], [15, 92]];
        for (i = 0; i < W.length - 1; i++) for (k = 0; k < 40; k++) { var t = k / 40, a0 = W[Math.max(0, i - 1)], a1 = W[i], a2 = W[i + 1], a3 = W[Math.min(W.length - 1, i + 2)]; D.push([0, 1].map(function (c) { return 0.5 * (2 * a1[c] + (a2[c] - a0[c]) * t + (2 * a0[c] - 5 * a1[c] + 4 * a2[c] - a3[c]) * t * t + (3 * a1[c] - a0[c] - 3 * a2[c] + a3[c]) * t * t * t); })); }
        for (i = 1; i < D.length; i++) L.push(L[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
        P = []; k = 1; n = L[L.length - 1];
        for (i = 0; i < N; i++) {
          q = n * i / (N - 1) * 0.9999; while (L[k] < q) k++; t = (q - L[k - 1]) / (L[k] - L[k - 1]); x = lerp(D[k - 1][0], D[k][0], t); z = lerp(D[k - 1][1], D[k][1], t); y = ground(x, z);
          /* What nearer ground covers at this column. */
          var X = sx(x, z), o = 1e9, w; for (w = 1.6; w < z * 0.985; w *= 1.02) o = Math.min(o, sy(ground((X - cx) * w / f, w), w));
          P.push({ x: X, y: sy(y, z), u: f / z, o: o, d: 0 });
        }
        /* The yearly one stands near, left of the middle. */
        var best = 1e9; P.forEach(function (p, i) { var e = Math.abs(p.x - cx + f * (sm ? 0.19 : 0.267)); if (p.u > f / 8 && e < best) { best = e; iy = i; } });
        /* The land does not move: draw it once, far to near. */
        land = document.createElement('canvas'); land.width = Math.round(s.W * s.dpr); land.height = Math.round((s.H - top) * s.dpr); var g = land.getContext('2d', { alpha: false });
        g.scale(s.dpr, s.dpr); g.translate(0, -top); g.fillStyle = C.night; g.fillRect(0, top, s.W, s.H - top); g.lineWidth = 1;
        for (z = 120; z > 1.7; z *= 0.945) {
          g.beginPath(); for (x = -10; x <= s.W + 10; x += 6) { y = sy(ground((x - cx) * z / f, z), z); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); }
          g.strokeStyle = z > 40 ? C.graphite : C.rule; g.save(); g.lineTo(s.W + 10, s.H + 10); g.lineTo(-10, s.H + 10); g.fillStyle = C.night; g.fill(); g.restore();
          g.beginPath(); for (x = -10; x <= s.W + 10; x += 6) { y = sy(ground((x - cx) * z / f, z), z); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
        }
      },
      draw: function (g, T, p) {
        var i, q, h, w, t = T / 1000, y, b, R = [0.34, 0.78], r, on;
        g.drawImage(land, 0, top, s.W, s.H - top);
        for (i = 0; i < N; i++) {
          q = P[i]; r = i === iy ? ease((T - 250) / 900) * 1.5 : ease((T - 1250 - Math.abs(i - iy) * 6.4) / 620);
          if (i !== iy) r *= 0.9 + 0.1 * sin(i * 0.075 - t * 0.95) + (p.on ? 0.55 * p.on * bell(q.x - p.mx, 90) * bell(q.y - q.u * 0.5 - p.my, 190) : 0);
          q.h = r;
        }
        /* Two rails, carried by the posts. */
        g.beginPath();
        for (r = 0; r < 2; r++) for (on = false, i = 0; i < N; i++) { q = P[i]; h = i === iy ? 0 : q.h; if (i === iy) h = (P[i - 1].h + P[i + 1].h) / 2; y = q.y - q.u * h * R[r]; if (y > q.o || h < 0.02) { on = false; continue; } if (on) g.lineTo(q.x, y); else g.moveTo(q.x, y); on = true; }
        A.ink(g, C.smoke);
        g.fillStyle = C.smoke;
        for (i = N - 1; i >= 0; i--) { q = P[i]; w = Math.max(0.9, q.u * 0.06); y = q.y - Math.max(1.4, q.u * 0.05); b = Math.min(q.y, q.o); if (b > y) g.fillRect(q.x - w / 2, y, w, b - y); }
        g.fillStyle = C.cream;
        for (i = N - 1; i >= 0; i--) { q = P[i]; w = Math.max(0.9, q.u * (i === iy ? 0.12 : 0.06)); y = q.y - q.u * q.h; b = Math.min(q.y, q.o); if (b > y) g.fillRect(q.x - w / 2, y, w, b - y); }
      }
    };
  });

  /* 2. The ground, its three layers drawn a little apart so each can be named.
     One drill goes through all of them and ends in one report. */
  KG.scene('.sx-layers', function (s) {
    var B, sm, X, w, stones, L, rx, ry0, names = [['The running app', 'Pentest'], ['Its source code', 'SAST · Whitebox'], ['Its dependencies and secrets', 'SCA · Secrets']], lx, end, sheet;
    function edge(k, x) { var u = x / 1000; return 13 * sin(u * 5.2 + k * 0.7) + 7 * sin(u * 11.7 + 1.3 + k * 1.9) + 9 * sin(u * 2.1 + 4); }
    return {
      settle: 4200, live: true,
      build: function () {
        var b = s.box('.sx-field'), c = s.box('.ix-two > :last-child'), i, j, r = KG.rng(11); sm = s.small; lx = b.x;
        w = sm ? 26 : 46; X = sm ? s.W * 0.7 : c.x + w / 2; sheet = sm ? [60, 78] : [104, 136]; end = b.b - (sm ? 26 : 44);
        var t0 = b.y + (sm ? 70 : 126), gap = sm ? 46 : 64, free = end - sheet[1] - (sm ? 22 : 34) - t0 - gap * 2, hs = [0.28, 0.34, 0.38]; B = []; ry0 = b.y + 4;
        for (i = 0, j = t0; i < 3; i++) { B.push({ t: j, b: j + free * hs[i] }); j += free * hs[i] + gap; }
        /* Stones: packed discs, big first. */
        var l = B[2], S = []; for (i = 0; i < (sm ? 5000 : 15000); i++) { var R = i < 300 ? lerp(36, 16, i / 300) : i < 4000 ? lerp(16, 6, (i - 300) / 3700) : lerp(6, 2.6, r()); if (sm) R *= 0.72; var x = r() * (s.W + 60) - 30, y = lerp(l.t + R, l.b - R, r()), e = edge(2, x) , ok = y - R > l.t + edge(2, x) + 1 && y + R < l.b + edge(3, x) - 1 && Math.abs(x - X) > R + w / 2 + 5; for (j = 0; ok && j < S.length; j++) if (Math.abs(S[j].x - x) < S[j].r + R + 1.6 && Math.hypot(S[j].x - x, S[j].y - y) < S[j].r + R + 1.6) ok = false; if (ok) S.push({ x: x, y: y, r: R, a: r() * TAU, k: r() < 0.07 && R < 13 ? 1 : 0 }); }
        stones = S;
        /* Rows of code: where each line starts and stops. */
        L = []; l = B[1]; var n = Math.round((l.b - l.t) / (sm ? 7 : 8.5)); for (i = 0; i <= n; i++) { var row = [], q = -20 - r() * 80; while (q < s.W + 20) { var len = lerp(sm ? 18 : 26, sm ? 110 : 230, r() * r()); row.push([q, q + len]); q += len + lerp(9, 30, r()); } L.push(row); }
      },
      draw: function (g, T, p) {
        var a, b, t = T / 1000, i, j, x, y, k, d = inout((T - 500) / 2600), y0 = B[0].t - (sm ? 22 : 40), y1 = lerp(y0, end - sheet[1], d), l, sp, u, q, gx = sm ? 6 : 7, hw = w / 2 + 5, up;
        /* How far something at (x, y) is pushed as the drill goes by: a slow ring that keeps leaving the shaft. */
        function push(x, y, a) { var r = Math.abs(x - X), v = step(y1 - y, -20, 120); return v * a * sin(r * 0.016 - t * 1.15 + y * 0.004) * Math.exp(-r / 620) + (p.on ? p.on * a * 1.6 * bell(x - p.mx, 110) * bell(y - p.my, 120) : 0); }
        up = ease(T / 1100);
        /* The running app: standing lines, the surface moving over them. */
        l = B[0]; g.fillStyle = C.cream;
        for (x = X + hw + gx / 2; x < s.W + gx; x += gx) bar(x); for (x = X - hw - gx / 2; x > -gx; x -= gx) bar(x);
        function bar(x) { a = l.t + edge(0, x) + push(x, l.t, 12) + 7 * sin(x * 0.021 - t * 0.7) ; b = l.b + edge(1, x); a = b - (b - a) * up; g.fillRect(x - 0.5, a, 1, b - a); }
        /* Its source: lines of code, laid down in rows. */
        l = B[1]; g.beginPath();
        for (i = 0; i < L.length; i++) {
          u = i / (L.length - 1); k = ease((T - i * 22) / 900);
          for (j = 0; j < L[i].length; j++) { q = L[i][j]; a = q[0]; b = a + (q[1] - a) * k; if (a < X && b > X - hw) b = Math.max(a, Math.min(b, X - hw)); if (a >= X - hw && a < X + hw) a = X + hw; if (b - a < 2) continue; for (x = a; ; x = Math.min(b, x + 16)) { y = lerp(l.t + edge(1, x), l.b + edge(2, x), u) + push(x, l.t + u * (l.b - l.t), 9); if (x === a) g.moveTo(x, y); else g.lineTo(x, y); if (x >= b) break; } }
        }
        A.ink(g, C.mist, sm ? 1 : 1.25);
        /* What it is built on: stones, and the few solid ones that are secrets. */
        g.beginPath(); for (i = 0; i < stones.length; i++) { q = stones[i]; if (q.k) continue; one(q); g.moveTo(x + q.s, y); g.arc(x, y, q.s, 0, TAU); } A.ink(g, C.mist);
        g.beginPath(); for (i = 0; i < stones.length; i++) { q = stones[i]; if (!q.k) continue; one(q); g.moveTo(x + q.s, y); g.arc(x, y, q.s, 0, TAU); } g.fillStyle = C.cream; g.fill();
        function one(q) { q.s = Math.max(0.01, q.r * ease((T - 200 - (q.y - B[2].t) * 2) / 900)); x = q.x + (p.on ? p.on * 7 * (q.x > p.mx ? 1 : -1) * bell(q.x - p.mx, 120) * bell(q.y - p.my, 120) * (1 - bell(q.x - p.mx, 16)) : 0); y = q.y + push(q.x, q.y, 4); }
        /* The drill: a core with one blade wound round it, going down and down. */
        g.fillStyle = C.cream; sp = w * 0.86; q = w / 2; l = w * 0.1; g.fillRect(X - l, y0, 2 * l, y1 - y0);
        g.save(); g.beginPath(); g.rect(X - q - 1, y0, w + 2, Math.max(0, y1 - y0)); g.clip(); g.beginPath();
        for (y = y0 - sp * 2 + mod(t * 18, sp); y < y1 + sp; y += sp) {
          for (i = 0; i <= 12; i++) { u = i / 12; a = y + sp * 0.5 * (1 - cos(PI * u)) * 0.92; b = X - q * cos(PI * u); if (i) g.lineTo(b, a); else g.moveTo(b, a); }
          for (i = 12; i >= 0; i--) { u = i / 12; g.lineTo(X - q * cos(PI * u), y + sp * 0.5 * (1 - cos(PI * u)) * 0.92 + sp * (0.1 + 0.34 * sin(PI * u))); }
          g.closePath();
        }
        g.fill(); g.restore();
        /* One report. */
        k = ease((T - 3000) / 900); if (k > 0) {
          x = X - q; y = end - sheet[1]; g.fillStyle = C.cream; g.fillRect(x, y, Math.max(w, sheet[0] * k), sheet[1] * k);
          g.fillStyle = C.night; u = sheet[0] / 8; [5.2, 0, 6, 5.4, 6, 3.6, 0, 6, 4.6].forEach(function (n, i) { var v = ease((T - 3500 - i * 45) / 500); if (n && v > 0) g.fillRect(x + u, y + u * (1.15 + i * 0.95), u * n * v, i ? 1 : 3); });
        }
        for (i = 0; i < 3; i++) { y = B[i].t - (sm ? 22 : 30) + (i ? 0 : -2); A.t(g, names[i][0], lx, y, { s: 15, w: 500 }); if (!sm) { x = A.t(g, names[i][0], lx, y, { s: 15, w: 500, width: 1 }); A.t(g, names[i][1], lx + x + 14, y, { s: 15, w: 400, c: C.stone }); } }
      }
    };
  });

  /* 3. Six sieves, one beside every step, each finer than the last. What cannot
     be shown to be real is held back on the way; what comes out is solid. */
  KG.scene('.sx-order', function (s) {
    var S, G, cx, rx, ry, wh, li, sm, end, top0, hot = [0, 0, 0, 0, 0, 0], gap = [46, 35, 26, 19, 14, 10];
    return {
      settle: 2600, live: true,
      build: function () {
        var b = s.box('.sx-art'), i, k, r = KG.rng(4); sm = s.W <= 760; top0 = s.box('h2').b + 34; li = [].map.call(s.host.querySelectorAll('.ix-order li'), function (e) { return s.box(e); });
        var rt = li[0].x - (s.W < 1001 ? 30 : 64);
        rx = sm ? b.w * 0.48 : Math.min(rt * 0.585, 470);
        cx = sm ? b.x + b.w / 2 : rt - rx;
        ry = rx * 0.185; wh = Math.max(sm ? 6 : 18, rx * 0.075);
        S = li.map(function (c) { return c.y + (sm ? 16 : 26) + ry * 0.9; });
        end = Math.min(s.H - 26, S[5] + wh + ry + (sm ? 42 : 78));
        /* A grain: where on the sieve it lands, which sieve keeps it. */
        G = []; var share = [0.2, 0.2, 0.18, 0.16, 0.14, 0.12], n = sm ? 90 : 190, c = 0;
        for (k = 0; k <= 6; k++) for (i = 0; i < Math.round(n * (k < 6 ? share[k] : 0.1)); i++) {
          var a = r() * TAU, q = Math.sqrt(r()) * 0.82, o = { k: k, r: Math.max(0.22, rx / 430) * (k < 6 ? gap[k] * lerp(0.21, 0.3, r()) : 3.8), at: [], hold: lerp(2.5, 6, r()), wait: lerp(0.3, 0.9, r()) }; if (o.r < 1.3) o.r = 1.3;
          for (c = 0; c <= Math.min(6, k); c++) { o.at.push([cos(a) * q, sin(a) * q]); a += (r() - 0.5) * 0.5; q = clamp(q + (r() - 0.5) * 0.16, 0, 0.84); }
          o.life = 0.5 + (k + 1) * 0.72 + Math.min(k, 5) * o.wait + o.hold + 1.6 + (k === 6 ? 0.2 : 0); o.ph = r() * o.life; G.push(o);
        }
      },
      draw: function (g, T, p) {
        var t = T / 1000 + 40, i, k, q, a, x, y, u, o, n, e, c, d, m, In = ease(T / 1400), seg = [[], [], [], [], [], [], []];
        /* Where every grain is now. */
        for (i = 0; i < G.length; i++) {
          o = G[i]; u = mod(t + o.ph, o.life); k = 0; var z = Math.min(1, u / 0.5) * step(o.life - u, 0, 0.8); u = Math.max(0, u - 0.1); var tf = 0.72, from, to;
          while (k < o.k && u > tf + (k < 6 ? o.wait : 0)) { u -= tf + o.wait; k++; }
          q = o.at[Math.min(k, o.at.length - 1)]; var pr = o.at[Math.max(0, Math.min(k, o.at.length - 1) - 1)], f = clamp(u / tf, 0, 1);
          to = k < 6 ? S[k] + wh + q[1] * ry : end - 5 + q[1] * 7; from = k ? S[k - 1] + wh + pr[1] * ry : Math.max(top0, S[0] - (sm ? 30 : 110) + q[1] * ry * 0.5);
          x = cx + lerp(pr[0], q[0], f) * rx * (k === 6 ? 0.8 : 1); y = lerp(from, to, f * f) - (u > tf ? Math.abs(sin((u - tf) * 9)) * 7 * Math.exp(-(u - tf) * 6) : 0);
          seg[k].push(x + (k < 6 ? sway(k) * step(f, 0.9, 1) : 0), y - o.r * 0.6, o.r * z * In, o.k === 6 ? 1 : 0);
        }
        function sway(k) { return (sm ? 2 : 5) * sin(t * 1.5 + k * 1.1); }
        grains(seg[6]);
        for (k = 5; k >= 0; k--) {
          var on = 0; if (p.on && !sm) on = p.on * step(p.my, li[k].y - 20, li[k].y + 20) * step(li[k].b - p.my, -20, 20); hot[k] = on;
          x = cx + sway(k); y = S[k]; d = ease((T - k * 130) / 1200); if (d <= 0) continue;
          /* The wall behind, then the mesh. Upright lines are thin rectangles, so they can move by less than a pixel. */
          var rk = rx * d, yk = ry * d, w = wh * d;
          g.fillStyle = C.rule; for (a = PI; a <= TAU + 0.001; a += PI / (sm ? 44 : 110)) g.fillRect(x + cos(a) * rk - 0.5, y + sin(a) * yk, 1, w);
          n = gap[k] * Math.max(0.22, rx / 430); e = 0.6 + 0.05 * sin(t * 0.5 + k); g.beginPath();
          for (m = 0; m < 2; m++, e += PI / 2) { var ce = cos(e), se = sin(e), st = n / rx; for (u = -Math.floor(1 / st) * st; u < 1; u += st) { c = Math.sqrt(Math.max(0, 1 - u * u)); g.moveTo(x + (-se * u - ce * c) * rk, y + w + (ce * u - se * c) * yk); g.lineTo(x + (-se * u + ce * c) * rk, y + w + (ce * u + se * c) * yk); } }
          A.ink(g, C.stone, 1 + 0.5 * on);
          g.beginPath(); g.ellipse(x, y, rk, yk, 0, PI, TAU); A.ink(g, C.cream);
          grains(seg[k]);
          /* The wall in front hides what is behind it. */
          g.beginPath(); g.ellipse(x, y, rk, yk, 0, 0, PI); g.ellipse(x, y + w, rk, yk, 0, PI, 0, true); g.closePath(); g.fillStyle = C.night; g.fill();
          g.fillStyle = C.cream; c = sm ? 70 : 210; e = 1 + 0.6 * on; for (i = 0; i <= c; i++) { a = PI * i / c; g.fillRect(x + cos(a) * rk - e / 2, y + sin(a) * yk, e, w); }
          g.beginPath(); g.ellipse(x, y, rk, yk, 0, 0, PI); g.moveTo(x + rk, y + w); g.ellipse(x, y + w, rk, yk, 0, 0, PI); A.ink(g, C.cream, 1 + on);
        }
        function grains(L) {
          var i; g.beginPath(); for (i = 0; i < L.length; i += 4) if (!L[i + 3] && L[i + 2] > 0.05) { g.moveTo(L[i] + L[i + 2], L[i + 1]); g.arc(L[i], L[i + 1], L[i + 2], 0, TAU); } g.fillStyle = C.night; g.fill(); A.ink(g, C.mist);
          g.beginPath(); for (i = 0; i < L.length; i += 4) if (L[i + 3] && L[i + 2] > 0.05) { g.moveTo(L[i] + L[i + 2], L[i + 1]); g.arc(L[i], L[i + 1], L[i + 2], 0, TAU); } g.fillStyle = C.cream; g.fill();
        }
      }
    };
  });
})();
