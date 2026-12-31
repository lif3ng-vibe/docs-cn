/* Trust hero: a hyperboloid. It curves everywhere, and every line in it is
   straight: two sets of rods, leaning opposite ways, between two rings. Turning
   one ring against the other pulls the waist in. Nothing bends to do it. We
   look along it from outside the wide end, so it opens toward us. */
KG.scene('.kh-straight', function (s) {
  var C = KG.C, TONES = [C.rule, C.smoke, C.stone, C.mist, C.cream], CUT = [0, 0.2, 0.36, 0.52, 0.7, 1], n = 96, cam = KG.camera(), V = { yaw: -1.12, pit: 0.5, dist: 3.3, k: 0.34, cx: 0.6, cy: 0.175 }, ROD = 3.4, cx = 0, cy = 0;
  function half(tw) { var ch = 2 * Math.sin(tw); return Math.sqrt(ROD * ROD - ch * ch) / 2; }
  function view(px, py) { if (s.small) cam.set(-0.95, 0.2 + py * 0.02, 4.4, s.W * 0.4, cx, cy, 0); else cam.set(V.yaw - px * 0.02, V.pit + py * 0.03, V.dist, Math.min(s.W * V.k, s.L * 0.66), cx, cy, 0); }
  return {
    live: true, settle: 2800,
    build: function () {
      var h1 = s.box(s.host.querySelector('h1')), words = [].map.call(s.host.querySelectorAll('h1 span, .kh-sub, .p2-cta-row a'), function (el) { return s.box(el); }), up = 0, over = 0, low = -1e9, q, i, k, e;
      n = s.small ? 56 : 104; cx = s.W * (s.small ? 0.56 : V.cx); cy = s.small ? 0 : s.L * V.cy;
      /* Place it from the words, at every turn the pointer can give it: first
         lift the far ring off the headline, then slide the near end clear. */
      function each(fn) { for (q = 0; q < 8; q++) { var tw = 1.18 + (q & 1 ? 0.13 : -0.13), h = half(tw); view(q & 2 ? 1 : -1, q & 4 ? 1 : -1); for (k = -1; k < 2; k += 2) for (i = 0; i < 120; i++) { e = i / 120 * 2 * Math.PI; fn(cam.at(-h, Math.cos(e), Math.sin(e)), cam.at(h, Math.cos(e + k * 2 * tw), Math.sin(e + k * 2 * tw))); } } }
      if (s.small) { each(function (a, b) { low = Math.max(low, a[1], b[1]); }); cy = h1.y - 28 - low; return; }
      each(function (a, b) { if (b[0] < words[0].r + 24) up = Math.max(up, b[1] + 26 - h1.y); }); cy -= up;
      each(function (a, b) { words.forEach(function (w) {
        var t = w.y - 24, d = w.b + 24, dy = b[1] - a[1], u = KG.clamp((t - a[1]) / dy, 0, 1), v = KG.clamp((d - a[1]) / dy, 0, 1); if (Math.abs(u - v) < 1e-6) return;
        over = Math.max(over, w.r + 30 - Math.min(a[0] + (b[0] - a[0]) * u, a[0] + (b[0] - a[0]) * v));
      }); }); cx += over;
    },
    draw: function (g, T, p) {
      var t = T / 1000, open = KG.inout(T / 2600), tw = (1.18 + 0.07 * Math.sin(t * 0.22) + p.x * 0.06) * (0.35 + 0.65 * open), i, j, k, B = [[], [], [], [], []], o, x0, y0, x1, y1;
      /* Rods keep their length, so the rings close up as the twist grows. */
      var hgt = half(tw), spin = t * 0.07;
      view(p.x, p.y);
      for (k = 0; k < 2; k++) for (i = 0; i < n; i++) {
        var a = spin + i / n * 2 * Math.PI, b = a + (k ? -2 : 2) * tw, grow = KG.ease((T - 200 - (i * 37 % n) / n * 900) / 1500), f, u; if (grow <= 0) continue;
        var ya = Math.cos(a), za = Math.sin(a), yb = Math.cos(b), zb = Math.sin(b);
        /* The tones are rings round the axis, darker the farther along they are. */
        for (j = 0; j < 5; j++) {
          f = CUT[j]; u = Math.min(grow, CUT[j + 1]); if (u - f < 0.0005) continue;
          o = cam.at(-hgt + 2 * hgt * f, ya + (yb - ya) * f, za + (zb - za) * f); x0 = o[0]; y0 = o[1]; o = cam.at(-hgt + 2 * hgt * u, ya + (yb - ya) * u, za + (zb - za) * u); B[j].push(x0, y0, o[0], o[1]);
        }
      }
      for (k = 0; k < 5; k++) { g.beginPath(); for (i = 0; i < B[k].length; i += 4) { g.moveTo(B[k][i], B[k][i + 1]); g.lineTo(B[k][i + 2], B[k][i + 3]); } g.strokeStyle = TONES[k]; g.stroke(); }
    }
  };
});

/* Closing: a lattice you can see straight through. From most places it is a
   thicket; as it turns, whole streets open at once and the far side shows. */
KG.scene('.kc-through', function (s) {
  var C = KG.C, TONES = [C.rule, C.smoke, C.stone, C.mist, C.cream], n = 8, cam = KG.camera(), YAW = -0.17, PIT = 0.14;
  return {
    live: true, settle: 2600,
    build: function () { n = s.small ? 6 : 8; },
    draw: function (g, T, p) {
      var t = T / 1000, i, j, k, m, f, B = [[], [], [], [], []], h = (n - 1) / 2, P = 7, yaw = YAW + 0.16 * Math.sin(t * 0.13) + p.x * 0.3, pit = PIT + 0.05 * Math.sin(t * 0.1 + 1) + p.y * 0.18;
      if (s.small) cam.set(yaw, pit, 15, s.W * 0.135, s.W * 0.55, s.W * 0.62, 0); else cam.set(yaw, pit, 15, s.H * 0.124, s.W * 0.19, s.H * 0.5, 0);
      for (k = 0; k < 3; k++) for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        var grow = KG.inout((T - (i + j + k * 2) * 70) / 1300); if (grow <= 0) continue;
        var u = i - h, v = j - h, l = h * grow, o, sx, sy, sd;
        for (m = 0; m <= P; m++) {
          f = -l + 2 * l * m / P; o = k === 0 ? cam.at(f, u, v) : k === 1 ? cam.at(u, f, v) : cam.at(u, v, f);
          if (m) { var d = (sd + o[2]) / 2; B[KG.clamp(Math.floor((20.4 - d) / 2.15), 0, 4)].push(sx, sy, o[0], o[1]); }
          sx = o[0]; sy = o[1]; sd = o[2];
        }
      }
      for (k = 0; k < 5; k++) { g.beginPath(); for (i = 0; i < B[k].length; i += 4) { g.moveTo(B[k][i], B[k][i + 1]); g.lineTo(B[k][i + 2], B[k][i + 3]); } g.strokeStyle = TONES[k]; g.stroke(); }
    }
  };
});
