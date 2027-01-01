/* SCA hero: a dependency tree has no bottom. Every package pulls in more, so
   the tree is laid out in the hyperbolic plane (the Poincare disk), where the
   room grows as fast as the branches do and all of it crowds up at the rim.
   One heavy path runs from your code to the one vulnerable function that is
   reached. The pointer moves the viewpoint, and the whole plane flows past. */
KG.scene('.kh-tree', function (s) {
  var C = KG.C, STEP = 0.36, LEVELS = 18, DX = 0.185, DY = 0.12, TONES = [C.cream, C.mist, C.stone, C.smoke, C.rule];
  /* Per node: its own place, and a point just past it that says which way it faces. */
  var n = 0, X, Y, par, lev, late, S, use = null, batch = [], cx = 0, cy = 0, R = 0, ax = 0, ay = 0, path = [], rings = [], left = DX, right = DX;
  function grow() {
    var r = KG.rng(20261), MAX = 90000, wide = new Float32Array(MAX), ang = new Float32Array(MAX);
    X = new Float32Array(MAX * 2); Y = new Float32Array(MAX * 2); par = new Int32Array(MAX); lev = new Uint8Array(MAX); late = new Float32Array(MAX);
    n = 1; wide[0] = 6.2832; ang[0] = 0.2; par[0] = -1;
    for (var i = 0; i < n; i++) {
      var k = lev[i] + 1; if (k > LEVELS) break;
      /* As many children as the plane has room for at this distance. */
      var room = wide[i] * Math.sinh(k * STEP) / 0.25, kids = i ? Math.max(1, Math.round(room * (0.5 + r()))) : 21, j;
      var a = ang[i] - wide[i] / 2, q = wide[i] / kids, rad = Math.tanh(k * STEP / 2), near = Math.tanh((k + 0.02) * STEP / 2);
      for (j = 0; j < kids && n < MAX; j++) {
        var t = a + q * (j + 0.5), o = n * 2;
        wide[n] = q; ang[n] = t; par[n] = i; lev[n] = k; late[n] = r();
        X[o] = rad * Math.cos(t); Y[o] = rad * Math.sin(t); X[o + 1] = near * Math.cos(t); Y[o + 1] = near * Math.sin(t); n++;
      }
    }
    S = new Float32Array(n * 4);
  }
  /* Slide the plane so its origin lands on a, then on b: two Mobius moves. */
  function view(bx, by, all) {
    for (var q = 0, i, m = all ? n * 2 : use.length; q < m; q++) {
      i = all ? q : use[q]; var x = X[i], y = Y[i], ux, uy, vx, vy, d;
      ux = x + ax; uy = y + ay; vx = 1 + ax * x + ay * y; vy = ax * y - ay * x; d = vx * vx + vy * vy; x = (ux * vx + uy * vy) / d; y = (uy * vx - ux * vy) / d;
      ux = x + bx; uy = y + by; vx = 1 + bx * x + by * y; vy = bx * y - by * x; d = vx * vx + vy * vy;
      S[i * 2] = cx + R * (ux * vx + uy * vy) / d; S[i * 2 + 1] = cy + R * (uy * vx - ux * vy) / d;
    }
  }
  /* How far the pointer slides the plane: all of left one way, all of right the
     other, and one smooth curve through the middle. */
  function pan(x) { return x * (left + right) / 2 - x * x * (left - right) / 2; }
  /* A branch leaves its parent the way the parent faces and lands the way the
     child faces, so a path runs through its packages without a corner. */
  function edge(g, i, f) {
    var p = par[i] * 4, o = i * 4, x0 = S[p], y0 = S[p + 1], x3 = S[o], y3 = S[o + 1], l = Math.hypot(x3 - x0, y3 - y0);
    if (l < 7 && f >= 1) { g.moveTo(x0, y0); g.lineTo(x3, y3); return; }
    var tx = S[o + 2] - x3, ty = S[o + 3] - y3, u = l * 0.36 / (Math.hypot(tx, ty) || 1), x2 = x3 - tx * u, y2 = y3 - ty * u, x1 = x2, y1 = y2, ax1, ay1;
    if (par[i]) { tx = S[p + 2] - x0; ty = S[p + 3] - y0; u = l * 0.36 / (Math.hypot(tx, ty) || 1); x1 = x0 + tx * u; y1 = y0 + ty * u; }
    ax1 = x1; ay1 = y1;
    g.moveTo(x0, y0);
    if (f < 1) {
      x1 = x0 + (x1 - x0) * f; y1 = y0 + (y1 - y0) * f; var mx = ax1 + (x2 - ax1) * f, my = ay1 + (y2 - ay1) * f, ex = x2 + (x3 - x2) * f, ey = y2 + (y3 - y2) * f;
      x2 = x1 + (mx - x1) * f; y2 = y1 + (my - y1) * f; mx += (ex - mx) * f; my += (ey - my) * f; x3 = x2 + (mx - x2) * f; y3 = y2 + (my - y2) * f;
    }
    g.bezierCurveTo(x1, y1, x2, y2, x3, y3);
  }
  /* Is this branch wholly past one side of the frame? */
  function out(i, m) { var p = par[i] * 4, o = i * 4; return (S[p] > s.W + m && S[o] > s.W + m) || (S[p] < -m && S[o] < -m) || (S[p + 1] < -m && S[o + 1] < -m) || (S[p + 1] > s.H + m && S[o + 1] > s.H + m); }
  grow();
  return {
    settle: 3000,
    build: function () {
      var i, k, best = 1e9, hit = 0, want, b = s.box('h1'), low = b.y - (s.small ? 10 : 22), mid;
      R = s.small ? s.W * 1.15 : Math.max(s.W * 1.02, 1200); cx = s.small ? s.W * 0.56 : s.W * 0.56; cy = low - R;
      /* Where your code stands: the middle of the open part of the disk. */
      mid = [s.W * (s.small ? 0.6 : 0.6), low * (s.small ? 0.42 : 0.46)]; ax = (mid[0] - cx) / R; ay = (mid[1] - cy) / R; want = [s.W * (s.small ? 0.24 : 0.28), low * 0.7];
      view(0, 0, true);
      for (i = 0; i < n; i++) if (lev[i] === 11) { var d = Math.hypot(S[i * 4] - want[0], S[i * 4 + 1] - want[1]); if (d < best) { best = d; hit = i; } }
      /* The finding stands near the left side. Slide that way only as far as it
         can go and still be seen. */
      want = [S[hit * 4], S[hit * 4 + 1]];
      for (use = [hit * 2], right = DX; right > 0.004; right -= 0.002) { for (d = 1e9, k = -1; k < 2; k++) { view(-right, -DY * k); d = Math.min(d, S[hit * 4]); } if (d > (s.small ? 16 : 40)) break; }
      left = Math.min(DX, right * 2);
      for (path = []; hit > 0; hit = par[hit]) path.unshift(hit);
      var r = KG.rng(5); rings = []; for (i = 1; i < n; i++) if (lev[i] > 5 && lev[i] < 12 && r() < 0.03 && path.indexOf(i) < 0 && Math.hypot(S[i * 4] - want[0], S[i * 4 + 1] - want[1]) > 24) rings.push(i);
      /* Most of the disk hangs above the frame and stays there. Keep only the
         branches some position of the pointer can bring into view. */
      var show = new Uint8Array(n), need = new Uint8Array(n * 2), qx, qy, m = 0, K = [[], [], [], [], []];
      for (qx = -1; qx <= 1; qx++) for (qy = -1; qy <= 1; qy++) { view(-pan(qx), -DY * qy, true); for (i = 1; i < n; i++) if (!show[i] && !out(i, 160)) show[i] = 1; }
      rings = rings.filter(function (i) { return show[i]; }); path.forEach(function (i) { show[i] = 1; });
      for (i = 1; i < n; i++) if (show[i]) { k = par[i]; need[i * 2] = need[i * 2 + 1] = need[k * 2] = need[k * 2 + 1] = 1; k = lev[i]; K[k < 2 ? 0 : k < 5 ? 1 : k < 10 ? 2 : k < 14 ? 3 : 4].push(i); }
      need[0] = need[1] = 1; for (i = 0; i < n * 2; i++) m += need[i]; use = new Int32Array(m); for (i = m = 0; i < n * 2; i++) if (need[i]) use[m++] = i; batch = K.map(function (l) { return Int32Array.from(l); });
    },
    draw: function (g, T, p) {
      var i, k, tone, o;
      view(-pan(p.x), -DY * p.y);
      for (tone = TONES.length - 1; tone >= 0; tone--) {
        g.strokeStyle = TONES[tone]; g.beginPath();
        for (var q = 0, L = batch[tone]; q < L.length; q++) {
          i = L[q]; k = lev[i]; if (T < (k - 1) * 92 || out(i, 60)) continue;
          var f = KG.ease((T - (k - 1) * 92 - late[i] * 160) / 420); if (f > 0) edge(g, i, f);
        }
        g.stroke();
      }
      /* Every advisory in the tree is an open ring. */
      g.fillStyle = C.night; g.strokeStyle = C.mist; g.beginPath();
      for (i = 0; i < rings.length; i++) { o = rings[i] * 4; var e = KG.ease((T - 1300 - late[rings[i]] * 700) / 260) * 3.5; if (e > 0.2) { g.moveTo(S[o] + e, S[o + 1]); g.arc(S[o], S[o + 1], e, 0, 6.2832); } }
      g.fill(); g.stroke();
      var go = KG.inout((T - 1900) / 900) * path.length, w = s.small ? 3 : 4;
      if (go > 0) {
        for (k = 0; k < 2; k++) { g.beginPath(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = k ? C.cream : C.night; g.lineWidth = k ? w : w + 6;
          for (i = 0; i < path.length && i < go; i++) edge(g, path[i], Math.min(1, go - i)); g.stroke(); }
        g.fillStyle = C.cream; g.beginPath(); g.arc(S[0], S[1], (s.small ? 6 : 9) * Math.min(1, go), 0, 6.2832); g.fill();
      }
      var d = KG.ease((T - 2780) / 220); o = path[path.length - 1] * 4; if (d > 0) { g.fillStyle = C.cream; g.beginPath(); g.arc(S[o], S[o + 1], (s.small ? 7 : 11) * d, 0, 6.2832); g.fill(); }
    }
  };
});

/* SCA closing: which CVEs does your code reach? A maze has grown in from the
   right and simply stopped: its rim is ragged, and here and there a corridor
   got ahead of the rest and ends in the dark. The words stand in the part it
   never reached. One line runs out of the last word and into the maze, and
   water let in there runs through every corridor that is open to it. Each CVE
   is a ring in a room of its own. Most rooms are walled off and stay dry; one
   is reached. The heavy line is the way there. Point into the maze and it
   finds the way to you instead, or stops at the wall that keeps you dry. */
KG.scene('.kc-maze', function (s) {
  var C = KG.C, U = 14, cols, rows, ox, oy, open, from, dist, size, order, far, low, mass, foot, keep, mouth, door, seen, rooms, found, inn, dry, way = [], len = 0, speed = 0, goal = [], pick = -1, picked = 0, lastT = 0, done = 0, AGE = [16, 30, 46];
  var walls = document.createElement('canvas'), water = document.createElement('canvas'), DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function px(i) { return ox + (i % cols + 0.5) * U; }
  function py(i) { return oy + (Math.floor(i / cols) + 0.5) * U; }
  function layer(c) { c.width = s.wide; c.height = s.high; var g = c.getContext('2d'); g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); g.lineWidth = 1; return g; }
  /* Smooth random hills, one every n cells. */
  function hills(r, n) {
    var w = Math.ceil(cols / n) + 2, v = [], i; for (i = 0; i < w * (Math.ceil(rows / n) + 2); i++) v.push(r() * 2 - 1);
    return function (x, y) { x /= n; y /= n; var a = Math.floor(x), b = Math.floor(y), i = b * w + a; x = KG.inout(x - a); y = KG.inout(y - b); return KG.lerp(KG.lerp(v[i], v[i + 1], x), KG.lerp(v[i + w], v[i + w + 1], x), y); };
  }
  /* Is this cell clear of the words, with this much more to spare? */
  function clear(x, y, more) { x = ox + x * U; y = oy + y * U; return keep.every(function (b) { return x > b.r + more || x + U < b.x || y > b.b + more || y + U < b.y; }); }
  function carve(seed) {
    var N = cols * rows, r = KG.rng(seed), i, j, d, k, x, y, live, room = new Int16Array(N).fill(-1), land = new Uint8Array(N), list, big = hills(r, 8), fine = hills(r, 3);
    open = new Uint8Array(N); from = new Int32Array(N).fill(-1); dist = new Int32Array(N).fill(-1); size = new Int32Array(N).fill(1); rooms = []; dry = new Uint8Array(N); inn = new Uint8Array(N); seen = new Uint8Array(N);
    /* How far it grew: one round mass, further here and less far there. */
    for (i = 0; i < N; i++) {
      x = i % cols; y = (i - x) / cols; j = Math.abs(ox + (x + 0.5) * U - mass.x) / mass.w; k = Math.abs(oy + (y + 0.5) * U - mass.y) / mass.h;
      if (1 - Math.pow(Math.pow(j, 2.4) + Math.pow(k, 2.4), 1 / 2.4) + big(x, y) * 0.18 + fine(x, y) * 0.08 > 0 && clear(x, y, 0)) land[i] = 1;
    }
    function free(x, y) { return x >= 0 && y >= 0 && x < cols && y < rows && land[y * cols + x]; }
    /* The door: the first cell of the mass on the line that runs out of the
       words. From the words to the door there is only the line itself. */
    for (door = mouth, k = low ? cols : 1; door < N && !land[door];) door += k;
    if (door >= N || (!low && Math.floor(door / cols) !== Math.floor(mouth / cols))) return false;
    for (i = mouth; i < door; i += k) from[i + k] = i;
    live = [door]; list = [door];
    /* Rooms, three cells by three, spread over the ground there is. */
    for (k = 0; k < 4000 && rooms.length < (s.small ? 6 : 14); k++) {
      var rx = 2 + Math.floor(r() * (cols - 5)), ry = 2 + Math.floor(r() * (rows - 5)), good = true;
      for (j = -1; j < 4 && good; j++) for (i = -1; i < 4; i++) if (!free(rx + i, ry + j)) { good = false; break; }
      rooms.forEach(function (q) { if (Math.hypot(q.x - rx, q.y - ry) < (s.small ? 8 : 11)) good = false; });
      if (!good) continue;
      for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) room[(ry + j) * cols + rx + i] = rooms.length;
      rooms.push({ x: rx, y: ry, c: (ry + 1) * cols + rx + 1 });
    }
    seen[door] = 1;
    function join(c, d) { k = c + DY[d] * cols + DX[d]; open[c] |= 1 << d; open[k] |= 1 << (d + 2) % 4; from[k] = c; seen[k] = 1; list.push(k); return k; }
    while (live.length) {
      var at = r() < 0.72 ? live.length - 1 : Math.floor(r() * live.length), c = live[at], opts = []; x = c % cols; y = (c - x) / cols;
      for (d = 0; d < 4; d++) if (free(x + DX[d], y + DY[d]) && !seen[c + DY[d] * cols + DX[d]]) opts.push(d);
      if (!opts.length) { live.splice(at, 1); continue; }
      k = join(c, opts[Math.floor(r() * opts.length)]);
      if (room[k] < 0) { live.push(k); continue; }
      /* Walk the room breadth first from its one door. */
      for (var q = [k], h = 0; h < q.length; h++) for (d = 0; d < 4; d++) { var b = q[h], z = b + DY[d] * cols + DX[d]; if (room[z] === room[b]) { open[b] |= 1 << d; if (!seen[z]) { join(b, d); q.push(z); } } }
    }
    /* A corridor that gets ahead of the rest goes outward, alone, with a turn
       now and then, and most of them simply stop with the end open. */
    function bare(x, y, but) { for (var e = 0; e < 4; e++) { var X = x + DX[e], Y = y + DY[e], i = Y * cols + X; if (X >= 0 && Y >= 0 && X < cols && Y < rows && i !== but && seen[i]) return false; } return true; }
    var body = list.length, lane = Math.floor(door / cols), gate = door % cols;
    for (j = 0; j < body * 1.4; j++) {
      c = list[Math.floor(r() * body)]; if (room[c] >= 0 || c === door) continue; d = Math.floor(r() * 4);
      var far0 = 2 + Math.floor(r() * r() * (s.small ? 8 : 15)), made = 0, spare = r() * (s.small ? 40 : 90);
      for (h = 0; h < far0; h++) {
        x = c % cols + DX[d]; y = Math.floor(c / cols) + DY[d]; k = y * cols + x;
        if (x < 0 || y < 0 || x >= cols || y >= rows || seen[k] || !clear(x, y, spare) || (low && oy + y * U < foot.b + keep.gap + spare) || oy + (y + 1) * U > s.H * (low ? 0.92 : 0.87) - spare * 0.7 || (low ? Math.abs(x - gate) < 3 && y < lane : Math.abs(y - lane) < 3 && x < gate) || !(h ? bare(x, y, c) : bare(x + DX[d], y + DY[d], k))) break;
        /* Outward only: every step leads away from the middle of the mass. */
        if ((ox + (x + 0.5) * U - mass.x) * DX[d] / mass.w + (oy + (y + 0.5) * U - mass.y) * DY[d] / mass.h < 0 && !made) break;
        c = join(c, d); made++; if (r() < 0.34) { var e = (d + (r() < 0.5 ? 1 : 3)) % 4; if ((ox + (x + 0.5) * U - mass.x) * DX[e] / mass.w + (oy + (y + 0.5) * U - mass.y) * DY[e] / mass.h > -0.1) d = e; }
      }
      if (made && r() < 0.7) open[c] |= 1 << [0, 1, 2, 3].filter(function (e) { return from[c] === c - DY[e] * cols - DX[e]; })[0];
    }
    for (i = list.length - 1; i > 0; i--) size[from[list[i]]] += size[list[i]];
    /* The one that is reached lies deep in the mass. The rest are cut off with
       the corridors around them. */
    var want = low ? [cols * 0.66, (mass.y + mass.h * 0.2 - oy) / U] : [(mass.x + mass.w * 0.12 - ox) / U, (s.H * 0.37 - oy) / U], best = 1e9; found = null;
    rooms.forEach(function (q) { var e = Math.hypot(q.x - want[0], q.y - want[1]); if (seen[q.c] && e < best) { best = e; found = q; } });
    if (!found) return false;
    rooms = rooms.filter(function (q) { return seen[q.c]; });
    var safe = {}; for (i = found.c; i >= 0; i = from[i]) safe[i] = 1;
    rooms.forEach(function (q) {
      if (q === found) return; var lim = 20 + r() * (s.small ? 40 : 80), a = q.c;
      while (a !== door && !safe[from[a]] && size[from[a]] < lim) a = from[a];
      d = [0, 1, 2, 3].filter(function (e) { return a + DY[e] * cols + DX[e] === from[a]; })[0];
      open[a] &= ~(1 << d); open[from[a]] &= ~(1 << (d + 2) % 4); dry[a] = 1;
    });
    for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) inn[(found.y + j) * cols + found.x + i] = 1;
    /* The door stands open to the line. */
    open[door] |= low ? 1 : 8;
    order = []; far = 0;
    for (i = mouth; i !== door; i += low ? cols : 1) dist[i] = i === mouth ? 0 : dist[from[i]] + 1;
    for (i = 0; i < list.length; i++) { k = list[i]; if (k !== door && dry[from[k]]) dry[k] = 1; if (dry[k]) continue; dist[k] = from[k] < 0 ? 0 : dist[from[k]] + 1; far = Math.max(far, dist[k]); order.push(k); }
    order.sort(function (a, b) { return dist[a] - dist[b]; });
    return order.length > list.length * 0.6 && list.length > 300;
  }
  /* Water keeps to the corridor's shape: a line inside each wall. */
  function wet(g, c) {
    if (inn[c]) return;
    var x = ox + c % cols * U + 0.5, y = oy + Math.floor(c / cols) * U + 0.5, i = Math.round(U * 0.29), a = x + i, b = y + i, e = x + U - i, f = y + U - i, o = open[c];
    if (o & 1) { g.moveTo(a, b); g.lineTo(a, y); g.moveTo(e, b); g.lineTo(e, y); } else { g.moveTo(a, b); g.lineTo(e, b); }
    if (o & 4) { g.moveTo(a, f); g.lineTo(a, y + U); g.moveTo(e, f); g.lineTo(e, y + U); } else { g.moveTo(a, f); g.lineTo(e, f); }
    if (o & 2) { g.moveTo(e, b); g.lineTo(x + U, b); g.moveTo(e, f); g.lineTo(x + U, f); } else { g.moveTo(e, b); g.lineTo(e, f); }
    if (o & 8) { g.moveTo(a, b); g.lineTo(x, b); g.moveTo(a, f); g.lineTo(x, f); } else { g.moveTo(a, b); g.lineTo(a, f); }
  }
  /* The same cell while the water is still coming in: f runs from the side it
     enters by to the side it leaves by. */
  var QX = [0, 0, 0, 0], QY = [0, 0, 0, 0];
  function seg(g, x0, y0, x1, y1, f) { if (f <= 0) return; if (f > 1) f = 1; g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); }
  function fill(g, c, f) {
    if (inn[c]) return; if (f >= 1) return wet(g, c);
    var x = ox + c % cols * U + 0.5, y = oy + Math.floor(c / cols) * U + 0.5, i = Math.round(U * 0.29), z = from[c] - c, e = c === door ? (low ? 0 : 3) : z === 1 ? 1 : z === -1 ? 3 : z > 0 ? 2 : 0, n = i / U, o = open[c], d, a, b, k;
    QX[0] = QX[3] = x + i; QX[1] = QX[2] = x + U - i; QY[0] = QY[1] = y + i; QY[2] = QY[3] = y + U - i;
    for (k = 0; k < 4; k++) {
      d = (e + k) % 4; a = d; b = (d + 1) % 4; var dx = DX[d] * i, dy = DY[d] * i;
      if (o & 1 << d) { if (k) { seg(g, QX[a], QY[a], QX[a] + dx, QY[a] + dy, (f - 1 + n) / n); seg(g, QX[b], QY[b], QX[b] + dx, QY[b] + dy, (f - 1 + n) / n); } else { seg(g, QX[a] + dx, QY[a] + dy, QX[a], QY[a], f / n); seg(g, QX[b] + dx, QY[b] + dy, QX[b], QY[b], f / n); } }
      else if (k === 2) { var mx = (QX[a] + QX[b]) / 2, my = (QY[a] + QY[b]) / 2; seg(g, mx, my, QX[a], QY[a], (f - 0.5) * 3); seg(g, mx, my, QX[b], QY[b], (f - 0.5) * 3); }
      else if (k === 3) seg(g, QX[b], QY[b], QX[a], QY[a], (f - n) / (1 - 2 * n)); else seg(g, QX[a], QY[a], QX[b], QY[b], (f - (k ? n : 0)) / (1 - 2 * n));
    }
  }
  function route(c) { for (var w = []; c >= 0; c = from[c]) w.unshift(c); return w; }
  return {
    settle: 3600,
    build: function () {
      var top = s.host.getBoundingClientRect(), R = document.createRange(), i, g, gap = s.small ? 24 : 42, right = 0, end = 0, h2 = s.host.querySelector('h2'), last, fit;
      low = s.W <= 900; U = s.small ? 13 : 14; keep = [];
      s.host.querySelectorAll('.kc-copy h2, .kc-copy .kh-sub, .kc-copy .p2-btn').forEach(function (e) {
        R.selectNodeContents(e); var q = e.matches('.p2-btn') ? [e.getBoundingClientRect()] : R.getClientRects();
        for (i = 0; i < q.length; i++) if (q[i].width > 2) { keep.push({ x: q[i].left - top.left - gap, y: q[i].top - top.top - gap, r: q[i].right - top.left + gap, b: q[i].bottom - top.top + gap }); right = Math.max(right, q[i].right - top.left); if (e === h2) { last = q[i]; end = Math.max(end, last.right - top.left); } }
      });
      foot = s.box('.p2-cta-row a:last-child'); keep.gap = gap;
      /* Beside the words, running off the right and the top; under them where
         the frame is narrow. */
      if (low) { i = foot.b + gap + (s.small ? 44 : 50); mass = { x: s.W * 0.62, w: s.W * 0.74, y: (i + s.H * 0.86) / 2, h: (s.H * 0.86 - i) / 2 }; }
      else { i = Math.max(end + 84, right + 36); mass = { x: i + (s.W - i) * 0.6, w: (s.W - i) * 0.6, y: s.H * 0.33, h: s.H * 0.46 }; }
      /* The line leaves the last word at the height of its letters, or drops
         out from under the last button. */
      var mx = low ? foot.x + foot.w * 0.5 : last.right - top.left + gap, my = low ? foot.b + gap : last.top - top.top + last.height * 0.56;
      ox = Math.round(mx - U / 2) % U - U; oy = Math.round(my - U / 2) % U - U; cols = Math.ceil((s.W - ox) / U) + 1; rows = Math.ceil((s.H - oy) / U) + 1;
      mouth = Math.round((my - oy) / U - 0.5) * cols + Math.round((mx - ox) / U - 0.5);
      /* Some mazes send the way up out of the light, or make it too short or
         too long to follow. Take the first that does neither, or failing that the first whole one. */
      for (i = 1, fit = 0; i < 40; i++) if (carve(i)) { way = route(found.c); if (way.length > (low ? 26 : cols * 0.45) && way.length < (low ? 90 : cols * 1.3) && way.every(function (c) { return (low || py(c) > 84) && py(c) < s.H * 0.77 && px(c) < s.W - U * 1.5 && px(c) > U * 1.5; })) break; fit = fit || i; }
      if (i === 40) { if (fit) { carve(fit); way = route(found.c); } else { seen.fill(0); rooms = []; order = []; way = []; } }
      len = speed = 0; goal = way; pick = -1; done = 0;
      g = layer(walls); g.strokeStyle = C.rule; g.beginPath();
      for (i = 0; i < cols * rows; i++) if (seen[i]) {
        var x = i % cols, y = (i - x) / cols, X = ox + x * U + 0.5, Y = oy + y * U + 0.5;
        if (!(open[i] & 1)) { g.moveTo(X, Y); g.lineTo(X + U, Y); } if (!(open[i] & 8)) { g.moveTo(X, Y); g.lineTo(X, Y + U); }
        if (!(open[i] & 2) && !(x + 1 < cols && seen[i + 1])) { g.moveTo(X + U, Y); g.lineTo(X + U, Y + U); } if (!(open[i] & 4) && !(y + 1 < rows && seen[i + cols])) { g.moveTo(X, Y + U); g.lineTo(X + U, Y + U); }
      }
      g.stroke(); layer(water);
    },
    draw: function (g, T, p) {
      var front = KG.inout((T - 100) / 2500) * (far + AGE[2]), w = water.getContext('2d'), i, k, q, d, dt = Math.max(0, Math.min(50, T - lastT)) / 1000, tones = [C.cream, C.mist, C.stone, C.smoke];
      if (T < lastT) { layer(water); w = water.getContext('2d'); done = 0; len = speed = 0; } lastT = T;
      function home(i) { var e = dist[order[i]]; return e < far * 0.3 ? 1 : e < far * 0.62 ? 2 : 3; }
      g.drawImage(walls, 0, 0, s.W, s.H);
      /* Settled water is drawn once and kept. The front is live: it fills each
         cell along its corridor, bright first, and dims as the water settles. */
      for (i = done; i < order.length && dist[order[i]] < front - AGE[2];) { w.strokeStyle = tones[k = home(i)]; w.beginPath(); for (; i < order.length && dist[order[i]] < front - AGE[2] && home(i) === k; i++) wet(w, order[i]); w.stroke(); done = i; }
      g.drawImage(water, 0, 0, s.W, s.H);
      for (i = done; i < order.length && (d = front - dist[order[i]]) > 0;) {
        k = Math.min(d > AGE[1] ? 2 : d > AGE[0] ? 1 : 0, home(i)); g.strokeStyle = tones[k]; g.beginPath();
        for (; i < order.length && (d = front - dist[order[i]]) > 0; i++) { q = Math.min(d > AGE[1] ? 2 : d > AGE[0] ? 1 : 0, home(i)); if (q !== k) break; fill(g, order[i], d); } g.stroke();
      }
      /* The way: to the finding, or to wherever you point. It backs up to where
         the two ways part, then runs on, and slows down as it arrives. */
      if (T > 2450) {
        var now = performance.now(), cx = Math.floor((p.mx - ox) / U), cy = Math.floor((p.my - oy) / U), c = p.on > 0.3 && cx >= 0 && cy >= 0 && cx < cols && cy < rows && seen[cy * cols + cx] ? cy * cols + cx : -1;
        if (c !== pick && now - picked > 90) { pick = c; picked = now; while (c >= 0 && dry[c]) c = from[c]; goal = c >= 0 && dist[c] >= 0 ? route(c) : route(found.c); }
        for (k = 0; k < way.length && k < goal.length && way[k] === goal[k];) k++;
        if (s.still) { way = goal; len = way.length; }
        else {
          var back = Math.max(0, len - k), rest = back + goal.length - Math.min(len, k), go;
          speed += ((rest > 0.001 ? 9 + rest * 7.5 : 0) - speed) * Math.min(1, dt / 0.07); go = Math.min(rest, speed * dt);
          if (go < back) len -= go; else { if (back || k === way.length) way = goal; len = Math.min(goal.length, Math.min(len, k) + go - back); }
        }
        if (rest > 0.001) s.kick(); else if (way !== goal) way = goal;
      }
      if (len > 0) {
        g.strokeStyle = C.cream; g.lineWidth = 1.5; g.beginPath(); var lx = px(way[0]), ly = py(way[0]); g.moveTo(lx, ly);
        for (i = 0; i < len && i < way.length; i++) { d = Math.min(1, len - i); q = px(way[i]); k = py(way[i]); g.lineTo(lx + (q - lx) * d, ly + (k - ly) * d); lx = q; ly = k; } g.stroke();
      }
      g.lineWidth = 1; g.strokeStyle = C.stone; g.fillStyle = C.night;
      rooms.forEach(function (q) { var e = q === found && way[way.length - 1] === q.c ? KG.clamp(len - way.length + 1, 0, 1) : 0;   /* filled while the way leads here */ g.beginPath(); g.arc(px(q.c), py(q.c), U * 0.92, 0, 6.2832); g.fill(); g.stroke();
        if (e > 0) { g.strokeStyle = C.cream; g.beginPath(); g.arc(px(q.c), py(q.c), U * 0.92 * e, 0, 6.2832); g.stroke(); g.strokeStyle = C.stone; } });
    }
  };
});
