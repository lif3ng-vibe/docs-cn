/* Attestation hero: the rosette from the back of a banknote, the old way to
   make a document that cannot be faked. Each ring is a family of true
   epicycloids cut by two geared rotors, tens of thousands of points in all,
   and the pointer turns the rotors against each other. The finding is the
   ring in the middle, where every other line has to go around it. */
KG.scene('.kh-guilloche', function (s) {
  var C = KG.C, TAU = 6.283185307, M = 0, cx = 0, cy = 0, R = 0, rings = [], fx, fy;
  return {
    settle: 2900,
    build: function () {
      var h = s.box('h1'), c = s.box('.kh-sub'), near = 1e9;
      cx = s.small ? s.W * 0.62 : s.W * 0.915; cy = s.small ? 262 : s.L * 0.44;
      [h, c].forEach(function (b) { var y = b.y + (b === h ? b.h * 0.1 : 0), dx = Math.max(0, cx - b.r), dy = Math.max(0, y - cy); near = Math.min(near, Math.sqrt(dx * dx + dy * dy)); });
      R = near - (s.small ? 12 : 22);
      /* ring, cut, lobes cut, lobes waved, wave, lines, tone, gears */
      rings = [
        [0.795, 0.155, 22, 11, 0.05, 11, C.stone, 1, -0.8],
        [0.565, 0.15, 15, 5, 0.05, 13, C.smoke, -1.3, 1],
        [0.365, 0.135, 11, 11, 0.018, 12, C.mist, 1.7, -1.2],
        [0.185, 0.085, 7, 7, 0.012, 10, C.cream, -2.3, 1.6]
      ];
      /* The angles of each ring never change, only what is added to them. */
      M = s.small ? 684 : 1024; fx = new Float32Array(M); fy = new Float32Array(M);
      rings.forEach(function (r) {
        var d = r[9] = []; for (var c = 0; c < 6; c++) d.push(new Float32Array(M));
        for (var i = 0; i < M; i++) { var t = i / M * TAU; d[0][i] = Math.cos(t); d[1][i] = Math.sin(t); d[2][i] = Math.cos((r[2] + 1) * t); d[3][i] = Math.sin((r[2] + 1) * t); d[4][i] = Math.cos(r[3] * t); d[5][i] = Math.sin(r[3] * t); }
      });
    },
    draw: function (g, T, p) {
      var q, k, i, j, t, rad, spin = p.x * p.on * 0.55 + p.y * p.on * 0.3;
      for (q = 0; q < rings.length; q++) {
        var r = rings[q], K = s.small ? r[5] - 3 : r[5], go = KG.inout((T - 180 * (3 - q)) / 1900); if (go <= 0) continue;
        var A = r[0] * R, B = r[1] * R, E = r[4] * R, n = r[2] + 1, m = r[3], a = (spin + (1 - go) * 0.8) * r[7], b = spin * r[8] * m, cb = E * Math.cos(b), sb = E * Math.sin(b), end = M * go, d = r[9], ct = d[0], st = d[1], cn = d[2], sn = d[3], cm = d[4], sm = d[5];
        for (i = 0; i < M; i++) { rad = A + cm[i] * cb - sm[i] * sb; fx[i] = cx + rad * ct[i]; fy[i] = cy + rad * st[i]; }
        g.strokeStyle = r[6]; g.beginPath();
        for (k = 0; k < K; k++) {
          /* The rotors turn by exact angles: each offset is added to the fixed
             angles as the sum of two, so a slow turn never ticks. */
          var o = k / K * TAU + a, co = B * Math.cos(o), so = B * Math.sin(o), w = k * M / K | 0;
          g.moveTo(fx[w] + cn[w] * co - sn[w] * so, fy[w] + sn[w] * co + cn[w] * so);
          for (i = 1, j = w + 1; i < end; i++, j++) { if (j >= M) j -= M; g.lineTo(fx[j] + cn[j] * co - sn[j] * so, fy[j] + sn[j] * co + cn[j] * so); }
          t = (end + w) / M * TAU; rad = A + E * Math.cos(m * t + b); g.lineTo(cx + rad * Math.cos(t) + B * Math.cos(n * t + o), cy + rad * Math.sin(t) + B * Math.sin(n * t + o));
        }
        g.stroke();
      }
    }
  };
});

/* Attestation closing: the stroke that closes a report, written with a pen of
   28 nibs. The lines run parallel, loop, and pass over and under themselves
   with the hidden ones really hidden, then close into a full stop. One nib
   runs in the finding's color from the first loop to that stop. It is a stroke, not a name. The pointer tilts the pen. */
KG.scene('.kc-sign', function (s) {
  var C = KG.C, N = 720, CH = 8, NIBS = 28, px, py, pw, order = [], wide = 0, end = [0, 0], r = 11;
  return {
    settle: 3000,
    build: function () {
      var i, t, v, few = s.small ? 1 : s.W < 1100 ? 2 : 3, cta = s.box('.p2-cta-row a'), words = document.createRange(), copy, mid = s.small ? s.W * 0.3 : s.W * 0.5 - 30, z = [];
      words.selectNodeContents(s.host.querySelector('h2')); copy = s.box(words);
      N = s.small ? 360 : 720; NIBS = s.small ? 18 : 28; wide = s.small ? 74 : 158; r = s.small ? 8 : 12; px = new Float32Array(N + 1); py = new Float32Array(N + 1); pw = new Float32Array(N + 1);
      /* Small loops under the copy, one tall loop beside it, then out along the
         base line to the full stop, which stands clear of the fade into the footer.
         One turn of v is one loop. */
      var base = s.H * 0.87, far = s.small ? s.W - 30 : Math.min(s.W - 40, s.W / 2 + 564), low = s.small ? 96 : base - cta.b - 92, gap = (mid + (s.small ? 66 : 150)) / few, cut = s.small ? 110 : 400, j = 0;
      for (i = 0; i <= cut; i++) { v = i / cut * few; t = v * 6.2832; px[i] = mid - gap * (few - v) + gap * 0.46 * Math.sin(t); py[i] = base - low * (1 - Math.cos(t)) / 2; z[i] = -Math.sin((t - 3.1416) / 2) - 0.3 * (few - v); pw[i] = 1; }   /* each loop a little nearer than the last, so two that touch never share a depth */
      var w = s.small ? 72 : Math.min(186, (far - copy.r - 176) / 2), x = s.small ? s.W * 0.63 : far - w - 96, h = s.small ? base - cta.b - 62 : base - 88;
      var P = [mid, base, mid + gap * 0.62, base, x + w, base - h * 0.2, x + w, base - h * 0.6, x + w, base - h * 0.86, x + w * 0.62, base - h, x + w * 0.1, base - h, x - w * 0.55, base - h, x - w, base - h * 0.8, x - w, base - h * 0.46, x - w, base - h * 0.14, x - w * 0.6, base, x + w * 0.05, base, x + w * 0.6, base, far - w * 0.5, base - h * 0.02, far, base - h * 0.05];
      for (i = cut + 1; i <= N; i++) {
        v = (i - cut) / (N - cut) * 5; j = Math.min(4, v | 0); t = v - j; var c = 1 - t, k = j * 6, e = [c * c * c, 3 * c * c * t, 3 * c * t * t, t * t * t];
        px[i] = e[0] * P[k] + e[1] * P[k + 2] + e[2] * P[k + 4] + e[3] * P[k + 6]; py[i] = e[0] * P[k + 1] + e[1] * P[k + 3] + e[2] * P[k + 5] + e[3] * P[k + 7];
        z[i] = -1 + v * 0.4; pw[i] = 1 - KG.inout((v - 3.1) / 1.9);
      }
      end = [px[N], py[N]]; order = []; for (i = 0; i < N; i += CH) order.push(i);
      order.sort(function (a, b) { return z[Math.min(N, a + CH / 2)] - z[Math.min(N, b + CH / 2)]; });
    },
    draw: function (g, T, p) {
      var done = KG.inout(T / 2500) * N, ang = -0.72 + p.x * p.on * 0.75, ux = Math.cos(ang) * wide / 2, uy = Math.sin(ang) * wide / 2, c, k, i, f, e, w, v, x, y, tones = [C.smoke, C.stone, C.mist, C.cream], tip = Math.ceil(done), kx = px[tip], ky = py[tip], kw = pw[tip];
      /* The pen is between two points of the stroke: put the last one there. */
      if (tip > done) { f = done - tip + 1; px[tip] = KG.lerp(px[tip - 1], kx, f); py[tip] = KG.lerp(py[tip - 1], ky, f); pw[tip] = KG.lerp(pw[tip - 1], kw, f); }
      for (c = 0; c < order.length; c++) {
        var a = order[c], b = Math.min(N, a + CH, tip); if (a >= done) continue;
        /* Clear the ground under this piece of the stroke, then draw its lines. */
        f = 1 + 9 / wide; g.fillStyle = C.night; g.beginPath();
        for (i = a; i <= b; i++) g.lineTo(px[i] + ux * f * pw[i], py[i] + uy * f * pw[i]);
        for (i = b; i >= a; i--) g.lineTo(px[i] - ux * f * pw[i], py[i] - uy * f * pw[i]);
        g.fill('nonzero');
        for (k = 0; k < NIBS; k++) {
          if (k % 7 === 0 || k === NIBS - 1) { if (k) g.stroke(); if (k === NIBS - 1) { g.strokeStyle = C.cream; g.lineWidth = s.small ? 2 : 3; } else g.strokeStyle = tones[Math.min(3, k * 4 / NIBS | 0)]; g.beginPath(); }
          f = k / (NIBS - 1) * 2 - 1; x = ux * f; y = uy * f; i = Math.max(0, a - 2); e = Math.min(N, b + (b < done - 2 ? 2 : 0)); g.moveTo(px[i] + x * pw[i], py[i] + y * pw[i]);
          /* Each curve passes through three points of the stroke. */
          for (; i + 2 <= e; i += 2) { w = i + 1; v = i + 2; g.quadraticCurveTo(2 * px[w] - (px[i] + px[v]) / 2 + x * (2 * pw[w] - (pw[i] + pw[v]) / 2), 2 * py[w] - (py[i] + py[v]) / 2 + y * (2 * pw[w] - (pw[i] + pw[v]) / 2), px[v] + x * pw[v], py[v] + y * pw[v]); }
          if (i < e) g.lineTo(px[e] + x * pw[e], py[e] + y * pw[e]);
        }
        g.stroke(); g.lineWidth = 1;
      }
      px[tip] = kx; py[tip] = ky; pw[tip] = kw;
      var q = KG.ease((T - 2500) / 350); if (q > 0) { g.fillStyle = C.cream; g.beginPath(); g.arc(end[0], end[1], r * q, 0, 6.2832); g.fill(); }
    }
  };
});
