/* Pricing: the abacus. A seat is a person, counted one at a time. The bar
   stands between the two lists of questions under it. On both sides of it the
   counted beads sit close to the bar, lit; the rest wait far out and run off
   the page. Now and then one slides across, and one goes back: people join,
   people age out, and the count follows. The lit half of a bead grows over it
   as it travels, so nothing ever switches. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, step = A.step, clamp = KG.clamp, inout = KG.inout, ease = KG.ease, sin = Math.sin;
  KG.scene('.sx-abacus', function (s) {
    var R, bar, off, gap, bw, bh, pitch, PRO, top, M;
    return {
      settle: 4200, live: true,
      build: function () {
        var i, k, r = KG.rng(17), W = s.W, sm = W < 1001, tiny = W < 600;
        M = tiny ? 5 : sm ? 6 : 7; pitch = tiny ? 52 : sm ? 58 : 62; bh = pitch * 0.86; bw = pitch * 0.66;
        /* The bar is the space between the columns; on one column it stands a third of the way in. */
        bar = Math.round(sm ? W * 0.34 : W / 2); off = sm ? 22 : 32; gap = clamp(W * 0.1, 64, 240); top = (s.H - pitch * (M - 1)) / 2;
        /* A bead from the side: rings that close toward both ends. */
        PRO = []; var n = Math.round(bw / 2.3), rx = bw / 2 - 1.2; for (i = 0; i <= n; i++) { var c = Math.cos(Math.PI * i / n), u = -0.35 * c * c * c - 0.65 * c; PRO.push([bw / 2 + rx * u, bh / 2 * Math.max(0.16, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3))))]); }
        var want = [[3, 6], [1, 4], [4, 7], [2, 5], [3, 8], [1, 3], [2, 6]]; R = [];
        for (i = 0; i < M; i++) for (k = 0; k < 2; k++) {
          var room = (k ? W - bar : bar) - off, most = Math.max(1, Math.floor((room - gap) / bw) - 1), b = Math.min(most, Math.max(1, Math.round(want[i][k] * (tiny ? 0.5 : sm ? 0.8 : W > 1900 ? 1.4 : 1))));
          R.push({ i: i, dir: k ? 1 : -1, y: Math.round(top + i * pitch) + 0.5, n: b, room: room, all: b + Math.ceil(Math.max(0, room - gap) / bw) + 4, w: 0.15 + 0.07 * r(), f: r() * 6.28 });
        }
      },
      draw: function (g, T, p) {
        var i, j, k, t = T / 1000, dim = new Path2D(), lit = new Path2D(), wire = new Path2D(), live = step(T, 2600, 5200);
        for (i = 0; i < R.length; i++) {
          var r = R[i], D = r.dir, x0 = bar + D * off, side = step(D * (p.mx - bar), -60, 60), near = p.on * A.bell(p.my - r.y, pitch * 0.9) * side,
            c = r.n * inout((T - 120 * r.i) / 2600) + live * (0.95 * sin(t * r.w * 1.6 + r.f)) + near * 1.6, a = -off;
          c = clamp(c, 0.001, r.all - 1);
          for (j = 0; j < r.all; j++) {
            var q = inout(c - j), x = j * bw + (1 - q) * gap; if (x > r.room + 4) break;
            /* the wire shows only between the groups */
            if (x - a > 1) { wire.moveTo(x0 + D * a, r.y); wire.lineTo(x0 + D * (x + 1.5), r.y); }
            a = x + bw - 1.5;
            for (k = 0; k < PRO.length; k++) { var X = x0 + D * (x + PRO[k][0]), H = PRO[k][1], z = clamp(q * 1.25 * PRO.length - k, 0, 1);
              if (z > 0.001) { lit.moveTo(X, r.y - H * z); lit.lineTo(X, r.y + H * z); }
              if (z < 0.999) { dim.moveTo(X, r.y - H); dim.lineTo(X, r.y - H * z); dim.moveTo(X, r.y + H * z); dim.lineTo(X, r.y + H); } }
          }
        }
        g.lineWidth = 1; g.strokeStyle = C.smoke; g.stroke(wire); g.stroke(dim); g.strokeStyle = C.cream; g.stroke(lit);
        /* The bar every wire passes. */
        var y0 = top - pitch, y1 = top + pitch * M, m = (y0 + y1) / 2, o = ease(T / 1100); g.fillStyle = C.cream; g.fillRect(bar - 2.5, m - (m - y0) * o, 5, (y1 - y0) * o);
      }
    };
  });
})();
