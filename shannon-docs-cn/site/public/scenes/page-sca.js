/* The SCA page's own drawings, between the hero and the closing. Black and
   white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, q = A.q, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }

  /* 1. The shelf. A dependency is a library, so here is one, and nobody has
     opened it. Over each column one book is handled: one tipped forward with a
     single line lit on its spine, one shut tight with its pages facing out,
     one drawn out by the ribbon that runs to it from off the page. A slow
     finger runs along the rest, touching every spine and reading none. */
  KG.scene('.sx-misses', function (s) {
    var B, SP, W, y0, cx, Ey, F = 3200, D = 170, sm, li, hot = [0, 0, 0], pre = [0, 0, 0], was = 0, P = [0, 0];
    /* A point of the room on the page: x along the shelf, y up, z away. */
    function at(x, y, z) { var k = F / (F + z); P[0] = cx + (x - cx) * k; P[1] = Ey + (y0 - y - Ey) * k; return P; }
    /* Spine designs: segments in the spine's own space, u across, v up. */
    var PAT = [
      function (o, w, h, r) { for (var b = 0, v = 10; v < h - 12; b++) { var n = b % 2 ? 2 : 8 + Math.floor(r() * 16), k; for (k = 0; k < n && v < h - 9; k++, v += 3) o.push(0, v, w, v); v += b % 2 ? 9 + Math.floor(r() * 10) : 12 + Math.floor(r() * 22); } },
      function (o, w, h) { for (var u = w % 3 ? 3 : 4; u < w - 1; u += 3) o.push(u, 12, u, h - 12); o.push(0, 12, w, 12, 0, h - 12, w, h - 12); },
      function (o, w, h) { for (var i = 1; i < 6; i++) for (var k = 0; k < 4; k++) { var v = Math.round(h * i / 6) + k * 3 - 4; o.push(0, v, w, v); } for (i = 0; i < 9; i++) o.push(w * 0.2, Math.round(h * 0.7) + i * 4, w * 0.8, Math.round(h * 0.7) + i * 4); },
      function (o, w, h, r) { var st = 5, a = Math.round(h * 0.1), b = Math.round(h * 0.9); for (var c = a - w; c < b; c += st) { var u0 = Math.max(0, a - c), u1 = Math.min(w, b - c); if (u1 > u0 + 1) o.push(u0, c + u0, u1, c + u1); } o.push(0, a, w, a, 0, b, w, b); },
      function (o, w, h) { for (var v = 9; v < h - 8; v += 3) o.push(3, v, w - 3, v); },
      function (o, w, h, r) { var t = Math.round(h * (0.58 + 0.1 * r())), n = 12 + Math.floor(r() * 9), i; for (i = 0; i < n; i++) o.push(Math.round(w * 0.2), t + i * 3, Math.round(w * 0.8), t + i * 3); for (i = 0; i < 4; i++) o.push(0, 12 + i * 3, w, 12 + i * 3, 0, h - 12 - i * 3, w, h - 12 - i * 3); },
      function (o, w, h) { var a = Math.round(h * 0.24), b = Math.round(h * 0.7), i; for (var u = 3; u < w - 1; u += 3) o.push(u, a, u, b); for (i = 0; i < 5; i++) o.push(0, a - i * 3, w, a - i * 3, 0, b + i * 3, w, b + i * 3); }
    ];
    function book(x, w, h, k, tone, seed, lean) { var o = []; PAT[k](o, w, h, KG.rng(seed)); return { x: x, w: w, h: h, seg: o, tone: tone, lean: lean || 0, c: x + w / 2 }; }
    /* Fill the shelf from a to b: single books, sets of one design, and here
       and there a few that lean on their neighbour. */
    function stock(a, b, r, H, first) {
      var L = [], sum = 0, fixed = 0, last = -1, lean = first, guard = 0;
      while (sum + fixed < b - a && guard++ < 200) {
        var k; do k = Math.floor(r() * PAT.length); while (k === last); last = k;
        var n = r() > 0.62 ? 3 + Math.floor(r() * 3) : 1, w = (sm ? 10 : 13) + r() * (sm ? 14 : 27) * (n > 1 ? 0.6 : 1), h = H * (0.64 + 0.34 * Math.sqrt(r())), tone = r() > 0.6 ? 2 : r() > 0.4 ? 1 : 0, seed = Math.floor(r() * 1e6), i;
        for (i = 0; i < n && sum + fixed < b - a; i++) { L.push({ w: w, h: h, k: k, t: tone, s: seed }); sum += w; }
        if (lean-- === 0 && b - a - sum - fixed > H * 0.5) { var th = 0.15 + 0.06 * r(), hh = H * (0.66 + 0.14 * r()); L[L.length - 1].h = Math.max(L[L.length - 1].h, hh * 1.06); fixed += hh * sin(th) + 4; for (i = 0; i < 2; i++) { w = (sm ? 14 : 24) + r() * (sm ? 8 : 18); L.push({ w: w, h: hh * (1 - i * 0.07), k: [3, 1, 4, 6][(i + (seed & 3)) & 3], t: 1 + (seed >> 2 & 1), s: seed, lean: th, gap: i ? 0 : hh * sin(th) }); fixed += w / cos(th); } lean = 5; }
      }
      var z = (b - a - fixed) / Math.max(1, sum), x = a; L.forEach(function (e) { var w = e.lean ? e.w : e.w * z; x += e.gap || 0; var xa = Math.round(x), xb = e.lean ? xa + Math.round(w) : Math.round(x + w); B.push(book(xa + 0.5, xb - xa, Math.round(e.h), e.k, e.t, e.s, e.lean)); x += e.lean ? w / cos(e.lean) : w; });
    }
    return {
      settle: 4200, live: true,
      build: function () {
        var f = s.box('.sx-field'), r = KG.rng(41), k; W = s.W; sm = W < 761; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); });
        y0 = Math.round(f.b) + 0.5; cx = W / 2; var H = f.h - (sm ? 46 : 58); Ey = y0 - H * 1.2; B = []; F = Math.max(2200, W * 2.5);
        var xs = sm ? [35.5, Math.round(W * 0.42) + 0.5, Math.round(W * 0.74) + 0.5] : li.map(function (b) { return Math.round(b.x) + 0.5; }), ws = sm ? [46, 52, 40] : [98, 108, 85], hs = [0.93, 0.8, 0.9], m = sm ? 30 : 90;
        SP = xs.map(function (x, i) { return { x: x, w: ws[i], h: Math.round(H * hs[i]), c: x + ws[i] / 2 }; });
        stock(-m, SP[0].x, r, H, sm ? 9 : 2); for (k = 0; k < 2; k++) stock(SP[k].x + SP[k].w, SP[k + 1].x, r, H, k ? 9 : 0); stock(SP[2].x + SP[2].w, W + m, r, H, 1);
        B.sort(function (a, b) { return Math.abs(b.c - cx) - Math.abs(a.c - cx); });
        /* The first book's spine lists what is inside it, one short line each. */
        var o = SP[0].seg = [], w = SP[0].w, h = SP[0].h, v, pit = sm ? 4 : 5; SP[0].lit = 0; for (v = 16; v < h - 14; v += pit) { if (!SP[0].lit && v > h * 0.6) { SP[0].lit = v + 5; v += pit + 5; continue; } if (r() > 0.93) continue; o.push(w * 0.12, v, w * (0.3 + 0.58 * r()), v); }
      },
      draw: function (g, T, p) {
        var i, j, k, dk = 1 - Math.exp(-clamp(T - was, 0, 50) / 150), go = inout(T / 1500), finger = mod(T * 0.00009 + 0.02, 1) * (W + 900) - 450, near = p.on * step(p.my, y0 - SP[0].h - 150, y0 - SP[0].h + 20) * (1 - step(p.my, y0 + 40, y0 + 130));
        for (k = 0; k < 3; k++) { var over = p.on > 0.2 && p.mx > SP[k].x - 30 && p.mx < SP[k].x + SP[k].w + 30 && p.my > y0 - SP[k].h - 30 && p.my < y0 + 30, on = over || !sm && p.on > 0.2 && p.my > li[k].y - 20 && p.mx > li[k].x - 10 && p.mx < li[k].r + 10 ? 1 : 0; pre[k] += (on - pre[k]) * dk; hot[k] += (pre[k] - hot[k]) * dk; } was = T;
        /* How far a book at x is tipped toward you. */
        function tip(x) { var t = 0.085 * bell(x - finger, 110) * step(T, 2200, 4200) + 0.15 * near * bell(x - p.mx, sm ? 40 : 74); return t < 0.00004 ? 0 : t; }
        function rise(x) { return ease((T - 200 - 900 * x / W) / 900); }
        function level(a, b) { g.fillRect(a[0] - 0.5, a[1] - 0.5, b[0] - a[0] + 1, 1); }
        /* One book. a: tipped toward you, z: drawn out of the row. */
        function faces(x, w, h, a, z, lean, edge) {
          var ca = cos(a), sa = sin(a), cl = cos(lean), sl = sin(lean), Z = z - h * sa, dp = lean ? D * 0.4 : D, Yb = dp * sa, Zb = dp * ca, R, l = x + w / 2 < cx;
          function put(u, v, d) { at(x + u * cl - v * sl, (v * cl + u * sl) * ca + d * Yb, z - v * sa + d * Zb); return [P[0], P[1]]; }
          var a0 = put(0, 0, 0), a1 = put(w, 0, 0), a2 = put(w, h, 0), a3 = put(0, h, 0), b2 = put(w, h, 1), b3 = put(0, h, 1), bs = put(l ? w : 0, 0, 1);
          g.fillStyle = C.night; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); if (l && !lean) g.lineTo(bs[0], bs[1]); else g.lineTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.lineTo(b3[0], b3[1]); if (l || lean) g.lineTo(a3[0], a3[1]); else g.lineTo(bs[0], bs[1]); g.closePath(); g.fill();
          g.beginPath(); if (lean) { seg(g, a0[0], a0[1], a1[0], a1[1]); seg(g, a3[0], a3[1], a2[0], a2[1]); seg(g, b3[0], b3[1], b2[0], b2[1]); } else { g.fillStyle = edge; level(a0, a1); level(a3, a2); level(b3, b2); } if (!lean && a === 0) { g.fillRect(a3[0] - 0.5, a3[1], 1, a0[1] - a3[1]); g.fillRect(a2[0] - 0.5, a2[1], 1, a1[1] - a2[1]); } else { seg(g, a0[0], a0[1], a3[0], a3[1]); seg(g, a1[0], a1[1], a2[0], a2[1]); } seg(g, a3[0], a3[1], b3[0], b3[1]); seg(g, a2[0], a2[1], b2[0], b2[1]); if (lean) ; else if (l) { g.moveTo(b2[0], b2[1]); g.lineTo(bs[0], bs[1]); g.lineTo(a1[0], a1[1]); } else { g.moveTo(b3[0], b3[1]); g.lineTo(bs[0], bs[1]); g.lineTo(a0[0], a0[1]); } A.ink(g, edge);
          /* The pages, seen from above. */
          var n = Math.max(2, Math.round(w / 4)); g.beginPath(); for (var i = 1; i < n; i++) { var t = i / n; seg(g, lerp(a3[0], a2[0], t), lerp(a3[1], a2[1], t), lerp(b3[0], b2[0], t), lerp(b3[1], b2[1], t)); } A.ink(g, C.smoke);
        }
        /* Lay segments on a spine that is tipped, drawn out or leaning. */
        function lay(L, x, a, z, lean, up) { var ca = cos(a), sa = sin(a), cl = cos(lean), sl = sin(lean); for (var i = 0; i < L.length; i += 4) { if (!lean && (L[i + 1] === L[i + 3] || a === 0 && L[i] === L[i + 2])) continue; for (var j = 0; j < 4; j += 2) { var u = L[i + j], v = L[i + j + 1] * up, k = F / (F + z - v * sa), X = cx + (x + u * cl - v * sl - cx) * k, Y = Ey + (y0 - (v * cl + u * sl) * ca - Ey) * k; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); } } }
        /* A level line, t thick, as a filled bar: a stroked one moves down the
           page in quarter pixel steps, a bar moves evenly. */
        function bar(x, u0, u1, v, a, z, t) { var k = F / (F + z - v * sin(a)), X = cx + (x + u0 - cx) * k, Y = Ey + (y0 - v * cos(a) - Ey) * k; g.fillRect(X, Y - t / 2, (u1 - u0) * k, t); }
        function spine(L, x, a, z, lean, up, tone) { g.beginPath(); lay(L, x, a, z, lean, up); A.ink(g, tone); if (lean) return; g.fillStyle = tone; for (var i = 0; i < L.length; i += 4) if (L[i + 1] === L[i + 3]) bar(x, L[i], L[i + 2], L[i + 1] * up, a, z, 1); else if (a === 0 && L[i] === L[i + 2]) { var k = F / (F + z), v1 = L[i + 3] * up; g.fillRect(cx + (x + L[i] - cx) * k - 0.5, Ey + (y0 - v1 - Ey) * k, 1, (v1 - L[i + 1] * up) * k); } }
        for (i = 0; i < B.length; i++) { var b = B[i], up = rise(b.x); if (up <= 0.002) continue; var a = b.lean ? 0 : tip(b.c); faces(b.x, b.w, b.h * up, a, 0, b.lean, b.tone === 2 ? C.mist : C.stone); spine(b.seg, b.x, a, 0, b.lean, up, [C.smoke, C.stone, C.mist][b.tone]); }
        g.beginPath(); seg(g, 0, y0, W * go, y0); A.ink(g, C.cream);
        /* Shut tight: the pages face you and nobody has parted them. */
        var m = SP[1], u2 = rise(m.x), sq = m.w * 0.1 * hot[1], x2 = m.x + sq / 2, w2 = m.w - sq, a2 = tip(m.c) * 0.4; if (u2 > 0.002) {
          var h2 = m.h * u2, cv = sm ? 5 : 6, L = [], n = Math.round((m.w - 2 * cv) / 3); faces(x2, w2, h2, a2, 0, 0, C.cream);
          for (i = 0; i <= n; i++) { var uu = cv + (w2 - 2 * cv) * i / n; L.push(uu, 7, uu, h2 - 7 - 3 * sin(PI * i / n) - 1.6 * sin(i * 1.9)); } spine(L, x2, a2, 0, 0, 1, C.mist);
          g.fillStyle = C.cream; for (k = 0; k < 2; k++) { var t = (sm ? 5 : 9) * ease((T - 1500 - k * 250) / 700) * (1 + 0.35 * hot[1]); if (t > 0.01) bar(x2, -1, w2 + 1, h2 * (k ? 0.72 : 0.26) + t / 2, a2, 0, t); }
        }
        /* Tipped forward: one line on its spine is the one that matters. */
        var o = SP[0], u1 = rise(o.x), a1 = inout((T - 1500) / 1100) * (0.25 + 0.09 * hot[0]); if (u1 > 0.002) {
          faces(o.x, o.w, o.h * u1, a1, 0, 0, C.cream); spine(o.seg, o.x, a1, 0, 0, u1, C.stone);
          var lv = ease((T - 2300) / 700); if (lv > 0) { g.fillStyle = C.cream; bar(o.x, o.w * 0.12, o.w * (0.12 + 0.76 * lv), o.lit * u1, a1, 0, (sm ? 4 : 7) + 2 * hot[0]); }
        }
        /* Drawn out: the ribbon comes along the shelf and the book comes to it. */
        var e = SP[2], u3 = rise(e.x), out = inout((T - 2500) / 1300) * (130 + 60 * hot[2]); if (u3 > 0.002) {
          var h3 = e.h * u3; faces(e.x, e.w, h3, 0, -out, 0, C.cream); L = []; n = Math.round(e.w / 5); for (i = 1; i < n; i++) { uu = e.w * i / n; L.push(uu, 12, uu, h3 - 12); } spine(L, e.x, 0, -out, 0, 1, C.stone);
        }
        var go3 = inout((T - 900) / 2300); if (go3 > 0) {
          var kz = F / (F - out), bx = cx + (e.x + e.w / 2 - cx) * kz, bt = Ey + (y0 - e.h - Ey) * kz, bb = Ey + (y0 - Ey) * kz, ry = y0 + (sm ? 26 : 40), R = sm ? 26 : 54, hw = sm ? 2.6 : 4.2, len0 = bx - R + 30, arc = R * PI / 2, len1 = ry - R - bt, tot = len0 + arc + len1, end = tot * go3, top = [], bot = [];
          for (var d = 0; ; d += 8) { if (d > end) d = end; var X, Y, nx, ny, fr = step(d, len0 * 0.55, len0); if (d < len0) { X = -30 + d; Y = ry + (1 - fr) * (sm ? 4 : 7) * (sin(d * 0.0105 - T * 0.0006) + 0.5 * sin(d * 0.023 + T * 0.0004)); nx = 0; ny = 1; } else if (d < len0 + arc) { var th = (d - len0) / R; X = bx - R + R * sin(th); Y = ry - R + R * cos(th); nx = sin(th); ny = cos(th); } else { X = bx; Y = ry - R - (d - len0 - arc); nx = 1; ny = 0; }
            var tw = hw * (0.16 + 0.84 * Math.abs(cos(Math.min(d, len0) * 0.0062 * 1 - T * 0.00022 * (1 - fr) + (1 - fr) * 0))); tw = lerp(tw, hw, fr); tw = Math.min(tw, (end - d) * 0.5 + 0.6 + hw * step(go3, 0.9, 1)); top.push(X - nx * tw, Y - ny * tw); bot.push(X + nx * tw, Y + ny * tw); if (d >= end) break; }
          g.beginPath(); for (i = 0; i < top.length; i += 2) { if (i) g.lineTo(top[i], top[i + 1]); else g.moveTo(top[i], top[i + 1]); } for (i = bot.length - 2; i >= 0; i -= 2) g.lineTo(bot[i], bot[i + 1]); g.closePath(); g.fillStyle = C.cream; g.fill();
        }
      }
    };
  });

  /* 2. The stages. Every row is a path through the code toward one vulnerable
     function, the heavy tile at its far end. A push comes in from your entry
     points and the tiles go over against each other. Where a call is missing
     the push stops and the function stays standing. In a few rows it gets all
     the way. The lean of each tile is worked out from the one it rests on. */
  KG.scene('.sx-steps', function (s) {
    var R, W, X0, XE, li, sm, hot = [0, 0, 0, 0, 0], AR = 0.27, TH = 0.47, FI = Math.asin(AR * (1 - TH)), REST = Math.acos(TH), ANG = new Float32Array(64);
    /* The lean of a tile whose neighbour leans by a. */
    function rest(a) { return a + Math.asin(AR * (cos(a) - TH)); }
    return {
      settle: 4500, live: true,
      build: function () {
        var f = s.box('.sx-field'), r = KG.rng(77), i, N, g, p, y; W = s.W; sm = W < 761; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); }); var row = !sm && Math.abs(li[4].y - li[0].y) < 4;
        N = sm ? 10 : 13; g = sm ? 1.09 : 1.1; var top = f.y + (sm ? 40 : 64), H = f.b - top; p = H * (g - 1) / (Math.pow(g, N) - 1); X0 = -24; XE = row ? Math.max(li[4].x + 118, W * 0.8) : W * 0.84;
        var ga = row ? li[2].x - 10 : W * 0.4, gb = row ? li[3].r : W * 0.72, go = sm ? [1, 5, 8] : [2, 6, 10], slot = [], k = 0; for (i = 0; i < N - 3; i++) slot.push(i); for (i = slot.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = slot[i]; slot[i] = slot[j]; slot[j] = t; }
        R = []; y = top;
        for (i = 0; i < N; i++) {
          var h = p * 0.8, d = h * AR, reach = go.indexOf(i) >= 0, n = Math.round((XE - X0) / d), e = { y: Math.round(y + p) + 0.5, h: h, d: d, reach: reach, x: [], w: clamp(h * 0.11, 2, 5.5) }, gap = h * 1.95, gi;
          e.x0 = XE - n * d; if (reach) gi = n; else { var gx = lerp(ga, gb, (slot[k++] + 0.2 + 0.6 * r()) / (N - 3)); gi = Math.round((gx - e.x0) / d); }
          for (j = 0; j < gi; j++) e.x.push(e.x0 + j * d); e.n = gi; e.ga = e.x0 + (gi - 1) * d; e.gb = XE; if (!reach) { for (j = gi; e.x0 + j * d < XE - d * 0.6; j++) if (e.x0 + j * d > e.ga + gap) { if (e.gb === XE) e.gb = e.x0 + j * d; e.x.push(e.x0 + j * d); } }
          /* The clock of the row, in tiles: over, held, up again, a breath. */
          e.max = gi + 14; var v = (sm ? 120 : 235) * (0.92 + 0.16 * r()); e.fall = reach ? 4600 : e.max * d / v * 1000; e.hold = reach ? 7400 : 3000 + 2600 * r(); e.up = reach ? 3400 : e.max * d / (v * 2.1) * 1000; e.wait = reach ? 600 : 400 + 900 * r(); e.cyc = e.fall + e.hold + e.up + e.wait;
          R.push(e); p *= g; y = e.y - 0.5;
        }
        /* Who starts when. The rows that go all the way share one clock, a third
           of it apart, so at any moment at least one function lies reached. */
        var ord = go.concat(R.map(function (e, i) { return i; }).filter(function (i) { return go.indexOf(i) < 0; }).sort(function (a, b) { return R[a].n * 7919 % 101 - R[b].n * 7919 % 101; })); ord.forEach(function (i, k) { R[i].t0 = k < 3 ? 900 + [1, 0, 2][k] * R[go[0]].cyc / 3 : 900 + (k - 2) * 520; });
      },
      draw: function (g, T, p) {
        if (KG.still) T = 11600; var i, j, k, m, x, base = [[], [], []], on = p.on > 0.2;
        for (k = 0; k < 5; k++) { var to = on && p.mx > li[k].x - 16 && p.mx < li[k].r + 16 && p.my > R[0].y - R[0].h && (p.my < R[R.length - 1].y || p.my > li[k].y) ? 1 : 0; hot[k] += (to - hot[k]) * 0.06; }
        var stand = [[], [], []], down = [[], [], []], lit = [], glow = [], marks = [];
        R.forEach(function (e, r) {
          var B = Math.min(2, Math.floor(r / R.length * 3)), t = T - e.t0, c = t > 0 ? mod(t, e.cyc) : 0, u = t <= 0 ? 0 : c < e.fall ? c / e.fall * e.max : c < e.fall + e.hold ? e.max : c < e.fall + e.hold + e.up ? e.max * (1 - inout((c - e.fall - e.hold) / e.up)) : 0, n = e.n, last = e.reach ? n : n - 1, lead = Math.min(Math.floor(u), last), fr = u - lead, a, mark = 0, b = p.on * bell((e.y - e.h * 0.5 - p.my) / (e.h * 0.9), 1), bw = sm ? 34 : 62;
          /* The leading tile tips steadily, and past the last one it drops flat. */
          a = fr <= 1 ? FI * fr : FI + (PI / 2 - FI) * (1 - Math.pow(1 - Math.min(1, (fr - 1) / (e.max - last - 1)), 1.6));
          m = 0; if (e.reach && lead === last) { mark = a; a = rest(a); lead--; } for (; m < 40 && lead - m >= 0; m++) { ANG[m] = a; if (Math.abs(a - REST) < 0.002) break; a = rest(a); }
          for (i = 0; i < e.x.length; i++) {
            x = e.x[i]; var up = ease((T - 900 * x / W - r * 45) / 700); if (up <= 0.002) continue; var th = i > lead ? 0 : lead - i < m ? ANG[lead - i] : REST, f = th / REST, dx = (x - p.mx) / bw;
            if (b > 0.01 && dx * dx < 9) { var w = b * Math.exp(-dx * dx); th = th * (1 - 0.5 * w) + (1 - Math.min(1, f)) * 1.0 * dx * w; }
            var L = e.h * up, sx = L * sin(th), sy = L * cos(th); (i <= lead ? down : stand)[B].push(x, e.y, x + sx, e.y - sy); if (e.reach && f > 0) { f = Math.min(1, f); lit.push(x, e.y, x + sx * f, e.y - sy * f); }
            for (k = 0; k < 5; k++) if (hot[k] > 0.01) { w = hot[k] * step(x, li[k].x - 40, li[k].x + 30) * (1 - step(x, li[k].r - 30, li[k].r + 40)); if (w > 0.01) glow.push(x, e.y, x + sx * w, e.y - sy * w); }
          }
          /* The vulnerable function. */
          up = ease((T - 900 * XE / W - r * 45) / 700); if (up > 0.002) marks.push(XE, e.y, e.h * 1.06 * up, mark, e.w * (1 + 0.5 * hot[4]));
          var gr = W * inout(T / 1600); if (gr > 0) { base[0].push(-10, e.y, Math.min(gr, e.reach ? XE + e.h * 1.4 : e.ga + 2), e.y); if (!e.reach && gr > e.gb) base[0].push(e.gb - 2, e.y, Math.min(gr, XE + e.h * 1.4), e.y); }
        });
        function all(L, tone, w) { g.beginPath(); for (var i = 0; i < L.length; i += 4) { g.moveTo(L[i], L[i + 1]); g.lineTo(L[i + 2], L[i + 3]); } A.ink(g, tone, w); }
        all(base[0], C.rule); for (k = 0; k < 3; k++) { all(stand[k], k ? C.stone : C.smoke); all(down[k], k < 2 ? C.stone : C.mist); } all(glow, C.cream); all(lit, C.cream);
        for (i = 0; i < marks.length; i += 5) { var a = marks[i + 3], f = a / (PI / 2), wd = marks[i + 4] * (1 + 1.1 * f), y = marks[i + 1] - wd * 0.5 * sin(a), dx = marks[i + 2] * sin(a), dy = marks[i + 2] * cos(a); x = marks[i]; g.beginPath(); seg(g, x, y, x + dx, y - dy); A.ink(g, C.stone, wd); if (f > 0) { g.beginPath(); seg(g, x, y, x + dx * f, y - dy * f); A.ink(g, C.cream, wd); } }
      }
    };
  });

  /* 3. Two modes, one magnet. On the left its field is traced line by line,
     from your code to the function. On the right the same field is seen whole,
     in iron filings. Two opposite poles, worked out as they are in nature:
     every line and every filing follows the same sum. The pointer is a second,
     weaker magnet. */
  KG.scene('.sx-modes', function (s) {
    var W, f, cx, cy, a, sm, li, hot = [0, 0], N = 0, X, Y, LEN, JIT, DEL, TONE, LN, n1 = [0, 0], n2 = [0, 0], b = [0, 0], M = { on: 0, x: 0, y: 0, k: 0 };
    function main(x, y) { var ax = x - n1[0], ay = y - n1[1], bx = x - n2[0], by = y - n2[1], r1 = ax * ax + ay * ay + 1, r2 = bx * bx + by * by + 1; r1 = 1 / (r1 * Math.sqrt(r1)); r2 = 1 / (r2 * Math.sqrt(r2)); b[0] = ax * r1 - bx * r2; b[1] = ay * r1 - by * r2; }
    /* The pointer's own field is added on top: a small bar standing upright. */
    function field(x, y) { main(x, y); if (M.k > 0) { var dx = x - M.x, dy = y - M.y, r = dx * dx + dy * dy + M.e, t = M.k / (r * Math.sqrt(r)), u = 3 * dy / r; b[0] += t * u * dx; b[1] += t * (u * dy - 1); } }
    function poles(T, on) { var w = on * 0.035 * sin(T * 0.00037), h = a * (1 + on * 0.035 * sin(T * 0.00052 + 1)); n1[0] = cx - h * sin(w); n1[1] = cy - h * cos(w); n2[0] = cx + h * sin(w); n2[1] = cy + h * cos(w); }
    /* Walk one line of the field, from the first pole to the second. */
    function trace(L) {
      var P = L.p, ax = n2[0] - n1[0], ay = n2[1] - n1[1], l = Math.sqrt(ax * ax + ay * ay), c = cos(L.a), z = sin(L.a), x, y, d = 0, i; ax /= l; ay /= l; x = n1[0] + (ax * c - ay * z) * L.r0; y = n1[1] + (ax * z + ay * c) * L.r0; P.length = 0; P.push(x, y, 0);
      for (i = 0; i < 420; i++) {
        var ex = x - n2[0], ey = y - n2[1], e = Math.sqrt(ex * ex + ey * ey), gx = x - n1[0], gy = y - n1[1], o = Math.sqrt(gx * gx + gy * gy), st = clamp(Math.min(e, o) * 0.16, 2, 11); if (e < L.r1 + 0.5) break; st = Math.min(st, Math.max(0.6, e - L.r1));
        field(x, y); var m = 1 / Math.sqrt(b[0] * b[0] + b[1] * b[1]), hx = x + b[0] * m * st * 0.5, hy = y + b[1] * m * st * 0.5; field(hx, hy); m = st / Math.sqrt(b[0] * b[0] + b[1] * b[1]); x += b[0] * m; y += b[1] * m; d += st; P.push(x, y, d);
      }
      L.d = d;
    }
    /* The part of a traced line between two distances along it. */
    function part(g, P, d0, d1) { var i, on = false, n = P.length, u; if (d1 <= d0) return; for (i = 3; i < n; i += 3) { if (P[i + 2] <= d0) continue; if (!on) { u = (d0 - P[i - 1]) / (P[i + 2] - P[i - 1]); g.moveTo(lerp(P[i - 3], P[i], clamp(u, 0, 1)), lerp(P[i - 2], P[i + 1], clamp(u, 0, 1))); on = true; } if (P[i + 2] >= d1) { u = (d1 - P[i - 1]) / (P[i + 2] - P[i - 1]); g.lineTo(lerp(P[i - 3], P[i], u), lerp(P[i - 2], P[i + 1], u)); return; } g.lineTo(P[i], P[i + 1]); } }
    return {
      settle: 4200, live: true,
      build: function () {
        var r = KG.rng(9), h = s.box('.sx-head'), i, k; f = s.box('.sx-field'); W = s.W; sm = W < 761; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); });
        var two = Math.abs(li[0].y - li[1].y) < 4; cx = two ? Math.round((li[0].r + li[1].x) / 2) : W * 0.5; cy = f.y + f.h * 0.49; a = Math.min(f.h * 0.25, cx / 3.6); poles(0, 0); M.k = 0;
        LN = [12, 27, 43, 60, 76, 91, 106, 120].map(function (q, k) { return { a: q / 180 * PI, p: [], r0: sm ? 8 : 12, r1: sm ? 8 : 12, k: k, heavy: k === 3 }; }); LN.forEach(function (L) { trace(L); L.full = L.d; });
        /* Filings: a shaken grid, thicker where the pull is strong and gathered
           into threads along the field, the way they chain up on paper. */
        var G = clamp(W / 180, 7.6, 11), y0 = two ? 40 : f.y + 28, y1 = f.b + (sm ? 14 : 30), x, y, pts = [], B0; main(cx + a, cy); B0 = Math.sqrt(b[0] * b[0] + b[1] * b[1]);
        for (y = y0; y < y1; y += G) for (x = cx + 5; x < W + 8; x += G) {
          var px = x + G * (r() - 0.1), py = y + G * (r() - 0.5), ux = px - cx, d1 = Math.sqrt(ux * ux + (py - cy + a) * (py - cy + a)), d2 = Math.sqrt(ux * ux + (py - cy - a) * (py - cy - a)), near = Math.min(d1, d2), q = r(), q2 = r(); if (near < (sm ? 13 : 20)) continue;
          main(px, py); var B = Math.sqrt(b[0] * b[0] + b[1] * b[1]) / B0, psi = (py - cy + a) / d1 - (py - cy - a) / d2, th = 0.5 + 0.5 * cos(psi * PI * (sm ? 15 : 23)), str = Math.pow(B, 0.28), room = step(py, y0, y0 + (two ? 170 : 40)) * (1 - step(py, y1 - (sm ? 70 : 150), y1 - 4)), l = G * (0.6 + 1.05 * Math.pow(th, 1.4)) * clamp(str * 1.25, 0.2, 1.35) * (0.75 + 0.5 * q) * room; if (l < 1.2) continue;
          var v = str * (0.45 + 0.75 * th) + 0.3 * (q2 - 0.5); pts.push([px, py, l * 0.5, (r() - 0.5) * 2.8, near, v > 0.92 ? 3 : v > 0.6 ? 2 : v > 0.35 ? 1 : 0]);
        }
        N = pts.length; X = new Float32Array(N); Y = new Float32Array(N); LEN = new Float32Array(N); JIT = new Float32Array(N); DEL = new Float32Array(N); TONE = [0, 0, 0, 0, N]; pts.sort(function (u, v) { return u[5] - v[5]; });
        for (i = 0; i < N; i++) { X[i] = pts[i][0]; Y[i] = pts[i][1]; LEN[i] = pts[i][2]; JIT[i] = pts[i][3]; DEL[i] = 300 + pts[i][4] * (sm ? 3 : 1.7); } for (k = 1; k < 4; k++) { i = 0; while (i < N && pts[i][5] < k) i++; TONE[k] = i; }
      },
      draw: function (g, T, p) {
        var i, k, at = p.on > 0.2 && p.my > f.y, play = T < 4800; for (k = 0; k < 2; k++) { var to = at && (k ? p.mx > cx : p.mx < cx) ? 1 : 0; hot[k] += (to - hot[k]) * 0.05; }
        poles(T, step(T, 2500, 6000)); M.k = 0; if (p.on > 0.01) { var R = sm ? 40 : 74; main(p.mx, p.my); M.x = p.mx; M.y = p.my; M.e = R * R * 0.35; M.k = p.on * 1.25 * Math.min(Math.sqrt(b[0] * b[0] + b[1] * b[1]), 6 / (a * a)) * R * R * R; }
        for (k = 0; k < 4; k++) {
          g.beginPath(); for (i = TONE[k]; i < TONE[k + 1]; i++) {
            var x = X[i], y = Y[i], l = LEN[i] * (1 + 0.16 * hot[1]); field(x, y); var bx = b[0], by = b[1], m = Math.sqrt(bx * bx + by * by) || 1;
            if (play) { var e = ease((T - DEL[i]) / 700); if (e <= 0) continue; l *= e; e = 1 - inout((T - DEL[i] - 200) / 1500); if (e > 0) { e *= JIT[i]; var c = cos(e), z = sin(e), t = bx * c - by * z; by = bx * z + by * c; bx = t; } }
            bx *= l / m; by *= l / m; g.moveTo(x - bx, y - by); g.lineTo(x + bx, y + by);
          } A.ink(g, [C.smoke, C.stone, C.mist, C.cream][k]);
        }
        LN.forEach(function (L) { trace(L); });
        g.beginPath(); LN.forEach(function (L) { if (!L.heavy) part(g, L.p, 0, L.d * inout((T - 700 - L.k * 130) / 1900)); }); A.ink(g, C.mist);
        g.beginPath(); LN.forEach(function (L) { if (L.heavy) part(g, L.p, 0, L.d * inout((T - 1500) / 1900)); }); A.ink(g, C.cream, (sm ? 2.4 : 3.4) + 1.4 * hot[0]);
        /* Something travels each traced path, from your code to the function. */
        if (T > 2800) { g.beginPath(); LN.forEach(function (L) { var sp = 0.15, gap = L.full + 900, h = mod((T - 2800) * sp - L.k * 170, gap); if ((T - 2800) * sp < L.k * 170) return; var len = sm ? 34 : 70; part(g, L.p, Math.max(0, h - len), Math.min(h, L.d)); }); A.ink(g, C.cream, sm ? 2 : 2.6); }
        var u = ease((T - 200) / 700), r = (sm ? 8 : 12) * u; if (u > 0) { A.dot(g, n2[0], n2[1], r, C.cream); A.dot(g, n1[0], n1[1], r, C.night); g.beginPath(); A.ring(g, n1[0], n1[1], Math.max(0.1, r - 1)); A.ink(g, C.cream, 2); }
      }
    };
  });
})();
