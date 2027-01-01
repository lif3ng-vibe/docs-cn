/* The home page's last three drawings: one fingerprint, a patch sewn on a
   cloth, and a ship in a bottle. Black and white, lines only. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, step = A.step, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt, exp = Math.exp, abs = Math.abs, PI = Math.PI, TAU = PI * 2;
  /* The words of a section as boxes, with air around them. */
  function words(s, pad) {
    var out = [], l = s.host.querySelectorAll('h2, h3, p, a'), i, j, R = s.host.getBoundingClientRect(), r;
    for (i = 0; i < l.length; i++) {
      if (l[i].tagName === 'A') r = [l[i].getBoundingClientRect()]; else { var g = document.createRange(); g.selectNodeContents(l[i]); r = g.getClientRects(); }
      for (j = 0; j < r.length; j++) if (r[j].width > 2) out.push({ x: r[j].left - R.left - pad, y: r[j].top - R.top - pad, r: r[j].right - R.left + pad, b: r[j].bottom - R.top + pad });
    }
    return out;
  }

  /* 1. One print. The lines are a real loop: one core, one delta, forks and
     ends, two characters a point, a quarter of a unit fine. Four partial prints
     carry some of the ridges each. The later one lies on the earlier one, and
     every cut ridge runs on a little way under its neighbor, so when the four
     meet there is no seam to see. */
  var PRINT = 'FuZypGpGoFoFnFnFnFnFmFmFlElFlEkFkEjEkFkEkFmElFmFmEnFmFoFnFpGoFqGqGqGrHsGsHtHtHtItHuIuIuIvJwIwKxJxLyKzLzM0M1O1O2O2Q3Q4R4S GAaprHqFoGpFoGnEnFnFnFnFnFlFlEkFkElEkFkEkFlElFlEmFmFmEnFnFoFoGoFqGpFrGrHsGsHsHuItHtIuIvHuIuIvJwJxJxKyLyLzM1N1N1O3Q3Q3R4S5T5U6W7X6X7Y7Z7Z7Z VJEj8d8f8i8i8k7k8m7n7n7p6q6q6s5s5u4u4v3w3w2y2y0z0zz1v4u4t5v4w3w3v4w3v4v4u4u4t5t5s6s5s6r5s6r6r6r5r6s6q6q6o7n7o7o7n7p7o7p7o7p6p7o7o7p7 WMDSEhEjElElFlEnFmFnFoFpGqGrHrHuIuIvJwKxKyM0M0N0O2O1P3Q3T5T5S4R4R4S4S4T5T5U5U6V5V6X7W6Y7Y7Z7Y7a7Z8a7a8b7b8b8b7c8c8c8d7c8e8f8l8g8c8c8a7Z7Y7X7W6W6V6U6 h7LQITOKPJPKPKNLNLLNNLMMNMMMLNLOKOKPJPIRIRISHTHTGVGVGXFXFZEZFbEcEdEfDgEiFkEnFmEmFmEmFoFoGqGrGsHtIvJvJwKyKyMzM1O1O2O1N1O2 G_dgwJsHtHsGrHqFpGnEiEdEkFkEjEjEhEgEhDiEhEjEjEkEkEkFlEmElFmEmFnEnFnFoFoFoFpFqGrGrGsHsGuIuHuIvIxJxKzM2O1N0N1MyLuH0M1O2P3P3Q3Q4S6T5V7W7Y7Z7a8c8e8i8j8j8i8j8k8l8l7n7n7o7q6q6r5t5t4u4u4w3w2y1y2y0z1z OZIL8g4S3Q4R3Q3Q1N3R5T6W7W7Z7a8c8d8g8j8h8j8j7j8l8l7n7n7o6p7q5r6s4t5u4v3v3x2x2x2y2y2xz0y2x2v4w3u4v4v4u4u5t4t5s5s6s5s6r5r6s6q6r6q6q6p6p7o7o7n7o7o7o7o6p7o7o7p7o7n6o7o7o7 dgFQ2x2y1y2y0z0z0000z1y1z1x2y2x2v3u4t5s6r5s6r5s6s5r6r6r5q7q6p6p7o7n7m7l8l7m8m7m7n8n7o7p6r6 fBFw1z1z0z00z1z1y1y1y2y2x2x2w3v5t4t5r6r6s6q6r6q6r6p6q7q6p7o6o7o7n8l7k8l8l7 k7a4XGXFYGYFYFYGYFYFYGYFYFZFYGYFYFZFYGYFXFYGWGXFWGVHWGUGVHUHVGTHUHTITHSIRISJRITHSIRJOKOMMMLOKOKPKPJQJQISISITHUGVGWGXFYFZFaEbFcEdEdEfFfEfEfEhFkFnFpGpGqGp llWEXGXGXGYFZFZGZFZFZFaFcFgEaFYGXGWGWGWGVHVGUHUHUHTHUITHaFYGTIQJQJOLPKNMNMNLNNMMMNLNLOLOKPKQ FnYRoFnFnFnFnFmFmElFlElFkEjEhEjFkElElFmFmEmFnFnFoFnFoFpGpFqGqGrHsGsHsHtHtHtIuHuIuIvIwJ HvdCwJvIsGqGpFoFlEjEjEjEjEiEiEhEgEiEiDhEiEjEkElFlEmEmFmEmFnEnFnFoFnFpFpFqGrGrGsGtHtHvIvIwJxKzLzM1M1O2O3Q5S4S4S5S5U7V6X7X6W7X7Y7Y8a JhIUS5U4T5T4T5U5V5U5W6W6X6X6Y7Z7Y6Z7Z7Z7a7Z7a7a7a7a7Y6W6Y7Z6a7Z7a7Z7a7Z7Z7Y7 YkkFISIRISHTISISIRJRIQJQKQJQJQKOKPLOJPJRISHSISJRJQGVGXIRJQKPKPLOISIRNLQJSITHVHYFcEcFeEeEeEfEgEgEgEgEgEgEjEhFiEjEkElFmEmFnFnFmFmEnFpGrGsHsHuHuIwJwJxKyL0M1N1O3Q2Q4R4R5T4T6U5U6V6W6X7Z8b8c7d8g8j8j8l7m7n7p6p6r5s5s4u4v4v3w2w2y1y1y10zz00z1x2x2v4v3u5t4s6t5s5r5s6r6p6o7m7n7o7p6p7o7o6n7o7n7n7o7n7n7o7p7o6p7p6p7q6p6q7r6 efLmQKNLNLMNLNKPKOKQJQJQISHSHUHUGWGWFXFZFaFaEcEdEfEfFiEkFoGpFoGqFpGqHrGrGrHtItHuJuJwJxKxMzM0N1P1P3R3R4S4U5T5V6V6X6X6X7Z7Y7Z7a7Z7a7Z8a7Z7a7b8d7d8f8d8f8g8g8e8e7f8e8d8c8a7a7Z7W6W6T5S5Q2M0Ly kRbEXFXGXFYFXFYFYGYEZFYFYFZFYFZFYFYFYFYGXFYFXFXGXFVGVGVHVGUHTGUHTHSISIRIQJPJNMKOMNLMMNLNLOJPKPJQIRIRITGTHUGWFXGXEZFaEcEcEeEgEhEkFlFnFpFpGqGrHsGsHsHtIuIvJwJwKyLzMzN1P2P2Q4S4S4T5U5V6V6X7Y7Y7Z7a7Z7Z8a7b8d8i8g8f8e8f8g8e8f8f8g8h8h8h9g8i8k7j8j8h8l8q6x32x7m5s4v3w4v2x3x4v4t6s5t4t5u4u4v4u3w2yr5 D3VyoEnFoFpFnFnEmFnEmFmEmEnFmEoFnFoFnEnFlElEmEnFoFoFpFqFmF EdV7nFnFnFnFnFmFnFnFnFnFmFnFmFmFoFnFnFnFmFnFnFoFoGpFqGqHsGtIsH Nac1aFRIRISIUGXGZFcEcEcEdEeEeFeEgDgEgEhEiEiEjFkElEmFnFnFoFpFsHwItItHtHtHuIvIvJxJyKzM0M1N2P3Q3Q4S4R4S5T5U6W7Y8Z7c8d8f8i8k7l7n7p6q6r6r5s5t5t4u4v3w2x1z1y01y1y1y2w3w3v4u4u4t5t5s5s5s6s5t5u4s6r6p6q7o6p7n7o7n7n7n7n8o7o6p7p6q7q6p6q7p6q6q6r6 SlLQsI5T6W7Y7b8b7e8g8i7l7n7p6q6q5r5t5t4u7o5r2x2y1y0zz1y1y1x2w3w3v4u4u4t4s5t5s6r5r6r5q6q6q6q7p6p6o7n7n7n7n7m7n7n7p6r6t5r6p6p6p7p6q6q6r6r5t5 gdSZVFVGVHUGUHUGTHTHSISIQIQJPJOLNLMMMMMNKOKPJPIRIRISHTHTGVGVFXGXEZFbEcEcEgEiEkElFnFpGqGsHtHtHuIuJvIxKxKyMzM0O1O3Q3R3R4T5T5U6V6W6 kVReJRTHVHVGWGVGVHVGVHUHUHTHTISHRJQJQKPJQKPJPLOL ZGMxIRHUGVGXFYFZEZGYEcEhEiEkFlEmFoGpGrIuIvKxKyMzN1P2P2R4S4S5U5U5S4R4X7Z7b7d8g8g8f8f8f8g8f8h8h8k8k8m7m8p6q7r5s6t4u5u4u4w3x2z2z0z0000z0000y1001z2y1x2y2x3x2w4w4u4v3w3v4u7o4v3w3w3v4v5t Z5Luo6z10y1z0zz0y1y1y1w2w3v3v4u4t4t4s5s5r6q5q6q6p6p6p7o6p6o7o6o7n6m7l8m7l7n7m7m7n6p7 ftYuJQTIWGWGWGVGWFXGbFdEYFXGWGVGVGVHTGUISHSISIQJQJQJOKOLNMMMLNKPITGVGWGXFXFYFZFaEaFcEeEjEkFlFnFpHrHsIvJwKyMzN0P2P3R3S4T5U5S5S4X6a7b8d8e8f8g8g7h8c8d8h8k7k8m7n7o7p7r5r6t5t4u5v3w3x2z1y10000zz0000000z1z1y2y1x2y2x1y2y iifbSJRISHYGaFWGUGVHTHSITIUGWGXGXFYFdFhEaFZFYFXFYGXFYGYFYFYFXGWGWGVGVHUGTISHSISIQJRJPJOLOKOLNMLNMNMNNLMMJRISGVGWFXGXGXFaEeEhEiFlEmFmFlEjFpHsIuJwKwKyMzM0O2P2R3R3S5T4T5U5S5T4V6X6Z7a8a7V5Z8d7d8f8e8e8i7i8h8j8j8k7k8m7l8h8o6s6u4v3x3y11z0y2y0z00q6 SvcnFaLNOLOKPJQJRISISHUHVGWGXFXFYFZFaFaEaFaEcEdEgEhEjEkElEpFrGsHtHuIvIwIxKzL0N1O3P5S5T6V7Y7Z8c8e8g8j8k7n7n7q7n8k6s3v3w2z0zz1y2x2x3w3v4u4u4t5t5s6s5s6r6r6r6v34u hqgWOKOKPKPKPJQJQJQJRISISHTHUHWGYFXFWGXFWGXGXFYFaEaFYFWGVGVGVGVGUHUGUHUHTHTHTHRIRIRJQJOKOKNMMMLOKOJQIRGVFXFaEcEdEjEjFmFoGrHsHvKwLzM0O1P3R4S4U5U6X6Y7b8d8e8g8j8j8l8l7m8n7n7o7p7q6q6r6s5u5t5v4w3w3x3v3s5w4y1z1z1z000z01z hvd_HWOKRJSHTITHTIUHVGVGWGWGVHUGVHVGVHUHSITHTHUHTHUHUHVHUGVHTHUHTHTISIRIRJQJQJOLOKNNLNLOKPKOUH kuMYq7q6p7p7q7p6q7 TiPHU5M0N1O2R4R4R4V6X7b7c8f8g9j8j8l8m7m8o7o7q7p6r6s6s6s5u5t5u5r5f8 aHjvKQJPKPKOLOMMNLNLOMNKOLOKOLOKQKSHPKOKOKOLOKOLPKPKPJPJQJRISISITHUHVGVGXGXFYFYFaFaEbFcEcEeEhEjEkEmFpFqGtHuIvIxKyL0M3P4R5V7X7Y7b8d8g8j8l6p6r4u3x2x0000y1x3w3v3v4u4u5t5s5s5s6s5r6r6r6q6q6p7o7o7n7p7p6p6q7r6q6r6 bOYGIRTHVGVGVHTHQITHUHVGVGUGUHTHSHSIQIQKNKMNLNIQISHUEaEiGpJxM0O1R4V6b8e8d8f8g8h8j8j8l8m8m7n7p7p7q6r6s6s5t5t5t5t5u5u4v4v3x4x2x2y2x2x2y3x2x3x2y2y1z1z1z11z001z gshJNLOLOKPLPKPJPKQJQJRJRIRJRIRJRISISITHUHVGVGVHXFXGfEcEXGXGVGVGUHUHUHUGUHUHUHTHTIRHRJQJPKNLMNKPJQISGV hNgxNKOLOKPKPKPJQKQIQJSIRJSHRIRJPKQJSHUHVGVGXGWFYGZFZFYFXFWGWGUGVGVHUGUHTHUHTHSHSIRIRJPKOKNLMNKPIRHTFXFcEfEhEkFnEmFmItLzM0P2R4R4U5V6X6a8c7f8g8i8j8k8m8m7n7o7o7q6q6r6s5s6t4u5u4w3x22yy1x2x3x2x2x2y2x3w2x2y2x2y2y2y1y1z1z0002y1z1y1y1z TzQxg7d8f8f7g8h7i8j7k8l7m7n7n6p7p6q5r6s5s4s5t5t4t4t5u4u4u3u4v3 UjQnp7t5v4v4t4t5s6r6q6p7p6p7q7p6q6q7s6r5s6t5s5u5t4u5t5u5t4t5u5u4v4v4v4v4v3v4v4v4v3x3x2y2y2y1z1 ZdY-TGWGVGWGWFWGXFYFXFWFWGWFVGUGUHSHRIQJQJPJbF bKjFKOJQKPLPMNMMMMOMNLPLOKPKPKPKPKPKPLPJPLPJQKRJRISIUHUHTITHUHUHVHVGVGXGXGZFZFaFbFcEdFeEgEiFkElFmF dFi7MMMMOMNLOKOLNMNLMMNMOLOKPKQKQJQIRJSIUGWHTGTITHTHTITHTHTHTHUHUHVGVHXFXGYFZFZFbEbFcEdEgEfEgFfEgE emhrOLOLOKOKPKQKQJQJQJRJRIRJSIRISISISITHTHTIUHSIQJQJTIUGUHVGWGWGWGXGXGXFWGXGVGVGUHTISHSJRIPKNMFX fYhkNMOLOKPLOKQKPJQJQJRJQJRJRISISISISITHUHTHUHVGXGXGXFWGXGWGXGYFZFZFXFWGWGVHVGUHTHSIRJQJOKNMJRHUHTFZFlMzMzMzX6a7e8f8g8h8i7j8k8l7m7n7o7p7q6q5r6s5t5s5t5t4u5u4u4v3v4x2y1z1y1x2w3w2x3x2x2y1y1z1z1zzz1x2v4y10z GRS6b8b9a8a8a8Z8a8Z8Z7Y8 H3eV1O1N1O3R1NwJtIsGrHkEeEYGeEgEhEhEhEhEgEhEgEgFiEiEjEjEmF OxcPfETIRISITISHVHWGYFbFbEcFeEdEgEgFgEjEhEhEfFTI U6Sz0zs6p6p7o7o7p7p6q7q6r6r6s6s5t5t5t5s5u5t5t5t5u5t4u5v4v4v4w3v4w3v4p7t4y2y2x2z1y1z1 bWfzGYLNOLPKQJQJQJSIRJTHSIUHTHTHTITHTHTHUITHUHUHUGVGWGXGXGYFZFYFaFaFbEjFdEYG OGVaz0n7l8m8m8n7o7p7r6r6s6u5u4w4w3x2z2z0001z00000000101z1y3x2x2z00z1x2y20010y1q6 ICWnN0Y6Z7a7Z7Z7Y6X7X6V5W6 ZeWBq6q6q5q6r6s5r5r6r5r5s6s5s4u5t4u4v4v3v3v4v3w2w3w3x2x2x1y2y1y1 dnXZq6p5q6q6q5q6p6q5r6q5s5t4t5t3v4v3w2w2x2x2w2w3 IYZnNzV6W7W6V6U5U6 I-dYjEtHtHrGqFnEnFyK RyfFLOLPLPLNNNNNNMNMOMLPKQOLRJSJTISJKQ hTaPo6m7m7o6p5q6q5p6r5r4t5 KUbgv6d-T8O4W8 LibXq8u6x4p7 Iiei2Q1P2Q5W6a7a7e7j6p3u3t5r4s5s MCeCEcDeEkEmFpIw YAkeHSISISHTISHSIRJQLOKPIRJRIRGWFaGUISISHSITHSHUHUGUGVGXFaFYFYFZEbEeEhEiFmEmFnHsHt I-fr5U6T7Y7a8c9h7m6s7m8m8n7o7p6r6r6s5t5t4v5u5t5t6r6r6t5t5t5u KLgH7e8e7e7f8h7j7l7m6n7p5q6q5r5s3uu3 Kmgp7e8f8g8j8k8l7m7o7o6p6q7q6p8h7n6r5s6r5s6r5s6r6q7p5r5t5t5t MKfPKuFiFiGkFlGo SDkVGUHVGVFWGWFXGXFWGXFYEZFaEcEc T6kfGVHUGVHUGVGWGVGWGWFXGWFYGXFYFYFaEaFcEcEeEf VvkrHTGUHUGUGVGVGUGVGVGVGVGWFWFYFXGYFXFXFYEZFaEbEcEeDgEgEi';
  KG.scene('.sx-one', function (s) {
    var AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', CX = 342, CY = 318, RX = 272, RY = 268, lines = [], parts, k, ox, oy, r0;
    var at = {}, i; for (i = 0; i < 64; i++) at[AB[i]] = i;
    PRINT.split(' ').forEach(function (t) {
      var x = at[t[0]] * 64 + at[t[1]], y = at[t[2]] * 64 + at[t[3]], p = [(x / 4 - CX), (y / 4 - CY)], j;
      for (j = 4; j < t.length; j += 2) { x += at[t[j]] - 32; y += at[t[j + 1]] - 32; p.push(x / 4 - CX, y / 4 - CY); }
      lines.push(p);
    });
    /* Which of the four a point belongs to: a quarter, a band, the far side
       and a smudge at the bottom, with soft uneven borders. */
    function who(x, y) {
      var w = 13 * sin(x / 31 + y / 47) + 8 * sin(y / 17 - x / 60 + 2);
      if (y > 118 + 0.16 * x + w) return 3;
      if (x > 62 + 0.34 * y + w * 1.2) return 2;
      if (y < -30 - 0.62 * x + w) return 0;
      return 1;
    }
    /* Where each one lies before they meet: across, down, turn, and when it moves. */
    var P = [
      { x: -0.19, y: 0.06, a: -0.15, t: 1000, hx: -120, hy: -130 },
      { x: 0.16, y: -0.10, a: 0.22, t: 1300, hx: -60, hy: 40 },
      { x: 0.34, y: 0.16, a: 0.14, t: 1650, hx: 160, hy: -60 },
      { x: -0.22, y: -0.09, a: -0.24, t: 2000, hx: 10, hy: 190 }
    ];
    function cut() {
      parts = P.map(function () { return { c: new Path2D(), w: [0, 1, 2, 3, 4, 5].map(function () { return new Path2D(); }) }; });
      lines.forEach(function (p) {
        var n = p.length / 2, w = [], j, a, b, d = 0;
        for (j = 0; j < n; j++) { w.push(who(p[2 * j], p[2 * j + 1])); d += sqrt(p[2 * j] * p[2 * j] + (p[2 * j + 1] + 46) * (p[2 * j + 1] + 46)); }
        d = clamp(Math.floor(d / n / 46), 0, 5);
        /* No scraps: a run of fewer than four points goes to its neighbor. */
        for (a = 0; a < n; a = b) { for (b = a; b < n && w[b] === w[a]; b++); if (b - a < 4 && n > 6) { var v = a ? w[a - 1] : b < n ? w[b] : w[a]; for (j = a; j < b; j++) w[j] = v; } }
        for (a = 0; a < n; a = b) {
          for (b = a; b < n && w[b] === w[a]; b++);
          var q = parts[w[a]], lo = a, hi = b - 1;
          if (a) lo = w[a - 1] > w[a] ? Math.max(0, a - 4) : a - 1;
          if (b < n) hi = w[b] > w[a] ? Math.min(n - 1, b + 3) : b;
          run(q.w[d], p, lo, hi, 0, 0); run(q.c, p, lo, hi, a && lo === a - 1 ? 0.3 : 0, b < n && hi === b ? 0.3 : 0);
        }
      });
    }
    /* Points lo to hi of a line as one smooth curve, its ends cut back a little. */
    function run(path, p, lo, hi, e0, e1) {
      var x = function (j) { return p[2 * j]; }, y = function (j) { return p[2 * j + 1]; }, j; if (hi <= lo) return;
      path.moveTo(lerp(x(lo), x(lo + 1), e0), lerp(y(lo), y(lo + 1), e0));
      for (j = lo + 1; j < hi; j++) path.quadraticCurveTo(x(j), y(j), (x(j) + x(j + 1)) / 2, (y(j) + y(j + 1)) / 2);
      path.lineTo(lerp(x(hi), x(hi - 1), e1), lerp(y(hi), y(hi - 1), e1));
    }
    cut();
    return {
      live: true, settle: 4400,
      /* The largest print that clears the words and runs off the right edge. */
      build: function () {
        var b = words(s, 28), ok, r, cy, f, i, best = 0;
        for (r = Math.min(s.W, s.H) * 0.75; r > 100 && !best; r -= 4) for (f = 0.74; f >= 0.56 && !best; f -= 0.06) for (cy = r + 14; cy < s.H - r - 14; cy += 8) {
          var cx = s.W - r * f; if (cx - r < -r * 0.04) continue;
          for (ok = true, i = 0; i < b.length && ok; i++) { var dx = clamp(cx, b[i].x, b[i].r) - cx, dy = clamp(cy, b[i].y, b[i].b) - cy; ok = dx * dx + dy * dy > r * r * 1.045; }
          if (ok) { best = r; ox = cx; oy = cy; r0 = r; break; }
        }
        if (!best) { r0 = Math.min(s.W, s.H) * 0.3; ox = s.W - r0 * 0.6; oy = s.H * 0.4; }
        k = r0 / 272;
      },
      draw: function (g, T, p) {
        var t = T / 1000, i, j, D = s.px, breath = step(T, 3600, 6000), sc = k * (1 + 0.006 * breath * sin(t * 0.8));
        /* How far apart they are. Apart, each lies on a strip of night as wide as its own gaps; together, there is nothing to hide. */
        var gap = 0; for (i = 0; i < 4; i++) gap = Math.max(gap, 1 - step(T, P[i].t - 500, P[i].t + 2100)); gap = Math.max(step(gap, 0, 0.12), step(p.on * r0 * 0.05 * exp(-((ox - p.mx) * (ox - p.mx) + (oy - p.my) * (oy - p.my)) / (r0 * r0 * 2)), 0, 9));
        for (i = 0; i < 4; i++) {
          var q = P[i], m = 1 - step(T, q.t - 500, q.t + 2100), m2 = m * m * (3 - 2 * m) * 0.4 + m * 0.6, x = q.x * r0 * m2, y = q.y * r0 * m2, a = q.a * m2;
          /* The pointer eases them apart where it is. */
          var dx = ox + q.hx * k - p.mx, dy = oy + q.hy * k - p.my, d = sqrt(dx * dx + dy * dy) + 1, f = p.on * exp(-d * d / (r0 * r0 * 0.9)) * r0 * 0.05 * d / (d + r0 * 0.12) * (1 - m);
          x += dx / d * f; y += dy / d * f; a += f * 0.0004 * (i % 2 ? 1 : -1);
          var c = cos(a) * sc * D, n = sin(a) * sc * D; g.setTransform(c, n, -n, c, (ox + x) * D, (oy + y) * D);
          var born = ease((T - 120 - i * 160) / 900); if (born <= 0) continue;
          g.lineJoin = 'round'; g.lineCap = 'butt'; g.strokeStyle = C.night; g.lineWidth = lerp(3.4, 12.6, gap) * born; g.stroke(parts[i].c);
          g.lineCap = 'round'; g.strokeStyle = C.cream;
          for (j = 0; j < 6; j++) { var w = 5.1 * ease((T - 120 - i * 160 - j * 90) / 1100) * (1 - 0.16 * m) * (1 + breath * 0.1 * sin(t * 0.8 - j * 0.62)); if (w > 0.02) { g.lineWidth = w; g.stroke(parts[i].w[j]); } }
        }
        g.setTransform(D, 0, 0, D, 0, 0);
      }
    };
  });

  /* 2. A patch. The cloth is packed lines in soft folds; it has a hole; a
     denser piece with its own grain is laid over it and sewn down by a needle
     that weaves over and under along the edge. Every point that lies on the
     cloth is one entry in a net, so cloth, patch, stitches and needle all ride
     the same folds. */
  KG.scene('.sx-sewn', function (s) {
    var n, x0, y0, X, Y, F, rows, hems, patch, grain, seam, hole, fray, M, t0, B, PHI = -0.19, SEW0 = 1500, SEW1 = 6500, END = 8100;
    /* The net: rest points in, moved points out. */
    function add(x, y) { x0.push(x); y0.push(y); return x0.length - 1; }
    function strip(f, m) { var a = x0.length, i; for (i = 0; i <= m; i++) { var q = f(i / m); add(q[0], q[1]); } return [a, m]; }
    function weave() {
      var N = x0.length, i, x, y, K = M.k; X = new Float32Array(N); Y = new Float32Array(N); F = new Float32Array(N * 8);
      for (i = 0; i < N; i++) {
        x = x0[i]; y = y0[i]; var a = TAU / (196 * K) * (x + 0.34 * y) + 0.6 * sin(y / (240 * K) + 1), b = TAU / (345 * K) * (x - 0.28 * y) + 0.5 * sin(x / (300 * K)), dx = (x - M.x) / (M.w * 1.25), dy = (y - M.y) / (M.h * 1.25);
        F[8 * i] = x; F[8 * i + 1] = y; F[8 * i + 2] = sin(a); F[8 * i + 3] = cos(a); F[8 * i + 4] = sin(b); F[8 * i + 5] = cos(b);
        F[8 * i + 6] = K * (0.62 + 0.5 * clamp((y - B.top) / (B.bot - B.top), 0, 1)) * (1 - 0.6 * exp(-Math.pow(dx * dx + dy * dy, 2)));
      }
    }
    function blow(t, p) {
      var N = X.length, i, j, a = t * 0.42, b = t * 0.31 + 1, ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), R = 150 * M.k, on = p.on > 0.004 ? p.on * 0.34 : 0, mx = p.mx, my = p.my, u, v, w, h, x, y, d;
      for (i = 0, j = 0; i < N; i++, j += 8) {
        u = F[j + 2] * ca + F[j + 3] * sa; v = F[j + 3] * ca - F[j + 2] * sa; w = F[j + 4] * cb + F[j + 5] * sb; h = F[j + 6];
        x = F[j] + h * (7 * v + 3 * w); y = F[j + 1] + h * (15 * u + 9 * u * v + 11 * w);
        if (on) { u = (x - mx) / R; v = (y - my) / R; d = u * u + v * v; if (d < 7) { d = on * exp(-d); x += (x - mx) * d; y += (y - my) * d; } }
        X[i] = x; Y[i] = y;
      }
    }
    /* Part of a strip, from a to b in 0..1, its ends between the points. */
    function trace(g, q, a, b) {
      if (b <= a) return; var m = q[1], o = q[0], i = Math.floor(a * m), f = a * m - i, e = Math.min(m, b * m), j; if (i >= m) return;
      g.moveTo(X[o + i] + (X[o + i + 1] - X[o + i]) * f, Y[o + i] + (Y[o + i + 1] - Y[o + i]) * f);
      for (j = i + 1; j < e - 1; j++) g.quadraticCurveTo(X[o + j], Y[o + j], (X[o + j] + X[o + j + 1]) / 2, (Y[o + j] + Y[o + j + 1]) / 2);
      for (; j <= e; j++) g.lineTo(X[o + j], Y[o + j]);
      j = Math.floor(e); if (j < m && e > j) g.lineTo(X[o + j] + (X[o + j + 1] - X[o + j]) * (e - j), Y[o + j] + (Y[o + j + 1] - Y[o + j]) * (e - j));
    }
    /* A place on the seam, in pixels along it; it goes round, and runs straight on before the start. */
    var o = [0, 0];
    function point(l) {
      var m = seam[1], e, i, f; if (l < 0) { i = seam[0]; f = l / seam.len * m; o[0] = X[i] + (X[i + 1] - X[i]) * f; o[1] = Y[i] + (Y[i + 1] - Y[i]) * f; return; }
      if (l > seam.len) l -= seam.len; e = l / seam.len * m; i = Math.min(m - 1, Math.floor(e)); f = e - i; i += seam[0]; o[0] = lerp(X[i], X[i + 1], f); o[1] = lerp(Y[i], Y[i + 1], f);
    }
    return {
      live: true, settle: 4500,
      build: function () {
        var W = s.W, H = s.H, art = s.box('.sx-art'), cols = s.box('.sx-cols'), text = s.box('.sx-text'), btn = s.box('.sx-text .p2-btn'), side = art.w > 0 && text.x > art.r - 2, i, j, x, y, G, yy;
        x0 = []; y0 = [];
        var R = side ? Math.max(1, text.x - 44) : W + 60, K = clamp((side ? R : W * 1.1) / 735, 0.5, 1.25);
        B = side ? { top: -60, bot: cols.y - 60 } : { top: btn.b + 52 * Math.max(0.7, K), bot: cols.y - 57 * Math.max(0.78, K) };
        // A breakpoint change can briefly collapse the art slot. Leave enough
        // height for the seam even while the surrounding rows reflow.
        var ph = Math.max(96 * K, side ? Math.min(R * 0.6, 500) : Math.min((B.bot - B.top) * 0.61, 400)), pw = ph;
        M = { k: K, w: pw / 2, h: ph / 2, x: side ? R - pw * 0.5 - 118 * K : W * (s.small ? 0.5 : 0.46), y: side ? H * 0.385 : (B.top + B.bot) / 2 - ph * 0.085 };
        /* The lower edge sweeps down to the left, past the columns, and off the page. */
        function low(x) { if (!side) return B.bot; var u = (R - x) / (R - cols.x + 30); return B.bot - 104 * K + 98 * K * Math.pow(Math.max(0, u), 1.9); }
        function high(x) { return side ? -60 : B.top; }
        G = 4.7 * Math.max(0.82, Math.min(1.1, K)); rows = []; var sl = -0.13, step0 = 12 * Math.max(0.6, K), y1 = side ? H + 60 : B.bot + 10;
        for (j = 0, yy = high(0) - 20; yy < y1 + R * 0.14; yy += G, j++) {
          /* Where this thread is inside the two hems. */
          var inn = function (x) { var y = yy + sl * x; return Math.min(y - high(x), low(x) - y); }, a = null, b = null, px = -40, pv = inn(px);
          if (pv > 0) a = px;
          for (x = -40 + step0; x < R + step0; x += step0) { var xx = Math.min(x, R), v = inn(xx); if (pv <= 0 && v > 0) a = lerp(px, xx, pv / (pv - v)); if (pv > 0 && v <= 0) { b = lerp(px, xx, pv / (pv - v)); break; } px = xx; pv = v; }
          if (a === null) continue; if (b === null) b = R; if (b - a < 3) continue;
          (function (a, b, yy) { var q = strip(function (u) { var x = lerp(a, b, u); return [x, yy + sl * x]; }, Math.max(2, Math.ceil((b - a) / step0))); q.push(j % 17); rows.push(q); })(a, b, yy);
        }
        hems = [];
        if (side) hems.push(strip(function (u) { return [R, lerp(-60, low(R), u)]; }, 70));
        hems.push(strip(function (u) { var x = lerp(R, -40, u); return [x, low(x)]; }, 90));
        if (!side) hems.push(strip(function (u) { var x = lerp(R, -40, u); return [x, high(x)]; }, 70));
        /* The patch in its own axes, then turned. */
        var c = cos(PHI), z = sin(PHI); function put(a, b) { return [M.x + a * c - b * z, M.y + a * z + b * c]; }
        /* A square from the lower right corner, up and round, with a point on every corner. */
        function ring(d, m) { var w = M.w - d, h = M.h - d, e = [[w, h], [w, -h], [-w, -h], [-w, h], [w, h]]; return strip(function (u) { var l = Math.min(3, Math.floor(u * 4 + 1e-6)), f = u * 4 - l; return put(lerp(e[l][0], e[l + 1][0], f), lerp(e[l][1], e[l + 1][1], f)); }, m); }
        patch = []; patch.edge = ring(0, 120); var band = 23 * Math.max(0.7, K); seam = ring(band / 2, 240);
        grain = []; var ga = 0.98, gx = cos(ga), gy = sin(ga), g1 = 4.1 * Math.max(0.8, Math.min(1.1, K)), w = M.w - band, h = M.h - band, D = w * abs(gy) + h * abs(gx);
        for (x = -D + g1 * 0.7; x < D; x += g1) {
          var lo = -1e9, hi = 1e9, t1 = (-w + gy * x) / gx, t2 = (w + gy * x) / gx; lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2)); t1 = (-h - gx * x) / gy; t2 = (h - gx * x) / gy; lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
          if (hi - lo < 2) continue; (function (x, lo, hi) { var q = strip(function (u) { var l = lerp(lo, hi, u); return put(gx * l - gy * x, gy * l + gx * x); }, Math.max(2, Math.ceil((hi - lo) / 18))); q.push((gx * lo - gy * x + M.w) / (2 * M.w), (gx * hi - gy * x + M.w) / (2 * M.w)); grain.push(q); })(x, lo, hi);
        }
        /* The hole, torn, with loose threads. */
        var rnd = KG.rng(5), hr = ph * 0.27, rag = []; for (i = 0; i < 26; i++) rag.push(0.8 + 0.34 * rnd());
        function rim(u) { var e = u * 26, i = Math.floor(e) % 26, f = e - Math.floor(e); return hr * lerp(rag[i], rag[(i + 1) % 26], f * f * (3 - 2 * f)); }
        hole = strip(function (u) { var r = rim(u % 1), a = u * TAU; return [M.x + 1.15 * r * cos(a), M.y + r * sin(a)]; }, 104);
        fray = []; for (i = 0; i < 46; i++) (function () { var u = rnd(), a = u * TAU, r = rim(u), l = hr * (0.1 + 0.34 * rnd()), bend = (rnd() - 0.5) * 0.5; fray.push(strip(function (v) { var rr = r * 1.06 - l * v, aa = a + bend * v * v; return [M.x + 1.15 * rr * cos(aa), M.y + rr * sin(aa) + l * 0.3 * v * v]; }, 5)); })();
        /* Stitches: each side holds a whole number of them, so the corners stay clear. */
        seam.st = []; seam.co = [0]; var un = 40 * Math.max(0.6, K), h2 = 2 * (M.h - band / 2), w2 = 2 * (M.w - band / 2), at = 0;
        [h2, w2, h2, w2].forEach(function (l) { var c = Math.max(1, Math.round(l / un)), v = l / c, m; for (m = 0; m < c; m++) seam.st.push([at + v * (m + 0.18), at + v * (m + 0.82)]); at += l; seam.co.push(at); }); seam.len = at;
        M.L = ph * 0.77; M.W = Math.max(8, ph * 0.0296);
        /* Where the needle comes to rest, on the cloth under the patch. */
        M.r = add(M.x + M.w * 0.8, M.y + M.h * (side ? 1.33 : 1.25)); add(M.x + M.w * 0.8 - M.L, M.y + M.h * (side ? 1.33 : 1.25) + M.L * (side ? 0.16 : 0.1));
        weave();
      },
      draw: function (g, T, p) {
        if (s.still) T = 1e5; var t = Math.min(T, 1e5) / 1000, i, q, K = M.k; blow(s.still ? 4 : t, p);
        /* The cloth, thread by thread from the edge of the page. */
        var tones = [[C.smoke, 1], [C.stone, 1], [C.cream, 2.1 * Math.max(0.8, Math.min(1.1, K))]], k;
        g.lineCap = 'butt'; g.lineJoin = 'round';
        for (k = 0; k < 3; k++) { g.beginPath(); for (i = 0; i < rows.length; i++) { q = rows[i]; if ((q[2] < 4 ? 2 : q[2] === 5 || q[2] === 15 ? 1 : 0) !== k) continue; trace(g, q, 0, ease((T - 60 - i * 2.2) / 1100)); } A.ink(g, tones[k][0], tones[k][1]); }
        g.beginPath(); for (i = 0; i < hems.length; i++) trace(g, hems[i], 0, inout((T - 300) / 1300)); A.ink(g, C.cream, 2);
        var lay = inout((T - 1050) / 800), open = 1 - step(T, 1700, 1900);
        if (open > 0) {
          var gr = ease((T - 250) / 700); if (gr > 0) {
            g.beginPath(); for (i = 0; i <= hole[1]; i++) { var hx = lerp(X[hole[0] + 52], X[hole[0] + i], gr), hy = lerp(Y[hole[0] + 52], Y[hole[0] + i], gr); if (i) g.lineTo(hx, hy); else g.moveTo(hx, hy); } g.closePath(); g.fillStyle = C.night; g.fill();
            g.beginPath(); for (i = 0; i < fray.length; i++) trace(g, fray[i], 0, ease((T - 500) / 500)); A.ink(g, C.mist, 1.2);
          }
        }
        if (lay <= 0) return;
        /* The patch, laid from its left side over to the right. */
        var lim = lay, c = cos(PHI), z = sin(PHI), e = patch.edge, j;
        g.beginPath();
        if (lay < 1) { var cut = []; for (i = 0; i <= e[1]; i++) cut.push(i); }
        for (i = 0; i <= e[1]; i++) {
          var rx = x0[e[0] + i] - M.x, ry = y0[e[0] + i] - M.y, lx = rx * c + ry * z, ly = -rx * z + ry * c, mx = -M.w + 2 * M.w * lim, X1 = X[e[0] + i], Y1 = Y[e[0] + i];
          if (lx > mx) { X1 -= (lx - mx) * c; Y1 -= (lx - mx) * z; } if (i) g.lineTo(X1, Y1); else g.moveTo(X1, Y1);
        }
        g.closePath(); g.fillStyle = C.night; g.fill(); g.lineJoin = 'miter'; A.ink(g, C.night, 9); A.ink(g, C.cream, 2);
        g.beginPath(); for (i = 0; i < grain.length; i++) { q = grain[i]; if (lim >= 1) { trace(g, q, 0, 1); continue; } var a = q[2], b = q[3]; if (a <= b) trace(g, q, 0, clamp((lim - a) / (b - a || 1), 0, 1)); else trace(g, q, clamp((a - lim) / (a - b), 0, 1), 1); }
        A.ink(g, C.cream, 1.7);
        /* Sewing. e is how far along the seam the eye of the needle is; it comes up from under the cloth at the first corner. */
        var f = clamp((T - SEW0) / (SEW1 - SEW0), 0, 1), L = M.L, W = M.W, v = f < 0.2 ? f * f / 0.32 : f > 0.8 ? 1 - (1 - f) * (1 - f) / 0.32 : (f - 0.1) / 0.8, e1 = lerp(-L, seam.len, v), w, sw = 3.8 * Math.max(0.6, K), un = seam.st[0][1] - seam.st[0][0];
        if (T < SEW0) return;
        g.beginPath();
        for (i = 0; i < seam.st.length; i++) {
          var s0 = seam.st[i][0], s1 = Math.min(seam.st[i][1], e1); if (s1 <= s0) break;
          /* A fresh stitch is loose, and tightens as the needle pulls on. */
          var sl = (1 - step(e1 - s0, un * 0.6, un * 4.2)) * step(e1 - s0, 0, un) * un * 0.5 * (1 - step(T, SEW1 - 700, SEW1 + 500));
          if (sl < 0.05) { trace(g, seam, s0 / seam.len, s1 / seam.len); continue; }
          point(s0); var ax = o[0], ay = o[1]; point(s1); var bx = o[0], by = o[1], dl = sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)) + 0.001; g.moveTo(ax, ay);
          g.quadraticCurveTo((ax + bx) / 2 + (by - ay) / dl * sl * 2, (ay + by) / 2 - (bx - ax) / dl * sl * 2, bx, by);
        }
        g.lineCap = 'round'; A.ink(g, C.cream, sw + 0.9 * K);
        /* The needle: its eye and its point both follow the seam; at the end it swings round and lies down. */
        point(e1); var ex = o[0], ey = o[1], sx = ex, sy = ey; point(e1 + L); var an = Math.atan2(o[1] - ey, o[0] - ex), r = inout((T - SEW1 + 350) / (END - SEW1 + 350)), tx, ty;
        point(Math.min(e1, seam.len) - 6); tx = sx - o[0]; ty = sy - o[1]; var tl = sqrt(tx * tx + ty * ty) + 0.001; tx /= tl; ty /= tl;
        if (r > 0) { var rx0 = X[M.r], ry0 = Y[M.r], ra = Math.atan2(Y[M.r + 1] - ry0, X[M.r + 1] - rx0); while (ra > an) ra -= TAU; while (an - ra > TAU) ra += TAU; an = lerp(an, ra, r); ex = lerp(ex, rx0, r) + 0.5 * L * r * (1 - r) * 0.6; ey = lerp(ey, ry0, r); }
        /* The thread: slack from the last stitch to the eye, and a loose end beyond it. The needle lies on top of it. */
        var ca = cos(an), sa = sin(an), born = step(e1, 0, 60 * K), l0 = W * 0.8, l1 = W * 2.7, le = (l0 + l1) / 2, qx = ex + ca * le, qy = ey + sa * le, dd = sqrt((qx - sx) * (qx - sx) + (qy - sy) * (qy - sy));
        if (e1 > 0) {
          var lo2 = 54 * K * born, sway = 0.25 * sin(t * 0.7);
          g.beginPath(); g.moveTo(sx, sy); g.bezierCurveTo(sx + tx * dd * 0.95, sy + ty * dd * 0.95, qx - ca * dd * 0.62 - sa * dd * 0.34, qy - sa * dd * 0.62 + ca * dd * 0.34, qx, qy);
          g.bezierCurveTo(qx + sa * lo2 * 0.6, qy - ca * lo2 * 0.6, qx - ca * lo2 * 0.6 + sa * lo2 * (0.95 + sway), qy - sa * lo2 * 0.6 - ca * lo2 * (0.95 + sway), qx - ca * lo2 * 1.4 + sa * lo2 * 0.5, qy - sa * lo2 * 1.4 - ca * lo2 * 0.5);
          A.ink(g, C.night, sw + 5 * K); A.ink(g, C.cream, sw);
        }
        /* It is under the cloth between two stitches, as long as it lies along the seam. */
        var hid = [], near = 1e9; for (i = 0; i < 5; i++) { var cc = seam.co[i] - e1; if (cc > 0 && cc < L) near = Math.min(near, Math.max(0, Math.min(cc, L - cc))); } var al = (near > 1e8 ? 1 : 1 - step(near, 0, 34 * K)) * (1 - step(r, 0, 0.06));
        for (i = 0; i < seam.st.length && al > 0; i++) { var m0 = (i ? seam.st[i - 1][1] : 0) - e1, m1 = seam.st[i][0] - e1; if (m1 < 0 || m0 > L) continue; var mm = (m0 + m1) / 2, hh = (m1 - m0) / 2 * al; hid.push([mm - hh, mm + hh]); }
        var from = Math.max(0, -e1); function half(l) { var q = l / L; return W / 2 * (l < W * 0.5 ? sqrt(1 - Math.pow(1 - l / (W * 0.5), 2)) : q < 0.42 ? 1 : Math.max(0.05, 1 - Math.pow((q - 0.42) / 0.58, 1.7))); }
        function piece(a, b) { if (b - a < 0.2) return; var m = Math.max(2, Math.ceil((b - a) / (7 * K))) + 6, c, l, h; function at(c) { return c < 6 ? a + (b - a) / (m - 5) * c * c / 36 : lerp(a, b, (c - 5) / (m - 5)); } for (c = 0; c <= m; c++) { l = at(c); h = half(l); if (c) g.lineTo(ex + ca * l - sa * h, ey + sa * l + ca * h); else g.moveTo(ex + ca * l - sa * h, ey + sa * l + ca * h); } for (c = m; c >= 0; c--) { l = at(c); h = half(l); g.lineTo(ex + ca * l + sa * h, ey + sa * l - ca * h); } g.closePath(); }
        g.beginPath(); var pos = from; for (i = 0; i < hid.length; i++) { piece(pos, Math.max(pos, hid[i][0])); pos = Math.max(pos, hid[i][1]); } piece(pos, L);
        g.lineJoin = 'round'; A.ink(g, C.night, 9 * K); g.fillStyle = C.cream; g.fill(); if (e1 <= 0) return;
        /* The eye, with the thread across it. */
        g.beginPath(); g.moveTo(ex + ca * l0, ey + sa * l0); g.lineTo(ex + ca * lerp(l0, l1, born), ey + sa * lerp(l0, l1, born)); A.ink(g, C.night, W * 0.46 * born);
        g.lineCap = 'butt'; g.beginPath(); g.moveTo(qx - sa * W * 0.3, qy + ca * W * 0.3); g.lineTo(qx + sa * W * 0.3 - ca * W * 0.5, qy - ca * W * 0.3 - sa * W * 0.5); A.ink(g, C.cream, sw * 0.7);
        if (e1 <= 0) return;
      }
    };
  });

  /* 3. A ship in a bottle. The glass tilts with the pointer; the water does
     not, and the ship keeps to the water. Everything is inside, and the cork
     closes it. */
  KG.scene('.sx-bottle', function (s) {
    var D, xs, xn, xm, xc, cy, px, rn, gl, H, top, inn, lips, cork, flecks, shine, levels, sails, rnd = KG.rng(9), still = s.still, WL;
    /* Half the height of the glass at x, measured along the bottle. */
    function glass(x) {
      if (x <= xs) return D / 2; if (x >= xn) return rn - (x - xn) / (xm - xn) * rn * 0.06;
      var u = (x - xs) / (xn - xs); u = Math.pow(u, 1.28); return rn + (D / 2 - rn) * 0.5 * (1 + cos(PI * u));
    }
    /* Three masts with four square sails each: mast, foot, yard, half width at the yard and at the foot, belly. Heights in ship units, 1 from water to the top of the main mast. */
    var MAST = [[-0.345, 0.84], [-0.025, 1], [0.29, 0.93]], SAILS = [];
    MAST.forEach(function (m, i) {
      var h = m[1], w = [0.83, 1, 0.93][i];
      SAILS.push(i ? [m[0], 0.15, 0.365 * h, 0.222 * w, 0.228 * w, 0.064, i] : null, [m[0], 0.385 * h, 0.6 * h, 0.178 * w, 0.218 * w, 0.066, i], [m[0], 0.618 * h, 0.785 * h, 0.13 * w, 0.17 * w, 0.052, i], [m[0], 0.8 * h, 0.915 * h, 0.09 * w, 0.124 * w, 0.036, i]);
    });
    function line(f, a, b, m) { var p = [], i; for (i = 0; i <= m; i++) { var x = lerp(a, b, i / m); p.push(x, f(x)); } return p; }
    /* The first part of a line, u of it, the end between two points. */
    function part(g, p, u) { var m = p.length / 2 - 1, e = clamp(u, 0, 1) * m, i, j = Math.floor(e); if (e <= 0) return; g.moveTo(p[0], p[1]); for (i = 1; i <= j; i++) g.lineTo(p[2 * i], p[2 * i + 1]); if (j < m) g.lineTo(lerp(p[2 * j], p[2 * j + 2], e - j), lerp(p[2 * j + 1], p[2 * j + 3], e - j)); }
    return {
      live: true, settle: 4500,
      build: function () {
        var W = s.W, f = s.box('.sx-field'), n = W < 1000, i, k;
        D = Math.min(f.h * 0.855, W * 0.64); cy = f.y + f.h * 0.5 + (n ? 0 : 4); gl = Math.max(4, D * 0.017);
        xc = W - Math.max(W * 0.035, (W - 1152) * 0.3); xm = xc - D * (n ? 0.1 : 0.13); xn = xm - D * (n ? 0.3 : 0.4); xs = xn - D * 0.44; rn = D * 0.15;
        H = D * 0.695; WL = D * 0.245; px = n ? H * 0.64 + 12 : xs * 0.5;
        var out = function (x) { return glass(x); }, i2 = function (x) { return glass(x) - gl; };
        top = line(out, xs, xm, 110); inn = line(i2, xs, xm, 110);
        /* Long reflections: a few lines that follow the glass. */
        shine = [];
        function under(a, b, m, off) { var q = [], j, x, d; for (j = 0; j <= m; j++) { x = lerp(a, b, j / m); d = (glass(x + 1) - glass(x - 1)) / 2; var l = sqrt(1 + d * d); q.push(x + d / l * off, off / l - glass(x)); } return q; }
        for (i = 0; i < 6; i++) shine.push(under(Math.max(px + H * (0.74 - 0.062 * i), xs - D * (0.02 + 0.075 * i)), xn - D * (0.045 + 0.026 * i), 50, D * (0.04 + 0.0115 * i)));
        for (i = 0; i < 4; i++) shine.push(under(-40, px - H * (0.46 + 0.13 * i), 8, D * (0.04 + 0.0115 * i)));
        levels = []; var gap = Math.max(3.4, D * 0.0088), y = 0; for (i = 0; y < D * 0.27; i++) { levels.push(y); y += gap * (1 + i * 0.045); }
        flecks = []; rnd = KG.rng(9); for (i = 0; i < 35; i++) flecks.push([(i % 7 + 0.15 + 0.7 * rnd()) / 7, (Math.floor(i / 7) + 0.15 + 0.7 * rnd()) / 2.5 * 0.92 - 0.92, 0.018 + 0.055 * rnd(), rnd() - 0.5]);
      },
      draw: function (g, T, p) {
        var t = still ? 6 : T / 1000, W = s.W, i, j, k, a, b, x, y, q, S = D / 550, lw = clamp(S, 0.62, 1.1);
        var tilt = p.x * p.on * 1.7 * Math.min(1, 1560 / W) * PI / 180, ct = cos(tilt), st = sin(tilt);
        /* The water in screen pixels. */
        function wave(x, d) { var f = exp(-d / (D * 0.16)); return cy + WL + d + f * D * (0.0085 * sin(x / (D * 0.052) / 1.9 - t * 0.9) + 0.0055 * sin(x / (D * 0.036) / 1.6 + t * 0.62 + 1 + d * 0.012)); }
        function inside(x, y) { var dx = x - px, dy = y - cy; return glass(px + dx * ct + dy * st) - gl - 1 - (dy * ct - dx * st); }
        function edge(lo, hi, d) { for (var n = 0; n < 18; n++) { var m = (lo + hi) / 2; if (inside(m, wave(m, d)) > 0) lo = m; else hi = m; } return lo; }
        /* The ship rides: up and down with the water under it, and over with its slope. */
        var dd = H * 0.3, hv = ((wave(px - dd, 0) + wave(px, 0) + wave(px + dd, 0)) / 3 - cy - WL) * 0.9, ro = (Math.atan2(wave(px + dd, 0) - wave(px - dd, 0), 2 * dd) * 0.9 + 0.012 * sin(t * 0.71)), cr = cos(ro), sr = sin(ro), sy0 = cy + WL + hv, o = [0, 0];
        function at(x, y) { x *= H; y *= -H; o[0] = px + x * cr - y * sr; o[1] = sy0 + x * sr + y * cr; return o; }
        function M(x, y) { at(x, y); g.moveTo(o[0], o[1]); } function L(x, y) { at(x, y); g.lineTo(o[0], o[1]); }
        var up = inout((T - 900) / 1300), w = function (i) { return inout((T - 1500 - i * 130) / 900); };
        function rise(m) { return MAST[m][1] * inout((T - 900 - m * 160) / 1100); }
        function sheer(x) { return 0.088 + 0.17 * (x - 0.02) * (x - 0.02) + (x > 0.3 ? 0.35 * (x - 0.3) * (x - 0.3) : 0); }
        if (up > 0) {
          /* Standing rigging, then masts and yards. */
          g.beginPath();
          for (i = 0; i < 3; i++) { var mx = MAST[i][0], mh = rise(i); for (j = 0; j < 5; j++) { M(mx - 0.045 - 0.022 * j, sheer(mx)); L(mx, mh * (j < 3 ? 0.62 : 0.8)); } M(mx - 0.17, sheer(mx)); L(mx, mh * 0.97); }
          if (T > 900) { M(MAST[1][0], rise(1) * 0.97); L(lerp(MAST[1][0], MAST[2][0], up), lerp(rise(1) * 0.97, 0.2, up)); M(MAST[0][0], rise(0) * 0.97); L(lerp(MAST[0][0], MAST[1][0], up), lerp(rise(0) * 0.97, 0.18, up)); M(MAST[1][0], rise(1) * 0.62); L(lerp(MAST[1][0], MAST[2][0], up), lerp(rise(1) * 0.62, 0.12, up)); }
          A.ink(g, C.smoke, 1);
          g.lineCap = 'round'; g.beginPath(); for (i = 0; i < 3; i++) { M(MAST[i][0], 0.05); L(MAST[i][0], Math.max(0.05, rise(i))); } A.ink(g, C.mist, 2.4 * lw);
          var bs = 0.36 * up; g.beginPath(); M(0.44, 0.118); L(0.44 + bs, 0.118 + bs * 0.36); A.ink(g, C.mist, 2.6 * lw);
          g.beginPath(); for (i = 0; i < 4; i++) { M(MAST[2][0], rise(2) * [0.97, 0.8, 0.62, 0.4][i]); var bx = [0.8, 0.735, 0.655, 0.55][i]; L(lerp(MAST[2][0], bx, up), lerp(rise(2) * [0.97, 0.8, 0.62, 0.4][i], 0.118 + (bx - 0.44) * 0.36, up)); } A.ink(g, C.stone, 1); g.lineCap = 'butt';
        }
        /* Head sails and the spanker, then the square sails, back to front. Each is a dark shape filled with fine lines. */
        function tri(A0, B0, C0, n, u, bow) {
          if (u <= 0) return; var bx = lerp(A0[0], B0[0], u), by = lerp(A0[1], B0[1], u), dx = lerp(A0[0], C0[0], u), dy = lerp(A0[1], C0[1], u), m, v, c;
          function pt(f, v) { var x1 = lerp(A0[0], lerp(bx, dx, f), v), y1 = lerp(A0[1], lerp(by, dy, f), v); return [x1 + bow * 4 * v * (1 - v) * f * (0.55 + 0.45 * f), y1 + bow * 0.5 * sin(PI * f) * v * v]; }
          g.beginPath(); M(A0[0], A0[1]); L(bx, by); for (m = 1; m <= 8; m++) { c = pt(m / 8, 1); L(c[0], c[1]); } for (m = 7; m >= 0; m--) { c = pt(1, m / 8); L(c[0], c[1]); } g.closePath(); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream, 1.2);
          g.beginPath(); for (m = 1; m < n; m++) { v = m / n; c = pt(1 - (1 - v) * (1 - v) * 0.3 - (1 - v) * 0.7, 0.02); for (k = 0; k <= 6; k++) { c = pt(v, 0.02 + 0.98 * k / 6); if (k) L(c[0], c[1]); else M(c[0], c[1]); } } A.ink(g, C.cream, 1);
        }
        function square(q, u, nn) {
          if (u <= 0) return; var mx = q[0], yf = q[1], yt = q[2], wt = q[3], wf = q[4], be = q[5] * (1 + 0.13 * sin(t * 0.8 + q[6] * 0.9 + yf * 3)), m, v, e;
          /* a across the sail from -1 to 1, v down it from 0 to 1. */
          function pt(a, v) { v *= u; var hw = lerp(wt, wf, v * v * 0.4 + v * 0.6), B = be * Math.pow(1 - a * a, 0.75) * sin(PI * (0.06 + 0.78 * v)) * u; at(mx + 0.012 + a * hw * 0.8 + 0.86 * B, lerp(yt, yf, v) + a * hw * 0.1 + 0.028 * u * (1 - a * a) * v * v - 0.1 * B); return o; }
          g.beginPath(); pt(-1, 0); g.moveTo(o[0], o[1]); pt(1, 0); g.lineTo(o[0], o[1]); for (m = 1; m <= 8; m++) { pt(1, m / 8); g.lineTo(o[0], o[1]); } for (m = 9; m >= -10; m--) { pt(m / 10, 1); g.lineTo(o[0], o[1]); } for (m = 7; m >= 0; m--) { pt(-1, m / 8); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream, 1.2);
          g.beginPath(); for (m = 1; m < nn; m++) { e = -1 + 2 * m / nn; for (k = 0; k <= 7; k++) { pt(e, k / 7); if (k) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } } A.ink(g, C.cream, 1);
          g.beginPath(); pt(-1.08, 0); g.moveTo(o[0], o[1]); pt(1.08, 0); g.lineTo(o[0], o[1]); A.ink(g, C.cream, 2.4 * lw);
        }
        var m, nt = Math.max(5, Math.round(H * 0.11 / 3.7)), by = function (x) { return 0.118 + (x - 0.44) * 0.36; };
        /* The spanker at the stern hangs between the mast and a slanted spar. */
        var sp = w(0); if (sp > 0) {
          var sn = Math.max(5, Math.round(H * 0.24 / 3.9)); function gaff(v, f) { var xa = lerp(-0.352, -0.565, v * sp), ya = lerp(lerp(0.4, 0.5, v * sp), 0.148 + 0.022 * v * sp - 0.012 * sin(PI * v) , f); return at(xa - 0.028 * v * sp * f + 0.03 * sin(PI * f) * v * sp, ya); }
          g.beginPath(); for (k = 0; k <= 8; k++) { gaff(0, k / 8); if (k) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (k = 1; k <= 8; k++) { gaff(k / 8, 1); g.lineTo(o[0], o[1]); } for (k = 8; k >= 0; k--) { gaff(1, k / 8); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream, 1.2);
          g.beginPath(); for (m = 1; m < sn; m++) for (k = 0; k <= 8; k++) { gaff(1 - Math.pow(1 - m / sn, 1.35), k / 8); if (k) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } A.ink(g, C.cream, 1);
          g.beginPath(); gaff(0, 0); g.moveTo(o[0], o[1]); gaff(1.06, 0); g.lineTo(o[0], o[1]); gaff(0, 1); g.moveTo(o[0], o[1]); gaff(1.06, 1); g.lineTo(o[0], o[1]); A.ink(g, C.cream, 2.2 * lw);
        }
        tri([0.318, 0.835], [0.775, by(0.775)], [0.53, 0.27], nt, w(9), -0.04); tri([0.318, 0.71], [0.695, by(0.695)], [0.46, 0.25], nt, w(8), -0.036); tri([0.313, 0.55], [0.6, by(0.6)], [0.39, 0.22], nt, w(7), -0.03);
        for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) { q = SAILS[i * 4 + j]; if (q) square(q, w(i * 2 + j), Math.max(7, Math.round(q[4] * H * 1.6 / Math.max(3.1, 3.8 * lw)))); }
        /* A long pennant. */
        if (up > 0) { g.beginPath(); for (i = 0; i <= 14; i++) { k = i / 14; at(MAST[1][0] + 0.15 * k * up, rise(1) + 0.012 * k * sin(k * 7 - t * 2.2) * 1.6); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (i = 14; i >= 0; i--) { k = i / 14; at(MAST[1][0] + 0.15 * k * up, rise(1) + 0.012 * k * sin(k * 7 - t * 2.2) * 1.6 - 0.02 * (1 - k * 0.7)); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = C.cream; if (up > 0.02) g.fill(); }
        /* The hull: planks as lines, one light band with ports. */
        var hu = inout((T - 500) / 1100); if (hu > 0) {
          var X0 = -0.54, X1 = 0.52, rowsN = Math.max(6, Math.round(H * 0.13 / 3.6));
          function hull(x, v) { /* v 0 at the rail, 1 under the water */ var yy = lerp(sheer(x), -0.045, v), e = x < 0 ? x + 0.07 * v * v * clamp((-x - 0.2) / 0.3, 0, 1) : x - (0.1 * v + 0.05 * v * v) * Math.pow(clamp((x - 0.12) / 0.37, 0, 1), 1.6); at(e, yy); return o; }
          var xe = lerp(X0, X1, hu);
          g.beginPath(); for (i = 0; i <= 30; i++) { hull(lerp(X0, xe, i / 30), 0); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (i = 1; i <= 6; i++) { hull(xe, i / 6); g.lineTo(o[0], o[1]); } for (i = 30; i >= 0; i--) { hull(lerp(X0, xe, i / 30), 1); g.lineTo(o[0], o[1]); } for (i = 5; i > 0; i--) { hull(X0, i / 6); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream, 1.4);
          g.beginPath(); for (j = 1; j < rowsN; j++) for (i = 0; i <= 30; i++) { hull(lerp(X0, xe, i / 30), j / rowsN); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } A.ink(g, C.stone, 1);
          g.beginPath(); for (i = 0; i <= 30; i++) { hull(lerp(X0, xe, i / 30), 0.22); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); } for (i = 30; i >= 0; i--) { hull(lerp(X0, xe, i / 30), 0.4); g.lineTo(o[0], o[1]); } g.closePath(); g.fillStyle = C.cream; g.fill();
          g.beginPath(); for (i = 0; i < 13; i++) { x = -0.45 + i * 0.068; var ps = 0.008 * clamp((xe - x) / 0.05, 0, 1); if (ps <= 0) continue; hull(x - ps, 0.31); g.moveTo(o[0], o[1]); hull(x + ps, 0.31); g.lineTo(o[0], o[1]); } A.ink(g, C.night, H * 0.0135);
        }
        /* The water in front of the hull. */
        var wt = ease((T - 250) / 1500), far = edge(px, xm - 2, 0), x0 = -12, xr = lerp(x0, far, wt);
        if (wt > 0) {
          g.beginPath(); a = Math.max(x0, px - H * 0.62); b = Math.min(xr, px + H * 0.62); if (b > a) { for (x = a; x < b + 8; x += 8) { k = Math.min(x, b); y = wave(k, 0); if (x === a) g.moveTo(k, y); else g.lineTo(k, y); } g.lineTo(b, sy0 + H * 0.12); g.lineTo(a, sy0 + H * 0.12); g.closePath(); g.fillStyle = C.night; g.fill(); }
          var tone = [C.cream, C.mist, C.stone, C.smoke], cut = [1, Math.round(levels.length * 0.3), Math.round(levels.length * 0.66), levels.length], l0 = 0, stp = Math.max(8, D * 0.02);
          for (k = 0; k < 4; k++) {
            g.beginPath(); for (i = l0; i < cut[k]; i++) {
              var d = levels[i]; if (inside(px, wave(px, d)) <= 0) continue; b = edge(px, xm - 2, d); a = inside(x0, wave(x0, d)) > 0 ? x0 : (function () { var lo = px, hi = x0, n, m; for (n = 0; n < 18; n++) { m = (lo + hi) / 2; if (inside(m, wave(m, d)) > 0) lo = m; else hi = m; } return lo; })();
              b = Math.min(b, lerp(x0, b, ease((T - 250 - i * 22) / 1500))); if (b <= a) continue;
              for (x = a; ; x += stp) { if (x > b) x = b; y = wave(x, d); if (x === a) g.moveTo(x, y); else g.lineTo(x, y); if (x >= b) break; }
            }
            A.ink(g, tone[k], k ? 1 : 2 * lw); l0 = cut[k];
          }
        }
        /* The long straight sides of the glass, in short upright slices, so that they glide when they tilt. */
        var gu = inout((T - 50) / 1700), ge0 = Math.min(xs, lerp(-60, xm, gu));
        for (k = -1; k < 2; k += 2) for (j = 0; j < 2; j++) { var h0 = k * (D / 2 - j * gl), th = j ? 1 : 2 * lw; g.fillStyle = j ? C.stone : C.cream; b = px + (ge0 - px) * ct - h0 * st; for (x = 0; x < b; x += 6) { y = cy + h0 * ct + (x + 3 - px + h0 * st) / ct * st; g.fillRect(x, y - th / 2, Math.min(6, b - x), th); } }
        /* The bottle, turned as one. */
        g.save(); g.translate(px, cy); g.rotate(tilt); g.translate(-px, 0); g.lineJoin = 'round';
        var ge = lerp(-60, xm, gu), gs = clamp((ge - xs) / (xm - xs), 0, 1);
        for (m = -1; m < 2; m += 2) { g.save(); g.scale(1, m); g.beginPath(); part(g, inn, gs); A.ink(g, C.stone, 1); g.beginPath(); part(g, top, gs); A.ink(g, C.cream, 2 * lw); g.restore(); }
        g.beginPath(); for (i = 0; i < shine.length; i++) part(g, shine[i], inout((T - 1500 - i * 90) / 1500)); A.ink(g, C.mist, 1.2);
        /* The cork slides in from the edge of the page and closes the neck. */
        var ck = inout((T - 2700) / 1500), off = (1 - ck) * (W - xm + D * 0.4), ri = glass(xm) - gl, c0 = xm - D * (xn > W * 0.6 && W >= 1000 ? 0.25 : 0.19) + off, c1 = xc + off, r0 = ri - 1, r1 = ri * 1.2;
        if (ck > 0) {
          g.beginPath(); g.moveTo(c0 + 5 * lw, -r0); g.lineTo(xm + off, -r0); g.lineTo(xm + off + 3 * lw, -r1); g.lineTo(c1 - 5 * lw, -r1 * 1.03); g.quadraticCurveTo(c1, -r1 * 1.03, c1, -r1 * 0.9); g.lineTo(c1, r1 * 0.9); g.quadraticCurveTo(c1, r1 * 1.03, c1 - 5 * lw, r1 * 1.03); g.lineTo(xm + off + 3 * lw, r1); g.lineTo(xm + off, r0); g.lineTo(c0 + 5 * lw, r0); g.quadraticCurveTo(c0, r0, c0, r0 - 5 * lw); g.lineTo(c0, -r0 + 5 * lw); g.quadraticCurveTo(c0, -r0, c0 + 5 * lw, -r0); g.closePath(); g.fillStyle = C.cream; g.fill();
          g.beginPath(); for (i = 0; i < flecks.length; i++) { q = flecks[i]; x = lerp(c0 + 8 * lw, c1 - 12 * lw, q[0]); y = q[1] * r0; g.moveTo(x, y); g.lineTo(x + q[2] * D * 0.3, y + q[3] * 3 * lw); } A.ink(g, C.night, 1.6 * lw);
        }
        /* The lip of the glass. */
        var lu = inout((T - 1400) / 700); if (lu > 0) for (m = -1; m < 2; m += 2) {
          a = xm - D * 0.075; b = xm; k = glass(xm); var rb = k + D * 0.034 * lu, rd = 6 * lw; g.beginPath(); g.moveTo(a, m * k); g.lineTo(a, m * (rb - rd * lu)); g.quadraticCurveTo(a, m * rb, a + rd, m * rb); g.lineTo(b - rd, m * rb); g.quadraticCurveTo(b, m * rb, b, m * (rb - rd * lu)); g.lineTo(b, m * (k - gl)); g.lineTo(a, m * (k - gl)); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream, 2 * lw);
        }
        g.restore();
      }
    };
  });
})();
