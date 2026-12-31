/* Integrations hero: the tools you run, as threads. Eighteen bands hang down,
   one for each integration on this page, and the bands that cross them go over
   one and under the next until it is all one cloth: tight in the middle, loose
   where it leaves the frame. It is fanned out at the top and hangs level at the
   bottom, where it has its own hem and a short fringe, and the word stands in
   the open under it. Hidden parts are cut where two bands really meet. The
   pointer pulls the threads apart to show how they are held. */
KG.scene('.kh-weave', function (s) {
  var C = KG.C, rnd, cx = 0, cy = 0, hw = 0, hh = 0, kx = 0, ky = 0, vm = 1, nV = 18, nH = 8, M = 12, TP = 3.6, BP = 50, floor = 0, lag = 0;
  var X = [], Y = [], pieces = [], tones = [C.rule, C.smoke, C.stone, C.mist, C.cream, C.cream], ONE = 4;
  /* The top bands fan up to the corners; each one below is flatter, and the last is the hem. */
  function yOf(x, v) { var a = (x - cx) / hw, t = KG.clamp((vm - v) / (2 * vm), 0, 1); return cy + v * (1 + kx * t * t * a * a) - BP * 0.4 * (1 - t) * a * a; }
  function xOf(y, u) { var a = (y - cy) / hh; return cx + u * (1 + ky * a * a); }
  function meet(u, v) { var x = cx + u, y = cy + v, i; for (i = 0; i < 12; i++) { y = yOf(x, v); x = KG.clamp(xOf(y, u), -300, s.W + 300); } return [x, y]; }
  function piece(kind, band, off, a, b, tone, under, hem) {
    if (b - a < 0.5) return;
    var n = Math.max(1, Math.ceil((b - a) / 15)), from = X.length, i, t;
    for (i = 0; i <= n; i++) {
      t = a + (b - a) * i / n;
      /* Below the hem a thread is free and hangs, with a little of its own curl. */
      if (kind) { var q = hem ? Math.max(0, t - hem[0]) / hem[1] : 0; X.push(q ? hem[2] + hem[3] * hem[1] * (1 - Math.exp(-q)) + hem[4] * q * q : xOf(t, off)); Y.push(t); } else { X.push(t); Y.push(yOf(t, off)); }
    }
    pieces.push({ k: kind, b: band, f: from, t: X.length, c: tone, u: under, l: lag });
  }
  /* One stretch on top: darker where it dips, light over the crown. */
  function over(kind, band, off, a, b, lo, hi) { var d = (b - a) * 0.2; piece(kind, band, off, a, a + d, lo, -1); piece(kind, band, off, a + d, b - d, hi, -1); piece(kind, band, off, b - d, b, lo, -1); }
  return {
    settle: 3000,
    build: function () {
      rnd = KG.rng(11); X = []; Y = []; pieces = [];
      var h1 = s.box('h1'), i, j, m, last, u, v, a, b, top = h1.y + h1.h * (s.small ? 0.06 : 0.1), fringe = s.small ? 54 : 74;
      floor = top - (s.small ? 26 : 42);                  /* no thread hangs past this */
      nV = s.small ? 9 : 18; nH = 8; M = s.small ? 11 : 17; TP = s.small ? 3.2 : 3; BP = M * TP + 5;
      var W = (M - 1) * TP / 2 + TP * 0.5, hem = floor - fringe;
      vm = (nH - 1) / 2 * BP + W; cx = s.W / 2; cy = hem - vm; hw = s.W / 2; hh = Math.max(cy, floor - cy);
      ky = Math.max(0.1, (s.W * 1.02) / (nV * BP) - 1); kx = s.small ? 0.3 : 0.42;
      ONE = -1;   /* no single thread stands out */
      for (i = 0; i < nH; i++) for (m = 0; m < M; m++) {          /* across */
        v = (i - (nH - 1) / 2) * BP + (m - (M - 1) / 2) * TP; last = -10; lag = (m * 7 % M) / M;   /* threads of one band arrive one by one */
        for (j = 0; j < nV; j++) {
          u = (j - (nV - 1) / 2) * BP; a = meet(u - W, v)[0]; b = meet(u + W, v)[0];
          if (i === ONE && m === (M - 1) / 2) { if ((i + j) % 2) { piece(0, i, v, last, a, 5, -1); last = b; } continue; }
          if ((i + j) % 2) { if (j > 1) over(0, i, v, last, a, 2, 4); else piece(0, i, v, last, a, 2, -1); last = b; }
        }
        piece(0, i, v, last, s.W + 10, i === ONE && m === (M - 1) / 2 ? 5 : 2, -1);
      }
      for (j = 0; j < nV; j++) for (m = 0; m < M; m++) {          /* down */
        u = (j - (nV - 1) / 2) * BP + (m - (M - 1) / 2) * TP; last = -10;
        for (i = 0; i < nH; i++) {
          v = (i - (nH - 1) / 2) * BP; a = meet(u, v - W)[1]; b = meet(u, v + W)[1];
          if (!((i + j) % 2)) { if (last < 0) piece(1, j, u, last, a, 1, -1); else over(1, j, u, last, a, 1, 2); piece(1, j, u, a, b, 1, i); last = b; }
        }
        var e = meet(u, vm), sl = (xOf(e[1] + 1, u) - xOf(e[1] - 1, u)) / 2, end = Math.min(floor, e[1] + fringe * (0.42 + 0.58 * Math.sqrt(rnd())));
        piece(1, j, u, last, end, 1, -1, [e[1], fringe * 0.5, e[0], sl, (rnd() - 0.5) * 2.4]);
      }
      pieces.sort(function (a, b) { return a.c - b.c; });
    },
    draw: function (g, T, p) {
      var R = s.small ? 130 : 330, R2 = R * R, k, i, c, q, done = T > 3000, x, y, w, at, was, lim, from, pull = 0.95 * Math.pow(KG.clamp((p.on - 0.02) / 0.98, 0, 1), 1.5), pen;
      function put(x, y) {
        if (pull > 0) {
          var dx = x - p.mx, dy = y - p.my, r2 = dx * dx + dy * dy, w, left;
          /* Pulled down, the cloth gives less and less, so it never reaches the word. */
          if (r2 < R2) { w = 1 - r2 / R2; w *= w * pull; dy *= w; if (dy > 0) { left = floor + 6 - y; dy *= left / (left + dy); } x += dx * w; y += dy; }
        }
        if (pen) g.lineTo(x, y); else { g.moveTo(x, y); pen = 1; }
      }
      for (c = 0; c < 6; c++) {
        g.strokeStyle = tones[c]; g.lineWidth = c < 5 ? 1 : s.small ? 3 : 4; g.beginPath();
        for (k = 0; k < pieces.length; k++) {
          q = pieces[k]; if (q.c !== c) continue; pen = 0;
          if (done) { if (q.u >= 0) continue; for (i = q.f; i < q.t; i++) put(X[i], Y[i]); continue; }
          lim = q.k ? (floor + 4) * KG.ease((T - Math.abs(q.b - (nV - 1) / 2) * 36) / 1100) : reach(q.b, T, q.l); from = q.f;
          /* A thread that goes under draws in as the band over it arrives. */
          if (q.u >= 0) {
            w = (reach(q.u, T, 0.5) - (q.u % 2 ? s.W - X[q.f] : X[q.f])) / (20 + BP); if (w >= 1) continue;
            if (w > 0) { w *= q.t - 1 - q.f; i = Math.floor(w); w -= i; i += q.f; from = i + 1; y = Y[i] + (Y[from] - Y[i]) * w; if (y < lim) put(X[i] + (X[from] - X[i]) * w, y); else continue; }
          }
          for (i = from; i < q.t; i++) {                   /* the end of a thread that is still on its way */
            x = X[i]; y = Y[i]; at = q.k ? y : q.b % 2 ? s.W - x : x; was = i > q.f ? (q.k ? Y[i - 1] : q.b % 2 ? s.W - X[i - 1] : X[i - 1]) : at;
            if (at > lim) { if (was >= lim) { pen = 0; continue; } w = (lim - was) / (at - was); x = X[i - 1] + (x - X[i - 1]) * w; y = Y[i - 1] + (y - Y[i - 1]) * w; }
            else if (was > lim) { w = (lim - was) / (at - was); put(X[i - 1] + (x - X[i - 1]) * w, Y[i - 1] + (y - Y[i - 1]) * w); }
            put(x, y);
          }
        }
        g.stroke();
      }
    }
  };
  function reach(i, T, l) { return (s.W + 20 + BP * 2) * KG.inout((T - 620 - i * 100) / 1640) - BP * 2 * l; }
});

/* Integrations, closing: your side and ours, zipped. Two tapes lie apart in a
   parabola with the copy in the open mouth; the closing point runs across and
   behind it every tooth sits between two of the other side's. Teeth keep their
   place on the tape, so they travel along the curve as it opens. The pointer
   takes the closing point. */
KG.scene('.kc-zip', function (s) {
  var C = KG.C, up = false, L = 76, P = 14, B = 2.6, GAP = 6, n = 60, axis = 0, A = 0, half = 0, from = 0, clear = 0, rest = 0, low = 0, tones = [C.cream, C.mist, C.stone, C.smoke];
  function pt(g, a, b, go) { var x = up ? axis + b : a, y = up ? a : axis + b; if (go) g.lineTo(x, y); else g.moveTo(x, y); }
  /* How far back along the axis a tooth sits when it is this far along the tape. */
  function back(len, k) { var d = Math.min(len, Math.sqrt(len / Math.max(1e-9, k))), i, q; for (i = 0; i < 7; i++) { q = Math.sqrt(1 + 4 * k * k * d * d); d -= (0.5 * d * q + Math.log(2 * k * d + q) / (4 * k) - len) / q; } return d; }
  return {
    settle: 2600,
    build: function () {
      up = s.small; var b = s.box('.kc-copy > .p2-cta-row'), h = s.box('h2'), q = s.box('.kh-sub');
      L = up ? 46 : 76; P = up ? 11 : 14; B = up ? 2 : 2.6; GAP = up ? 5 : 6;
      A = up ? s.H : s.W; half = (up ? s.W : s.H) / 2;
      if (up) { axis = s.W / 2; from = b.b + 36; clear = half + L * 0.8; low = from + 110; rest = from + (A - from) * 0.44; }
      else { axis = (h.y + b.b) / 2; from = Math.max(h.r, q.r, b.r) + 6; clear = (b.b - h.y) / 2 + L * 0.5 + 30; low = from + 190; rest = from + (A - from) * 0.5; half = Math.max(axis, s.H - axis); }
      n = Math.ceil((half + 20) / GAP);
    },
    draw: function (g, T, p) {
      var z = KG.lerp(A + 80, rest, KG.inout(T / 2300)), side, i, j, m, t, d, q, a, k, dm, e, w, x, y, c, f;
      z = KG.lerp(z, KG.clamp(up ? p.my : p.mx, low, A - 40), Math.pow(KG.clamp((p.on - 0.02) / 0.98, 0, 1), 1.5) * KG.ease((T - 1500) / 800));
      k = clear / ((z - from) * (z - from));
      /* The tapes: every thread runs level behind the closing point and takes
         the same parabola in front of it, so they crowd where it is steep. */
      for (t = 3; t >= 0; t--) {
        g.strokeStyle = tones[t]; g.beginPath();
        for (i = 0; i < n; i++) {
          j = i === 0 ? 0 : i < 5 ? 1 : i < 18 ? 2 : 3; if (j !== t) continue;
          e = L / 2 + i * GAP; dm = Math.sqrt(Math.max(0, half + 30 - e) / k);
          for (side = -1; side < 2; side += 2) {
            pt(g, A + 10, side * e); pt(g, z, side * e, 1);
            for (m = 1; m <= 26; m++) { d = dm * m / 26; pt(g, z - d, side * (e + k * d * d), 1); }
          }
        }
        g.stroke();
      }
      /* The teeth: square to the line while they are still between each other,
         square to their own tape once they are out. Yours are open, ours solid. */
      for (side = -1; side < 2; side += 2) { g.strokeStyle = g.fillStyle = side > 0 ? C.cream : C.cream; g.beginPath(); for (i = 0; i < 600; i++) {
        a = A + 20 - i * P - (side > 0 ? P / 2 : 0); d = a >= z ? 0 : back(z - a, k); if (d) a = z - d;
        y = k * d * d; if (y > half + L || a < -60) break;
        f = Math.atan(2 * k * d) * KG.inout((2 * y - L * 0.7) / (L * 1.3)); c = Math.cos(f); q = Math.sin(f); y += L / 2;
        for (m = 0; m < 4; m++) { w = m === 0 || m === 3 ? -B : B; e = m < 2 ? 0 : L - 5; x = a - q * e + c * w; pt(g, x, side * (y - c * e - q * w), m); } g.closePath();
      } if (side > 0) g.fill(); g.stroke(); }
      var r = (up ? 8 : 12) * KG.ease(T / 300), X = up ? axis : z, Y = up ? z : axis;
      g.fillStyle = C.night; g.beginPath(); g.arc(X, Y, r + 7, 0, 6.2832); g.fill(); g.fillStyle = C.cream; g.beginPath(); g.arc(X, Y, r, 0, 6.2832); g.fill();
    }
  };
});
