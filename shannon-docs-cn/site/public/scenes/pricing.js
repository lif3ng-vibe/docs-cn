/* Pricing hero: one flat line. Every hairline is a scan, and they keep rising
   in steps until they run off the top of the frame. The heavy line under them
   is the price. The pointer lifts the scans around it; the price stays flat. */
KG.scene('.kh-flat', function (s) {
  var C = KG.C, PITCH = 4, n = 0, base = 0, rows = [], cap;
  return {
    settle: 2300,
    build: function () {
      var r = KG.rng(8), word = s.box('h1'), i, q, u, step = 0; PITCH = 3;
      base = s.L - (s.small ? 26 : 30); n = Math.ceil(s.W / PITCH) + 1; cap = new Float32Array(n);
      /* Three skylines, one behind another; each is a run of steps. */
      rows = [{ tone: C.cream, at: 0 }, { tone: C.stone, at: 1 }, { tone: C.rule, at: 2 }];
      var edge = word.r + 14, low = base - word.b - word.h * 0.135 - (s.small ? 5 : 10);   /* clear of the descender */
      /* How far the pointer may lift a line: under the word, up to just below it;
         past the word, more and more. It scales the lift, so nothing goes flat. */
      for (i = 0; i < n; i++) { q = KG.clamp((i * PITCH - edge) / (s.small ? 90 : 220), 0, 1); cap[i] = i * PITCH < edge ? low - 4 : -s.L * 0.34 * q * q * (3 - 2 * q); }
      rows.forEach(function (row, k) {
        row.h = new Float32Array(n); i = 0;
        while (i < n) {
          var wide = Math.round((s.small ? 7 : 13) + r() * (s.small ? 9 : 17)), q;
          u = i * PITCH / edge; step = u < 1 ? low * (0.12 + 0.84 * u * u) * [0.8, 0.9, 1][k] : 0;
          if (u >= 1) { q = (i * PITCH - edge) / (s.W - edge); step = low + (s.L * 1.3 - low) * (0.12 + 0.88 * q) * (0.45 + 0.55 * q) * [1.02, 1.5, 2.2][k] + (r() - 0.3) * 46; }
          for (q = 0; q < wide && i < n; q++, i++) row.h[i] = step;
        }
      });
    },
    draw: function (g, T, p) {
      var k, i, x, h, w = s.small ? 80 : 150, flat = KG.inout(T / 700);
      for (k = 2; k >= 0; k--) {
        var row = rows[k]; g.strokeStyle = row.tone; g.beginPath();
        for (i = row.at; i < n; i += 3) {
          x = i * PITCH + 0.5; h = row.h[i] * KG.ease((T - 350 - x / s.W * 1100) / 750);
          if (p.on > 0.002) { var d = (x - p.mx) / w; if (d * d < 9) h += p.on * Math.exp(-d * d) * (cap[i] > 0 ? Math.max(0, cap[i] - row.h[i]) : -cap[i]); }
          /* It stands on a floor that carries it on down, into the page. */
          if (h > 0.5) { g.moveTo(x, base + Math.min(h, s.H - base)); g.lineTo(x, base - h); }
        }
        g.stroke();
      }
      g.fillStyle = C.night; g.fillRect(0, base - 5, s.W * flat, 11); g.fillStyle = C.mist; g.fillRect(0, base, s.W * flat, 1);
    }
  };
});

/* Pricing closing: one price, every module. Each square is the one around it,
   turned a little further and set inside it, down to one solid square: the one
   price. The first one leans beside the copy and holds all the rest, so nothing
   runs out under the words. The pointer winds and unwinds the turn. */
KG.scene('.kc-nest', function (s) {
  var C = KG.C, N = 0, STEP = 0.036, CORE = 0, LEAN = 0, cx = 0, cy = 0, R = 0;
  return {
    settle: 2600,
    build: function () {
      /* The outermost square leans beside the words, above them on a phone, and
         runs off the far edge. Its near side passes just clear of the longest
         line. Every other square is inside it. */
      var h = s.box('h2'), b = s.box('.p2-btn-ghost'), half, co, si;
      CORE = s.small ? 13 : 19; LEAN = s.small ? 0.12 : -0.3; co = Math.cos(LEAN); si = Math.sin(-LEAN);
      if (s.small) { half = Math.max(s.W * 0.58, (h.y - 34) * 0.6); cx = s.W * 0.5; cy = h.y - 26 - (half - (h.x + h.w * 0.72 - cx) * si) / co; }
      else {
        var tab = s.W < 1000;   /* a tablet has room for it only above the buttons */
        half = tab ? s.W * 0.26 : Math.max(s.H * 0.5, Math.min(s.H * 0.6, s.W * 0.22)); cy = s.H * (tab ? 0.235 : 0.43);
        cx = h.r + 52 + (half - (h.y + h.h * 0.52 - cy) * si) / co;
        if (cy + half * (co + si) > b.y - 20) cx = Math.max(cx, b.r + 52 + (half - (b.y - cy) * si) / co);
      }
      R = half * Math.SQRT2; N = Math.ceil(Math.log(CORE * 2.5 / R) / Math.log(Math.sqrt(STEP * STEP + (1 - STEP) * (1 - STEP))));
    },
    draw: function (g, T, p) {
      var t = STEP, shrink = Math.sqrt(t * t + (1 - t) * (1 - t)), turn = Math.atan2(t, 1 - t), wind = KG.lerp(KG.ease(T / 2400), p.x, p.on), a = 0.7854 + LEAN, r = R, i, j, q = 0;
      var tones = [C.smoke, C.stone, C.mist, C.cream], cuts = [N * 0.24, N * 0.5, N * 0.78, 1e9];
      g.save();
      for (i = 0; i < N; i++) {
        if (i === 0 || i >= cuts[q]) { if (i) { g.stroke(); q++; } g.strokeStyle = tones[q]; g.beginPath(); }
        var c = Math.cos(a) * r, d = Math.sin(a) * r; g.moveTo(cx + c, cy + d); g.lineTo(cx - d, cy + c); g.lineTo(cx - c, cy - d); g.lineTo(cx + d, cy - c); g.closePath();
        r *= shrink; a += turn * wind;
      }
      g.stroke(); r = CORE * KG.ease((T - 900) / 500); c = Math.cos(a) * r; d = Math.sin(a) * r;
      g.fillStyle = C.cream; g.beginPath(); g.moveTo(cx + c, cy + d); g.lineTo(cx - d, cy + c); g.lineTo(cx - c, cy - d); g.lineTo(cx + d, cy - c); g.fill(); g.restore();
    }
  };
});
