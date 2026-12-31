/* The Keygraph vs Semgrep page's own drawings, between the hero and the
   closing. Black and white, hairlines, every one built around its words. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }

  /* 1. The maze. Low walls run off the page on both sides and close up with
     distance until they read as light. One line finds the way from the far
     gate to the near one. Rest the pointer anywhere and a thin line shows how
     that place joins the way through. */
  KG.scene('.sx-sides', function (s) { var PITCH = 0.74, DIST = 12, CELLS = 24;
    var sheet = document.createElement('canvas'), cam = KG.camera(), o = cam.o, f, li, W, NX, NZ, X0, OPEN, PAR, MAIN, way, L, P, sm, HALF = 0.125, lit, want, last = 0, pitch, dist, scale, up, found;
    function id(i, k) { return k * NX + i; }
    /* How tall the walls stand in row k: lower with distance, so that no wall
       ever hides the floor of the next corridor. */
    function tall(k) { return Math.min(0.36, 0.44 * up / (dist * cos(pitch) + k)); }
    /* Cells: i counts to the right, k counts away from us. These are the
       middles of the floor that can be seen. */
    function px(i, k) { var x = X0 + i + 0.5; return x + clamp(0.5 * tall(k) * x / up, -0.2, 0.2); }
    function pz(k) { return -k - 0.5 - 0.5 * tall(k) * (dist * cos(pitch) + k) / up; }
    function grow(r, seeds, ok, wind, pass) {
      var live = seeds.slice(), n, c, i, k, d, t, N = [];
      while (live.length) {
        n = r() < wind ? live.length - 1 : Math.floor(r() * live.length); c = live[n]; i = c % NX; k = (c - i) / NX; N.length = 0;
        if (i > 0) N.push(c - 1); if (i < NX - 1) N.push(c + 1); if (k > 0) N.push(c - NX); if (k < NZ - 1) N.push(c + NX);
        N = N.filter(function (q) { return PAR[q] === -2 && ok(q) && (!pass || pass(c, q)); });
        if (!N.length) { live.splice(n, 1); continue; }
        t = N[Math.floor(r() * N.length)]; PAR[t] = c; live.push(t);
      }
    }
    function open(a, b) { return PAR[a] === b || PAR[b] === a; }
    function groundAt(mx, my) {
      /* Screen back to the floor, a few steps of Newton's method. */
      var x = 0, z = -NZ / 2, n, a, b, c, d, e = 0.01;
      for (n = 0; n < 7; n++) { cam.at(x, 0, z); a = mx - o[0]; b = my - o[1]; cam.at(x, 0, z + e); c = (o[0] - mx + a) / e; d = (o[1] - my + b) / e; cam.at(x + e, 0, z); var u = (o[0] - mx + a) / e; z += clamp(b / d, -6, 6); z = clamp(z, -NZ - 4, 6); x += (a - c * b / d) / u; }
      return [x, z];
    }
    return {
      settle: 4600, live: true,
      build: function () {
        f = s.box('.sx-field'); W = s.W; sm = s.small; li = [].map.call(s.host.querySelectorAll('.sx-pair > div'), function (e) { return s.box(e); });
        way = null; if (W < 200 || f.h < 200) return;
        pitch = PITCH; dist = sm ? 13 : DIST; scale = sm ? 46 : Math.max(56, W / CELLS); up = dist * sin(pitch);
        var front = f.b - (sm ? 34 : 46), i, k, c, r, best, n, T, vis = [];
        cam.set(0, pitch, dist, scale, W / 2, front);
        for (NZ = 8; NZ < 60; NZ++) { cam.at(0, 0, -NZ - 1); if (o[1] < f.y + 14) break; }
        cam.at(1, 0, -NZ); c = (o[0] - W / 2); NX = 2 * Math.ceil(W / 2 / c + 1) + 1; X0 = -NX / 2;
        for (k = 0; k < NZ; k++) { cam.at(1, 0, -k); vis.push(W / 2 / (o[0] - W / 2)); }
        /* Where the line leaves: above the second side's words. */
        cam.at(1, 0, 0); var out = clamp(Math.round((sm ? W * 0.7 : li[1].x + (o[0] - W / 2) * 0.5) / (o[0] - W / 2) - W / 2 / (o[0] - W / 2) - X0 - 0.5), 1, NX - 2), into = Math.round(-X0 - 0.5 - vis[NZ - 1] * 0.34);
        function inside(q) { var i = q % NX, k = (q - i) / NX; return Math.abs(X0 + i + 0.5) < vis[k] - 1.1; }
        /* The way through sweeps from side to side: it may cross these rows in
           one place only. Of a few such mazes, the one that fills the view best. */
        var BAR = [[0.1, 0.72], [0.235, -0.74], [0.44, 0.6]].map(function (b) { var k = Math.max(2, Math.round(b[0] * NZ)); return [k, Math.round(b[1] * (vis[k] - 1.7) - X0 - 0.5)]; }), key = [NX, NZ, out, into].join();
        function pass(a, b) { if (Math.abs(a - b) === 1) return true; var k = Math.max(a, b), i = k % NX; k = (k - i) / NX; return BAR.every(function (q) { return q[0] !== k || q[1] === i; }); }
        if (found && found.key === key) best = found; else for (n = 0; n < 30; n++) {
          r = KG.rng(400 + n); PAR = new Int32Array(NX * NZ).fill(-2); PAR[id(out, 0)] = -1; grow(r, [id(out, 0)], inside, 0.62, n < 24 && pass);
          if (PAR[id(into, NZ - 1)] === -2) continue;
          var w = [], seen = {}, got = 0; for (c = id(into, NZ - 1); c !== -1; c = PAR[c]) { w.push(c); i = c % NX; k = (c - i) / NX; cam.at(X0 + i + 0.5, 0, -k); var u = Math.floor(o[0] / W * 12) + 20 * Math.floor((o[1] - f.y) / f.h * 8); if (!seen[u]) { seen[u] = 1; got++; } }
          T = got - w.length / NZ * 2; if (!best || T > best.T) best = { T: T, w: w, n: n };
        }
        if (!best) return; found = best; best.key = key; way = best.w; r = KG.rng(77); PAR = new Int32Array(NX * NZ).fill(-2); for (i = 0; i < way.length; i++) PAR[way[i]] = i + 1 < way.length ? way[i + 1] : -1;
        grow(r, way, function () { return true; }, 0.86); MAIN = new Uint8Array(NX * NZ); way.forEach(function (q) { MAIN[q] = 1; }); lit = {}; want = {};
        /* The walls, once, from far to near. */
        var D = s.dpr, g; sheet.width = Math.ceil(W * D); sheet.height = Math.ceil((f.h + 60) * D); g = sheet.getContext('2d'); g.setTransform(D, 0, 0, D, 0, -f.y * D); g.clearRect(0, f.y, W, f.h + 60);
        function pt(x, y, z) { cam.at(x, y, z); return [o[0], o[1]]; }
        function wall(x0, z0, x1, z1, lines, tone, H) {
          var a = pt(x0, 0, z0), b = pt(x1, 0, z1), c = pt(x1, H, z1), d = pt(x0, H, z0), j, m = Math.max(1, Math.round(lines)), u;
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = C.night; g.fill();
          g.beginPath(); for (j = 0; j <= m; j++) { u = j / m; a = pt(lerp(x0, x1, u), 0, lerp(z0, z1, u)); b = pt(lerp(x0, x1, u), H, lerp(z0, z1, u)); seg(g, a[0], a[1], b[0], b[1]); } A.ink(g, tone, 1);
          return [d, c];
        }
        var tops = [];
        for (k = NZ; k >= 0; k--) {
          /* Along the row line at z = -k: the wall between row k and row k - 1. */
          cam.at(0, 0, -k); var cell = scale * dist / o[2], run = -1, edge = k === NZ || k === 0; tops.length = 0;
          for (i = 0; i <= NX; i++) {
            var solid = i < NX && (k === NZ ? i !== into : k === 0 ? i !== out : !open(id(i, k), id(i, k - 1)));
            if (solid && run < 0) run = i; if (!solid && run >= 0) { if ((i - run) * cell > 0) { var a = Math.max(run, -vis[Math.min(k, NZ - 1)] - 1.5 - X0), b = Math.min(i, vis[Math.min(k, NZ - 1)] + 1.5 - X0); if (b > a) tops.push(wall(X0 + a, -k, X0 + b, -k, (b - a) * cell / 5, k < NZ * 0.3 ? C.stone : C.smoke, tall(k))); } run = -1; }
          }
          g.beginPath(); tops.forEach(function (t) { seg(g, t[0][0], t[0][1], t[1][0], t[1][1]); }); A.ink(g, k < NZ * 0.3 ? C.cream : C.mist, edge ? 1.4 : 1);
          if (k === 0) break;
          /* The walls inside row k - 1, running toward us. */
          tops.length = 0; for (i = 0; i <= NX; i++) { if (Math.abs(X0 + i) > vis[k - 1] + 1.5) continue; if (i === 0 || i === NX || !open(id(i - 1, k - 1), id(i, k - 1))) tops.push(wall(X0 + i, -k, X0 + i, -k + 1, 5 * cell / 70, C.rule, tall(k - 0.5))); }
          g.beginPath(); tops.forEach(function (t) { seg(g, t[0][0], t[0][1], t[1][0], t[1][1]); }); A.ink(g, k < NZ * 0.3 ? C.mist : C.stone, 1);
        }
        /* The line itself: corners rounded, then kept as screen points with the
           sideways step that gives it its width there. */
        var Q = [[px(into, NZ - 1), -NZ - 1.6]], R = 0.3, pts = []; way.forEach(function (c) { var i = c % NX; Q.push([px(i, (c - i) / NX), pz((c - i) / NX)]); });
        Q.push([px(out, 0), 0.5]); Q.push([px(out, 0), sm ? 0.8 : 0.95]);
        Q = Q.filter(function (p, i) { return !i || i === Q.length - 1 || Math.abs((Q[i + 1][0] - p[0]) * (p[1] - Q[i - 1][1]) - (Q[i + 1][1] - p[1]) * (p[0] - Q[i - 1][0])) > 1e-6; });
        function add(x, z) { var l = pts.length; if (l) { var d = Math.hypot(x - pts[l - 1][0], z - pts[l - 1][1]); if (d < 1e-4) return; var m = Math.ceil(d / 0.16), x0 = pts[l - 1][0], z0 = pts[l - 1][1]; for (var j = 1; j <= m; j++) pts.push([lerp(x0, x, j / m), lerp(z0, z, j / m)]); } else pts.push([x, z]); }
        for (i = 0; i < Q.length; i++) {
          if (!i || i === Q.length - 1) { add(Q[i][0], Q[i][1]); continue; }
          var a0 = Q[i - 1], q = Q[i], b0 = Q[i + 1], la = Math.hypot(q[0] - a0[0], q[1] - a0[1]), lb = Math.hypot(b0[0] - q[0], b0[1] - q[1]), ra = Math.min(R, la / 2), rb = Math.min(R, lb / 2), s0 = [q[0] - (q[0] - a0[0]) / la * ra, q[1] - (q[1] - a0[1]) / la * ra], s1 = [q[0] + (b0[0] - q[0]) / lb * rb, q[1] + (b0[1] - q[1]) / lb * rb];
          add(s0[0], s0[1]); for (n = 1; n <= 5; n++) { var t = n / 5, v = 1 - t; add(v * v * s0[0] + 2 * v * t * q[0] + t * t * s1[0], v * v * s0[1] + 2 * v * t * q[1] + t * t * s1[1]); }
        }
        n = pts.length; P = new Float32Array(n * 4); L = new Float32Array(n);
        for (i = 0; i < n; i++) {
          var e0 = pts[Math.max(0, i - 1)], e1 = pts[Math.min(n - 1, i + 1)], dx = e1[0] - e0[0], dz = e1[1] - e0[1], l = Math.hypot(dx, dz) || 1;
          if (i) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cam.at(pts[i][0], 0, pts[i][1]); P[i * 4] = o[0]; P[i * 4 + 1] = o[1]; var ox = o[0], oy = o[1]; cam.at(pts[i][0] - dz / l, 0, pts[i][1] + dx / l); P[i * 4 + 2] = o[0] - ox; P[i * 4 + 3] = o[1] - oy;
        }
      },
      draw: function (g, T, p) {
        if (!way) return; var n = L.length, len = L[n - 1], show = inout(T / 1700), i, j, k, w, c, u, dt = clamp(T - last, 0, 50) / 1000; last = T;
        /* The floor opens out from the far gate, so that every wall grows from
           somewhere, then the line sets off. */
        if (show < 1) { var gx = P[0], sl = 0.42, y1 = lerp(f.y - 2, f.b + 60 + W * 0.7 * sl, show); g.save(); g.beginPath(); g.moveTo(gx, y1); g.lineTo(gx + W * 1.2, y1 - W * 1.2 * sl); g.lineTo(gx + W * 1.2, f.y - W); g.lineTo(gx - W * 1.2, f.y - W); g.lineTo(gx - W * 1.2, y1 - W * 1.2 * sl); g.closePath(); g.clip(); }
        g.drawImage(sheet, 0, f.y, W, f.h + 60); if (show < 1) g.restore();
        /* From the pointer's cell to the way through. */
        if (p.on > 0.25 && p.my > f.y && p.my < f.b && T > 4600) { var q = groundAt(p.mx, p.my), ci = Math.floor(q[0] - X0), ck = Math.floor(-q[1]); want = {}; if (ci >= 0 && ci < NX && ck >= 0 && ck < NZ) for (c = id(ci, ck); c >= 0 && !MAIN[c]; c = PAR[c]) { want[c] = 1; if (!(c in lit)) lit[c] = 0; } } else want = {};
        var todo = 0, kids = {}, keys = Object.keys(lit); for (i = 0; i < keys.length; i++) { c = +keys[i]; if (want[c]) todo += 1 - lit[c]; if (lit[c] > 0) kids[PAR[c]] = 1; }
        g.beginPath(); var any = false;
        for (i = 0; i < keys.length; i++) {
          c = +keys[i]; var par = PAR[c]; if (want[c]) { if (MAIN[par] || lit[par] >= 1) lit[c] = Math.min(1, lit[c] + dt * (9 + todo * 2.4)); } else if (!kids[c]) lit[c] -= dt * 16;
          if (lit[c] <= 0) { if (!want[c]) delete lit[c]; continue; }
          var ia = par % NX, ka = (par - ia) / NX, ib = c % NX, kb = (c - ib) / NX, xa = px(ia, ka), za = pz(ka), xb = lerp(xa, px(ib, kb), lit[c]), zb = lerp(za, pz(kb), lit[c]), h = 0.04, t;
          if (ka === kb) { if (xb < xa) { t = xa; xa = xb; xb = t; } cam.at(xa - h, 0, za - h); g.moveTo(o[0], o[1]); cam.at(xb + h, 0, za - h); g.lineTo(o[0], o[1]); cam.at(xb + h, 0, za + h); g.lineTo(o[0], o[1]); cam.at(xa - h, 0, za + h); }
          else { if (zb < za) { t = xa; xa = xb; xb = t; t = za; za = zb; zb = t; } cam.at(xa - h, 0, za - h); g.moveTo(o[0], o[1]); cam.at(xa + h, 0, za - h); g.lineTo(o[0], o[1]); cam.at(xb + h, 0, zb + h); g.lineTo(o[0], o[1]); cam.at(xb - h, 0, zb + h); }
          g.lineTo(o[0], o[1]); g.closePath(); any = true;
        }
        if (any) { g.fillStyle = C.mist; g.fill(); }
        /* The way through. A slow swell of light keeps traveling along it. */
        var go = len * inout((T - 900) / 3600), at = mod(T * 0.0052, len + 14) - 7; if (go <= 0) return;
        function half(a) { var d = (a - at) / 2.6; return HALF * (1 + 0.62 * Math.exp(-d * d)); }
        for (k = 0; k < n - 1 && L[k + 1] < go; k++); u = k < n - 1 ? (go - L[k]) / (L[k + 1] - L[k]) : 0; var E = [0, 0, 0, 0]; for (j = 0; j < 4; j++) E[j] = k < n - 1 ? lerp(P[k * 4 + j], P[k * 4 + 4 + j], u) : P[k * 4 + j];
        g.beginPath(); for (i = 0; i <= k; i++) { w = half(L[i]); j = i * 4; if (i) g.lineTo(P[j] + P[j + 2] * w, P[j + 1] + P[j + 3] * w); else g.moveTo(P[j] + P[j + 2] * w, P[j + 1] + P[j + 3] * w); }
        w = half(go); g.lineTo(E[0] + E[2] * w, E[1] + E[3] * w); g.lineTo(E[0] - E[2] * w, E[1] - E[3] * w); for (i = k; i >= 0; i--) { w = half(L[i]); j = i * 4; g.lineTo(P[j] - P[j + 2] * w, P[j + 1] - P[j + 3] * w); } g.closePath(); g.fillStyle = C.cream; g.fill();
      }
    };
  });

  /* 2. The ridge. Every line down the page is one run of the same exploit:
     flat, then the same peak in the same place. New runs keep entering at the
     top and leaving at the foot. The pointer lifts the runs near it. */
  KG.scene('.sx-truth', function (s) {
    var a, W, GAP, peak, wide, N, U, V, top, foot, sm, left, J0, J1, J2, J3;
    /* One run, 0 to 1: a small step up, the peak, a small echo. */
    function wave(u) { var d = u < 0 ? -u / 0.84 : u / 1.3; return Math.exp(-Math.pow(d, 1.3) * 2.1) + 0.1 * Math.exp(-(u + 3.2) * (u + 3.2) * 2.2) + 0.15 * Math.exp(-(u - 3.5) * (u - 3.5) * 1.3) - 0.04 * Math.exp(-(u - 5.4) * (u - 5.4) * 1.1); }
    return {
      settle: 4000, live: true,
      build: function () {
        a = s.box('.sx-art'); W = s.W; sm = s.small; GAP = sm ? 7.27 : 8.27; left = sm ? -2 : a.x - clamp(W * 0.045, 0, 84); wide = sm ? 18 : clamp((W - left) / 26, 22, 44); peak = lerp(left, W, sm ? 0.56 : 0.5); top = a.y; foot = a.b; N = Math.ceil((foot - top) / GAP) + 1;
        /* Samples: close together on the peak, far apart on the flat. */
        U = []; V = []; var u; for (u = -9; u < -5; u += 1) U.push(u); for (; u < -1.9; u += 0.2) U.push(u); for (; u < 2.4; u += 0.08) U.push(u); for (; u < 7.6; u += 0.24) U.push(u); for (; u <= 10; u += 1) U.push(u);
        U.forEach(function (x, j) { V.push(wave(x)); if (x < -1.5) J0 = j; if (x < 1.95) J1 = j; if (x < -0.82) J2 = j; if (x < 1.1) J3 = j; });
      },
      draw: function (g, T, p) {
        var H = foot - top, high = sm ? 130 : clamp(H * 0.29, 150, 290), drift = T * 0.0085, first = Math.floor(drift / GAP), show = ease(T / 3600), i, j, n, y, e, go, len, l, r, up, hot, base, x, c, light = [];
        for (i = -1; i <= N; i++) {
          n = i - first; base = i * GAP + mod(drift, GAP); e = base / H; if (e <= 0 || e >= 1) continue;
          go = inout(clamp(show * 1.7 - e * 0.7, 0, 1)); if (go <= 0.002) continue; y = top + base;
          /* A run rises as it comes in and settles as it leaves, and opens out
             from its peak until it runs off the page. */
          up = high * go * step(base, 0, high * 1.5) * step(H - base, 0, H * 0.2); len = go * inout(Math.min(1, base / (H * 0.2))) * inout(Math.min(1, (H - base) / (H * 0.17)));
          l = lerp(peak, left, len); r = lerp(peak, W + 2, len);
          g.beginPath(); g.moveTo(l, y - up * wave((l - peak) / wide)); for (j = 0; j < U.length; j++) { x = peak + U[j] * wide; if (x > l && x < r) g.lineTo(x, y - up * V[j]); } g.lineTo(r, y - up * wave((r - peak) / wide));
          c = mod(n, 26) === 0; hot = p.on * bell(y - high * 0.25, p.my, 50); A.ink(g, C.stone, 1); if (c) A.ink(g, C.cream, 3.4 * Math.min(1, len * 1.5)); else if (hot > 0.02) A.ink(g, C.cream, hot * 2); light.push(y, up, l, r);
        }
        /* Where all the peaks meet, the runs close up into one ridge of light. */
        function ridge(from, to, tone) { g.beginPath(); for (i = 0; i < light.length; i += 4) { y = light[i]; up = light[i + 1]; l = light[i + 2]; r = light[i + 3]; n = 0; for (j = from; j <= to; j++) { x = peak + U[j] * wide; if (x > l && x < r) { if (n++) g.lineTo(x, y - up * V[j]); else g.moveTo(x, y - up * V[j]); } } } A.ink(g, tone, 1); }
        ridge(J0, J1, C.mist); ridge(J2, J3, C.cream);
      }
    };
  });

  /* 3. Two crossings. One span for each stage: find, prove, fix, verify. The
     far one has its first span and ends there; the near one carries on to the
     other bank. Each span stands over its own words, and lights with them. */
  KG.scene('.sx-spans', function (s) {
    var f, W, X, S, li, hot = [0, 0, 0, 0], pre = [0, 0, 0, 0], near, far, row, sm, NAMES = ['Find', 'Prove', 'Fix', 'Verify'];
    /* A crossing: road at y0, water at y1, n spans, piers pw wide. */
    function make(y0, y1, deep, n, pw, gap, ring, road, tones) {
      var h = y1 - y0, b = { y0: y0, y1: y1, deep: deep, n: n, pw: pw, gap: gap, ring: ring, road: road, tones: tones, rows: [], spring: y1 - h * 0.24 }, rise, d, k, u, y, e, v, i, m, w, open;
      b.crown = y0 + Math.max(sm ? 11 : 16, h * 0.1) + ring * 3; b.rise = rise = b.spring - b.crown; b.end = n === 4 ? W + 4 : X[n]; w = S / 2 - pw / 2;
      /* The same shape upside down in the water: wider steps with depth. */
      for (d = gap * 0.7, k = 0; d < deep; d += gap * (0.7 + 1.3 * d / deep), k++) {
        u = d / deep; y = y1 - u * h * 1.02; e = []; v = -4;
        for (i = 0; i < n; i++) { m = X[i] + S / 2; open = y > b.spring ? w : y > b.crown ? w * Math.sqrt(1 - Math.pow((b.spring - y) / rise, 2)) : 0; if (open > 3) { e.push(v, m - open); v = m + open; } }
        e.push(v, b.end); b.rows.push({ y: y1 + d, u: u, e: e, k: k });
      }
      return b;
    }
    /* Part of an arch, from one angle to another, always through the same
       points so that only its ends move. */
    function bow(g, m, v, y, t, from, to) { for (var j = 0, a; j <= 52; j++) { a = PI * j / 52; if (a > from && a < to) g.lineTo(m - v * cos(a), y - t * sin(a)); } g.lineTo(m - v * cos(to), y - t * sin(to)); }
    function drawn(g, b, front, T, lit) {
      var i, j, k, x, y, m, w, v, t, r, q, go, l, z, leg = b.y1 - b.spring, top = b.y0 + b.road / 2 + 1, A0 = C[b.tones[0]], A1 = C[b.tones[1]], A2 = C[b.tones[2]], count = Math.round(S / b.gap), high = b.rise + (b.ring - 1) * 3 + 3;
      function live(x, d) { return inout(clamp((front - x) / (d || 150), 0, 1)); }
      for (i = 0; i < b.n; i++) {
        m = X[i] + S / 2; w = S / 2 - b.pw / 2;
        /* The wall above the arch: lines that hang from the road. */
        g.beginPath(); for (j = 0; j < count; j++) { x = X[i] + (j + 0.5) * S / count; go = live(x); if (go <= 0) break; r = (x - m) / (S / 2); seg(g, x, top, x, lerp(top, b.spring - high * Math.sqrt(1 - r * r), go)); } A.ink(g, A2, 1);
        /* Lit: the light runs down from the road, then down both sides of the
           arch to the water. */
        var glow = lit[i] > 0.004 ? Math.min(1, lit[i] * 1.02) : 0; if (glow) { g.beginPath(); for (j = 0; j < count; j++) { x = X[i] + (j + 0.5) * S / count; r = (x - m) / (S / 2); seg(g, x, top, x, lerp(top, b.spring - high * Math.sqrt(1 - r * r), glow)); } A.ink(g, C.cream, 1); }
        /* Pier, arch, pier: each line runs out of the water and back into it. */
        var Q = clamp((front - 40 - X[i]) / (S * 1.15), 0, 1) * (1.3 + b.ring * 0.023);
        g.beginPath(); for (k = 0; k < b.ring; k++) {
          q = Math.min(1.3, Q - k * 0.023); if (q <= 0) break;
          v = w + (b.pw / 2 - 1.5) * k / (b.ring - 1); t = b.rise + k * 3; g.moveTo(m - v, b.y1); g.lineTo(m - v, b.y1 - leg * Math.min(1, q / 0.15));
          if (q > 0.15) { r = PI * Math.min(1, (q - 0.15) / 1); bow(g, m, v, b.spring, t, 0, r); } if (q > 1.15) g.lineTo(m + v, b.spring + leg * (q - 1.15) / 0.15);
        } A.ink(g, A0, 1);
        if (glow) { var arc = Math.min(1, glow / 0.8) * PI / 2, foot = leg * clamp((glow - 0.8) / 0.2, 0, 1); g.beginPath(); for (k = 0; k < b.ring; k++) { v = w + (b.pw / 2 - 1.5) * k / (b.ring - 1); t = b.rise + k * 3; if (foot) { g.moveTo(m - v, b.spring + foot); g.lineTo(m - v, b.spring); } if (!foot) g.moveTo(m - v * cos(PI / 2 - arc), b.spring - t * sin(PI / 2 - arc)); bow(g, m, v, b.spring, t, PI / 2 - arc, PI / 2 + arc); if (foot) g.lineTo(m + v, b.spring + foot); } A.ink(g, C.cream, 2); }
      }
      /* Banks: level courses that run off the page. */
      go = inout(clamp(T / 1700, 0, 1)); g.beginPath();
      for (y = top + b.gap - 1, k = 0; y < b.y1; y += b.gap, k++) { r = live(-160 + k * 4); if (r > 0) seg(g, -4, y, lerp(-4, X[0] - 1, r), y); r = b.n === 4 ? live(X[4] + k * 4) : go; if (r > 0) seg(g, W + 4, y, lerp(W + 4, X[4] + 1, r), y); } A.ink(g, A1, 1);
      if (b.n < 4 && go > 0) { g.beginPath(); seg(g, W + 4, b.y0, lerp(W + 4, X[4], go), b.y0); A.ink(g, A0, b.road); g.beginPath(); seg(g, X[4] + 0.5, b.y1, X[4] + 0.5, lerp(b.y1, b.y0, go)); A.ink(g, A0, 1); }
      /* In the water: the same shape, loosening with depth. */
      g.beginPath(); b.rows.forEach(function (c) { r = c.u * b.pw * 0.42; for (j = 0; j < c.e.length; j += 2) { l = c.e[j] > 0 ? c.e[j] + r * (0.6 + sin(T * 0.0007 + c.k * 0.9 + j)) : -4; z = c.e[j + 1] < W ? c.e[j + 1] + r * (sin(T * 0.00058 + c.k * 1.3 + j * 2) - 0.6) : W + 4; z = Math.min(z, front - 60 - c.u * 120); if (z > l) seg(g, l, c.y, z, c.y); } }); A.ink(g, A1, 1);
      if (b.n < 4) { g.beginPath(); b.rows.forEach(function (c) { r = c.u * b.pw * 0.42; l = X[4] + r * (0.6 + sin(T * 0.0007 + c.k * 0.9)); l = lerp(W + 4, l, inout(clamp(T / 1700 - c.u * 0.3, 0, 1))); if (l < W + 3) seg(g, l, c.y, W + 4, c.y); }); A.ink(g, A1, 1); }
      /* The road, heavier where a slow light passes along it. Where a crossing
         ends, the light ends with it. */
      z = Math.min(front, b.end); if (z <= -4) return; var at = mod(T * 0.085 - 420, W + 700) - 300, big = b.road * 0.62 * (b.n === 4 ? 1 : 1 - step(at, X[1] - 220, X[1] - 30)), up = [];
      g.beginPath(); for (x = -4; ; x = Math.min(z, x + 16)) { y = b.road / 2 + big * bell(x, at, 80); g.lineTo(x, b.y0 - y); up.push(x, b.y0 + b.road / 2); if (x >= z) break; } for (j = up.length - 2; j >= 0; j -= 2) g.lineTo(up[j], up[j + 1]); g.closePath(); g.fillStyle = b.n === 4 ? C.cream : C.mist; g.fill();
    }
    return {
      settle: 4200, live: true,
      build: function () {
        f = s.box('.sx-field'); W = s.W; sm = s.small; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); }); row = Math.abs(li[3].y - li[0].y) < 4; var i, y = f.y, h = f.h; X = [];
        S = row ? li[1].x - li[0].x : (W - 48) / 4; for (i = 0; i < 5; i++) X.push(row ? li[0].x - 16 + i * S : 24 + i * S);
        var pw = clamp(S * 0.13, 13, 56), gap = sm ? 4 : 5;
        near = make(y + h * (row ? 0.5 : 0.53), y + h * (row ? 0.785 : 0.78), h * (row ? 0.165 : 0.12), 4, pw, gap, sm ? 4 : 8, sm ? 4 : 6, ['cream', 'stone', 'stone']);
        far = make(y + h * 0.08, y + h * (row ? 0.285 : 0.26), h * (row ? 0.08 : 0.068), 1, pw * 0.8, gap, sm ? 4 : 6, 2, ['stone', 'smoke', 'smoke']);
      },
      draw: function (g, T, p) {
        var i, on, over, front = lerp(-160, W + 320, inout(T / 4100)); over = p.my > near.y0 - 24 && p.my < near.y1 + near.deep || p.my > far.y0 && p.my < far.y1;
        for (i = 0; i < 4; i++) { on = p.on > 0.25 && (over && p.mx > X[i] && p.mx < X[i] + S || p.mx > li[i].x - 16 && p.mx < li[i].r + 16 && p.my > li[i].y - 16 && p.my < li[i].b + 16) ? 1 : 0; pre[i] += (on - pre[i]) * 0.07; hot[i] += (pre[i] - hot[i]) * 0.1; }
        drawn(g, far, front, T, hot); drawn(g, near, front, T, hot);
        if (!row) NAMES.forEach(function (n, i) { A.t(g, n, X[i] + S / 2, near.y1 + near.deep + 36, { s: 14, c: C.mist, a: 'center' }); });
      }
    };
  });
})();
