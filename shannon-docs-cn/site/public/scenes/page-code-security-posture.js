/* The Code Security Posture page's own drawings, between the hero and the
   closing. Black and white, hairlines, every one built around where its words
   stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, q = A.q, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;

  /* 1. One scan is one soap bubble. Everything about a bubble follows from how
     far along it has drifted: a film grows, closes round its copy, the copy is
     read, a few solid dots leave through the film, and the film thins away to
     nothing. The dots stay, in one even line. On a phone it drifts down beside
     the steps. */
  KG.scene('.sx-scan', function (s) {
    var v, li, X, cx, off, R0, far, end, ROW, HITS = [2, 5, 8, 11], M = 46, GAP = [0.03, 0.36, 0.16, 0.52, 0.09, 0.27], hot = [0, 0, 0, 0, 0, 0], Tl = 0, SET = 4200, VL = 1 / 10500, cT = cos(0.4), sT = sin(0.4), wet, wn, wt;
    /* Where stage l stands along the way; between stages it runs straight. Down the
       side of a phone the film comes to rest at the last step, clear of the words below. */
    function rest(l) { return v && l > 4.5 ? X[4] + (X[5] - X[4]) * (1 - 0.5 * Math.exp(9 - 2 * l)) : along(l); }
    function along(l) { var i = clamp(Math.floor(l), 0, 4); return X[i] + (X[i + 1] - X[i]) * (l - i); }
    /* A point of the film: longitude a, latitude f, on a ball that leans toward us. */
    function film(a, f) { var c = cos(f), y = sin(f), z = c * sin(a); q[0] = c * cos(a); q[1] = z * sT - y * cT; q[2] = z * cT + y * sT; }
    function run(g, P) { g.beginPath(); for (var j = 0; j < P.length; j += 3) if (P[j + 2]) g.moveTo(P[j], P[j + 1]); else g.lineTo(P[j], P[j + 1]); }
    /* How high the film has closed at longitude a. The rim is liquid. */
    function rim(a, top) { return top + wet * (0.13 * sin(2 * a + wt + wn) + 0.08 * sin(3 * a - wt * 1.3 + wn)); }
    return {
      settle: SET, live: true,
      build: function () {
        var f = s.box('.sx-field'), r = KG.rng(45), i; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); });
        v = Math.abs(li[0].x - li[1].x) < 4; var two = !v && li[2].y > li[0].y + 4;
        X = v ? li.map(function (b) { return b.y + Math.min(b.h / 2, 60); }) : li.map(function (b, i) { return two || li[5].r > s.W ? s.W * (0.09 + 0.158 * i) : b.x + b.w / 2; });
        cx = v ? 52 : f.y + f.h / 2 + 6; var pit = X[1] - X[0], h = v ? 0 : Math.min(f.h - 56, pit * 4.2); off = h * 0.225; R0 = v ? 47 : Math.min(h * 0.255, 0.472 * Math.sqrt(pit * pit + 4 * off * off)); far = v ? li[5].b + 20 : s.W + 20; end = li[5].b - 6;
        ROW = []; for (i = 0; i < 14; i++) ROW.push([[0, 0.09, 0.18, 0.18, 0.09, 0.18, 0.27, 0.27, 0.18, 0.09, 0, 0.09, 0.18, 0][i], 0.42 + r() * 0.4, r()]);
      },
      draw: function (g, T, p) {
        var dt = Math.min(60, Math.max(0, T - Tl)), i, k, n, j, dots = [], now = (T - SET) * VL; Tl = T; wt = T * 0.0007;
        for (i = 0; i < 6; i++) { var b = li[i], on = p.on > 0.2 && p.mx > b.x - 14 && p.mx < b.r + 14 && p.my > b.y - 20 && p.my < b.b + 20 ? 1 : 0; hot[i] += (on - hot[i]) * (1 - Math.exp(-dt / 260)); }
        for (n = Math.floor(now) + 2; n >= Math.ceil(now - 24); n--) {
          var l = now - n, a = rest(l), up = ease((T - 350 * clamp(l, 0, 6) - 100) / 1700); if (l < -1 || along(l) > far + 40 || up <= 0) continue;
          var lane = v ? 0 : (mod(n, 2) ? 1 : -1) * off, w = 0; for (i = 0; i < 6; i++) w += hot[i] * bell(l - i, 0.5);
          var R = R0 * up * (0.86 * step(l, -0.7, 1.25) + 0.14 * step(l, 1, 2.1) + 0.03 * step(l, 3.6, 5.4)) * (1 + 0.04 * w);
          var X0 = v ? cx + 3 * sin(T * 0.0004 + n * 2.2) : a, Y0 = v ? a : cx + lane + R0 * 0.05 * sin(T * 0.00045 + n * 2.2);
          if (p.on > 0.01) { var dx = X0 - p.mx, dy = Y0 - p.my, push = p.on * 0.14 * Math.exp(-(dx * dx + dy * dy) / (R0 * R0 * 2.2)); X0 += dx * push; Y0 += dy * push; }
          var sq = 0.022 * sin(T * 0.0009 + n * 1.7), kx = R * (1 + sq), ky = R * (1 - sq), shut = step(l, -0.7, 1.95), top = lerp(-PI / 2, PI / 2, shut), thin = 1 - step(l, 4.2, v ? 5.5 : 5.8);
          wet = cos(top) * cos(top); wn = n * 2.1;
          if (thin > 0.02 && R > 1) {
            var N = R < 40 ? 12 : 24, spin = T * 0.00008 + n * 0.7, f0 = [], b0 = [], px, py, pz, x, y, z, lo, hi, f, u, mx, my;
            for (k = 0; k < M; k++) {
              var a0 = k / M * TAU + spin; lo = -PI / 2 + GAP[k % 6]; hi = Math.min(PI / 2 - GAP[(k + 2) % 6], rim(a0, top)); if (hi <= lo) continue;
              for (j = 0; j <= N; j++) {
                f = lerp(lo, hi, j / N); film(a0 + 0.42 * sin(f * 1.6 + T * 0.0004 + n) * (1 - j / N * (1 - shut)), f); x = X0 + q[0] * kx; y = Y0 + q[1] * ky; z = q[2]; var to = z >= 0 ? f0 : b0;
                if (j && z >= 0 !== pz >= 0) { u = pz / (pz - z); mx = lerp(px, x, u); my = lerp(py, y, u); (pz >= 0 ? f0 : b0).push(mx, my, 0); to.push(mx, my, 1, x, y, 0); } else to.push(x, y, j ? 0 : 1);
                px = x; py = y; pz = z;
              }
            }
            /* Thinning: every line of the film breaks up into ever shorter dashes. */
            if (thin < 1) g.setLineDash([7 * thin, 7 - 7 * thin]);
            run(g, b0); A.ink(g, C.rule); run(g, f0); A.ink(g, C.stone); if (w > 0.03) A.ink(g, C.cream, 1.25 * w);
            /* Its edge, up to the rim on either side, and the rim itself. */
            g.beginPath();
            if (shut >= 1) { g.moveTo(X0 + kx, Y0); g.ellipse(X0, Y0, kx, ky, 0, 0, TAU); }
            else {
              for (k = -1; k < 2; k += 2) { var be = 0, d0 = 0; for (j = 1; j <= 40; j++) { u = j / 40 * PI; y = -cos(u); z = Math.asin(y * cT) - rim(Math.atan2(-y * sT, k * sin(u)), top); if (z > 0) { be = lerp((j - 1) / 40 * PI, u, d0 / (d0 - z)); break; } be = u; d0 = z; } if (k < 0) g.ellipse(X0, Y0, kx, ky, 0, PI / 2 + be, PI / 2, true); else g.ellipse(X0, Y0, kx, ky, 0, PI / 2, PI / 2 - be, true); }
              for (j = 0; j <= 72; j++) { u = j / 72 * TAU; film(u, rim(u, top)); x = X0 + q[0] * kx; y = Y0 + q[1] * ky; if (j) g.lineTo(x, y); else g.moveTo(x, y); }
            }
            A.ink(g, C.cream, 1.2);
            /* Light on the film: a window in one shoulder, its echo across. */
            var lit = step(l, 1.5, 2.1); g.beginPath();
            if (lit > 0) for (k = 0; k < 6; k++) { var rr = 0.94 - k * 0.034, h = (0.52 - 0.05 * k) * lit, c0 = -2.35 + 0.05 * sin(T * 0.0005 + n); g.moveTo(X0 + cos(c0 - h) * kx * rr, Y0 + sin(c0 - h) * ky * rr); g.ellipse(X0, Y0, kx * rr, ky * rr, 0, c0 - h, c0 + h); if (k < 3) { h *= 0.6; c0 += PI; g.moveTo(X0 + cos(c0 - h) * kx * rr, Y0 + sin(c0 - h) * ky * rr); g.ellipse(X0, Y0, kx * rr, ky * rr, 0, c0 - h, c0 + h); } }
            A.ink(g, C.cream, 1.2); g.setLineDash([]);
          }
          /* The copy: written in while the film closes, read, then wiped. A short row is also a thin one. */
          var bw = R0 * 1.02 * up, bh = R0 * 1.02 * up, rh = bh / 14, L1 = [], L2 = [], L3 = [];
          for (i = 0; i < 14; i++) {
            var inn = step(l, 1.15 + i * 0.05, 1.4 + i * 0.05), out = step(l, 4.15 + ROW[i][2] * 0.3, 4.55 + ROW[i][2] * 0.3), read = step(l, 2.5 + i * 0.062, 2.68 + i * 0.062); if (inn <= 0 || out >= 1) continue;
            y = Y0 - bh / 2 + (i + 0.5) * rh; x = X0 - bw / 2 + ROW[i][0] * bw; var x1 = x + ROW[i][1] * bw * inn; x = lerp(x, x1, out);
            L1.push(x, y, x1, y); if (read > 0) (HITS.indexOf(i) < 0 ? L2 : L3).push(x, y, lerp(x, x1, read), y);
          }
          [[L1, C.stone, 1.4], [L2, C.cream, 1.6], [L3, C.cream, 3.6]].forEach(function (o) { var P = o[0]; if (!P.length) return; g.beginPath(); for (j = 0; j < P.length; j += 4) { var len = P[j + 2] - P[j], hh = o[2] * (v ? 0.7 : 1) * Math.min(1, len / 18); g.rect(P[j], P[j + 1] - hh / 2, len, hh); } g.fillStyle = o[1]; g.fill(); });
          /* What is found leaves as solid dots, and they fall into one line. */
          for (k = 0; k < 4; k++) {
            i = HITS[k]; var gr = step(l, 2.75 + i * 0.062, 3.2 + i * 0.062); if (gr <= 0) continue;
            var go = inout((l - 3.05 - (3 - k) * 0.1) / 1.9), sx = (-0.5 + ROW[i][0] + ROW[i][1]) * bw + (v ? 5 : 12), sy = -bh / 2 + (i + 0.5) * rh, at = along(l + (k + 0.5) / 4 + 0.2), ex = lerp(X0 + sx, v ? cx : at, go), ey = lerp(Y0 + sy, v ? at : cx, go);
            dots.push(ex, ey, (v ? 3 : 6) * gr * (1 + 0.35 * w) * (v ? 1 - step(ey, end - 40, end) : 1));
          }
        }
        g.beginPath(); for (j = 0; j < dots.length; j += 3) if (dots[j + 2] > 0.05) { g.moveTo(dots[j] + dots[j + 2], dots[j + 1]); g.arc(dots[j], dots[j + 1], dots[j + 2], 0, 7); } g.fillStyle = C.cream; g.fill();
      }
    };
  });

  /* 2. The source tree, bare. Every twig is a line that runs down into its
     branch, its limb, the trunk and the ground, so the wood is made of nothing
     but lines. Five clusters of leaves are all that was kept, one for each
     category beside it. The tree stays in the window while the categories go
     by; the one being read, or pointed at, lights its line from the ground up. */
  KG.scene('.cp-tree', function (s) {
    var W, H, N = 1000, SEG, KID, ND, DX, DY, CV, FR, OF, TN, CL, GR, base, side, tops, over = -1, hot = [0, 0, 0, 0, 0], Tl = 0, sec = document.querySelector('.sx-kept'), groups = [].slice.call(document.querySelectorAll('.cp-group'));
    groups.forEach(function (e, i) { s.listen(e, 'pointerenter', function (v) { if (v.pointerType !== 'touch') over = i; }); s.listen(e, 'pointerleave', function () { if (over === i) over = -1; }); });
    function strands(n) { return Math.max(1, Math.round(Math.pow(n, 0.54))); }
    function unit(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
    /* Grown once, in its own units, y up, with real depth. n is how many twigs a branch carries. */
    function grow() {
      var r = KG.rng(13); SEG = []; KID = [];
      (function go(P, d, n, par, s0, az) {
        var L = (n === N ? 11 : 1.3 * Math.pow(n, 0.335)) * (0.74 + 0.5 * r()), e = unit([d[0] + (r() - 0.5) * 0.34, d[1] + (r() - 0.5) * 0.2 + (n > 60 ? 0.06 : 0.1), d[2] + (r() - 0.5) * 0.34]), E = [P[0] + (d[0] + e[0]) / 2 * L, P[1] + (d[1] + e[1]) / 2 * L, P[2] + (d[2] + e[2]) / 2 * L], me = SEG.length;
        SEG.push({ E: E, d: d, e: e, n: n, m: strands(n), par: par, s0: s0, s1: s0 + L, L: L }); KID.push([]); if (par >= 0) KID[par].push(me); if (n < 2) return;
        var share = n < 4 ? 0.5 : 0.5 + 0.36 * r(), n1 = Math.max(1, Math.round(n * share)), n2 = n - n1; if (n2 < 1) { n2 = 1; n1 = n - 1; }
        /* The thinner branch turns off the more sharply, and each fork is turned against the last. */
        var th = (n > 40 ? 1.05 : 0.8) + 0.45 * r(), a1 = th * Math.pow(n2 / n, 0.9), a2 = th * Math.pow(n1 / n, 0.7), u = Math.abs(e[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = unit([e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]]), y = [e[1] * x[2] - e[2] * x[1], e[2] * x[0] - e[0] * x[2], e[0] * x[1] - e[1] * x[0]];
        az += 2.4 + (r() - 0.5) * 1.2; var p = unit([x[0] * cos(az) + y[0] * sin(az), x[1] * cos(az) + y[1] * sin(az), (x[2] * cos(az) + y[2] * sin(az)) * 0.36]);
        [[n1, a1], [n2, -a2]].forEach(function (c) { var v = [e[0] * cos(c[1]) + p[0] * sin(c[1]), e[1] * cos(c[1]) + p[1] * sin(c[1]), e[2] * cos(c[1]) + p[2] * sin(c[1])]; if (v[1] < -0.05) v[1] = -0.05 + (v[1] + 0.05) * 0.2; go(E, unit(v), c[0], me, s0 + L, az); });
      })([0, 0, 0], [0.04, 1, 0], N, -1, 0, 0.5);
    }
    /* The first part, 0 to u, of a bend given by its eight numbers. */
    function bend(g, ax, ay, bx, by, cx, cy, ex, ey, u) {
      g.moveTo(ax, ay); if (u >= 1) { g.bezierCurveTo(bx, by, cx, cy, ex, ey); return; }
      var hx = lerp(ax, bx, u), hy = lerp(ay, by, u), mx = lerp(bx, cx, u), my = lerp(by, cy, u), kx = lerp(hx, mx, u), ky = lerp(hy, my, u); g.bezierCurveTo(hx, hy, kx, ky, lerp(kx, lerp(mx, lerp(cx, ex, u), u), u), lerp(ky, lerp(my, lerp(cy, ey, u), u), u));
    }
    /* Line c of the wood, swayed at both of its joints. */
    function line(g, c, u) { var a = OF[c], i = 8 * c, p = SEG[a].par, x0 = p < 0 ? 0 : DX[p], y0 = p < 0 ? 0 : DY[p], x1 = DX[a], y1 = DY[a]; bend(g, CV[i] + x0, CV[i + 1] + y0, CV[i + 2] + x0, CV[i + 3] + y0, CV[i + 4] + x1, CV[i + 5] + y1, CV[i + 6] + x1, CV[i + 7] + y1, u); }
    return {
      settle: 5200, live: true,
      build: function () {
        W = s.W; H = s.H; side = W < window.innerWidth * 0.9; if (!SEG) grow();
        var i, k, r = KG.rng(8), top = 0, lf = 0, smax = 0, tx = W * 0.57, floor = H - 26, Z = clamp(H / 982, 0.6, 1.4), gap = 2.2 * clamp(Z, 0.8, 1.2), cv = [], nd = [], rt = 0, S, kl, kr;
        SEG.forEach(function (o) { top = Math.max(top, o.E[1]); lf = Math.max(lf, -o.E[0]); rt = Math.max(rt, o.E[0]); smax = Math.max(smax, o.s1); }); base = floor - 70; S = (base - 22) / top; kl = Math.min(1, (tx - 26) / (lf * S)); kr = Math.max(1, (W - tx) * 1.1 / (rt * S)); FR = []; OF = []; TN = [[], []];
        SEG.forEach(function (o, i) {
          var P = o.par < 0 ? null : SEG[o.par], ex = o.e[0], ey = -o.e[1], big = null, ax, ay, l, lo = 0, hi = 0, m = o.m; KID[i].forEach(function (c) { if (!big || SEG[c].n > big.n) big = SEG[c]; });
          ax = ex + (big ? big.d[0] : 0); ay = ey - (big ? big.d[1] : 0); l = Math.sqrt(ax * ax + ay * ay) || 1; o.nx = -ay / l; o.ny = ax / l; o.X = tx + o.E[0] * S * (o.E[0] < 0 ? kl : kr); o.Y = base - o.E[1] * S; o.at = OF.length; o.u0 = o.s0 / smax; o.u1 = o.s1 / smax;
          nd.push(o.X, o.Y, Math.pow(clamp((base - o.Y) / H, 0, 1), 1.35), o.n < 12 ? 1 : 0);
          /* Which of the parent's lines it carries on: those on the side where it leaves. */
          if (P) { var sib = SEG[KID[o.par][KID[o.par][0] === i ? 1 : 0]], A0 = P.nx * o.d[0] - P.ny * o.d[1], A1 = P.nx * sib.d[0] - P.ny * sib.d[1], w = Math.max(1, Math.round(P.m * o.n / P.n)); if (A0 < A1) hi = w - 1; else { hi = P.m - 1; lo = P.m - w; } }
          for (k = 0; k < m; k++) {
            var off = (k - (m - 1) / 2) * gap, x1 = o.X + o.nx * off, y1 = o.Y + o.ny * off, x0 = tx + off * 1.12, y0 = base, dx = -off * 0.004, dy = -1, from = -1, t = o.L * S / 3;
            if (P) { from = m < 2 ? Math.round((lo + hi) / 2) : Math.round(lerp(lo, hi, k / (m - 1))); l = (from - (P.m - 1) / 2) * gap; x0 = P.X + P.nx * l; y0 = P.Y + P.ny * l; from += P.at; dx = P.e[0] * 0.55 + o.d[0] * 0.45; dy = -(P.e[1] * 0.55 + o.d[1] * 0.45); }
            cv.push(x0, y0, x0 + dx * t, y0 + dy * t, x1 - ex * t, y1 - ey * t, x1, y1); FR.push(from); OF.push(i);
          }
          /* A side branch that leans away from us is farther off, and so is all it carries. */
          o.far = P && (P.far || ((o.n < 12 || o.n < 0.42 * P.n) && o.n < 130 && o.E[2] < -1)); TN[o.far ? 0 : 1].push(i);
        });
        CV = new Float32Array(cv); ND = new Float32Array(nd); DX = new Float32Array(SEG.length); DY = new Float32Array(SEG.length);
        /* The ground: the trunk's lines turn outward, the outer ones first. */
        GR = []; var M = SEG[0].m, c = (M - 1) / 2; for (k = 0; k < M; k++) { var o = (k - c) * gap * 1.12, sd = o < 0 ? -1 : 1, y = floor - Math.abs(k - c) / c * M * 1.25, x = tx + o + sd * (26 + Math.abs(o) * 0.5); GR.push([tx + o, base, tx + o, lerp(base, y, 0.62), tx + o + sd * 4, y, x, y, tx + sd * (sd < 0 ? lerp(tx * 0.35, tx - 26, r()) : lerp(W * 0.12, W - tx + 60, Math.sqrt(r()))), sd]); }
        /* The five that stay: the branch nearest to each place that carries a handful of twigs. */
        CL = [[0.19, 0.36], [0.33, 0.2], [0.6, 0.2], [0.8, 0.33], [0.8, 0.57]].map(function (a) {
          var best = 1e9, b = 0, own = {}, leaf = [], twig = [], path = [], c; SEG.forEach(function (o, i) { if (o.n < 6 || o.n > 11 || o.Y < H * 0.17) return; var dx = o.X - a[0] * W, dy = o.Y - a[1] * H, d = dx * dx + dy * dy; if (d < best) { best = d; b = i; } });
          own[b] = 1; for (i = b + 1; i < SEG.length; i++) if (own[SEG[i].par]) { own[i] = 1; twig.push(i); }
          twig.forEach(function (i) { var o = SEG[i], an = Math.atan2(-o.e[1], o.e[0]), n = o.n > 1 ? 1 : 3; for (var k = 0; k < n; k++) leaf.push([i, 1 - k * 0.3, an + (k ? (k % 2 ? 1 : -1) * (0.6 + r() * 0.4) : (r() - 0.5) * 0.5), (15 + 8 * r()) * Z, r() * TAU]); });
          for (c = SEG[b].at + (SEG[b].m >> 1); c >= 0; c = FR[c]) path.unshift(c); return { b: b, twig: twig, leaf: leaf, path: path };
        });
        var R = sec.getBoundingClientRect().top; tops = groups.map(function (e) { return e.getBoundingClientRect().top - R; });
      },
      draw: function (g, T, p) {
        var i, k, dt = Math.min(60, Math.max(0, T - Tl)), front = 1.02 * (1 - Math.pow(1 - clamp(T / 4200, 0, 1), 1.7)), n = SEG.length, amp = 11 * H / 982, rad = W * 0.2, now = over; Tl = T;
        function grown(o) { return (front - o.u0) / (o.u1 - o.u0); }
        /* Which category is being read: the one under the pointer, or the last to pass the middle of the window. With the tree above the words, each has its turn. */
        if (now < 0 && side) { var y = window.innerHeight * 0.56 - sec.getBoundingClientRect().top; for (i = 0; i < groups.length; i++) if (y > tops[i]) now = i; } else if (now < 0 && T > 5200) now = Math.floor((T - 5200) / 5200) % 6;
        for (i = 0; i < 5; i++) hot[i] += ((!KG.still && (now === i || now === 5) ? 1 : 0) - hot[i]) * (1 - Math.exp(-dt / 420));
        /* Wind, and the pointer, at every joint. */
        for (i = 0; i < n; i++) {
          var X = ND[4 * i], Y = ND[4 * i + 1], hi = ND[4 * i + 2], f = ND[4 * i + 3], a = amp * hi; DX[i] = a * (0.75 * sin(T * 0.00042 - X * 0.004) + 0.35 * sin(T * 0.00083 - X * 0.011 + Y * 0.007)) + f * 1.3 * sin(T * 0.0014 + X * 0.05 + Y * 0.03); DY[i] = a * 0.4 * sin(T * 0.00061 - X * 0.009 + Y * 0.004) + f * sin(T * 0.0012 + X * 0.04 - Y * 0.06);
          if (p.on > 0.01) { var dx = X - p.mx, dy = Y - p.my, d = (dx * dx + dy * dy) / (rad * rad); if (d < 9) { d = p.on * 0.17 * Math.exp(-d) * Math.min(1, hi * 3); DX[i] += dx * d; DY[i] += dy * d; } }
        }
        [C.rule, C.smoke].forEach(function (tone, w) { g.beginPath(); TN[w].forEach(function (i) { var o = SEG[i], u = grown(o); if (u > 0) for (k = 0; k < o.m; k++) line(g, o.at + k, u); }); A.ink(g, tone); });
        var gu = inout(T / 1500); g.beginPath(); GR.forEach(function (o) { bend(g, o[0], o[1], o[2], o[3], o[4], o[5], o[6], o[7], 1); g.lineTo(lerp(o[6], o[8], gu), o[7]); }); A.ink(g, C.smoke);
        /* The line from the ground to each cluster, lit while it is read. */
        g.beginPath(); CL.forEach(function (c, k) {
          var h = hot[k]; if (h < 0.004) return; var o = GR[c.path[0]], u = Math.min(1, h * 2.5); bend(g, o[0], o[1], o[2], o[3], o[4], o[5], o[6], o[7], u); if (u >= 1) g.lineTo(lerp(o[6], o[8], (h - 0.4) * 0.8), o[7]);
          c.path.forEach(function (c) { var o = SEG[OF[c]], u = Math.min((h * 1.01 * SEG[CL[k].b].u1 - o.u0) / (o.u1 - o.u0), grown(o)); if (u > 0) line(g, c, u); });
        }); A.ink(g, C.cream, 2);
        /* The leaves, on twigs of their own. */
        g.beginPath(); CL.forEach(function (c) { c.twig.forEach(function (i) { var u = grown(SEG[i]); if (u > 0) line(g, SEG[i].at, u); }); }); A.ink(g, C.mist);
        g.beginPath(); CL.forEach(function (c, k) { c.leaf.forEach(function (l, j) {
          var up = ease((T - 3300 - k * 180 - j * 22) / 900); if (up <= 0) return; var o = SEG[l[0]], P = o.par, x = lerp(SEG[P].X + DX[P], o.X + DX[l[0]], l[1]), y = lerp(SEG[P].Y + DY[P], o.Y + DY[l[0]], l[1]), an = l[2] + 0.13 * sin(T * 0.0011 + l[4]), L = l[3] * up * (1 + 0.28 * hot[k]), ca = cos(an) * L, sa = sin(an) * L;
          g.moveTo(x, y); g.quadraticCurveTo(x + ca * 0.45 - sa * 0.42, y + sa * 0.45 + ca * 0.42, x + ca, y + sa); g.quadraticCurveTo(x + ca * 0.45 + sa * 0.42, y + sa * 0.45 - ca * 0.42, x, y);
        }); }); g.fillStyle = C.cream; g.fill();
      }
    };
  });
})();
