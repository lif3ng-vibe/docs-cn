/* XBOW hero: further than the edge. A plane ruled with level lines ends at an
   edge, and every line goes over it and falls on a parabola, like cloth over a
   table. One line does not fall. It goes straight on across the open space to
   the finding. The pointer moves the camera, so the drop can be felt. The words
   stand under the edge, in the open space the lines fall past. */
KG.scene('.kh-edge', function (s) {
  var C = KG.C, cam = KG.camera(), TONE = [C.rule, C.smoke, C.stone, C.mist], DITHER = [0, 0.5, 0.25, 0.75];
  var SEG = 30, L = 400, K = 0.5, YAW = -0.2, PITCH = 0.3, DIST = 15, S = 1, ax = 0, ay = 0, reach = 6, hz = 0, lines = [];
  /* The corner of the sheet nearest to us stays pinned beside the headline;
     everything else turns around it. */
  function look(x, y) {
    cam.set(YAW + x, PITCH + y, DIST, S, 0, 0, 0); var o = cam.at(0, 0, 0); cam.cx = ax - o[0]; cam.cy = ay - o[1];
  }
  function solve(lo, hi, f) { for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; }
  return {
    settle: 3000,
    build: function () {
      var h = s.box('h1'), r = KG.rng(11), y, z = 0, i, n, gap, d;
      if (s.small) { S = s.W * 0.16; ax = s.W * 0.5; ay = h.y - 190; }
      else { S = h.w * 0.168; ax = h.r - h.w * 0.16; ay = h.y - 60; }
      look(0, 0);
      /* Lines are placed by the room they get on screen, wide near and narrow
         far, so the far end is dense without turning to noise. */
      lines = []; y = ay; gap = s.small ? 7 : 8;
      while (y > -150 && lines.length < 260) {
        lines.push({ z: z, d: r(), c: 0 }); y -= gap; gap = Math.max(3.8, gap * 0.985);
        z = solve(z - 40, z, function (m) { return cam.at(0, 0, m)[1] < y; });
        /* Stop where the sheet meets its horizon, before the lines pile up into a bar. */
        if (cam.at(0, 0, z)[2] < 0 || cam.o[1] > y + 0.5) break;
      }
      n = lines.length; if (n < 7) { lines = []; return; }   /* a window with no width yet: the next size builds it */
      for (i = 0; i < n; i++) { d = (1 - i / n) * 3.4 + DITHER[i % 4] * 0.9 - 0.2; lines[i].c = KG.clamp(Math.floor(d), 0, 3); }
      /* The sixth line is the one that goes on; the falls keep its place empty. */
      hz = lines[6].z; lines.splice(6, 1);
      var end = s.small ? s.W - 30 : s.W * 0.9;
      reach = solve(0, 9, function (m) { var o = cam.at(m, 0, hz); return o[2] > 0.5 && o[0] < end; });
      /* How far each line has to fall to leave the frame, with room to turn. */
      lines.forEach(function (l) { l.f = solve(0, 30, function (m) { var o = cam.at(m, -K * m * m, l.z); return o[2] > 0.8 && o[1] < s.H * 1.3; }); });
    },
    draw: function (g, T, p) {
      look(-0.17 * p.x - 0.05 * p.x * p.x, 0.1 * p.y);
      var b, i, j, o, l, u, x, x1;
      for (b = 0; b < 4; b++) {
        g.strokeStyle = TONE[b]; g.beginPath();
        for (i = 0; i < lines.length; i++) {
          l = lines[i]; if (l.c !== b) continue;
          u = (T - 100 - l.d * 900) / 1500; if (u <= 0) continue;
          /* Runs along the table, then lets go and falls. */
          x1 = u >= 1 ? l.f : -24 + (24 + l.f) * KG.ease(u);
          o = cam.at(-L, 0, l.z); g.moveTo(o[0], o[1]);
          o = cam.at(Math.min(0, x1), 0, l.z); g.lineTo(o[0], o[1]);
          if (x1 > 0) for (j = 1; j <= SEG; j++) { x = x1 * j / SEG; o = cam.at(x, -K * x * x, l.z); if (o[2] < 0.4) break; g.lineTo(o[0], o[1]); if (o[1] > s.H + 20) break; }
        }
        g.stroke();
      }
      u = KG.inout((T - 1500) / 1150);
      if (u > 0) {
        g.lineWidth = s.small ? 2.5 : 4; g.strokeStyle = C.cream; g.beginPath();
        o = cam.at(-L, 0, hz); g.moveTo(o[0], o[1]); o = cam.at(-24 + (24 + reach) * u, 0, hz); g.lineTo(o[0], o[1]); g.stroke();
        u = KG.ease((T - 2640) / 240); if (u > 0) { o = cam.at(reach, 0, hz); g.fillStyle = C.cream; g.beginPath(); g.arc(o[0], o[1], (s.small ? 7 : 11) * u, 0, 6.2832); g.fill(); }
      }
    }
  };
});

/* XBOW closing: see for yourself. An eye chart of rings, each with a gap. They
   start out facing every way, then all turn to look at one place on the last
   and smallest line, and close one after another from the copy outward. The
   last to close is the finding. The giant stays open: it is the eye, and it
   looks straight at what the last line found. Near the pointer the rings open
   again and look at you. */
KG.scene('.kc-gap', function (s) {
  var C = KG.C, rings = [], find = null, eye = null, own = null, far = 1, PI2 = Math.PI * 2, last = 0, me;
  /* The short way round from one direction to another. */
  function wrap(a) { return a - PI2 * Math.round(a / PI2); }
  function add(x, y, D, r) {
    var w = D / 5, n = Math.max(2, Math.round(w / (D > 300 ? 5 : 4)) + 1), a = Math.floor(r() * 8) * Math.PI / 4;
    rings.push({ x: x, y: y, R: D / 2, w: w, n: n, a: a, by: 0, q: { x: 0, v: 0 }, d: 0 });
  }
  return me = {
    settle: 3100, live: false,
    build: function () {
      var r = KG.rng(5), c = s.box('.kc-copy > h2'), b = s.box('.kc-copy'), i, x, y, D, p, low = s.H * 0.9, best = 1e9; rings = []; eye = null;
      var rows, q, top;
      /* The last line stands clear of the fade into the footer. */
      if (s.small) { rows = [168, 100, 60, 36, 22]; top = s.box('.p2-cta-row').b + 28; }
      else {
        /* One giant beside the copy, cropped by the frame; the lines below run
           the full width and get smaller, as on a chart. */
        top = b.b + 4; D = (top - 22) * 1.17;
        add(Math.max(c.r + 56 + D / 2, s.W / 2 + D * 0.72), top - 18 - D / 2, D, r); eye = rings[0];
        rows = [0.4, 0.245, 0.15, 0.092]; q = (low - top) / (0.887 * 1.13); rows = rows.map(function (k) { return k * q; });
      }
      y = top;
      rows.forEach(function (D, k) {
        p = D * 1.13; var n = Math.ceil(s.W / p) + 2, x0 = s.W / 2 - (n - 1) / 2 * p + (k % 2 ? 0 : p / 2);
        for (i = -1; i <= n; i++) { x = x0 + i * p; if (x > -D && x < s.W + D) add(x, y + D / 2, D, r); }
        y += D * 1.13;
      });
      var last = rings[rings.length - 1].y, fx = s.small ? s.W * 0.8 : s.W * 0.79;
      rings.forEach(function (o) { if (o.y === last && Math.abs(o.x - fx) < best) { best = Math.abs(o.x - fx); find = o; } });
      /* One whole ring in the finding's color: the giant, or on a phone the big one at the right. */
      own = eye; if (!own) rings.forEach(function (o) { if (o.R === rings[0].R && o.x < s.W && (!own || o.x > own.x)) own = o; });
      far = 0;
      rings.forEach(function (o) {
        o.by = wrap(Math.atan2(find.y - o.y, find.x - o.x) - o.a);
        o.d = Math.hypot(Math.max(0, o.x - c.r), Math.max(0, o.y - (s.small ? b.b : b.b - 40))) + Math.max(0, c.x - o.x) * 0.4 + KG.clamp(o.x - c.x, 0, c.r - c.x) * 0.16; far = Math.max(far, o.d);
      });
    },
    draw: function (g, T, p) {
      var i, j, o, k, ux, uy, l, t, w, open, a, h, q, f, r0, st, reach = Math.max(s.W * 0.3, 170), dark = new Path2D(), lit = new Path2D(), giant = new Path2D(), P, e, dt = KG.clamp((T - last) / 1000, 0, 0.05), busy = false; last = T;
      for (i = 0; i < rings.length; i++) {
        o = rings[i]; k = o.d / far;
        a = o.a; if (o !== find) {
          a += o.by * KG.inout((T - 250 - k * 350) / 900);
          /* Turns to the pointer, and never the long way round. Each ring has
             some weight, the giant most, so it swings round when the pointer
             crosses its middle and does not flip. */
          if (p.on > 0.002 || o.q.x) {
            if (p.on > 0.99) o.q.x = wrap(o.q.x);
            e = (o.q.x + wrap(Math.atan2(p.my - o.y, p.mx - o.x) - a - o.q.x)) * p.on; if (dt) KG.follow(o.q, e, dt, o === eye ? 0.26 : 0.14);
            if (Math.abs(o.q.x - e) + Math.abs(o.q.v) > 0.002) busy = true; else if (p.on <= 0.002) o.q.x = o.q.v = 0;
            a += o.q.x;
          }
        }
        ux = Math.cos(a); uy = Math.sin(a);
        /* 1 is fully open, 0 is closed: shut by the wave, open near you. */
        open = 1 - KG.inout((T - (o === find ? 2350 : 1150 + k * 900)) / 480);
        if (o === eye) open = 1;
        else if (o !== find && p.on > 0) { e = 1 - Math.max(0, Math.hypot(p.mx - o.x, p.my - o.y) - o.R) / reach; open = Math.max(open, p.on * KG.clamp(e * 2.2, 0, 1)); }
        w = o.w * open * 0.5; r0 = o.R - o.w; st = o.w / (o.n - 1);
        var on = o === own ? giant : lit;
        for (j = 0; j < o.n; j++) {
          l = r0 + st * j; h = Math.asin(Math.min(1, w / l));
          /* Closed rings are bright. The light starts opposite the gap and
             runs round both ways to meet in it, the outer line first. */
          f = o === eye ? 1 : KG.clamp(j + 1 - open * o.n, 0, 1); q = (Math.PI - h) * f;
          if (f > 0) { on.moveTo(o.x - l * Math.cos(a - q), o.y - l * Math.sin(a - q)); on.arc(o.x, o.y, l, a + Math.PI - q, a + Math.PI + q, false); }
          if (f < 1) {
            dark.moveTo(o.x + l * Math.cos(a + h), o.y + l * Math.sin(a + h)); dark.arc(o.x, o.y, l, a + h, a + Math.PI - q, false);
            dark.moveTo(o.x - l * Math.cos(a + q), o.y - l * Math.sin(a + q)); dark.arc(o.x, o.y, l, a + Math.PI + q, a - h + PI2, false);
          }
        }
        P = open > 0.02 && o !== eye ? dark : on; h = Math.sqrt(Math.max(0, r0 * r0 - w * w)); l = Math.sqrt(o.R * o.R - w * w);
        P.moveTo(o.x + ux * h - uy * w, o.y + uy * h + ux * w); P.lineTo(o.x + ux * l - uy * w, o.y + uy * l + ux * w);
        P.moveTo(o.x + ux * h + uy * w, o.y + uy * h - ux * w); P.lineTo(o.x + ux * l + uy * w, o.y + uy * l - ux * w);
      }
      s.moving = busy;
      g.strokeStyle = C.smoke; g.stroke(dark); g.strokeStyle = C.mist; g.stroke(lit); g.strokeStyle = C.cream; g.stroke(giant);
    }
  };
});
