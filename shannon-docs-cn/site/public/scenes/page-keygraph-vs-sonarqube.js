/* The SonarQube comparison's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;

  /* 1. The harbor. Waves come in from the left, dead straight, and stop at a
     wall that runs past every word of the section. In one place the wall is
     open. There the wave goes on, and behind the wall it opens into rings: the
     proof that something gets through. Every wave is a crowd of hairlines that
     bunch up as it passes, so the light is only how close the lines stand. The
     rings weaken to the sides the way water does behind a gap one wave wide. */
  KG.scene('.sx-harbor', function (s) {
    var sm, f, w0y, w1y, TIP, wl, wr, WW, LM, PT, GAP, AM, gy0, top, bot, R, hist = [], V = 0.034, NA = 28, LB = [], SN = [], path = [], i0, b0;
    /* Ten steps of light, from the darkest gray to a heavier cream, and how strong the wave has to be for each. */
    var INK = [[C.graphite, 1], [C.rule, 1], [C.smoke, 0.9], [C.smoke, 1.2], [C.stone, 0.95], [C.stone, 1.2], [C.mist, 1.15], [C.cream, 1.1], [C.cream, 1.4], [C.cream, 1.7]], LV = [0.04, 0.09, 0.15, 0.21, 0.28, 0.36, 0.45, 0.55, 0.67, 0.82], NL = INK.length;
    while (path.length < NL) path.push([]);
    for (i0 = 0; i0 <= NA; i0++) { SN.push(sin(i0 / NA * PI / 2)); b0 = PI * 0.84 * SN[i0]; LB.push(b0 ? sin(b0) / b0 : 1); }
    /* Where the gap stood a moment ago: far rings still come from there. */
    function was(t) {
      var i = hist.length - 2; if (i < 2 || t >= hist[i]) return hist.length ? hist[hist.length - 1] : gy0;
      while (i > 0 && hist[i - 2] > t) i -= 2; if (i < 2) return hist[1];
      return lerp(hist[i - 1], hist[i + 1], (t - hist[i - 2]) / ((hist[i] - hist[i - 2]) || 1));
    }
    return {
      settle: 4200, live: true,
      build: function () {
        var li = s.box('.sq-why li'), z = s.box('.sq-why li:last-child'), h = s.box('h2'); f = s.box('.sx-field'); sm = s.W < 761; hist = [];
        WW = sm ? 7 : 11; wr = sm ? Math.round(s.W * 0.4) : Math.round(li.x - 52); wl = wr - WW;
        LM = sm ? 40 : clamp(s.W * 0.037, 46, 66); PT = LM / (sm ? 8 : s.W > 1800 ? 10 : 9); GAP = LM * 0.95; AM = LM / TAU * 0.74;
        top = h.b + 24; bot = li.y - 24; gy0 = (top + bot) / 2; w0y = sm ? Math.max(f.y, h.b + 28) : h.y + h.h * 0.07; w1y = sm ? Math.min(f.b, li.y - 30) : z.b - 5; TIP = sm ? 10 : 15; R = Math.sqrt((s.W - wr) * (s.W - wr) + 300 * 300) + PT;
      },
      draw: function (g, T, p) {
        var half = (bot - top) / 2, room = half * 0.42, o = (p.my - gy0) * 0.5, gy = gy0 + p.on * room * o / Math.sqrt(room * room + o * o), k = TAU / LM, w0 = V * T * k;
        if (hist.length && T < hist[hist.length - 2]) hist = []; hist.push(T, gy); if (hist.length > 900) hist.splice(0, 300);
        var front = lerp(-wl - 100, R + 240, inout(T / 4100) * 0.5 + 0.5 * ease(T / 4100)), n, d, ph, x, w, j, up, far, fall, r, cy, side;
        /* The open water. */
        g.beginPath();
        for (n = 0; ; n++) { d = -n * PT; if (wl + d < -PT * 2) break; ph = d * k - w0; w = step(front - d, 0, 120) * (0.95 - 0.35 * cos(ph)); if (w < 0.02) continue; x = wl + d + AM * sin(ph); up = TIP * (1 + cos(ph)) / 2 + 2 * TIP; g.rect(x - w / 2, w0y + up, w, w1y - w0y - 2 * up); }
        g.fillStyle = C.stone; g.fill();
        /* Through the gap, then around its two edges. Each ring is bright ahead
           and steps down through the grays to its ends. */
        var e = GAP / 2; g.beginPath(); for (n = 1; n * PT < WW + PT; n++) { d = n * PT; x = d - WW + AM * sin(d * k - w0); if (x <= 0) g.rect(wr + x - 0.6, gy - e, 1.2 * step(front - d, 0, 160), 2 * e); } g.fillStyle = C.cream; g.fill();
        for (j = 0; j < NL; j++) path[j].length = 0;
        for (n = 1; n * PT < R; n++) {
          d = n * PT; up = step(front - d, 0, 220); if (up <= 0) break; far = Math.max(0, d - WW); fall = 1 / Math.sqrt(1 + far / (LM * 4.6)); r = d - WW + AM * (0.4 + 0.6 * fall) * sin(d * k - w0); if (r <= 0) continue;
          cy = was(T - far / 0.8);
          for (side = -1; side < 2; side += 2) {
            var a0 = 0, v0 = 9, i = 0, lim = (side < 0 ? cy - e - top : bot - cy - e) * (0.4 + 0.6 * Math.sqrt(Math.min(1, r / R))); j = NL - 1;
            for (i = 0; i <= NA && j >= 0; i++) {
              var yy = Math.min(1, r * SN[i] / lim), v = LB[i] * fall * up * (1 - yy * yy), a1;
              while (j >= 0 && v < LV[j]) { a1 = i ? lerp(i - 1, i, (v0 - LV[j]) / (v0 - v)) / NA * PI / 2 : 0; if (a1 > a0) path[j].push(side, cy, r, a0, a1); a0 = a1; j--; }
              v0 = v;
            }
            if (j >= 0) path[j].push(side, cy, r, a0, PI / 2);
          }
        }
        for (j = 0; j < NL; j++) {
          var Q = path[j]; if (!Q.length) continue; g.beginPath();
          for (i = 0; i < Q.length; i += 5) { if (Q[i] < 0) { if (Q[i + 3] === 0) { g.moveTo(wr + Q[i + 2], Q[i + 1]); g.lineTo(wr + Q[i + 2], Q[i + 1] - e); } else g.moveTo(wr + cos(Q[i + 3]) * Q[i + 2], Q[i + 1] - e - sin(Q[i + 3]) * Q[i + 2]); g.arc(wr, Q[i + 1] - e, Q[i + 2], -Q[i + 3], -Q[i + 4], true); } else { if (Q[i + 3] === 0) { g.moveTo(wr + Q[i + 2], Q[i + 1]); g.lineTo(wr + Q[i + 2], Q[i + 1] + e); } else g.moveTo(wr + cos(Q[i + 3]) * Q[i + 2], Q[i + 1] + e + sin(Q[i + 3]) * Q[i + 2]); g.arc(wr, Q[i + 1] + e, Q[i + 2], Q[i + 3], Q[i + 4]); } }
          A.ink(g, INK[j][0], INK[j][1]);
        }
        /* The wall. */
        var grow = ease(T / 1300); g.fillStyle = C.mist; g.fillRect(wr - 1, w0y, 1, (gy - GAP / 2 - w0y) * grow); n = (w1y - gy - GAP / 2) * grow; g.fillRect(wr - 1, w1y - n, 1, n);
      }
    };
  });

  /* 2. Two gears in mesh, cut to the same tooth. The large one turns once while
     the small one turns four times: a release now and then, a pull request all
     day. Their bodies are radial hairlines, and the lines get heavier toward
     the one place where both take hold of each other. */
  KG.scene('.sx-both', function (s) {
    var sm, G1, G2, beta, fine = 1, jobs, hot = [0, 0], N1 = 64, N2 = 16, WN = 20, bins = [];
    while (bins.length < WN) bins.push([]);
    function inv(a) { return Math.tan(a) - a; }
    /* A gear of N teeth and pitch radius r. bands: [from, to, every nth line]. */
    function gear(N, r, per, bands, holes) {
      var m = 2 * r / N, al = 23.5 * PI / 180, rb = r * cos(al), Ra = r + m * 0.88, Rf = r - m * 1.16, G = { N: N, r: r, Ra: Ra, Rf: Rf, a: [], o: [], L: [] }, slack = 1.5 / r, i, j, u, tip;
      function half(q) { return PI / (2 * N) + inv(al) - (q > rb ? inv(Math.acos(rb / q)) : 0) - slack; }
      function reach(u) { if (u <= half(Ra)) return Ra; if (u >= half(Rf)) return Rf; var lo = Rf, hi = Ra; for (var k = 0; k < 24; k++) { var c = (lo + hi) / 2; if (half(c) > u) lo = c; else hi = c; } return lo; }
      var M = N * per; for (i = 0; i < M; i++) { u = (i % per) / per; u = (u > 0.5 ? u - 1 : u) * TAU / N; G.a.push(i / M * TAU); G.o.push(reach(Math.abs(u))); }
      /* Segments: line, inner end, outer end (0 means out to the tooth). */
      for (i = 0; i < M; i++) bands.forEach(function (b) {
        if (i % b[2]) return; var a = G.a[i], r0 = b[0] * r, r1 = b[1] ? b[1] * r : 0, cut = null;
        if (holes && b[3]) for (j = 0; j < holes[0]; j++) { var d = a - (j + 0.5) / holes[0] * TAU; d = Math.atan2(sin(d), cos(d)); var c = holes[1] * r, h = holes[2] * r, q = h * h - c * c * sin(d) * sin(d); if (cos(d) > 0 && q > 0) { q = Math.sqrt(q); cut = [c * cos(d) - q, c * cos(d) + q]; } }
        if (cut) { if (cut[0] > r0 + 1) G.L.push([i, r0, cut[0]]); if (cut[1] < (r1 || G.o[i]) - 1) G.L.push([i, cut[1], r1]); } else G.L.push([i, r0, r1]);
      });
      var P = new Path2D(); for (i = 0; i < N; i++) { var c0 = i / N * TAU, ha = half(Ra), hf = half(Rf), k, q; if (!i) P.moveTo(cos(c0 - hf) * Rf, sin(c0 - hf) * Rf); for (k = 0; k <= 7; k++) { q = lerp(Rf, Ra, k / 7); P.lineTo(cos(c0 - half(q)) * q, sin(c0 - half(q)) * q); } P.arc(0, 0, Ra, c0 - ha, c0 + ha); for (k = 7; k >= 0; k--) { q = lerp(Rf, Ra, k / 7); P.lineTo(cos(c0 + half(q)) * q, sin(c0 + half(q)) * q); } P.arc(0, 0, Rf, c0 + hf, c0 + TAU / N - hf); } P.closePath(); G.P = P;
      return G;
    }
    function paint(g, G, th, to, T, heat) {
      var i, l, n = G.L.length, a, c, d, r0, r1, w, up;
      for (i = 0; i < WN; i++) bins[i].length = 0;
      for (i = 0; i < n; i++) {
        l = G.L[i]; a = G.a[l[0]] + th; d = a - to; d -= TAU * Math.floor(d / TAU + 0.5); up = ease((T - 200 - Math.abs(d) * 420) / 1000); if (up <= 0) continue;
        r0 = l[1]; r1 = lerp(r0, l[2] || G.o[l[0]], up); w = (0.62 + 1.25 * Math.exp(-d * d * 2.2) + 0.5 * heat) * up * fine; c = cos(a); d = sin(a);
        bins[clamp(Math.floor(w / 2.4 * WN), 0, WN - 1)].push(G.x + c * r0, G.y + d * r0, G.x + c * r1, G.y + d * r1);
      }
      g.strokeStyle = C.cream;
      for (i = 0; i < WN; i++) { l = bins[i]; if (!l.length) continue; g.beginPath(); for (a = 0; a < l.length; a += 4) { g.moveTo(l[a], l[a + 1]); g.lineTo(l[a + 2], l[a + 3]); } g.lineWidth = (i + 0.5) / WN * 2.4; g.stroke(); }
    }
    return {
      settle: 2800, live: true,
      build: function () {
        sm = s.W < 1001; var t = s.box('.sq-both'), n = s.box('.sx-cols'), b = s.box('.sx-art'), room, R; jobs = [].map.call(s.host.querySelectorAll('.sq-job'), function (e) { return s.box(e); });
        if (sm) { R = Math.min(s.W * 0.5, (b.h - 48) / 2.06); G1 = { x: s.W * 0.78, y: b.y + 24 + R * 1.03 }; beta = PI - 0.45; }
        /* As large as the open space allows: clear of the file, clear of the notes. */
        else for (R = 700; R > 120; R -= 4) {
          G1 = { x: s.W - R * 0.24, y: R * 1.03 + 60 }; var dy = Math.min(R * 0.98, n.y - 44 - R * 0.29 - G1.y), low = n.y - 28 - G1.y, at = low < R * 1.03 ? G1.x - Math.sqrt(R * R * 1.061 - low * low) : 1e5;
          if (dy < 0) continue; beta = PI - Math.asin(dy / (R * 1.25)); if (G1.x + cos(beta) * R * 1.25 - R * 0.29 > t.r + 28 && G1.x - R * 1.03 > t.r + 28 && at > n.r + 28) break;
        }
        var hub = Math.max(0.17, 54 / R), per = R < 240 ? 8 : 12, a = gear(N1, R, per, [[0.8, 0, 1], [Math.max(0.34, hub + 0.12), 0.78, 2, 1], [hub, Math.max(0.32, hub + 0.1), 4]], [6, 0.56, 0.17]), c = gear(N2, R / 4, per, [[0.52, 0, 1]], null);
        fine = clamp(TAU * R / (N1 * per) / 3, 0.6, 1); a.x = G1.x; a.y = G1.y; G1 = a; c.x = a.x + cos(beta) * R * 1.25; c.y = a.y + sin(beta) * R * 1.25; G2 = c;
      },
      draw: function (g, T, p) {
        var i; for (i = 0; i < 2; i++) { var j = jobs[i], to = p.on > 0.2 && p.my > j.y && p.my < j.b && p.mx < j.r + 40 ? 1 : 0; hot[i] += (to - hot[i]) * 0.07; }
        var th = T * 0.00007 - 0.3 * (1 - ease(T / 2800)) + 0.1 * p.x, t2 = beta + PI + PI / N2 - (th - beta) * N1 / N2;
        paint(g, G1, th, beta, T, hot[0]); paint(g, G2, t2, beta + PI, T, hot[1]);
        [[G1, th], [G2, t2]].forEach(function (e) { var u = ease((T - 900) / 900); if (u <= 0) return; g.save(); g.translate(e[0].x, e[0].y); g.rotate(e[1]); g.strokeStyle = C.cream; g.lineWidth = u; g.stroke(e[0].P); g.restore(); });
        A.t(g, 'Shannon', G1.x, G1.y + 5, { s: 15, w: 500, a: 'center' }); A.t(g, 'SonarQube', G2.x, G2.r * 0.52 > 61 ? G2.y + 5 : G2.y + G2.Ra + 36, { s: 15, w: 500, a: 'center' });
      }
    };
  });
})();
