/* The Attestation page's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;

  /* 1. Three weeks. One sheet of straight lines, struck on the left. Every
     piece keeps its own lines, cut exactly where it broke, so when the pieces
     turn back into place the lines run on as if nothing had happened. */
  KG.scene('.sx-weeks', function (s) {
    var W, G, y0, y1, ix, iy, rest, cells, li, hot = [0, 0, 0, 0], jit, n, sm;
    /* Keep the part of a convex piece that is nearer to a than to b. */
    function cut(P, a, b) {
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], O = [], i, p, q, dp, dq, u;
      for (i = 0; i < P.length; i++) { p = P[i]; q = P[(i + 1) % P.length]; dp = (p[0] - mx) * nx + (p[1] - my) * ny; dq = (q[0] - mx) * nx + (q[1] - my) * ny; if (dp <= 0) O.push(p); if (dp < 0 && dq > 0 || dp > 0 && dq < 0) { u = dp / (dp - dq); O.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u)]); } }
      return O;
    }
    /* Middle and area of a piece. */
    function mid(P) { var x = 0, y = 0, ar = 0; P.forEach(function (p, i) { var q = P[(i + 1) % P.length], z = p[0] * q[1] - q[0] * p[1]; ar += z; x += (p[0] + q[0]) * z; y += (p[1] + q[1]) * z; }); return [x / 3 / ar, y / 3 / ar, Math.abs(ar) / 2]; }
    return {
      settle: 4500, live: true,
      build: function () {
        var f = s.box('.sx-field'), r = KG.rng(7), S = [], i, j, k, a, R; W = s.W; sm = W < 761; G = 4; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); });
        y0 = Math.round(f.y + (sm ? 44 : 70)); n = Math.floor((f.h - (sm ? 88 : 124)) / G); y1 = y0 + n * G; ix = W * (sm ? 0.2 : 0.17); iy = lerp(y0, y1, 0.46); rest = sm ? W * 0.72 : W * 0.7;
        jit = []; for (j = 0; j < n; j++) jit.push(r());
        /* The blow: small pieces around it, larger ones the farther out. */
        var H = y1 - y0, base = H * 0.1; S.push([ix, iy]);
        for (R = base, k = 0; R < W * 1.1; R += Math.min(R * 0.62, H * 0.42), k++) { var m = Math.round(Math.max(Math.min(9 + k * 2, 19), TAU * R / (H * 0.46))), off = r() * TAU; for (i = 0; i < m; i++) { a = off + (i + (r() - 0.5) * 0.7) / m * TAU; var q = R + Math.min(R * 0.34, H * 0.3) * (r() - 0.5), x = ix + cos(a) * q, y = iy + sin(a) * q; if (x > -120 && x < W + 120 && y > y0 - 60 && y < y1 + 60) S.push([x, y]); } }
        cells = [];
        S.forEach(function (c, i) {
          var P = [[-80, y0 - 0.5], [W + 80, y0 - 0.5], [W + 80, y1 - 0.5], [-80, y1 - 0.5]], k, m = mid(P); for (k = 0; k < S.length && P.length; k++) if (k !== i) P = cut(P, c, S[k]); if (P.length < 3) return; m = mid(P); if (m[2] < 60) return;
          /* Glass breaks into splinters: most pieces split once more, along the blow. */
          var an = Math.atan2(m[1] - iy, m[0] - ix) + (r() - 0.5) * 1.3 + PI / 2, e = [cos(an), sin(an)], o = (r() - 0.5) * 0.3 * Math.sqrt(m[2]);
          if (m[2] > H * H * 0.006 && r() < 0.72) { var q = [m[0] + e[0] * o, m[1] + e[1] * o], u = [q[0] - e[0], q[1] - e[1]], v = [q[0] + e[0], q[1] + e[1]]; add(cut(P, u, v)); add(cut(P, v, u)); } else add(P);
        });
        function add(P) {
          if (P.length < 3) return; var m = mid(P), cx = m[0], cy = m[1], L = [], j, xr = -1e9; if (m[2] < 60) return; P.forEach(function (p) { if (p[0] > xr) xr = p[0]; });
          for (j = 0; j < n; j++) { var yy = y0 + j * G + 0.5, xa = 1e9, xb = -1e9; P.forEach(function (p, i) { var q = P[(i + 1) % P.length]; if ((p[1] - yy) * (q[1] - yy) > 0 || p[1] === q[1]) return; var x = lerp(p[0], q[0], (yy - p[1]) / (q[1] - p[1])); if (x < xa) xa = x; if (x > xb) xb = x; }); if (xb - xa > 0.5) L.push(j, xa, xb); }
          var d = Math.sqrt((cx - ix) * (cx - ix) + (cy - iy) * (cy - iy)) + 1;
          cells.push({ P: P, L: L, x: cx, y: cy, xr: xr, d: d, ux: (cx - ix) / d, uy: (cy - iy) / d, ra: (r() - 0.5) * 2, rt: 0.3 + 0.7 * r(), w: 0.5 + 1.1 * r() * r() * 1.1, ph: r() * TAU, rx: r() - 0.5, ry: r() - 0.5, p1: r() * TAU, p2: r() * TAU });
        }
        cells.sort(function (a, b) { return b.x - a.x; });
      },
      draw: function (g, T, p) {
        var front = lerp(W * 1.5, rest, inout((T - 1800) / 2700)), hit = (T - 700) / 1300 * W, go = -20 + (W + 60) * inout(T / 1100), i, j, k, c, span = W * 0.62, yy, xa, xb;
        for (k = 0; k < 4; k++) { var to = p.on > 0.2 && p.my > li[k].y - 30 && p.mx > li[k].x - 16 && p.mx < li[k].r + 16 && p.my < li[k].b + 10 ? 1 : 0; hot[k] += (to - hot[k]) * 0.06; }
        /* Where the light begins in each line, and how much weight it gains. */
        function from(j) { return front + W * (0.005 + 0.1 * jit[j]); }
        for (i = 0; i < cells.length; i++) {
          c = cells[i]; var am = clamp((front - c.xr) / span, 0, 1); am = am * am * (3 - 2 * am) * ease((hit - c.d) / (W * 0.5));
          var dx = p.mx - c.x, dy = p.my - c.y, nl = Math.sqrt(dx * dx + dy * dy) + 20, near = p.on * bell(nl, 150) * am;
          var an = am * (c.ra * 0.3 + 0.015 * sin(T * 0.0006 + c.p1)) + near * 0.16 * c.ra, k2 = 1 - am * (1 - cos(c.rt * 1.15)), sc = 1 - 0.05 * am, ex = am * 12, tx = c.x + c.ux * ex + c.rx * 14 * am + 2.4 * am * sin(T * 0.0005 + c.p2) - near * 16 * dx / nl, ty = c.y + c.uy * ex * 0.8 + c.ry * 14 * am + 2.4 * am * cos(T * 0.00043 + c.p1) - near * 16 * dy / nl;
          /* Tilt squeezes the piece across one axis, then it turns and shifts. */
          var cp = cos(c.ph), sp = sin(c.ph), ca = cos(an) * sc, sa = sin(an) * sc, m11 = cp * cp + k2 * sp * sp, m12 = (1 - k2) * cp * sp, m22 = sp * sp + k2 * cp * cp, a = ca * m11 - sa * m12, b = ca * m12 - sa * m22, d = sa * m11 + ca * m12, e = sa * m12 + ca * m22;
          if (am > 0.002) { g.beginPath(); for (j = 0; j < c.P.length; j++) { var X = c.P[j][0] - c.x, Y = c.P[j][1] - c.y; g.lineTo(tx + a * X + b * Y, ty + d * X + e * Y); } g.fillStyle = C.night; g.fill(); }
          var o = am > 0.002 ? 0 : 0.5, L = c.L, hk = 0; for (k = 0; k < 4; k++) hk += hot[k] * bell(c.x - li[k].x - 100, W * 0.1);
          g.beginPath(); for (j = 0; j < L.length; j += 3) { yy = y0 + L[j] * G + 0.5 - c.y; xa = L[j + 1] - o; xb = Math.min(L[j + 2] + o, go - 160 * jit[L[j]] * (1 - go / W)); if (xb > xa) { g.moveTo(tx + a * (xa - c.x) + b * yy, ty + d * (xa - c.x) + e * yy); g.lineTo(tx + a * (xb - c.x) + b * yy, ty + d * (xb - c.x) + e * yy); } }
          A.ink(g, C.mist, lerp(1, c.w, am) + 0.5 * hk * am);
        }
        /* Whole again, every line gains weight until the sheet is nearly solid. */
        if (front < W) { g.beginPath(); for (j = 0; j < n; j++) { yy = y0 + j * G + 0.5; xa = from(j); xb = W + 10; if (xa >= W) continue; g.moveTo(xa, yy); for (i = 1; i <= 14; i++) g.lineTo(X = lerp(xa, xb, i / 14), yy - 0.5 - (1.15 + 0.25 * hot[3]) * step(X, xa, W + W * 0.04)); for (i = 14; i > 0; i--) g.lineTo(X = lerp(xa, xb, i / 14), yy + 0.5 + (1.15 + 0.25 * hot[3]) * step(X, xa, W + W * 0.04)); g.lineTo(xa, yy + 0.5); } g.fillStyle = C.cream; g.fill(); }
      }
    };
  });

  /* 2. The report. A book seen from low down at its foot: every page is a
     curve from the spine, and one page in it is solid, the one that is signed.
     Pages keep turning, one behind the other. w is how far a page has come:
     below 0 it waits on the right, from 0 to F it is in the air, past F it
     lies on the left. */
  KG.scene('.sx-report', function (s) {
    var cam = KG.camera(), L, B, b, sm, li, NU = 36, F = 5, M = 7, N = 64, RU = [], X = new Float32Array(37), Y = new Float32Array(37), psi = 0, pl = { x: 0.6, v: 0 }, hold = { x: 0, v: 0 }, last = 0, TXT = [], SIG = [], nT, YAW = 0.62, PIT = 0.36, LOOK = 1.9;
    for (var i = 0; i <= NU; i++) RU.push(Math.pow(i / NU, 1.5));
    /* The shape of a page that lies on the right at height h in the block. */
    function lie(u, h) { return lerp(0.03, 1.3, h) * Math.exp(-u / 0.16) - 0.2 * h * step(u, 0.12, 1); }
    /* Fill X, Y with one page. t: 0 lies right, 1 lies left. */
    function page(t, hr, hl, grow) {
      var i, x, y, a, du, k, um; x = lerp((1 - hr) * 0.03, -(1 - hl) * 0.03, t) * L; y = lerp(hr, hl, t) * 0.04 * L; X[0] = x; Y[0] = y;
      for (i = 1; i <= NU; i++) { um = (RU[i] + RU[i - 1]) / 2; du = (RU[i] - RU[i - 1]) * L * grow; k = t <= 0 ? 0 : t >= 1 ? 1 : inout(t * 1.4 - 0.4 * um); a = k === 0 ? lie(um, hr) : k === 1 ? PI - lie(um, hl) : lerp(lie(um, hr), PI - lie(um, hl), k); x += cos(a) * du; y += sin(a) * du; X[i] = x; Y[i] = y; }
    }
    function to(g, x, y, z, m) { var o = cam.at(x, y, z); if (m) g.moveTo(o[0], o[1]); else g.lineTo(o[0], o[1]); }
    /* A point on the page at u, in steps of the curve, and at depth z. */
    function at(v, z) { var i = Math.min(NU - 1, v | 0), f = v - i; return cam.at(lerp(X[i], X[i + 1], f), lerp(Y[i], Y[i + 1], f), z); }
    function idx(u) { return Math.pow(u, 1 / 1.5) * NU; }
    function line(g, z, a, c, on) { var o = at(a, z), i; if (on) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]); if (c > a) for (i = Math.floor(a) + 1; i < c; i++) { o = cam.at(X[i], Y[i], z); g.lineTo(o[0], o[1]); } else for (i = Math.ceil(a) - 1; i > c; i--) { o = cam.at(X[i], Y[i], z); g.lineTo(o[0], o[1]); } o = at(c, z); g.lineTo(o[0], o[1]); }
    /* One page as a surface. Where it bends out of sight it is cut in two, and
       the part nearer the spine goes first, so the fold hides what it should.
       only: 1 for that first part alone, 2 for the rest. */
    function sheet(g, k, signed, only) {
      var i, j, z0 = B / 2, z1 = -B / 2, o, n0 = at(0, z0).slice(), f0 = at(0, z1).slice(), n1, f1, c, was = 0, cuts = [0], side = [], t = TXT[mod(k, TXT.length)], m;
      for (i = 1; i <= NU; i++) { n1 = cam.at(X[i], Y[i], z0).slice(); f1 = cam.at(X[i], Y[i], z1).slice(); c = ((n1[0] - n0[0]) * (f0[1] - n0[1]) - (n1[1] - n0[1]) * (f0[0] - n0[0])) / (RU[i] - RU[i - 1]); if (i > 1 && c * was < 0) { cuts.push(i - 1.5 + was / (was - c) ); side.push(was > 0); } was = c; n0 = n1; f0 = f1; }
      cuts.push(NU); side.push(was > 0);
      for (m = 0; m < side.length; m++) {
        var a = Math.max(0, cuts[m]), b = cuts[m + 1]; if (b - a < 0.001 || only === 1 && m || only === 2 && !m) continue;
        g.beginPath(); line(g, z0, a, b); line(g, z1, b, a, true); g.closePath(); g.fillStyle = signed ? C.cream : C.night; g.fill(); if (!signed) A.ink(g, C.mist);
        g.beginPath(); for (j = 0; j < (signed ? nT * 0.62 : nT); j++) { var u0 = Math.max(a, idx(0.13)), u1 = Math.min(b, idx(0.13 + 0.75 * t[j])); if (t[j] && u1 > u0) line(g, lerp(z1, z0, 0.1 + 0.8 * j / (nT - 1)), u0, u1); } A.ink(g, C.smoke);
        if (signed && !side[m]) { u0 = Math.max(a, idx(0.36)); u1 = Math.min(b, idx(0.9)); if (u1 > u0) { g.beginPath(); line(g, lerp(z1, z0, 0.865), u0, u1); A.ink(g, C.night, sm ? 1.2 : 1.6); }
          var on = false; g.beginPath(); for (i = 0; i < SIG.length; i += 2) { var v = SIG[i], z = SIG[i + 1], ok = v >= a && v <= b; if (i && ok !== on) { var e = v > b || SIG[i - 2] > b ? b : a, w = (e - SIG[i - 2]) / (v - SIG[i - 2]); o = at(e, lerp(SIG[i - 1], z, w)); if (ok) g.moveTo(o[0], o[1]); else g.lineTo(o[0], o[1]); } if (ok) { o = at(v, z); if (!i) g.moveTo(o[0], o[1]); else g.lineTo(o[0], o[1]); } on = ok; } g.lineJoin = 'round'; A.ink(g, C.night, sm ? 1.6 : 2.6); g.lineJoin = 'miter'; }
      }
    }
    return {
      settle: 4200, live: true,
      build: function () {
        b = s.box('.sx-art'); sm = s.W < 1001; var w = sm ? s.W : b.r, r = KG.rng(5), i, j; li = [].map.call(s.host.querySelectorAll('.sx-rows li'), function (e) { return s.box(e); });
        L = sm ? Math.min(s.W * 0.5, 330) : Math.min(w * 0.54, 640); nT = sm ? 18 : 30; F = 5;
        /* As large as fits with its lowest corner clear of the section's end. */
        for (i = 0; i < 12; i++, L *= 0.98) { B = L * 1.32; cam.set(YAW, PIT, L * 5.2, 1, w * (sm ? 0.46 : 0.368), b.y + b.h * (sm ? 0.62 : 0.545), L * 0.2); if (cam.at(-L * 1.05, -5, B / 2)[1] < s.H - (sm ? 16 : 36)) break; }
        TXT = []; for (i = 0; i < 13; i++) { var t = []; for (j = 0; j < nT; j++) t.push(r() > 0.84 ? 0 : r() > 0.78 ? 0.3 + 0.5 * r() : 1); TXT.push(t); }
        /* A signature: a tall first letter, a hurried middle, one long tail. */
        var H = [0, 0.1, 0.03, -0.5, 0.1, -0.95, 0.13, -0.6, 0.07, 0.28, 0.03, 0.42, 0.06, 0.02, 0.19, -0.42, 0.24, -0.3, 0.2, 0.12, 0.26, 0.16, 0.32, -0.3, 0.33, 0.1, 0.38, -0.08, 0.41, -0.26, 0.43, 0.06, 0.48, 0.05, 0.53, -0.88, 0.5, -0.5, 0.52, 0.12, 0.58, -0.06, 0.62, -0.2, 0.64, 0.08, 0.71, -0.02, 0.8, -0.12, 0.9, 0.02, 1, -0.22];
        SIG = []; for (i = 0; i + 1 < H.length / 2; i++) for (j = 0; j < 10; j++) { var v = j / 10, c = function (o) { var n = function (d) { return H[2 * clamp(i + d, 0, H.length / 2 - 1) + o]; }; return 0.5 * (2 * n(0) + (n(1) - n(-1)) * v + (2 * n(-1) - 5 * n(0) + 4 * n(1) - n(2)) * v * v + (3 * n(0) - n(-1) - 3 * n(1) + n(2)) * v * v * v); }; SIG.push(idx(0.36 + 0.54 * c(0)), lerp(-B / 2, B / 2, 0.835 + 0.17 * c(1))); }
      },
      draw: function (g, T, p) {
        var dt = clamp((T - last) / 1000, 0, 0.05), i, k, m, h, pick = -1; last = T;
        for (k = 0; k < 4; k++) if (p.on > 0.2 && p.mx > li[k].x - 16 && p.my > li[k].y - 12 && p.my < li[k].b + 12) pick = k;
        KG.follow(pl, pick < 0 ? 0.6 : [0.12, 0.36, 0.6, 0.84][pick], dt, 1.1);
        /* Hover a part and the book opens there; for the sign-off it waits at the signed page. */
        KG.follow(hold, pick === 3 ? 1 : 0, dt, 0.8); var ahead = mod(psi + (pl.x - 0.6) * 20, M); if (ahead > M / 2) ahead -= M; psi += dt * (0.2 * (1 - hold.x) - hold.x * ahead);
        /* The pointer is a breath of air: pages lean away from it. */
        var wind = p.on * 0.07 * Math.tanh((cam.at(0, L * 0.6, 0)[0] - p.mx) / L) * step(b.r + 60 - p.mx, 0, 120);
        var intro = KG.still ? 1 : inout((T - 500) / 3500), P = pl.x * lerp(0.04, 1, intro), base = LOOK + psi + (pl.x - 0.6) * 20 - 15 * (1 - intro), Ph = base - 0.62 * sin((base - LOOK) * TAU / M), grow = KG.still ? 1 : ease(T / 900);
        var nR = N * (1 - P) + 0.01, nL = N * P + 0.01, HR = Math.sqrt(1 - P), HL = Math.sqrt(P);
        function high(d, n, H) { var q = clamp(1 - d / n, 0, 1); return H * Math.pow(q, 1.6); }
        function signed(k) { return k >= 0 && mod(k, M) === 0; }
        /* The block on each side, as the edges of its pages. */
        function block(side) {
          var first = side > 0 ? Math.floor(Ph) + 1 : Math.ceil(Ph - F) - 1, n = side > 0 ? nR : nL, H = side > 0 ? HR : HL, d; k = first; h = high(side > 0 ? k - Ph : Ph - F - k, n, H); page(side > 0 ? 0 : 1, h, h, grow); sheet(g, k, signed(k));
          g.beginPath(); line(g, B / 2, 0, NU); page(side > 0 ? 0 : 1, 0, 0, grow); line(g, B / 2, NU, 0, true); g.fillStyle = C.night; g.fill();
          g.beginPath(); for (i = 0; ; i++) { k = first + i * side; d = side > 0 ? k - Ph : Ph - F - k; if (d > n) break; h = high(d, n, H); page(side > 0 ? 0 : 1, h, h, grow); line(g, B / 2, 0, NU); if (side < 0) { to(g, X[NU], Y[NU], B / 2, true); to(g, X[NU], Y[NU], -B / 2); } } A.ink(g, C.mist);
          for (i = 0; i < 12; i++) { k = first + i * side; if (!signed(k)) continue; d = side > 0 ? k - Ph : Ph - F - k; h = high(d, n, H); page(side > 0 ? 0 : 1, h, h, grow); g.beginPath(); line(g, B / 2, 0, NU); A.ink(g, C.cream, 1 + 2 * Math.exp(-d / 2)); }
        }
        function fly(k, only) { var t = (Ph - k) / F; page(t - wind * sin(PI * t), HR, HL, grow); sheet(g, k, signed(k), only); }
        /* What still stands is behind the left side, what has bent over is in front. */
        var a = Math.ceil(Ph - F), z = Math.floor(Ph); block(1); for (k = z; k >= a; k--) fly(k, 1); block(-1); for (k = a; k <= z; k++) fly(k, 2);
        g.beginPath(); to(g, -L * 1.05 * grow, -5, B / 2, true); to(g, L * 1.05 * grow, -5, B / 2); A.ink(g, C.cream, sm ? 2 : 3);
      }
    };
  });
})();
