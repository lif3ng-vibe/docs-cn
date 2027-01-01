/* Home hero: Shannon, the same form the Open Source page opens with. The
   logo's solid cells are blocks and every block is a run of plates that goes
   back and back: past the top of the frame, or into the dark before it gets
   there, so there is no last plate to see. They arrive scattered and slide
   together into the word. Point at a letter and it opens, so you see inside. */
KG.scene('.kh-apart', function (s) {
  var C = KG.C, cam = KG.camera(), K = 64, TONE = [];
  /* column, row, width; a row is one high, two columns are one wide. */
  var RECTS = [0,0,7,8,0,2,13,0,2,17,0,5,24,0,3,31,0,2,34,0,3,41,0,2,45,0,6,53,0,3,60,0,2,0,1,2,8,1,2,13,1,2,16,1,2,21,1,2,24,1,4,31,1,2,34,1,4,41,1,2,44,1,2,50,1,2,53,1,4,60,1,2,0,2,7,8,2,7,16,2,7,24,2,2,27,2,2,31,2,2,34,2,2,37,2,2,41,2,2,44,2,2,50,2,2,53,2,2,56,2,2,60,2,2,5,3,2,8,3,2,13,3,2,16,3,2,21,3,2,24,3,2,28,3,2,31,3,2,34,3,2,38,3,2,41,3,2,44,3,2,50,3,2,53,3,2,57,3,2,60,3,2,0,4,7,8,4,2,13,4,2,16,4,2,21,4,2,24,4,2,29,4,4,34,4,2,39,4,4,45,4,6,53,4,2,58,4,4];
  var blocks = [], base = { yaw: 0.5, pitch: 0.3, dist: 40, scale: 30, cx: 0, cy: 0 }, low = 0;
  var r = KG.rng(12), i;
  for (i = 0; i < RECTS.length; i += 3) blocks.push({ x0: RECTS[i] / 2, x1: (RECTS[i] + RECTS[i + 2]) / 2 - 0.067, y1: 5 - RECTS[i + 1], y0: 4.067 - RECTS[i + 1], row: RECTS[i + 1], far: 0, off: 0, way: (r() - 0.35) * 26, hang: (r() - 0.5) * 0.3, phase: r() * 6.28, late: r() });
  for (i = 0; i < K; i++) TONE.push(i < 1 ? C.cream : i < 5 ? C.mist : i < 12 ? C.stone : i < 21 ? C.smoke : i < 40 ? C.rule : i < 52 ? C.graphite : C.charcoal);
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
  function above(c) { return c[0] > lead.x - 130 && c[0] < lead.r + 24; }
  function fit() {
    var n, full = base.scale, tilt = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]], aim = function (q) { look(base.yaw + 0.05 * q[0], base.pitch + 0.04 * q[1]); };
    for (n = 0; n < 60; n++) {
      if (!tilt.some(function (q) { aim(q); return blocks.some(function (b) { return [b.x0, b.x1].some(function (x) { var c = corner(b, x, b.hang * 1.5); return above(c) && c[1] > lead.y - 26; }); }); })) break;
      if (base.cy > low * 0.56) base.cy -= low * 0.01; else base.scale -= full * 0.015;
    }
    blocks.forEach(function (b) { b.over = tilt.some(function (q) { aim(q); return [0, 1.7, 3.4].some(function (z) { return above(corner(b, b.x0, b.hang * 1.5 + z)) || above(corner(b, b.x1, b.hang * 1.5 + z)); }); }); });
  }
  return {
    live: true, settle: 2700,
    build: function () {
      low = s.box('.kh-copy').y; lead = s.box('h1');
      // Keep the desktop camera on phones. Fit the word to the space above the copy.
      base.yaw = 0.4; base.pitch = 0.5; base.dist = 38;
      base.scale = s.W / 34.5; base.cx = s.W * 0.535; base.cy = low * 0.675;
      fit();
      /* Nothing flies in over the lead text: such a block starts out closer. */
      look(base.yaw, base.pitch); blocks.forEach(function (b) {
        for (b.off = Math.min(0, b.way); b.off < b.way; b.off += 0.2) if ([0, 0.25, 0.5, 0.75, 1].some(function (q) { var c = corner(b, b.x0 + (b.x1 - b.x0) * q, b.off + 0.6); return above(c) && c[1] > lead.y - 26; })) break;
      });
    },
    draw: function (g, T, p) {
      var i, k, b, e, f, z, o, d, A = {};
      look(base.yaw + 0.05 * p.x, base.pitch + 0.04 * p.y); g.lineJoin = 'bevel';
      order();
      for (i = 0; i < blocks.length; i++) {
        b = blocks[i]; e = 1 - KG.inout((T - 100 - b.late * 800) / 1500);
        o = cam.at((b.x0 + b.x1) / 2 - 15.5, b.y0 + 0.5, 0); d = Math.hypot(o[0] - p.mx, o[1] - p.my) / (s.W * 0.14); f = p.on * Math.max(0, 1 - d * d);
        A.to = K - 1; A.x0 = b.x0 - 15.5; A.x1 = b.x1 - 15.5; A.y0 = b.y0; A.y1 = b.y1;
        z = b.off * e + b.hang * (1 + 0.5 * Math.sin(T / 1500 + b.phase)) * (1 - e);
        /* Plates over the copy come out only as far as there is room. */
        if (b.over && f > 0) { o = Math.max(corner(b, b.x0, z)[1], corner(b, b.x1, z)[1]); d = Math.max(corner(b, b.x0, z + f * 3.4)[1], corner(b, b.x1, z + f * 3.4)[1]); if (d > o) f *= KG.clamp((lead.y - 22 - o) / (d - o), 0, 1); }
        z += f * 3.4;
        for (k = 0; k < K; k++) Z[k] = z - k * (0.46 + f * 0.75) - k * k * (0.02 + 0.3 * e);
        /* Whatever has run off the top of the frame costs nothing. */
        while (A.to > 8 && cam.at(A.x0, A.y0, Z[A.to - 1])[1] < -8 && cam.at(A.x1, A.y0, Z[A.to - 1])[1] < -8) A.to--;
        run(g, A, 0);
        face(g, 0, 0, C.cream);
      }
    }
  };
});

/* Home closing: what might be. Hundreds of wandering lines leave the end of
   the sentence like smoke, away from the words, and stay out there. They are
   rooted at the sentence and give like weed in water: the pointer sets them
   swaying, and the sway runs outward along them and dies away. Near the pointer
   they are dragged along a little, and light up. */
KG.scene('.kc-walks', function (s) {
  var C = KG.C, L = 75, STEP = 12, W = [], n = 0, o = [0, 0], R = 230, made = 0, me;
  var rest = document.createElement('canvas'), lens = document.createElement('canvas'), soft = document.createElement('canvas');
  /* The sway: a loose spring after the pointer, remembered for a second so each
     point can follow it as late as it is far from the root. */
  var HZ = 240, MEM = 320, hx = new Float32Array(MEM), hy = new Float32Array(MEM), head = 0, acc = 0, was = 0, calm = 1e9, q = { x: 0, y: 0, vx: 0, vy: 0 }, sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 }, bent = false, BINS = 64, LAG = 1.05, bx = new Float32Array(BINS + 1), by = new Float32Array(BINS + 1);
  function sway(T, p) {
    var dt = T > was ? Math.min(0.05, (T - was) / 1000) : 0, tx = p.x * p.on, ty = p.y * p.on, k = 12.5, c = 2.7, i, u, f, a, b; was = T;
    for (acc += dt; acc >= 1 / HZ; acc -= 1 / HZ) {
      q.vx += ((tx - q.x) * k - q.vx * c) / HZ; q.vy += ((ty - q.y) * k - q.vy * c) / HZ; q.x += q.vx / HZ; q.y += q.vy / HZ;
      head = (head + 1) % MEM; hx[head] = q.x; hy[head] = q.y;
      calm = Math.abs(q.vx) + Math.abs(q.vy) + Math.abs(tx - q.x) + Math.abs(ty - q.y) < 0.0012 ? calm + 1 / HZ : 0;
    }
    for (i = 0; i <= BINS; i++) { u = i / BINS * LAG * HZ + 1 - acc * HZ; f = u | 0; a = (head - f + MEM) % MEM; b = (a - 1 + MEM) % MEM; u -= f; bx[i] = hx[a] + (hx[b] - hx[a]) * u; by[i] = hy[a] + (hy[b] - hy[a]) * u; }
    if (p.on < 0.002) { sx.x = p.mx; sy.x = p.my; sx.v = sy.v = 0; } else if (dt) { KG.follow(sx, p.mx, dt, 0.7); KG.follow(sy, p.my, dt, 0.7); }
    var lx = KG.clamp((p.mx - sx.x) * 0.3, -46, 46) * p.on, ly = KG.clamp((p.my - sy.x) * 0.3, -46, 46) * p.on, drag = Math.abs(lx) + Math.abs(ly) > 0.05, RR = 1 / (R * R * 1.7), still = calm > LAG && !drag;
    s.moving = !still; bent = !(still && Math.abs(q.x) + Math.abs(q.y) < 0.002); if (!bent) return;
    for (i = 0; i < n; i++) {
      var w = W[i], X = w.x, Y = w.y, U = w.X, V = w.Y, A = w.a, B = w.b, G = w.g, j, e;
      for (j = 0; j < L + 2; j++) {
        u = B[j]; f = u | 0; u -= f; a = A[j]; U[j] = X[j] + (bx[f] + (bx[f + 1] - bx[f]) * u) * a * 0.62; V[j] = Y[j] + (by[f] + (by[f + 1] - by[f]) * u) * a;
        if (drag) { a = X[j] - p.mx; b = Y[j] - p.my; e = 1 - (a * a + b * b) * RR; if (e > 0) { e *= e * G[j]; U[j] += lx * e; V[j] += ly * e; } }
      }
    }
  }
  /* The walks from one number to another, each from length lo to length hi, as
     smooth curves through the middles of their steps. Stretches off the frame
     are left out, and both ends are cut to the exact point. With a box, only
     what passes through it is drawn. */
  function trace(g, tone, from, to, lo, hi, box) {
    g.strokeStyle = tone; g.beginPath();
    for (var i = from; i < to; i++) {
      var w = W[i], X = bent ? w.X : w.x, Y = bent ? w.Y : w.y, u = lo * w.len, v = Math.min(L, hi * w.len), j = u | 0, m = v | 0, pen = false, ax, ay, bx, by, f, e;
      for (; j <= m; j++) {
        f = j < u ? u - j : 0; e = j < m ? 1 : v - m; if (!w.on[j] || e - f < 0.004 || (box && (X[j] < box[0] || X[j] > box[2] || Y[j] < box[1] || Y[j] > box[3]))) { pen = false; continue; }
        ax = j ? (X[j - 1] + X[j]) / 2 : X[0]; ay = j ? (Y[j - 1] + Y[j]) / 2 : Y[0]; bx = (X[j] + X[j + 1]) / 2; by = (Y[j] + Y[j + 1]) / 2;
        if (f === 0 && e === 1) { if (!pen) { g.moveTo(ax, ay); pen = true; } g.quadraticCurveTo(X[j], Y[j], bx, by); continue; }
        var px = ax + (X[j] - ax) * f, py = ay + (Y[j] - ay) * f, qx = X[j] + (bx - X[j]) * f, qy = Y[j] + (by - Y[j]) * f, rx = ax + (X[j] - ax) * e, ry = ay + (Y[j] - ay) * e, tx = X[j] + (bx - X[j]) * e, ty = Y[j] + (by - Y[j]) * e;
        if (!pen) { g.moveTo(px + (qx - px) * f, py + (qy - py) * f); pen = true; } g.quadraticCurveTo(px + (qx - px) * e, py + (qy - py) * e, rx + (tx - rx) * e, ry + (ty - ry) * e);
      }
    }
    g.stroke();
  }
  /* The lines of a piece of copy, each with room round it. */
  function lines(q, pad) { var o = s.host.getBoundingClientRect(), l = []; s.host.querySelectorAll(q).forEach(function (e) { var g = document.createRange(), c, i; g.selectNodeContents(e); c = e.tagName === 'A' ? [e.getBoundingClientRect()] : g.getClientRects(); for (i = 0; i < c.length; i++) l.push([c[i].left - o.left - 2000, c[i].top - o.top - pad, c[i].right - o.left + pad, c[i].bottom - o.top + pad]); }); return l; }
  function sheet(c) { c.width = s.wide; c.height = s.high; var d = c.getContext('2d'); d.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); return d; }
  return me = {
    settle: 3000, live: false,
    build: function () {
      var r = KG.rng(41), z = KG.rng(8), i, j, fs = parseFloat(getComputedStyle(s.host.querySelector('h2')).fontSize), is = s.box('.kc-is'), one = s.box('.kc-might'), words = lines('.kc-might', s.small ? 16 : 46).concat(lines('.kc-is', 0), lines('.p2-cta-row a', s.small ? 16 : 46)), t, foot = s.box('.p2-cta-row a');
      o = s.small ? [30, one.y - 46] : [is.r + fs * 0.62, is.b - fs * 0.34];
      /* Nothing settles beside the buttons either, or below the words on a phone. */
      words.push(s.small ? [-2000, one.y - 14, 4000, 4000] : [-2000, foot.y - 46, Math.max(foot.r + 130, o[0] - 24), 4000]);
      /* The walks start in the open, however close the copy is. */
      words.forEach(function (b) { if (o[0] > b[0] && o[0] < b[2] + 4 && o[1] > b[1] - 4 && o[1] < b[3] + 4) { if (b[1] > o[1] - 8) b[1] = o[1] + 22; else b[3] = o[1] - 22; } });
      n = s.small ? 120 : Math.min(600, Math.round(s.W * s.H / 3000)); W = []; STEP = s.small ? 9 : KG.clamp(s.W / 120, 12, 17); R = s.small ? 150 : 250; made = 0;
     
      for (i = 0; i < n; i++) {
        var w = { x: new Float32Array(L + 2), y: new Float32Array(L + 2), on: new Uint8Array(L + 1), len: 0.5 + 0.5 * r() }, u = (i + r()) / n, x, y, a, k, home, ok;
        /* A walk that turns back over the words is thrown away and walked again,
           a little straighter each time. */
        for (t = 0; t < 9; t++) {
          home = s.small ? -2.3 + 2.2 * u : (u * 2 - 1) * 1.3; a = home; k = 0; x = o[0]; y = o[1]; ok = true;
          for (j = 0; j < 2 * L + 4; j++) { if (!(j & 1)) { w.x[j >> 1] = x; w.y[j >> 1] = y; if (ok && words.some(function (b) { return x > b[0] && x < b[2] && y > b[1] && y < b[3]; })) ok = false; } k += (r() - 0.5) * 0.17 - k * 0.12 - (a - home * 0.8) * (0.0008 + t * 0.002); a += k; x += Math.cos(a) * STEP; y += Math.sin(a) * STEP; }
          if (ok) break;
        }
        if (!ok) continue;
        for (j = 0; j <= L; j++) w.on[j] = w.x[j] > -90 && w.x[j] < s.W + 90 && w.y[j] > -90 && w.y[j] < s.H + 90 ? 1 : 0;
        /* How far each point may give: nothing at the root, more further out, and
           never as far as the words. */
        w.X = new Float32Array(L + 2); w.Y = new Float32Array(L + 2); w.a = new Float32Array(L + 2); w.b = new Float32Array(L + 2); w.g = new Float32Array(L + 2); k = 0.6 + 0.8 * z(); a = 0.8 + 0.4 * z();
        for (j = 0; j < L + 2; j++) {
          x = w.x[j]; y = w.y[j]; u = Math.hypot(x - o[0], y - o[1]) / Math.min(s.W * 0.46, 1100); t = 1e9; words.forEach(function (b) { t = Math.min(t, Math.hypot(Math.max(0, b[0] - x, x - b[2]), Math.max(0, b[1] - y, y - b[3]))); });
          t = KG.clamp(t / 170, 0, 1); w.a[j] = KG.clamp(s.H * 0.085, 40, 84) * k * KG.ease(u) * t; w.b[j] = Math.min(0.999, u * a * 0.72) * BINS; w.g[j] = t * KG.clamp(u * 5, 0, 1);
        }
        W.push(w);
      }
      n = W.length;
      /* The edge of what the pointer opens is a slow fall, never a rim. */
      lens.width = lens.height = Math.ceil(2 * R * s.dpr) + 2; soft.width = soft.height = 128; var m = soft.getContext('2d'), im = m.createImageData(128, 128);
      for (j = 0; j < 128; j++) for (i = 0; i < 128; i++) { var q = 1 - Math.hypot(i - 63.5, j - 63.5) / 63; q = KG.clamp(q * 1.25, 0, 1); im.data[(j * 128 + i) * 4 + 3] = 255 * q * q * (3 - 2 * q); }
      m.putImageData(im, 0, 0);
    },
    draw: function (g, T, p) {
      /* The lines run out from the sentence. Once they are out and nothing sways
         they are one picture. */
      var cut = Math.round(n * 0.6), len = L * KG.ease(T / 2500);
      function both(g, len) { trace(g, C.smoke, 0, cut, 0, len); trace(g, C.stone, cut, n, 0, len); }
      if (!s.still) sway(T, p);
      if (!made && !bent && (T > 2500 || s.still)) { both(sheet(rest), L); made = 1; }
      if (made && !bent) g.drawImage(rest, 0, 0, rest.width / s.dpr, rest.height / s.dpr); else both(g, len);
      if (p.on > 0.002) open(g, p, len);
    }
  };
  /* The lines in their brightest tone, cut out softly round the pointer. */
  function open(g, p, len) {
    var d = s.dpr, w = lens.width, r = R * (0.35 + 0.65 * p.on), x = Math.floor((p.mx - R) * d), y = Math.floor((p.my - R) * d), l = lens.getContext('2d'), m = STEP * 1.5;
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, w, w); l.setTransform(d, 0, 0, d, -x, -y);
    trace(l, C.cream, 0, n, 0, len, [p.mx - r - m, p.my - r - m, p.mx + r + m, p.my + r + m]);
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'destination-in'; l.drawImage(soft, (p.mx - r) * d - x, (p.my - r) * d - y, 2 * r * d, 2 * r * d);
    g.globalAlpha = Math.min(1, p.on); g.drawImage(lens, x / d, y / d, w / d, w / d); g.globalAlpha = 1;
  }
});
