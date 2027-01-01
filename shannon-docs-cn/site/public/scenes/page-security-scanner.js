/* The security scanner page's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, q = A.q, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, abs = Math.abs, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }
  function boxes(s, sel) { return [].map.call(s.host.querySelectorAll(sel), function (e) { return s.box(e); }); }

  /* 1. The bundle is a ball of yarn. Every band is a set of circles around the
     ball, the later ones lying over the earlier ones, and the light is nothing
     but how many of a band's lines reach that far round. As it turns, four
     strands pull out of it, and each ends as what it turned out to be. */
  KG.scene('.sx-finds', function (s) {
    var R, cx, cy, B, ST, li, hE, cw, sm, hot = [0, 0, 0, 0], FAN, KN, GR, top, L = [0.42, -0.62, 0.66], NT = 6;
    /* A thick line of changing width through points, as one closed shape. */
    function tube(P, i0, i1, add) { var a = new Path2D(), i; i0 = Math.max(0, i0); i1 = Math.min(P.length - 1, i1); for (i = i0; i <= i1; i++) a.lineTo(P[i][0] - P[i][3] * (P[i][5] / 2 + add), P[i][1] + P[i][4] * (P[i][5] / 2 + add)); for (i = i1; i >= i0; i--) a.lineTo(P[i][0] + P[i][3] * (P[i][5] / 2 + add), P[i][1] - P[i][4] * (P[i][5] / 2 + add)); a.closePath(); return a; }
    return {
      settle: 4400, live: true,
      build: function () {
        var f = s.box('.sx-field'), h = s.box('.sx-head h2'), r = KG.rng(41), i, j, k, two; li = boxes(s, '.sx-cols li'); sm = s.W < 761; two = li[3].y > li[0].y + 4;
        R = sm ? s.W * 0.37 : clamp(s.W * 0.2, 190, 400); cx = sm ? s.W * 0.13 : R * 0.15; var hx = h.x - cx; cy = two ? f.y + R + 40 : Math.max(f.y + 24 + sqrt(Math.max(0, (R + 26) * (R + 26) - hx * hx)), R + 40);
        hE = sm ? 96 : 176; top = li[0].y - 34 - hE; cw = two ? s.W / 4 - (sm ? 12 : 40) : Math.min(264, li[0].w);
        /* Bands: their directions spread evenly, wound in a shuffled order. */
        B = []; for (k = 0; k < 25; k++) { var z = 1 - (mod(k * 11, 25) + 0.5) / 25, a = k * 2.399 + r() * 0.7, w = 0.12 + r() * 0.1, M = Math.round(2 * w * Math.min(74, R / 3.3)), t = []; for (i = 0; i < M; i++) t.push(-1 + 1.68 * mod(i * 0.6180339 + k * 0.37, 1)); B.push({ n: [sqrt(1 - z * z) * cos(a), sqrt(1 - z * z) * sin(a), z], w: w, t: t }); }
        function lay() { ST = [0, 1, 2, 3].map(function (k) {
          var n, x = (two ? (k + 0.5) * s.W / 4 : li[k].x + cw / 2) + (k === 2 ? hE * 0.11 : 0), far = (x - cx) / R, Y = cy + R * (k ? [0, 0.04, -0.2, -0.43][k] : clamp((1.25 - far) * 2.3, 0.2, 0.92)), dx = x - cx, dy = Y - cy, D = sqrt(dx * dx + dy * dy), th = Math.atan2(dy, dx) - Math.acos(Math.min(0.999, R / D)), P = [], i, a, u, acc = 0;
          /* One that ends under the ball hangs down the face of it. */
          if (far < 0.8) for (i = 0, n = Math.ceil((top - cy + R) / 8); i <= n; i++) { u = i / n; a = 1 - u; var c0 = 0.12 + far * 0.45; P.push([a * a * a * (cx + R * c0) + 3 * a * a * u * (cx + R * (far + 0.34)) + 3 * a * u * u * x + u * u * u * x, a * a * a * (cy - R * sqrt(1 - c0 * c0)) + 3 * a * a * u * (cy - R * 0.62) + 3 * a * u * u * (cy + R * 0.3) + u * u * u * top]); }
          /* The others go over its shoulder, then out and down. */
          else {
          for (i = 0; i < 16; i++) { a = 1 - i / 16; P.push([cx + cos(th - 0.75 * a) * R * (1 - 0.16 * a * a), cy + sin(th - 0.75 * a) * R * (1 - 0.16 * a * a)]); }
          var x0 = cx + cos(th) * R, y0 = cy + sin(th) * R; n = Math.ceil((abs(x - x0) + abs(top - y0)) / 8); if (Y > top - 10) Y = top - 10;
          for (i = 0; i <= n; i++) { u = i / n; P.push([(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * x + u * u * x, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * Y + u * u * top]); }
          }
          P.forEach(function (p, i) { var b = P[Math.min(i + 1, P.length - 1)], c = P[Math.max(0, i - 1)], tx = b[0] - c[0], ty = b[1] - c[1], l = sqrt(tx * tx + ty * ty) || 1; if (i) acc += sqrt((p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1])); p[2] = -ty / l; p[3] = tx / l; p[4] = acc; });
          return { p: P, x: x, len: acc, X: new Float32Array(P.length), Y: new Float32Array(P.length) };
        }); }
        /* Lower the ball until every strand passes clear of the words. */
        function high() { return !two && ST.some(function (st) { return st.p.some(function (p) { return p[0] > h.x - 24 && p[0] < h.x + 1160 && p[1] < h.b + 28; }); }); }
        for (lay(), i = 0; i < 90 && high(); i++) { cy += 6; lay(); }
        /* The branches: each parent stands over the middle of its children. */
        FAN = []; var lv = sm ? 4 : 6, N = 1 << lv, pos = []; for (i = 0; i < N; i++) pos.push(((i + 0.5 + (r() - 0.5) * 0.7) / N - 0.5) * cw); FAN[lv] = pos; for (k = lv - 1; k >= 0; k--) { var up = []; for (i = 0; i < FAN[k + 1].length; i += 2) up.push((FAN[k + 1][i] + FAN[k + 1][i + 1]) / 2 + (k ? (r() - 0.5) * cw * 0.14 / (1 << k) : 0)); FAN[k] = up; } FAN[0][0] = 0; FAN.tip = pos.map(function () { return r(); });
        /* The knot, around 0, 0: a true overhand, every crossing over then
           under, as one thick line and the parts of it that pass over. */
        var Z = hE / 176, Q = [], n = 110, kn = function (P0, P1, P2, P3, o) { var q = []; for (var i = 0; i < 26; i++) { var t = i / 26, v = 1 - t; q.push([v * v * v * P0[0] + 3 * v * v * t * P1[0] + 3 * v * t * t * P2[0] + t * t * t * P3[0], v * v * v * P0[1] + 3 * v * v * t * P1[1] + 3 * v * t * t * P2[1] + t * t * t * P3[1], o]); } return q; };
        for (i = 0; i <= n; i++) { t = lerp(0.48, TAU - 0.48, i / n); var rr = 2 + cos(3 * t); Q.push([rr * cos(2 * t) * 18 - 28, -rr * sin(2 * t) * 18, sin(3 * t) > 0.3 ? 1 : 0]); }
        var e0 = Q[0], e1 = Q[n], t0 = Math.atan2(e0[1] - Q[2][1], e0[0] - Q[2][0]), t1 = Math.atan2(e1[1] - Q[n - 2][1], e1[0] - Q[n - 2][0]);
        Q = kn([0, -88], [0, -58], [e0[0] + 26 * cos(t0), e0[1] + 26 * sin(t0)], e0, 1).concat(Q, kn([0, 88], [0, 58], [e1[0] + 26 * cos(t1), e1[1] + 26 * sin(t1)], e1, 0).reverse());
        Q.forEach(function (p) { p[0] *= Z; p[1] *= Z; }); Q.forEach(function (p, i) { var b = Q[Math.min(i + 1, Q.length - 1)], c = Q[Math.max(0, i - 1)], tx = b[0] - c[0], ty = b[1] - c[1], l = sqrt(tx * tx + ty * ty) || 1; p[3] = ty / l; p[4] = tx / l; p[5] = lerp(sm ? 6 : 11, 22 * Z, step(Math.min(i, Q.length - 1 - i), 4, 26)); });
        KN = { all: tube(Q, 0, Q.length, 0), over: [] }; i = 0; while (i < Q.length) { if (Q[i][2] > 0.5) { j = i; while (j < Q.length - 1 && Q[j][2] > 0.5) j++; KN.over.push([tube(Q, i, j, sm ? 2.4 : 4), tube(Q, i - 3, j + 3, 0)]); i = j; } i++; }
      },
      draw: function (g, T, p) {
        var i, j, k, w0 = T * 0.00005 + p.x * 0.1 * p.on, ax = 0.34, ay = 0.36, az = 0.869, c = cos(w0), sn = sin(w0), m = 1 - c, pass;
        for (k = 0; k < 4; k++) { var to = p.on > 0.2 && p.my > cy - R && (p.my > li[k].y - 40 ? p.mx > li[k].x && p.mx < li[k].r && p.my < li[k].b : abs(p.mx - ST[k].x) < cw / 2 && p.my > top - 60) ? 1 : 0; hot[k] += (to - hot[k]) * 0.07; }
        /* The ball. Its lines grow out from where the light falls. */
        B.forEach(function (b, k) {
          var n = b.n, dt = ax * n[0] + ay * n[1] + az * n[2], x = n[0] * c + (ay * n[2] - az * n[1]) * sn + ax * dt * m, y = n[1] * c + (az * n[0] - ax * n[2]) * sn + ay * dt * m, z = n[2] * c + (ax * n[1] - ay * n[0]) * sn + az * dt * m, fl = z < 0 ? -1 : 1, late = (1 - inout((T - k * 26) / 1500)) * 2.3; x *= fl; y *= fl; z *= fl;
          var h = sqrt(x * x + y * y) || 1e-6, rot = Math.atan2(x, -y), cr = cos(rot), sr = sin(rot), Lu = (-L[0] * y + L[1] * x) / h, Lv = (-z * (L[0] * x + L[1] * y)) / h + L[2] * h, Ln = L[0] * x + L[1] * y + L[2] * z, Lm = sqrt(Lu * Lu + Lv * Lv), ph = Math.atan2(Lv, Lu) - PI / 2, N = b.t.length; if (ph < -PI) ph += TAU;
          function arc(d, lo, hi, back) { var rr = sqrt(1 - d * d); g.ellipse(cx + R * d * x, cy + R * d * y, rr * R, rr * R * z, rot, PI / 2 + lo, PI / 2 + hi, back); }
          function vis(d) { return PI / 2 + Math.asin(clamp(d * z / (sqrt(1 - d * d) * h), -1, 1)); }
          /* What lies under this band is gone: two circles and the edge of the ball between them. */
          var e = b.w + 0.012, v1 = vis(e), v2 = vis(-e), bt = Math.atan2(y, x), a1 = Math.acos(clamp(e / h, -1, 1)), a2 = Math.acos(clamp(-e / h, -1, 1)), R1 = R + 1;
          g.beginPath(); arc(e, -v1, v1, false); g.arc(cx, cy, R1, bt - a1, bt - a2, true); arc(-e, v2, -v2, true); g.arc(cx, cy, R1, bt + a2, bt + a1, true); g.closePath(); g.fillStyle = C.night; g.fill();
          g.beginPath();
          for (i = 0; i < N; i++) {
            var d = ((i + 0.5) / N * 2 - 1) * b.w * fl, rr = sqrt(1 - d * d), kq = (b.t[i] + late - d * Ln) / (rr * Lm); if (kq >= 1) continue; var V = vis(d), Q = kq <= -1 ? PI : Math.acos(kq);
            for (pass = 0; pass < 2; pass++) { var ce = pass ? ph - (ph > 0 ? TAU : -TAU) : ph, lo = Math.max(-V, ce - Q), hi = Math.min(V, ce + Q); if (hi - lo > 0.004) { var X = -sin(lo) * rr * R, Y = cos(lo) * rr * R * z; g.moveTo(cx + R * d * x + X * cr - Y * sr, cy + R * d * y + X * sr + Y * cr); arc(d, lo, hi, false); } if (Q >= PI) break; }
          }
          A.ink(g, k % 3 === 0 ? C.cream : C.mist);
        });
        /* The strands: threads laid round each other, sliding out as it turns. */
        var flow = T * 0.0155, kt = sm ? 0.11 : 0.062, sway = 1.4 * sin(T * 0.0007);
        ST.forEach(function (st, k) {
          var go = inout((T - 1100 - k * 160) / 1900), P = st.p, n = P.length, end = go * (n - 1), w = (sm ? 2.6 : 5) * (1 + 0.2 * hot[k]), last = Math.floor(end), fr = end - last; if (go <= 0) return;
          for (i = 0; i < n; i++) { var x = P[i][0], y = P[i][1], d = (x - p.mx) / 110, e = (y - p.my) / 110, en = step(n - 1 - i, 0, 30); if (p.on > 0.01 && d * d + e * e < 8) { var f = p.on * Math.exp(-d * d - e * e) * step(i, 10, 30) * en * 26; x += f * d; y += f * e; } st.X[i] = x + sway * (1 - en) * (k ? 1 : 0); st.Y[i] = y + step(i, 14, 40) * en * 3 * sin(T * 0.0006 + P[i][0] * 0.004); }
          function run(th) { for (i = 0; i <= last + 1 && i < n; i++) { var o = th == null ? 0 : w * sin((P[i][4] - flow) * kt + th) * step(i, 0, 8), a = st.X[i] + P[i][2] * o, b = st.Y[i] + P[i][3] * o; if (i > last) { a = lerp(px, a, fr); b = lerp(py, b, fr); } if (i) g.lineTo(a, b); else g.moveTo(a, b); px = a; py = b; } }
          var px, py; g.beginPath(); run(null); A.ink(g, C.night, w * 2 + 8);
          g.beginPath(); for (j = 0; j < NT; j++) run(j * TAU / NT); A.ink(g, C.cream, 1 + 0.5 * hot[k]);
        });
        function grow(k) { return inout((T - 2600 - k * 160) / 1200); }
        /* Scripts, routes and screens: it opens into branches. */
        var x0 = ST[0].x, go = grow(0), lv = FAN.length - 1; if (go > 0) {
          for (k = 1; k <= lv; k++) { g.beginPath(); var u = clamp(go * lv - (k - 1), 0, 1), H0 = hE * Math.pow((k - 1) / lv, 0.9), H1 = hE * Math.pow(k / lv, 0.9), am = 2.4 * k / lv, am0 = 2.4 * (k - 1) / lv; if (u <= 0) break; for (i = 0; i < FAN[k].length; i++) { var a = FAN[k - 1][i >> 1], b = FAN[k][i], xa = x0 + a * (1 + 0.04 * hot[0] * (k - 1) / lv) + am0 * sin(T * 0.0007 + a * 0.03), xb = x0 + b * (1 + 0.04 * hot[0] * k / lv) + am * sin(T * 0.0007 + b * 0.03), ya = top + H0, yb = top + (k === lv ? H1 - FAN.tip[i] * hE * 0.11 : H1), ym = (ya + yb) / 2; if (u >= 1) { g.moveTo(xa, ya); g.bezierCurveTo(xa, ym, xb, ym, xb, yb); } else A.curve(g, function (t) { var v = 1 - t; q[0] = xa * (v * v * v + 3 * v * v * t) + xb * (3 * v * t * t + t * t * t); q[1] = ya * v * v * v + ym * 3 * v * t + yb * t * t * t; }, 8, 0, u); } A.ink(g, C.cream, (1 + (sm ? 2 : 4.6) * Math.pow(1 - (k - 1) / (lv - 1), 1.6)) * (1 + 0.3 * hot[0])); }
        }
        /* APIs and tech stack: it splits into a few cables. */
        x0 = ST[1].x; go = grow(1); if (go > 0) { var nc = 4, pl = sm ? 4 : 7, gp = sm ? 2.5 : 4; g.beginPath(); for (k = 0; k < nc; k++) for (i = 0; i < pl; i++) { var o = i - (pl - 1) / 2, X = ((k + 0.5) / nc - 0.5) * (cw - pl * gp) * (1.1 + 0.04 * hot[1]) + o * gp; A.curve(g, function (t) { q[0] = x0 + sway + lerp(o * 1.1, X, inout(t / 0.62)); q[1] = top + hE * t; }, 26, 0, go); } A.ink(g, C.mist, 1 + 0.4 * hot[1]); }
        /* Exposed credentials: one tight knot, and it is solid. */
        go = grow(2); if (go > 0) { g.save(); g.beginPath(); g.rect(ST[2].x - 120, top - 2, 240, (hE + 4) * go); g.clip(); g.translate(ST[2].x + sway, top + hE / 2); g.fillStyle = C.cream; g.fill(KN.all); KN.over.forEach(function (o) { g.fillStyle = C.night; g.fill(o[0]); g.fillStyle = C.cream; g.fill(o[1]); }); g.restore(); }
        /* Exposed services: a plug, live, with nothing on the other end. */
        x0 = ST[3].x + sway; go = grow(3); if (go > 0) {
          var z = sm ? 0.55 : 1, r1 = 44 * z, hb = hE * 0.5, hn = hE * 0.26, hp = hE - hb - hn, sp = sm ? 3 : 4, lim = hE * go; g.beginPath();
          for (var Y = 0; Y <= hn + hb; Y += sp) { if (Y > lim) break; var rr = Y < hn ? (5 + Y / hn * 5) * z : lerp(11 * z, r1, sin(clamp((Y - hn) / (hb * 0.36), 0, 1) * PI / 2)), gr = step(lim - Y, 0, 14); seg(g, x0 - rr * gr, top + Y, x0 + rr * gr, top + Y); } A.ink(g, C.mist, 1 + 0.4 * hot[3]);
          var pr = clamp((lim - hn - hb) / hp, 0, 1); if (pr > 0) { g.beginPath(); [-1, 1].forEach(function (d) { var a = x0 + d * r1 * 0.5 - 6 * z, b = top + hn + hb + 0.5, e = hp * pr; g.moveTo(a, b); g.lineTo(a, b + e); g.lineTo(a + 12 * z, b + e); g.lineTo(a + 12 * z, b); if (!sm) { var u = 2.8 * step(pr, 0.7, 1); g.moveTo(a + 6 + u, b + hp * 0.66); g.arc(a + 6, b + hp * 0.66, u, 0, 7); } }); A.ink(g, C.cream, 1.6 + hot[3]); }
        }
      }
    };
  });

  /* 2. How a scan runs. An orb web off the side of the page. A crawler walks
     its one long spiral outward, the thread behind it stays bright, and the
     cells it has been to are read. The pointer plucks it. */
  KG.scene('.sx-crawl', function (s) {
    var hx, hy, M, U, N, X, Y, BX, BY, SN, DX, DY, len, LJ, FR, AN, FL, sm, li, hot = [0, 0, 0, 0, 0], PL = [], lx = 0, ly = 0, was = 0;
    function ctl(n) { var a = X[n], b = Y[n], c = X[n + 1], d = Y[n + 1], mx = (a + c) / 2, my = (b + d) / 2, l = Math.sqrt((a - c) * (a - c) + (b - d) * (b - d)); q[0] = mx + (hx - mx) * 0.032 * SN[n]; q[1] = my + (hy - my) * 0.032 * SN[n] + l * 0.02; }
    /* The thread from crossing n0 to n1, both with a fraction. */
    function thread(g, n0, n1) {
      n0 = clamp(n0, 0, N - 1); n1 = clamp(n1, 0, N - 1); if (n1 - n0 < 0.0005) return;
      var i = Math.floor(n0), first = true;
      for (; i < n1 && i < N - 1; i++) { var a = Math.max(0, n0 - i), b = Math.min(1, n1 - i); ctl(i); var c = q[0], d = q[1], x0 = X[i], y0 = Y[i], x1 = X[i + 1], y1 = Y[i + 1]; if (a > 0 || b < 1) { var P0 = bz(x0, c, x1, a), Q0 = bz(y0, d, y1, a), P1 = bz(x0, c, x1, b), Q1 = bz(y0, d, y1, b), m = (a + b) / 2, Pm = bz(x0, c, x1, m), Qm = bz(y0, d, y1, m); x0 = P0; y0 = Q0; x1 = P1; y1 = Q1; c = 2 * Pm - (P0 + P1) / 2; d = 2 * Qm - (Q0 + Q1) / 2; } if (first) g.moveTo(x0, y0); first = false; g.quadraticCurveTo(c, d, x1, y1); }
    }
    function bz(a, b, c, t) { return (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c; }
    function find(d) { var a = 0, b = N - 1, m; if (d <= 0) return 0; if (d >= len[b]) return b; while (b - a > 1) { m = (a + b) >> 1; if (len[m] <= d) a = m; else b = m; } return a + (d - len[a]) / (len[b] - len[a]); }
    return {
      settle: 4200, live: true,
      build: function () {
        var b = s.box('.sx-art'), r = KG.rng(77), i, j, k; li = boxes(s, '.sx-rows li'); sm = s.W < 1001; var x0 = sm ? -10 : b.x + 6, w = s.W - x0, y0 = sm ? b.y : 40, y1 = sm ? b.b : b.b - 10; M = s.W < 761 ? 30 : 38;
        hx = sm ? s.W * 0.56 : x0 + Math.min(w * 0.56, 640); hy = lerp(y0, y1, 0.46); var l = hx - x0, up = hy - y0, dn = y1 - hy, rt = Math.min(s.W - hx + 190, 900);
        FR = [[rt, -up * 0.62], [rt * 0.3, -up * 0.99], [-l * 0.5, -up * 0.9], [-l * 0.97, -up * 0.2], [-l * 0.84, dn * 0.6], [-l * 0.16, dn * 0.97], [rt * 0.62, dn * 0.93], [rt * 1.04, dn * 0.3]];
        /* Uneven spokes, each as long as the frame allows. */
        DX = []; DY = []; LJ = []; var a = 0, an = []; for (j = 0; j < M; j++) { a += 0.72 + 0.56 * r(); an.push(a); } for (j = 0; j < M; j++) { var t = an[j] / a * TAU, c = cos(t), d = sin(t), best = 1e9; for (i = 0; i < FR.length; i++) { var P = FR[i], Q = FR[(i + 1) % FR.length], ex = Q[0] - P[0], ey = Q[1] - P[1], den = c * ey - d * ex, u = (P[0] * ey - P[1] * ex) / den, v = (P[0] * d - P[1] * c) / den; if (u > 0 && v >= 0 && v <= 1 && u < best) best = u * (1 - 0.1 * sin(PI * v)); } DX.push(c); DY.push(d); LJ.push(best); }
        AN = (sm ? [3, 4] : [1, 2]).map(function (i) { var a = Math.atan2(FR[i][1], FR[i][0]), b = 0; DX.forEach(function (c, j) { if (c * cos(a) + DY[j] * sin(a) > DX[b] * cos(a) + DY[b] * sin(a)) b = j; }); return b; });
        U = Math.round(Math.min(l, 460) / (s.W < 761 ? 7.6 : 9.6)); N = U * M + 1; BX = new Float32Array(N); BY = new Float32Array(N); X = new Float32Array(N); Y = new Float32Array(N); SN = new Float32Array(N); len = new Float32Array(N); var mean = 0; LJ.forEach(function (v) { mean += v / M; });
        for (i = 0; i < N; i++) { j = i % M; u = 0.055 + 0.885 * i / (N - 1); var rad = lerp(mean * 0.92 * u, LJ[j] * u, step(u, 0, 0.75)) + (r() - 0.5) * 3 + 2.2 * sin(i * 0.013 + j); BX[i] = hx + DX[j] * rad; BY[i] = hy + DY[j] * rad; SN[i] = 0.6 + r() * 1.1; if (i) len[i] = len[i - 1] + sqrt((BX[i] - BX[i - 1]) * (BX[i] - BX[i - 1]) + (BY[i] - BY[i - 1]) * (BY[i] - BY[i - 1])); }
        /* What is caught in it: cells three rings deep. */
        FL = []; for (i = 0; i < 400 && FL.length < (s.W < 761 ? 12 : 19); i++) { k = Math.floor(lerp(0.2, 0.96, sqrt(r())) * U); j = Math.floor(r() * M); n = k * M + j; if (n + 3 * M + 1 >= N) continue; var ok = BX[n] < s.W - 30; FL.forEach(function (f) { var x = BX[f.n] - BX[n], y = BY[f.n] - BY[n]; if (x * x + y * y < 92 * 92 * (sm ? 0.4 : 1)) ok = false; }); if (ok) FL.push({ n: n, d: 2 + Math.floor(r() * 2) }); var n; }
        PL = [];
      },
      draw: function (g, T, p) {
        var i, j, k, n, lay = inout(T / 3400) * (N - 1), sp = T * 0.14, tot = len[N - 1], tr = tot * 0.4, h0 = mod(tot * 0.5 + sp, tot + tr), head = find(h0), tail = find(h0 - tr * ease((T - 1500) / 2400)), seen = step(T, 2200, 3600);
        for (k = 0; k < 5; k++) { var to = p.on > 0.2 && p.mx > li[k].x - 20 && p.mx < li[k].r + 20 && p.my > li[k].y - 12 && p.my < li[k].b + 12 ? 1 : 0; hot[k] += (to - hot[k]) * 0.06; }
        /* A pluck wherever the pointer has come far enough. */
        var dx = p.mx - lx, dy = p.my - ly; if (p.on > 0.3 && p.mx > hx - LJ[0] * 1.3 && (dx * dx + dy * dy > 120 * 120)) { if (T - was > 260) { PL.push({ x: p.mx, y: p.my, t: T }); was = T; if (PL.length > 5) PL.shift(); } lx = p.mx; ly = p.my; }
        PL = PL.filter(function (l) { return T - l.t < 3200; });
        for (i = 0; i < N; i++) { var u = i / N, x = BX[i], y = BY[i], w = sin(PI * u) * 2.4; x += w * sin(T * 0.0005 + y * 0.006); y += w * cos(T * 0.0004 + x * 0.005); X[i] = x; Y[i] = y; }
        for (k = 0; k < PL.length; k++) { var l = PL[k], age = T - l.t, fr = age * 0.34, am = 11 * step(age, 0, 180) * Math.pow(1 - age / 3200, 2); for (i = 0; i < N; i++) { x = BX[i] - l.x; y = BY[i] - l.y; var d = sqrt(x * x + y * y) + 1, e = (d - fr) / 60; if (e > 2.6 || e < -2.6) continue; e = am * Math.exp(-e * e) * cos(e * 2.4) * step(i, 0, M * 2) / d; X[i] += x * e; Y[i] += y * e; } }
        /* Spokes, frame and the lines that hold it. */
        g.beginPath(); for (j = 0; j < M; j++) { var go = inout((T - j * 22) / 900), st = Math.min(N - 1, (U - 1) * M + j); if (go <= 0) continue; g.moveTo(hx + DX[j] * 5, hy + DY[j] * 5); var LX = hx + DX[j] * LJ[j], LY = hy + DY[j] * LJ[j]; if (go < 1) g.lineTo(lerp(hx, LX, go), lerp(hy, LY, go)); else { for (k = j + M; k < N; k += M * 3) g.lineTo(X[k], Y[k]); g.lineTo(LX, LY); } } A.ink(g, C.stone);
        go = inout((T - 300) / 1400); g.beginPath(); for (j = 0; j < M; j++) { k = (j + 1) % M; var a = hx + DX[j] * LJ[j], b = hy + DY[j] * LJ[j]; seg(g, a, b, lerp(a, hx + DX[k] * LJ[k], go), lerp(b, hy + DY[k] * LJ[k], go)); } A.ink(g, C.mist, 1.4);
        g.beginPath(); AN.forEach(function (j) { var m = LJ[j] * lerp(1, 1.8, go); seg(g, hx + DX[j] * LJ[j], hy + DY[j] * LJ[j], hx + DX[j] * m, hy + DY[j] * m); }); A.ink(g, C.stone);
        /* The hub. */
        g.beginPath(); for (k = 0; k < 4; k++) A.ring(g, hx, hy, (4 + k * 4) * go); A.ink(g, C.mist);
        /* The spiral, then what has been walked. */
        g.beginPath(); thread(g, 0, lay); A.ink(g, C.smoke);
        head = Math.min(head, lay); if (tail < head) { var m1 = find(h0 - tr * 0.55 * ease((T - 1500) / 2400)), m2 = find(h0 - 1500 * ease((T - 1500) / 1200)); g.beginPath(); thread(g, tail, Math.min(m1, head)); A.ink(g, C.stone); g.beginPath(); thread(g, Math.min(m1, head), head); A.ink(g, C.mist, 1.1); g.beginPath(); thread(g, Math.min(m2, head), head); A.ink(g, C.cream, 1.8); }
        for (k = 0; k < 5; k++) if (hot[k] > 0.01) { g.beginPath(); thread(g, k / 5 * (N - 1), Math.min(lay, (k + 1) / 5 * (N - 1))); A.ink(g, C.cream, 1.7 * hot[k]); }
        /* Cells. */
        g.beginPath(); FL.forEach(function (f) { var a = f.n, b = f.n + f.d * M, dn = ease((h0 - len[b + 1]) / 420) * (1 - ease((h0 - tr - len[a]) / 420)) * step(T, 1800, 3200), nl = f.d * 5; if (dn <= 0.001) return; for (i = 1; i < nl; i++) { var u = i / 5, c = a + Math.floor(u) * M, d = Math.min(c + M, N - 2), v = u - Math.floor(u), x0 = lerp(X[c], X[d], v), y0 = lerp(Y[c], Y[d], v), x1 = lerp(X[c + 1], X[d + 1], v), y1 = lerp(Y[c + 1], Y[d + 1], v); seg(g, x0, y0, lerp(x0, x1, dn), lerp(y0, y1, dn)); } }); A.ink(g, C.cream);
        g.beginPath(); FL.forEach(function (f) { var c = f.n + M * (f.d >> 1), a = (X[c] + X[c + 1] + X[c + M] + X[c + M + 1]) / 4, b = (Y[c] + Y[c + 1] + Y[c + M] + Y[c + M + 1]) / 4, e = step(lay, f.n, f.n + M * 4) * 2.4; if (e > 0) { g.moveTo(a + e, b); g.arc(a, b, e, 0, 7); } }); g.fillStyle = C.cream; g.fill();
        /* The crawler. */
        var big = seen * step(h0, 0, 900) * (1 - step(h0, tot - 900, tot)); if (big > 0.01) {
          i = Math.min(Math.floor(head), N - 2); ctl(i); var f = head - i, hxx = bz(X[i], q[0], X[i + 1], f), hyy = bz(Y[i], q[1], Y[i + 1], f), ta = Math.atan2(lerp(q[1] - Y[i], Y[i + 1] - q[1], f), lerp(q[0] - X[i], X[i + 1] - q[0], f)), ca = cos(ta) * big, sa = sin(ta) * big;
          function L(a, b) { return [hxx + ca * a - sa * b, hyy + sa * a + ca * b]; }
          g.beginPath(); for (k = 0; k < 4; k++) for (j = -1; j < 2; j += 2) { var fx = [17, 8, -7, -18][k] + 3.4 * sin(h0 * 0.11 + k * PI + (j > 0 ? PI : 0) + k), P0 = L(2 - k * 1.4, 0), P1 = L(fx * 0.55, j * (12 + (k % 3 ? 2 : 0))), P2 = L(fx, j * (17 + (k % 3 ? 2 : -1))); g.moveTo(P0[0], P0[1]); g.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); } A.ink(g, C.cream, 1.2);
          var Pb = L(-5, 0), Ph = L(4, 0); A.dot(g, Pb[0], Pb[1], 6.4 * big); A.dot(g, Ph[0], Ph[1], 4 * big);
        }
      }
    };
  });

  /* 3. Sorted by proof. One disc, three times, each as solid as what is known:
     proven is solid, a lead is lines, an observation is points. */
  KG.scene('.sx-proof', function (s) {
    var D, R, PT, sm, gap;
    return {
      settle: 2600, live: true,
      build: function () {
        var f = s.box('.sx-field'), li = boxes(s, '.sx-cols li'), r = KG.rng(5), i; sm = s.W < 761; gap = sm ? 5.2 : clamp(s.W / 260, 5.8, 7.6);
        var S = li[1].x - li[0].x; R = S * 0.49; var off = s.W < 1001 ? S * 0.45 : clamp(s.W / 2 - li[1].x, S * 0.03, S * 0.4); D = li.map(function (b) { return [b.x + off, f.y + 46 + R]; });
        PT = []; var n = sm ? 260 : 420, ga = PI * (3 - sqrt(5)); for (i = 0; i < n; i++) { var a = i * ga, q0 = sqrt((i + 0.5) / n); PT.push(cos(a) * q0, sin(a) * q0, r()); }
      },
      draw: function (g, T, p) {
        var i, go = inout(T / 1500), d = D[0]; A.dot(g, d[0], d[1], R * go);
        /* Lines that do not quite fill it. The pointer thickens them. */
        d = D[1]; go = inout((T - 350) / 1700); var an = -0.94, c = cos(an), sn = sin(an), sh = mod(T * 0.0045, gap), o, rr = R, pu = (p.mx - d[0]) * c + (p.my - d[1]) * sn, pv = -(p.mx - d[0]) * sn + (p.my - d[1]) * c;
        g.beginPath(); for (o = -Math.ceil(rr / gap) * gap + sh; o < rr; o += gap) { if (o <= -rr) continue; var h = sqrt(rr * rr - o * o) * go, near = p.on * bell(o - pv, rr * 0.34), n = near > 0.01 ? 30 : 1, k; function w(u) { return 0.55 + near * (gap * 0.43 - 0.55) * bell(u - pu, rr * 0.42); } for (k = 0; k <= n; k++) { var u = lerp(-h, h, k / n), v = o - w(u); if (k) g.lineTo(d[0] + c * u - sn * v, d[1] + sn * u + c * v); else g.moveTo(d[0] + c * u - sn * v, d[1] + sn * u + c * v); } for (k = n; k >= 0; k--) { u = lerp(-h, h, k / n); v = o + w(u); g.lineTo(d[0] + c * u - sn * v, d[1] + sn * u + c * v); } g.closePath(); } g.fillStyle = C.cream; g.fill();
        /* Points, breathing. */
        d = D[2]; g.beginPath(); for (i = 0; i < PT.length; i += 3) { var e = ease((T - 700 - sqrt(PT[i] * PT[i] + PT[i + 1] * PT[i + 1]) * 1100) / 500), x = d[0] + PT[i] * R * 0.99, y = d[1] + PT[i + 1] * R * 0.99, z = e * (1.5 + 0.45 * sin(T * 0.0009 + PT[i] * 3 + PT[i + 1] * 2)); if (z < 0.05 || x > s.W + 4) continue; g.moveTo(x + z, y); g.arc(x, y, z, 0, 7); } g.fillStyle = C.cream; g.fill();
      }
    };
  });

  /* 4. Scope and limits. A wall of code nobody can see, and one torch. The
     light is four wedges, each a step brighter than the one around it, and
     every line shows only where a wedge crosses it. Every other line is not
     there at all until the light is on it. */
  KG.scene('.sx-limits', function (s) {
    var RW, x0, x1, y0, y1, ox, oy, sm, pit, far;
    return {
      settle: 2600, live: true,
      build: function () {
        var b = s.box('.sx-art'), r = KG.rng(9), y, x, ind = 0, k; sm = s.W < 1001; x0 = -20; x1 = sm ? s.W + 20 : b.r - 8; y0 = sm ? b.y : 64; y1 = sm ? b.b : b.b + 10; pit = s.W < 761 ? 4.5 : 6; RW = [];
        for (k = 0, y = y0 + pit / 2; y < y1; y += pit, k++) { var row = [y]; if (k % 2 || r() > 0.06) { if (r() > 0.7) ind = Math.floor(r() * 5); x = x0 - r() * 70 + ind * 22; var end = x1 - r() * (sm ? 0 : 46) - Math.pow(r(), 5) * (x1 - x0) * 0.6; while (x < end - 5) { var l = 12 + r() * r() * 110; row.push(x, Math.min(x + l, end)); x += l + 6 + (r() > 0.93 ? 34 * r() : 0); } } RW.push(row); }
        ox = s.W < 761 ? 40 : sm ? 58 : clamp(s.W * 0.07, 70, 120); oy = lerp(y0, y1, 0.64); far = x1 - x0 + 40;
      },
      draw: function (g, T, p) {
        var i, k, j, r, rest = -0.16 + 0.22 * sin(T * 0.00028 - 0.6), want = Math.atan2(p.my - oy, Math.max(60, p.mx - ox)), a = lerp(rest, clamp(want, -0.95, 0.62), p.on), go = inout((T - 300) / 1700), lens = s.W < 761 ? 22 : sm ? 31 : 37;
        g.beginPath(); for (i = 0; i < RW.length; i += 2) { r = RW[i]; for (j = 1; j < r.length; j += 2) seg(g, r[j], r[0], r[j + 1], r[0]); } A.ink(g, C.graphite, sm ? 1.6 : 2);
        /* The wedges share one point behind the lens, so the light leaves as wide as the glass. */
        var WD = [0.29, 0.21, 0.135, 0.066], ap = lens / Math.tan(WD[0]), ax = ox - cos(a) * ap, ay = oy - sin(a) * ap, TN = [C.smoke, C.stone, C.mist, C.cream], TH = [1.2, 1.6, 2.2, 3], RG = [1, 0.95, 0.88, 0.78], ca = cos(a), sa = sin(a);
        for (k = 0; k < 4; k++) {
          var hw = WD[k], reach = ap + far * 1.12 * RG[k] * go, cl = cos(a - hw), sl = sin(a - hw), cr = cos(a + hw), sr = sin(a + hw); g.beginPath(); if (go <= 0) break;
          for (i = 0; i < RW.length; i++) {
            r = RW[i]; var dy = r[0] - ay, lo = -1e9, hi = 1e9;
            if (sl > 1e-4) { if (dy < 0) continue; hi = Math.min(hi, dy * cl / sl); } else if (sl < -1e-4) lo = Math.max(lo, dy * cl / sl); else if (dy < 0) continue;
            if (sr > 1e-4) lo = Math.max(lo, dy * cr / sr); else if (sr < -1e-4) { if (dy > 0) continue; hi = Math.min(hi, dy * cr / sr); } else if (dy > 0) continue;
            var q2 = reach * reach - dy * dy; if (q2 <= 0) continue; q2 = sqrt(q2); hi = Math.min(hi, q2); lo = Math.max(lo, -q2);
            /* Nothing is lit behind the glass. */
            lo = Math.max(lo, (ap + (sm ? 7 : 12) - dy * sa) / ca); if (hi <= lo) continue; lo += ax; hi += ax;
            for (j = 1; j < r.length; j += 2) { var u = Math.max(lo, r[j]), v = Math.min(hi, r[j + 1]); if (v > u) seg(g, u, r[0], v, r[0]); }
          }
          A.ink(g, TN[k], TH[k] * (sm ? 0.8 : 1));
        }
        /* The torch. */
        var z = lens / 37; g.save(); g.translate(ox, oy); g.rotate(a); g.beginPath(); g.moveTo(0, -lens); g.lineTo(0, lens); g.lineTo(-30 * z, lens); g.lineTo(-64 * z, 21 * z); g.lineTo(-300, 21 * z); g.lineTo(-300, -21 * z); g.lineTo(-64 * z, -21 * z); g.lineTo(-30 * z, -lens); g.closePath(); g.fillStyle = C.night; g.lineWidth = sm ? 10 : 16; g.strokeStyle = C.night; g.stroke(); g.fillStyle = C.cream; g.fill(); g.fillStyle = C.night; g.fillRect(-30 * z - 1.5, -lens, 3, 2 * lens); g.restore();
      }
    };
  });
})();
