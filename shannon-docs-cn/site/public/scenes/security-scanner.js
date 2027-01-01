/* Scanner hero: the things your app ships are already on the page, if you
   know how to look. The ground is level hairlines, edge to edge. They are
   close together near you and open up with distance, until the last few thin
   out at the horizon; over it there is only the dark, and the words stand
   there. A string is pressed into the ground, API_KEY, and nothing draws it:
   the lines only bend where it lies. The first scan finds it, and from then on
   it stays in plain sight and stands up against the dark: later scans and the
   pointer only lift it higher, and it settles back behind the scan. */
KG.scene('.kh-relief', function (s) {
  var C = KG.C, GAP = 7, STEP = 3, FAR = 7, top = 0, rows = 0, cols = 0, at = [], h = null, hz = null, amp = null, spans = [], LIFT = 46, bar = [0, 0, 0, 0];
  /* Letters on a grid of their own, drawn as strokes: [x0, y0, x1, y1 ...]. */
  var SHAPE = { A: [[0, 1, 0.5, 0, 1, 1], [0.2, 0.66, 0.8, 0.66]], P: [[0, 1, 0, 0, 1, 0, 1, 0.54, 0, 0.54]], I: [[0.5, 0, 0.5, 1]], _: [[0, 1, 1, 1]], K: [[0, 0, 0, 1], [1, 0, 0, 0.58], [0.34, 0.4, 1, 1]], E: [[1, 0, 0, 0, 0, 1, 1, 1], [0, 0.5, 0.86, 0.5]], Y: [[0, 0, 0.5, 0.5, 1, 0], [0.5, 0.5, 0.5, 1]] };
  /* One list of points for each tone: x, y, x, y, with 1e9 where the pen lifts.
     Level ground first, then how high a line stands, then the far lines. */
  var pen = [[], [], [], []], TONES = [C.smoke, C.stone, C.mist, C.cream];
  function mix(a, b, t) { for (var o = [], i = 1; i < 6; i += 2) o.push(Math.round(KG.lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t))); return 'rgb(' + o + ')'; }
  for (var f = 0; f < FAR; f++) { pen.push([]); TONES.push(mix(C.graphite, C.smoke, f / FAR)); }
  function press(word, x0, y0, w, hh, weight) {
    var N = Math.ceil((s.H + LIFT + 20 - top) / GAP * 2), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), wide = { I: 0.22, _: 0.72 }, sum = 0, i, j, k, t = Math.round(w * weight), gap = t * 1.1;
    c.width = cols; c.height = N; g.setTransform(1 / STEP, 0, 0, 2 / GAP, 0, -top * 2 / GAP);
    for (i = 0; i < word.length; i++) sum += wide[word[i]] || 1; var u = (w - gap * (word.length - 1) - t * word.length) / sum;
    g.strokeStyle = '#fff'; g.lineWidth = t; g.lineJoin = 'miter'; g.lineCap = 'butt'; g.miterLimit = 3;
    for (i = 0; i < word.length; i++) {
      var a = (wide[word[i]] || 1) * u; x0 += t / 2;
      SHAPE[word[i]].forEach(function (L) { g.beginPath(); for (k = 0; k < L.length; k += 2) g.lineTo(x0 + L[k] * a, y0 + t / 2 + L[k + 1] * (hh - t)); g.stroke(); });
      if (word[i] === '_') bar = [x0 - gap, x0 + a + gap, y0 + hh * 0.6, y0 + hh + t]; x0 += a + t / 2 + gap;
    }
    /* Soften the edge of the press so a line climbs it instead of jumping. */
    var d = g.getImageData(0, 0, cols, N).data, n = cols * N, A = new Float32Array(n), B = new Float32Array(n), r, v;
    for (i = 0; i < n; i++) A[i] = d[i * 4 + 3] / 255;
    for (k = 0; k < 3; k++) {
      r = Math.max(1, Math.round(t * 0.09 / STEP)); for (j = 0; j < N; j++) for (i = 0; i < cols; i++) { for (v = 0, d = -r; d <= r; d++) v += A[j * cols + KG.clamp(i + d, 0, cols - 1)]; B[j * cols + i] = v / (2 * r + 1); }
      r = Math.max(1, Math.round(t * 0.09 / GAP * 2)); for (j = 0; j < N; j++) for (i = 0; i < cols; i++) { for (v = 0, d = -r; d <= r; d++) v += B[KG.clamp(j + d, 0, N - 1) * cols + i]; A[j * cols + i] = v / (2 * r + 1); }
    }
    for (j = 0; j < rows; j++) { k = Math.min(N - 1, Math.round((at[j] - top) * 2 / GAP)) * cols; for (i = 0; i < cols; i++) h[j * cols + i] = Math.max(h[j * cols + i], A[k + i]); }
  }
  return {
    live: true, settle: 2300,
    build: function () {
      /* The horizon runs through the tops of the letters, so the last line of
         the ground is their skyline. It lies far enough down that even at full
         height they clear the words. */
      var b = s.box('.kh-foot'), y, hh; GAP = s.small ? 6 : 7; STEP = s.small ? 2 : 3; LIFT = s.small ? 30 : 50; top = Math.round(b.b + (s.small ? 26 : 42)) + LIFT + 0.5; y = top - (s.small ? 9 : 16);
      for (at = [], hh = top; hh < s.H + LIFT + 8; hh += GAP + Math.round((s.small ? 6 : 9) * Math.exp((top - hh) / (s.small ? 22 : 30)))) at.push(hh);
      rows = at.length; cols = Math.ceil(s.W / STEP) + 2; hz = new Float32Array(cols); amp = new Float32Array(cols); h = new Float32Array(cols * rows); hh = s.L - y;
      if (s.small) { press('API_', -6, y, s.W + 12, hh * 0.42, 0.075); press('KEY', -6, y + hh * 0.5, s.W + 12, hh * 0.42, 0.075); }
      else press('API_KEY', s.W * -0.012, y, s.W * 1.024, hh - 34, 0.036);
      /* Where a line can bend, or be hidden by one that does, from column to
         column; everywhere else it is level and needs no working out. */
      var busy, i, j, k, from; spans = [];
      for (j = 0; j < rows; j++) {
        spans.push([]); from = -1;
        for (i = 0; i <= cols; i++) {
          busy = false; if (i < cols) for (k = j; k < rows && at[k] <= at[j] + LIFT + GAP && !busy; k++) busy = h[k * cols + i] > 0.002;
          if (busy && from < 0) from = Math.max(0, i - 1); if (!busy && from >= 0) { spans[j].push(from, Math.min(cols - 1, i)); from = -1; }
        }
      }
    },
    draw: function (g, T, p) {
      /* The scan: a soft front that lifts what it passes. What it lifted sinks
         back the same way, one end of the string before the other. */
      var t = s.still ? 1 : (T % 9000) / 1000, fx = (t - 0.15) / 1.9 * s.W * 1.35 - s.W * 0.1, seen1 = T > 9000, rest = seen1 ? 0.62 : 0.07, lit = bar[0] + (bar[1] - bar[0]) * (s.still || seen1 ? 1 : Math.max(KG.ease((t - 2) / 0.5), p.on)), i, j, k, y, x, on = p.on, R = s.W * (s.small ? 0.5 : 0.2), R2 = 1 / (R * R);
      for (i = 0; i < cols; i++) { x = i * STEP; amp[i] = s.still ? 1 : rest + KG.inout((fx - x) / (s.W * 0.16)) * (1 - rest - 0.38 * KG.inout((t - 2.7 - x / s.W * 1.9) / 1.9)); }
      for (k = 0; k < pen.length; k++) pen[k].length = 0; hz.fill(1e9); var end = s.W + STEP;
      /* Near lines first; each one hides whatever lies behind it. */
      for (j = rows - 1; j >= 0; j--) {
        var base = at[j], o = j * cols, dy = base - p.my, S = spans[j], on1 = on > 0.01 && Math.abs(dy) < R, inBar = base > bar[2] && base < bar[3], left = 0, level = j < FAR ? 4 + j : 0, flat = pen[level];
        for (k = 0; k < S.length; k += 2) {
          if (S[k] > left || !k) flat.push(left * STEP, base, S[k] * STEP, base, 1e9);
          left = S[k + 1]; var is = -1, L = null, px = S[k] * STEP, py = base;
          for (i = S[k]; i <= left; i++) {
            var v = h[o + i], up = 0; x = i * STEP; y = base;
            if (v > 0.002) { var a = amp[i]; if (on1) { var q = 1 - ((x - p.mx) * (x - p.mx) + dy * dy) * R2; if (q > 0) a += (1 - a) * on * Math.min(1, q * q * 1.5); } up = v * a; y = base - up * LIFT; }
            if (y < hz[i] - 0.5) {
              hz[i] = y; var now = up < (level ? 0.08 : 0.2) ? level : up < 0.55 ? 1 : inBar && x > bar[0] && x < lit ? 3 : 2;
              if (now !== is) { if (L) L.push(1e9); L = pen[is = now]; if (i > S[k] && Math.abs(py - y) < GAP * 2) L.push(px, py); }
              L.push(x, y);
            } else if (L) { L.push(1e9); L = null; is = -1; }
            px = x; py = y;
          }
          if (L) L.push(1e9);
        }
        if (left < cols - 1) flat.push(left * STEP, base, end, base, 1e9);
      }
      for (k = 0; k < pen.length; k++) {
        g.strokeStyle = TONES[k]; g.beginPath(); L = pen[k]; var start = true;
        for (i = 0; i < L.length;) if (L[i] === 1e9) { start = true; i++; } else { if (start) g.moveTo(L[i], L[i + 1]); else g.lineTo(L[i], L[i + 1]); start = false; i += 2; }
        g.stroke();
      }
    }
  };
});

/* Scanner closing: what your app already ships is behind the blinds. The
   blind hangs from the top, half raised: each slat is a thin board turning on
   its own axis in real perspective, and the ones there is no room for lie flat
   on one another on the bottom rail. The rail hangs clear above the words, and
   under it there is nothing. Behind the slats stands a wall of bars, close and
   bright like the code on a shipping label, with the finding among them. The
   blind comes down as you arrive, pays its slats out from the stack, and they
   open in a wave. The pointer opens them around it. */
KG.scene('.kc-blinds', function (s) {
  var C = KG.C, P = 42, LIE = 6, n = 0, rail = 0, BAR = 1, xs = null, tone = null, m = 0, D = 420, lo = null, hi = null, calm = null, cosv = null, sinv = null, late = null, row = null, rest = null, give = null, fx = 0, fi = 0, fy = 0, wave = 0, DOWN = 1500;
  /* Where the slats hang when the rail is at y: each at its own place on the
     cords, until the stack rising from the rail meets it. */
  function hang(y, o) { for (var j = 0; j <= n; j++) { var a = (j - 0.5) * P, b = y - 5 - (n - j) * LIE, h = Math.max(0, 1 - Math.abs(a - b) / (P * 1.5)); o[j] = Math.min(a, b) - h * h * P * 0.375; } }
  /* A slat can only stand as steep as the room above the next one lets it. */
  function flat(o, j) { return j < n ? Math.acos(KG.clamp((o[j + 1] - o[j]) / P, 0, 1)) / 1.5708 : 0.94; }
  return {
    settle: 3900,
    build: function () {
      var r = KG.rng(31), x = -8, a = [], b = [], g, i, j, k, q, end; P = s.small ? 30 : 42; LIE = s.small ? 5 : 6; BAR = s.small ? 3 : 4;
      /* The rail hangs this far above the words, seen from the middle of the blind. */
      end = s.box('h2').y - (s.small ? 26 : 40); fy = end * 0.5; rail = fy + (end - BAR - fy) * (1 - P * 0.52 / D); n = Math.round(rail / P) + (s.small ? 6 : 7);
      fx = s.W * (s.small ? 0.62 : 0.695); fi = -1; row = new Float32Array(n + 1); rest = new Float32Array(n + 1); hang(rail, rest);
      /* Slats with room move with the pointer; the stack and the rail lie still. */
      give = rest.map(function (y, j) { return j < n ? KG.inout(((rest[j + 1] - y) / P - 0.2) / 0.8) : 0; });
      /* The bars: groups of close lines, like the code on a label. */
      while (x < s.W + 4) { g = r(); x += g < 0.5 ? 3 : g < 0.78 ? 4 : g < 0.95 ? 6 : 11; if (fi < 0 && x > fx) { fi = a.length; a.push(x += 8); b.push(3); x += 9; } else { a.push(x); g = r(); b.push(g < 0.5 ? 0 : g < 0.82 ? 1 : 2); } }
      m = a.length; xs = Float32Array.from(a); tone = Uint8Array.from(b); late = new Float32Array(m); g = m * (n + 1);
      lo = new Float32Array(g); hi = new Float32Array(g); calm = new Float32Array(g); cosv = new Float32Array(g); sinv = new Float32Array(g); wave = 0;
      /* How far each board stands open, once the wave has passed. */
      for (i = 0; i < m; i++) { late[i] = Math.abs(xs[i] - fx) / s.W * 1.5; wave = Math.max(wave, late[i]); }
      for (j = 0; j <= n; j++) for (q = flat(rest, j), i = 0; i < m; i++) {
        x = (xs[i] - fx) / (s.W * (s.small ? 0.8 : 0.62)); k = (rest[j] - fy) / (rail * 0.95);
        x = calm[j * m + i] = Math.max(q, 0.06 + 0.82 * Math.max(0, 1 - x * x - k * k));
        cosv[j * m + i] = Math.cos(x * 1.5708) * P * 0.52; sinv[j * m + i] = Math.sin(x * 1.5708) * P * 0.52;
      }
    },
    draw: function (g, T, p) {
      var i, j, k, o, x, y, q, e = fy, RX = s.W * (s.small ? 0.4 : 0.17), RY = rail * 0.42, on = p.on > 0.01, down = T < DOWN, Y = rest, f, t = (T - 950) / 1000, set = t > wave + n * 0.028 + 1.1, at = rail;
      if (down) { at = rail * KG.inout(T / DOWN) - P * (1 - KG.inout(T / DOWN)); hang(at, Y = row); }
      for (j = 0; j <= n; j++) {
        y = Y[j]; o = j * m; f = set ? 0 : flat(Y, j); e = fy + p.y * rail * 0.35 * give[j]; var ky = (y - p.my) / RY, near = on && give[j] && ky * ky < 1; ky *= ky;
        for (i = 0; i < m; i++) {
          var c = cosv[o + i], z = sinv[o + i], v = -1;
          if (!set) v = Math.max(f, 0.06 + (calm[o + i] - 0.06) * KG.inout((t - late[i] - j * 0.028) / 1.1));
          if (near) { q = (xs[i] - p.mx) / RX; q = 1 - q * q - ky; if (q > 0) { if (v < 0) v = calm[o + i]; v += (0.97 - v) * p.on * KG.inout(q * 1.3) * give[j]; } }
          /* Front edge low, back edge high; the eye is level with the middle. */
          if (v >= 0) { c = Math.cos(v * 1.5708) * P * 0.52; z = Math.sin(v * 1.5708) * P * 0.52; }
          lo[o + i] = e + (y + c - e) * D / (D - z); hi[o + i] = e + (y - c - e) * D / (D + z);
        } }
      /* The bars show only where no board covers them. */
      var BT = [C.cream, C.mist, C.stone];
      for (k = 0; k < 3; k++) { g.strokeStyle = BT[k]; g.beginPath(); for (i = 0; i < m; i++) if (tone[i] === k) for (j = 0, x = Math.round(xs[i]) + 0.5; j < n; j++) { o = j * m + i; var a = Math.max(lo[o], hi[o]), d = Math.min(lo[o + m], hi[o + m]); if (d - a > 0.6) { g.moveTo(x, a); g.lineTo(x, d); } } g.stroke(); }
      /* The boards: back edge, lines along the face, front edge. Edge on, they
         close up into one bright line. */
      var ST = [C.smoke, C.rule, C.rule, C.smoke, C.smoke, C.mist];
      for (k = 0; k < 6; k++) {
        g.strokeStyle = ST[k]; g.beginPath(); q = k / 5;
        for (j = 0; j <= n; j++) {
          /* Where the slat above hangs in front, the line stops at its edge. */
          var x0 = 0, y0 = 0, v0 = 0, v1, up = true;
          for (i = 0, o = j * m; i < m; i += i + 3 < m ? 3 : Math.max(1, m - 1 - i)) {
            x = xs[i]; y = hi[o + i] + (lo[o + i] - hi[o + i]) * q; v1 = j ? y - lo[o - m + i] : 1;
            if (i && (v0 > 0 || v1 > 0)) {
              if (v0 <= 0) { f = v0 / (v0 - v1); g.moveTo(x0 + (x - x0) * f, y0 + (y - y0) * f); } else if (up) g.moveTo(x0, y0);
              if (v1 > 0) { g.lineTo(x, y); up = false; } else { f = v0 / (v0 - v1); g.lineTo(x0 + (x - x0) * f, y0 + (y - y0) * f); up = true; }
            }
            x0 = x; y0 = y; v0 = v1;
          }
        }
        g.stroke();
      }
      /* The rail. */
      g.fillStyle = C.mist; g.fillRect(0, fy + (at - fy) * D / (D - P * 0.52), s.W, BAR);
    }
  };
});
