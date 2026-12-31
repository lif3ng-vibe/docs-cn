/* Contact hero: two people talking. One ripple leaves a fixed point, ours, and
   a second leaves yours. Each carries only so far: its rings thin as they
   travel, and the last one is the rim. Neither says anything alone; where the
   two cross, both speak up and a pattern appears between them. Their reach is
   measured so that the water in front of the word stays still. Move the
   pointer and you are the second point. */
KG.scene('.kh-two', function (s) {
  var C = KG.C, GAP = 13, CLEAR = 40, CAP = 0, us = [0, 0, 0], you = [0, 0, 0], words = [];
  /* How far a point is from the nearest word. */
  function room(x, y) { var d = 1e9; words.forEach(function (b) { d = Math.min(d, Math.hypot(Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b))); }); return d; }
  function reach(x, y) { return KG.clamp(room(x, y) - CLEAR, 0, CAP); }
  function rings(g, x, y, ph, R, weight, turn) {
    for (var k = 0, r = (ph + 0.6) * GAP, a; r < R; r += GAP, k++) {
      /* The newest ring comes up from nothing, the oldest thins out to nothing. */
      if (turn !== undefined && (k - turn) % 9) continue;
      a = Math.min(1, k + ph, (R - r) / (GAP * 1.5)); g.globalAlpha = a; g.lineWidth = weight * (1 - 0.5 * r / R);
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke();
    }
    g.globalAlpha = 1;
  }
  return {
    live: true, settle: 2600,
    build: function () {
      var h = s.box('h1'), q = s.box('.kh-sub'), W = s.W, H = s.H; h.y += h.h * 0.1; words = [h, q];
      GAP = s.small ? 10 : 13; CLEAR = s.small ? 26 : 44; CAP = s.small ? W * 0.8 : Math.max(H * 0.86, W * 0.3);
      us = s.small ? [W * 0.74, H * 0.36] : [KG.lerp(h.r, W, 0.6), H * 0.4]; you = s.small ? [W * 0.2, H * 0.12] : [KG.lerp(h.x, h.r, 1.04), H * 0.1];
      us[2] = reach(us[0], us[1]); you[2] = reach(you[0], you[1]);
    },
    draw: function (g, T, p) {
      var a = KG.ease(T / 1600), b = KG.ease((T - 500) / 1600), ph = (T / 2600) % 1;
      /* Nothing until p.on passes 0.02: below that the runtime may move the
         pointer's place in one step. Over the words you go back to your place. */
      var on = Math.pow(KG.clamp((p.on - 0.02) / 0.98, 0, 1), 1.5) * KG.inout((room(p.mx, p.my) - CLEAR) / 170), x = KG.lerp(you[0], p.mx, on), y = KG.lerp(you[1], p.my, on);
      var R = us[2] * a, Q = reach(x, y) * b;
      g.strokeStyle = C.smoke; rings(g, x, y, ph, Q, 1.2); g.strokeStyle = C.stone; rings(g, us[0], us[1], ph, R, 1.2);
      if (Q > 0) {                                        /* where they meet */
        g.save(); g.beginPath(); g.arc(x, y, Q, 0, 6.2832); g.clip(); g.beginPath(); g.arc(us[0], us[1], R, 0, 6.2832); g.clip();
        g.strokeStyle = C.cream; rings(g, x, y, ph, Q, 1.2); rings(g, us[0], us[1], ph, R, 1.2); g.restore();
      }
      /* The two points: both open rings, the same weight. */
      if (b > 0) { g.fillStyle = C.night; g.strokeStyle = C.cream; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, (s.small ? 6 : 9) * Math.min(1, b * 4), 0, 6.2832); g.fill(); g.stroke(); }
      g.fillStyle = C.night; g.strokeStyle = C.cream; g.lineWidth = 1.2; g.beginPath(); g.arc(us[0], us[1], (s.small ? 6 : 9) * Math.min(1, a * 4), 0, 6.2832); g.fill(); g.stroke();
    }
  };
});

/* Contact, closing: thirty minutes, one slab each. A touch at the far end runs
   through all of them: each slab falls until its edge meets the next one,
   hands its speed over and leans there, as real ones do. Then they stand up
   again in the same order. The last minute is the solid one. Push any slab
   with the pointer and it goes from there. */
KG.scene('.kc-domino', function (s) {
  var C = KG.C, N = 30, cam = KG.camera(), th = new Float64Array(N), om = new Float64Array(N), was = new Float64Array(N), sh = new Float64Array(N), up = new Uint8Array(N), rest = new Float64Array(N);
  var px = [], pz = [], ux = [], uz = [], D = 0.1, WD = 0.72, PITCH = 0.4, SKID = 0, TILT = 0, GR = 60, F = 1200, EY = 2.7, HZ = 10, CX = 0, sim = 0, next = 0, riseAt = 0, phase = 'rise', hit = [0, 0], order = [], Q = new Float64Array(16), mid = [];
  function lim(a, g) { return a + Math.asin(KG.clamp((PITCH + (g || 0)) * Math.cos(a) - D, -1, 1)); }
  /* Nothing stops the last one, so it skids on a little as it lands. */
  function skid(i, a) { return i === N - 1 ? SKID * KG.inout(a / 1.5708) : 0; }
  function dlim(a) { var q = PITCH * Math.cos(a) - D; return Math.max(0.05, 1 - PITCH * Math.sin(a) / Math.sqrt(1 - q * q)); }
  function push(k, v) { om[k] = Math.max(om[k], v * (TILT ? 2 : 1)); up[k] = 0; phase = 'fall'; }
  function step(dt, t) {
    var i, busy = false, w;
    for (i = 0; i < N; i++) {
      if (up[i]) { var o = { x: th[i], v: om[i] }; KG.follow(o, 0, dt, 0.3); th[i] = Math.max(0, o.x); om[i] = o.v; if (th[i] < 0.0005 && Math.abs(om[i]) < 0.002) { th[i] = om[i] = 0; up[i] = 0; } if (th[i] > 0.02) busy = true; continue; }
      if (th[i] || om[i]) { om[i] += GR * Math.sin(th[i] - D) * dt; th[i] += om[i] * dt; if (th[i] <= 0) { th[i] = 0; om[i] = 0; } else if (Math.abs(om[i]) > 0.02) busy = true; }
    }
    for (i = 0; i < N - 1; i++) if (!up[i] && th[i] > lim(th[i + 1], skid(i + 1, th[i + 1]))) {
      w = dlim(th[i + 1]);
      if (om[i] > om[i + 1] * w) { var J = (om[i] - om[i + 1] * w) / (1 + w * w); om[i] -= J; om[i + 1] += J * w; up[i + 1] = 0; }
    }
    if (th[N - 1] > Math.PI / 2) { th[N - 1] = Math.PI / 2; om[N - 1] = 0; }
    for (i = N - 2; i >= 0; i--) { w = lim(th[i + 1], skid(i + 1, th[i + 1])); if (th[i] > w) { th[i] = w; if (om[i] > 0) om[i] = Math.min(om[i], om[i + 1] * dlim(th[i + 1])); } }
    if (phase === 'fall' && !busy && th[N - 1] > 1.5) { phase = 'down'; riseAt = t + 1500; }
    if (phase === 'down' && t > riseAt) phase = 'rise';
    if (phase === 'rise') {
      for (i = 0; i < N; i++) if (t > riseAt + i * 52 && th[i] > 0 && !up[i]) { up[i] = 1; om[i] = 0; }
      if (t > riseAt + N * 52 && !busy) { phase = 'stand'; next = t + 1100; }
    }
    if (phase === 'stand' && t > next) push(0, 3);
  }
  function corner(i, f, w, h, out, n) {   /* f along the path from the front edge, h up the slab */
    var c = Math.cos(sh[i]), q = Math.sin(sh[i]), a = f * c + h * q + skid(i, sh[i]), y = h * c - f * q, o = cam.at(px[i] + ux[i] * a - uz[i] * w, y, pz[i] + uz[i] * a + ux[i] * w);
    out[n * 2] = o[0]; out[n * 2 + 1] = o[1];
  }
  /* Where a point on the screen lands on the ground, for a camera tipped by TILT. */
  function land(x, y) {
    var c = Math.cos(TILT), q = Math.sin(TILT), v = (HZ - y) / F, t = 20 * q / (q - v * c); return [t * (x - CX) / F, 20 * c - t * (q * v + c)];
  }
  function build() {
    /* One sweep, set out on the screen and laid on the ground: from far off
       on the right, out past the edge, and round into the foreground. */
    var W = s.W, H = s.H, n = 900, L, X, Z, i, t, j = 0, q;
    if (s.small) {
      q = [0.06, 0.519, 1.5, 0.502, 1.0, 0.678, 0.42, 0.767]; L = [0]; X = []; Z = []; D = 0.1; WD = 0.72; SKID = TILT = 0; GR = 60; F = 640; HZ = H * 0.348; EY = 2.9; CX = W * 0.5;
      for (i = 0; i <= n; i++) {
        t = i / n; var a0 = (1 - t) * (1 - t) * (1 - t), a1 = 3 * t * (1 - t) * (1 - t), a2 = 3 * t * t * (1 - t), a3 = t * t * t;
        var sx = (a0 * q[0] + a1 * q[2] + a2 * q[4] + a3 * q[6]) * W, sy = (a0 * q[1] + a1 * q[3] + a2 * q[5] + a3 * q[7]) * H, dp = F * EY / (sy - HZ);
        X.push((sx - CX) * dp / F); Z.push(9 - dp); if (i) L.push(L[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]));
      }
    } else {
      /* A long lens from well back and above. The slabs keep real proportions
         and an even gap, and their size is whatever makes thirty fill the run. */
      D = 0.17; WD = 0.5; SKID = 0.36; GR = 150; TILT = 0.56; CX = W * 0.6; HZ = H * 0.45; var lo, hi, k, v = KG.clamp((1000 - W) / 250, 0, 1), btn = s.box('.p2-cta-row a'), Y0 = (W * 0.085 + 60) / H + 0.075, E = 0.26, pass;
      /* The whole run stands clear of the header and the footer. The last slab
         stands under the button, or beside it where there is no room under. */
      for (pass = 0; pass < 2; pass++) {
      q = [[0.56, 0.23], [0.75, 0.285], [0.93, 0.35], [1.035, 0.55], [0.935, 0.79], [0.78, 0.945], [0.61, 1.01], [0.465 + v * 0.05, 0.955], [0.36 + v * 0.1, 0.88 + v * 0.025], [0.26 + v * 0.11, 0.855 - v * 0.01], [0.155 + v * 0.1, 0.97]];
      q.forEach(function (o, k) { if (k > 2) o[0] = E + (o[0] - 0.26) * (1.035 - E) / 0.775; o[1] = Y0 + (o[1] - 0.23) * (0.862 - Y0) / 0.78; });
      for (lo = 20, hi = 900, k = 0; k < 17; k++) {
        F = (lo + hi) / 2 * 20; L = [0]; X = []; Z = [];
        for (i = 0; i <= n; i++) {
          t = i / n * (q.length - 3); j = Math.min(q.length - 4, Math.floor(t)); t -= j; var o = [0, 1].map(function (c) { var A = q[j][c], B = q[j + 1][c], G = q[j + 2][c], E = q[j + 3][c]; return B + 0.5 * t * (G - A + t * (2 * A - 5 * B + 4 * G - E + t * (3 * (B - G) + E - A))); });
          o = land(o[0] * W, o[1] * H); X.push(o[0]); Z.push(o[1]); if (i) L.push(L[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]));
        }
        if (L[n] / (N - 1) > 0.345) lo = F / 20; else hi = F / 20;
      }
      if (q[9][1] * H - F * 0.051 > btn.b + 20 || (q[9][0] - 0.045) * W > btn.r + 20) break;
      E = Math.max(0.335, (btn.r + 40) / W + 0.04);
      }
      j = 0;
    }
    PITCH = L[n] / (N - 1);
    for (i = 0; i < N; i++) { var want = i * PITCH; while (L[j] < want - 1e-6 && j < n) j++; var a = Math.max(0, j - 4), b = Math.min(n, j + 4), l = Math.hypot(X[b] - X[a], Z[b] - Z[a]); px[i] = X[j]; pz[i] = Z[j]; ux[i] = (X[b] - X[a]) / l; uz[i] = (Z[b] - Z[a]) / l; order[i] = i; }
    rest[N - 1] = Math.PI / 2; for (i = N - 2; i >= 0; i--) rest[i] = lim(rest[i + 1], i === N - 2 ? SKID : 0);
    look(0, 0); var e = cam.eye; order.sort(function (a, b) { return Math.hypot(px[b] - e[0], pz[b] - e[2]) - Math.hypot(px[a] - e[0], pz[a] - e[2]); });
  }
  /* On a phone the horizon sits over the frame and the view is level. */
  function look(x, y) { if (TILT) cam.set(x * 0.04, TILT + y * 0.008, 20, F / 20, CX, HZ, 0); else cam.set(x * 0.05, y * 0.015, 9, F / 9, CX, HZ, EY); }
  /* Back to front along the run: a slab goes under its neighbour whenever we
     are looking at the side that the neighbour leans on. */
  function sort() {
    for (var i = 0, j, k = 0, m; i < N; i = j + 1) {
      for (j = i; j < N - 1; j++) { m = Math.cos(sh[j]); if ((cam.eye[0] - px[j]) * ux[j] * m + (cam.eye[2] - pz[j]) * uz[j] * m - cam.eye[1] * Math.sin(sh[j]) > 0) break; }
      for (m = j; m >= i; m--) order[k++] = m;
    }
  }
  function face(g, a, b, c, d, fill, line) {
    var ax = Q[a * 2], ay = Q[a * 2 + 1], cr = (Q[b * 2] - ax) * (Q[c * 2 + 1] - ay) - (Q[b * 2 + 1] - ay) * (Q[c * 2] - ax); if (cr <= 0) return false;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(Q[b * 2], Q[b * 2 + 1]); g.lineTo(Q[c * 2], Q[c * 2 + 1]); g.lineTo(Q[d * 2], Q[d * 2 + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.stroke(); return true;
  }
  function rules(g, a, b, c, d, line, n) {
    g.strokeStyle = line; g.beginPath();
    for (var k = 1; k < n; k++) { var t = k / n; g.moveTo(Q[a * 2] + (Q[b * 2] - Q[a * 2]) * t, Q[a * 2 + 1] + (Q[b * 2 + 1] - Q[a * 2 + 1]) * t); g.lineTo(Q[d * 2] + (Q[c * 2] - Q[d * 2]) * t, Q[d * 2 + 1] + (Q[c * 2 + 1] - Q[d * 2 + 1]) * t); } g.stroke();
  }
  /* The line across the middle of a domino. */
  function halve(g, a, b, c, d, line) { g.strokeStyle = line; g.beginPath(); g.moveTo((Q[a * 2] + Q[d * 2]) / 2, (Q[a * 2 + 1] + Q[d * 2 + 1]) / 2); g.lineTo((Q[b * 2] + Q[c * 2]) / 2, (Q[b * 2 + 1] + Q[c * 2 + 1]) / 2); g.stroke(); }
  return {
    live: true, settle: 3000,
    build: function () { build(); if (!sim) for (var i = 0; i < N; i++) th[i] = was[i] = rest[i]; mid.length = 0; },
    draw: function (g, T, p) {
      var i, k, n;
      if (!s.still) { if (T < sim) { sim = 0; for (i = 0; i < N; i++) { th[i] = was[i] = rest[i]; om[i] = up[i] = 0; } phase = 'rise'; riseAt = 0; } n = Math.min(60, Math.floor((T - sim) * 0.24)); for (k = 0; k < n; k++) { was.set(th); sim += 1 / 0.24; step(1 / 240, sim); } if (T - sim > 300) sim = T; }
      /* Shown part way between the last two steps, so it runs evenly at any frame rate. */
      var part = s.still ? 1 : KG.clamp((T - sim) * 0.24, 0, 1); for (i = 0; i < N; i++) sh[i] = was[i] + (th[i] - was[i]) * part;
      look(p.x * p.on, p.y * p.on);
      /* The pointer pushes the standing slab it runs into. */
      if (p.on > 0.6 && T > 2600 && Math.hypot(p.mx - hit[0], p.my - hit[1]) > 14) for (i = N - 1; i >= 0; i--) {
        var o = cam.at(px[i], 0.5, pz[i]), r = cam.o[2]; if (Math.hypot(p.mx - o[0], (p.my - o[1]) * 0.6) < 0.36 * F / r) { if (th[i] < 0.02) push(i, 3.4); hit = [p.mx, p.my]; break; }
      }
      if (TILT) sort();
      for (k = 0; k < N; k++) {
        i = order[k]; var z = F / Math.hypot(px[i] - cam.eye[0], pz[i] - cam.eye[2]) / s.H, near = TILT ? (pz[i] > 1.2 ? 3 : pz[i] > -0.6 ? 2 : 1) : z > 0.25 ? 3 : z > 0.17 ? 2 : z > 0.115 ? 1 : 0;
        var edge = [C.smoke, C.stone, C.mist, C.cream][near], fine = [C.rule, C.smoke, C.smoke, C.stone][near], last = i === N - 1, ruled = [6, 8, 10, 14][near], body = last ? C.cream : C.night; if (last) edge = C.night;
        corner(i, 0, -WD / 2, 0, Q, 0); corner(i, 0, WD / 2, 0, Q, 1); corner(i, 0, WD / 2, 1, Q, 2); corner(i, 0, -WD / 2, 1, Q, 3);
        corner(i, -D, -WD / 2, 0, Q, 4); corner(i, -D, WD / 2, 0, Q, 5); corner(i, -D, WD / 2, 1, Q, 6); corner(i, -D, -WD / 2, 1, Q, 7);
        if (face(g, 0, 1, 2, 3, body, edge)) { if (!last) rules(g, 0, 1, 2, 3, fine, ruled); if (TILT) halve(g, 0, 1, 2, 3, edge); }
        if (face(g, 5, 4, 7, 6, body, edge)) { if (!last) rules(g, 5, 4, 7, 6, fine, ruled); if (TILT) halve(g, 5, 4, 7, 6, edge); }
        face(g, 1, 5, 6, 2, body, edge); face(g, 4, 0, 3, 7, body, edge); face(g, 3, 2, 6, 7, body, edge);
      }
    }
  };
});
