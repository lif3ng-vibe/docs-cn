/* The drawing between the hero and the closing scene of the trust page. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var C = KG.C;

  /* A room of its own. A tesseract: a cube with a fourth dimension, which we see
     as one room held inside another. It turns through that dimension, so the
     inner room becomes the outer one and back, and the two never mix. Every
     line is straight in four dimensions and stays straight here. */
  KG.scene('.sx-room', function (s) {
    var TONES = [C.graphite, C.rule, C.smoke, C.stone, C.mist, C.cream], M = 8, lines = [], cx = 0, cy = 0, K = 200;
    /* Every face of the two rooms is ruled, the inner one finer. The walls that
       join them are left open, so you can see in. */
    (function () {
      var a, b, i, j, c, e;
      for (a = 0; a < 4; a++) for (b = a + 1; b < 4; b++) {
        var o = [0, 1, 2, 3].filter(function (q) { return q !== a && q !== b; }), joint = b === 3;
        for (i = -1; i < 2; i += 2) for (j = -1; j < 2; j += 2) {
          var m = joint ? 1 : j > 0 ? M : M * 2;
          for (c = 0; c < 2; c++) for (e = 0; e <= m; e++) {
            var p = [0, 0, 0, 0], q = [0, 0, 0, 0], run = c ? a : b, step = c ? b : a; p[o[0]] = q[o[0]] = i; p[o[1]] = q[o[1]] = j; p[step] = q[step] = -1 + 2 * e / m; p[run] = -1; q[run] = 1; lines.push({ p: p, q: q, in: joint ? 0 : j > 0 ? 0 : 1, o: (e / m * 8 + c * 3 + a * 2 + b) / 18 });
          }
        }
      }
    })();
    return {
      live: true, settle: 2400,
      build: function () { var b = s.box('.sx-art'); K = Math.min(b.w, b.h) * (s.small ? 0.5 : 0.68); cx = s.small ? s.W * 0.5 : b.x + b.w * 0.25; cy = b.y + b.h * 0.5; },
      draw: function (g, T, p) {
        var t = T / 1000, A = 0.42 * Math.sin(t * 0.24) + p.x * 0.3, Y = 0.55 + 0.35 * Math.sin(t * 0.11) + p.x * 0.2, X = 0.42 + p.y * 0.25, cA = Math.cos(A), sA = Math.sin(A), cY = Math.cos(Y), sY = Math.sin(Y), cX = Math.cos(X), sX = Math.sin(X), B = [[], [], [], [], [], []], i, k, r = [0, 0, 0, 0], L;
        function at(v, f, w) {
          var x = v[0] * cA - v[3] * sA, u = v[0] * sA + v[3] * cA, y = v[1], z = v[2], q = 1.95 / (2.75 - u * f), a; x *= q; y *= q; z *= q;
          a = x * cY - z * sY; z = x * sY + z * cY; x = a; a = y * cX - z * sX; z = y * sX + z * cX; y = a; q = 5 / (5 - z); r[w] = cx + K * 0.62 * x * q; r[w + 1] = cy - K * 0.62 * y * q; return z + u * 0.9;
        }
        for (i = 0; i < lines.length; i++) {
          L = lines[i]; var gr = KG.inout((T - L.o * 900) / 1300); if (gr <= 0) continue; var d = (at(L.p, 1, 0) + at(L.q, 1, 2)) / 2; if (gr < 1) { r[2] = r[0] + (r[2] - r[0]) * gr; r[3] = r[1] + (r[3] - r[1]) * gr; }
          k = KG.clamp(Math.floor((d + 2) / 0.8) + (L.in ? 2 : -1), 0, 5); B[k].push(r[0], r[1], r[2], r[3]);
        }
        for (k = 0; k < 6; k++) { g.beginPath(); for (i = 0; i < B[k].length; i += 4) { g.moveTo(B[k][i], B[k][i + 1]); g.lineTo(B[k][i + 2], B[k][i + 3]); } g.strokeStyle = TONES[k]; g.stroke(); }
      }
    };
  });
})();
