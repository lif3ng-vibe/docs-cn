/* Open source hero: Shannon is open, so the wordmark can be taken apart. Its
   solid cells (the same rectangles as the logo file) are blocks, every block
   is a run of plates, and the further back you look the further the plates
   have drifted from one another. They arrive scattered and slide together
   into the word, with one plate inside that is not like the others. Point at a
   letter and it opens, so you see inside. */
KG.scene('.kh-apart', function (s) {
  var C = KG.C, cam = KG.camera(), K = 34, TONE = [];
  /* column, row, width; a row is one high, two columns are one wide. */
  var RECTS = [0,0,7,8,0,2,13,0,2,17,0,5,24,0,3,31,0,2,34,0,3,41,0,2,45,0,6,53,0,3,60,0,2,0,1,2,8,1,2,13,1,2,16,1,2,21,1,2,24,1,4,31,1,2,34,1,4,41,1,2,44,1,2,50,1,2,53,1,4,60,1,2,0,2,7,8,2,7,16,2,7,24,2,2,27,2,2,31,2,2,34,2,2,37,2,2,41,2,2,44,2,2,50,2,2,53,2,2,56,2,2,60,2,2,5,3,2,8,3,2,13,3,2,16,3,2,21,3,2,24,3,2,28,3,2,31,3,2,34,3,2,38,3,2,41,3,2,44,3,2,50,3,2,53,3,2,57,3,2,60,3,2,0,4,7,8,4,2,13,4,2,16,4,2,21,4,2,24,4,2,29,4,4,34,4,2,39,4,4,45,4,6,53,4,2,58,4,4];
  var blocks = [], base = { yaw: 0.5, pitch: 0.3, dist: 40, scale: 30, cx: 0, cy: 0 }, low = 0;
  var r = KG.rng(12), i;
  for (i = 0; i < RECTS.length; i += 3) blocks.push({ x0: RECTS[i] / 2, x1: (RECTS[i] + RECTS[i + 2]) / 2 - 0.067, y1: 5 - RECTS[i + 1], y0: 4.067 - RECTS[i + 1], row: RECTS[i + 1], far: 0, off: 0, way: (r() - 0.35) * 26, hang: (r() - 0.5) * 0.3, phase: r() * 6.28, late: r(), find: i === 9 });
  for (i = 0; i < K; i++) TONE.push(i < 1 ? C.cream : i < 5 ? C.mist : i < 12 ? C.stone : i < 21 ? C.smoke : C.rule);
  /* Drawn far to near: rows, then columns, by their distance from the eye, so
     every hidden face is really hidden. Two neighbours change places only while
     the eye stands between them, where neither covers the other. */
  function order() {
    var i, j, b, x = eye[0] + 15.5;
    for (i = 0; i < blocks.length; i++) { b = blocks[i]; b.far = Math.round(Math.abs(b.y0 + 0.5 - eye[1])) * 100 + (x < b.x0 ? b.x0 - x : x > b.x1 ? x - b.x1 : 0); }
    for (i = 1; i < blocks.length; i++) { b = blocks[i]; for (j = i - 1; j >= 0 && blocks[j].far < b.far; j--) blocks[j + 1] = blocks[j]; blocks[j + 1] = b; }
  }
  /* The same view as cam, written out: a block is thirty plates on one axis, so
     all the corners that share an edge of it share most of the sum. */
  var eye = [0, 0, 0], F = 0, cY = 1, sY = 0, cX = 1, sX = 0;
  function look(yaw, pitch) { cam.set(yaw, pitch, base.dist, base.scale, base.cx, base.cy, 2.5); eye = cam.eye; F = base.scale * base.dist; cY = Math.cos(yaw); sY = Math.sin(yaw); cX = Math.cos(pitch); sX = Math.sin(pitch); }
  /* Per plate, ten points: the near side and the far side of its front face, low
     and high, the same for its back, and where the plate in front cuts it off. */
  var V = new Float64Array(K * 20), Z = new Float64Array(K), apart = new Uint8Array(K);
  function corner4(x, y, i) { x -= eye[0]; y -= eye[1]; CA[i] = cY * x - sY * eye[2]; CB[i] = sY * sX * x + cX * y + cY * sX * eye[2]; CD[i] = sY * cX * x - sX * y + cY * cX * eye[2]; }
  var CA = new Float64Array(6), CB = new Float64Array(6), CD = new Float64Array(6);
  function pin(i, n, z) { var d = CD[i] - cY * cX * z; V[n] = cam.cx + F * (CA[i] + sY * z) / d; V[n + 1] = cam.cy - F * (CB[i] - cY * sX * z) / d; }
  /* Plates a to b of one block, hidden lines left out instead of painted over.
     A plate can only be covered by the one right in front of it, and how much
     shows past that one is a straight line from the eye. One fill clears the
     ground behind the run, then one path per tone draws what can be seen. */
  function run(g, b, a) {
    var ex = eye[0], ey = eye[1], side = ex < b.x0 ? -1 : ex > b.x1 ? 1 : 0, xs = side > 0 ? b.x1 : b.x0, xo = side > 0 ? b.x0 : b.x1, k, c, o, q, t, v, last = b.to, first, tone;
    corner4(xs, b.y0, 0); corner4(xo, b.y0, 1); corner4(xo, b.y1, 2); corner4(xs, b.y1, 3);
    for (k = a; k <= last; k++) {
      o = k * 20; v = Z[k]; pin(0, o, v); pin(1, o + 2, v); pin(2, o + 4, v); pin(3, o + 6, v); v -= 0.26; pin(0, o + 8, v); pin(2, o + 12, v); pin(3, o + 14, v);
      apart[k] = 1; if (k === a) continue;
      t = (Z[k - 1] - 0.26 - Z[k]) / (eye[2] - Z[k]); if (b.y0 + (ey - b.y0) * t >= b.y1 || (side && (xo + (ex - xo) * t - xs) * side >= 0)) continue;
      apart[k] = 0; v = (b.y1 - ey * t) / (1 - t); corner4(xo, v, 4); pin(4, o + 16, Z[k]); if (side) corner4((xs - ex * t) / (1 - t), b.y0, 5); else corner4(xs, v, 5); pin(5, o + 18, Z[k]);
    }
    g.fillStyle = C.night; g.beginPath();
    for (k = a; k <= last; k = c + 1) {
      for (c = k; c < last && !apart[c + 1];) c++;
      o = k * 20; g.moveTo(V[o + 2], V[o + 3]); g.lineTo(V[o + 4], V[o + 5]); g.lineTo(V[o + 12], V[o + 13]);
      for (q = k + 1; q <= c; q++) { o = q * 20; g.lineTo(V[o + 16], V[o + 17]); g.lineTo(V[o + 4], V[o + 5]); g.lineTo(V[o + 12], V[o + 13]); }
      g.lineTo(V[o + 14], V[o + 15]);
      for (q = c; q >= k; q--) { o = q * 20; if (side) { g.lineTo(V[o + 8], V[o + 9]); g.lineTo(V[o], V[o + 1]); } else { if (q < c) g.lineTo(V[o + 14], V[o + 15]); g.lineTo(V[o + 6], V[o + 7]); } if (q > k) g.lineTo(V[o + 18], V[o + 19]); else if (!side) g.lineTo(V[o], V[o + 1]); }
      g.closePath();
    }
    g.fill();
    for (k = last; k >= a;) {
      tone = TONE[k]; g.strokeStyle = tone; g.beginPath();
      for (; k >= a && TONE[k] === tone; k--) {
        o = k * 20; first = apart[k]; q = first ? 2 : 18; c = first ? 2 : 16;
        if (side) { if (k) { g.moveTo(V[o + q], V[o + q + 1]); g.lineTo(V[o], V[o + 1]); } else g.moveTo(V[o], V[o + 1]); g.lineTo(V[o + 8], V[o + 9]); g.lineTo(V[o + 14], V[o + 15]); }
        else { q = first ? 0 : 18; if (k) { g.moveTo(V[o + q], V[o + q + 1]); g.lineTo(V[o + 6], V[o + 7]); } else g.moveTo(V[o + 6], V[o + 7]); g.lineTo(V[o + 14], V[o + 15]); if (first && k) { g.moveTo(V[o], V[o + 1]); g.lineTo(V[o + 2], V[o + 3]); g.moveTo(V[o + 14], V[o + 15]); } }
        g.lineTo(V[o + 12], V[o + 13]); g.lineTo(V[o + 4], V[o + 5]); if (k) g.lineTo(V[o + c], V[o + c + 1]);
        g.moveTo(V[o + 4], V[o + 5]); g.lineTo(V[o + 6], V[o + 7]); if (side) { g.lineTo(V[o], V[o + 1]); g.moveTo(V[o + 6], V[o + 7]); g.lineTo(V[o + 14], V[o + 15]); }
      }
      g.stroke();
    }
  }
  /* One solid face of a plate: 0 front, 1 top, 2 side. */
  function face(g, k, w, color) { var o = k * 20, i = w ? w > 1 ? [0, 6, 14, 8] : [6, 4, 12, 14] : [0, 2, 4, 6]; g.fillStyle = color; g.beginPath(); for (var q = 0; q < 4; q++) g.lineTo(V[o + i[q]], V[o + i[q] + 1]); g.closePath(); g.fill(); }
  /* A short, wide window would set the word down on the copy: raise it, then shrink it, until
     every front corner above the lead text stands clear of it, however the
     pointer tilts the view. */
  var lead = null;
  function corner(b, x, z) { return cam.at(x - 15.5, b.y0, z); }
  function above(c) { return c[0] > lead.x - 24 && c[0] < lead.r + 24; }
  function fit() {
    var n, full = base.scale, tilt = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]], aim = function (q) { look(base.yaw + 0.05 * q[0], base.pitch + 0.04 * q[1]); };
    for (n = 0; n < 60; n++) {
      if (!tilt.some(function (q) { aim(q); return blocks.some(function (b) { return [b.x0, b.x1].some(function (x) { var c = corner(b, x, b.hang * 1.5); return above(c) && c[1] > lead.y - 14; }); }); })) break;
      if (base.cy > low * 0.56) base.cy -= low * 0.01; else base.scale -= full * 0.015;
    }
    blocks.forEach(function (b) { b.over = tilt.some(function (q) { aim(q); return [0, 1.7, 3.4].some(function (z) { return above(corner(b, b.x0, b.hang * 1.5 + z)) || above(corner(b, b.x1, b.hang * 1.5 + z)); }); }); });
  }
  return {
    live: true, settle: 2700,
    build: function () {
      low = s.box('.kh-copy').y; lead = s.box('.kh-lead');
      // Keep the desktop camera on phones. Fit the word to the space above the copy.
      base.yaw = 0.4; base.pitch = 0.5; base.dist = 38;
      base.scale = s.W / 34.5; base.cx = s.W * 0.535; base.cy = low * 0.675;
      fit();
      /* Nothing flies in over the lead text: such a block starts out closer. */
      look(base.yaw, base.pitch); blocks.forEach(function (b) {
        for (b.off = Math.min(0, b.way); b.off < b.way; b.off += 0.2) if ([0, 0.25, 0.5, 0.75, 1].some(function (q) { var c = corner(b, b.x0 + (b.x1 - b.x0) * q, b.off + 0.6); return above(c) && c[1] > lead.y - 14; })) break;
      });
    },
    draw: function (g, T, p) {
      var i, k, b, e, f, z, o, d, A = {}, drop = KG.ease((T - 2100) / 560);
      look(base.yaw + 0.05 * p.x, base.pitch + 0.04 * p.y); g.lineJoin = 'bevel';
      order();
      for (i = 0; i < blocks.length; i++) {
        b = blocks[i]; e = 1 - KG.inout((T - 100 - b.late * 800) / 1500);
        o = cam.at((b.x0 + b.x1) / 2 - 15.5, b.y0 + 0.5, 0); d = Math.hypot(o[0] - p.mx, o[1] - p.my) / (s.W * 0.14); f = p.on * Math.max(0, 1 - d * d);
        A.x0 = b.x0 - 15.5; A.x1 = b.x1 - 15.5; A.y0 = b.y0; A.y1 = b.y1;
        z = b.off * e + b.hang * (1 + 0.5 * Math.sin(T / 1500 + b.phase)) * (1 - e);
        /* Plates over the copy come out only as far as there is room. */
        if (b.over && f > 0) { o = Math.max(corner(b, b.x0, z)[1], corner(b, b.x1, z)[1]); d = Math.max(corner(b, b.x0, z + f * 3.4)[1], corner(b, b.x1, z + f * 3.4)[1]); if (d > o) f *= KG.clamp((lead.y - 12 - o) / (d - o), 0, 1); }
        z += f * 3.4;
        for (k = 0; k < K; k++) Z[k] = z - k * (0.46 + f * 0.75) - k * k * (0.02 + 0.3 * e);
        if (b.find) {
          /* The one that is not like the others drops in between its neighbours. */
          A.to = K - 1; run(g, A, 4);
          if (drop > 0) { A.y0 += 14 * (1 - drop); A.y1 += 14 * (1 - drop); A.to = 3; run(g, A, 3); face(g, 3, 1, C.cream); face(g, 3, 2, C.cream); face(g, 3, 0, C.cream); A.y0 = b.y0; A.y1 = b.y1; }
          A.to = 2; run(g, A, 0);
        } else { A.to = K - 1; run(g, A, 0); }
        face(g, 0, 0, C.cream);
      }
    }
  };
});

/* Open source closing: the real command, in letters built the way a stacking
   game builds them. Thousands of square cells slide down their own plumb lines
   on one long parabola, the bottom row first, and turn solid as they land.
   One whole letter is the finding: the first at sign, and on a phone, which
   never gets that far at first, the p before it too. Under the copy they
   come out of nothing just below its last line. The pointer knocks cells loose, and they fall back
   where they belong. */
KG.scene('.kc-type', function (s) {
  var C = KG.C, GLYPH = {
    n: [2, 'X.XX.', 'XX..X', 'X...X', 'X...X', 'X...X'], p: [2, 'X.XX.', 'XX..X', 'X...X', 'XX..X', 'X.XX.', 'X....', 'X....'], x: [2, 'X...X', '.X.X.', '..X..', '.X.X.', 'X...X'],
    '@': [0, '.XXXXX.', 'X.....X', 'X.XXX.X', 'X.X.X.X', 'X.XXXX.', 'X......', '.XXXXX.'], k: [0, 'X....', 'X....', 'X..X.', 'X.X..', 'XX...', 'X.X..', 'X..X.'], e: [2, '.XXX.', 'X...X', 'XXXXX', 'X....', '.XXXX'],
    y: [2, 'X...X', 'X...X', 'X...X', 'X...X', '.XXXX', '....X', '.XXX.'], g: [2, '.XXXX', 'X...X', 'X...X', 'X...X', '.XXXX', '....X', '.XXX.'], r: [2, 'X.XX', 'XX..', 'X...', 'X...', 'X...'], a: [2, '.XXX.', '....X', '.XXXX', 'X...X', '.XXXX'],
    '/': [0, '....X', '....X', '...X.', '..X..', '.X...', 'X....', 'X....'], s: [2, '.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'], h: [0, 'X....', 'X....', 'X.XX.', 'XX..X', 'X...X', 'X...X', 'X...X'], o: [2, '.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'],
    l: [0, 'X.', 'X.', 'X.', 'X.', 'X.', 'X.', '.X'], t: [0, '.X..', '.X..', 'XXXX', '.X..', '.X..', '.X..', '..XX'], ' ': [0, '.']
  };
  var N = 4, cells = [], warm = [], span = 0, Q = 10, top = 0, last = 0, rnd = KG.rng(4), lx = 0, ly = 0, low = {}, end = {}, TONES = [C.cream, C.mist, C.stone, C.smoke, C.rule], air = [[], [], [], [], []], sky = 0, over = 0;
  'npx @keygraph/shannon@latest'.split('').forEach(function (ch, at) {
    var m = GLYPH[ch], y, x, i;
    for (y = 1; y < m.length; y++) for (x = 0; x < m[y].length; x++) {
      var c = m[y][x], R = (m[0] + y - 1) * N, X = (span + x) * N;
      if (c === 'X') for (i = 0; i < N * N; i++) cells.push({ c: X + i % N, r: R + (i / N | 0), late: rnd(), x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, on: false, at: at });
    }
    span += m[1].length + 1;
  });
  span = (span + 5) * N;
  return {
    live: true, settle: 3200,
    /* The line stands between the buttons and the fade into the footer: its
       tallest letters clear the one, its foot the other. */
    build: function () {
      var clear = s.box('.p2-cta-row').b + (s.small ? 30 : 44); Q = s.small ? 7 : Math.round(KG.clamp(Math.min(s.W / 120, (s.H * 0.825 - clear) / (7 * N)), 8, 14));
      sky = s.box('.p2-cta-row').b + (s.small ? 10 : 14); over = 0; ['h2', '.kh-sub', '.p2-cta-row a:last-child'].forEach(function (q) { var t = document.createRange(); t.selectNodeContents(s.host.querySelector(q)); over = Math.max(over, s.box(t).r + 60); });
      top = Math.round(Math.max(clear, s.H * 0.8 - 7 * N * Q));
    },
    draw: function (g, T, p) {
      var dt = Math.min(0.05, Math.max(0, (T - last) / 1000)), i, j, c, run = Math.max(0, T - 3000) / 1000, z = Q - 2; last = T;
      var left = s.small ? 16 : Math.max(24, (s.W - 1152) / 2), slide = run * run / (run + 2.5) * Q * 3.4, W = span * Q, K = (s.small ? 5 : 4.4) / s.W;
      var edge = KG.lerp(-s.W * 0.5, s.W * (s.small ? 1.15 : 0.98), KG.inout((T - 100) / 2500)), vx = p.mx - lx, vy = p.my - ly, sp = Math.hypot(vx, vy); lx = p.mx; ly = p.my; if (sp > 200) sp = 0;
      /* Each column stands up to an eighth of a pixel off its place: a screen draws
         edges in quarters, and this way they do not all step in the same frame. */
      function place(col, pad) { var x = ((left + col * Q - slide + (col * 0.618 % 1 - 0.5) * 0.24) % W + W) % W; return x > W - pad ? x - W : x; }
      g.fillStyle = C.cream; g.beginPath(); warm.length = 0; for (j = 0; j < 5; j++) air[j].length = 0; for (j in low) low[j] = -1;
      for (i = 0; i < cells.length; i++) {
        c = cells[i]; var x = place(c.c, Q * 30); if (x > s.W + Q * 4) { c.on = false; continue; }
        /* How far it still has to travel before it lands, and so how high it is. */
        var d = x - edge + (35 - c.r) * Q * 0.5 + c.late * Q * 22, up = d > 0 ? d * d * K : 0, y = top + c.r * Q;
        if (dt && p.on > 0.2 && sp > 0.5 && up < 4) { var ex = x + Q / 2 + c.x - p.mx, ey = y + Q / 2 + c.y - p.my, q = Math.hypot(ex, ey), k = 1 - q / 74; if (k > 0) { k *= Math.min(16, sp) * (4 + c.late * 5); c.vx += ex / (q + 8) * k + vx * 2.4 * k / 60; c.vy += ey / (q + 8) * k * 0.7 - k * 1.1; c.va += (c.late - 0.5) * k * 0.22; c.on = true; } }
        if (c.on) {
          c.vy += 1300 * dt; c.vx += (-c.x * 22 - c.vx * 3) * dt; c.va -= c.va * 2 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt;
          if (c.y > 0) { c.y = 0; c.vy = c.vy > 120 ? -c.vy * 0.3 : 0; c.vx *= 0.6; c.va = 0; }
          if (!c.y) { c.a *= Math.max(0, 1 - 14 * dt); c.x *= Math.max(0, 1 - 9 * dt); if (!c.vy && Math.abs(c.x) < 0.2 && Math.abs(c.a) < 0.02) { c.on = false; c.x = c.a = c.vx = c.va = 0; } }
        }
        if (up > 0.5) low[c.c] = Math.max(low[c.c] || -1, y - up); if (x < over && y - up < sky) continue;
        x += c.x; y += c.y - up; if (y > s.H || y < -Q || x < -Q) continue;
        if ((c.at === 4 || s.small && c.at === 1) && (c.a || up < 0.5)) { warm.push(x, y, c.a, d > -14 && !c.a ? KG.clamp(-d / 14, 0.15, 1) : 1); if (!c.a && d > -14) air[0].push(x, y); }
        else if (c.a) { var co = Math.cos(c.a) * z / 2, si = Math.sin(c.a) * z / 2, mx = x + z / 2, my = y + z / 2; g.moveTo(mx - co + si, my - si - co); g.lineTo(mx + co + si, my + si - co); g.lineTo(mx + co - si, my + si + co); g.lineTo(mx - co - si, my - si + co); g.closePath(); }
        else if (up < 0.5) { var w = d > -14 ? z * KG.clamp(-d / 14, 0.15, 1) : z; g.fillRect(x, y + z - w, z, w); if (w < z) air[0].push(x, y); }
        else air[up < s.H * 0.05 ? 0 : up < s.H * 0.16 ? 1 : up < s.H * 0.36 ? 2 : up < s.H * 0.62 ? 3 : 4].push(x, y);
      }
      g.fill(); g.fillStyle = C.cream; g.beginPath();
      for (i = 0; i < warm.length; i += 4) { var hx = warm[i] + z / 2, hy = warm[i + 1] + z / 2, hc = Math.cos(warm[i + 2]) * z / 2, hs = Math.sin(warm[i + 2]) * z / 2; if (warm[i + 2]) { g.moveTo(hx - hc + hs, hy - hs - hc); g.lineTo(hx + hc + hs, hy + hs - hc); g.lineTo(hx + hc - hs, hy + hs + hc); g.lineTo(hx - hc - hs, hy - hs + hc); g.closePath(); } else g.fillRect(warm[i], warm[i + 1] + z * (1 - warm[i + 3]), z, z * warm[i + 3]); }
      g.fill();
      /* The plumb lines, each ending at the lowest cell still on it. When that
         cell lands, the line draws back up to the next one, or out of sight. */
      g.strokeStyle = C.rule; g.beginPath(); var back = 1 - Math.exp(-dt / 0.09);
      for (j in low) { end[j] = dt && end[j] ? Math.max(low[j], end[j] + (low[j] - end[j]) * back) : low[j]; if (end[j] > 1) { var lxx = place(+j, Q * 30) + z / 2 + 0.5; var from = lxx < over ? sky + (j * 0.618 % 1) * 46 : 0; if (end[j] > from) { g.moveTo(lxx, from); g.lineTo(lxx, end[j]); } } }
      g.stroke(); g.fillStyle = C.night;
      for (j = 0; j < 5; j++) { g.strokeStyle = TONES[j]; g.beginPath(); for (i = 0; i < air[j].length; i += 2) { var ax = air[j][i], ay = air[j][i + 1], as = ax < over ? (z - 1) * Math.min(1, (ay - sky) / 46) : z - 1; g.rect(ax + 0.5 + (z - 1 - as) / 2, ay + 0.5 + (z - 1 - as) / 2, as, as); } g.fill(); g.stroke(); }
    }
  };
});
