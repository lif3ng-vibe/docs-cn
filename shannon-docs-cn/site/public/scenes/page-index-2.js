/* The home page's drawings, second part: the keyboard and the signature.
   Black and white, hairlines, each built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;

  /* 1. A keyboard that runs off both sides of the page. Over the left column one
     key goes down by itself, again and again. Over the right column five go down
     as one chord. A key is hairlines at rest, and as it sinks its lines widen
     until it is solid. What was played leaves through the lines above. */
  KG.scene('.sx-keys', function (s) {
    var cam = KG.camera(), P, X0, XC, ONE, n, LO, HI, S, cy, li, air, AY, AMP, src, Tl = 0, hv, hot = [{ x: 0, v: 0 }, { x: 0, v: 0 }], SET = 4200, DIST = 16, PITCH, ZB, ZF, ZP, ZK;
    var H = 1.15, DROP = 0.62, HB = 0.62, CH = [-4, -2, 0, 2, 4];
    /* White key k: has it a black key on its right? The chord stands on C E G B D. */
    function sharp(k) { var m = mod(k + 4, 7); return m !== 2 && m !== 6; }
    /* Down fast, held, up slower, both on a parabola. */
    function press(t, dn, hold, up) { return t < 0 ? 0 : t < dn ? inout(t / dn) : t < dn + hold ? 1 : 1 - inout((t - dn - hold) / up); }
    function sink(d, z) { return -d * DROP * (z - ZP) / (ZF - ZP); }
    function pt(g, x, y, z, first) { var o = cam.at(x + XC, y, z); if (first) g.moveTo(o[0], o[1]); else g.lineTo(o[0], o[1]); }
    function quad(g, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3) { pt(g, x0, y0, z0, 1); pt(g, x1, y1, z1); pt(g, x2, y2, z2); pt(g, x3, y3, z3); g.closePath(); }
    function line(g, x0, y0, z0, x1, y1, z1) { pt(g, x0, y0, z0, 1); pt(g, x1, y1, z1); }
    function fill(g, c) { g.fillStyle = c; g.fill(); }
    function white(g, k, d, up) {
      var xl = k - 0.465, xr = k + 0.465, yb = sink(d, ZB), zf = lerp(ZB, ZF, up), yf = sink(d, zf), h = H * up, i, u, w, sd = k + XC < 0 ? xr : xl; if (up <= 0) return;
      /* The wall that faces us shows only where the next key has gone down, and under the row where this one has. */
      g.beginPath(); quad(g, sd, yb, ZB, sd, yf, zf, sd, yf - h, zf, sd, yb - h, ZB); fill(g, C.night); A.ink(g, C.smoke);
      if (d > 0 && up >= 1) { g.beginPath(); quad(g, sd, -H, ZB, sd, -H, ZF, sd, yf - H, ZF, sd, yb - H, ZB); fill(g, C.smoke); }
      g.beginPath(); quad(g, xl, yb, ZB, xr, yb, ZB, xr, yf, zf, xl, yf, zf); quad(g, xl, yf, zf, xr, yf, zf, xr, yf - h, zf, xl, yf - h, zf); fill(g, C.night);
      w = step(d, 0, 0.92) * 0.49 / n;
      if (w < 0.48 / n) { g.beginPath(); for (i = 1; i < n; i++) { u = lerp(xl, xr, i / n); line(g, u, yb, ZB, u, yf, zf); pt(g, u, yf - h, zf); } for (i = 0; i < n; i++) { u = lerp(xl, xr, (i + 0.5) / n); line(g, u, yf, zf, u, yf - h, zf); } A.ink(g, C.stone); }
      if (w > 0) {
        g.beginPath(); for (i = 0; i < n; i++) { u = lerp(xl, xr, (i + 0.5) / n); quad(g, u - w, yb, ZB, u + w, yb, ZB, u + w, yf, zf, u - w, yf, zf); quad(g, u - w, yf, zf, u + w, yf, zf, u + w, yf - h, zf, u - w, yf - h, zf); } fill(g, C.cream);
        g.beginPath(); line(g, xl, yf, zf, xr, yf, zf); A.ink(g, C.night, 2.4 * step(d, 0.2, 1));
      }
      g.beginPath(); pt(g, xl, yf - h, zf, 1); pt(g, xl, yf, zf); pt(g, xl, yb, ZB); pt(g, xr, yb, ZB); pt(g, xr, yf, zf); pt(g, xr, yf - h, zf); g.closePath(); if (d < 0.5) line(g, xl, yf, zf, xr, yf, zf); A.ink(g, C.mist);
    }
    /* A black key is the dark between: only its edges catch the light. */
    function black(g, k, d, up) {
      var x = k + 0.5, b = 0.3, t = 0.215, y = -d * 0.36, h = HB * up + y, zk = lerp(ZB, ZK, up), zt = Math.max(ZB, zk - 0.4), sg = x + XC < 0 ? 1 : -1; if (up <= 0) return;
      g.beginPath(); quad(g, x - t, h, ZB, x + t, h, ZB, x + t, h, zt, x - t, h, zt); quad(g, x - t, h, zt, x + t, h, zt, x + b, y, zk, x - b, y, zk); quad(g, x + sg * t, h, ZB, x + sg * t, h, zt, x + sg * b, y, zk, x + sg * b, y, ZB); fill(g, C.night);
      g.beginPath(); pt(g, x - t, h, zt, 1); pt(g, x - b, y, zk); pt(g, x + b, y, zk); pt(g, x + t, h, zt); A.ink(g, C.smoke);
      g.beginPath(); pt(g, x - t, h, ZB, 1); pt(g, x - t, h, zt); pt(g, x + t, h, zt); pt(g, x + t, h, ZB); A.ink(g, C.cream, 1 + 1.4 * d);
    }
    /* Which key is under a point. Black ones lie on top: their number ends in .5. */
    function under(x, y) {
      var k, a, b, u; function cross(wx, hh, z0, z1) { a = cam.at(wx + XC, hh, z0).slice(); b = cam.at(wx + XC, 0, z1); if (y < a[1] || y > b[1]) return null; u = (y - a[1]) / (b[1] - a[1]); return lerp(a[0], b[0], u); }
      for (k = LO; k <= HI; k++) if (sharp(k)) { u = cross(k + 0.25, HB, ZB, ZK); if (u === null) break; if (x > u && x < cross(k + 0.75, HB, ZB, ZK)) return k + 0.5; }
      for (k = LO; k <= HI; k++) { u = cross(k - 0.5, 0, ZB, ZF); if (u === null) break; if (x > u && x < cross(k + 0.5, 0, ZB, ZF)) return k; }
      return null;
    }
    return {
      settle: SET, live: true,
      build: function () {
        var f = s.box('.sx-field'), v, c2, o, i, y, room; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); }); v = Math.abs(li[0].x - li[1].x) < 4; c2 = v ? s.W * 0.67 : li[1].x + li[1].w / 2;
        P = v ? s.W / 14 : Math.min(li[1].w / 7.2, (s.W - c2) / 4.55); ONE = v ? -8 : -9; X0 = (c2 - s.W / 2) / P; n = clamp(Math.round(P / 8), 4, 10);
        /* Where the page is narrow the keys are too, so they are longer and seen from higher up. */
        o = (f.h - 52) / P - 6.5; i = clamp(7.4 + o * 0.36, 7.4, 9.4); PITCH = clamp(0.7 + o * 0.034, 0.7, 0.87); ZB = -i / 2; ZF = i / 2; ZP = ZB - 3; ZK = ZB + i * 0.62;
        /* One key is P wide at its front edge, and a key held down stands on the bottom line. */
        cam.set(0, PITCH, DIST, 1, 0, 0); S = P / cam.at(1, 0, ZF)[0]; cam.set(0, PITCH, DIST, S, s.W / 2, 0); cy = f.b - 27 - cam.at(0, -H - DROP, ZF)[1];
        o = cam.at(1, 0, ZB)[0] - s.W / 2; LO = Math.floor(-s.W / 2 / o - X0) - 2; HI = Math.ceil(s.W / 2 / o - X0) + 2; AY = cam.at(0, HB, ZB)[1] + cy - 9;
        /* The air above: lines that stand farther and farther apart, up to the words. */
        AMP = clamp(P * 0.2, 5, 16); air = []; room = Math.min(AY - f.y - 28 - AMP * 1.1, P * 2.4); for (i = 0; i < 8; i++) { y = i / 7; air.push(AY - room * (0.5 * y + 0.5 * y * y)); }
        hv = {};
      },
      draw: function (g, T, p) {
        var t = T - SET, dt = clamp((T - Tl) / 1000, 0, 0.05), k, j, i, x, y, w, e, a, o, u, one = t < -560 ? 0 : press(mod(t + 560, 2800), 220, 820, 620), five = t < -440 ? 0 : press(mod(t + 440, 8400), 280, 2700, 900), N = HI - LO, over = null, D = {}; Tl = T;
        
        /* The pointer moves the eye along the keys. Their front edge stays where it is. */
        XC = X0 - p.x * 1.3; cam.set(0, PITCH, DIST, S, s.W / 2 + p.x * 1.3 * P, cy);
        if (p.on > 0.3 && t > -1200) { over = under(p.mx, p.my); for (i = 0; i < 2; i++) { o = li[i]; u = p.mx > o.x - 10 && p.mx < o.r + 10 && p.my > o.y - 10 && p.my < o.b + 10 ? 1 : 0; KG.follow(hot[i], u, dt, u ? 0.16 : 0.34); } } else for (i = 0; i < 2; i++) KG.follow(hot[i], 0, dt, 0.34);
        one = 1 - (1 - one) * (1 - clamp(hot[0].x, 0, 1)); five = 1 - (1 - five) * (1 - clamp(hot[1].x, 0, 1));
        if (over !== null && !hv[over]) hv[over] = { x: 0, v: 0 };
        for (k in hv) { KG.follow(hv[k], +k === over ? 1 : 0, dt, +k === over ? 0.13 : 0.3); D[k] = clamp(hv[k].x, 0, 1); }
        function d(k) { var m = D[k] || 0, r = (T - 900 - (k - LO) / N * 1500) / 520, b = k === ONE ? one : CH.indexOf(k) >= 0 ? five : 0; if (r > 0 && r < 1) b = Math.max(b, 2.4 * r * (1 - r)); return 1 - (1 - m) * (1 - b); }
        function up(k) { return inout((T - (k - LO) / N * 1500) / 950); }
        /* The air. Every key that was struck sends a swell up through it, line by
           line and ever wider, so five of them run into one. */
        src = []; function sound(k, age, len) { src.push(cam.at(k + XC, HB, ZB)[0], age, len); }
        if (t > -560) sound(ONE, mod(t + 560, 2800), 2800); if (t > -440) CH.forEach(function (c) { sound(c, mod(t + 440, 8400), 5200); });
        for (k in D) if (D[k] > 0.002) src.push(cam.at(+k + XC, HB, ZB)[0], -1, D[k]);
        for (i = 0; i < air.length; i++) {
          u = inout((T - 900 - i * 70) / 2300) * s.W; if (u <= 0) continue; var B = []; w = P * (0.46 + 0.17 * i);
          for (j = 0; j < src.length; j += 3) {
            if (src[j + 1] < 0) a = 0.6 * src[j + 2] * sin(T * 0.0062 - i * 0.55); else { o = src[j + 1] - 60 - i * 85; e = 1 - o / (src[j + 2] - 720); a = o <= 0 || e <= 0 ? 0 : step(o, 0, 420) * e * e * cos(o * 0.0062 - 0.5); }
            if (a > 0.003 || a < -0.003) B.push(src[j], -AMP * a * (src[j + 2] > 5000 ? 0.72 : 1) * (1 - 0.06 * i));
          }
          g.beginPath(); g.moveTo(0, air[i]); for (x = 0; B.length && x < u; x += 7) { y = air[i]; for (j = 0; j < B.length; j += 2) { o = (x - B[j]) / w; if (o < 3 && o > -3) y += B[j + 1] * Math.exp(-o * o); } g.lineTo(x, y); } g.lineTo(u, air[i]); A.ink(g, i < 3 ? C.stone : C.smoke);
        }
        for (k = LO; k + XC < 0; k++) white(g, k, d(k), up(k)); for (j = HI; j >= k; j--) white(g, j, d(j), up(j));
        for (k = LO; k + 0.5 + XC < 0; k++) if (sharp(k)) black(g, k, D[k + 0.5] || 0, up(k + 0.5)); for (j = HI; j >= k; j--) if (sharp(j)) black(g, j, D[j + 0.5] || 0, up(j + 0.5));
      }
    };
  });

  /* 2. A fountain pen's nib, engraved: every line runs across the metal and swells
     where the light falls on it. It signs our name, over and over. */
  KG.scene('.sx-sign', function (s) {
    var NL, TH, M, X, Y, U, SET = 5200, LAND = 620, WRITE = 21000, REST = 4200, CH = 42, RES = 700, B = 0.5, RO = 0.42, TB = 0.9, PHI = 1.2, TH0 = 0.5;
    /* A smooth curve through given points: pairs of place and value. */
    function through(P) {
      var n = P.length / 2, m = [], i; for (i = 0; i < n; i++) { var a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); m.push((P[2 * b + 1] - P[2 * a + 1]) / (P[2 * b] - P[2 * a])); }
      return function (t) { var i = 0; while (i < n - 2 && t > P[2 * i + 2]) i++; var h = P[2 * i + 2] - P[2 * i], u = clamp((t - P[2 * i]) / h, 0, 1), v = 1 - u; return P[2 * i + 1] * v * v * (1 + 2 * u) + m[i] * h * u * v * v + P[2 * i + 3] * u * u * (3 - 2 * u) - m[i + 1] * h * u * u * v; };
    }
    var wide = through([0, 0.004, 0.006, 0.011, 0.018, 0.0155, 0.036, 0.0165, 0.12, 0.03, 0.28, 0.07, 0.42, 0.125, 0.52, 0.178, 0.575, 0.2, 0.615, 0.2, 0.66, 0.178, 0.71, 0.158, 0.78, 0.15, 1, 0.148]),
      high = through([0, 0.003, 0.14, 0.01, 0.3, 0.03, 0.45, 0.066, 0.6, 0.1, 0.8, 0.115, 1, 0.115]),
      deep = through([0.16, 0, 0.26, 0.026, 0.36, 0.05, 0.5, 0.062, 0.62, 0.05, 0.72, 0.066, 1, 0.07]);
    /* A point of the metal: t from the tip to the pen, v across from edge to edge. It leaves a and c, along and across, and which way the metal faces. */
    var a, c, face;
    function metal(t, v) { var x = wide(t) * sin(v * PHI) / sin(PHI), y = high(t) * (cos(v * PHI) - cos(PHI)) / (1 - cos(PHI)), k = 1 + 0.26 * t; c = NL * (x * cos(RO) - y * sin(RO)) * k; a = NL * (t + 0.13 * t * t - (y * cos(RO) + 0.35 * x * sin(RO)) * B * k); face = v * PHI - RO; }
    function across(t, x) { return Math.asin(clamp(x * sin(PHI) / wide(t), -1, 1)) / PHI; }
    function light(p) { return 0.17 + 0.9 * bell(p + 0.62, 0.27) + 0.42 * bell(p - 0.5, 0.15) + 0.3 * bell(p + 1.4, 0.2); }
    /* The far edge, where the metal turns out of sight. */
    function far(t) { var b = -1, m = 1e9, v; for (v = -1; v < 0; v += 0.02) { metal(t, v); if (c < m) { m = c; b = v; } } return b; }
    function trace(q, n, f) { for (var i = 0; i <= n; i++) { f(i / n); if (i) q.lineTo(a, c); else q.moveTo(a, c); } }
    /* One engraved line across the metal from v0 to v1, as wide as the light on it. */
    function cut(q, t, v0, v1, pit) {
      var n = Math.max(3, Math.ceil(26 * (v1 - v0))), i, w, D = []; if (v1 - v0 < 0.01) return;
      for (i = 0; i <= n; i++) { metal(t, lerp(v0, v1, i / n)); w = clamp(light(face), 0.13, 0.86) * pit * 0.5; if (i) q.lineTo(a - w, c); else q.moveTo(a - w, c); D.push(a + w, c); }
      for (i = D.length - 2; i >= 0; i -= 2) q.lineTo(D[i], D[i + 1]); q.closePath();
    }
    function engrave() {
      var pit = clamp(NL / 128, 3.2, 5), t, i, r = 0.03, e, R0, C0, top, bot; M = { body: new Path2D(), cuts: new Path2D(), edge: new Path2D(), slit: new Path2D(), hole: new Path2D(), inset: new Path2D(), feed: new Path2D(), fins: new Path2D(), flow: new Path2D(), grip: new Path2D(), ring: new Path2D(), long: new Path2D(), lip: new Path2D(), ball: new Path2D() };
      /* The sheet of metal, its slit and the hole that lets it breathe. */
      for (t = 0.035; t < TB + 0.03; t += pit / NL / (1 + 0.26 * t)) {
        var v0 = far(t), d = t - TH0; if (t > TH0 + r) cut(M.cuts, t, v0, 1, pit); else { e = across(t, Math.abs(d) < r ? Math.sqrt(r * r - d * d) : 0); cut(M.cuts, t, v0, -e, pit); cut(M.cuts, t, e, 1, pit); }
      }
      trace(M.body, 120, function (u) { metal(u * (TB + 0.03), far(u * (TB + 0.03))); }); for (i = 120; i >= 0; i--) { metal(i / 120 * (TB + 0.03), 1); M.body.lineTo(a, c); } M.body.closePath();
      trace(M.ball, 24, function (u) { metal(u * 0.036, far(u * 0.036)); }); for (i = 24; i >= 0; i--) { metal(i / 24 * 0.036, 1); M.ball.lineTo(a, c); } M.ball.closePath();
      trace(M.slit, 60, function (u) { metal(0.036 + u * (TH0 - 0.036 - r * 0.9), 0); });
      trace(M.hole, 48, function (u) { t = TH0 + r * cos(u * TAU); metal(t, across(t, r * sin(u * TAU))); }); M.hole.closePath();
      for (e = -1; e < 2; e += 2) trace(M.inset, 90, function (u) { t = lerp(0.2, TB + 0.03, u); metal(t, Math.max(far(t), across(t, e * (wide(t) - 0.02 - 0.012 * step(t, 0.3, 0.6))))); });
      /* The feed under it, with its fins. */
      var T0 = 0.16, T1 = TB + 0.03, dp = function (t) { metal(t, 1); c += NL * deep(t) * (1 + 0.26 * t); a -= NL * 0.03 * step(t, T0, 0.4); };
      trace(M.feed, 80, function (u) { metal(lerp(T0, T1, u), 0.6); }); for (i = 80; i >= 0; i--) { dp(lerp(T0, T1, i / 80)); M.feed.lineTo(a, c); } M.feed.closePath();
      for (t = 0.42; t < T1; t += 0.0165) { metal(t, 0.96); var ax = a, cx = c; dp(t); M.fins.moveTo(ax, cx); M.fins.quadraticCurveTo(ax - NL * 0.006, lerp(cx, c, 0.6), a + NL * 0.012, c); }
      for (i = 1; i < 4; i++) trace(M.flow, 30, function (u) { t = lerp(T0 + 0.02 * i, 0.41, u); metal(t, 1); var c1 = c, a1 = a; dp(t); a = lerp(a1, a, i / 4); c = lerp(c1, c, i / 4); });
      /* The grip it all sits in: a metal ring, then black with the light running along it. */
      metal(TB, far(TB)); top = c; dp(TB); bot = c; C0 = (top + bot) / 2; R0 = (bot - top) / 2 * 1.13;
      var G = function (t, p) { var k = (1 + 0.26 * t) / (1 + 0.26 * TB); a = NL * (t + 0.13 * t * t) - R0 * k * cos(p) * 0.46; c = (C0 + R0 * (1 + 0.1 * step(t, TB + 0.04, TB + 0.5)) * sin(p)) * k; };
      var far1 = TB + 2.4, hp = PI / 2; trace(M.grip, 30, function (u) { G(TB, lerp(-hp, hp, u)); }); for (i = 0; i <= 30; i++) { G(lerp(TB, far1, i / 30), hp); M.grip.lineTo(a, c); } for (i = 30; i >= 0; i--) { G(lerp(TB, far1, i / 30), -hp); M.grip.lineTo(a, c); } M.grip.closePath();
      for (t = TB; t < TB + 0.05; t += pit * 0.8 / NL) { var D = []; for (i = 0; i <= 30; i++) { var p = lerp(-hp, hp, i / 30), w = clamp(light(p) * 1.1, 0.14, 0.9) * pit * 0.4; G(t, p); if (i) M.ring.lineTo(a - w, c); else M.ring.moveTo(a - w, c); D.push(a + w, c); } for (i = D.length - 2; i >= 0; i -= 2) M.ring.lineTo(D[i], D[i + 1]); M.ring.closePath(); }
      trace(M.lip, 30, function (u) { G(TB, lerp(-hp, hp, u)); }); trace(M.lip, 30, function (u) { G(TB + 0.055, lerp(-hp, hp, u)); });
      [-1.12, -1.02, -0.93, -0.85, -0.78, -0.72, -0.66, -0.6, -0.54, -0.47, -0.39, -0.3, -0.19, -0.05, 0.12, 0.34, 0.6, 0.78, 0.9, 1, 1.1].forEach(function (p) { trace(M.long, 24, function (u) { G(lerp(TB + 0.055, far1, u), p); }); });
    }
    /* The signature: Keygraph, as the strokes a hand makes. Upright here, with
       the baseline at 0 and a small letter 1 high; it is slanted when written.
       A third value of 1 is a place where the hand stops and turns back. */
    var WORD = (function () {
      var out = [[], []], x = 0; function add(k, w, P) { P.forEach(function (q) { out[k].push([q[0] + x, q[1], q[2]]); }); x += w; }
      add(0, 0, [[-0.38, 1.5], [-0.56, 1.2], [-0.94, 1.26], [-1.02, 1.72], [-0.5, 2.2], [0.12, 2.3], [0.34, 2.28], [0.26, 1.7], [0.17, 0.8], [0.02, 0.12], [-0.34, -0.08], [-0.56, 0.2]]);
      add(1, 1.3, [[1.16, 1.8], [1.4, 1.94], [1.3, 2.28], [0.94, 2.04], [0.6, 1.42], [0.24, 1.06], [0.12, 1.2], [0.34, 1.2], [0.56, 0.74], [0.72, 0.22], [1, 0], [1.36, 0.2]]);
      add(1, 0.62, [[0.5, 0.58], [0.5, 0.97], [0.22, 0.8], [0.16, 0.3], [0.42, 0], [0.74, 0.2]]);
      add(1, 1, [[0.46, 1, 1], [0.4, 0.36], [0.58, 0], [0.86, 0.36], [1.02, 1, 1], [0.94, 0.1], [0.84, -0.86], [0.52, -1.24], [0.36, -0.92], [0.7, -0.42], [1.14, 0.06]]);
      add(1, 0.94, [[0.5, 0.62], [0.86, 0.9], [0.62, 1], [0.28, 0.62], [0.3, 0.08], [0.58, 0.08], [0.84, 0.5], [0.94, 1, 1], [0.88, 0.1], [0.78, -0.86], [0.46, -1.24], [0.3, -0.92], [0.64, -0.42], [1.06, 0.1]]);
      add(1, 0.96, [[0.34, 0.6], [0.5, 1.12], [0.56, 0.92], [0.8, 0.94], [0.76, 0.4], [0.88, 0], [1.14, 0.22]]);
      add(1, 1.02, [[0.5, 0.7], [0.8, 0.9], [0.56, 1], [0.24, 0.62], [0.26, 0.08], [0.54, 0.08], [0.8, 0.5], [0.9, 1, 1], [0.82, 0.34], [0.98, 0], [1.22, 0.22]]);
      add(1, 0.86, [[0.5, 1.22, 1], [0.42, 0.2], [0.3, -1.2, 1], [0.46, 0.1], [0.72, 0.92], [1, 0.86], [1, 0.3], [0.68, 0], [0.56, 0.16], [0.9, 0.12]]);
      add(1, 0, [[0.44, 0.8], [0.74, 1.84], [0.62, 2.3], [0.44, 1.9], [0.38, 0.9], [0.32, 0, 1], [0.5, 0.64], [0.82, 0.98], [0.86, 0.46], [0.98, 0.02], [1.42, 0.16], [2, 0.52], [2.6, 0.5]]);
      return out;
    })(), SLANT = 0.56, WIDE = 10.3;   /* from the first curl of the K to the end of the last line */
    /* One curve through the points between two stops, with no kink anywhere. */
    function spline(Q) {
      var n = Q.length - 1, t = [0], R = [], i, k, m; for (i = 1; i <= n; i++) t.push(t[i - 1] + Math.pow(Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]), 0.6));
      m = [0, 1].map(function (d) { var c = [0], e = [0], o = [], i; for (i = 1; i < n; i++) { var h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w = 2 * (h0 + h1) - h0 * c[i - 1]; c[i] = h1 / w; e[i] = (6 * ((Q[i + 1][d] - Q[i][d]) / h1 - (Q[i][d] - Q[i - 1][d]) / h0) - h0 * e[i - 1]) / w; } o[n] = 0; for (i = n - 1; i >= 0; i--) o[i] = i ? e[i] - c[i] * o[i + 1] : 0; return o; });
      for (i = 0; i < n; i++) for (k = 0; k < (i === n - 1 ? 41 : 40); k++) { var h = t[i + 1] - t[i], u = k / 40 * h, v = h - u, o = [0, 1].map(function (d) { return m[d][i] * v * v * v / (6 * h) + m[d][i + 1] * u * u * u / (6 * h) + (Q[i][d] / h - m[d][i] * h / 6) * v + (Q[i + 1][d] / h - m[d][i + 1] * h / 6) * u; }); R.push([(o[0] + SLANT * o[1]) * U, -o[1] * U]); }
      return R;
    }
    /* PX, PY: the line, in even steps. NX, NY: across it. PW: its width. UP: how
       far the nib is off the paper. CUT: a new piece starts here. */
    var PX, PY, NX, NY, PW, UP, CUT, TT, SX, ink, N, LEN;
    function write() {
      var gap = U / 60, lo = Math.max(1.2, U * 0.013), hi = U * 0.112, S = [], T1 = [0], i, j, k, prev = null; LEN = (WIDE + 0.9) * U;
      function fly(from, to, n) { for (var i = 1; i < n; i++) { var u = i / n, e = u * u * (3 - 2 * u); S.push({ x: lerp(from.x, to[0], e), y: lerp(from.y, to[1], e), w: 0, up: 4 * u * (1 - u), t: 0.9 }); } }
      var strokes = WORD.map(function (P) {
        var O = [], a = 0, b; while (a < P.length - 1) {
          b = a + 1; while (b < P.length - 1 && !P[b][2]) b++;
          var R = spline(P.slice(a, b + 1)), E = [R[0]], d = 0, c = R[0], L; for (i = 1; i < R.length; i++) { L = Math.hypot(R[i][0] - c[0], R[i][1] - c[1]); while (d + L >= gap) { var f = (gap - d) / L; c = [c[0] + (R[i][0] - c[0]) * f, c[1] + (R[i][1] - c[1]) * f]; E.push(c); L = Math.hypot(R[i][0] - c[0], R[i][1] - c[1]); d = 0; } d += L; c = R[i]; } if (d > gap * 0.2) E.push(R[R.length - 1]);
          E.forEach(function (q, i) { var A = E[Math.max(0, i - 1)], B = E[Math.min(E.length - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; O.push({ x: q[0], y: q[1], dx: dx / l, dy: dy / l, cut: !i }); }); a = b;
        }
        /* The stroke swells on the way down and thins on the way up; a hand slows down in a tight turn. */
        O.forEach(function (o, i) {
          var v = 0, n = 0, c = 0, j; for (j = -9; j <= 9; j++) if (O[i + j]) { v += Math.pow((1 + O[i + j].dy) / 2, 2.2); n++; } o.w = (lo + (hi - lo) * v / n) * ease(Math.min(i, O.length - 1 - i) / 34 + 0.12);
          for (j = -12; j < 12; j++) if (O[i + j] && O[i + j + 1]) { var p = O[i + j], q = O[i + j + 1]; c += Math.abs(Math.atan2(p.dx * q.dy - p.dy * q.dx, p.dx * q.dx + p.dy * q.dy)); } o.t = Math.pow(clamp(c / (24 * gap) * U, 0.5, 30), 0.36) + (o.cut && i ? 7 : 0); o.up = 0;
        });
        return O;
      });
      /* From the end of the last one to the start of this one, then the word. The nib is up in between. */
      var last = strokes[1][strokes[1].length - 1], first = strokes[0][0]; fly({ x: last.x - LEN, y: last.y }, [first.x, first.y], 70); strokes[0].forEach(function (o) { S.push(o); }); fly(strokes[0][strokes[0].length - 1], [strokes[1][0].x, strokes[1][0].y], 46); strokes[1].forEach(function (o) { S.push(o); });
      N = S.length; PX = new Float32Array(N); PY = new Float32Array(N); NX = new Float32Array(N); NY = new Float32Array(N); PW = new Float32Array(N); UP = new Float32Array(N); CUT = new Uint8Array(N); for (i = 1; i <= N; i++) T1.push(T1[i - 1] + S[i - 1].t); TT = new Float32Array(T1.map(function (v) { return v / T1[N]; }));
      S.forEach(function (o, i) { PX[i] = o.x; PY[i] = o.y; NX[i] = -(o.dy || 0); NY[i] = o.dx || 0; PW[i] = o.w; UP[i] = o.up; CUT[i] = o.cut ? 1 : 0; });
      ink = []; for (i = 0; i < N; i += CH) { var q2 = new Path2D(); ribbon(q2, i, Math.min(N - 1, i + CH)); ink.push(q2); }
      /* The paper slides along under the pen: where the line is, smoothed over most of a second. */
      var z = [], sum, wt; for (i = 0; i < RES; i++) z.push(when(i / RES)[0]); SX = [];
      for (i = 0; i <= RES; i++) { for (sum = wt = 0, j = -78; j <= 78; j++) { var bl = bell(j, 36); k = Math.floor((i + j) / RES); sum += bl * (z[i + j - k * RES] + k * LEN); wt += bl; } SX.push(sum / wt); }
    }
    /* Where the pen is after h signatures: x, y, width, the sample in this one, how far up, and which way it is going. */
    function when(h) {
      var r0 = Math.floor(h), u = h - r0, lo = 0, hi = N, m; if (u === 0 && h > 0) { r0--; u = 1; } while (hi - lo > 1) { m = (lo + hi) >> 1; if (TT[m] <= u) lo = m; else hi = m; }
      hi = Math.min(N - 1, lo + 1); var f = lo === N - 1 ? 0 : clamp((u - TT[lo]) / (TT[lo + 1] - TT[lo]), 0, 1);
      return [lerp(PX[lo], PX[hi], f) + r0 * LEN, lerp(PY[lo], PY[hi], f), lerp(PW[lo], PW[hi], f), lo, lerp(UP[lo], UP[hi], f), r0];
    }
    /* The line from sample i0 to i1, piece by piece, with round ends; the end may lie between two samples. */
    function ribbon(q, i0, i1, end) {
      var a = i0, b, i; while (a <= i1) {
        if (PW[a] <= 0) { a++; continue; } b = a; while (b < i1 && PW[b + 1] > 0 && !CUT[b + 1]) b++;
        if (b > a) { for (i = a; i <= b; i++) { if (i > a) q.lineTo(PX[i] - NX[i] * PW[i] / 2, PY[i] - NY[i] * PW[i] / 2); else q.moveTo(PX[i] - NX[i] * PW[i] / 2, PY[i] - NY[i] * PW[i] / 2); } for (i = b; i >= a; i--) q.lineTo(PX[i] + NX[i] * PW[i] / 2, PY[i] + NY[i] * PW[i] / 2); q.closePath(); }
        for (i = a; ; i = b) { q.moveTo(PX[i] + PW[i] / 2, PY[i]); q.arc(PX[i], PY[i], PW[i] / 2, 0, TAU); if (i === b) break; } a = b + 1;
      }
      if (end && end[2] > 0 && PW[i1] > 0) { var nx = NX[i1] / 2, ny = NY[i1] / 2, w0 = PW[i1], w1 = end[2], ex = end[0] - end[5] * LEN; q.moveTo(PX[i1] - nx * w0, PY[i1] - ny * w0); q.lineTo(ex - nx * w1, end[1] - ny * w1); q.lineTo(ex + nx * w1, end[1] + ny * w1); q.lineTo(PX[i1] + nx * w0, PY[i1] + ny * w0); q.closePath(); q.moveTo(ex + w1 / 2, end[1]); q.arc(ex, end[1], w1 / 2, 0, TAU); }
    }
    /* Steady, with a soft start and a soft stop, both parabolas. */
    function steady(u, e) { u = clamp(u, 0, 1); var v = 1 / (1 - e); return u < e ? v * u * u / (2 * e) : u > 1 - e ? 1 - v * (1 - u) * (1 - u) / (2 * e) : v * (u - e / 2); }
    return {
      settle: SET, live: true,
      build: function () {
        var v = s.W < 600, m = s.W < 1100, f = s.box('.sx-field'), q = s.box('.sx-head p') || s.box('p');
        TH = (v ? 58 : m ? 50 : Math.max(18, 28 - Math.max(0, s.W - 1512) * 0.0046)) * PI / 180; NL = v ? 286 : m ? 560 : 570 + clamp((s.W - 1512) * 0.1, 0, 100); 
        X = v ? s.W * 0.8 : m ? s.W * 0.68 : q.x + q.w - 300; U = Math.min((X - (v ? 12 : m ? 30 : Math.max(70, q.x + q.w - 1250))) / WIDE, 128); Y = f.y + f.h - (v ? 96 : m ? 150 : 1.24 * U + 46); engrave(); write();
      },
      draw: function (g, T, p) {
        /* h counts signatures: the first is the intro, then rest and write, rest and write. */
        var t = T - SET, k = Math.floor(t / (WRITE + REST)), h = t < 0 ? steady((T - LAND) / (SET - LAND), 0.14) : 1 + k + steady((t - k * (WRITE + REST) - REST) / WRITE, 0.08);
        var P = when(h), rd = P[5], z = (h - rd) * RES, zi = Math.min(RES - 1, Math.floor(z)), S = lerp(SX[zi], SX[zi + 1], z - zi) + rd * LEN, ox = X - S, ci = Math.floor(P[3] / CH);
        /* The ink, from the nib back to where it leaves the page. It starts once the pen has landed. */
        g.fillStyle = C.cream; g.save(); g.translate(ox + rd * LEN, Y); if (h > 0) { g.beginPath(); ribbon(g, ci * CH, P[3], P); g.fill(); }
        for (ci--; h > 0; ci--) { if (ci < 0) { rd--; if (rd < 0) break; ci = ink.length - 1; g.translate(-LEN, 0); } if (ox + rd * LEN + PX[ci * CH] < -4 * U) break; g.fill(ink[ci]); }
        g.restore();
        /* The pen. Its far end rests in the hand, off the page, so it tilts a little as the tip goes up and down. */
        var come = 1 - ease(T / LAND), th = TH + P[1] / (NL * 2.9) + p.x * 0.05 * p.on + 0.006 * sin(T * 0.0006), lift = P[4] * U * 0.34, px = X + P[0] - S + lift * 0.5 + come * cos(TH) * (s.W - X) * 1.25, py = Y + P[1] - lift - come * sin(TH) * (s.W - X) * 1.25;
        g.save(); g.translate(px, py); g.rotate(-th); g.lineJoin = 'round';
        function ink2(P, tone, w) { g.strokeStyle = tone; g.lineWidth = w || 1; g.stroke(P); } function fill(P, tone) { g.fillStyle = tone; g.fill(P); }
        fill(M.feed, C.night); ink2(M.fins, C.stone, 1.6); ink2(M.flow, C.smoke); ink2(M.feed, C.mist);
        fill(M.body, C.night); fill(M.cuts, C.cream); ink2(M.inset, C.night, 3); ink2(M.slit, C.night, 2.6); fill(M.hole, C.night); ink2(M.hole, C.cream, 1.4); ink2(M.body, C.cream, 1.2); fill(M.ball, C.cream);
        fill(M.grip, C.night); fill(M.ring, C.cream); ink2(M.long, C.stone); ink2(M.lip, C.cream, 1.2); ink2(M.grip, C.mist);
        g.restore();
      }
    };
  });
})();
