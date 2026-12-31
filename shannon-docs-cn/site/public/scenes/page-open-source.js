/* The Shannon OSS page's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }

  /* 1. Claude Shannon's idea. Pure noise comes in on the left. Each answer
     halves what is still unknown, until all the strokes stand in one wave. */
  KG.scene('.sx-what', function (s) {
    var W, cy, half, amp, thick, K, n, X, Y, H, PH, cut, AT, WD, ST = 3, m, S, M, B, TONE = [C.smoke, C.stone, C.mist, C.cream], SHARE = [0.36, 0.68, 0.9, 1], V = 0.02;
    return {
      settle: 4400, live: true,
      build: function () {
        var f = s.box('.sx-field'), r = KG.rng(1948), i, k; W = s.W; cy = f.y + f.h * 0.5; half = f.h / 2 - (s.small ? 30 : 44); amp = half * 0.5; thick = half * 0.17; K = TAU / Math.max(W * 0.62, 420);
        n = Math.round(clamp(W * half / 64, 900, 8200)); X = new Float32Array(n); Y = new Float32Array(n); H = new Float32Array(n); PH = new Float32Array(n);
        for (i = 0; i < n; i++) { X[i] = r() * (W + 60); Y[i] = r() * 2 - 1; H[i] = half * (0.02 + 0.2 * r() * r()); PH[i] = r() * TAU; }
        cut = SHARE.map(function (u) { return Math.round(u * n); });
        AT = [0.2, 0.37, 0.51, 0.625, 0.72].map(function (u) { return u * W; }); WD = W * 0.026; m = Math.ceil((W + 80) / ST) + 2; S = new Float32Array(m); M = new Float32Array(m); B = new Float32Array(m);
      },
      draw: function (g, T, p) {
        var i, k, j, x, u, v = 0, go = AT.map(function (a, k) { return inout((T - 700 - k * 520) / 900); }), last = inout((T - 2900) / 1300), off = T * V;
        /* What is still unknown at each place, and where the signal is. */
        for (i = 0; i < m; i++) {
          x = i * ST - 40; u = 1; for (k = 0; k < 5; k++) u *= 1 - 0.5 * go[k] * step(x, AT[k] - WD, AT[k] + WD);
          u *= 1 - last * step(x, W * 0.74, W * 0.86); k = last * Math.pow(clamp((x - W * 0.3) / (W * 0.52), 0, 1), 1.6) * (3 - 2 * clamp((x - W * 0.3) / (W * 0.52), 0, 1)) / 1;
          if (p.on > 0.005) { v = p.on * bell(x - p.mx, W * 0.03 + 50); u *= 1 - 0.97 * v; k = Math.max(k, v * v * 0.8); }
          S[i] = u; B[i] = thick * k; M[i] = cy + amp * sin((x - off) * K) * Math.max(last * step(x, W * 0.08, W * 0.78), p.on > 0.005 ? v * 0.97 : 0);
        }
        for (k = 0, i = 0; k < 4; k++) {
          g.beginPath();
          for (; i < cut[k]; i++) {
            x = mod(X[i] + off, W + 60) - 30; v = (x + 40) / ST; j = v | 0; v -= j; u = S[j] + (S[j + 1] - S[j]) * v; var c = M[j] + (M[j + 1] - M[j]) * v, up = ease((T - PH[i] * 130) / 700), h = (H[i] * (0.12 + 0.88 * u) + thick * 0.62 * (1 - u) * (1 - u)) * up;
            c += (Y[i] + 0.035 * sin(T * 0.0007 + PH[i])) * u * (half - H[i]); g.moveTo(x, c - h); g.lineTo(x, c + h);
          }
          A.ink(g, TONE[k], 1);
        }
        /* The signal, solid once nothing is left to guess. */
        g.beginPath(); for (i = 0; i < m; i++) { x = i * ST - 40; g.lineTo(x, M[i] - B[i]); } for (i = m - 1; i >= 0; i--) g.lineTo(i * ST - 40, M[i] + B[i]);
        g.closePath(); g.fillStyle = C.cream; g.fill();
      }
    };
  });

  /* 2. The rail yard. Every build rolls along the main line. The one with a
     proven exploit is turned at the switch, stops at the end of the siding, and
     rolls back the way it came. The rest run through to release. */
  KG.scene('.sx-ci', function (s) {
    var W, f, li, D = 21, YAW = 0.235, PIT = 0.5, ZM = -1.75, F, cx, cy, yaw0, N, XA, XB, XE, L0, R0, WG, V, GAP, P, hot = 0, G = 0.46, LEN = 1.6, o = [0, 0, 1], cY, sY, cX, sX, ex, ey, ez;
    function aim(yaw, pit) { cY = cos(yaw); sY = sin(yaw); cX = cos(pit); sX = sin(pit); ex = -D * sY * cX; ey = D * sX; ez = D * cY * cX; }
    function at(x, y, z) { x -= ex; y -= ey; z -= ez; var d = sY * cX * x - sX * y - cY * cX * z; o[0] = cx + F * (cY * x + sY * z) / d; o[1] = cy - F * (sY * sX * x + cX * y - cY * sX * z) / d; o[2] = F / d; return o; }
    /* The place on track z that stands at screen x. */
    function under(sx, z) { var a = sx - cx, Z = z - ez; return ex + (F * sY * Z - a * (sX * ey - cY * cX * Z)) / (a * sY * cX - F * cY); }
    function lineTo(g, x, y, z, m) { at(x, y, z); if (m) g.moveTo(o[0], o[1]); else g.lineTo(o[0], o[1]); }
    function turn(x) { var u = clamp((x - XA) / (XB - XA), 0, 1); return ZM * (1 - u * u * (3 - 2 * u)); }
    function wagon(g, x, zf, solid, up) {
      var z = zf(x), a = Math.atan2(zf(x + 0.4) - zf(x - 0.4), 0.8), hx = cos(a), hz = sin(a), l = LEN / 2 - 0.1, w = 0.33, b = 0.12, t = 0.78, q = [], i;
      function pt(u, v, y) { at(x + hx * u * l - hz * v * w, y, z + hz * u * l + hx * v * w); return [o[0], o[1]]; }
      function face(A, B, C2, D2, fill) { g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C2[0], C2[1]); g.lineTo(D2[0], D2[1]); g.closePath(); g.fillStyle = fill; g.fill(); }
      if (solid === 2) { l = 0.11; w = 0.5; b = 0; t = 0.5 * up; }
      var T0 = pt(-1, 1, t), T1 = pt(1, 1, t), T2 = pt(1, -1, t), T3 = pt(-1, -1, t), B0 = pt(-1, 1, b), B1 = pt(1, 1, b), B3 = pt(-1, -1, b);
      if (solid) { face(T0, T1, T2, T3, C.cream); face(T0, T1, B1, B0, C.stone); face(T0, T3, B3, B0, C.mist); return; }
      face(T0, T1, T2, T3, C.night); face(T0, T1, B1, B0, C.night); face(T0, T3, B3, B0, C.night);
      g.beginPath(); for (i = 1; i < 6; i++) { var k = i / 6; seg(g, lerp(T0[0], T3[0], k), lerp(T0[1], T3[1], k), lerp(T1[0], T2[0], k), lerp(T1[1], T2[1], k)); } A.ink(g, C.mist);
      g.beginPath(); for (i = 1; i < 14; i++) { k = i / 14; seg(g, lerp(T0[0], T1[0], k), lerp(T0[1], T1[1], k), lerp(B0[0], B1[0], k), lerp(B0[1], B1[1], k)); } A.ink(g, C.smoke);
      g.beginPath(); g.moveTo(T0[0], T0[1]); [T1, T2, T3, T0, B0, B1, T1].forEach(function (p) { g.lineTo(p[0], p[1]); }); g.moveTo(T3[0], T3[1]); g.lineTo(B3[0], B3[1]); g.lineTo(B0[0], B0[1]); A.ink(g, C.cream, 1.2);
    }
    function train(g, lead, zf, solid) { for (var i = 0; i < WG; i++) { var x = lead - LEN / 2 - i * LEN; if (x < L0 - 2 || x > R0 + 2) continue; wagon(g, x, zf, solid); } }
    function main() { return ZM; }
    function side() { return 0; }
    return {
      settle: 4600, live: true,
      build: function () {
        W = s.W; f = s.box('.sx-field'); li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); }); WG = s.small ? 2 : 3;
        F = Math.max(W * 0.046, s.small ? 50 : 52) * D; cx = W / 2; cy = 0; aim(YAW, PIT);
        var floor = f.b - 34, x = under(0, 0.5); at(x, 0, 0.5); cy = floor - o[1];
        for (N = 2; N < 90; N++) { x = ZM - N; at(under(W, x), 0, x); k = o[1]; if (k < f.y + 34) break; at(under(0, x), 0, x); i = o[1]; at(under(0, x - 1), 0, x - 1); if (i - o[1] < 5.2) break; }
        L0 = under(-30, ZM); R0 = under(W + 40, ZM); XE = under(W * (s.small ? 0.8 : 0.73), 0); XB = XE - 1.5 - WG * LEN; XA = XB - 5.6; V = 1.7 / 1000; GAP = WG * LEN + (s.small ? 4.2 : 6.2); P = 4 * GAP / V;
      },
      draw: function (g, T, p) {
        aim(YAW + p.x * 0.018, PIT + p.y * 0.016);
        var i, k, x, z, a, b, to = p.on > 0.2 && p.mx > li[2].x && p.mx < li[2].r && p.my > li[2].y - 30 && p.my < li[2].b ? 1 : 0, come = W * 1.1 / F * D * (1 - inout((T - 300) / 4000)); hot += (to - hot) * 0.07;
        function rails(z, x0, x1) { for (var k = -1; k < 2; k += 2) { lineTo(g, x0, 0, z + k * G / 2, 1); lineTo(g, x1, 0, z + k * G / 2); } }
        function reach(z) { return [under(-20, z), under(lerp(-20, W + 20, ease((T - 420 * Math.abs(sin(z * 5.1))) / 1500)), z)]; }
        function curve(lw, tone) { g.beginPath(); for (k = -1; k < 2; k += 2) for (i = 0; i <= 26; i++) { x = lerp(XA, Math.max(XA, Math.min(XB, reach(0)[1])), i / 26); lineTo(g, x, 0, turn(x) + k * G / 2, !i); } A.ink(g, tone, lw); }
        function ties(z, x1, zf) { var q0 = under(-20, z), n0 = Math.ceil(q0 / 0.3), i; for (i = n0; i * 0.3 < x1; i++) { x = i * 0.3; var zz = zf ? zf(x) : z; lineTo(g, x, 0, zz - G * 0.78, 1); lineTo(g, x, 0, zz + G * 0.78); } }
        /* Tracks, from far to near. */
        g.beginPath(); for (i = Math.min(7, N); i > 0; i--) ties(ZM - i, reach(ZM - i)[1]); A.ink(g, C.rule);
        g.beginPath(); ties(ZM, reach(ZM)[1]); ties(0, Math.min(reach(0)[1], XE)); A.ink(g, C.smoke);
        [[N, 9, C.smoke], [8, 1, C.stone]].forEach(function (q) { g.beginPath(); for (i = q[0]; i >= q[1]; i--) { a = reach(ZM - i); rails(ZM - i, a[0], a[1]); } A.ink(g, q[2]); });
        a = reach(ZM); g.beginPath(); rails(ZM, a[0], a[1]); A.ink(g, C.cream, 1.3);
        a = reach(0); g.beginPath(); rails(0, a[0], Math.min(a[1], XE)); A.ink(g, C.mist, 1.2);
        /* Where each train is. One in four is the one that gets turned. */
        var now = T - 4600 + 9 * P + (2 * GAP + XB + 0.6 - L0 + 1) / V, n = Math.floor(now * V / GAP), lead0 = L0 - 1, runs = [], S0 = XB + 0.2, S1 = XE - 0.5, t1 = (S0 - lead0) / V, td = 2 * (S1 - S0) / V, rest = 3000, sw = 0;
        for (k = n; k > n - 12; k--) { var age = now - k * GAP / V; if (mod(k, 4) === 2) { var y, zf = turn;
              if (age < t1) y = lead0 + V * age; else if (age < t1 + td) { z = (age - t1) / td; y = S0 + (S1 - S0) * (2 * z - z * z); } else { y = S1; z = age - t1 - td - rest; zf = side; if (z > 0) y -= z < 3000 ? V * z * z / 6000 : V * (z - 1500); }
              runs.push({ x: y, f: zf, hot: true }); sw = Math.max(sw, age < t1 + td ? step(y, XA - 5, XA - 1) * (1 - step(y - WG * LEN, XB - 1, XB + 1.5)) : 0); }
            else { y = lead0 + V * age; if (y - WG * LEN < R0) runs.push({ x: y, f: main }); } }
        curve(1.2 + 1.5 * sw + hot, C.cream);
        /* The end of the siding. */
        runs.sort(function (a, b) { return b.x - a.x; }); runs.forEach(function (q) { if (!q.hot) train(g, q.x - come, q.f, false); });
        b = step(reach(0)[1], XE - 0.5, XE + 5); if (b > 0.01) wagon(g, XE, side, 2, b);
        runs.forEach(function (q) { if (q.hot) train(g, q.x - come, q.f, true); });
      }
    };
  });

  /* 3. The river. Source code comes in broad, parts around an island, joins
     again, breaks over the rapids. Most of it sinks into the ground, and what
     is left runs on as one narrow stream. */
  KG.scene('.sx-river', function (s) {
    var W, a, li, side, BW, N, M, Y, U, TN, X, ST, EN, BS, PH, LIVE, LV, yA, yB, r0, r1, v1, yE, y0, TOP, RP, SC, RA, RX, RS, RC, CU, hot = [0, 0, 0, 0, 0, 0], ZO, CUT = 0.46, TONE = [C.smoke, C.stone, C.mist], Pd = 30;
    function keyed(y, K, V) { var i = 0; if (y <= K[0]) return V[0]; while (i < K.length - 1 && y > K[i + 1]) i++; if (i >= K.length - 1) return V[V.length - 1]; var u = (y - K[i]) / (K[i + 1] - K[i]); return lerp(V[i], V[i + 1], u * u * (3 - 2 * u)); }
    return {
      settle: 4400, live: true,
      build: function () {
        W = s.W; a = s.box('.sx-art'); li = [].map.call(s.host.querySelectorAll('.sx-rows li'), function (e) { return s.box(e); }); side = a.x > li[0].r; var ox = side ? li[0].r + 56 : 0, r = KG.rng(77), i, j, y, h = a.h; BW = W - ox;
        if (side) { y0 = 70; TOP = li[0].y - 40; yA = li[0].y + 6; yB = li[2].y + 8; r0 = li[3].y - 26; r1 = li[3].b + 16; v1 = li[5].y + 10; yE = s.H - 56; }
        else { y0 = a.y; TOP = a.y + h * 0.3; yA = a.y + h * 0.28; yB = a.y + h * 0.53; r0 = a.y + h * 0.57; r1 = a.y + h * 0.69; v1 = a.y + h * 0.88; yE = a.b; }
        N = Math.round(clamp(BW / 6.4, 58, 190)); Y = []; for (y = y0; y < yE + 8; y += y < TOP + 20 ? 8 : y < r0 - 30 ? 14 : y < r1 + 40 ? 5.5 : 10) Y.push(y); M = Y.length;
        U = []; TN = []; PH = []; ST = []; EN = []; LIVE = []; LV = []; X = []; BS = []; RP = []; SC = clamp(BW / 820, 0.45, 1); RA = []; RX = []; CU = []; RS = new Float32Array(3 * M); RC = new Float32Array(3 * M);
        var K = [TOP - 40, (yA + yB) / 2 + 20, (r0 + r1) / 2 - 10, v1], L = [0.03, 0, 0.17, 0.12], R = [1.02, 1, 0.75, 0.77], D = (TOP - y0) * 0.92, sx = ox + BW * 0.37;
        for (j = 0; j < M; j++) RP.push(step(Y[j], r0 - 30, r0 + 24) * (1 - step(Y[j], r1 - 10, r1 + 60)));
        for (i = 0; i < N; i++) {
          var u = (i + 0.5 + (r() - 0.5) * 0.7) / N, live = false; U.push(u); TN.push(r() < 0.3 ? 0 : r() < 0.6 ? 1 : 2); PH.push(r() * TAU); if (u > 0.2 && i % Math.round(N / 11) === 3 && LV.length < 8) { live = true; LV.push(i); }
          LIVE.push(live); RA.push((2.5 + 8 * r() * r() + 2 * r()) * SC); var fw = 0.075 + 0.07 * r(), fx = new Float32Array(2 * M); for (j = 0; j < M; j++) { fx[j] = sin(Y[j] * fw + PH[i]); fx[M + j] = cos(Y[j] * fw + PH[i]); } RX.push(fx); CU.push([cos(u * 7), sin(u * 7), cos(PH[i] * 0.4 + u * 11), sin(PH[i] * 0.4 + u * 11), cos(u * 31), sin(u * 31)]); ST.push(r1 + (v1 - r1) * (0.02 + 0.42 * r())); EN.push(ST[i] + (v1 - r1) * (0.5 + 0.7 * r() * r())); var b = new Float32Array(M);
          for (j = 0; j < M; j++) {
            y = Y[j]; var l = keyed(y, K, L) * BW + ox, rr = keyed(y, K, R) * BW + ox, t = clamp((y - yA) / (yB - yA), 0, 1), w = BW * 0.125 * Math.pow(sin(PI * Math.pow(t, 0.74)), 1.9), c = lerp(l, rr, CUT) - w * 0.1, x = u < CUT ? lerp(l, c - w, u / CUT) : lerp(c + w, rr, (u - CUT) / (1 - CUT));
            if (live) { t = clamp((y - r1) / (yE - r1), 0, 1); var sl = (W + 90 - sx) * 2.7 * Math.pow(t, 1.7) / (yE - r1); x = lerp(x, sx + (W + 90 - sx) * Math.pow(t, 2.7) + (LV.length - 4.5) * (0.6 + 1.5 * SC) * Math.sqrt(1 + sl * sl), step(y, r1 - 30, r1 + (yE - r1) * (0.5 + 0.045 * LV.length))); }
            x += BW * 1.1 * Math.pow(1 - clamp((y - y0 - u * D) / (TOP - y0 + 60 - (side ? 0 : 0)), 0, 1), 2.4); b[j] = x;
          }
          BS.push(b); X.push(new Float32Array(M));
        }
        ZO = [[yA - 20, yB - 10, 0], [yA - 20, yB - 10, 1], [yB - 24, r0 + 4, 2], [r0 - 16, r1 + 14, 2], [r1 - 6, v1 + 4, 2], [v1 - 30, yE + 9, 3]];
      },
      draw: function (g, T, p) {
        var i, j, k, y, t, on = p.on, front = lerp(y0, yE + 120, inout(T / 3600));
        function at(i, y) { var lo = idx(y), hi = lo + 1, b = X[i]; return b[lo] + (b[hi] - b[lo]) * clamp((y - Y[lo]) / (Y[hi] - Y[lo]), 0, 1); }
        function idx(y) { var lo = 0, hi = M - 1; while (hi - lo > 1) { var m = lo + hi >> 1; if (Y[m] <= y) lo = m; else hi = m; } return lo; }
        function run(i, a, b) { if (b <= a) return; var q = X[i], j = idx(a), e = idx(b); g.moveTo(q[j] + (q[j + 1] - q[j]) * clamp((a - Y[j]) / (Y[j + 1] - Y[j]), 0, 1), a); for (j++; j <= e; j++) g.lineTo(q[j], Y[j]); g.lineTo(q[e] + (q[e + 1] - q[e]) * clamp((b - Y[e]) / (Y[e + 1] - Y[e]), 0, 1), b); }
        var s1 = sin(T * 0.0021), c1 = cos(T * 0.0021);
        for (j = 0; j < M; j++) { y = Y[j]; t = y * 0.011 - T * 0.00042; RS[j] = sin(t); RC[j] = cos(t); t = y * 0.023 - T * 0.0007; RS[M + j] = sin(t); RC[M + j] = cos(t); t = y * 0.057 - T * 0.0013; RS[2 * M + j] = sin(t); RC[2 * M + j] = cos(t); }
        for (i = 0; i < N; i++) {
          var b = BS[i], o = X[i];
          for (j = 0; j < M; j++) {
            y = Y[j]; var x = b[j], q = RP[j], live = (LIVE[i] ? 1 - 0.7 * step(y, r1, v1) : 1) * SC;
            x += live * (6 * (RS[j] * CU[i][0] + RC[j] * CU[i][1]) + 3.5 * (RS[M + j] * CU[i][2] + RC[M + j] * CU[i][3]));
            if (q > 0.001) x += q * RA[i] * (RX[i][j] * c1 - RX[i][M + j] * s1 + 0.8 * (RS[2 * M + j] * CU[i][4] + RC[2 * M + j] * CU[i][5]));
            if (on > 0.005) { var d = (x - p.mx) / 62, e = (y - p.my) / (y > p.my ? 150 : 60); t = d * d + e * e; if (t < 9) x += on * 46 * d * Math.exp(-t); }
            o[j] = x;
          }
        }
        /* The water. Lines that do not survive end where they start to sink. */
        for (k = 0; k < 3; k++) { g.beginPath(); for (i = 0; i < N; i++) if (TN[i] === k) run(i, y0, Math.min(LIVE[i] ? v1 : ST[i], front - 90 * (PH[i] / TAU))); A.ink(g, TONE[k]); }
        /* Sinking: each dash shrinks to nothing on its way down. */
        for (k = 0; k < 3; k++) { g.beginPath(); for (i = 0; i < N; i++) if (TN[i] === k && !LIVE[i]) { var len = EN[i] - ST[i]; for (j = -1; j * Pd < len; j++) { y = j * Pd + mod(T * 0.011 + PH[i] * 5, Pd); t = clamp(y / len, 0, 1); var h = Pd * Math.pow(1 - t, 1.5), y1 = ST[i] + Math.max(0, y), y2 = ST[i] + y + h; y2 = Math.min(y2, front - 90 * (PH[i] / TAU)); if (h > 0.2 && y2 > y1) seg(g, at(i, y1), y1, at(i, y2), y2); } } A.ink(g, TONE[k]); }
        /* Light on the moving water. */
        g.beginPath(); for (i = 0; i < N; i++) { var end = LIVE[i] ? v1 : ST[i], span = end - y0 + 260; for (k = 0; k < 2; k++) { y = y0 - 130 + mod(T * (0.038 + 0.02 * sin(PH[i])) + PH[i] * 211 + k * span / 2, span); h = 34 + 30 * sin(PH[i] * 3 + k); run(i, Math.max(y0, y - h), Math.min(y + h, end, front - 90 * (PH[i] / TAU))); } } A.ink(g, C.cream);
        /* White water. */
        g.beginPath(); for (i = 0; i < N; i++) for (k = 0; k < 2; k++) { t = mod(T * 0.00022 + PH[i] + k * 0.53, 1); y = lerp(r0 - 20, r1 + 24, mod(PH[i] * 37 + k * 0.5 + T * 0.00003, 1)); h = 15 * sin(PI * t) * sin(PI * t) * bell(y - (r0 + r1) / 2, (r1 - r0) * 0.42); if (h > 0.4) run(i, y - h, Math.min(y + h, front - 90)); } A.ink(g, C.cream, 1.6);
        /* What is left. */
        LV.forEach(function (i) { var a0 = r1 - 30, pts = [], z; g.beginPath(); for (j = 0; j < M; j++) if (Y[j] > a0 && Y[j] < front) { y = Y[j]; z = 0.2 + (0.35 + 0.9 * SC) * step(y, a0, v1); t = j ? X[i][j] - X[i][j - 1] : 0; var n = Y[j] - Y[Math.max(0, j - 1)] || 1, m = Math.sqrt(n * n + t * t); pts.push([X[i][j], y, n / m * z, -t / m * z]); } if (pts.length < 2) return; pts.forEach(function (q, k) { if (k) g.lineTo(q[0] + q[2], q[1] + q[3]); else g.moveTo(q[0] + q[2], q[1] + q[3]); }); for (k = pts.length - 1; k >= 0; k--) g.lineTo(pts[k][0] - pts[k][2], pts[k][1] - pts[k][3]); g.closePath(); g.fillStyle = C.cream; g.fill(); });
        /* The stretch that belongs to the step under the pointer. */
        for (k = 0; k < 6; k++) { var b2 = li[k], to = side && on > 0.2 && p.mx < b2.r + 20 && p.mx > b2.x - 30 && p.my > b2.y - 10 && p.my < b2.b + 10 ? 1 : 0; hot[k] += (to - hot[k]) * 0.07; if (hot[k] < 0.01) continue; var zo = ZO[k]; g.beginPath();
          for (i = 0; i < N; i++) { if (zo[2] < 2 && (U[i] < CUT ? 0 : 1) !== zo[2] || zo[2] === 3 && !LIVE[i]) continue; var wd = (zo[1] - zo[0]) * 0.42; t = wd * (PH[i] / TAU); run(i, zo[0] + t, Math.min(zo[1] - wd + t, LIVE[i] ? yE + 9 : ST[i] + 4)); } A.ink(g, C.cream, (k === 5 ? 3 : 1.5) * hot[k]); }
      }
    };
  });

  /* 4. The sandbox, raked. Every groove stops short of the stones and runs
     around them instead. The stones are the systems you must not touch. */
  KG.scene('.sx-safety', function (s) {
    var W, f, yh, hc, F, G, STN, SET, ROCK, LINES, RINGS, GAPR = 1.04, o = [0, 0, 1], M = 64, XX = new Float32Array(400), YY = new Float32Array(400), WW = new Float32Array(400);
    function put(sx, X, Y, Z) { var k = F / Z; o[0] = sx + X * k; o[1] = yh + (hc - Y * 0.92) * k; o[2] = k; }
    function rim(q, a) { return 1 + q.e * cos(2 * (a - q.t)) + q.e * 0.4 * cos(3 * a + q.t * 2); }
    /* How far outside the outer ring of the nearest stone, on the ground. */
    function clear(x, Z) { for (var i = 0, b = 1e9; i < STN.length; i++) { var q = STN[i], dx = (x - q.x) * Z / F, dz = Z - q.Z; b = Math.min(b, Math.sqrt(dx * dx + dz * dz) - q.R * rim(q, Math.atan2(dz, dx)) - (q.rings + 0.55) * G * GAPR - 8); } return b; }
    function outside(x, Z) { return clear(x, Z) >= 0; }
    return {
      settle: 4200, live: true,
      build: function () {
        W = s.W; f = s.box('.sx-field'); var r = KG.rng(44), y0 = f.y + (s.small ? 26 : 34), y1 = f.b - (s.small ? 34 : 52), h = y1 - y0, i, j, k; yh = y0 - h * 1.05; hc = y1 - yh; F = hc * 1.7; SET = null; G = clamp(h * 0.0262, 9.5, 18);
        /* Where each group stands, the room it gets, its rings, and its stones: along, deep, wide, tall. */
        var P = s.small ? [[0.6, 0.6, 0.17, 6, [[-0.16, 0.1, 0.74, 1.5], [0.72, -0.2, 0.34, 0.6]]], [0.16, 0.2, 0.1, 5, [[0, 0, 0.82, 1.1]]]]
          : [[0.66, 0.6, 0.2, 9, [[-0.2, 0.1, 0.74, 1.5], [0.7, -0.22, 0.36, 0.62]]], [0.17, 0.7, 0.13, 8, [[0, 0, 0.86, 0.66]]], [0.4, 0.17, 0.12, 6, [[0, 0, 0.82, 1.3]]]], U = Math.min(h, W * 0.9);
        ROCK = []; STN = P.map(function (a, n) { var z = F * hc / (y0 + h * a[1] - yh), q = { x: a[0] * W, Z: z, R: U * a[2], e: 0.035 + 0.02 * r(), t: 0.5 * r(), rings: a[3], n: n };
          a[4].forEach(function (b) { var c = [], m = 8; for (i = 0; i < m; i++) c.push([(i + (r() - 0.5) * 0.55) / m * TAU, 0.82 + 0.34 * r(), r()]); ROCK.push({ x: q.x + b[0] * q.R * F / z, Z: q.Z + b[1] * q.R, R: b[2] * q.R, H: b[3] * q.R, c: c, lx: (r() - 0.5) * 0.5, n: n }); }); return q; });
        ROCK.sort(function (a, b) { return b.Z - a.Z; });
        /* A stone is an uneven block: eight corners, joined by slightly worn edges. */
        ROCK.forEach(function (q) { q.o = []; for (j = 0; j <= 64; j++) { var sx = 0, sz = 0, sh = 0; for (k = -1; k < 2; k++) { var t = ((j + k * 1.6) / 64 * 8 + 16) % 8, i0 = Math.floor(t), A0 = q.c[i0], B0 = q.c[(i0 + 1) % 8], v = t - i0; sx += lerp(A0[1] * cos(A0[0]), B0[1] * cos(B0[0]), v) / 3; sz += lerp(A0[1] * sin(A0[0]), B0[1] * sin(B0[0]), v) / 3; sh += lerp(A0[2], B0[2], v) / 3; } q.o.push([sx, sz, sh]); } });
        LINES = []; RINGS = []; var zf = F * hc / (y0 - yh), dz = G * F / hc, count = Math.floor((zf - F) / dz);
        for (i = 0; i <= count; i++) {
          var Z = F + i * dz, K = F / Z, y = yh + hc * K, was = false, x0 = -20, last = -20;
          for (var x = -20; x <= W + 30; x += 10) { var now = outside(x, Z); if (now !== was) { var a = last, b = x; for (j = 0; j < 12; j++) { var m = (a + b) / 2; if (outside(m, Z) === now) b = m; else a = m; } if (now) x0 = b; else LINES.push({ i: i, y: y, k: K, a: x0, b: a }); } was = now; last = x; }
          if (was) LINES.push({ i: i, y: y, k: K, a: x0, b: W + 20 });
        }
        STN.forEach(function (q) { for (k = 0; k <= q.rings; k++) { var L = { x: [], y: [], w: [], nx: [], ny: [], q: q, k: k }; for (j = 0; j <= M; j++) { var t = -PI * 0.5 + j / M * TAU, d = q.R * rim(q, t) + 8 + k * G * GAPR, A1 = cos(t), B1 = -0.6 * sin(t), l = Math.sqrt(A1 * A1 + B1 * B1); put(q.x, cos(t) * d, 0, q.Z + sin(t) * d); L.x.push(o[0]); L.y.push(o[1]); L.w.push(o[2] * (0.1 + 0.9 * Math.pow(0.5 + 0.5 * cos(t - 2.6), 1.5))); L.nx.push(A1 / l); L.ny.push(B1 / l); } RINGS.push(L); } });
      },
      draw: function (g, T, p) {
        var mx = p.mx, my = p.my, near = my > yh + 40 ? clear(mx, hc * F / (my - yh)) : 0, on = p.on * step(near, 0, 110), t1 = T * 0.00052, t2 = T * 0.00031, i, n, fat = G / 13.5;
        function light(x, y) { var l = 0.5 + 0.5 * sin(x * 0.0044 - y * 0.012 - t1 + 1.5 * sin(x * 0.0019 + y * 0.006 + t2)); return l * l * (3 - 2 * l); }
        /* The pointer rakes the sand aside a little and it settles back, but never
           inside the rings. */
        function bend(i, L) { var d = (YY[i] - my) / 56, e = (XX[i] - mx) / 90, k = d * d + e * e; if (k > 8) return; k = on * Math.exp(-k) * (L.a > -20 ? step(XX[i], L.a, L.a + 70) : 1) * (L.b < W + 20 ? 1 - step(XX[i], L.b - 70, L.b) : 1); YY[i] += 40 * d * k; XX[i] += 22 * e * k; WW[i] += 1.1 * k; }
        function path() { for (var i = 0; i < n; i++) if (i) g.lineTo(XX[i], YY[i]); else g.moveTo(XX[i], YY[i]); }
        function load(L, st) { n = 0; var x = L.A; while (x < L.B - 0.01 && n < 396) { XX[n] = x; YY[n] = L.y; n++; x = (Math.floor(x / st + 1e-6) + 1) * st; } XX[n] = L.B; YY[n] = L.y; n++; }
        /* Raked in passes of seven, there and back. */
        g.beginPath();
        LINES.forEach(function (L) { var ps = Math.floor(L.i / 7), u = inout((T - 110 * ps) / 2000); L.A = ps % 2 ? Math.max(L.a, lerp(W + 20, -20, u)) : L.a; L.B = ps % 2 ? L.b : Math.min(L.b, lerp(-20, W + 20, u)); L.near = on > 0.005 && Math.abs(L.y - my) < 160; if (L.B <= L.A) return; if (!L.near) return seg(g, L.A, L.y, L.B, L.y); load(L, 12); for (i = 0; i < n; i++) bend(i, L); path(); });
        var done = T > 900 + 10 * 90 + 320 + 1500; if (done) { if (!SET) { SET = new Path2D(); RINGS.forEach(function (L) { L.n = M + 1; for (i = 0; i <= M; i++) if (i) SET.lineTo(L.x[i], L.y[i]); else SET.moveTo(L.x[i], L.y[i]); }); } g.strokeStyle = C.smoke; g.lineWidth = 1; g.stroke(SET); }
        else RINGS.forEach(function (L) { var u = inout((T - 900 - L.k * 90 - L.q.n * 160) / 1500) * M, e = Math.floor(u); L.n = 0; if (u <= 0) return; n = 0; for (i = 0; i <= Math.min(M, e + 1); i++) { var v = i > u ? u - e : 1; XX[n] = v < 1 ? lerp(L.x[i - 1], L.x[i], v) : L.x[i]; YY[n] = v < 1 ? lerp(L.y[i - 1], L.y[i], v) : L.y[i]; n++; } L.n = n; path(); });
        A.ink(g, C.smoke);
        /* Light moving over the sand: the same grooves, swelling where it falls. */
        g.beginPath();
        LINES.forEach(function (L) {
          if (L.B <= L.A) return; load(L, L.near ? 12 : 56); var w;
          for (i = 0; i < n; i++) { WW[i] = 2.1 * fat * L.k * light(XX[i], L.y) * clamp((XX[i] - L.a) / 26 + 0.1, 0, 1) * clamp((L.b - XX[i]) / 26 + 0.1, 0, 1); if (L.near) bend(i, L); }
          for (i = 0; i < n; i++) { w = WW[i] / 2; if (i) g.lineTo(XX[i], YY[i] - w); else g.moveTo(XX[i], YY[i] - w); } for (i = n - 1; i >= 0; i--) g.lineTo(XX[i], YY[i] + WW[i] / 2);
        });
        g.fillStyle = C.mist; g.fill(); g.beginPath();
        RINGS.forEach(function (L) { n = L.n; if (n < 2) return; for (i = 0; i < n; i++) { XX[i] = L.x[i]; YY[i] = L.y[i]; WW[i] = 2.5 * fat * L.w[i] * (0.55 + 0.45 * light(XX[i], YY[i])) * clamp((n - 1 - i) / 6 + (n > M ? 1 : 0), 0, 1); } for (i = 0; i < n; i++) { var w = WW[i] / 2; if (i) g.lineTo(XX[i] + L.nx[i] * w, YY[i] + L.ny[i] * w); else g.moveTo(XX[i] + L.nx[i] * w, YY[i] + L.ny[i] * w); } for (i = n - 1; i >= 0; i--) g.lineTo(XX[i] - L.nx[i] * WW[i] / 2, YY[i] - L.ny[i] * WW[i] / 2); });
        g.fillStyle = C.cream; g.fill();
        /* The stones, cut in level slices. */
        ROCK.forEach(function (q) {
          var up = ease((T - q.n * 200) / 1400), m = Math.max(7, Math.round(q.H * F / q.Z / 6.5)), i, j; if (up < 0.01) return;
          if (up >= 1 && !q.path) q.path = []; var old = up >= 1 && q.path.length > m;
          for (i = 0; i <= m; i++) {
            if (old) { g.fillStyle = C.night; g.fill(q.path[i]); g.strokeStyle = i === m ? C.stone : C.smoke; g.lineWidth = 1; g.stroke(q.path[i]); continue; }
            var v = i / m, R = q.R * (0.25 + 0.75 * up) * (1 - 0.1 * v - 0.36 * Math.pow(v, 4)) * (1 + 0.035 * sin(v * 6 + q.lx * 9)), h = new Path2D();
            for (j = 0; j < 64; j++) { var c = q.o[j]; put(q.x, q.lx * q.R * v + c[0] * R, q.H * v * up * (1 - 0.34 * c[2] * v), q.Z + c[1] * R); if (j) h.lineTo(o[0], o[1]); else h.moveTo(o[0], o[1]); }
            h.closePath(); g.fillStyle = C.night; g.fill(h); g.strokeStyle = i === m ? C.stone : C.smoke; g.lineWidth = 1; g.stroke(h); if (up >= 1) q.path.push(h);
          }
        });
      }
    };
  });
})();
