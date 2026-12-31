/* Community hero: offense is scaling, access to defense should too. Rings
   join one at a time at a single point, each a golden angle round from the
   last, and every one that has joined moves outward as the crowd grows: a seed
   head. It is turned a little toward the words, so on that side the rings
   crowd together and close up to nothing at the rim, and on the far side they
   open out and run off the frame. The words stand clear of the rim. The crowd
   makes room for the pointer. */
KG.scene('.kh-rings', function (s) {
  var C = KG.C, GOLD = Math.PI * (3 - Math.sqrt(5)), P = 0.6, full = 2400, c = 1, R = 1, cx = 0, cy = 0, ax = 0, ay = 0, size = 1, TONES = [C.cream, C.mist, C.stone, C.smoke], bin = [[], [], [], [], []], M = full + 4000, cs = new Float32Array(M), sn = new Float32Array(M);
  for (var m = 0; m < M; m++) { cs[m] = Math.cos(m * GOLD); sn[m] = Math.sin(m * GOLD); }
  return {
    live: true, settle: 2900,
    build: function () {
      /* The rim passes just clear of the words: beside them, or above them
         where the frame is narrow. near: how far the finding stands from it. */
      var low = s.W <= 900, b = s.box('h1'), e, near, range = document.createRange(), r = 0;
      s.host.querySelectorAll('h1 span, .kh-sub').forEach(function (q) { range.selectNodeContents(q); r = Math.max(r, range.getBoundingClientRect().right - s.host.getBoundingClientRect().left); });
      if (low) { e = b.y - (s.small ? 24 : 38); R = Math.max(s.W * 0.78, e * 0.72); near = e * 0.5; cx = s.W * 0.6; cy = e - R; }
      else { e = r + 46; R = Math.max(s.L * 0.72, (s.W - e) * 0.7); near = (s.W - e) * 0.56; cx = e + R; cy = s.L * 0.46; }
      var a = KG.clamp(1 - near / R, 0, 0.62); ax = low ? 0 : -a; ay = low ? a : 0;
      full = s.small ? 1500 : 2400; c = Math.pow(full, -P); size = c * Math.sqrt(2 * P) * 0.79;
    },
    draw: function (g, T, p) {
      var q = KG.inout(T / 2500), N = full * Math.max(0.0001, q * q) + Math.max(0, T - 1800) / 700, i = Math.floor(N), k, a, r, n, x, y, w, u, v, z, dx, dy, d, e, flat = 1 - ax * ax - ay * ay;
      for (k = 0; k < 5; k++) bin[k].length = 0;
      for (k = 0; k < full && i - k >= 0; k++) {
        a = N - (i - k); n = i - k; w = Math.pow(a, P); r = c * w; if (r >= 1) break;
        x = r * (n < M ? cs[n] : Math.cos(n * GOLD)); y = r * (n < M ? sn[n] : Math.sin(n * GOLD));
        /* Turn the disk: a map of the disk onto itself that keeps every circle
           a circle and only changes how large it is. */
        u = 1 + ax * x + ay * y; v = ax * y - ay * x; d = u * u + v * v; dx = x + ax; dy = y + ay;
        x = cx + R * (dx * u + dy * v) / d; y = cy + R * (dy * u - dx * v) / d;
        /* At the rim the rings close up. */
        e = KG.clamp((1 - r) / 0.3, 0, 1); z = R * flat / d * size * w / Math.sqrt(a + 1) * Math.min(1, a) * e * (2 - e);
        /* The rim holds still, so the crowd never reaches the words. */
        if (p.on > 0.001) { dx = x - p.mx; dy = y - p.my; d = Math.hypot(dx, dy) || 1; q = p.on * Math.exp(-d / 120) * e; x += dx / d * q * 58; y += dy / d * q * 58; z *= 1 - 0.5 * q; if (d < 32) z *= 1 - p.on * (1 - KG.inout(d / 32)); }
        if (z < 0.3 || x < -z || y < -z || x > s.W + z || y > s.H + z) continue;
        /* Newest brightest; where two tones meet they mix ring by ring. */
        q = r + ((n * 0.7549) % 1 - 0.5) * 0.14; bin[q < 0.26 ? 0 : q < 0.52 ? 1 : q < 0.8 ? 2 : 3].push(x, y, z);
      }
      for (k = 3; k >= 0; k--) { g.strokeStyle = TONES[k]; g.lineWidth = 1; g.beginPath(); var b = bin[k]; for (i = 0; i < b.length; i += 3) { g.moveTo(b[i] + b[i + 2], b[i + 1]); g.arc(b[i], b[i + 1], b[i + 2], 0, 6.2832); } g.stroke(); }
    }
  };
});

/* Community closing: access to defense starts here. A fine square net hangs
   across the whole frame, and an opening is stretched into it wide enough to
   walk through. No thread is cut: each one is only moved aside, so the ones
   that were in the way crowd together at the rim. The words stand in
   the opening. The pointer tugs the net and
   takes the rim with it. */
KG.scene('.kc-mesh', function (s) {
  var C = KG.C, G = 14, DT = 0.044, J = 172, cx = 0, A = 0, B = 0, E = 3.1, ch = null, sh = null, across = null, up = null, box = null, seg = [[], [], [], []], TONES = [C.cream, C.mist, C.stone, C.smoke];
  function reach(sx, cy) { return 1 / Math.pow(Math.pow(Math.abs(sx) / A, E) + Math.pow(cy / B, E), 1 / E); }
  return {
    settle: 2400,
    build: function () {
      G = s.small ? 10 : 14; var j, q, b = { x: 1e9, y: s.box('h2').y, r: 0, b: 0 };
      /* The words themselves, not their blocks: the rim has to clear them. */
      var top = s.host.getBoundingClientRect(), range = document.createRange();
      s.host.querySelectorAll('.kc-copy h2, .kc-copy .kh-sub, .kc-copy .p2-btn').forEach(function (e) { range.selectNodeContents(e); var q = e.matches('.p2-btn') ? e.getBoundingClientRect() : range.getBoundingClientRect(); b.x = Math.min(b.x, q.left - top.left); b.r = Math.max(b.r, q.right - top.left); });
      q = s.small ? 8 : 26; box = { x: b.x - q, y: b.y - q, r: b.r + q }; cx = (box.x + box.r) / 2; E = s.small ? 6 : 3.1; q = Math.pow(2 / 0.92, 1 / E); A = (box.r - box.x) / 2 * q; B = (s.H - box.y) * q;
      ch = new Float32Array(2 * J + 1); sh = new Float32Array(2 * J + 1); across = new Float32Array(2 * J + 1); up = new Float32Array(2 * J + 1);
      for (j = -J; j <= J; j++) { q = j + J; ch[q] = Math.cosh(j * DT); sh[q] = Math.sinh(j * DT); across[q] = reach(sh[q] / ch[q], 1 / ch[q]); up[q] = reach(1 / ch[q], Math.abs(sh[q]) / ch[q]); }
    },
    draw: function (g, T, p) {
      var rx = 0, ry = 0, open = KG.inout((T - 200) / 1900), i, j, k, d, w, r, R, x, y, px = 0, py = 0, n, far = Math.max(cx, s.W - cx) + 40, on = 0, dx, dy, f, first;
      if (p.on > 0.001) { dx = p.mx - cx; dy = s.H - p.my; r = Math.hypot(dx, dy) || 1; on = p.on * KG.inout((r / reach(dx / r, Math.max(0, dy) / r) - 0.96) / 0.22); }
      for (k = 0; k < 4; k++) seg[k].length = 0;
      function put(start) {
        var X = x, Y = y, m = 1, q, a, b, u, v; if (!start && on > 0.001 && Math.hypot(X - p.mx, Y - p.my) < 420) m = Math.ceil(Math.hypot(X - rx, Y - ry) / 12);
        for (q = 1; q <= m; q++) {
          a = start ? X : rx + (X - rx) * q / m; b = start ? Y : ry + (Y - ry) * q / m;
          if (on > 0.001) { dx = p.mx - a; dy = p.my - b; f = on * 0.6 * Math.exp(-(dx * dx + dy * dy) / 26000); a += dx * f; b += dy * f; }
          if (!start && !((a < -20 && px < -20) || (a > s.W + 20 && px > s.W + 20) || (b < -20 && py < -20))) { n = (r - R * open) / Math.min(1, open * 4); n = n < 16 ? 0 : n < 62 ? 1 : n < 190 ? 2 : 3; seg[n].push(px, py, a, b); }
          px = a; py = b;
        }
        rx = X; ry = Y;
      }
      /* Threads across, then threads down, each walked by its angle about the
         foot of the opening so the tight turns get the most points. */
      for (d = G / 2; d < s.H + 30; d += G) { first = true; for (j = 0; j <= 2 * J; j++) { if (Math.abs(d * sh[j]) > far) continue; R = across[j]; w = d * ch[j]; r = Math.sqrt(w * w + open * open * R * R); x = cx + r * sh[j] / ch[j]; y = s.H - r / ch[j]; put(first); first = false; } }
      for (d = G / 2; d < far; d += G) for (k = -1; k < 2; k += 2) { first = true; for (j = J; j <= 2 * J; j++) { if (d * sh[j] > s.H + 60) break; R = up[j]; w = d * ch[j]; r = Math.sqrt(w * w + open * open * R * R); x = cx + k * r / ch[j]; y = s.H - r * sh[j] / ch[j]; put(first); first = false; } }
      for (k = 3; k >= 0; k--) { g.strokeStyle = TONES[k]; g.beginPath(); var b = seg[k]; for (i = 0; i < b.length; i += 4) { if (!i || b[i] !== b[i - 2] || b[i + 1] !== b[i - 1]) g.moveTo(b[i], b[i + 1]); g.lineTo(b[i + 2], b[i + 3]); } g.stroke(); }
    }
  };
});
