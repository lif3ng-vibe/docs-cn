/* Code Security Posture hero: a page of code runs down into one slit and comes
   out below as narrow strips. They curl, sway, thin out and end, because the
   full copy is not kept. One whole strip is the finding: the only piece worth
   keeping. The pointer parts the strips. */
KG.scene('.kh-shred', function (s) {
  var C = KG.C, SW = 12, PITCH = 6, SEG = 10, ROWS = 220, Y0 = 0, n = 0, NODES = 0, strips = [], order = [], rows = [], own = 0;
  var lx, rx, ny, fc, TONE = [C.smoke, C.stone, C.mist];
  /* Code-like rows: blocks with indents, words and blank lines, set in columns. */
  function page() {
    var r = KG.rng(41), cols = Math.max(1, Math.round(s.W / 470)), cw = s.W / cols, c, i; rows = [];
    for (i = 0; i < ROWS; i++) rows.push([]);
    for (c = 0; c < cols; c++) {
      var ind = 0, left = 0, gap = 0;
      for (i = 0; i < ROWS; i++) {
        if (left <= 0) { left = 5 + Math.floor(r() * 16); ind = 0; gap = 1; }
        if (gap) { gap--; continue; }
        var x = c * cw + (c ? 26 : 0) + ind * 20, end = c * cw + cw * (0.34 + 0.64 * Math.pow(r(), 0.6)), first = true;
        while (x < end) { var w = 8 + r() * r() * 92; rows[i].push([x, Math.min(x + w, c * cw + cw - 8), first || r() < 0.2 ? 2 : r() < 0.2 ? 0 : 1]); x += w + 5; first = false; }
        left--; ind = Math.max(0, Math.min(4, ind + (r() < 0.34 ? 1 : r() < 0.45 ? -1 : 0)));
      }
    }
  }
  return {
    live: true, settle: 3000,
    build: function () {
      var r = KG.rng(7), h = s.box('h1'), small = s.small, i, k;
      SW = small ? 9 : 11; PITCH = small ? 5 : 5.5; n = Math.ceil(s.W / SW) + 1;
      Y0 = Math.round(small ? h.y - Math.min(300, h.y * 0.56) : Math.max(220, h.y - 62));
      var right = 0; s.host.querySelectorAll('h1 span').forEach(function (e) { right = Math.max(right, s.box(e).r); });
      page(); strips = []; order = [];
      for (i = 0; i < n; i++) {
        var x = (i + 0.5) * SW, L, far = s.H - Y0 + 90;
        /* Strips end above the headline, then fall away beside it on a parabola. */
        if (small) L = 96 + (h.y - Y0 - 130) * Math.pow(x / s.W, 2) + r() * 22;
        else { var u = KG.clamp((x - right + 60) / (s.W * 0.3), 0, 1); L = 22 + 20 * (x / right) + r() * 14 + far * u * u * (0.82 + 0.3 * r()); }
        /* The part of the code on this strip: from, to; row k starts at at[k]. */
        var ink = [], at = new Int32Array(ROWS + 1), a = i * SW, b = a + SW;
        for (k = 0; k < ROWS; k++) { at[k] = ink.length; for (var q = 0; q < rows[k].length; q++) { var d = rows[k][q]; if (d[1] > a && d[0] < b) ink.push(Math.max(0, d[0] - a) / SW * 2 - 1, Math.min(SW, d[1] - a) / SW * 2 - 1); } }
        at[ROWS] = ink.length;
        strips.push({ x: x, L: L, ph: r() * 6.28, curl: 5 + 13 * r() * r(), tw: (r() < 0.5 ? -1 : 1) * (1.7 + 2.9 * r()), ink: new Float32Array(ink), at: at, z: r(), late: r() });
        order.push(i);
      }
      own = -1;   /* every strip is the same */
      order.sort(function (a, b) { return strips[a].z - strips[b].z; });
      NODES = Math.ceil((s.H - Y0 + 120) / SEG) + 2; lx = new Float32Array(NODES); rx = new Float32Array(NODES); ny = new Float32Array(NODES); fc = new Float32Array(NODES);
    },
    draw: function (g, T, p) {
      var t = T / 1000, slide = KG.ease(T / 1100) * (Y0 + 4) - Y0 - 4, feed = t * 9 + 400, span = ROWS * PITCH, i, j, k, q, y, small = s.small;
      /* The page above the slit. It creeps, so every dash leans a quarter of a
         pixel: level lines would all step from one pixel to the next at once. */
      for (j = 0; j < 3; j++) {
        g.strokeStyle = TONE[j]; g.beginPath();
        for (k = 0; k < ROWS; k++) {
          y = ((k * PITCH + feed) % span) - 60; if (y > Y0) continue; y = y + slide; if (y < -2 || y > Y0 - 2) continue;
          var row = rows[k]; for (q = 0; q < row.length; q++) if (row[q][2] === j) { g.moveTo(row[q][0], y); g.lineTo(row[q][1], y + 0.25); }
        }
        g.stroke();
      }
      /* The strips below it, far ones first. */
      for (var o = 0; o < n; o++) {
        i = order[o]; var S = strips[i], grow = KG.ease((T - 700 - S.late * 500) / 1700), L = S.L * grow; if (L < 4) continue;
        var seen = Math.min(L, s.H - Y0 + 6), m = Math.min(NODES - 1, Math.ceil(seen / SEG)), fly = small ? 0.6 : 1, rock = Math.sin(t * 0.7 + S.ph) * 0.5, sp = Math.sin(S.ph);
        for (j = 0; j <= m; j++) {
          var d = Math.min(L, j * SEG), v = d / 240, v2 = v * Math.sqrt(v), u = d / Math.max(S.L, 120);
          var x = S.x + fly * v2 * (17 * Math.sin(t * 0.55 + S.x * 0.006 - d * 0.005) + 9 * Math.sin(t * 0.9 + S.ph - d * 0.012));
          var th = S.tw * v2 + rock * Math.min(1, v); x += S.curl * Math.min(1.6, v2) * (Math.sin(th + S.ph) - sp);
          y = Y0 + 3 + d;
          if (p.on > 0.002) { var dx = x - p.mx, dy = y - p.my, f = p.on * Math.exp(-dx * dx / 9000 - dy * dy / (dy < 0 ? 9000 : 60000)); x += f * dx * 1.15 * d * d / (d * d + 4900); }
          var c = Math.cos(th), hw = SW * 0.5 * (1 - u * u * u) * c;
          lx[j] = x - hw; rx[j] = x + hw; ny[j] = y; fc[j] = c;
        }
        g.fillStyle = i === own ? C.cream : C.night; g.beginPath(); g.moveTo(lx[0], ny[0]); for (j = 1; j <= m; j++) g.lineTo(lx[j], ny[j]); for (j = m; j >= 0; j--) g.lineTo(rx[j], ny[j]); g.fill();
        g.strokeStyle = i === own ? C.cream : S.z > 0.8 ? C.mist : S.z > 0.4 ? C.stone : C.smoke; g.beginPath(); g.moveTo(lx[0], ny[0]); for (j = 1; j <= m; j++) g.lineTo(lx[j], ny[j]); g.moveTo(rx[0], ny[0]); for (j = 1; j <= m; j++) g.lineTo(rx[j], ny[j]); g.stroke();
        /* The code is still on them, cut to the width of a strip. */
        g.strokeStyle = i === own ? C.night : S.z > 0.4 ? C.mist : C.stone; g.beginPath(); var ink = S.ink, at = S.at, f0 = feed % span, off = f0 - 60 - Y0 + slide;
        for (k = Math.ceil((1 - off) / PITCH); ; k++) {
          d = k * PITCH + off; if (d > seen - 3) break;
          var kk = ((k % ROWS) + ROWS) % ROWS; if (at[kk] === at[kk + 1]) continue;
          j = d / SEG | 0; var e = d / SEG - j; c = fc[j] + (fc[j + 1] - fc[j]) * e; if (c < 0.12) continue;
          var a = lx[j] + (lx[j + 1] - lx[j]) * e, w = (rx[j] + (rx[j + 1] - rx[j]) * e - a) / 2; a += w; if (L - d < 14) w *= (L - d - 3) / 11;
          for (q = at[kk]; q < at[kk + 1]; q += 2) { g.moveTo(a + ink[q] * w, Y0 + 3 + d); g.lineTo(a + ink[q + 1] * w, Y0 + 3.25 + d); }
        }
        g.stroke();
      }
      /* The slit. */
      var cut = KG.inout(T / 900); g.fillStyle = C.night; g.fillRect(0, Y0 - 4, s.W, 9); g.fillStyle = C.cream; g.fillRect(0, Y0, s.W * cut, 1);
    }
  };
});

/* Closing: a lock. Sixteen thick rings, each broken by one slit, stand at
   sixteen angles around the one thing they keep. A straight line comes in and
   stops at the first ring that is shut. The closer the pointer gets to the
   center, the more rings turn their slit to the line; only when all sixteen
   agree does it reach the center. */
KG.scene('.kc-lock', function (s) {
  var C = KG.C, N = 16, rings = [], cx = 0, cy = 0, R0 = 0, GAP = 0, SLIT = 8, LINES = 8, REST = -0.64, last = 0, way = { x: 0, v: 0 }, lamp = { x: 0, v: 0 }, aim = REST, TONE;
  function wrap(a) { return a - 6.283185 * Math.round(a / 6.283185); }
  return {
    settle: 2600,
    build: function () {
      var c = s.box('.kc-copy > :first-child'), small = c.x < s.W * 0.4, k;   /* the copy is below, not beside */
      TONE = [C.cream, C.mist, C.stone, C.smoke, C.rule];
      cx = small ? s.W * 0.42 : s.W * 0.2; cy = small ? c.y * 0.42 : s.H * 0.53; LINES = small ? 5 : 8;
      R0 = small ? 18 : 34; GAP = ((small ? c.y - 28 - cy : c.x - 56 - cx) - R0) / N; SLIT = small ? 4.5 : 9;
      var r = KG.rng(19); if (rings.length) return;
      /* The outer six let the line in; the other ten stand at ten other angles. */
      for (k = 0; k < N; k++) rings.push({ rest: k > 9 ? REST : k === 9 ? REST + 0.5 : 0.9 + k * 2.39996 + (r() - 0.5) * 0.5, a: { x: 0, v: 0 } });
      rings.forEach(function (q) { q.rest = wrap(q.rest); q.a.x = q.rest; });
    },
    draw: function (g, T, p) {
      var now = performance.now(), dt = s.still ? 5 : Math.min(0.05, last ? (now - last) / 1000 : 0.016), k, j, busy = false, dx = p.mx - cx, dy = p.my - cy, dist = Math.hypot(dx, dy); last = now;
      for (k = 0; k < N; k++) {
        var q = rings[k], rk = R0 + (k + 1) * GAP, near = p.on * KG.inout((rk + GAP * 2.2 - dist) / (GAP * 2.6)), spin = (1 - KG.ease((T - 120 - (N - k) * 40) / 1900)) * (k % 2 ? -2.4 : 2.4);
        if (k < 3) near = Math.max(near, p.on * KG.inout((R0 + GAP * 3.4 - dist) / (GAP * 1.6)));
        near = Math.min(1, near * 1.2); var goal = q.rest + spin + p.x * p.on * (k % 2 ? -0.22 : 0.22) * (k > 9 ? 0 : 1), d = wrap(aim - q.a.x); goal = KG.lerp(q.a.x + wrap(goal - q.a.x), q.a.x + d, near);
        if (T < 2300 && near < 0.01) { q.a.v = KG.clamp((goal - q.a.x) / (dt || 0.016), -6, 6); q.a.x = goal; } else KG.follow(q.a, goal, dt, 0.12 + 0.009 * k);
        if (Math.abs(q.a.v) > 0.002 || Math.abs(goal - q.a.x) > 0.0006) busy = true;
      }
      /* The rings, darkest outside, brightest around the center. */
      for (k = N - 1; k >= 0; k--) {
        q = rings[k]; var rin = R0 + k * GAP + GAP * 0.14, rot = R0 + (k + 1) * GAP; if (rin > Math.hypot(Math.max(cx, s.W - cx), Math.max(cy, s.H - cy))) continue;
        g.strokeStyle = TONE[Math.min(4, Math.floor(k / 3.6))]; g.beginPath();
        for (j = 0; j <= LINES; j++) { var v = 1 - j / LINES, r = rot - (rot - rin) * v * v, h = Math.asin(Math.min(0.9, SLIT / r)); g.moveTo(cx + r * Math.cos(q.a.x + h), cy + r * Math.sin(q.a.x + h)); g.arc(cx, cy, r, q.a.x + h, q.a.x + 6.283185 - h); }
        for (j = -1; j < 2; j += 2) { var h1 = Math.asin(Math.min(0.9, SLIT / rin)) * j, h2 = Math.asin(SLIT / rot) * j; g.moveTo(cx + rin * Math.cos(q.a.x + h1), cy + rin * Math.sin(q.a.x + h1)); g.lineTo(cx + rot * Math.cos(q.a.x + h2), cy + rot * Math.sin(q.a.x + h2)); }
        g.stroke();
      }
      /* How far in the line gets. It sees a ring start to close and draws back
         ahead of it, quickly but never in one step. */
      var stop = N; while (stop > 0) { q = rings[stop - 1]; rot = R0 + stop * GAP; if (Math.max(Math.abs(wrap(q.a.x - aim)), Math.abs(wrap(q.a.x + q.a.v * 0.1 - aim))) * rot > SLIT * 0.8) break; stop--; }
      var tip = stop ? R0 + stop * GAP + 5 : 0, far = Math.hypot(s.W, s.H), come = KG.ease((T - 1500) / 900);
      if (!way.x) way.x = far; tip = KG.lerp(far, tip, come); if (s.still) way.x = tip; else { KG.follow(way, tip, dt, way.x < tip ? 0.06 : 0.11); if (Math.abs(way.x - tip) > 0.1) busy = true; }
      var ca = Math.cos(aim), sa = Math.sin(aim);
      g.strokeStyle = C.cream; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + ca * far, cy + sa * far); g.lineTo(cx + ca * way.x, cy + sa * way.x); g.stroke(); g.lineWidth = 1;
      /* What they keep. It shows only to a line that got all the way. */
      var lit = way.x < R0 * 0.8 ? 1 : 0, rd = s.small ? 6 : 10; KG.follow(lamp, lit, dt, 0.09); if (Math.abs(lamp.x - lit) > 0.004) busy = true; else lamp.x = lit;
      g.beginPath(); g.arc(cx, cy, rd, 0, 6.2832); g.fillStyle = C.night; g.fill(); g.strokeStyle = C.cream; g.stroke();
      if (lamp.x > 0.004) { g.fillStyle = C.cream; g.beginPath(); g.arc(cx, cy, (rd + 0.5) * KG.clamp(lamp.x, 0, 1), 0, 6.2832); g.fill(); }
      if (busy && !s.still) s.kick();
    }
  };
});
