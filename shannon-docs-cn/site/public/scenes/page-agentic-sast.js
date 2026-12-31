/* The Agentic SAST page's own drawings, between the hero and the closing.
   Black and white, hairlines, every one built around where its words stand. */
(function () {
  var KG = window.KG; if (!KG || !KG.art) return;
  var A = KG.art, C = KG.C, q = A.q, bell = A.bell, step = A.step, mod = A.mod, lerp = KG.lerp, clamp = KG.clamp, ease = KG.ease, inout = KG.inout, sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
  function seg(g, a, b, c, d) { g.moveTo(a, b); g.lineTo(c, d); }

  /* 1. Six flaws. The same lines of code run off the right edge six times, and
     each flaw breaks them its own way. One canvas for the whole list. */
  KG.scene('.sx-flaws', function (s) {
    var rows = [], t0 = [], N, G, sm, hot = [0, 0, 0, 0, 0, 0], now, P;
    /* The pointer parts the lines it passes between. */
    function push(x, y) { var d = (y - P.my) / 26, e = (x - P.mx) / 70; return P.on < 0.01 || d * d > 9 || e * e > 9 ? 0 : P.on * 15 * d * Math.exp(-d * d - e * e); }
    /* Lines j in [0, N) from a to b. f(x, o, j) is how far each is pushed. */
    function lines(g, y, a, b, f, tone, w, pick) {
      g.beginPath(); for (var j = 0; j < N; j++) { if (pick && !pick(j)) continue; var o = (j - (N - 1) / 2) * G, first = true; if (b <= a) continue;
        for (var x = a; ; x += 7) { if (x > b) x = b; var yy = y + o + (f ? f(x, o, j) : 0); yy += push(x, yy); if (first) { g.moveTo(x, yy); first = false; } else g.lineTo(x, yy); if (x >= b) break; } }
      A.ink(g, tone, w);
    }
    function curve(g, f, n, a, b, tone, w) { g.beginPath(); A.curve(g, function (u) { f(u); q[1] += push(q[0], q[1]); }, n, a, b); A.ink(g, tone, w); }
    /* A short bright stretch running along a path. */
    function run(g, f, speed, off, len, w) { var u = mod(now * speed + off, 1 + len); curve(g, f, 16, clamp(u - len, 0, 1), clamp(u, 0, 1), C.cream, w || 2.4); }
    var F = [
      /* SQL injection: a foreign line drops in, and everything after it changes. */
      function (g, r, W, go, t, h) {
        var fx = r.f, half = (N - 1) / 2 * G, y = r.y, sx = fx - (sm ? 90 : 190), sy = y - half - 24, room = 15 + 7 * h;
        function f(x, o, j) { var k = step(x, fx - 46, fx + 54); return (o > 0 ? 1 : o < 0 ? -1 : 0) * room * k * Math.exp(-Math.abs(o) / (half * 0.9)) + k * step(x, fx, fx + 320) * (4 + 3 * h) * sin(x * 0.026 - now * 0.0022 + j * 0.5); }
        lines(g, y, r.x, lerp(r.x, W, go), f, C.stone, 1, function (j) { return j !== (N - 1) / 2; });
        lines(g, y, r.x, Math.min(fx - 40, lerp(r.x, W, go)), null, C.stone, 1, function (j) { return j === (N - 1) / 2; });
        var f2 = function (k) { return function (u) { var x = lerp(sx, W + 10, u), m = step(x, sx + 20, fx + 10); q[0] = x; q[1] = lerp(sy, y, m) + k * 3.6 + step(x, fx, fx + 320) * 4 * sin(x * 0.026 - now * 0.0022 + 3.5); }; }, up = ease((t - 700) / 1300);
        if (up > 0) { for (var k = -1; k < 2; k++) curve(g, f2(k), 70, 0, up, C.cream, 1.6); A.dot(g, sx, sy, 7, C.night); g.beginPath(); A.ring(g, sx, sy, 7); A.ink(g, C.cream, 1.6); }
      },
      /* XSS: the input reaches the page and goes off inside it. */
      function (g, r, W, go, t, h) {
        var fx = r.f, half = (N - 1) / 2 * G, y = r.y, w = sm ? 62 : 92, top = y - half - 10, bot = y + half + 10, e = lerp(r.x, W, go), i;
        lines(g, y, r.x, Math.min(e, fx - w), null, C.stone); if (e > fx + w) lines(g, y, fx + w, e, null, C.stone);
        g.beginPath(); seg(g, r.x, y, Math.min(e, fx - w), y); A.ink(g, C.cream, 2.2);
        if (e > fx - w) { var up = ease((t - 700) / 900); g.strokeStyle = C.cream; g.lineWidth = 1.4; g.strokeRect(fx - w, top, 2 * w, (bot - top) * up + 0.01); g.beginPath(); seg(g, fx - w, top + 14, fx + w, top + 14); A.ink(g, C.mist);
          var cy = y + 7, go2 = ease((t - 1300) / 900); if (go2 > 0) { g.save(); g.beginPath(); g.rect(fx - w + 1, top + 15, 2 * w - 2, bot - top - 16); g.clip(); g.beginPath(); for (i = 0; i < 64; i++) { var a = i / 64 * TAU + now * 0.00007, R = (16 + (w * 1.25 + 14 * h) * (0.42 + 0.58 * Math.abs(sin(i * 2.399 + now * 0.0011)))) * go2; seg(g, fx + cos(a) * 10, cy + sin(a) * 10, fx + cos(a) * R, cy + sin(a) * R); } A.ink(g, C.cream); g.beginPath(); seg(g, fx - w, y, fx - 10, cy); A.ink(g, C.cream, 2.2); A.dot(g, fx, cy, 4.5 + h); g.restore(); } }
      },
      /* SSRF: the server is sent out through the wall and comes back inside. */
      function (g, r, W, go, t, h) {
        var fx = r.f, half = (N - 1) / 2 * G, y = r.y, sx = fx - (sm ? 42 : 80), R = sm ? 24 : 30, wx = fx + (sm ? 26 : 46), e = lerp(r.x, W, go), lp = half - 10, reach = (sm ? 70 : 130) + 16 * h;
        lines(g, y, r.x, Math.min(e, sx), null, C.stone); if (e > wx + 8) lines(g, y, wx + 8, e, null, C.smoke, 1, function (j) { return j % 2 === 0; });
        A.dot(g, sx, y, R, C.night); g.beginPath(); A.hatch(g, sx, y, R, 0.785, 4); A.ink(g, C.mist); g.beginPath(); A.ring(g, sx, y, R); A.ink(g, C.cream, 1.4);
        g.fillStyle = C.cream; var top = y - half - 10, H = 2 * half + 20, up = ease((t - 500) / 700), a = y - lp, b = y + lp; g.fillRect(wx, top, 4, (a - 7 - top) * up); g.fillRect(wx, a + 7, 4, (b - a - 14) * up); g.fillRect(wx, b + 7, 4, (top + H - b - 7) * up);
        var f = function (u) { var L1 = 0.3, L2 = 0.7; if (u < L1) { var k = u / L1; q[0] = lerp(sx + R * 0.6, wx + reach * 0.45, k); q[1] = lerp(y - R * 0.8, a, step(k, 0, 0.45)); } else if (u < L2) { var m = (u - L1) / (L2 - L1) * PI - PI / 2; q[0] = wx + reach * 0.45 + cos(m) * reach * 0.55; q[1] = y + sin(m) * lp; } else { var n = (u - L2) / (1 - L2); q[0] = lerp(wx + reach * 0.45, sx - R * 0.1, n); q[1] = lerp(b, y + R + 8, step(n, 0.5, 1)); } }, gp = ease((t - 1000) / 1600);
        if (gp > 0) { g.beginPath(); A.curve(g, f, 60, 0, gp); g.lineWidth = 7; g.strokeStyle = C.night; g.stroke(); A.curve(g, f, 1, 0, 0); curve(g, f, 60, 0, gp, C.cream, 1.6); if (gp >= 1) run(g, f, 0.00032, 0, 0.16, 3); }
      },
      /* Traversal: folder inside folder, and a path that climbs out of all. */
      function (g, r, W, go, t, h) {
        var fx = r.f, half = (N - 1) / 2 * G, y = r.y, K = sm ? 6 : 8, dx = (sm ? 11 : 17) + 2 * h, dy = (half + 8) / K, i, e = lerp(r.x, W, go), L = fx - K * dx - 8;
        lines(g, y, r.x, Math.min(e, L), null, C.stone); g.beginPath(); for (i = 1; i <= K; i++) { var u = ease((t - 300 - i * 90) / 500); if (u <= 0) continue; g.rect(fx - (i * dx + 8) * u, y - i * dy * u, 2 * (i * dx + 8) * u, 2 * i * dy * u); } A.ink(g, C.mist);
        var pts = [[fx, y]]; for (i = 1; i <= K; i++) { pts.push([fx + (i - 1) * dx, y - (i + 0.45) * dy + dy * 0.5 - 2]); pts.push([fx + i * dx, y - (i + 0.45) * dy + dy * 0.5 - 2]); } pts.push([fx + K * dx + 34, pts[pts.length - 1][1]]); pts.push([W + 10, pts[pts.length - 1][1]]);
        function walk(a, b, tone, w) { var tot = 0, i, d, L = []; for (i = 1; i < pts.length; i++) { d = Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } a *= tot; b *= tot; var acc = 0, on = false; g.beginPath(); for (i = 0; i < L.length; i++) { var s0 = Math.max(a, acc), s1 = Math.min(b, acc + L[i]); if (s1 > s0) { var k0 = (s0 - acc) / L[i], k1 = (s1 - acc) / L[i], p0 = pts[i], p1 = pts[i + 1]; if (!on) { g.moveTo(lerp(p0[0], p1[0], k0), lerp(p0[1], p1[1], k0)); on = true; } g.lineTo(lerp(p0[0], p1[0], k1), lerp(p0[1], p1[1], k1)); } acc += L[i]; } A.ink(g, tone, w); }
        var up = inout((t - 1100) / 1500); if (up > 0) { walk(0, up, C.cream, 2.4); A.dot(g, fx, y, 4); if (up >= 1) { var u2 = mod(now * 0.00026, 1.2); walk(clamp(u2 - 0.12, 0, 1), clamp(u2, 0, 1), C.cream, 5); } }
      },
      /* Weak crypto: equal blocks come out equal, so the picture still shows. */
      function (g, r, W, go, t, h) {
        var fx = r.f - (sm ? 40 : 90), half = (N - 1) / 2 * G, y = r.y, e = lerp(r.x, W, go), z = sm ? 6 : 6.5, rows = Math.floor((2 * half + 10) / z), top = y - rows * z / 2, i, j, sp = sm ? 130 : 170, Rr = half * 0.98, Ri = Rr * 0.5, sh = now * 0.014;
        function d(x, yy) { var k = mod(x - sh, sp) - sp / 2; k = k * k + (yy - y) * (yy - y); return k < Rr * Rr && k > Ri * Ri; }
        g.beginPath(); for (j = 0; j < rows; j++) for (i = 0; ; i++) { var x = r.x + i * z * 0.5; if (x >= Math.min(e, fx - 12)) break; if (d(x, top + (j + 0.5) * z)) seg(g, x, top + (j + 0.5) * z + push(x, top + j * z), Math.min(x + z * 0.5, fx - 12), top + (j + 0.5) * z + push(x, top + j * z)); } A.ink(g, C.cream, 1.6);
        g.beginPath(); for (j = 0; j < rows; j++) seg(g, r.x, top + (j + 0.5) * z, Math.min(e, fx - 12), top + (j + 0.5) * z); A.ink(g, C.rule);
        g.fillStyle = C.cream; g.fillRect(fx - 5, top, 3, rows * z * ease(t / 700)); if (e < fx) return;
        var P1 = [], cols = Math.ceil((Math.min(e, W) - fx) / z); g.beginPath(); for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) { var X = fx + 4 + i * z, Y = top + j * z; if (d(X + z / 2, Y + z / 2)) P1.push(X, Y); else seg(g, X + 1, Y + z / 2, X + z - 2.5, Y + z / 2); } A.ink(g, C.rule);
        g.beginPath(); for (i = 0; i < P1.length; i += 2) { seg(g, P1[i] + 1, P1[i + 1] + z - 1.5, P1[i] + z - 1.5, P1[i + 1] + 1); seg(g, P1[i] + 1, P1[i + 1] + 1, P1[i] + z - 1.5, P1[i + 1] + z - 1.5); } A.ink(g, C.cream, 1 + 0.4 * h);
      },
      /* Cookies and CORS: three rings, every one of them standing open. */
      function (g, r, W, go, t, h) {
        var fx = r.f, half = (N - 1) / 2 * G, y = r.y, e = lerp(r.x, W, go), R = half + 10, i, k;
        function f(x, o) { var d = (x - fx) / (R * 1.5), b = Math.exp(-d * d * d * d); return Math.abs(o) < 14 ? 0 : (o > 0 ? 1 : -1) * Math.max(0, R + 6 + Math.abs(o) * 0.22 - Math.abs(o)) * b; }
        lines(g, y, r.x, e, f, C.stone, 1, function (j) { return Math.abs(j - (N - 1) / 2) > 1; }); lines(g, y, r.x, e, f, C.cream, 1.6, function (j) { return Math.abs(j - (N - 1) / 2) <= 1; });
        for (i = 0; i < 3; i++) { var rr = R * (1 - i * 0.27), up = ease((t - 400 - i * 200) / 800), gap = 0.34 + 0.1 * i + 0.1 * h, w = 0.2 * sin(now * 0.0007 + i * 2.1); if (up <= 0) continue; g.beginPath(); for (k = 0; k < 3; k++) { var q0 = rr - k * 3; if (q0 < 4) continue; g.moveTo(fx + cos(gap + w) * q0, y + sin(gap + w) * q0); g.arc(fx, y, q0, gap + w, gap + w + (PI - 2 * gap) * up); g.moveTo(fx + cos(PI + gap + w) * q0, y + sin(PI + gap + w) * q0); g.arc(fx, y, q0, PI + gap + w, PI + gap + w + (PI - 2 * gap) * up); } A.ink(g, i ? C.mist : C.cream); }
        A.dot(g, fx, y, 5 + h);
      }
    ];
    return {
      settle: 3600, live: true,
      build: function () { sm = s.W < 761; N = sm ? 13 : 15; G = sm ? 6.5 : 7.4; rows = [].map.call(s.host.querySelectorAll('.sx-strip'), function (e, i) { var b = s.box(e); return { x: sm ? -8 : b.x, y: b.y + b.h / 2 + (i === 0 ? 6 : 0), f: sm ? s.W * 0.5 : b.x + Math.min(b.w * 0.52, 330), h: s.box(e.parentNode).h }; }); },
      draw: function (g, T, p) {
        var top = KG.still ? -1e6 : s.host.getBoundingClientRect().top, vh = window.innerHeight; now = T; P = p;
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i]; if (t0[i] == null) { if (top + r.y < vh * 0.9) t0[i] = KG.still ? -1e5 : T; else continue; }
          var t = T - t0[i], to = p.on > 0.2 && Math.abs(p.my - r.y) < r.h / 2 ? 1 : 0; hot[i] += (to - hot[i]) * 0.07;
          F[i](g, r, s.W + 8, inout(t / 1500), t, hot[i]);
        }
      }
    };
  });

  /* 2. The review. Every thread enters on the left. The tainted ones light at
     the gate, cross the files, meet the sanitizer, then the reviewer. One
     holds. On a phone the same drawing stands upright beside the steps. */
  KG.scene('.sx-review', function (s) {
    var v, L, M, cy, Hw, X, floor, TH, li, hot = [0, 0, 0, 0], SH = 6, sheets;
    function put(g, a, c, m) { if (v) { var t = a; a = c; c = t; } if (m) g.moveTo(a, c); else g.lineTo(a, c); }
    return {
      settle: 4200, live: true,
      build: function () {
        var f = s.box('.sx-field'), r = KG.rng(11), i, k; li = [].map.call(s.host.querySelectorAll('.sx-cols li'), function (e) { return s.box(e); });
        v = Math.abs(li[0].x - li[1].x) < 4; floor = li[v ? 3 : 0].y - 26; var two = !v && li[2].y > li[0].y + 4;
        if (v) { L = li[3].b + 10; cy = 58; Hw = 44; M = 26; X = li.map(function (b) { return (b.y + b.b) / 2; }); X.start = f.y + 30; }
        else { L = s.W + 20; cy = f.y + f.h * 0.5; Hw = f.h * 0.37; M = 60; X = two ? [0.16, 0.41, 0.66, 0.86].map(function (u) { return u * s.W; }) : li.map(function (b, i) { return b.x + Math.min(b.w / 2, [70, 118, 108, 96][i]); }); X.start = -20; }
        var u = v ? 46 : Math.min(38, (X[1] - X[0]) * 0.13); sheets = []; for (k = 0; k < SH; k++) sheets.push(X[1] + (k - (SH - 1) / 2) * (v ? 15 : u));
        /* Which threads are tainted, and where each of those ends. */
        var T = v ? [2, 5, 8, 11, 14, 17, 20, 23] : [3, 8, 12, 17, 21, 26, 30, 35, 39, 44, 48, 52, 56], nT = T.length, pass = v ? [1, 4, 6] : [1, 4, 6, 8, 11], keep = v ? 4 : 6, perm = []; for (k = 0; k < SH; k++) { var o = [], j, x; for (i = 0; i < M; i++) o.push(i); for (i = 0; i < M * 1.6; i++) { j = Math.floor(r() * M); x = clamp(j + Math.floor((r() - 0.5) * M * 0.5), 0, M - 1); var tt = o[j]; o[j] = o[x]; o[x] = tt; } perm.push(o); }
        TH = [];
        for (i = 0; i < M; i++) {
          var lane = i / (M - 1) * 2 - 1, ti = T.indexOf(i), K = [[X.start, lane * Hw * 1.14], [X[0], lane * Hw * 0.92]], end, fall = 0; for (k = 0; k < SH; k++) K.push([sheets[k], (perm[k][i] / (M - 1) * 2 - 1) * Hw * 0.82]);
          if (ti < 0) { k = 3 + Math.floor(r() * (SH - 0.01)); k = Math.min(k, SH + 1); K.length = Math.max(4, k + 1); end = K[K.length - 1][0]; }
          else {
            var y2 = ((ti + 0.5) / nT * 2 - 1) * Hw * 0.8, pi = pass.indexOf(ti); K.push([X[2] - (v ? 12 : 22), y2]);
            if (pi < 0) end = X[2] - (v ? 6 : 13);
            else if (ti === keep) { K.push([X[2] + 30, y2], [X[3], 0]); end = L; }
            else { var yr = (pi - (pass.length - 1) / 2) * (v ? 12 : 26); K.push([X[2] + 30, y2], [X[3] - (v ? 8 : 20), yr]); end = X[3] - (v ? 8 : 20); fall = pi + 1; }
          }
          TH.push({ k: K, end: end, taint: ti >= 0, stop: ti >= 0 && pass.indexOf(ti) < 0, fall: fall, keep: ti === keep, n: ti, ph: r() * 2000, sp: 0.16 + r() * 0.08 });
        }
        TH.forEach(function (t) { t.p = []; var a, st = v ? 6 : 9; for (a = X.start; a < t.end; a += a > sheets[0] - 12 && a < sheets[SH - 1] + 30 ? (v ? 2 : 3) : st) t.p.push(a, at(t, a)); t.p.push(t.end, at(t, t.end)); });
        function at(t, a) { var K = t.k, i = 1; while (i < K.length && a > K[i][0]) i++; if (i >= K.length) return K[K.length - 1][1]; return lerp(K[i - 1][1], K[i][1], inout((a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); }
      },
      draw: function (g, T, p) {
        var go = lerp(X.start, L + 10, inout(T / 3400)), i, k, j, pa = v ? p.my : p.mx, pc = v ? p.mx : p.my, sc = v ? 0.42 : 1;
        for (k = 0; k < 4; k++) { var to = p.on > 0.2 && (v ? p.my > li[k].y && p.my < li[k].b : Math.abs(p.mx - X[k]) < 120) ? 1 : 0; hot[k] += (to - hot[k]) * 0.07; }
        function dis(t, a, c) { var w = (1 - step(a, X[0] - 160 * sc, X[0])), y = c + sc * w * (15 * sin(a * 0.014 + t.ph + T * 0.0007) + 7 * sin(a * 0.031 - t.ph + T * 0.0011)), d = (cy + y - pc) / 24, e = (a - pa) / 60; if (p.on > 0.01 && d * d < 9 && e * e < 9) y += p.on * 14 * sc * d * Math.exp(-d * d - e * e); return cy + y; }
        function path(t, a0, a1) { var P = t.p, on = false, i, n = P.length; a1 = Math.min(a1, go, t.end); if (a1 <= a0) return; for (i = 0; i < n; i += 2) { if (P[i] < a0) continue; if (!on && i > 1 && P[i] > a0) { put(g, a0, dis(t, a0, lerp(P[i - 1], P[i + 1], (a0 - P[i - 2]) / ((P[i] - P[i - 2]) || 1))), true); on = true; } if (P[i] > a1) break; put(g, P[i], dis(t, P[i], P[i + 1]), !on); on = true; } if (on && i < n && i > 0) { var u = (a1 - P[i - 2]) / (P[i] - P[i - 2]); put(g, a1, dis(t, a1, lerp(P[i - 2 + 1], P[i + 1], u)), false); } }
        function yAt(t, a) { var P = t.p, i = 2; while (i < P.length - 2 && P[i] < a) i += 2; return dis(t, a, lerp(P[i - 1], P[i + 1], clamp((a - P[i - 2]) / ((P[i] - P[i - 2]) || 1), 0, 1))); }
        /* Threads: dim ones first, then the tainted from the gate on. */
        g.beginPath(); TH.forEach(function (t) { path(t, X.start, t.taint ? X[0] + 1 : t.end); }); A.ink(g, C.smoke);
        g.beginPath(); TH.forEach(function (t) { if (t.taint && !t.keep) path(t, X[0] - 8, t.end); }); A.ink(g, C.mist);
        g.beginPath(); TH.forEach(function (t) { if (t.keep) path(t, X[0] - 8, t.end); }); A.ink(g, C.cream, v ? 2.2 : 3);
        g.beginPath(); TH.forEach(function (t) { if (!t.taint) return; var h = mod(T * t.sp * sc + t.ph * 3, t.end - X[0] + 220); if (T - h / (t.sp * sc) < 1500) return; h += X[0]; path(t, Math.max(X[0], h - 46 * sc), Math.min(h, t.end)); }); A.ink(g, C.cream, v ? 1.8 : 2.2);
        /* The gate: a ring on every tainted entry. */
        TH.forEach(function (t) { if (!t.taint) return; var e = ease((T - 700 - t.n * 60) / 400); if (e <= 0) return; var y = yAt(t, X[0]), R = (v ? 3.4 : 6 + 3 * hot[0]) * e; g.beginPath(); if (v) A.ring(g, y, X[0], R); else A.ring(g, X[0], y, R); g.fillStyle = C.night; g.fill(); A.ink(g, C.cream, 1.4); });
        /* The files: sheets seen edge on, a hole where each thread goes through. */
        for (k = 0; k < SH; k++) {
          var a = sheets[k] + (k - 2.5) * 5 * hot[1] * sc, w = v ? 5 : 11, hh = Hw * 0.98, up = ease((T - 900 - k * 110) / 600); if (up <= 0) continue; hh *= up;
          g.beginPath(); put(g, a - w, cy - hh + w * 1.6, 1); put(g, a + w, cy - hh - w * 1.6); put(g, a + w, cy + hh - w * 1.6); put(g, a - w, cy + hh + w * 1.6); g.closePath(); A.ink(g, k % 2 ? C.stone : C.mist);
          g.beginPath(); TH.forEach(function (t) { if (t.end < sheets[k] - 1 || go < sheets[k]) return; var y = yAt(t, sheets[k]); if (v) g.rect(y - 1, sheets[k] - 1, 2, 2); else g.rect(sheets[k] - 1.5, y - 1.5, 3, 3); }); g.fillStyle = C.cream; g.fill();
        }
        /* The sanitizer: a comb that stops what it covers. */
        var cw = v ? 12 : 26, top = cy - Hw * 1.02, bot = cy + Hw * 1.02, st = v ? 3 : 4, up2 = ease((T - 1600) / 800), gaps = []; TH.forEach(function (t) { if (t.taint && !t.stop) gaps.push(yAt(t, X[2])); });
        g.beginPath(); for (var y = top; y <= lerp(top, bot, up2); y += st) { var near = 99; for (j = 0; j < gaps.length; j++) near = Math.min(near, Math.abs(gaps[j] - y)); near = cw / 2 * clamp((near - (v ? 2.4 : 5.5) - 3 * hot[2] * sc) / (v ? 2 : 5), 0, 1); if (near < 0.2) continue; put(g, X[2] - near, y, 1); put(g, X[2] + near, y); } A.ink(g, C.cream);
        g.beginPath(); TH.forEach(function (t) { if (!t.stop || go < t.end) return; var y = yAt(t, t.end), e = v ? 3 : 6; put(g, t.end, y - e, 1); put(g, t.end, y + e); }); A.ink(g, C.cream, 2);
        /* The reviewer: rings that push back, and what they let fall. */
        var R0 = (v ? 24 : 62) + 10 * hot[3] * sc, up3 = ease((T - 2300) / 800); if (up3 > 0) { g.beginPath(); for (j = 0; j < (v ? 4 : 8); j++) { var rr = R0 * up3 - j * (v ? 4 : 6); if (rr < 3) break; var br = 0.28 + 0.12 * sin(T * 0.0009 + j * 0.6); if (v) { g.moveTo(cy + cos(-PI / 2 + br) * rr, X[3] + sin(-PI / 2 + br) * rr); g.arc(cy, X[3], rr, -PI / 2 + br, PI * 1.5 - br); } else { g.moveTo(X[3] + cos(PI + br) * rr, cy + sin(PI + br) * rr); g.arc(X[3], cy, rr, PI + br, TAU + PI - br); } } A.ink(g, C.mist); }
        TH.forEach(function (t, i) { if (!t.fall || go < t.end) return; var y0 = yAt(t, t.end), d = [0.35, 1.1, 1.9, 2.7, 3.5][t.fall - 1], n = 18, reach = v ? 46 : floor - y0, dr = mod(T * 0.00022 + t.ph, 1); for (k = -1; k < n; k++) { var u0 = (k + dr) / n, u1 = Math.min(1, u0 + 0.6 / n); u0 = Math.max(0, u0); if (u1 <= u0) continue; var f = function (u) { var a = t.end + (v ? 10 : 38 * d) * u, c = y0 + (v ? (t.n % 2 ? 1 : -1) * 14 * d * u : 0); if (v) a += reach * u * u; else c += reach * u * u; return [a, c]; }, P0 = f(u0), P1 = f(u1); g.beginPath(); put(g, P0[0], P0[1], 1); put(g, P1[0], P1[1]); A.ink(g, u0 < 0.45 ? C.mist : u0 < 0.75 ? C.stone : C.smoke, 1.6); } });
        if (go > X[3]) A.dot(g, v ? cy : X[3], v ? X[3] : cy, v ? 4 : 7);
      }
    };
  });

  /* 3. Secrets. Ordinary strings lie low like grass. Secrets stand straight up,
     and each one is ringed by how far the damage would reach. */
  KG.scene('.sx-secrets', function (s) {
    var y0, W, G, n, H, SRC, FK, sm;
    return {
      settle: 3400, live: true,
      build: function () {
        var f = s.box('.sx-field'), t = s.box('h2'), r = KG.rng(23), i = 0, rg = document.createRange(); rg.selectNodeContents(s.host.querySelector('h2')); var hb = rg.getBoundingClientRect(), hr = s.host.getBoundingClientRect(); t.r = hb.right - hr.left;
        y0 = Math.round(f.b) + 0.5; W = s.W; sm = W < 761; G = sm ? 4 : 5; n = Math.ceil(W / G) + 1; H = new Float32Array(n);
        while (i < n) { var len = 2 + Math.floor(r() * 9), b = 5 + r() * 13; for (var k = 0; k < len && i < n; k++, i++) H[i] = b * (0.55 + 0.6 * r()); i += 1 + (r() > 0.8 ? 3 : 0); }
        SRC = (sm ? [[0.2, 0.17, 0], [0.62, 0.46, 1], [1.02, 0.3, 0]] : [[0.19, 0.072, 0], [0.425, 0.1, 0], [0.665, 0.235, 1], [0.945, 0.235, 1]]).map(function (a) {
          var x = a[0] * W, R = a[1] * W, dx = Math.max(0, x - t.r), dy = y0 - t.b; R = Math.min(R, Math.sqrt(dx * dx + dy * dy) - (sm ? 60 : 34), y0 - 40); return { x: Math.round(x / G) * G, R: R, crit: a[2] };
        });
        FK = (sm ? [0.36, 0.86] : [0.085, 0.3, 0.54, 0.8]).map(function (a, i) { return { x: Math.round(a * W / G) * G, h: 46 + i * 9 % 25, i: i }; });
      },
      draw: function (g, T, p) {
        var i, j, go = inout(T / 1600), head = mod(T * 0.00011, 1.15) * W;
        /* Rings first: the farther out, the dimmer. They travel outward. */
        SRC.forEach(function (c, k) {
          var up = ease((T - 900 - k * 260) / 1500), near = p.on * bell((p.mx - c.x) / (c.R + 30), 0.8) * bell((p.my - y0 + c.R * 0.4) / (c.R + 60), 1), gap = c.crit ? (sm ? 5.5 : 6) : 6, R = c.R * up * (1 + 0.05 * near), off = mod(T * 0.006, gap), B = [[], [], [], []], r; if (up <= 0) return;
          for (r = 10 + off; r < R; r += gap) { var u = r / c.R; B[c.crit ? (u < 0.3 ? 0 : u < 0.58 ? 1 : u < 0.82 ? 2 : 3) : (u < 0.35 ? 1 : u < 0.75 ? 2 : 3)].push(r); }
          B.forEach(function (l, b) { if (!l.length) return; g.beginPath(); l.forEach(function (r) { var w = near * 5 * bell(Math.sqrt((p.mx - c.x) * (p.mx - c.x) + (p.my - y0) * (p.my - y0)) - r, 34), rr = r + w; g.moveTo(c.x - rr, y0); g.arc(c.x, y0, rr, PI, TAU); }); A.ink(g, [C.cream, C.mist, C.stone, C.smoke][b]); });
        });
        /* The strings. */
        g.beginPath(); for (i = 0; i < n; i++) { if (!H[i] || i * G > W * go * 1.02) continue; var x = i * G + 0.5, h = H[i] * (1 + 2.2 * p.on * bell(x - p.mx, 70) * step(p.my, y0 - 260, y0) + 0.18 * sin(T * 0.0012 + i * 0.4) + 1.1 * bell(x - head, 26)); seg(g, x, y0, x, y0 - h); } A.ink(g, C.stone);
        g.beginPath(); seg(g, 0, y0, W * go, y0); A.ink(g, C.cream);
        /* Secrets: tall, dense, bright. */
        SRC.forEach(function (c, k) { var up = ease((T - 700 - k * 260) / 600), m = c.crit ? 7 : 4, top = (c.crit ? (sm ? 78 : 112) : (sm ? 44 : 62)) * up; g.beginPath(); for (j = -m; j <= m; j++) { var h = top * (0.72 + 0.28 * Math.abs(sin(j * 12.9 + k * 4))) * (1 + 0.06 * sin(T * 0.002 + j)); seg(g, c.x + j * 2.5 + 0.5, y0, c.x + j * 2.5 + 0.5, y0 - h); } if (up > 0) A.ink(g, C.cream, 1.5); });
        /* Placeholders: they stand up like a secret until they are read. */
        FK.forEach(function (f) { var d = head - f.x; if (d < -W * 0.15) d += W * 1.15; var up = d < 0 ? ease((d + W * 0.15) / (W * 0.12)) : 1 - inout(d / (W * 0.035)); if (T < 2000) up *= step(T, 1200, 2000); if (up < 0.02) return; g.setLineDash([2, 3]); g.beginPath(); for (j = -3; j <= 3; j++) seg(g, f.x + j * 2.5 + 0.5, y0, f.x + j * 2.5 + 0.5, y0 - f.h * (0.8 + 0.2 * Math.abs(sin(j * 7))) * up); A.ink(g, C.mist); g.setLineDash([]); });
        /* Where the scan is reading. */
        if (T > 1600) { g.fillStyle = C.cream; g.fillRect(head - 1, y0 - 34, 2, 50); }
        SRC.forEach(function (c) { if (c.x > W - 60 || sm && !c.crit) return; A.t(g, c.crit ? 'Critical' : 'High', c.x, y0 + 30, { s: 15, w: 500, a: 'center' }); });
      }
    };
  });

  /* 4. Fixes. The old file, the pull request, and a strand from every line to
     its place in the new one. Where the flaw was, the strands end. */
  KG.scene('.sx-fixes', function (s) {
    var b, sm, n, pit, top, a0, a1, b0, b1, LW, RW, MAP, CUT, NEW, ROWS;
    return {
      settle: 3600, live: true,
      build: function () {
        b = s.box('.sx-art'); sm = s.W < 1001; var r = KG.rng(31), i, j = 0; pit = sm ? 9 : 12.5; top = sm ? b.y + 8 : 84; var H = sm ? b.h - 16 : s.H - 168; n = Math.floor(H / pit) - 7;
        a0 = sm ? -12 : b.x + 24; a1 = sm ? s.W * 0.28 : a0 + Math.min(b.w * 0.27, 170); b0 = sm ? s.W * 0.56 : a1 + Math.min(b.w * 0.34, 230); b1 = s.W + 20;
        CUT = {}; NEW = {}; MAP = []; LW = []; RW = []; var h1 = Math.round(n * 0.24), h2 = Math.round(n * 0.66); [0, 1, 2].forEach(function (k) { CUT[h1 + k] = 1; }); [0, 1].forEach(function (k) { CUT[h2 + k] = 1; });
        var ind = 0; for (i = 0; i < n; i++) { if (r() > 0.74) ind = Math.floor(r() * 4); LW.push([ind * 0.07, 0.3 + r() * 0.62, r() > 0.86 ? 0 : 1]); }
        for (i = 0; i < n; i++) { if (i === h1) for (var k = 0; k < 6; k++) { NEW[j] = 1; RW[j++] = [0.07 + 0.07 * (k % 3), 0.4 + 0.4 * r(), 1]; } if (i === h2) for (k = 0; k < 4; k++) { NEW[j] = 1; RW[j++] = [0.07 + 0.07 * (k % 2), 0.35 + 0.45 * r(), 1]; } if (CUT[i]) { MAP.push(-1); continue; } RW[j] = LW[i]; MAP.push(j++); } ROWS = j;
      },
      draw: function (g, T, p) {
        var go = inout(T / 2000), sw = b1 - b0, px = p.x * 5 * p.on, A1 = a1 + px, B0 = b0 - px, i, y, yr, w = A1 - a0, pen = C.stone;
        function row(i) { return top + (i + 0.5) * pit; }
        /* The old file. */
        g.beginPath(); for (i = 0; i < n; i++) { if (CUT[i] || !LW[i][2]) continue; var e = ease((T - i * 14) / 500); if (e > 0) seg(g, a0 + px + LW[i][0] * w, row(i), a0 + px + (LW[i][0] + LW[i][1] * 0.72 * e) * w, row(i)); } A.ink(g, C.stone, 1.6);
        g.beginPath(); for (i = 0; i < n; i++) if (CUT[i]) seg(g, a0 + px + LW[i][0] * w, row(i), a0 + px + (LW[i][0] + 0.78) * w, row(i)); A.ink(g, C.cream, sm ? 3 : 4);
        /* The strands. */
        var gap = B0 - A1, bow = p.on * 22 * bell(p.mx - (A1 + B0) / 2, gap * 0.7);
        function strand(y0, y1, u0, u1, i) { A.curve(g, function (u) { var x = A1 + gap * u, y = lerp(y0, y1, inout(u)), d = (y - p.my) / 46; q[0] = x; q[1] = y + bow * d * Math.exp(-d * d) * sin(PI * u) + 1.4 * sin(PI * u) * sin(T * 0.0014 + i * 0.35); }, 18, u0, u1); }
        g.beginPath(); for (i = 0; i < n; i++) if (MAP[i] >= 0) { var u = inout((T - 300 - i * 22) / 1100); if (u > 0) strand(row(i), row(MAP[i]), 0, u, i); } A.ink(g, C.smoke);
        g.beginPath(); for (i = 0; i < n; i++) if (MAP[i] >= 0) { var h = mod(T * 0.00036 + i * 0.381, 2.6); if (h < 1.2 && T - h / 0.00036 > 1500) strand(row(i), row(MAP[i]), clamp(h - 0.2, 0, 1), clamp(h, 0, 1), i); } A.ink(g, C.cream, 1.5);
        /* Cut ends: they start across, fray and fall short. */
        g.beginPath(); for (i = 0; i < n; i++) if (CUT[i]) for (var k = -1; k < 2; k++) { A.curve(g, function (u) { q[0] = A1 + gap * 0.42 * u; q[1] = row(i) + k * 2.4 * (1 + 5 * u * u) + 26 * u * u * (1 + 0.16 * sin(T * 0.0012 + i + k)); }, 10, 0, ease(T / 900)); } A.ink(g, C.cream, 1.2);
        /* The pull request: the one solid thing on the page. */
        var sheet = KG.inout((T - 200) / 900), SH = ROWS * pit + 28; g.fillStyle = C.cream; g.fillRect(B0, top - 14, sw + 40, SH * sheet);
        g.save(); g.beginPath(); g.rect(B0, top - 14, sw + 40, SH * sheet); g.clip(); var inX = B0 + (sm ? 14 : 30), iw = Math.min(sw - 50, 780) * 0.92;
        g.beginPath(); for (i = 0; i < ROWS; i++) if (!NEW[i] && RW[i][2]) seg(g, inX + RW[i][0] * iw, row(i), inX + (RW[i][0] + RW[i][1] * 0.8) * iw, row(i)); A.ink(g, C.stone, 1.6);
        g.beginPath(); var c = 0; for (i = 0; i < ROWS; i++) if (NEW[i]) { var e2 = ease((T - 1500 - c++ * 170) / 420); if (e2 > 0) seg(g, inX + RW[i][0] * iw, row(i), inX + (RW[i][0] + RW[i][1] * e2) * iw, row(i)); } A.ink(g, C.night, sm ? 4 : 6);
        /* The retest reads the new branch from top to bottom. */
        if (T > 3200) { var yy = top - 14 + SH * mod((T - 3200) / 6400, 1.12); g.fillStyle = C.night; g.fillRect(B0, yy, sw + 40, 1.5); g.beginPath(); for (i = 1; i < 9; i++) seg(g, B0, yy - i * 4, B0 + sw + 40, yy - i * 4); A.ink(g, C.mist); }
        g.restore();
      }
    };
  });

  /* 5. One queue. Four lanes of cards, one per scan type, run together into a
     single line that comes toward you. Two cards on one weakness become one. */
  KG.scene('.sx-queue', function (s) {
    var b, V, Fr, S0, sm, NAME = ['Whitebox', 'Blackbox', 'SAST', 'SCA'], LX, LY, far = 30, OX = 0, OY = 0, K = 0.15;
    /* A card at place z in the line. o: 0 in the line, 1 out in its own lane. */
    function spot(z, l, o) { var D = 1 + z * K; q[0] = V[0] + (Fr[0] - V[0]) / D + LX[l] * o + OX; q[1] = V[1] + (Fr[1] - V[1]) / D + LY[l] * o + OY; return S0 / D; }
    function card(g, x, y, w, kinds, edge, ink, fillIt) {
      var h = w * 0.72, sk = w * 0.13, i, k; function at(u, v) { return [x + (u - 0.5) * w, y + (v - 0.5) * h - (u - 0.5) * sk]; }
      function ln(a, b, c, d, m) { var P0 = at(a, b), P1 = at(c, d); seg(g, P0[0], P0[1], P1[0], P1[1]); }
      g.beginPath(); var P0 = at(0, 0), P1 = at(1, 0), P2 = at(1, 1), P3 = at(0, 1); g.moveTo(P0[0], P0[1]); g.lineTo(P1[0], P1[1]); g.lineTo(P2[0], P2[1]); g.lineTo(P3[0], P3[1]); g.closePath(); g.fillStyle = C.night; g.fill();
      A.ink(g, edge, 1);
      var n = clamp(Math.round(w / 8), 6, 44), m = 0.03, M = 1 - 2 * m, t0 = 0.2, t1 = 0.77; g.beginPath();
      kinds.forEach(function (t) { for (i = 1; i < n; i++) { k = i / n; if (t === 2) ln(m, t0 + k * t1, 1 - m, t0 + k * t1); else if (t === 3) ln(m + k * M, t0, m + k * M, t0 + t1); else { var c = k * 2, u0 = Math.max(0, c - 1), u1 = Math.min(1, c), v0 = c - u0, v1 = c - u1; if (t === 1) { u0 = 1 - u0; u1 = 1 - u1; } ln(m + u0 * M, t0 + v0 * t1, m + u1 * M, t0 + v1 * t1); } } });
      A.ink(g, ink, 1); if (w > 60) { g.beginPath(); ln(m, 0.1, 0.4, 0.1); A.ink(g, edge, clamp(w / 80, 1, 4)); }
    }
    return {
      settle: 3000, live: true,
      build: function () { b = s.box('.sx-art'); sm = s.W < 1001; var w = sm ? s.W : b.r, h = b.h; S0 = sm ? Math.min(s.W * 0.58, 380) : Math.min(w * 0.62, 520); V = [w * (sm ? 0.66 : 0.64), b.y + h * (sm ? 0.4 : 0.37)]; Fr = [sm ? w * -0.06 : w * -0.1, b.y + h * (sm ? 0.7 : 0.76)]; var e = sm ? Math.min(0.6, w / 690) : 1; LX = [-250 * e, -95 * e, 70 * e, 215 * e].map(function (x) { return sm ? x * 1.02 : x; }); LY = [-96, -168, -168, -96].map(function (y) { return y * e; }); },
      draw: function (g, T, p) {
        var ph = (T + 9000) / 1500, n0 = Math.ceil(ph - 3), n, go = KG.ease(T / 1800); OX = p.x * 8 * p.on; OY = p.y * 6 * p.on;
        /* The four lanes as tracks, so the merge reads at a glance. */
        for (var l = 0; l < 4; l++) { g.beginPath(); for (var z = 10; z <= far + 6; z += 1) { spot(z, l, inout((z - 10) / 18)); if (z === 10) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); } A.ink(g, C.rule); }
        for (n = n0 + far + 4; n >= n0; n--) {
          var z = n - ph, l = mod(n * 3 + (mod(n, 7) > 3 ? 1 : 0), 4), dup = mod(n, 4) === 1, l2 = (l + 2) % 4, o = inout((z - 10) / 18), o2 = inout((z - 5) / 17); if (z > far * go + 1) continue;
          var tone = z < 3 ? C.mist : z < 9 ? C.stone : C.smoke, edge = z < 6 ? C.cream : z < 16 ? C.mist : C.stone, w = spot(z, l, o), x = q[0], y = q[1], d = (p.mx - x) / (w * 0.55 + 10), lift = p.on * Math.exp(-d * d) * bell((p.my - y) / (w * 0.5 + 24), 1) * 26 * step(z, -1, 1);
          if (dup && z > 5) { spot(z, l2, o2); card(g, q[0], q[1], w, [l2], edge, C.mist); card(g, x, y - lift, w, [l], edge, C.mist); }
          else card(g, x, y - lift, w, dup ? [l, l2] : [l], edge, dup ? C.cream : tone);
        }
        for (l = 0; l < 4; l++) { spot(far, l, 1); A.t(g, NAME[l], q[0], q[1] - 46, { s: sm ? clamp(s.W / 21, 8, 13) : 15, w: 500, a: 'center' }); }
      }
    };
  });
})();
