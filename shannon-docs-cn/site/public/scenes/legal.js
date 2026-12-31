/* Legal hero, one for each document: loops that hold. A tube with no ends is
   ruled in hoops, and each page ties it its own way. Terms: a trefoil, one
   strand bound to itself. Privacy: a ring with a coil closed all the way round
   it. The addendum: a second ring linked through the first. Subprocessors:
   three rings where no two are linked and all three hold. Every hoop is the
   front half of a true circle, and nearer stretches of the tube hide the ones
   behind. The pointer is a swelling that runs along the tube. */
KG.scene('.kh-knot', function (s) {
  var C = KG.C, TONES = [C.rule, C.smoke, C.stone, C.mist, C.cream], TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  /* Each loop: its curve, the thickness of the tube, how many hoops. */
  var FORMS = {
    terms: { yaw: 0.36, pit: -0.5, k: 1.06, loops: [[function (u, o) { var r = 2 + cos(3 * u); o[0] = r * cos(2 * u) / 2.6; o[1] = r * sin(2 * u) / 2.6; o[2] = sin(3 * u) / 2.1; }, 0.235, 330]] },
    privacy: { yaw: 0.5, pit: -0.95, k: 0.98, loops: [[function (u, o) { o[0] = cos(u); o[1] = sin(u); o[2] = 0; }, 0.17, 170], [function (u, o) { var r = 1 + 0.36 * cos(13 * u); o[0] = r * cos(u); o[1] = r * sin(u); o[2] = 0.36 * sin(13 * u); }, 0.042, 1150]] },
    dpa: { yaw: 0.42, pit: -0.42, k: 0.94, loops: [[function (u, o) { o[0] = 0.82 * cos(u) - 0.41; o[1] = 0.82 * sin(u); o[2] = 0; }, 0.205, 170], [function (u, o) { o[0] = 0.82 * cos(u) + 0.41; o[1] = 0; o[2] = 0.82 * sin(u); }, 0.205, 170]] },
    subprocessors: { yaw: 0.62, pit: -0.5, k: 0.98, loops: [[function (u, o) { o[0] = 0; o[1] = 1.12 * cos(u); o[2] = 0.62 * sin(u); }, 0.145, 190], [function (u, o) { o[0] = 0.62 * sin(u); o[1] = 0; o[2] = 1.12 * cos(u); }, 0.145, 190], [function (u, o) { o[0] = 1.12 * cos(u); o[1] = 0.62 * sin(u); o[2] = 0; }, 0.145, 190]] }
  };
  var F = FORMS[s.host.getAttribute('data-knot')] || FORMS.terms, n = 0, at = [], X, Y, Z, A, order, key, o = [0, 0, 0], cx, cy, K;
  F.loops.forEach(function (l) { at.push(n); n += l[2]; });
  X = new Float32Array(n); Y = new Float32Array(n); Z = new Float32Array(n); A = new Float32Array(n); key = new Float32Array(n);
  order = []; for (var q = 0; q < n; q++) order.push(q);
  return {
    live: true, settle: 2200, shade: { pad: 22, soft: 60 },
    build: function () {
      if (s.small) { cx = s.W * 0.62; cy = s.L * 0.3; K = s.W * 0.5 * F.k; }
      else { cx = s.W * 0.5 + Math.min(s.W * 0.22, 420); cy = s.L * 0.47; K = Math.min(s.W * 0.27, s.L * 0.52) * F.k; }
    },
    draw: function (g, T, p) {
      var t = T / 1000, ya = F.yaw + 0.16 * sin(t * 0.17) + p.x * 0.14, pi = F.pit + 0.07 * sin(t * 0.13 + 1) + p.y * 0.1, cY = cos(ya), sY = sin(ya), cP = cos(pi), sP = sin(pi), L, i, j, k, f, u, grow, RR = K * K * 0.16;
      for (L = 0; L < F.loops.length; L++) {
        f = F.loops[L]; var m = f[2], base = at[L], slide = (t * 0.35) % 1;
        for (i = 0; i < m; i++) {
          u = (i + slide) / m * TAU; f[0](u, o); j = base + i;
          var x = o[0] * cY + o[2] * sY, z = o[2] * cY - o[0] * sY, y = o[1] * cP - z * sP; z = o[1] * sP + z * cP;
          var w = 5 / (5 - z); X[j] = cx + x * K * w; Y[j] = cy - y * K * w; Z[j] = z * K; key[j] = z;
          grow = s.still ? 1 : KG.ease((T - 1300 * (i / m)) / 800);
          A[j] = f[1] * K * w * grow;
          if (p.on > 0.001) { var dx = X[j] - p.mx, dy = Y[j] - p.my; A[j] *= 1 + 0.42 * p.on * Math.exp(-(dx * dx + dy * dy) / RR); }
        }
      }
      order.sort(function (a, b) { return key[a] - key[b]; });
      g.lineCap = 'butt';
      for (k = 0; k < n; k++) {
        j = order[k]; if (A[j] < 0.5) continue;
        for (L = F.loops.length - 1; at[L] > j;) L--;
        var M = F.loops[L][2], b0 = at[L], a = b0 + (j - b0 + M - 1) % M, b = b0 + (j - b0 + 1) % M, tx = X[b] - X[a], ty = Y[b] - Y[a], tz = Z[b] - Z[a], len = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tz /= len;
        /* The body of the tube, in the page's own color, then the hoop on it. */
        g.strokeStyle = C.night; g.lineWidth = A[j] * 2; g.beginPath(); g.moveTo(X[a], Y[a]); g.lineTo(X[j], Y[j]); g.lineTo(X[b], Y[b]); g.stroke();
        var d = KG.clamp((key[j] + 1.15) / 2.3, 0, 0.999), side = tz > 0 ? -1 : 1;
        g.strokeStyle = TONES[Math.floor(d * 5)]; g.lineWidth = 1; g.beginPath();
        g.ellipse(X[j], Y[j], Math.max(0.01, A[j] * Math.abs(tz)), A[j], Math.atan2(ty * side, tx * side), -Math.PI / 2, Math.PI / 2); g.stroke();
      }
    }
  };
});
