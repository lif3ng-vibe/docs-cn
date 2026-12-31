/* About, between the hero and the closing. Black and white, hairlines, built
   around where the words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, step = A.step, bell = A.bell, clamp = KG.clamp, lerp = KG.lerp, ease = KG.ease, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  /* Fourteen plates on poles, one for each tool in the letter. Each one slows,
     starts to wobble, and gets another push. The pointer steadies the ones
     it is near. */
  KG.scene('.sx-plates', function (s) {
    var F, P, W, sm, floor, hold = [], was = 0;
    return {
      settle: 4200, live: true,
      build: function () {
        F = s.box('.sx-field'); W = s.W; sm = W < 761; var h = s.box('h2'), r = KG.rng(14), n = 14, i; floor = F.y + F.h;
        var edge = h.x + (sm ? 0 : h.w) + 60, up = [0.2, 0.5, 0.06, 0.36, 0.64, 0.16, 0.46, 0.78, 0.3, 0.58, 0.9, 0.42, 0.7, 0.98]; P = []; if (hold.length !== n) for (i = 0; i < n; i++) hold[i] = 0;
        for (i = 0; i < n; i++) {
          var x = lerp(sm ? -10 : W * 0.015, sm ? W + 10 : W * 0.985, (i + 0.5) / n), R = (sm ? 44 : clamp(W * 0.062, 70, 128)) * (0.86 + 0.3 * r());
          /* Under the heading the poles stay short. Past it they may rise. */
          var ceil = x + R + 24 > edge && !sm ? Math.max(150, h.y - 10) : F.y + 64, low = floor - (sm ? 90 : 130);
          P.push({ x: x, y: lerp(low, ceil, up[i]), R: R, f: r() * 6.28, q: 9 + 6 * r(), w: 3 + 1.2 * r(), b: (r() - 0.5) * 20 });
        }
        /* The far ones first. */
        P.o = P.map(function (_, i) { return i; }).sort(function (a, b) { return P[a].y - P[b].y; });
      },
      draw: function (g, T, p) {
        var t = T / 1000, k = 1 - Math.exp(-clamp(T - was, 0, 50) / 420), a, i, j; was = T;
        /* The floor they stand on runs the width of the page. */
        g.beginPath(); g.moveTo(0, Math.round(floor) + 0.5); g.lineTo(W * ease(T / 1600), Math.round(floor) + 0.5); A.ink(g, C.smoke);
        for (a = 0; a < P.length; a++) {
          i = P.o[a]; var c = P[i], dx = p.mx - c.x, dy = p.my - c.y, near = p.on * bell(Math.sqrt(dx * dx + dy * dy), 220); hold[i] += (near - hold[i]) * k;
          var go = ease((T - 110 * i) / 1400), v = 2 * PI / c.q, ph = v * t + c.f, tired = Math.pow(0.5 - 0.5 * cos(ph), 2) * (1 - hold[i]) , wob = 0.05 + 0.3 * tired, spin = c.w * (0.62 * t + 0.38 * sin(ph) / v), roll = t * 2.1 + c.f;
          var sway = sin(t * 0.8 + c.f) * 4 + sin(roll) * 9 * tired, X = c.x + sway, Y = lerp(floor + 60, c.y, go), tilt = wob * sin(roll), flat = 0.2 + 0.14 * tired * cos(roll), R = c.R, ct = cos(tilt), st = sin(tilt);
          /* The pole, bending under the plate. */
          g.beginPath(); for (j = -1; j <= 1; j += 2) { g.moveTo(X + j * 0.6, Y); g.quadraticCurveTo(X + c.b * 0.3 + j * 1.4, lerp(Y, floor, 0.5), c.x + c.b + j * 2, floor + 1); } A.ink(g, C.stone);
          g.save(); g.transform(ct, st, -st, ct, X, Y);
          /* The plate covers what is behind it. */
          g.beginPath(); g.ellipse(0, 0, R, R * flat, 0, 0, 7); g.fillStyle = C.night; g.fill();
          g.beginPath(); for (j = 1; j <= 7; j++) { var q = R * (0.2 + 0.1 * j); g.moveTo(q, 0); g.ellipse(0, 0, q, q * flat, 0, 0, 7); } A.ink(g, C.smoke);
          /* Light caught on the glaze: two fans of lines that turn with it. */
          g.beginPath(); for (var m = 0; m < 2; m++) for (j = -11; j <= 11; j++) { var an = spin + m * PI + j * 0.055, cx = cos(an), sy = sin(an) * flat, o = 1 - Math.abs(j) / 18; g.moveTo(cx * R * 0.3, sy * R * 0.3); g.lineTo(cx * R * lerp(0.34, 0.97, o), sy * R * lerp(0.34, 0.97, o)); } A.ink(g, C.cream);
          g.beginPath(); g.ellipse(0, 0, R, R * flat, 0, 0, 7); A.ink(g, C.cream, 1.5);
          g.beginPath(); g.ellipse(0, 3.5, R, R * flat, 0, 0.06, PI - 0.06); A.ink(g, C.cream);
          g.restore();
        }
      }
    };
  });
})();
