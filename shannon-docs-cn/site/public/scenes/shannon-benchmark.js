/* Benchmark hero: the price of a scan, counted out. One sheet of cloth flies
   from the right edge, and it is exactly 4,000 open squares, one for each
   dollar of a $4,000 scan. The $115 run is 115 of them, filled. The $6.10 run
   is six, lit. The whole sheet is in the frame, so the count can be checked:
   only its last column is held by the edge. The words stand in the air beside
   the free end. The pointer lifts what it passes over. */
KG.scene('.kh-4000', function (s) {
  var C = KG.C, TOTAL = 4000, SIZES = [[40, 100], [50, 80], [80, 50], [100, 40]], TONES = 9, c = 15, cols = 50, rows = 80, D = 1100, sp = 0, cp = 1, CX = 0, CY = 0, w1 = 0, w2 = 0,
    F = function () { return new Float32Array(TOTAL); }, PX = F(), PZ = F(), AT = F(), S1 = F(), C1 = F(), S2 = F(), C2 = F(), H = F(), HX = F(), HZ = F(), MX = F(), ENV = F(), DE = 0, ON = F(), K = new Uint8Array(TOTAL), tones = [], bins = [];
  var A1 = [0.225, 0.07], A2 = [0.1, -0.17];
  for (var b0 = 0; b0 < TONES + 2; b0++) { bins[b0] = new Uint16Array(TOTAL + 1); if (b0 < TONES) tones[b0] = shade(b0 / (TONES - 1) * 4); }
  function shade(t) { var L = [C.rule, C.smoke, C.stone, C.mist, C.cream], i = Math.min(3, Math.floor(t)); t -= i; return 'rgb(' + [1, 3, 5].map(function (k) { return Math.round(KG.lerp(parseInt(L[i].substr(k, 2), 16), parseInt(L[i + 1].substr(k, 2), 16), t)); }) + ')'; }
  function ground(x, y) { var q = (y - CY) / D, Z = q * D / (sp + q * cp); return [(x - CX) * (D - Z * cp) / D, Z]; }
  function quad(g, i, ex, ez, up) {
    var h = H[i], hx = HX[i] * ex, hz = HZ[i] * ez, X = MX[i], Z = PZ[i], z0 = Z - ez, z1 = Z + ez, x0 = X - ex, x1 = X + ex, y, k;
    y = h - hx - hz + up; k = D / (D - y * sp - z0 * cp); g.moveTo(CX + x0 * k, CY - (y * cp - z0 * sp) * k);
    y = h + hx - hz + up; k = D / (D - y * sp - z0 * cp); g.lineTo(CX + x1 * k, CY - (y * cp - z0 * sp) * k);
    y = h + hx + hz - up; k = D / (D - y * sp - z1 * cp); g.lineTo(CX + x1 * k, CY - (y * cp - z1 * sp) * k);
    y = h - hx + hz - up; k = D / (D - y * sp - z1 * cp); g.lineTo(CX + x0 * k, CY - (y * cp - z1 * sp) * k); g.closePath();
  }
  /* The sheet is as large as it can be with every square in the frame and the
     free end clear of the words. It may be cut 40, 50, 80 or 100 squares wide. */
  function fit() {
    var small = s.small, below = s.W <= 1000, gap = small ? 34 : 64, side = small ? 20 : 44, words = ['h1', '.kh-foot .kh-sub', '.p2-cta-row', '.kh-key'].map(function (q) { return s.box(q); }), b = 0, best = 0, pick;
    words.forEach(function (o) { b = Math.max(b, o.b); });
    var top = below ? b + gap - 8 : 30, foot = s.H - (small ? 34 : 40);
    function lay(n, m, a, cell) {                          /* where the corners fall; false if it does not fit */
      var S = Math.sin(a), P = Math.cos(a), d = s.H * (below ? 1.5 : 1.15), zf = m * cell / 2, kf = d / (d - zf * P), kb = d / (d + zf * P), tall = zf * S * (kf + kb), pad = cell * 2 * P, room = foot - top - 2 * pad, i, z, k, x, y, ok = tall <= room && zf * P < d * 0.6, cy;
      if (!ok) return null; cy = foot - pad - (room - tall) * 0.5 - zf * S * kf;
      for (i = 0; i <= 24; i++) {
        z = zf - 2 * zf * i / 24; k = d / (d - z * P); x = s.W - n * cell * k - cell * 1.6; y = cy + z * S * k;
        if (x < side) return null;
        for (var w = 0; w < 4; w++) if (y > words[w].y - gap - pad * 0.5 && y < words[w].b + gap && x < words[w].r + gap) return null;
      }
      return { n: n, m: m, a: a, c: cell, d: d, cy: cy, area: n * cell * (kf + kb) / 2 * tall };
    }
    SIZES.forEach(function (q) {
      for (var a = 0.62; a < 1.2; a += 0.06) {
        for (var lo = 2, hi = 60, i = 0, r, o = null; i < 22; i++) { r = lay(q[0], q[1], a, (lo + hi) / 2); if (r) { lo = r.c; o = r; } else hi = (lo + hi) / 2; }
        if (o && o.area > best) { best = o.area; pick = o; }
      }
    });
    return pick;
  }
  return {
    live: true, settle: 3100,
    build: function () {
      var q = fit(), i, j, m, n = 0, k = 0, l = 0, i0, j0, u;
      // A breakpoint can change the text layout before the canvas resizes.
      if (!q) { cols = 0; return false; }
      cols = q.n; rows = q.m; c = q.c; D = q.d; sp = Math.sin(q.a); cp = Math.cos(q.a); CX = s.W + c * 0.25; CY = q.cy;
      i0 = Math.round((cols - 27) * 0.5); j0 = Math.round(rows * 0.2); K.fill(0);
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++, n++) {
        PX[n] = (i + 0.5 - cols) * c; PZ[n] = (rows / 2 - j - 0.5) * c; u = 1 - (i + 0.5) / cols;
        ENV[n] = 0.3 + 0.7 * u; ON[n] = u * 1250 + j / rows * 260;
        var a = (PX[n] * A1[0] + PZ[n] * A1[1]) / c, b = (PX[n] * A2[0] + PZ[n] * A2[1]) / c; S1[n] = Math.sin(a); C1[n] = Math.cos(a); S2[n] = Math.sin(b); C2[n] = Math.cos(b);
      }
      DE = -0.7 / (cols * c);
      /* 115 of them in five rows of 23, and six beside those. */
      for (j = 4; j >= 0; j--) for (i = 0; i < 23; i++) { m = (j0 + j) * cols + i0 + i; K[m] = 1; AT[m] = k++; }
      for (j = 4; j >= 3; j--) for (i = 24; i < 27; i++) { m = (j0 + j) * cols + i0 + i; K[m] = 2; AT[m] = l++; }
      s.count = [n, k, l, c];
    },
    draw: function (g, T, p) {
      if (!cols) return;
      var t = T / 1000, e = c * 0.385, amp = c * 1.5, i, n, k, h, u, tone, b, q, dx, dz, m = ground(p.mx, p.my), R2 = c * c * 128, on = 4 * Math.pow(KG.clamp((p.on - 0.02) / 0.98, 0, 1), 1.5),
        s1 = Math.sin(t * 0.9), c1 = Math.cos(t * 0.9), s2 = Math.sin(t * 0.55), c2 = Math.cos(t * 0.55), A, B, E, r, done = T > 2700;
      for (i = 0; i < TONES + 2; i++) bins[i][0] = 0;
      for (i = 0; i < TOTAL; i++) {
        /* Two swells run from the held edge to the free one and grow on the way. */
        A = C1[i] * c1 - S1[i] * s1; B = 0.8 * (C2[i] * c2 - S2[i] * s2); h = S1[i] * c1 + C1[i] * s1 + 0.8 * (S2[i] * c2 + C2[i] * s2);
        E = ENV[i]; dx = (A * A1[0] + B * A2[0]) / c * E + h * DE; dz = (A * A1[1] + B * A2[1]) / c * E; r = h * E;
        u = 0.55 * h + (A * A1[0] + B * A2[0]) * 4.2;
        if (on) { A = PX[i] - m[0]; B = PZ[i] - m[1]; q = A * A + B * B; if (q < R2 * 5) { q = Math.exp(-q / R2) * on; r += q; u += q * 0.8; dx -= q * 2 * A / R2; dz -= q * 2 * B / R2; } }
        H[i] = r * amp; HX[i] = dx * amp; HZ[i] = dz * amp; MX[i] = PX[i] + (E - 0.3) * c * 1.5 * (C1[i] * c1 - S1[i] * s1 + 0.8 * (C2[i] * c2 - S2[i] * s2));
        tone = K[i] ? TONES - 1 + K[i] : Math.round(KG.clamp((u + 1.5) / 3.4, 0, 1) * (TONES - 1)); b = bins[tone]; b[++b[0]] = i;
      }
      for (tone = 0; tone < TONES + 2; tone++) {
        b = bins[tone]; n = b[0]; g.strokeStyle = tone >= TONES ? C.mist : tones[tone]; g.beginPath();
        for (k = 1; k <= n; k++) {
          i = b[k];
          if (done) quad(g, i, e, e, 0);
          else {                                           /* each turns over once, from edge on, as the wave reaches it */
            u = (T - 40 - ON[i]) / 640; if (u <= 0) continue;
            u = u < 1 ? KG.ease(u) * 1.5708 : 1.5708; quad(g, i, e, e * Math.sin(u), e * Math.cos(u));
          }
          if (!(k & 63)) { g.stroke(); g.beginPath(); }
        }
        g.stroke();
        if (tone >= TONES) {                               /* counted out one by one */
          q = tone > TONES; g.fillStyle = q ? C.cream : C.smoke; g.beginPath();   /* filled, and lit */
          for (k = 1; k <= n; k++) { i = b[k]; u = KG.ease((T - (q ? 2600 : 1600) - AT[i] * (q ? 50 : 7.5)) / 200); if (u > 0) quad(g, i, (e + 0.5) * u, (e + 0.5) * u, 0); }
          g.fill();
        }
      }
    }
  };
});

/* Benchmark, closing: the five scans in the table, run as a race. One hour of
   scanning is five seconds here, so a lap takes 12 seconds for Claude Opus 5
   (2h 24m), 13.1 for DeepSeek v4 Flash (2h 37m), 27.2 for Grok 4.6 (5h 26m),
   40 for Aikido (under 8h, run as 8) and 240 for XBOW (about two days, run as
   48h). Each tail is the ground that runner covered in the last four seconds.
   They keep to the inner lanes, clear of where the track goes dark into the
   footer. The pointer leans the stands. */
KG.scene('.kc-track', function (s) {
  var C = KG.C, HOUR = 5, LANES = 40, ALL = 40, TAIL = 4, GO = 1500, RUN = [[2 + 24 / 60, 1], [2 + 37 / 60, 4], [5 + 26 / 60, 6], [8, 9], [48, 11]],
    D = 1200, pitch = 0.66, sp = 0, cp = 1, sy = 0, cy = 1, CX = 0, CY = 0, R = 300, S = 100, w = 8, X0 = 0, o = [0, 0, 1], a = [0, 0], tones = [C.mist, C.stone, C.smoke, C.rule];
  function at(X, Z) { var x = X * cy - Z * sy, z = X * sy + Z * cy, k = D / (D - z * cp); o[0] = CX + x * k; o[1] = CY + z * sp * k; o[2] = k; return o; }
  function look(p, y) { sp = Math.sin(p); cp = Math.cos(p); sy = Math.sin(y); cy = Math.cos(y); }
  /* The place on lane r this many laps after the line. */
  function lap(u, r) {
    var d = (u - Math.floor(u)) * (4 * S + 2 * Math.PI * r), q = S - X0, h = Math.PI * r;
    if (d < q) { a[0] = X0 + d; a[1] = r; return; } d -= q;
    if (d < h) { q = d / r; a[0] = S + Math.sin(q) * r; a[1] = Math.cos(q) * r; return; } d -= h;
    if (d < 2 * S) { a[0] = S - d; a[1] = -r; return; } d -= 2 * S;
    if (d < h) { q = d / r; a[0] = -S - Math.sin(q) * r; a[1] = -Math.cos(q) * r; return; } a[0] = -S + d - h; a[1] = r;
  }
  function lane(g, r, q) {
    var P = 4 * S + 2 * Math.PI * r, A = (S - X0) / P, B = Math.PI * r / P, E = 2 * S / P, k, u, n = s.small ? 30 : 64;
    lap(0, r); at(a[0], a[1]); g.moveTo(o[0], o[1]);
    for (k = 0; k <= 2 * n + 2; k++) {
      u = k <= n ? A + B * k / n : k <= 2 * n + 1 ? A + B + E + B * (k - n - 1) / n : 1 - 1e-7;
      if (u > q) { lap(Math.min(q, 1 - 1e-7), r); at(a[0], a[1]); g.lineTo(o[0], o[1]); return; }
      lap(Math.min(u, 1 - 1e-7), r); at(a[0], a[1]); g.lineTo(o[0], o[1]);
    }
  }
  return {
    live: true, settle: 13600,
    build: function () {
      var small = s.small, boxes = small ? [s.box('.kc-key')] : [s.box('h2'), s.box('.kc-copy > .kh-sub'), s.box('.p2-cta-row'), s.box('.kc-key')], t = 1e9, b = 0, l = 1e9, r = 0, i, lo, hi, m, v = small ? 56 : 54, top = small ? s.box('.kc-copy').b + 30 : 8, k;
      boxes.forEach(function (q) { t = Math.min(t, q.y); b = Math.max(b, q.b); l = Math.min(l, q.x); r = Math.max(r, q.r); });
      D = small ? 900 : Math.max(1900, s.W * 1.5); look(pitch, 0); CX = (l + r) / 2; t -= v; b += v;
      lo = 10; hi = D; for (i = 0; i < 40; i++) { m = (lo + hi) / 2; if (D * m * sp * (1 / (D - m * cp) + 1 / (D + m * cp)) < b - t) lo = m; else hi = m; } R = lo; CY = t + D * R * sp / (D + R * cp);
      /* The shortest straight that still keeps every line of the copy on grass. */
      for (S = 20; S < 900; S += 4) if (boxes.every(function (q) { return [[q.x, q.y], [q.r, q.y], [q.x, q.b], [q.r, q.b]].every(function (c) { var n = (c[1] - CY) / D, Z = n * D / (sp + n * cp), X = (c[0] - CX) * (D - Z * cp) / D; return Math.hypot(Math.max(0, Math.abs(X) - S), Z) < R - 34; }); })) break;
      k = (CY - top) / D; w = (k * D / (sp - k * cp) - R) / LANES; X0 = -S * 0.2;
      /* Wide screens get more lanes, so the track always runs off both sides. */
      for (ALL = LANES; ALL < (s.W > 2600 ? 150 : 84) && (at(S + R + w * ALL, 0)[0] - CX) < s.W * 0.6; ALL++);
    },
    draw: function (g, T, p) {
      var i, t, r, q, k, n, sec = (T - GO) / 1000, x, y;
      look(pitch - p.y * 0.05 * p.on, p.x * 0.07 * p.on); g.lineWidth = 1;
      for (t = 3; t >= 0; t--) {
        g.strokeStyle = tones[t]; g.beginPath();
        for (i = 0; i <= ALL; i++) { if ((i === 0 ? 0 : i < 3 ? 1 : i < 18 ? 2 : 3) !== t) continue; q = KG.inout((T - 150 - i * 12) / 1500); if (q > 0) lane(g, R + i * w, q); }
        g.stroke();
      }
      /* the line they all left from */
      q = KG.ease(T / 600); g.strokeStyle = C.cream; g.lineWidth = 4; g.beginPath(); at(X0, R); g.moveTo(o[0], o[1]); at(X0, R + w * ALL * q); g.lineTo(o[0], o[1]); g.stroke(); g.lineWidth = 1;
      for (i = 4; i >= 0; i--) {
        r = R + (RUN[i][1] + 0.5) * w; var L = RUN[i][0] * HOUR, u1 = Math.max(0, sec) / L, u0 = Math.max(0, sec - TAIL) / L; n = 56;
        if (u1 > u0) {
          g.fillStyle = i ? C.cream : C.cream; g.beginPath();
          for (k = 0; k <= n; k++) { lap(u0 + (u1 - u0) * k / n, r - w * 0.5 * k / n); at(a[0], a[1]); if (k) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); }
          for (k = n; k >= 0; k--) { lap(u0 + (u1 - u0) * k / n, r + w * 0.5 * k / n); at(a[0], a[1]); g.lineTo(o[0], o[1]); }
          g.fill();
        }
        lap(u1, r); at(a[0], a[1]); x = o[0]; y = o[1]; q = w * (s.small ? 1.05 : 0.86) * o[2] * KG.ease((T - 900 - i * 60) / 400); if (q < 0.2) continue;
        g.fillStyle = C.night; g.beginPath(); g.arc(x, y, q + 3, 0, 6.2832); g.fill(); g.fillStyle = i ? C.cream : C.cream; g.beginPath(); g.arc(x, y, q, 0, 6.2832); g.fill();
      }
    }
  };
});
