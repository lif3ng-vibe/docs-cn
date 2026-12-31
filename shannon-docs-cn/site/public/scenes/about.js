/* About hero: our K, whole and in its exact proportions, with light in it. The
   K's outer curve is a mirror: parallel rays come in from the right, strike it
   and every one of them lands on the dot, however far from the middle it
   started. Each reflection is computed from the normal of the curve. Tilt the
   light with the pointer and the one point comes apart into the curve a bad
   mirror draws; let go and it is one point again. */
KG.scene('.kh-mirror', function (s) {
  var C = KG.C, U = 66, ox = 0, vx = 0, vy = 0, far = 0, A = 0, DX = 0, R = 0, gap = 5, N = 0, span = 0;
  var P = new Float64Array(0), speed = 0.62, WAVE = 5600, GROW = 1100;
  /* Logo file, in its own units: the stem is 0.8824 wide and 10 high, both
     curves touch its right side at x 0.4412, x = y * y / 8.9824 outside and
     y * y / 3.5295 inside, 0.7362 thick. Dot 3 from the tip, radius 0.7544.
     The outer curve's focus is the dot's near edge. */
  var EDGE = 0.4412, curves = new Path2D('M4.7207,-6.2 Q-3.8383,0 4.7207,6.2 M11.3325,-6.2 Q-10.4502,0 11.3325,6.2');
  function trace(th) {
    var dx = -Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx, qa = A * dy * dy, k, o, n = 0;
    for (k = 0; k < N; k++) {
      o = (k + 0.5) * gap - span;
      var x0 = DX + o * nx, y0 = o * ny, m, t, ts = (far + 40 - x0) / dx, a = n * 8; n++;
      P[a] = x0 + ts * dx; P[a + 1] = y0 + ts * dy;
      if (Math.abs(o) < R) { t = -Math.sqrt(R * R - o * o); P[a + 2] = P[a + 4] = x0 + t * dx; P[a + 3] = P[a + 5] = y0 + t * dy; P[a + 6] = t - ts; P[a + 7] = 0; continue; }
      var b = 2 * A * y0 * dy - dx, c = A * y0 * y0 - x0;
      t = qa < 1e-12 ? -c / b : (-b + Math.sqrt(Math.max(0, b * b - 4 * qa * c))) / (2 * qa);
      var hx = x0 + t * dx, hy = y0 + t * dy, gx = 1, gy = -2 * A * hy, gl = 1 + gy * gy, dn = 2 * (dx * gx + dy * gy) / gl;
      var rx = dx - dn * gx, ry = dy - dn * gy, cx = DX - hx, cy = -hy, along = cx * rx + cy * ry;
      m = Math.sqrt(Math.max(0, cx * cx + cy * cy - along * along));
      /* A ray that meets the dot ends there; one that misses runs on. */
      var len = m < R ? along - Math.sqrt(R * R - m * m) : Math.min(along + (m - R) * 40, 4000);
      P[a + 2] = hx; P[a + 3] = hy; P[a + 4] = hx + rx * len; P[a + 5] = hy + ry * len; P[a + 6] = t - ts; P[a + 7] = len;
    }
  }
  /* The part of every ray between two distances travelled. */
  function part(g, from, to, leg) {
    for (var k = 0; k < N; k++) {
      var a = k * 8, l1 = P[a + 6], l2 = P[a + 7], f, t;
      if (leg !== 2) { f = Math.max(0, from); t = Math.min(l1, to); if (t > f) { g.moveTo(P[a] + (P[a + 2] - P[a]) * f / l1, P[a + 1] + (P[a + 3] - P[a + 1]) * f / l1); g.lineTo(P[a] + (P[a + 2] - P[a]) * t / l1, P[a + 1] + (P[a + 3] - P[a + 1]) * t / l1); } }
      if (leg !== 1 && l2 > 0) { f = Math.max(0, from - l1); t = Math.min(l2, to - l1); if (t > f) { g.moveTo(P[a + 2] + (P[a + 4] - P[a + 2]) * f / l2, P[a + 3] + (P[a + 5] - P[a + 3]) * f / l2); g.lineTo(P[a + 2] + (P[a + 4] - P[a + 2]) * t / l2, P[a + 3] + (P[a + 5] - P[a + 3]) * t / l2); } }
    }
  }
  return {
    live: true, settle: 3700,
    build: function () {
      var h = s.box('h1'), left, right, top = s.small ? 92 : 104;
      if (s.small) { left = 20; right = s.W - 20; U = Math.min((right - left) / 8.334, (h.y - top - 34) / 10); vy = top + (h.y - top - 34) / 2; }
      else { left = h.r + Math.max(36, s.W * 0.042); right = s.W * 0.9; U = Math.min((right - left) / 8.334, (s.L - top - 64) / 10); vy = top + (s.L - top - 64) / 2; }
      // A wrapped heading can leave no room for the decorative beam.
      if (!(U >= 1)) return false;
      ox = left + EDGE * U; vx = ox + EDGE * U;
      far = s.W - vx; A = 1 / (8.9824 * U); DX = 3 * U; R = 0.7544 * U;
      speed = Math.max(0.62, (far + 40 + 2.2456 * U) / 2450);   /* every screen is done in the same time */
      /* The beam is as high as the K, to the line. */
      gap = 10 * U / (2 * Math.round(5 * U / (s.small ? 4 : 5))); span = 5 * U; N = Math.round(2 * span / gap); P = new Float64Array(N * 8); trace(0);
    },
    draw: function (g, T, p) {
      var front = (T - GROW * 0.6) * speed, all = far + 40 + 2.2456 * U, y, i, w, d, up = KG.inout(T / GROW);
      trace(p.y * p.on * 0.3);
      g.save(); g.translate(vx, vy);
      /* No light gets behind the mirror. */
      g.save(); g.beginPath(); for (i = -60; i <= 60; i++) { y = i / 60 * 9 * U; g.lineTo(A * y * y, y); } g.lineTo(6000, 9 * U); g.lineTo(6000, -9 * U); g.clip();
      g.strokeStyle = C.smoke; g.beginPath(); part(g, 0, front, 1); g.stroke();
      g.strokeStyle = C.stone; g.beginPath(); part(g, 0, front, 2); g.stroke();
      /* The light itself: one flat front at a time. It folds at the mirror and
         reaches the dot from every side at the same moment. What misses the dot
         runs on until it is out of the frame. */
      w = (Math.max(0, T - GROW * 0.6) % WAVE) * speed; g.strokeStyle = C.cream; g.beginPath(); part(g, w - 110, w); g.stroke();
      g.restore();
      /* The K. It grows out of its own middle; the dot is there when the light is. */
      g.save(); g.translate(-EDGE * U, 0); g.scale(U, U); g.beginPath(); g.rect(-1, -5 * up, 12, 10 * up); g.clip();
      g.fillStyle = g.strokeStyle = C.cream; g.fillRect(-EDGE, -5, 2 * EDGE, 10); g.lineWidth = 0.7362; g.stroke(curves); g.restore();
      d = KG.ease((front - all) / (160 * speed / 0.62));
      if (d > 0) { g.fillStyle = C.cream; g.beginPath(); g.arc(DX, 0, R * d, 0, 6.2832); g.fill(); }
      g.restore();
    }
  };
});

/* About, closing: Shannon in action, photographed the old way. One ball is
   thrown across the frame and exposed at equal intervals, so it is close
   together where it is slow and far apart where it is fast. The path is real:
   each bounce keeps the same share of the speed. The last exposure is where it
   came to rest. When the next ball is thrown, the old pictures close up ahead
   of it, oldest first. The pointer sets the throw, up to where the
   bounces under the words still pass below them. */
KG.scene('.kc-strobe', function (s) {
  var C = KG.C, r = 44, x0 = 0, x1 = 0, floor = 0, top = 0, N = 200, FLY = 4300, HOLD = 4200, BAND = 64;
  var X = new Float32Array(0), Y = new Float32Array(0), tones = [C.smoke, C.stone, C.mist, C.oat];
  /* Where the ball is after a share q of the whole flight. */
  function at(q, w, h, out) {
    var span = x1 - x0, e = 1 - w / span, d = q * span, n = 0, ww = w, hh = h;
    while (d > ww && ww > 1) { d -= ww; ww *= e; hh *= e * e; n++; }
    var u = ww > 1 ? d / ww : 0; out[0] = x0 + q * span; out[1] = floor - r - (ww > 1 ? 4 * hh * u * (1 - u) : 0);
  }
  var o = [0, 0], room = 0, from = 0;
  /* The highest throw whose bounces under the words stay clear of them. */
  function most(w) { var m = 0.001, i; for (i = 0; i <= N; i += 2) { at(i / N, w, 1, o); if (o[0] + r > from) m = Math.max(m, floor - r - o[1]); } return room / m; }
  return {
    live: true, settle: FLY + 400,
    build: function () {
      r = s.small ? 30 : KG.clamp(s.W * 0.042, 40, 108); floor = s.H * 0.87; x0 = -Math.max(s.W * 0.05, r + 6); x1 = s.small ? s.W - r - 16 : s.W - Math.max(r + 24, (s.W - 1152) / 2 + r);
      top = s.small ? floor - 2 * r - s.box('.p2-cta-row').b - 26 : floor - 2 * r - s.H * 0.045;
      from = s.small ? -1e4 : s.box('h2').x - 30; room = floor - 2 * r - s.box('.p2-cta-row').b - (s.small ? 24 : 34);
      N = Math.round((x1 - x0) / (s.small ? 4 : 5.5)); X = new Float32Array(N + 1); Y = new Float32Array(N + 1);
    },
    draw: function (g, T, p) {
      var span = x1 - x0, w = span * (s.small ? 0.36 : 0.31), h = top, i, k, a;
      w = KG.lerp(w, KG.clamp(2 * (p.mx - x0), span * 0.2, span * 0.42), p.on);
      h = KG.lerp(h, KG.clamp(floor - p.my - r, top * 0.42, top * 1.05), p.on); h = Math.min(h, most(w));
      for (i = 0; i <= N; i++) { at(i / N, w, h, o); X[i] = o[0]; Y[i] = o[1]; }
      /* Even speed over the ground, then it rolls to a stop. */
      var t = s.still ? FLY + 400 : T % (FLY + HOLD), q = t / FLY, again = T >= FLY + HOLD && !s.still; q = q < 0.754 ? q * 1.14 : q < 1 ? 1 - (1 - q) * (1 - q) * 2.3207 : 1;
      var n = Math.floor(q * N);
      /* The old pictures leave from the start of the throw: each ring closes to
         a point, so what is left runs on ahead of the new ball like a tail. */
      if (again) {
        var lead = t / (FLY * 0.6) * (N + BAND), gone = 0;
        if (lead < N + BAND) {
          for (k = 0; k < 4; k++) {
            g.strokeStyle = tones[k]; g.beginPath();
            for (i = Math.max(Math.ceil(k * N / 4), Math.ceil(lead - BAND)); i < (k + 1) * N / 4; i++) { a = r * (1 - KG.inout((lead - i) / BAND)); if (a > 0.3) { g.moveTo(X[i] + a, Y[i]); g.arc(X[i], Y[i], a, 0, 6.2832); } }
            g.stroke();
          }
          gone = KG.inout((lead - N) / BAND); ball(g, X[N], Y[N], 1 - gone);
        }
      }
      for (k = 0; k < 4; k++) { g.strokeStyle = tones[k]; g.beginPath(); for (i = Math.ceil(k * N / 4); i <= n && i < (k + 1) * N / 4; i++) { g.moveTo(X[i] + r, Y[i]); g.arc(X[i], Y[i], r, 0, 6.2832); } g.stroke(); }
      at(q, w, h, o); ball(g, o[0], o[1], 1);
    }
  };
  /* The ball itself is solid; its pictures are open. */
  function ball(g, x, y, size) {
    if (size <= 0.01) return;
    g.fillStyle = C.cream; g.beginPath(); g.arc(x, y, r * size, 0, 6.2832); g.fill();
  }
});
