/* Integrations, between the hero and the closing. Black and white, hairlines,
   every drawing built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, q = A.q, step = A.step, bell = A.bell, clamp = KG.clamp, lerp = KG.lerp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  /* 1. The cords. One is plugged in at every name, they hang and swing a
     little, and they gather into one trunk that leaves the page. Behind them
     are the cords of every other CI, coming up from below. */
  KG.scene('.sx-plugs', function (s) {
    var L, sm, hot = [], dim = [], n = 0, was = 0;
    function bez(c, u, sw) {
      var v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
      q[0] = a * c.p[0] + b * c.p[2] + d * c.p[4] + e * c.p[6] + sw * 0.35 * sin(PI * u); q[1] = a * c.p[1] + b * c.p[3] + d * c.p[5] + e * c.p[7] + sw * sin(PI * u);
    }
    return {
      settle: 3600, live: true,
      build: function () {
        sm = s.W < 761; var W = s.W, H = s.H, r = KG.rng(8), i, wires = sm ? 4 : 6, pit = 2.5;
        var li = [].map.call(s.host.querySelectorAll('.sx-names li'), function (e) { var a = s.box(e.firstElementChild); return a; }); n = li.length; for (i = 0; i < n; i++) { hot[i] = hot[i] || 0; dim[i] = dim[i] || 0; }
        L = []; var rest = sm ? 9 : 15, total = n + rest, tk = wires * pit + 1.5, trunk = total * tk, ex = W + 30, ey = sm ? H - 60 - trunk / 2 : H * 0.3;
        /* Order in the trunk: the named ones in the middle, as they come in. */
        li.forEach(function (b, k) { var y = (b.y + b.b) / 2 + 2, x = b.r + (sm ? 38 : 56), o = (k - (n - 1) / 2) * tk, sag = sm ? 60 : 150 + 200 / n * k;
          L.push({ k: k, p: sm ? [x, y, W * (1.22 - 0.4 / n * k), y + 4, W * (0.97 - 0.28 / n * k), ey + o - 30, ex, ey + o] : [x, y, x + W * 0.16, y + sag * 0.55, W * 0.66, ey + o + 250, ex, ey + o], w: 0.5 + 0.25 * r(), f: r() * 6.28, sw: sm ? 3 : 9 }); });
        for (i = 0; i < rest; i++) { var side = i % 2 ? 1 : -1, m = Math.floor(i / 2) + 1, o2 = side * ((n - 1) / 2 + m) * tk, x2 = W * (sm ? 0.1 : 0.5) + (sm ? 24 : 50) * i + 30 * r();
          L.push({ k: -1, p: [x2, H + 30, x2 + W * 0.02, H - (sm ? 40 : H * 0.2), W * (sm ? 0.6 : 0.72) + 4 * i, ey + o2 + (sm ? 10 : 230), ex, ey + o2], w: 0.4 + 0.3 * r(), f: r() * 6.28, sw: sm ? 2 : 6 }); }
        L.wires = wires; L.pit = pit; L.li = li;
      },
      draw: function (g, T, p) {
        var t = T / 1000, i, j, k, N = sm ? 34 : 54, pts = [], dt = clamp(T - was, 0, 50), dk = 1 - Math.exp(-dt / 160); was = T;
        var at = -1; for (k = 0; k < n; k++) { var b = L.li[k]; if (p.on > 0.2 && p.mx > b.x - 12 && p.mx < b.r + 60 && p.my > b.y - 11 && p.my < b.b + 11) at = k; }
        /* The other cords go quiet from the plug outward. */
        for (k = 0; k < n; k++) { hot[k] += ((at === k ? 1 : 0) - hot[k]) * dk; dim[k] = clamp(dim[k] + (at >= 0 && at !== k ? 1 : -1) * dt / 700, 0, 1); }
        function cord(c, tone, go, extra, quiet) {
          var sw = (sin(t * c.w + c.f) * c.sw + extra) * step(T, 900, 3600), M = Math.max(2, Math.ceil(N * go)), x = [], y = [], nx = [], ny = [], u, i, d;
          for (i = 0; i <= M; i++) { u = Math.min(go, i / N); bez(c, u, sw); x.push(q[0]); y.push(q[1]); }
          for (i = 0; i <= M; i++) { var a = Math.max(0, i - 1), z = Math.min(M, i + 1), dx = x[z] - x[a], dy = y[z] - y[a], l = Math.sqrt(dx * dx + dy * dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
          /* Its own dark first, so a cord in front covers the one behind. */
          g.beginPath(); for (i = 0; i <= M; i++) i ? g.lineTo(x[i], y[i]) : g.moveTo(x[i], y[i]); g.strokeStyle = C.night; g.lineWidth = L.wires * L.pit + 3; g.stroke();
          function wires(a, z, c) { if (z - a < 0.01) return; g.beginPath(); for (j = 0; j < L.wires; j++) { d = (j - (L.wires - 1) / 2) * L.pit; for (i = Math.floor(a); i < Math.ceil(z); i++) { var f0 = Math.max(0, a - i), f1 = Math.min(1, z - i); if (f0 || i === Math.floor(a)) g.moveTo(lerp(x[i] + nx[i] * d, x[i + 1] + nx[i + 1] * d, f0), lerp(y[i] + ny[i] * d, y[i + 1] + ny[i + 1] * d, f0)); g.lineTo(lerp(x[i] + nx[i] * d, x[i + 1] + nx[i + 1] * d, f1), lerp(y[i] + ny[i] * d, y[i + 1] + ny[i + 1] * d, f1)); } } g.strokeStyle = c; g.lineWidth = 1; g.stroke(); }
          var cut = M * inout(quiet || 0); wires(0, cut, C.smoke); wires(cut, M, tone);
        }
        for (i = L.length - 1; i >= n; i--) cord(L[i], C.smoke, inout((T - 60 * (i - n)) / 2200), 0);
        for (i = 0; i < n; i++) { var c = L[i], go = inout((T - 300 - 130 * i) / 2100), near = p.on * bell(p.my - c.p[1] - 60, 130) * step(p.mx, c.p[0] - 40, c.p[0] + 120) * 10;
          cord(c, C.cream, Math.max(0.004, go), near + hot[i] * 10, dim[i]);
          /* The plug. */
          var pw = sm ? 16 : 24, ph = L.wires * L.pit + 4, in0 = ease((T - 130 * i) / 500); g.fillStyle = C.cream; g.fillRect(c.p[0] - pw * in0, c.p[1] - ph / 2, pw * in0, ph); g.fillRect(c.p[0] - (pw + 7) * in0, c.p[1] - ph * 0.28, 7 * in0, 1.5); g.fillRect(c.p[0] - (pw + 7) * in0, c.p[1] + ph * 0.28 - 1.5, 7 * in0, 1.5); }
      }
    };
  });

  /* 2. The lock. Every pin stands on the cuts of one key. Only with that key
     all the way in do the pins meet along one straight line, and the lock is
     open. The key slides in, rests, draws back a little, and goes home. */
  KG.scene('.sx-key-own', function (s) {
    var F, sm, P, pit, pw, cut, yS, yT, yB, x0, W, len, bit, ch;
    /* The top edge of the key at u px from its tip, measured back. */
    function edge(u) {
      if (u < 0) return 1e4; if (u < pit * 0.78) return lerp(yB - 10, yT + bit[1] * cut, u / (pit * 0.78));
      var a = u / pit, i = Math.floor(a), f = a - i;
      if (i >= bit.length - 1) return yT - 6;
      /* flats under the pins, straight slopes between them */
      var A0 = bit[i], A1 = bit[i + 1], k = clamp((f - 0.22) / 0.56, 0, 1); return yT + lerp(A0, A1, k) * cut;
    }
    return {
      settle: 4200, live: true,
      build: function () {
        F = s.box('.sx-field'); W = s.W; sm = W < 761; pit = sm ? 64 : clamp(W / 13, 96, 150); pw = Math.round(pit * 0.46);
        var r = KG.rng(23), n = Math.ceil(W / pit) + 2, i, last = 3; bit = []; for (i = 0; i < n + 3; i++) { var b; do b = Math.floor(r() * 6); while (Math.abs(b - last) < 1 || Math.abs(b - last) > 3); last = b; bit.push(b / 5); }
        var H = F.h; yS = Math.round(F.y + H * 0.47) + 0.5; cut = H * 0.15; yT = F.y + H * 0.66; yB = F.y + H * 0.93; len = H * 0.17;
        /* Pins from the tip (right) back to the left edge of the page. */
        x0 = W - (sm ? 40 : pit * 0.7); P = []; for (i = 0; i < n; i++) { var x = x0 - pit * (i + 1); if (x < -pit) break; P.push({ x: x, u: pit * (i + 1), drv: 0.75 + 0.5 * r() }); }
      },
      draw: function (g, T, p) {
        var t = T / 1000, i, j, k, x, y, top = F.y + 8, cyc = 0.5 - 0.5 * cos(Math.max(0, t - 6) * 0.42), back = lerp(W * 1.06, 0, inout((T - 200) / 3600)) + cyc * cyc * pit * 0.94 * (1 - p.on);
        back += p.on * step(T, 3600, 4600) * pit * 1.6 * clamp((W * 0.86 - p.mx) / W, 0, 1);
        var tip = x0 - back, inA = ease(T / 1200), hw = pw / 2;
        /* The body of the lock: level lines, left open where the pins run. */
        g.beginPath(); for (y = top; y < yS - 3; y += 4) { x = W + 1; for (i = 0; i < P.length; i++) { var r = P[i].x + hw + 5; if (r < x) { g.moveTo(x, y); g.lineTo(lerp(x, r, inA), y); } x = P[i].x - hw - 5; } if (x > 0) { g.moveTo(x, y); g.lineTo(lerp(x, 0, inA), y); } } A.ink(g, C.smoke);
        var keyTop = yT - cut * 0.12 - 10; g.beginPath(); for (y = yS + 4; y < keyTop; y += 4) { x = W + 1; for (i = 0; i < P.length; i++) { r = P[i].x + hw + 5; if (r < x) { g.moveTo(x, y); g.lineTo(lerp(x, r, inA), y); } x = P[i].x - hw - 5; } if (x > 0) { g.moveTo(x, y); g.lineTo(lerp(x, 0, inA), y); } } A.ink(g, C.rule);
        /* The pins. Each one rides on the key, or hangs low without it. */
        var up = new Path2D(), low = new Path2D(), spr = new Path2D(), home = yT + cut + 6;
        for (i = 0; i < P.length; i++) {
          var c = P[i], yk = home; for (k = -4; k <= 4; k++) { var e = edge(tip - (c.x + k * hw / 4)); e += Math.abs(k) / 4 * hw * 0.42; if (e < yk) yk = e; }
          /* Its length is cut for this key: home at the line. */
          var own = 1e4; for (k = -4; k <= 4; k++) own = Math.min(own, edge(c.u + k * hw / 4) + Math.abs(k) / 4 * hw * 0.42); var l = own - yS, yj = yk - l, dt = yj - len * c.drv;
          for (k = 0; k <= pw; k += 3) { x = Math.round(c.x - hw + k) + 0.5; var tp = Math.abs(k - hw) / hw; low.moveTo(x, yj + 2); low.lineTo(x, yk - Math.max(0, tp - 0.15) * hw * 0.42); up.moveTo(x, yj - 2); up.lineTo(x, dt); }
          /* spring */
          var ns = 9, y0 = top; for (k = 0; k <= ns * 2; k++) { y = lerp(dt - 2, y0, k / (ns * 2)); x = c.x + (k % 2 ? 1 : -1) * hw * 0.82; k ? spr.lineTo(x, y) : spr.moveTo(c.x, y); }
        }
        g.lineWidth = 1; g.strokeStyle = C.stone; g.stroke(spr); g.stroke(up); g.strokeStyle = C.cream; g.stroke(low);
        /* The key: the one solid thing. */
        if (tip > -40) { g.beginPath(); g.moveTo(-10, yB); g.lineTo(tip - pit * 0.16, yB); for (var u = 0; tip - u > -14; u += 3) g.lineTo(tip - u, Math.min(yB, edge(u + 0.01) + 4)); g.lineTo(-14, edge(tip + 14) + 4); g.closePath(); g.fillStyle = C.cream; g.fill(); g.fillStyle = C.night; var gy = lerp(yT + cut, yB, 0.52); g.fillRect(-10, gy, tip - pit * 0.55 + 10, 3); }
      }
    };
  });
})();
