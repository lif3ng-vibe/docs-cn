/* SonarQube hero: running is the difference. Forty pendulums hang in a row
   from far above the frame. A few at the left are only looked at, and hang
   dead still. The rest are let go together, each on a string a little shorter
   than the last, so by plain physics they drift out of step and back: a snake,
   a double row, chaos, and after a minute one line again. The pointer pushes
   the running ones as it passes; the still ones do not answer. */
KG.scene('.kh-pendulum', function (s) {
  var C = KG.C, cam = KG.camera(), N = 40, STILL = 5, A = 2.7, TAIL = 12, GAMMA = 80, B = [], S = 1, cx = 0, cy = 0, last = 0, lx = 0, hot = 0, R = 0.13;
  var YAW = 0.42, HIGH = 4.4, DIST = 14, o;
  /* The camera looks level from above the row, so a string at rest is plumb on
     screen. The nearest bob keeps its height when the camera moves. */
  function look(x, y) { cam.set(YAW + x, 0, DIST, S, cx, 0, HIGH + y); o = cam.at(B.length ? B[0].x : 0, 0, 0); cam.cy = cy - o[1]; }
  /* The bob of b when it is z away from rest, on a true circle. */
  function up(b, z) { return b.L - Math.sqrt(Math.max(0, b.L * b.L - z * z)); }
  return {
    live: true, settle: 3700,
    build: function () {
      var h = s.box('h1'), f = s.box('.kh-foot'), i, j, b, lo, hi, m, x, d = 0, w, need = 1e9, lim;
      B = [];
      N = s.small ? 22 : 40; STILL = s.small ? 4 : 5; S = s.small ? s.W * 0.13 : s.W * 0.07; cx = s.W * 0.5; cy = 0; HIGH = 4.4 * KG.clamp(Math.min(h.y, f.y) / Math.max(480, S * 4.76), 0.45, 1); look(0, 0);
      var x0 = s.small ? 14 : s.W * 0.024, x1 = s.W * (s.small ? 1.02 : 1.015), gap = [], sum = 0;
      for (i = 0; i < N - 1; i++) { gap.push(KG.lerp(1.5, 0.5, i / (N - 2))); sum += gap[i]; }
      for (i = 0, x = x0; i < N; i++) {
        /* Spaced on screen from wide and near to narrow and far. */
        for (j = 0, lo = -30, hi = 60; j < 40; j++) { m = (lo + hi) / 2; o = cam.at(m, 0, 0); if (o[2] > 0.5 && o[0] < x) lo = m; else if (o[2] <= 0.5) lo = m; else hi = m; }
        b = { x: lo, run: i >= STILL, e: 0, v: 0, w: 6.2832 * (22 + N - 1 - i) / GAMMA, L: 0, sx: x, d: 0 };
        b.L = 260 / (b.w * b.w); o = cam.at(lo, 0, 0); b.d = o[2]; d = Math.max(d, o[2]);
        /* Nothing may swing down into the copy. */
        o = cam.at(b.x, up(b, A), A); lim = o[0] > f.x - 30 && f.y < h.y ? f.y : h.y; need = Math.min(need, lim - 26 - S * DIST * R / o[2] - o[1]);
        B.push(b); x += gap[i] * (x1 - x0) / sum;
      }
      o = cam.at(B[0].x, 0, 0); cy = need + o[1]; look(0, 0);
      B.forEach(function (b) { b.top = (cam.at(b.x, 0, 0)[1] + 60) * b.d / (S * DIST); }); hot = -1;   /* no single string stands out */
    },
    draw: function (g, T, p) {
      var t = Math.max(0, (T - 700) / 1000), dt = KG.clamp((T - last) / 1000, 0, 0.05), i, k, b, z, y, r, x, vx = dt ? (p.mx - lx) / dt : 0, fall, u;
      last = T; lx = p.mx; look(0.07 * p.x, 0.5 * p.y);
      fall = (1 - KG.ease(T / 700)) * 5;
      for (i = STILL; i < N; i++) {
        b = B[i]; u = 1 - Math.abs(b.sx - p.mx) / (s.W * 0.07);
        if (dt) { b.v += (u > 0 ? KG.clamp(vx * 0.05, -50, 50) * u * p.on : 0) * dt - (b.w * b.w * b.e + 0.9 * b.v) * dt; b.e += b.v * dt; b.e = KG.clamp(b.e, -2, 2); }
      }
      /* A push puts a pendulum ahead or behind, and it works its way back. */
      function at(b, t) { return b.run ? A * Math.cos(b.w * t + b.e) : 0; }
      function line(b, z) {
        y = up(b, z); r = Math.min(1, b.top / b.L); o = cam.at(b.x, y + (b.L - y) * r + fall, z * (1 - r)); g.moveTo(o[0], o[1]); o = cam.at(b.x, y + fall, z); g.lineTo(o[0], o[1]);
      }
      /* Where each string has just been, oldest darkest. */
      for (k = TAIL; k > 0; k--) {
        if (t <= 0) break; g.strokeStyle = k > TAIL * 0.55 ? C.graphite : C.rule; g.beginPath();
        for (i = STILL; i < N; i++) line(B[i], at(B[i], Math.max(0, t - k * 0.05)));
        g.stroke();
      }
      for (i = N - 1; i >= 0; i--) {
        b = B[i]; u = b.d / DIST; g.strokeStyle = i === hot ? C.cream : !b.run ? C.stone : u > 1.25 ? C.smoke : u > 0.95 ? C.stone : C.mist;
        g.lineWidth = i === hot ? (s.small ? 2 : 3) : 1; g.beginPath(); line(b, at(b, t)); g.stroke(); g.lineWidth = 1;
        x = o[0]; y = o[1]; r = S * DIST * R / o[2]; g.beginPath(); g.arc(x, y, r, 0, 6.2832);
        if (!b.run) { g.fillStyle = C.night; g.fill(); g.strokeStyle = C.mist; g.stroke(); continue; }
        g.fillStyle = i === hot ? C.cream : u > 1.25 ? C.stone : u > 0.95 ? C.mist : C.cream; g.fill();
      }
    }
  };
});

/* SonarQube closing: run it and hear it. The strings of one instrument, cut
   like a harp: each is shorter than the one above until they run out, so their
   ends draw a parabola and the words stand in the open under it. A string says
   nothing until something touches it. One is pulled and let go as you arrive:
   a true plucked string, drawn as a run of exposures of one full swing, with
   the high notes dying first. The strings beside it pick up the sound and
   answer, the near ones most. The pointer plucks any of them. */
KG.scene('.kc-strings', function (s) {
  var C = KG.C, M = 16, PTS = 120, ST = [], SIN = new Float32Array(M * (PTS + 1)), cf = new Float32Array(M), size = new Float32Array(M), ys = new Float32Array(PTS + 1), home = 0, long = 0, last = 0, AT = 0.3, PULL = 90, SLIP = 24, LO = new Float32Array(PTS + 1), HI = new Float32Array(PTS + 1), RUN = [];
  var ptr = { on: false, x: 0, y: 0 }, fx = { x: 0, v: 0 }, fy = { x: 0, v: 0 }, py = 0, MW = 6.2832 * 0.42, HUM = [1, 0.34, 0.2], i, n;
  /* A string brightens with how hard it sounds, in steps too small to see. */
  var STEPS = 14, tone = []; for (i = 0; i <= STEPS; i++) tone.push(i < STEPS / 2 ? mix(C.smoke, C.stone, i / STEPS * 2) : mix(C.stone, C.cream, i / STEPS * 2 - 1));
  function mix(a, b, t) { return 'rgb(' + [1, 3, 5].map(function (k) { return Math.round(KG.lerp(parseInt(a.substr(k, 2), 16), parseInt(b.substr(k, 2), 16), t)); }) + ')'; }
  for (n = 0; n < M; n++) for (i = 0; i <= PTS; i++) SIN[n * (PTS + 1) + i] = Math.sin((n + 1) * Math.PI * i / PTS);
  /* A string held at part b of its length, as a sum of its notes. */
  function tri(n, b) { n++; return 2 / (n * n * Math.PI * Math.PI * b * (1 - b)) * Math.sin(n * Math.PI * b); }
  /* How far apart points may be before a curve of notes this loud would show
     it, and the curve itself. Notes too soft to see are left out. */
  function grain() { var g = 6, n; for (n = 0; n < M; n++) if (size[n] > 0.03) g = Math.min(g, 38 / (n + 1) * Math.sqrt(0.6 / size[n])); return g >= 6 ? 6 : g >= 4 ? 4 : g >= 3 ? 3 : g >= 2 ? 2 : 1; }
  function shape(st) { var i, n, c, k; for (i = 0; i <= PTS; i += st) ys[i] = 0; for (n = 0; n < M; n++) if (size[n] > 0.03) { c = cf[n]; k = n * (PTS + 1); for (i = 0; i <= PTS; i += st) ys[i] += c * SIN[k + i]; } }
  function path(g, y, len, st) { var d = len / PTS, i; g.moveTo(0, y + ys[0]); for (i = st; i <= PTS; i += st) g.lineTo(i * d, y + ys[i]); }
  function grow(q, T) { return KG.ease((T - q.d * 1.1) / 900); }
  if (!s.still) {
    s.listen(s.host, 'pointermove', function (e) {
      if (e.pointerType === 'touch') return; var r = s.host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!ptr.on) { fx.x = x; fy.x = py = y; fx.v = fy.v = 0; } ptr.on = true; ptr.x = x; ptr.y = y;
    });
    s.listen(s.host, 'pointerleave', function () { ptr.on = false; });
  }
  return {
    live: true, settle: 3000,
    build: function () {
      var gap = s.small ? 9 : 13, h = s.box('.kc-copy > h2'), beside = h.x > s.W * 0.3, open = h.y - (s.small ? 30 : 50), low = open, y, q, d, len; ST = [];
      PULL = s.small ? 92 : Math.min(190, open * 0.4); home = open * (beside ? 0.5 : 0.44); long = s.W * 0.95;
      /* The ends lie on a parabola from the pulled string down to the left edge.
         Beside the words it may go on down, as long as it has passed them by then. */
      if (beside) low = Math.min(s.H * 0.86, home + (open - home) / Math.pow(1 - (h.x - 70) / long, 2));
      for (y = home - Math.floor((home - 18) / gap) * gap; y < low; y += y < home ? gap : gap * (1 - 0.35 * (y - home) / (low - home))) {
        d = Math.abs(y - home); len = y < home ? s.W * 1.06 : long * (1 - Math.sqrt(d / (low - home))); if (d < 1 || len < 14) continue;
        q = { y: y, len: len, a: new Float32Array(M), b: new Float32Array(M), held: 0, hx: 0, hy: 0, age: 9, on: false, d: d }; ST.push(q);
        q.w = MW * Math.min(5, Math.pow(long / q.len, 0.7)); q.amp = ((s.small ? 2 : 2.8) + (s.small ? 4.4 : 8) * Math.exp(-d / (low * 0.3))) * Math.min(1, len / 160); q.ph = ST.length * 0.55;
      }
    },
    draw: function (g, T, p) {
      var dt = KG.clamp((T - last) / 1000, 0, 0.05), sec = T / 1000, t, k, n, q, u, h, e, i, S, K, span, amp, hum, x, y, ang, st; last = T;
      var old = new Path2D(), mid = new Path2D(), live = [], reach = KG.ease(T / 900);
      if (ptr.on && dt) { KG.follow(fx, ptr.x, dt, 0.07); KG.follow(fy, ptr.y, dt, 0.07); }
      x = fx.x; y = fy.x;
      for (k = 0; k < ST.length; k++) {
        q = ST[k]; amp = 0; q.age += dt;
        /* Each is drawn out to its own length, the near ones first. */
        if (T < 1450) { u = grow(q, T); if (u > 0) { mid.moveTo(0, q.y); mid.lineTo(q.len * u, q.y); } continue; }
        /* The pointer takes the string with it until it slips off. */
        if (ptr.on && !q.held && T > 1450 && (py - q.y) * (y - q.y) < 0 && x > 12 && x < Math.min(q.len, s.W) - 12) q.held = y > q.y ? 1 : -1;
        if (q.held) {
          h = y - q.y; u = KG.clamp(x / q.len, 0.02, 0.98);
          if (ptr.on && h * q.held > 0 && Math.abs(h) < SLIP) { q.hx = u; q.hy = h; }
          else { if (h * q.held > 0) { h = KG.clamp(h, -SLIP, SLIP); for (n = 0; n < M; n++) q.a[n] += h * tri(n, u); q.age = 0; q.on = true; } q.held = 0; }
        }
        for (n = 0; n < M; n++) {
          if (q.on) {
            ang = q.w * 1.6 * (n + 1) * dt; e = Math.exp(-dt * (0.42 + 0.1 * n * n) * (q.held ? 8 : 1)); h = Math.cos(ang); S = Math.sin(ang);
            u = (q.a[n] * h + q.b[n] * S) * e; q.b[n] = (q.b[n] * h - q.a[n] * S) * e; q.a[n] = u; u = Math.abs(u) + Math.abs(q.b[n]);
          } else u = 0;
          size[n] = u + (q.held ? Math.abs(q.hy * tri(n, q.hx)) : 0); amp += u;
        }
        if (q.on && amp < 0.05 && !q.held) { q.on = false; q.a.fill(0); q.b.fill(0); }
        /* What it answers to the one that plays: it comes in later the further away it is. */
        hum = q.amp * KG.inout((T - 1500 - q.d * 2.6) / 1300) * (0.78 + 0.22 * Math.sin(sec * 0.7 - q.d * 0.03)); for (n = 0; n < 3; n++) size[n] += hum * HUM[n];
        K = amp > 2 ? 8 : 5; st = grain();
        for (i = K; i >= 0; i--) {
          h = i / K; e = h * (1 - 0.3 * (1 - h)); span = e * Math.min(6.2832 / q.w, Math.max(0, sec - 1.5));
          for (n = 0; n < M; n++) if (size[n] > 0.03) {
            cf[n] = n < 3 ? hum * HUM[n] * Math.cos(q.w * (n + 1) * (sec - span) + q.ph * (n + 1)) : 0;
            if (q.on) { ang = q.w * 1.6 * (n + 1) * Math.min(q.age, e * 3.1416 / q.w); cf[n] += q.a[n] * Math.cos(ang) - q.b[n] * Math.sin(ang); } if (q.held) cf[n] += q.hy * tri(n, q.hx);
          }
          u = i ? 0 : Math.round(KG.clamp((amp + hum * 0.9 + (q.held ? Math.abs(q.hy) : 0)) / 11 + 0.12, 0, 1) * STEPS);
          shape(st); path(i > K * 0.5 ? old : i ? mid : live[u] = live[u] || new Path2D(), q.y, q.len, st);
        }
      }
      py = y; g.lineJoin = 'bevel';
      g.strokeStyle = C.graphite; g.stroke(old); g.strokeStyle = T < 1450 ? tone[2] : C.rule; g.stroke(mid); for (i = 0; i <= STEPS; i++) if (live[i]) { g.strokeStyle = tone[i]; g.stroke(live[i]); }
      g.fillStyle = C.stone; g.beginPath(); for (k = 0; k < ST.length; k++) { q = ST[k]; if (q.len < s.W + 4) { e = (s.small ? 1.6 : 2) * KG.ease((T - 900 - q.d * 1.1) / 300); if (e > 0) { g.moveTo(q.len + e, q.y); g.arc(q.len, q.y, e, 0, 6.2832); } } } g.fill();
      /* The one that plays itself: pulled, let go, and left humming. */
      t = (T - 1440) / 1000; u = KG.inout((T - 650) / 800); K = s.small ? 24 : 44; LO.fill(0); HI.fill(0); span = KG.clamp(t, 0, 6.2832 / MW); e = Math.max(0, t - span);
      for (n = 0; n < M; n++) { h = n === 0 ? 0.62 : n === 1 ? 0.6 : n === 2 ? 0.5 : n === 4 ? 0.3 : 0; size[n] = Math.abs(PULL * tri(n, AT) * u * (h + (1 - h) * Math.exp(-e * (0.25 + 0.05 * n * n)))); }
      st = grain();
      /* The trail runs back over one whole swing, close set near the string and
         wider further back. Set evenly, the lines of the way down and the way up
         would all meet at the same instant and the whole fan would shimmer. */
      for (i = t > 0 ? K : 0; i >= 0; i--) {
        h = i / K; e = Math.max(0, t - span * h * (1 - 0.3 * (1 - h)));
        for (n = 0; n < M; n++) if (size[n] > 0.03) {
          h = n === 0 ? 0.62 : n === 1 ? 0.6 : n === 2 ? 0.5 : n === 4 ? 0.3 : 0;
          cf[n] = -PULL * tri(n, AT) * u * (h + (1 - h) * Math.exp(-e * (0.25 + 0.05 * n * n))) * Math.cos(MW * (n + 1) * e);
        }
        shape(st); for (n = 0; n <= PTS; n += st) { if (ys[n] < LO[n]) LO[n] = ys[n]; if (ys[n] > HI[n]) HI[n] = ys[n]; }
        (RUN[i] = RUN[i] || new Float32Array(PTS + 1)).set(ys);
      }
      /* It is in front: everything it sweeps through hides the strings behind. */
      S = long / PTS; g.fillStyle = C.night; g.beginPath(); for (n = 0; n <= PTS; n += st) g.lineTo(n * S, home + LO[n]); for (n = PTS; n >= 0; n -= st) g.lineTo(n * S, home + HI[n]); g.fill();
      g.save(); if (reach < 1) { g.beginPath(); g.rect(0, 0, long * reach, s.H); g.clip(); }
      for (i = t > 0 ? K : 0; i >= 0; i--) {
        ys.set(RUN[i]); g.strokeStyle = i > K * 0.75 ? C.rule : i > K * 0.45 ? C.smoke : i ? C.stone : C.cream; g.lineWidth = 1; g.beginPath(); path(g, home, long, st); g.stroke();
      }
      g.restore();
      g.fillStyle = C.cream; g.beginPath(); g.arc(long, home, (s.small ? 1.6 : 2) * KG.ease((T - 850) / 300), 0, 6.2832); g.fill();
    }
  };
});
