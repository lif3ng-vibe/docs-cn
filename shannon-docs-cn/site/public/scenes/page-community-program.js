/* Community Program, between the hero and the closing. Black and white,
   hairlines, every drawing built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, step = A.step, bell = A.bell, clamp = KG.clamp, lerp = KG.lerp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI;

  /* 1. The seed head. Every seed is a stalk with an umbrella of hairs. Some
     let go, cross the page and leave it, and new ones grow in their place. */
  KG.scene('.sx-seeds', function (s) {
    var R, cx, cy, W, H, S, sm, top, px = 0, py = 0, pw = 0, was = 0, HN;
    return {
      settle: 5200, live: true,
      build: function () {
        W = s.W; H = s.H; sm = W < 1001; var b = s.box('.sx-big'), p = s.box('.sx-big + p'), r = KG.rng(31), i, N;
        R = sm ? Math.min(W * 0.4, 230) : clamp(W * 0.175, 200, 320); cx = sm ? W * 0.7 : Math.max(W * 0.8, b.x + b.w + R + 60); top = p.b + 70; cy = sm ? p.b + R + 60 : Math.max(b.y + R * 0.94, 110 + R);
        N = sm ? 96 : 150; HN = sm ? 11 : 13; S = []; var g = PI * (3 - Math.sqrt(5)), f = 0;
        for (i = 0; i < N; i++) {
          var y = 1 - 2 * (i + 0.5) / N, q = Math.sqrt(1 - y * y), a = g * i, x = q * cos(a), z = q * sin(a), free = x < 0.35 && y > -0.35 && z > -0.5 && i % 3 === 0;
          S.push({ x: x, y: y, z: z, l: 0.94 + 0.1 * r(), w: r() * 6.28, free: free ? f++ : -1, lane: r(), k: 0.8 + 0.5 * r(), v: r() });
        }
        S.free = f;
      },
      draw: function (g, T, p) {
        var t = T / 1000, dt = clamp(T - was, 0, 50), k = 1 - Math.exp(-dt / 260), i, j; was = T; pw += (p.on - pw) * k; if (p.on > 0.02) { if (pw < 0.06) { px = p.mx; py = p.my; } px += (p.mx - px) * k; py += (p.my - py) * k; }
        var yaw = t * 0.07 + pw * (px / W - 0.5) * 0.7, cyw = cos(yaw), syw = sin(yaw), lean = sin(t * 0.55) * 0.05 + pw * (px / W - 0.6) * 0.1, X = cx + lean * R * 0.6, Y = cy + Math.abs(lean) * 6, back = new Path2D(), mid = new Path2D(), front = new Path2D(), heavy = new Path2D();
        /* The stem, off the bottom of the page. */
        g.beginPath(); for (j = -2; j <= 2; j++) { g.moveTo(X + j * 1.6, Y); g.bezierCurveTo(X + j * 1.8 + lean * 60, Y + R, cx + R * 0.16 + j * 2, H - (H - cy) * 0.4, cx + R * 0.1 + j * 2.6, H + 20); } A.ink(g, C.stone);
        function seed(bx, by, dx, dy, dz, l, f, open, tone, body) {
          /* two directions across the stalk */
          var ux, uy, vx, vy, n = Math.sqrt(dx * dx + dy * dy); if (n < 0.02) { ux = 1; uy = 0; vx = 0; vy = 1; } else { ux = -dy / n; uy = dx / n; vx = -dz * dx / n; vy = -dz * dy / n; }
          var ex = bx + dx * l, ey = by + dy * l, a, c, q, so = sin(open), co = cos(open); tone.moveTo(bx, by); tone.lineTo(ex, ey);
          for (a = 0; a < HN; a++) { c = cos(a * 6.2832 / HN + body.w); q = sin(a * 6.2832 / HN + body.w); tone.moveTo(ex, ey); tone.lineTo(ex + f * (dx * co + (ux * c + vx * q) * so), ey + f * (dy * co + (uy * c + vy * q) * so)); }
        }
        var P = sm ? 22 : 30;
        for (i = 0; i < S.length; i++) {
          var d = S[i], dx = d.x * cyw + d.z * syw, dz = -d.x * syw + d.z * cyw, dy = d.y, gr = ease((T - 300 - 900 * (0.5 - 0.5 * d.y) - 300 * d.v) / 1500); if (gr <= 0.001) continue;
          if (d.free < 0) { seed(X, Y, dx, dy, dz, R * 0.66 * d.l * gr, R * 0.36 * gr, 0.98, dz > 0.3 ? front : dz > -0.35 ? mid : back, d); continue; }
          /* A seed with a life of its own: grow, hold, let go, cross, leave. */
          var u = A.mod(t / P + (d.free * 0.618) % 1, 1), grow = gr * step(u, 0, 0.1), go = clamp((u - 0.2) / 0.8, 0, 1), off = step(go, 0, 0.14), l = R * 0.66 * d.l * grow, f = R * 0.36 * grow;
          if (!go) { seed(X, Y, dx, dy, dz, l, f, 0.98, dz > 0.3 ? front : mid, d); continue; }
          var lane = lerp(top, H - 70, d.lane), gx = lerp(X, -R * 0.7, Math.pow(go, 1.45)) + sin(t * 0.5 + d.w) * 14 * off, gy = lerp(Y, lane + R * 0.4, step(go, 0, 0.3)) + sin(t * 0.8 * d.k + d.w) * 16 * off;
          /* It hangs under its umbrella once it is free. */
          var sw = sin(t * 0.9 * d.k + d.w) * 0.3, qx = lerp(dx, sw - 0.12, off), qy = lerp(dy, -1, off), qz = lerp(dz, 0.28 * sin(d.w), off), m = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1;
          var ax = gx - px, ay = gy - R * 0.3 - py, near = pw * off * bell(Math.sqrt(ax * ax + ay * ay), 190), an = Math.sqrt(ax * ax + ay * ay) || 1; gx += ax / an * near * 60; gy += ay / an * near * 40;
          l *= lerp(1, 0.72, off); seed(gx, gy, qx / m, qy / m, qz / m, l, f * lerp(1, 0.82, off), lerp(0.98, 1.12, off), front, d);
          if (off > 0) { heavy.moveTo(gx, gy); heavy.lineTo(gx - qx / m * 10 * off, gy - qy / m * 10 * off); }
        }
        g.lineWidth = 1; g.strokeStyle = C.rule; g.stroke(back); g.strokeStyle = C.smoke; g.stroke(mid); A.dot(g, X, Y, R * 0.075 * ease(T / 900), C.cream); g.strokeStyle = C.cream; g.stroke(front); g.lineWidth = 3; g.stroke(heavy);
      }
    };
  });

  /* 2. Two doors, both left open. All you see is what their light falls on:
     the way in, and a long patch across the floor. */
  KG.scene('.sx-doors', function (s) {
    var F, D, dw, dh, y0, sm, len, slide, o = [0, 0], was = 0;
    return {
      settle: 3400, live: true,
      build: function () {
        F = s.box('.sx-field'); sm = s.W < 761; var c = s.box('.sx-tracks > div:first-child'), c2 = s.box('.sx-tracks > div:last-child');
        dh = Math.round(F.h * (sm ? 0.5 : 0.56)); dw = dh * 0.5; y0 = Math.round(F.y + F.h * (sm ? 0.6 : 0.62)); len = F.y + F.h - y0; slide = sm ? len * 0.5 : len * 1.3;
        D = [c.x, sm ? Math.max(s.W * 0.55, c.x + dw + 60) : c2.x].map(function (x) { return Math.round(x); });
      },
      draw: function (g, T, p) {
        var t = T / 1000, k = 1 - Math.exp(-clamp(T - was, 0, 50) / 320), i, j, n; was = T;
        for (i = 0; i < 2; i++) {
          var x = D[i], near = p.on * step(Math.abs(p.mx - x - dw), s.W * 0.3, s.W * 0.1); o[i] += (near - o[i]) * k;
          var a = inout((T - 500 - 500 * i) / 2300) * (1 + 0.17 * sin(t * 0.62 + i * 2)) * lerp(0.98, 1.22, o[i]) + 0.012, f = dw * 3.4;
          /* The door swings into the light, so the light shows past its edge. */
          var depth = sin(a) * dw, sc = f / (f + depth), ex = x + dw * cos(a) * lerp(1, sc, 0.6), hy = dh * (1 - sc) * 0.5, x1 = x + dw;
          /* Upright edges are drawn as rectangles: those move by parts of a pixel. */
          var yt = y0 - dh; g.fillStyle = C.cream; g.fillRect(ex, yt, x1 - ex, dh);
          g.beginPath(); g.moveTo(x, yt); g.lineTo(ex + 1, yt); g.lineTo(ex + 1, yt + hy); g.lineTo(ex, yt + hy); g.closePath(); g.moveTo(x, y0); g.lineTo(ex + 1, y0); g.lineTo(ex + 1, y0 - hy * 0.55); g.lineTo(ex, y0 - hy * 0.55); g.closePath(); g.fill();
          /* the leaf, in lines that close up as it turns */
          n = 16; g.fillStyle = C.smoke; for (j = 0; j < n; j++) { var u = j / n, w = u * f / (f + depth * u) / (f / (f + depth)); g.fillRect(lerp(x, ex, w), yt + hy * w, 1, dh - hy * 1.55 * w); }
          g.beginPath(); g.arc(lerp(x, ex, 0.86), y0 - dh * 0.47, 3.2, 0, 7); g.fillStyle = C.cream; g.fill();
          /* The light on the floor: close lines at the door, wider apart as it fades. */
          var xl = Math.min(ex, x1 - 1.5), y = y0 + 3, v, gap = 2; g.fillStyle = C.cream;
          while (y < y0 + len) { v = (y - y0) / len; var sx = slide * v, gr = 1 + v * (sm ? 0.5 : 0.95), m = lerp(xl, x1, 0.5) + sx, hw = (x1 - xl) / 2 * gr; g.fillRect(m - hw, Math.round(y), 2 * hw, 1); gap = 2 + 9 * v * v + 1.2 * v; y += gap; }
        }
      }
    };
  });
})();
