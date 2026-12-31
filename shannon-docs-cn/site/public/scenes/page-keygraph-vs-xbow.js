/* The Keygraph vs XBOW page's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }

  /* 1. The iceberg. Above the water, the pentest: small, solid, what everyone
     sees. Under it the rest of the program, packed closer the deeper it goes,
     and too wide for the page. Each line of Keygraph's list is one layer. */
  KG.scene('.sx-sides', function (s) {
    var W, sm, cx, y0, D, R, Up, F, V, FC, LI, XL, hot, WL, x0, vx, vy, bandY;
    var TONE = [C.smoke, C.stone, C.mist, C.cream];
    return {
      settle: 4500, live: true,
      build: function () {
        var r = KG.rng(77), i, k, j, N = 9, pr = s.box('.sx-pair'), hd = s.box('.sx-head'), ar; W = s.W; sm = W < 1001;
        if (sm) { ar = s.box('.sx-art'); y0 = ar.y + ar.h * 0.26; D = ar.h * 0.72; R = Math.min(W * 0.56, D * 0.82); cx = W - R * 0.62; Up = ar.h * 0.2; x0 = -10; }
        else { y0 = (hd.b + pr.y) / 2 - 8; D = s.H - y0 - 56; R = clamp((W - pr.r - 40) / 1.46, 300, D * 0.86); cx = Math.max(pr.r + 44 + R, W - R * 0.62); Up = D * 0.27; }
        F = R * 5.2;
        LI = [].map.call(s.host.querySelectorAll('.sx-pair > *'), function (c) { return [].map.call(c.querySelectorAll('li'), function (e) { return s.box(e, 5); }); });
        /* Layers from the peak to the keel: height, radius, how uneven, drift. */
        var RG = [[1, 0, 0, -0.16], [0.52, 0.2, 0.24, -0.06], [0, 0.4, 0.12, 0], [-0.1, 0.76, 0.1, 0.02], [-0.27, 1, 0.07, 0], [-0.47, 0.92, 0.12, 0.03], [-0.68, 0.66, 0.16, 0.06], [-0.86, 0.36, 0.2, 0.09], [-1, 0, 0, 0.1]];
        V = []; RG.forEach(function (q, k) { for (i = 0; i < N; i++) { var a = (i + (k % 2) * 0.5 + (r() - 0.5) * 0.5) / N * TAU, rr = q[1] * R * (1 + (r() - 0.5) * 2 * q[2]), h = q[0] + (k === 2 || !q[1] ? 0 : (r() - 0.5) * (k === 1 ? 0.62 : 0.11)); V.push([cos(a) * rr + q[3] * R, q[0] > 0 ? h * Up : h * D, sin(a) * rr * 0.86]); } });
        var LT = [-0.52, 0.6, 0.6], yaw = 0.2, cY = cos(yaw), sY = sin(yaw); FC = [];
        function face(a, b, c, band, m) {
          var P = V[a], Q = V[b], S = V[c], ux = Q[0] - P[0], uy = Q[1] - P[1], uz = Q[2] - P[2], wx = S[0] - P[0], wy = S[1] - P[1], wz = S[2] - P[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.sqrt(nx * nx + ny * ny + nz * nz); if (l < 1) return;
          nx /= l; ny /= l; nz /= l; var mx = (P[0] + Q[0] + S[0]) / 3, mz = (P[2] + Q[2] + S[2]) / 3; if (nx * mx + nz * mz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          var rx = nx * cY + nz * sY, rz = nz * cY - nx * sY, L = clamp(0.5 + 0.5 * (rx * LT[0] + ny * LT[1] + rz * LT[2]) + (r() - 0.5) * 0.16, 0, 1), d = clamp(-(P[1] + Q[1] + S[1]) / 3 / D, 0, 1);
          /* Hatch lines run parallel to one side, from the corner across from it. */
          var O3 = [[a, b, c], [b, c, a], [c, a, b]], T3, t = 0; do { T3 = O3[(m + t) % 3]; } while (++t < 3 && Math.abs(V[T3[1]][1] - V[T3[2]][1]) < 0.3 * Math.abs(V[T3[1]][0] - V[T3[2]][0])); var A0 = V[T3[0]], B0 = V[T3[1]], C0 = V[T3[2]], ex = C0[0] - B0[0], ey = C0[1] - B0[1], len = Math.sqrt(ex * ex + ey * ey) || 1, hh = Math.abs((A0[0] - B0[0]) * ey - (A0[1] - B0[1]) * ex) / len;
          var gap = (sm ? 0.8 : 1) * (band < 2 ? lerp(4.6, 3, L) : Math.max(3.3 / (sm ? 0.8 : 1), lerp(10, 5.2, L) * lerp(1.15, 0.6, d)));
          FC.push({ a: T3[0], b: T3[1], c: T3[2], n: Math.max(2, Math.round(hh / gap)), L: L, d: d, band: band, z: mz * cY - mx * sY, tone: band < 2 ? C.mist : TONE[clamp(Math.floor(L * 2.4 + d * 1.5), 0, 3)], solid: band < 2 && L > 0.62, ph: r() * TAU });
        }
        for (k = 0; k < RG.length - 1; k++) for (i = 0; i < N; i++) { j = (i + 1) % N; var A1 = k * N + i, B1 = k * N + j, A2 = A1 + N, B2 = B1 + N; if (k % 2) { face(A1, A2, B1 , k, i + k); face(B1, A2, B2, k, i + k + 1); } else { face(A1, A2, B2, k, i + k); face(A1, B1, B2, k, i + k + 2); } }
        FC.sort(function (a, b) { return a.z - b.z; }); vx = new Float32Array(V.length); vy = new Float32Array(V.length); hot = hot || [0, 0, 0, 0, 0, 0]; bandY = RG.map(function (q) { return y0 - (q[0] > 0 ? q[0] * Up : q[0] * D); });
      },
      draw: function (g, T, p) {
        var yaw = 0.2 + 0.085 * sin(T * 0.00023) + p.x * 0.09 * p.on, cY = cos(yaw), sY = sin(yaw), bob = (sm ? 4 : 7) * sin(T * 0.00058), roll = 0.011 * sin(T * 0.00041 + 1), i, j, k, f, x, y, e, up = ease((T - 500) / 1500);
        for (i = 0; i < V.length; i++) { var q = V[i], X = q[0] * cY - q[2] * sY, Z = q[0] * sY + q[2] * cY, m = F / (F - Z), Y = q[1] > 0 ? q[1] * up : q[1]; X *= m; Y *= m; vx[i] = cx + X - Y * roll * -1; vy[i] = y0 + bob - Y + X * roll; }
        /* Which layer the pointer asks for: a line in a list, or the ice itself. */
        var ask = -1; if (p.on > 0.2) { LI[1].forEach(function (b, i) { if (p.mx > b.x && p.mx < b.r && p.my > b.y && p.my < b.b) ask = i; }); LI[0].forEach(function (b, i) { if (i < 3 && p.mx > b.x && p.mx < b.r && p.my > b.y && p.my < b.b) ask = 0; }); if (ask < 0 && Math.abs(p.mx - cx) < R) for (i = 0; i < 6; i++) if (p.my > bandY[i ? i + 1 : 0] && p.my < bandY[i === 5 ? 8 : i + 2]) ask = i; }
        for (i = 0; i < 6; i++) hot[i] += ((ask === i ? 1 : 0) - hot[i]) * 0.06;
        /* The water. It lifts and sinks with the ice and lies flat far from it. */
        function sea(x, j) { var d = (x - cx) / (R * 1.3), b = Math.exp(-d * d); return y0 + j * (sm ? 5 : 7) * (0.55 + 0.45 * b) + (bob + (x - cx) * roll) * b * (1 - j * 0.12) + 1.6 * sin(x * 0.011 - T * 0.0006 + j * 1.3) + 0.8 * sin(x * 0.027 + T * 0.0009 + j); }
        for (j = 4; j >= 0; j--) { var go = lerp(-20, W + 20, inout((T - j * 160) / 1500)), a0 = j ? W * (0.06 + 0.13 * j) - 30 * sin(T * 0.0003 + j * 2) : -20; if (sm) a0 = j ? W * 0.05 * j : -20; if (go <= a0) continue; g.beginPath(); for (x = a0; ; x += 14) { if (x > go) x = go; if (x === a0) g.moveTo(x, sea(x, j)); else g.lineTo(x, sea(x, j)); if (x >= go) break; } A.ink(g, j ? (j < 3 ? C.smoke : C.rule) : C.mist); }
        /* The ice, back to front. */
        for (i = 0; i < FC.length; i++) {
          f = FC[i]; var ax = vx[f.a], ay = vy[f.a], bx = vx[f.b], by = vy[f.b], dx = vx[f.c], dy = vy[f.c], s0 = (vx[f.b] - ax) * (dy - ay) - (by - ay) * (dx - ax); if (f.z < -R * 0.25) continue;
          var tip = f.band < 2, h = hot[tip ? 0 : Math.min(5, f.band - 1)]; e = tip ? step(T, 500, 900) : inout((T - 1500 - f.d * 1500) / 900); if (e <= 0) continue;
          g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(dx, dy); g.closePath(); g.fillStyle = f.solid ? C.cream : C.night; g.fill();
          if (f.solid) { A.ink(g, C.night); continue; }
          g.beginPath(); for (j = 1; j < f.n; j++) { k = j / f.n; x = ax + (bx - ax) * k; y = ay + (by - ay) * k; g.moveTo(x, y); g.lineTo(x + (dx - bx) * k * e, y + (dy - by) * k * e); } A.ink(g, f.tone);
          /* Light between the lines: it comes and goes, and fills a layer you point at. */
          var gl = Math.max(h, (tip ? 0 : 1) * step(sin(T * 0.00035 + f.ph), 0.45, 1) * step(f.L, 0.4, 0.8) * step(T, 3400, 5200)); if (gl > 0.004) { g.beginPath(); for (j = 0; j < f.n; j++) { k = (j + 0.5) / f.n; x = ax + (bx - ax) * k; y = ay + (by - ay) * k; g.moveTo(x, y); g.lineTo(x + (dx - bx) * k * gl, y + (dy - by) * k * gl); } A.ink(g, C.cream); }
          g.beginPath(); g.moveTo(ax, ay); g.lineTo(lerp(ax, bx, e), lerp(ay, by, e)); g.moveTo(bx, by); g.lineTo(lerp(bx, dx, e), lerp(by, dy, e)); g.moveTo(dx, dy); g.lineTo(lerp(dx, ax, e), lerp(dy, ay, e)); A.ink(g, tip ? C.cream : C.mist);
        }
      }
    };
  });

  /* 2. The lap. Four quarters, four stages. XBOW's line runs the first two,
     is not on the track for the third, and covers half of the last. Keygraph's
     goes all the way round and meets its own start. */
  KG.scene('.sx-lap', function (s) {
    var W, sm, box, f, li, cam, cx, cy, K, PIT, DIST = 330, a, r0, r1, rx, rk, N, gap, sg, hot, M = 128, SP, RUN, LB, P = { on: 0 }, o = [0, 0], q = [0, 0, 0, 0], NAME = ['Find', 'Prove', 'Fix', 'Verify'];
    /* Every lane crosses the same spokes. A spoke is a foot and a direction on
       the ground. u is the lap, 0 and 1 at the start, quarter by quarter. */
    function spoke(u) {
      u = mod(u, 1) * 4; var k = Math.min(3, u | 0), w = u - k, ph; if (k & 1) w = 1 - w;
      if (sm) { if (w < 1 - sg) { ph = w / (1 - sg) * PI / 2; q[0] = 0; q[1] = a; q[2] = sin(ph); q[3] = cos(ph); } else { q[0] = 0; q[1] = a * (1 - w) / sg; q[2] = 1; q[3] = 0; } }
      else if (w < sg) { q[0] = a * w / sg; q[1] = 0; q[2] = 0; q[3] = 1; } else { ph = (w - sg) / (1 - sg) * PI / 2; q[0] = a; q[1] = 0; q[2] = sin(ph); q[3] = cos(ph); }
      if (k < 2) { q[0] = -q[0]; q[2] = -q[2]; } if (k === 1 || k === 2) { q[1] = -q[1]; q[3] = -q[3]; }
    }
    /* The ground gives way a little under the pointer, so the lanes part. */
    function put(X, Z) { var c = cam.at(X, 0, Z); o[0] = c[0]; o[1] = c[1]; if (P.on > 0.01) { var d = (o[1] - P.my) / 32, e = (o[0] - P.mx) / 120; if (d * d < 8 && e * e < 8) o[1] += P.on * 10 * d * Math.exp(-d * d - e * e); } }
    function at(u, r) { spoke(u); put(q[0] + q[2] * r, q[1] + q[3] * r); return o; }
    function run(g, r, u0, u1) {
      if (u1 - u0 < 0.0004) return; var i0 = Math.floor(u0 * M) + 1, i, j; at(u0, r); g.moveTo(o[0], o[1]);
      for (i = i0; i < u1 * M; i++) { j = (i % M) * 4; put(SP[j] + SP[j + 2] * r, SP[j + 1] + SP[j + 3] * r); g.lineTo(o[0], o[1]); } at(u1, r); g.lineTo(o[0], o[1]);
    }
    /* A painted shape that lies in a lane: wide(u) is half its width there. */
    function band(g, r, u0, u1, wide) {
      if (u1 - u0 < 0.0004) return; var n = Math.max(6, Math.ceil((u1 - u0) * 168)), i, u, w, B = [];
      for (i = 0; i <= n; i++) { u = u0 + (u1 - u0) * i / n; w = wide(u, i / n); spoke(u); put(q[0] + q[2] * (r + w), q[1] + q[3] * (r + w)); B.push(o[0], o[1]); put(q[0] + q[2] * (r - w), q[1] + q[3] * (r - w)); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); }
      for (i = n; i >= 0; i--) g.lineTo(B[i * 2], B[i * 2 + 1]); g.closePath();
    }
    return {
      settle: 4500, live: true,
      build: function () {
        box = s.box('.vx-scores'); f = s.box('.sx-field'); W = s.W; sm = W < 561; cam = cam || KG.camera(); hot = hot || [0, 0, 0, 0]; var r = KG.rng(5), i, t, u;
        if (sm) { a = 33; r0 = 25; r1 = 52; PIT = 0.9; K = W / 390 * 4.5; N = 27; } else { a = 43; r0 = 31; r1 = 70; PIT = lerp(0.66, 0.56, clamp((W - 1512) / 1048, 0, 1)); K = W / 1512 * (W < 1001 ? 8.3 : 7.4); N = W < 1001 ? 30 : 46; }
        gap = (r1 - r0) / N; rx = r0 + (r1 - r0) * 0.1; rk = r0 + (r1 - r0) * 0.28; sg = a / (a + rk * PI / 2); SP = new Float32Array(M * 4); for (i = 0; i < M; i++) { spoke(i / M); SP.set(q, i * 4); }
        li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e, 8); });
        /* The scores stand in the middle of the infield. */
        P = { on: 0 }; cx = W / 2; cam.set(0, PIT, DIST, K, cx, 0, 0); t = at(0, r0)[1]; cy = (box.y + box.b) / 2 - (t + at(0.5, r0)[1]) / 2;
        u = (sm ? (1 - sg) * 0.62 : sg + (1 - sg) * 0.52) / 4; LB = [u, 0.5 - u, 0.5 + u, 1 - u];
        RUN = []; for (i = 0; i < (sm ? 10 : 20); i++) RUN.push({ r: r0 + gap * Math.round(lerp(N * 0.42, N - 1, (i * 0.618) % 1)), u: r(), v: (0.018 + r() * 0.014) / 1000, l: 0.05 + r() * 0.08 });
      },
      draw: function (g, T, p) {
        var i, k, go, m; P = p; cam.set(p.x * 0.014 * p.on, PIT + p.y * 0.01 * p.on, DIST, K, cx, cy, 0);
        var ask = -1; if (p.on > 0.2) { li.forEach(function (b, i) { if (p.mx > b.x && p.mx < b.r && p.my > b.y && p.my < b.b) ask = i; }); if (ask < 0 && p.my > f.y && p.my < f.b) { m = at(0.25, r0)[1]; ask = p.mx < cx ? (p.my > m ? 0 : 1) : (p.my > m ? 3 : 2); } }
        for (k = 0; k < 4; k++) hot[k] += ((ask === k ? 1 : 0) - hot[k]) * 0.055;
        /* The lanes, swept in from the start. */
        for (k = 0; k < 2; k++) { g.beginPath(); for (i = k; i <= N; i += 2) run(g, r0 + i * gap, 0, inout((T - i * 20) / 1700)); A.ink(g, k ? C.smoke : C.stone); }
        /* A stage you point at: light runs through its quarter. */
        for (k = 0; k < 4; k++) if (hot[k] > 0.004) { g.beginPath(); for (i = 0; i < N; i += 2) run(g, r0 + (i + 0.5) * gap, k / 4, (k + hot[k]) / 4); A.ink(g, C.cream); }
        /* Where one quarter ends and the next begins. */
        g.beginPath(); for (k = 1; k < 4; k++) { go = ease((T - 500 - k * 250) / 700); if (go <= 0) continue; at(k / 4, r0); g.moveTo(o[0], o[1]); at(k / 4, lerp(r0, r1, go)); g.lineTo(o[0], o[1]); } A.ink(g, C.mist);
        /* Runners: light, thin at the heel and full at the front. */
        g.beginPath(); RUN.forEach(function (n) { var up = ease((T - 1300) / 1600), u = n.u + T * n.v; if (up > 0) band(g, n.r, u - n.l * up, u, function (x, t) { return gap * 0.4 * up * t * Math.sqrt(clamp((1 - t) * 14, 0, 1)); }); }); g.fillStyle = C.cream; g.fill();
        /* Both set off together. A swell goes round each line it can. */
        var lap = clamp((T - 900) / 3400, 0, 1), sw = T * 0.000045, wx = gap * 0.9, wk = gap * 1.5; lap = lap * lap * (3 - 2 * lap);
        function paint(r, w, u0, u1, whole, tone) { g.beginPath(); band(g, r, u0, u1, function (u) { var d = Math.abs(mod(u - sw + 0.5, 1) - 0.5); return w * (1 + 0.7 * bell(d, 0.035) * (whole ? 1 : step(u, u0, u0 + 0.05) * (1 - step(u, u1 - 0.05, u1)))); }); g.fillStyle = tone; g.fill(); }
        paint(rx, wx, 0, Math.min(lap, 0.5), 0, C.stone); if (lap > 0.75) paint(rx, wx, 0.75, Math.min(lap, 0.875), 0, C.stone); paint(rk, wk, 0, lap, 1, C.cream);
        /* The start, which is also the finish. */
        g.beginPath(); at(0, r0); g.moveTo(o[0], o[1]); at(0, lerp(r0, r1, ease(T / 700))); g.lineTo(o[0], o[1]); A.ink(g, C.cream, sm ? 2 : 3);
        for (k = 0; k < 4; k++) { spoke(LB[k]); m = r0 - (sm ? 8 : 8.5); var c = cam.at(q[0] + q[2] * m, 0, q[1] + q[3] * m); A.t(g, NAME[k], c[0], c[1] + 5, { s: 15, w: 500, a: 'center' }); }
      }
    };
  });
})();
