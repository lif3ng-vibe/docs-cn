/* The Shannon logo, whole, with the depth its own echo line only hints at.
   The faces are the logo's exact blocks. Behind them the outline repeats, a
   little smaller each time, toward one point under the page. Nearer outlines
   hide the ones behind, so the letters read as solid and run off the page. */
(function () {
  var KG = window.KG; if (!KG || !KG.scene) return;
  var C = KG.C;
  /* Runs of the logo's 12-unit grid, row by row: start column, length. */
  var ROWS = [
    [0,7, 8,2, 13,2, 17,5, 24,3, 31,2, 34,3, 41,2, 45,6, 53,3, 60,2],
    [0,2, 8,2, 13,2, 16,2, 21,2, 24,4, 31,2, 34,4, 41,2, 44,2, 50,2, 53,4, 60,2],
    [0,7, 8,7, 16,7, 24,2, 27,2, 31,2, 34,2, 37,2, 41,2, 44,2, 50,2, 53,2, 56,2, 60,2],
    [5,2, 8,2, 13,2, 16,2, 21,2, 24,2, 28,2, 31,2, 34,2, 38,2, 41,2, 44,2, 50,2, 53,2, 57,2, 60,2],
    [0,7, 8,2, 13,2, 16,2, 21,2, 24,2, 29,4, 34,2, 39,4, 45,6, 53,2, 58,4]];
  var faces = [], horiz = [], vert = [], grid = [], r, c, i;
  for (r = 0; r < 5; r++) { grid[r] = []; for (i = 0; i < ROWS[r].length; i += 2) { faces.push([ROWS[r][i] * 12, r * 24, ROWS[r][i + 1] * 12, 22.4]); for (c = 0; c < ROWS[r][i + 1]; c++) grid[r][ROWS[r][i] + c] = 1; } }
  /* The same letters as solid shapes: the rows overlap a hair, so the gaps between them do not show through. */
  var solid = faces.map(function (f) { return [f[0], f[1], f[2], f[1] === 96 ? 22.4 : 24.2]; });
  function on(r, c) { return !!(grid[r] && grid[r][c]); }
  function yy(r) { return r === 5 ? 118.4 : r * 24; }
  /* Every edge of the outline, with the side its letter is on: the line is
     drawn inside the letter, so a nearer outline always covers it cleanly. */
  function runs(n, side, add) { for (var i = 0, from = 0, was = 0, q; i <= n; i++) { q = i < n ? side(i) : 0; if (q !== was) { if (was) add(from, i, was); from = i; was = q; } } }
  for (r = 0; r <= 5; r++) runs(62, function (c) { return on(r, c) === on(r - 1, c) ? 0 : on(r, c) ? 1 : -1; }, function (a, b, q) { horiz.push([a * 12, b * 12, yy(r), q]); });
  for (c = 0; c <= 62; c++) runs(5, function (r) { return on(r, c) === on(r, c - 1) ? 0 : on(r, c) ? 1 : -1; }, function (a, b, q) { vert.push([c * 12, yy(a), yy(b), q]); });

  /* The header's Shannon 开源版 panel uses the same letters (menu.js). */
  KG.shannon = { solid: solid, faces: faces, horiz: horiz, vert: vert };

  KG.scene('.kf-shannon', function (s) {
    var k, x0, N, dim;
    return {
      settle: 2600, live: true,
      build: function () { var m = s.small ? 16 : 28; x0 = m; k = (s.W - 2 * m) / 744; N = s.small ? 36 : 60; dim = s.small ? 0.5 : 0.64; }   /* logo and lines share a color, so the lines stay quieter */,
      draw: function (g, T, p) {
        var W = s.W, H = s.H, grow = KG.inout(T / 2400), t = T / 1000, n, j, e, q, X, Y, w;
        /* The point everything runs to. It drifts, and leans toward the pointer. */
        var vx = W * (0.5 + 0.05 * Math.sin(t * 0.21) + 0.16 * p.x), vy = H * (1.34 + 0.05 * Math.sin(t * 0.17 + 1) + 0.06 * p.y);
        for (n = N; n >= 1; n--) {
          q = n / N;
          var z = 1 / (1 + (0.62 * q + 0.38 * q * q) * grow * 2.3), ox = vx + (x0 - vx) * z, oy = vy - vy * z, u = k * z;
          /* One fillRect each, never one big path: a path snaps to quarter pixels and the slow drift would tick. */
          g.globalAlpha = 1; g.fillStyle = C.night;
          for (j = 0; j < solid.length; j++) { e = solid[j]; g.fillRect(ox + e[0] * u, oy + e[1] * u, e[2] * u, e[3] * u); }
          w = KG.lerp(1.05, 0.6, q);
          g.globalAlpha = Math.pow(1 - q, 1.1) * dim; g.fillStyle = C.cream;
          for (j = 0; j < horiz.length; j++) { e = horiz[j]; Y = oy + e[2] * u; if (Y < H) g.fillRect(ox + e[0] * u, e[3] > 0 ? Y : Y - w, (e[1] - e[0]) * u, w); }
          for (j = 0; j < vert.length; j++) { e = vert[j]; X = ox + e[0] * u; g.fillRect(e[3] > 0 ? X : X - w, oy + e[1] * u, w, (e[2] - e[1]) * u); }
        }
        g.globalAlpha = 1; g.fillStyle = C.night;
        for (j = 0; j < solid.length; j++) { e = solid[j]; g.fillRect(x0 + e[0] * k, e[1] * k, e[2] * k, e[3] * k); }
        g.fillStyle = C.cream; for (j = 0; j < faces.length; j++) { e = faces[j]; g.fillRect(x0 + e[0] * k, e[1] * k, e[2] * k, e[3] * k); }
      }
    };
  });
})();
