/* The Enterprise page's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }

  /* 1. Inside. A ring machine: hoops stand all the way round, and four streams,
     one for each component, run inside them and never touch the wall. Point at
     the ring and the hoops there slim down to show more of what runs inside. */
  KG.scene('.sx-inside', function (s) {
    var cam = KG.camera(), q = cam.o, sm, N = 28, r = 0.375, IN = 0.64, ri = r * IN, li, cx, cy, size, LEAN = -0.2, YAW = 0.35, RISE = 0.8, DIST = 4.6, slim = [], hot = [0, 0, 0, 0], LINES = [16, 8, 12, 5], WIDE = 0.74, SEG = 216, CF, SF, mid, half, off;
    function at(f, u, v) { cam.at((1 + u) * cos(f), v, (1 + u) * sin(f)); }
    /* At angle f a tube of radius w faces us from mid - half to mid + half. */
    function facing(f, w) { var a = (cam.eye[0] - cos(f)) * cos(f) + (cam.eye[2] - sin(f)) * sin(f), b = cam.eye[1]; mid = Math.atan2(b, a); half = Math.acos(w / Math.sqrt(a * a + b * b)); }
    function arc(g, f, a, b, n, go) { for (var i = 0; i <= n; i++) { var t = a + (b - a) * i / n; at(f, r * cos(t), r * sin(t)); if (i || go) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } }
    return {
      settle: 3600, live: true,
      build: function () {
        var b = s.box('.sx-art'), h = s.box('h2'), i; sm = s.W < 1001; li = [].map.call(s.host.querySelectorAll('.sx-rows li'), function (e) { return s.box(e); });
        /* How far the ring reaches at size 1, then the size that fills the height. */
        var lo = [1e9, 1e9], hi = -1e9, c = cos(LEAN), d = sin(LEAN), t, x, y, top = sm ? b.y : 0, room = sm ? b.h : s.H, edge = sm ? 12 : 44; cam.set(YAW, RISE, DIST, 1, 0, 0, 0);
        for (i = 0; i < 72; i++) for (t = 0; t < 24; t++) { at(i * TAU / 72, r * cos(t * TAU / 24), r * sin(t * TAU / 24)); x = q[0] * c - q[1] * d; y = q[0] * d + q[1] * c; lo = [Math.min(lo[0], x), Math.min(lo[1], y)]; hi = Math.max(hi, y); }
        size = Math.min((room - 2 * edge) / (hi - lo[1]), s.W * (sm ? 0.6 : 0.4)); cy = top + room / 2 - (hi + lo[1]) / 2 * size; cx = sm ? Math.max(14 - lo[0] * size, s.W * 0.56) : Math.max(h.r + 26 - lo[0] * size, s.W - size * 0.66);
        CF = []; SF = []; off = []; for (i = 0; i <= SEG; i++) { CF[i] = cos(i * TAU / SEG); SF[i] = sin(i * TAU / SEG); } for (i = 0; i < N; i++) slim[i] = 0;
        LINES = size < 260 ? [8, 4, 6, 3] : [16, 8, 12, 5];
      },
      draw: function (g, T, p) {
        var i, j, k, f, c = cos(LEAN), d = sin(LEAN), up = inout(T / 2300), run = inout((T - 1000) / 2500), mx = (p.mx - cx) * c + (p.my - cy) * d, my = (p.my - cy) * c - (p.mx - cx) * d, HW = PI / N * 0.5, M = [], H = [], hid = Math.asin(IN);
        g.save(); g.translate(cx, cy); g.rotate(LEAN); cam.set(YAW + p.x * 0.07, RISE + p.y * 0.05, DIST, size, 0, 0, 0);
        for (i = 0; i < N; i++) { at(i * TAU / N, 0, 0); k = (q[0] - mx) * (q[0] - mx) + (q[1] - my) * (q[1] - my); slim[i] = HW * (1 - 0.66 * p.on * Math.exp(-k / (size * size * 0.11))); off[i] = cx + q[0] * c - q[1] * d > s.W + size * 0.6; }
        function stood(i) { return off[i] ? 0 : clamp(up * (1 + 9 / N) * N / 9 - (i * 11 % N) / 9, 0, 1); }
        /* The far side of the hoops, where it shows past the streams. */
        g.beginPath(); for (i = 0; i < N; i++) { k = stood(i); if (k) for (j = -2; j <= 2; j++) { f = i * TAU / N + j / 2 * slim[i]; facing(f, r); var a0 = mid + half, a1 = mid + PI - hid * 1.04, b0 = mid - half, b1 = mid - PI + hid * 1.04; arc(g, f, a0, lerp(a0, a1, k), 5); arc(g, f, b0, lerp(b0, b1, k), 5); } } A.ink(g, C.rule);
        /* The streams wind round an inner tube, three times to the lap. */
        for (i = 0; i <= SEG; i++) { f = i * TAU / SEG; facing(f, ri); M[i] = mid; H[i] = cos(half); }
        function line(th, a, b) { /* one line of a stream from a to b, wherever it is on our side */
          var i, x, y, h, x0 = 0, y0 = 0, h0 = -1, pen = false, e = Math.min(SEG, Math.ceil(b));
          for (i = Math.max(0, Math.floor(a)); i <= e; i++) {
            var t = 3 * i * TAU / SEG + th, u; h = cos(t - M[i]) - H[i]; u = h > -0.35 ? 1 : 0;
            if (u) { u = 1 + ri * cos(t); cam.at(u * CF[i], ri * sin(t), u * SF[i]); x = q[0]; y = q[1]; }
            if (u && i > a && h0 > -0.35) {
              var v0 = 0, v1 = 1; if (i - 1 < a) v0 = a - i + 1; if (i > b) v1 = b - i + 1;   /* cut to the exact point */
              if (h0 < 0 && h < 0) v1 = -1; else if (h0 < 0) v0 = Math.max(v0, h0 / (h0 - h)); else if (h < 0) v1 = Math.min(v1, h0 / (h0 - h));
              if (v1 > v0) { if (!pen || v0 > 0) g.moveTo(lerp(x0, x, v0), lerp(y0, y, v0)); g.lineTo(lerp(x0, x, v1), lerp(y0, y, v1)); pen = v1 === 1; } else pen = false;
            } else pen = false;
            if (u) { x0 = x; y0 = y; h0 = h; } else h0 = -1;
          }
        }
        /* Where the inner tube turns away: the far hoops end on it. */
        g.beginPath(); for (j = -1; j < 2; j += 2) for (i = 0; i <= SEG * run; i++) { k = M[i] + j * Math.acos(H[i]); c = 1 + ri * cos(k); cam.at(c * CF[i], ri * sin(k), c * SF[i]); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } A.ink(g, C.smoke);
        function part(th, a, len) { a = mod(a, SEG); var b = a + len, e = SEG * run; if (a < e) line(th, a, Math.min(b, SEG, e)); if (b > SEG) line(th, 0, Math.min(b - SEG, e)); }
        for (j = 0; j < 4; j++) {
          var on = p.on > 0.2 && p.my > li[j].y - 10 && p.my < li[j].b + 10 && p.mx < li[j].r + 20 && p.mx > li[j].x - 20 ? 1 : 0; hot[j] += (on - hot[j]) * 0.07; if (hot[j] < 0.004) hot[j] = 0;
        }
        function each(fn) { for (j = 0; j < 4; j++) for (k = 0; k < LINES[j]; k++) fn(j * PI / 2 + (k / (LINES[j] - 1) - 0.5) * WIDE * PI / 2 - T * 0.00034, j, k); }
        g.beginPath(); each(function (th) { line(th, 0, SEG * run); }); A.ink(g, C.stone);
        g.beginPath(); each(function (th, j, k) { part(th, T * 0.03 + j * 61 + k * 23.7, SEG * 0.3); part(th, T * 0.03 + j * 61 + k * 23.7 + SEG / 2, SEG * 0.2); }); A.ink(g, C.cream);
        for (i = 0; i < 4; i++) if (hot[i]) { g.beginPath(); each(function (th, j) { if (j === i) line(th, 0, SEG * run * hot[i]); }); A.ink(g, C.cream, 1 + 1.1 * hot[i]); }
        /* The near side of the hoops is solid: the streams pass behind it. */
        for (i = 0; i < N; i++) {
          k = stood(i); if (!k) continue; f = i * TAU / N; var w = slim[i];
          g.beginPath(); facing(f - w, r); arc(g, f - w, mid - half, mid - half + 2 * half * k, 20); facing(f + w, r); arc(g, f + w, mid - half + 2 * half * k, mid - half, 20, true); g.closePath(); g.fillStyle = C.night; g.fill(); A.ink(g, C.mist);
          g.beginPath(); for (j = -1; j <= 1; j++) { facing(f + j * w / 2, r); arc(g, f + j * w / 2, mid - half, mid - half + 2 * half * k, 18); } A.ink(g, C.smoke);
        }
        g.restore();
      }
    };
  });

  /* 2. The gap. One round of the ground, cut clean out and lifted clear of it.
     The same lines and the same layers, touching nothing, and still running. */
  KG.scene('.sx-gap', function (s) {
    var cam = KG.camera(), q = cam.o, sm, R, cx, cy, X0, X1, ZF = -2.7, ZN = 1.5, D = 0.56, GX, n, M, LN, PL, dist = 7.5, TILT = 0.27, near = 0, L1 = 0.2, LV, LM;
    function pt(g, x, y, z, m) { cam.at(x, y, z); if (m) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); }
    /* Part of a circle at a height, from angle a to b. 0 is right, PI/2 is toward us. */
    function arc(g, y, a, b, m) { var n = Math.max(2, Math.ceil(Math.abs(b - a) / 0.06)), i, t; for (i = 0; i <= n; i++) { t = a + (b - a) * i / n; pt(g, cos(t), y, sin(t), m && !i); } }
    return {
      settle: 4450, live: true,
      build: function () {
        var b = s.box('.sx-art'), r = KG.rng(8), i; sm = s.W < 1001;
        R = sm ? Math.min(b.h / 2.75, s.W * 0.36) : Math.min(b.h / 2.95, (s.box('.sx-text').x - 24) * 0.385);
        // The text can still be stacked while the canvas is already wide.
        // Wait for layout before using the radius as a divisor and loop step.
        if (!Number.isFinite(R) || R < 12) return false;
        cx = sm ? s.W * 0.46 : s.box('.sx-text').x - 24 - R * 1.14; cy = b.b - R * 1.22; GX = clamp(13.5 / R, 0.03, 0.085); M = Math.round(clamp(R * 0.58, 84, 260)); LV = []; for (var k = L1, st = (sm ? 3.4 : 3.8) / (D * R); k < 1; k += st, st *= sm ? 1.13 : 1.085) LV.push(k); LM = Math.round(LV.length * 0.55);
        cam.set(0, TILT, dist, R, cx, cy, 0); X0 = -Math.ceil((cx + 20) / R * 1.4 / GX) * GX; X1 = Math.ceil((s.W - cx + 20) / R * 1.4 / GX) * GX; n = Math.round((X1 - X0) / GX); LN = []; for (i = 0; i <= n; i++) LN.push({ x: X0 + i * GX, r: r() * 9, s: 0.00022 + 0.00012 * r(), on: r() > 0.9 });
        PL = []; for (var x = -Math.floor(1 / GX) * GX; x < 1; x += GX) PL.push({ x: x, c: Math.sqrt(Math.max(0, 1 - x * x)), r: r() * 9, s: 0.00026 + 0.0001 * r(), on: r() > 0.74 });
      },
      draw: function (g, T, p) {
        var i, k, x, c, l, go = inout(T / 2000), up = inout((T - 2450) / 1950), lr = inout((T - 1650) / 850), press = p.on * bell((p.mx - cx) / (R * 2), 1);
        near += (press - near) * 0.05; var h = up * (D + 0.6 + 0.05 * sin(T * 0.0008) + 0.1 * near), tw = 0.045 * up * sin(T * 0.00047);
        var zE = lerp(ZF, ZN, Math.min(1, go * 1.25)), dE = clamp(go * 5 - 4, 0, 1);
        /* The ground. Once the round is up, its hole is painted over this. */
        g.beginPath(); for (i = 0; i <= n; i++) { x = LN[i].x; pt(g, x, 0, ZF, 1); pt(g, x, 0, zE); } A.ink(g, C.stone);
        /* What travels on it. A line that was cut goes no farther than the rim. */
        g.beginPath(); for (i = 0; i <= n; i++) { l = LN[i]; if (!l.on) continue; x = l.x; c = Math.abs(x) < 1 ? -Math.sqrt(1 - x * x) : ZN; var u = mod(T * l.s + l.r, 1.5) * (ZN - ZF + 0.5) + ZF, a = Math.max(ZF, u - 0.5), z = Math.min(c, u); if (z - a > 0.01 && T > 2000 + l.r * 100) { pt(g, x, 0, a, 1); pt(g, x, 0, z); } } A.ink(g, C.cream, 1.5);
        /* Its cut edge: a crust, then strata that open up until they are gone. */
        if (dE > 0) {
          g.beginPath(); for (i = 0; i < 2 * n; i++) { x = X0 + i * GX / 2; pt(g, x, 0, ZN, 1); pt(g, x, -L1 * D * dE, ZN); } A.ink(g, C.mist);
          g.beginPath(); for (k = 0; k < LM; k++) { pt(g, X0, -LV[k] * D, ZN, 1); pt(g, lerp(X0, X1, dE), -LV[k] * D, ZN); } A.ink(g, C.stone);
          g.beginPath(); for (k = LM; k < LV.length; k++) { pt(g, X0, -LV[k] * D, ZN, 1); pt(g, lerp(X0, X1, dE), -LV[k] * D, ZN); } A.ink(g, C.smoke);
        }
        g.beginPath(); pt(g, X0, 0, ZF, 1); pt(g, lerp(X0, X1, go), 0, ZF); if (dE > 0) { pt(g, X0, 0, ZN, 1); pt(g, lerp(X0, X1, dE), 0, ZN); } A.ink(g, C.cream);
        /* The hole, and the far wall of it. */
        var cut = inout((T - 900) / 900); if (cut <= 0) return;
        if (up > 0) {
        g.save(); g.beginPath(); arc(g, 0, 0, TAU, 1); g.closePath(); g.clip(); g.fillStyle = C.night; g.fillRect(0, 0, s.W, s.H);
        g.beginPath(); for (i = 0; i < M; i++) { a = PI + (i + 0.5) / M * PI; pt(g, cos(a), 0, sin(a), 1); pt(g, cos(a), -D * L1, sin(a)); } A.ink(g, C.stone);
        g.beginPath(); LV.forEach(function (k) { arc(g, -D * k, PI, TAU, 1); }); A.ink(g, C.smoke); g.restore();
        }
        g.beginPath(); arc(g, 0, -PI / 2, -PI / 2 + TAU * cut, 1); A.ink(g, C.cream, 1.8);
        if (lr <= 0) return;
        /* The round itself: its lid is the one solid thing here. The light
           spreads from its middle first, and only then does it come up. */
        var y0 = h, y1 = h - D, e = Math.acos(1 / (dist * cos(TILT))), a0 = PI / 2 - e, a1 = PI / 2 + e, ct = cos(tw), st = sin(tw);
        g.save(); if (y1 < 0) { g.beginPath(); g.moveTo(0, 0); g.lineTo(s.W, 0); pt(g, 1, 0, 0); g.lineTo(s.W, q[1]); arc(g, 0, 0, PI); g.lineTo(0, q[1]); g.closePath(); g.clip(); }
        if (up > 0) {
        g.beginPath(); arc(g, y0, a1, a0 + TAU, 1); arc(g, y1, a0, a1); g.closePath(); g.fillStyle = C.night; g.fill();
        function side(st, d0, d1, tone) { g.beginPath(); for (var i = 0; i < 2 * M; i += st) { var a = mod((i + 0.5) / M * PI + tw, TAU); if (a < a0 || a > a1) continue; var c = cos(a), z = sin(a); pt(g, c, y0 - d0 * D, z, 1); pt(g, c, y0 - d1 * D, z); } A.ink(g, tone); }
        side(1, 0, L1, C.cream);
        g.beginPath(); LV.forEach(function (k) { arc(g, y0 - k * D, a0, a1, 1); }); A.ink(g, C.mist);
        g.beginPath(); arc(g, y1, a0, a1, 1); pt(g, cos(a0), y0, sin(a0), 1); pt(g, cos(a0), y1, sin(a0)); pt(g, cos(a1), y0, sin(a1), 1); pt(g, cos(a1), y1, sin(a1)); A.ink(g, C.cream, 1.8);
        }
        g.beginPath(); for (i = 0; i <= 120; i++) pt(g, lr * cos(i / 120 * TAU), y0, lr * sin(i / 120 * TAU), !i); g.closePath(); g.fillStyle = C.cream; g.fill(); if (up > 0) A.ink(g, C.cream, 1.8);
        function lid(x, z, m) { pt(g, x * ct - z * st, y0, z * ct + x * st, m); }
        g.beginPath(); PL.forEach(function (l) { l.e = Math.sqrt(Math.max(0, lr * lr - l.x * l.x)); if (l.e) { lid(l.x, -l.e, 1); lid(l.x, l.e); } }); A.ink(g, C.night);
        g.beginPath(); PL.forEach(function (l) { if (!l.on) return; var u = mod(T * l.s + l.r, 1.1) * (2 * l.c + 0.6) - l.c, a = Math.max(-l.e, u - 0.6), z = Math.min(l.e, u); if (z - a > 0.01) { lid(l.x, a, 1); lid(l.x, z); } }); A.ink(g, C.night, sm ? 2.2 : 3);
        g.restore();
      }
    };
  });

  /* 3. Everything. One solid, split finer and finer. The first is an icosahedron;
     each one after it has its faces cut into more triangles, with the new corners
     pushed out to the same sphere, so the row comes ever closer to whole. All are the
     same size and stand on one floor, in a row that comes toward us. They are
     cut by one set of parallel planes; a face keeps more of its cuts the more
     it faces the light. */
  KG.scene('.sx-all', function (s) {
    var sm, li, n, base, hot = [], x0, f, cx, B = [], M, SOL = [], AX = [0.30, 0.93, -0.22], LX = -0.46, LY = 0.66, LZ = -0.59, LIFT = 0.16, SEE = [], INK = [[], [], [], [], [], [], []];
    /* Frequency v: every face of the icosahedron in v * v triangles, corners shared. */
    function solid(v) {
      var t = (1 + Math.sqrt(5)) / 2, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]],
        Q = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], V = [], F = [], at = {};
      /* Stand it on a corner: turn the first corner straight up. */
      var l0 = Math.hypot(1, t), ca = t / l0, sa = 1 / l0; P = P.map(function (p) { return [p[0] * ca + p[1] * sa, p[1] * ca - p[0] * sa, p[2]]; });
      function put(x, y, z) { var l = Math.hypot(x, y, z), k = Math.round(x / l * 1e4) + '_' + Math.round(y / l * 1e4) + '_' + Math.round(z / l * 1e4); if (at[k] == null) { at[k] = V.length; V.push([x / l, y / l, z / l]); } return at[k]; }
      Q.forEach(function (q) {
        var a = P[q[0]], b = P[q[1]], c = P[q[2]], R = [], i, j;
        for (i = 0; i <= v; i++) { R[i] = []; for (j = 0; j <= i; j++) R[i][j] = put(a[0] * (v - i) + b[0] * (i - j) + c[0] * j, a[1] * (v - i) + b[1] * (i - j) + c[1] * j, a[2] * (v - i) + b[2] * (i - j) + c[2] * j); }
        for (i = 0; i < v; i++) for (j = 0; j <= i; j++) { F.push([R[i][j], R[i + 1][j], R[i + 1][j + 1]]); if (j < i) F.push([R[i][j], R[i + 1][j + 1], R[i][j + 1]]); }
      });
      F = F.map(function (q) { var a = V[q[0]], b = V[q[1]], c = V[q[2]], nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), l = Math.hypot(nx, ny, nz), o = nx * a[0] + ny * a[1] + nz * a[2] < 0 ? -1 : 1; return { a: q[0], b: o > 0 ? q[1] : q[2], c: o > 0 ? q[2] : q[1], n: [nx * o / l, ny * o / l, nz * o / l], s: [0, 0, 0, 0, 0, 0], l: 0 }; });
      return { V: V, F: F };
    }
    return {
      settle: 3400, live: true,
      build: function () {
        var b = s.box('.sx-art'), t = s.box('.sx-lead'), h = s.box('h2'), i; sm = s.W < 1001;
        li = [].map.call(s.host.querySelectorAll('.en-all li'), function (e) { return s.box(e); }); n = li.length; for (i = 0; i < n; i++) if (hot[i] == null) hot[i] = 0;
        x0 = sm ? t.x : h.x + 3; base = Math.round(b.b - (sm ? 8 : 20)) + 0.5;
        var wide = s.W - x0, H1 = (base - (sm ? b.y + 12 : 34)) * 1.1, q = (t.r + 30 - x0) / wide, H0 = sm ? H1 * 0.34 : Math.min(H1 * 0.36, (base - t.b - 44 - H1 * q) / (1 - q));
        var xv = x0 - wide * H0 / (H1 - H0); cx = s.W * 0.5; f = s.W * 1.25;
        /* Where they stand: the row runs to the vanishing point xv on the floor line. */
        var dx = (cx - xv) / f, Z = 2 * f / H0, X = (x0 + H0 / 2 - cx) * Z / f; B = [];
        for (i = 0; i < 9; i++) { var z = Z - i * 1.95 / Math.hypot(dx, 1), x = X + dx * (Z - z), r = f / z; if (z < 1.6 || cx + x * r - r > s.W + 4) break; B.push({ x: x, z: z, r: r, hot: 0, open: 0 }); if (!SOL[i]) SOL[i] = solid(i + 1); }
        M = B.length;
      },
      draw: function (g, T, p) {
        var i, j, k, o, m, e, vx, vy, vz, spin = 0.35 + T * 0.00011 + 0.5 * p.x, ca = cos(spin), sa = sin(spin), R = sm ? 120 : 190;
        for (i = 0; i < n; i++) { var b = li[i]; hot[i] = p.on > 0.2 && p.mx > b.x - 8 && p.mx < b.r + 8 && p.my > b.y - 10 && p.my < b.b + 10 ? 1 : 0; }
        /* The pointer opens one solid: the nearest of those under it. */
        var top = -1; if (p.on > 0.05) for (m = 0; m < M; m++) { o = B[m]; var qx = p.mx - cx - o.x * o.r, qy = p.my - base + o.r; if (qx * qx + qy * qy < o.r * o.r * 1.04) top = m; }
        for (m = 0; m < M; m++) {
          o = B[m]; o.open += ((m === top ? 1 : 0) - o.open) * 0.09; if (o.open < 0.003) o.open = 0; e = inout(clamp((T - 190 * m) / 1500, 0, 1)); if (e <= 0) continue;
          k = 0; for (i = 0; i < n; i++) if (hot[i] && Math.min(M - 1, Math.floor(i / n * M)) === m) k = 1; o.hot += (k - o.hot) * 0.07; if (o.hot < 0.003) o.hot = 0;
          var S = SOL[m], V = S.V, F = S.F, N = V.length, W = o.W || (o.W = new Float32Array(N * 3)), U = o.U || (o.U = new Float32Array(N * 2)), D = (s.small ? 2.6 : 3) / o.r;
          for (i = 0; i < N; i++) { var v = V[i], x = v[0] * ca - v[2] * sa, z = v[0] * sa + v[2] * ca; W[i * 3] = x * e; W[i * 3 + 1] = v[1] * e; W[i * 3 + 2] = z * e; j = f / (o.z + z * e); U[i * 2] = cx + (o.x + x * e) * j; U[i * 2 + 1] = base - (1 + v[1]) * e * j; }
          /* The faces that show, each with its own three corners: near the pointer a face comes off along its normal. */
          var see = 0, near = o.open * p.on;
          g.globalAlpha = 1; g.fillStyle = g.strokeStyle = C.night; g.lineWidth = 7; g.beginPath();
          for (i = 0; i < F.length; i++) {
            var q = F[i], nn = q.n, nx = nn[0] * ca - nn[2] * sa, nz = nn[0] * sa + nn[2] * ca, ny = nn[1], a = q.a * 3;
            vx = W[a] + o.x; vy = W[a + 1] + e; vz = W[a + 2] + o.z; var face = -(vx * nx + vy * ny + vz * nz); if (face <= 0) continue;
            SEE[see++] = q; var c = q.s, ia = q.a * 2, ib = q.b * 2, ic = q.c * 2; c[0] = U[ia]; c[1] = U[ia + 1]; c[2] = U[ib]; c[3] = U[ib + 1]; c[4] = U[ic]; c[5] = U[ic + 1];
            g.moveTo(c[0], c[1]); g.lineTo(c[2], c[3]); g.lineTo(c[4], c[5]); g.closePath();
            var lit = clamp(nx * LX + ny * LY + nz * LZ, 0, 1); q.l = lerp(0.04 + 3.3 * lit * lit, 3, o.hot);
            var mx = (c[0] + c[2] + c[4]) / 3, my = (c[1] + c[3] + c[5]) / 3, up = 0.5 * o.hot;
            if (near) { var ex = mx - p.mx, ey = my - p.my; up = Math.max(up, near * Math.exp(-(ex * ex + ey * ey) / (R * R))); }
            if (up > 0.004) { face = clamp((face / Math.sqrt(vx * vx + vy * vy + vz * vz) - 0.28) / 0.42, 0, 1); up *= face * face * (3 - 2 * face);   /* those seen edge on stay put, so the outline stays clean */ var tx = nx * up * LIFT * o.r, ty = -ny * up * LIFT * o.r, sh = 1 - 0.16 * up; q.l = lerp(q.l, 3, up * 0.8); for (j = 0; j < 6; j += 2) { c[j] = mx + (c[j] - mx) * sh + tx; c[j + 1] = my + (c[j + 1] - my) * sh + ty; } }
          }
          g.fill(); g.stroke();   /* its own dark first: a nearer solid covers the one behind */
          /* The cuts, every fourth one first. The ones between come in by tone, so nothing pops as it turns. */
          for (i = 0; i < see; i++) {
            q = SEE[i]; c = q.s; var i1 = 0, i2 = 2, i3 = 4, tt, A1 = q.a * 3, B1 = q.b * 3, C1 = q.c * 3;
            var ha = (W[A1] * AX[0] + W[A1 + 1] * AX[1] + W[A1 + 2] * AX[2]) / D, hb = (W[B1] * AX[0] + W[B1 + 1] * AX[1] + W[B1 + 2] * AX[2]) / D, hc = (W[C1] * AX[0] + W[C1 + 1] * AX[1] + W[C1 + 2] * AX[2]) / D;
            if (ha > hb) { tt = ha; ha = hb; hb = tt; tt = i1; i1 = i2; i2 = tt; } if (hb > hc) { tt = hb; hb = hc; hc = tt; tt = i2; i2 = i3; i3 = tt; } if (ha > hb) { tt = ha; ha = hb; hb = tt; tt = i1; i1 = i2; i2 = tt; }
            for (k = Math.ceil(ha); k <= hc; k++) {
              var tone = Math.round(clamp(q.l - (k & 1 ? 2 : k & 2 ? 1 : 0), 0, 1) * 6); if (!tone) continue;
              var u = (k - ha) / (hc - ha || 1), j0 = k < hb ? i1 : i2, j1 = k < hb ? i2 : i3, w = k < hb ? (k - ha) / (hb - ha || 1) : (k - hb) / (hc - hb || 1), L = INK[tone];
              L.push(c[i1] + (c[i3] - c[i1]) * u, c[i1 + 1] + (c[i3 + 1] - c[i1 + 1]) * u, c[j0] + (c[j1] - c[j0]) * w, c[j0 + 1] + (c[j1 + 1] - c[j0 + 1]) * w);
            }
          }
          for (j = 1; j <= 6; j++) { L = INK[j]; if (!L.length) continue; g.beginPath(); for (i = 0; i < L.length; i += 4) { g.moveTo(L[i], L[i + 1]); g.lineTo(L[i + 2], L[i + 3]); } g.globalAlpha = j / 6 * 0.92; A.ink(g, C.mist); L.length = 0; }
          g.globalAlpha = 1;
          g.beginPath(); for (i = 0; i < see; i++) { c = SEE[i].s; g.moveTo(c[0], c[1]); g.lineTo(c[2], c[3]); g.lineTo(c[4], c[5]); g.closePath(); } A.ink(g, C.cream, s.small ? 0.8 : 1);
        }
        g.beginPath(); seg(g, x0, base, lerp(x0, s.W + 10, inout(T / 1400)), base); A.ink(g, C.cream, sm ? 2 : 3);
      }
    };
  });
})();
