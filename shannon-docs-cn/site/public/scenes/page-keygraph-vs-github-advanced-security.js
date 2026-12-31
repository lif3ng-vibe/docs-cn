/* The GitHub Advanced Security comparison's own drawings, between the hero and
   the closing. Black and white, hairlines, every one built around where its
   words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  /* How far down and how far right a piece of the copy's ink really goes. */
  function ink(s, el) { el = s.host.querySelector(el); var r = document.createRange(), o = s.host.getBoundingClientRect(), b; r.selectNodeContents(el); b = r.getBoundingClientRect(); return { x: b.left - o.left, r: b.right - o.left, y: b.top - o.top, b: b.bottom - o.top }; }

  /* 1. The city at night. Every window is a short hairline. First only
     GitHub's tower has its lights on. Then the light moves on, floor by floor,
     to the other hosts and to the running app, and the whole city stays lit. */
  KG.scene('.sx-reach', function (s) {
    var W, y0, sm, TW, RY, X, L, n, batch, names, side, hot = [0, 0], git, was = 0, WALL, MAST, TONE = [C.smoke, C.stone, C.mist, C.cream];
    /* How wide a tower is at height v, as two sides around its middle. */
    var ROOF = {
      flat: function (t, v) { return 1; },
      step: function (t, v) { var u = v / t.h; return u > 0.93 ? 0.34 : u > 0.82 ? 0.62 : 1; },
      tall: function (t, v) { var u = v / t.h; return u > 0.96 ? 0.2 : u > 0.89 ? 0.4 : u > 0.74 ? 0.64 : u > 0.5 ? 0.82 : 1; },
      pyr: function (t, v) { var d = (t.h - v) / (t.w * 0.5); return d < 1 ? d : 1; },
      dome: function (t, v) { var d = 1 - (t.h - v) / (t.w * 0.5); return d > 0 ? Math.sqrt(Math.max(0, 1 - d * d)) : 1; }
    };
    function span(t, v) {
      if (v > t.h || v < 0) return null; var w = t.w / 2;
      if (t.roof === 'slant') { var d = (t.h - v) / (t.w * 0.55); return d < 1 ? [t.c - w, t.c - w + t.w * d] : [t.c - w, t.c + w]; }
      w *= ROOF[t.roof](t, v); return [t.c - w, t.c + w];
    }
    return {
      settle: 4400, live: true,
      build: function () {
        var f = s.box('.sx-field'), h2 = ink(s, 'h2'), p = ink(s, '.sx-head p'), box = s.box('.sx-pair'), r = KG.rng(2008), i, k, u; W = s.W; sm = W < 761; y0 = Math.round(f.b) + 0.5;
        u = clamp(W / 1512, 0.62, 1.35); var tb = p.b + 44, tr = Math.max(h2.r, p.r) + 44, low = y0 - tb, high = sm || W - tr < 300 ? low : Math.max(low, y0 - 150), ub = Math.max(u, sm ? 0.7 : 0.82);
        var big = Math.max(1, u); function env(x) { return lerp(low, high, step(x, tr, tr + 160 * u)); }
        /* The five that have names, from GitHub to the running app. */
        var at = [0.085, 0.3, 0.5, 0.7, 0.905].map(function (a) { return box.x + a * box.w; }), T5 = [['step', 128, 0.94], ['slant', 96, 0.7], ['dome', 104, 0.86], ['flat', 138, 0.66], ['tall', 168, 1]], NM = ['GitHub', 'GitLab', 'Bitbucket', 'Self-hosted SCMs', 'The running app'];
        TW = at.map(function (c, i) { var q = T5[i]; return { c: Math.round(c), w: q[1] * u * (sm ? 0.8 : 1), h: env(c) * q[2] * (i === 3 && high > low ? 0.8 : 1), roof: q[0], lay: 3, id: i, px: [10, 9, 8, 11, 8][i] * big, py: Math.round([6, 7, 5, 8, 6][i] * big), duty: [0.74, 0.5, 0.58, 0.62, 0.62][i] }; }); git = TW[0].c;
        names = TW.map(function (t, i) { return { t: NM[i], c: t.c, i: i }; });
        /* The rest of the city, in three rows behind them. */
        [[2, 0.1, 0.34, 54, 120, 7, 9], [1, 0.26, 0.62, 40, 104, 6, 8], [0, 0.46, 0.9, 34, 84, 5, 6]].forEach(function (q) {
          var x = -40 - r() * 30, roofs = ['flat', 'flat', 'step', 'flat', 'slant', 'pyr', 'dome']; while (x < W + 40) { var w = lerp(q[3], q[4], r()) * ub, c = x + w / 2; TW.push({ c: c, w: w, h: Math.max(26, env(c) * lerp(q[1], q[2], r())), roof: roofs[Math.floor(r() * roofs.length)], lay: q[0], id: -1, px: (q[6] - (sm ? 2 : 0) + Math.floor(r() * 3)) * big, py: Math.round((q[5] + Math.floor(r() * 2)) * big), duty: 0.4 + 0.3 * r() }); x += w + (r() > 0.6 ? r() * 18 : 3) * ub; }
        });
        /* The windows, floor by floor, without the ones that stand hidden. */
        var rows = [], xs = [], ls = []; TW.forEach(function (t, ti) {
          for (var v = 10; v < t.h - 2; v += t.py) {
            var e = span(t, v); if (!e || e[1] - e[0] < t.px) continue; if (t.id < 0 && Math.floor(v / t.py) % 11 === 9) continue;
            var y = Math.round(y0 - v) + 0.0, a = e[0] + 3, b = e[1] - 3, m = Math.max(1, Math.floor((b - a) / t.px)), pad = (b - a - m * t.px) / 2, i0 = xs.length, run = 0;
            for (i = 0; i < m; i++) { var x = a + pad + (i + 0.5) * t.px, hid = x < -10 || x > W + 10; for (k = 0; k < TW.length && !hid; k++) { var o = TW[k]; if (o.lay <= t.lay || Math.abs(o.c - x) > o.w / 2 + 14 || v > o.h + 12) continue; var z = span(o, Math.min(v, o.h - 1)); var hm = o.id === 0 ? (sm ? 8 : 14) : sm ? 5 : 7; if (z && x > z[0] - hm && x < z[1] + hm) hid = true; } var on = r(), len = t.px * 0.5 * t.duty * (t.id === 0 ? 0.94 + 0.06 * mod(xs.length * 0.618, 1) : on > 0.86 ? 0.3 : 0.75 + 0.25 * r()); if (!hid) { xs.push(x); ls.push(len); run++; } if (hid || i === m - 1) { if (run < (sm ? 2 : 3) && run < m) { xs.length -= run; ls.length -= run; } run = 0; } }
            if (xs.length > i0) rows.push({ y: y, a: i0, b: xs.length, t: ti, u: v / t.h, k: r(), c: t.c, g: t.lay });
          }
        });
        /* GitHub's walls, as one line from the street, over the roof and back. */
        var G = TW[0], gap = sm ? 3 : 6, pts = []; [[0, 1], [0.82, 0.62], [0.93, 0.34]].forEach(function (q, i, a) { var w = G.w / 2 * q[1] + gap, v0 = i ? y0 - G.h * q[0] - gap : y0, v1 = y0 - G.h * (a[i + 1] ? a[i + 1][0] : 1) - gap; pts.push([w, v0], [w, v1]); });
        WALL = pts.map(function (q) { return [G.c - q[0], q[1]]; }).concat(pts.slice().reverse().map(function (q) { return [G.c + q[0], q[1]]; }));
        MAST = { x: TW[4].c, y: y0 - TW[4].h - 4, h: 54 * u }; if (MAST.x < tr) MAST.h = Math.min(MAST.h, MAST.y - tb + 12);
        rows.sort(function (a, b) { return a.g - b.g; }); n = rows.length; X = new Float32Array(xs); L = new Float32Array(ls); RY = rows; batch = [0, 1, 2, 3].map(function (g) { var a = 0; while (a < n && rows[a].g < g) a++; var b = a; while (b < n && rows[b].g === g) b++; return [a, b]; });
        rows.forEach(function (q) { q.at = q.t === 0 ? 200 + q.u * 900 : 1150 + Math.abs(q.c - git) / W * 1900 + q.u * 700 + q.k * 260; q.ph = r() * TAU; q.sp = 0.00032 + 0.0003 * r(); });
        side = [].map.call(s.host.querySelectorAll('.sx-pair > div'), function (e) { return s.box(e); });
      },
      draw: function (g, T, p) {
        var b, i, j, k, dk = clamp(T - was, 0, 50) / 700, near = p.on * (1 - step(p.my, y0 + 20, y0 + 90)); was = T;
        for (i = 0; i < 2; i++) { var q = side[i], on = p.on > 0.2 && p.mx > q.x - 10 && p.mx < q.r + 10 && p.my > q.y - 30 ? 1 : 0; hot[i] += clamp(on - hot[i], -dk, dk); }
        var dim = inout(hot[0]), lit = inout(hot[1]);
        for (b = 0; b < 4; b++) {
          g.beginPath();
          for (i = batch[b][0]; i < batch[b][1]; i++) {
            var r = RY[i], f = inout((T - r.at) / 800), z = sin(r.ph + T * r.sp), y = r.y + 0.5, dy = (y - p.my) / 120, w = near * Math.exp(-dy * dy);
            f *= 1 - 0.72 * step(z, 0.8, 1); if (r.t) f *= 1 - 0.94 * step(dim * 1.4 - 0.4 * r.u, 0, 1); f *= 1 + 0.25 * lit;
            for (j = r.a; j < r.b; j++) { var x = X[j], l = L[j] * f + 0.75; if (w > 0.02) { var d = (x - p.mx) / 120; d = d * d; if (d < 5) l *= 1 + 0.75 * w * Math.exp(-d); } g.moveTo(x - l, y); g.lineTo(x + l, y); }
          }
          A.ink(g, TONE[b], 1);
        }
        var up = inout(T / 1300), len = 0, tot = 0, q; for (i = 1; i < WALL.length; i++) tot += Math.abs(WALL[i][0] - WALL[i - 1][0]) + Math.abs(WALL[i][1] - WALL[i - 1][1]);
        g.beginPath(); for (j = 0; j < 2; j++) { var left = tot * 0.5 * up, i0 = j ? WALL.length - 1 : 0, di = j ? -1 : 1; g.moveTo(WALL[i0][0], WALL[i0][1]); for (i = i0 + di; left > 0 && i >= 0 && i < WALL.length; i += di) { q = WALL[i]; var a = WALL[i - di], d1 = Math.abs(q[0] - a[0]) + Math.abs(q[1] - a[1]), k = Math.min(1, left / d1); g.lineTo(lerp(a[0], q[0], k), lerp(a[1], q[1], k)); left -= d1; } } A.ink(g, C.cream, sm ? 2 : 3);
        k = ease((T - 3000) / 900); if (k > 0) { g.beginPath(); g.moveTo(MAST.x, MAST.y); g.lineTo(MAST.x, MAST.y - MAST.h * k); A.ink(g, C.mist); }
        g.beginPath(); g.moveTo(0, y0); g.lineTo(W * inout(T / 1500), y0); A.ink(g, C.cream);
        /* Names, where there is room for them. */
        names.forEach(function (m, i) { if (sm && i === 3) return; A.t(g, m.t, clamp(m.c, 0, W - 73), y0 + 32, { s: 15, w: 500, a: 'center', c: i ? C.mist : C.cream }); });
      }
    };
  });

  /* 2. Two chains, one link for each stage. A link is a steel ring seen a
     little from the side, its neighbours turned the other way, so each passes
     over one side of the next and under the other. The hairlines run round the
     steel and crowd together where it catches the light. A stage a tool does
     not do is the same link with no steel in it: an outline. */
  KG.scene('.sx-loop', function (s) {
    var W, sm, LANE, li, HAS = [[1, 0, 1, 0], [1, 1, 1, 1]], N, Q, M = 8, hot = [0, 0, 0, 0], was = 0, st, PX, PY, NX, NY, VH;
    return {
      settle: 4300, live: true,
      build: function () {
        W = s.W; sm = W < 761; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); });
        LANE = sm ? [42, 112].map(function (c) { return { o: li[0].y, P: (li[3].b - li[0].y) / 4, c: c, H: 50, r: 6 }; })
          : [].map.call(s.host.querySelectorAll('.sx-chain'), function (e) { var b = s.box(e); return { o: 0, P: W / 4, c: b.y + b.h / 2, H: b.h, r: b.h * 0.125 }; });
        Q = W > 1900 ? 18 : W > 1100 ? 13 : 10; N = sm ? 6 : Math.round(clamp(LANE[0].r * 2 / 3, 10, 26)); st = 2 * Q + M + 1; PX = new Float32Array(st); PY = new Float32Array(st); NX = new Float32Array(st); NY = new Float32Array(st); VH = new Float32Array(st);
      },
      draw: function (g, T, p) {
        var i, j, k, h, d, gap = sm ? 2 : 5, dk = 1 - Math.exp(-clamp(T - was, 0, 50) / 220); was = T;
        for (k = 0; k < 4; k++) { var on = 0; if (p.on > 0.2) { if (sm) on = p.my > li[k].y && p.my < li[k].b ? 1 : 0; else if (p.my > li[0].y - 30) on = p.mx > li[k].x - 14 && p.mx < li[k].r + 14 && p.my > li[k].y - 30 ? 1 : 0; else LANE.forEach(function (L) { if (Math.abs(p.my - L.c) < L.H / 2 + 20 && p.mx > L.P * k && p.mx < L.P * (k + 1)) on = 1; }); } hot[k] += (on - hot[k]) * dk; }
        function put(a, c, m) { if (sm) { if (m) g.moveTo(c, a); else g.lineTo(c, a); } else if (m) g.moveTo(a, c); else g.lineTo(a, c); }
        /* One half of link k: the upper (sg -1) or the lower (sg 1), from its
           left tip to its right. Fills the sample arrays. */
        function half(L, k, sg, w) {
          var B = L.H / 2 / cos(0.74) - L.r, ph = 0.74 + 0.085 * sin(T * 0.00052 + k * 1.1 + w * 1.7), b = B * cos(ph), a = L.P / 2 + L.r, f = a - B, td = Math.min(0.12, 0.1 * B / f), de = Math.atan(td), F = f + B * sin(de), bow = F * b / B * td / 2, cx = L.o + (k + 0.5) * L.P, i, e, x, y, tx, ty, l;
          var al = -1.95 + 0.75 * sin(T * 0.00034 + k * 0.5 + w), lx = cos(al), ly = sin(al), dx = (sm ? p.my : p.mx) - cx, dy = (sm ? p.mx : p.my) - L.c, d = Math.sqrt(dx * dx + dy * dy) + 60; lx = lerp(lx, dx / d, p.on * 0.85); ly = lerp(ly, dy / d, p.on * 0.85);
          for (i = 0; i < st; i++) {
            if (i <= Q) { e = PI - i / Q * (PI / 2 - de); x = -f + B * cos(e); y = b * sin(e); tx = B * sin(e); ty = -b * cos(e); }
            else if (i < Q + M) { e = (i - Q) / M * 2 - 1; x = F * e; y = b * cos(de) + bow * (1 - e * e); tx = F; ty = -2 * bow * e; }
            else { e = (1 - (i - Q - M) / Q) * (PI / 2 - de); x = f + B * cos(e); y = b * sin(e); tx = B * sin(e); ty = -b * cos(e); }
            l = Math.sqrt(tx * tx + ty * ty) || 1; PX[i] = cx + x; PY[i] = L.c + sg * y; NX[i] = -ty / l; NY[i] = sg * tx / l; VH[i] = clamp((NX[i] * lx + NY[i] * ly) * 0.62, -0.7, 0.7);
          }
        }
        /* A line round the steel at v, -1 to 1 across it, up to i = e. */
        function line(L, j, e) {
          var i, v, d, D, t, x0, y0; for (i = 0; i < st; i++) {
            if (j === -1 || j === 1) v = j; else { d = j - VH[i]; D = d > 0 ? 1 - VH[i] : 1 + VH[i]; t = Math.abs(d) / D; v = VH[i] + (d > 0 ? D : -D) * t * Math.sqrt(t); }
            var x = PX[i] + NX[i] * L.r * v, y = PY[i] + NY[i] * L.r * v; if (i && i > e) { d = e - i + 1; put(lerp(x0, x, d), lerp(y0, y, d)); break; } put(x, y, !i); x0 = x; y0 = y;
          }
        }
        for (h = 0; h < 2; h++) LANE.forEach(function (L, w) {
          g.beginPath(); for (k = 0; k < 4; k++) { half(L, k, h ? (k % 2 ? 1 : -1) : (k % 2 ? -1 : 1), w); for (i = 0; i < st; i++) { d = L.r + gap * Math.min(1, i / 6, (st - 1 - i) / 6); put(PX[i] + NX[i] * d, PY[i] + NY[i] * d, !i); } for (i = st - 1; i >= 0; i--) { d = L.r + gap * Math.min(1, i / 6, (st - 1 - i) / 6); put(PX[i] - NX[i] * d, PY[i] - NY[i] * d); } } g.fillStyle = C.night; g.fill();
          for (k = 0; k < 4; k++) {
            half(L, k, h ? (k % 2 ? 1 : -1) : (k % 2 ? -1 : 1), w); var all = st - 1, e0 = inout((T - k * 120) / 900) * all, t0 = T - 800 - k * 540 - w * 260;
            if (e0 > 0) { g.beginPath(); line(L, -1, e0); line(L, 1, e0); A.ink(g, HAS[w][k] ? (w ? C.cream : C.mist) : C.smoke, 1 + 0.6 * hot[k]); }
            if (HAS[w][k] && t0 > 0) { g.beginPath(); for (j = 1; j < N; j++) { var e = inout((t0 - 420 * mod(j * 0.618, 1)) / 1250) * all; if (e > 0) line(L, j / N * 2 - 1, e); } A.ink(g, w ? C.cream : C.mist, 1 + 0.5 * hot[k]); }
          }
        });
        if (sm) ['GHAS', 'Keygraph'].forEach(function (t, w) { A.t(g, t, LANE[w].c, li[0].y - 30, { s: 15, w: 500, a: 'center', c: w ? C.cream : C.mist }); });
      }
    };
  });
})();
