/* Semgrep hero: one reading, then the proof. A still disc of fine level lines
   is the code as a reader sees it; in one place the lines are out by a few
   pixels, and nobody would notice. A second disc slides over the first, the
   way running the app does, and where the two overlap and disagree wide bands
   appear that bend around the flaw and close on it. Every line ends on its
   disc's rim, and the disc stands beside the words: its round edge follows the
   ragged end of the headline. The thin crescent the second disc does not reach
   is the code as it was read. The pointer slides and tilts the second disc;
   the first, and the flaw, stay where they are. */
KG.scene('.kh-moire', function (s) {
  var C = KG.C, sheet = document.createElement('canvas'), P = 6, Q = 6, TH = 0.05, fx = 0, fy = 0, cx = 0, cy = 0, R = 0, bx = 0, by = 0, far = 0, own = [];
  /* Every line of the copy on its own, and the buttons. */
  function words() {
    var out = [], o = s.host.getBoundingClientRect();
    s.host.querySelectorAll('h1, .kh-sub, .p2-btn').forEach(function (el) { var t = document.createRange(); t.selectNodeContents(el); [].forEach.call(el.tagName === 'A' ? [el.getBoundingClientRect()] : t.getClientRects(), function (b) { out.push([b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top]); }); });
    return out;
  }
  return {
    settle: 3000,
    build: function () {
      var g = sheet.getContext('2d'), w = s.W, h = s.L, list = words(), pad = s.small ? 26 : 48, most = s.small ? w * 0.72 : h * 0.58, tall = w < h, x, y, d, dx, dy, e, A, S, gx, gy, k, i, v, best = -1e9;
      /* The largest disc the open ground holds, near the right and a little low. */
      for (y = h * 0.4; y < h * 1.1; y += 8) for (x = w * 0.5; x < w; x += 8) {
        for (d = most, i = 0; i < list.length; i++) d = Math.min(d, Math.hypot(Math.max(list[i][0] - x, 0, x - list[i][2]), Math.max(list[i][1] - y, 0, y - list[i][3])) - pad);
        v = d - 0.5 * Math.hypot(x - w * (tall ? 0.66 : 0.845), y - h * (tall ? 0.97 : 0.66)); if (v > best) { best = v; cx = x; cy = y; R = d; }
      }
      Q = P * 1.03; A = s.small ? 4 : 5; S = s.small ? 72 : R * 0.37;
      fx = Math.min(cx + R * 0.02, w - S * 1.1); fy = Math.round(Math.min(cy - R * 0.06, h - S * 1.1)) + 0.5;
      bx = cx - fx + R * 0.085; by = cy - fy + R * 0.03; far = w + R + 16 - fx - bx;
      /* The flaw: lines pushed down by a few rows over a small round patch, so
         the bands close into rings with their middle exactly on it. */
      gx = P * Math.sin(TH) / Q; gy = 1 - P * Math.cos(TH) / Q;
      sheet.width = s.canvas.width; sheet.height = s.canvas.height;
      g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0); g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.clip(); g.strokeStyle = C.cream; g.lineWidth = 1; g.beginPath();
      for (k = -Math.ceil((fy - cy + R) / P) - A - 1; k * P + fy < cy + R + P; k++) {
        y = k * P;
        for (x = cx - R - 2; x < cx + R + 12; x += 10) {
          dx = x - fx; dy = y; for (i = 0; i < 5; i++) { e = Math.exp(-(dx * dx + dy * dy) / (2 * S * S)); dy = y + (A * P + gx * dx + gy * dy) * e; } d = fy + dy;
          if (x > cx - R) g.lineTo(x, d); else g.moveTo(x, d);
        }
      }
      g.stroke();
      /* The one line that comes down exactly onto the flaw. */
      own = []; for (x = Math.ceil(cx - R); x <= Math.min(w + 4, cx + R); x += 4) { dx = x - fx; dy = y = -A * P; for (i = 0; i < 5; i++) { e = Math.exp(-(dx * dx + dy * dy) / (2 * S * S)); dy = y + (A * P + gx * dx + gy * dy) * e; } if (Math.hypot(x - cx, fy + dy - cy) <= R) own.push(x, fy + dy); }
    },
    draw: function (g, T, p) {
      var y, c, r = R + 1, on = KG.inout((T - 350) / 1700), off = (p.y * 1.4 - (1 - KG.ease((T - 350) / 2500)) * 5) * Q, d = bx + (1 - on) * far;
      g.drawImage(sheet, 0, 0, s.W, s.H);
      /* The second disc: the same ruling in the ground's color, a touch wider
         and turned a little. It comes in from the right, along its own lines. */
      if (on > 0) {
        g.save(); g.translate(fx, fy); g.rotate(TH + 0.022 * p.x); g.strokeStyle = C.night; g.lineWidth = Q * 0.5; g.beginPath();
        for (y = Math.ceil((by - r - off) / Q) * Q + off; y < by + r; y += Q) { c = Math.sqrt(r * r - (y - by) * (y - by)); g.moveTo(d - c, y); g.lineTo(d + c, y); }
        g.stroke(); g.restore();
      }
      d = KG.inout((T - 1900) / 1000) * (own.length / 2 - 1); if (d > 0) {
        g.strokeStyle = C.cream; g.lineWidth = s.small ? 3 : 4; g.beginPath(); g.moveTo(own[0], own[1]); for (y = 1; y <= d; y++) g.lineTo(own[y * 2], own[y * 2 + 1]);
        y = d | 0; c = d - y; if (c > 0) g.lineTo(KG.lerp(own[y * 2], own[y * 2 + 2], c), KG.lerp(own[y * 2 + 1], own[y * 2 + 3], c)); g.stroke();
      }
    }
  };
});

/* Semgrep closing: change one thing and see what it reaches. Every column
   of cells is worked out from the one to its left by one small fixed rule
   (rule 30). The field is worked out twice, once as it is and once with the
   one cell flipped, and only the cells that come out different are
   drawn. So there is nothing in the frame but what grew from the seed. The
   rule sends the change up at full speed and down at about a quarter of it, so
   the growth fills the air above the words, and its ragged lower edge is as far
   down as it got. The pointer moves the flipped cell up and back, and the
   change runs off to the right. In here a row is one step of the rule, drawn as
   a column on screen, and a col is a cell within it. */
KG.scene('.kc-rule', function (s) {
  var C = KG.C, P = 5, BW = 0, cols = 0, rows = 0, M = 0, sx = 0, base = null, cache = {}, rest = 0, high = 0, im = null, px = null, small = document.createElement('canvas'), sg = small.getContext('2d');
  /* Where the flipped cell was, and when: one entry a frame. TAU is the time
     the change takes to cross one column, and a cell takes FADE to go from one
     tone to the other, in PH steps, so the front moves on every frame at any
     frame rate and nothing blinks. */
  var MASK = 2047, at = new Float64Array(MASK + 1), was = new Float32Array(MASK + 1), n = 0, TAU = 8, PH = 24, FADE = 84, GO = 260, ccs = new Int16Array(PH), wts = new Uint8Array(PH), cones = new Array(PH), done = null, warm = 0, tones = new Uint32Array(2 * (PH + 1)), me;
  /* tones[base, changed]: a cell that came on is cream, one that went out gray. */
  (function () {
    function rgb(h) { return [1, 3, 5].map(function (k) { return parseInt(h.substr(k, 2), 16); }); }
    var N = rgb(C.night), to = [rgb(C.cream), rgb(C.smoke)], b, w, v;
    for (b = 0; b < 2; b++) for (w = 0; w <= PH; w++) { v = N.map(function (a, k) { return Math.round(KG.lerp(a, to[b][k], w / PH)); }); tones[b * (PH + 1) + w] = (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; }
  })();
  /* Part of the way from a cell's tone to the finding's. */
  var F = [1, 3, 5].map(function (k) { return parseInt(C.cream.substr(k, 2), 16); });
  function blend(v, t) { return (255 << 24 | Math.round(KG.lerp(v >> 16 & 255, F[2], t)) << 16 | Math.round(KG.lerp(v >> 8 & 255, F[1], t)) << 8 | Math.round(KG.lerp(v & 255, F[0], t))) >>> 0; }
  /* Which cells come out different if column c is flipped in the first row, one
     bit each, worked out once per column. */
  function cone(c) {
    if (cache[c]) return cache[c];
    var w = cols + 2 * M, out = new Uint8Array(rows * BW), a = base.slice(0, w), b = new Uint8Array(w), r, x, lo = c + M, hi = c + M, e, f, t; a[c + M] ^= 1; out[c >> 3] |= 1 << (c & 7);
    for (r = 1; r < rows; r++) {
      lo = Math.max(1, lo - 1); hi = Math.min(w - 2, hi + 1); t = r * w;
      /* Outside lo to hi nothing has changed yet, so it is copied; so is
         whatever is too far off to reach the frame again. */
      e = Math.max(lo, M - rows + r); f = Math.min(hi, M + cols + rows - r);
      b.set(base.subarray(t, t + w));
      for (x = e; x <= f; x++) b[x] = a[x + 1] ^ (a[x] | a[x - 1]);
      for (x = Math.max(lo, M), e = Math.min(hi, M + cols - 1); x <= e; x++) if (b[x] !== base[t + x]) out[r * BW + ((x - M) >> 3)] |= 1 << ((x - M) & 7);
      t = a; a = b; b = t;
    }
    return cache[c] = out;
  }
  /* The field around the flipped cell: random at first, counted outward from
     the cell, so the growth is the same at every size and is only cut off later. The two
     numbers were picked so that the growth stays full, and off the words, for
     every place the pointer can put the cell. */
  function field(c) {
    var w = cols + 2 * M, up = KG.rng(37016), down = KG.rng(42016), x, r, o; base = new Uint8Array(rows * w); cache = {};
    for (x = c + M - 1; x >= 0; x--) base[x] = up() < 0.5 ? 1 : 0; for (x = c + M; x < w; x++) base[x] = down() < 0.5 ? 1 : 0;
    for (r = 1; r < rows; r++) for (o = r * w, x = 1; x < w - 1; x++) base[o + x] = base[o - w + x + 1] ^ (base[o - w + x] | base[o - w + x - 1]);
  }
  /* The pointer's height over the frame. It only ever lifts the cell, so the
     growth never comes down on the words. */
  function aim(p) { return KG.lerp(rest, KG.lerp(high, rest, KG.clamp(p.my / s.H / 0.8, 0, 1)), p.on); }
  return me = {
    settle: 2900, live: false,
    build: function () {
      var h = s.box('h2'), r, x, d = 0, out, deep = [], reach, pad = s.small ? 26 : 44, room = Math.floor((h.y - pad) / P) - 1;
      cols = Math.ceil(s.H / P); BW = (cols >> 3) + 1; sx = Math.round(s.small ? 22 : h.x + 4); rows = Math.ceil((s.W - sx) / P); M = rows + 2;
      /* The seed sits as low as the words allow: grow it once from the middle
         and note how far down it has come after each step. Where the frame is
         too short for that, the seed moves along to the right instead. */
      rest = cols >> 1; field(rest); out = cone(rest);
      for (r = 0; r < rows; r++) { for (x = cols - 1; x > rest + d; x--) if (out[r * BW + (x >> 3)] >> (x & 7) & 1) { d = x - rest; break; } deep[r] = d; }
      reach = Math.min(rows, Math.ceil((h.r + pad - sx) / P)); while (reach > 1 && room - deep[reach - 1] < 13) { reach--; sx += P; }
      rest = Math.max(4, room - deep[reach - 1]); high = Math.max(Math.min(20, rest - 5), rest - 24, 2); warm = rest; rows = Math.ceil((s.W - sx) / P); M = rows + 2; field(rest);
      small.width = rows; small.height = cols; im = sg.createImageData(rows, cols); px = new Uint32Array(im.data.buffer); px.fill(tones[0]);
      TAU = KG.clamp(2300 / rows, 4.5, 9); done = new Int16Array(rows).fill(-9); n = 0;
    },
    draw: function (g, T, p) {
      var c = aim(p), r, x, i, j, k, m, o, t, u, cc, w = cols + 2 * M, moving = false, fresh = false, some = 0, q, qq, W, d;
      if (s.still) T += 1e4;                                              /* the still frame is the finished one */
      if (n && T < at[(n - 1) & MASK]) { n = 0; px.fill(tones[0]); done.fill(-9); }
      if (!n || T > at[(n - 1) & MASK]) n++; at[(n - 1) & MASK] = T; was[(n - 1) & MASK] = c;
      for (r = 0, q = n - 1; r < rows; r++) {
        /* The flipped cell as it was when the change now in this column set
           out, over the length of a fade. Later columns look further back. */
        for (j = 0, m = 0, qq = q; j < PH; j++) {
          t = T - r * TAU - j / PH * FADE; cc = -1;
          if (t > GO) {
            while (qq > 0 && qq > n - MASK && at[qq & MASK] > t) qq--;
            u = qq < n - 1 ? KG.clamp((t - at[qq & MASK]) / (at[(qq + 1) & MASK] - at[qq & MASK]), 0, 1) : 0;
            cc = Math.round(u ? KG.lerp(was[qq & MASK], was[(qq + 1) & MASK], u) : was[qq & MASK]);
          }
          if (!j) q = qq;
          if (m && ccs[m - 1] === cc) wts[m - 1]++; else { ccs[m] = cc; wts[m] = 1; cones[m++] = cc < 0 ? null : cone(cc); }
        }
        if (m > 1 || ccs[0] !== Math.round(c)) moving = true;
        if (m === 1) { if (done[r] === ccs[0]) continue; done[r] = ccs[0]; } else done[r] = -9;
        fresh = true; o = r * w + M; k = r * BW;
        for (x = 0, i = r; x < cols; x++, i += rows) {
          if (!(x & 7)) for (j = 0, some = 0; j < m; j++) if (cones[j]) some |= cones[j][k + (x >> 3)];
          for (j = 0, W = 0; some && j < m; j++) { d = cones[j]; if (d && d[k + (x >> 3)] >> (x & 7) & 1) W += wts[j]; }
          px[i] = tones[base[o + x] * (PH + 1) + W];
        }
        /* The front of the change, running straight up from the cell: the finding
           and the way it went. */
        for (j = 0; j < m; j++) if (cones[j] && ccs[j] - r >= 0) { i = (ccs[j] - r) * rows + r; px[i] = blend(px[i], wts[j] / PH); }
      }
      s.moving = moving;                                                   /* never stops short of the far edge */
      /* The changes for every other place the pointer can put it, one a frame,
         so that none has to be worked out in a hurry. */
      if (!s.small && !s.still && T > 200) { while (warm > high && cache[warm]) warm--; if (warm >= high) cone(warm); }
      if (fresh) sg.putImageData(im, 0, 0);
      g.imageSmoothingEnabled = false; g.drawImage(small, sx, 0, rows * P, cols * P);
      g.strokeStyle = C.night; g.beginPath();
      for (r = 1; r <= rows; r++) { g.moveTo(sx + r * P - 0.5, 0); g.lineTo(sx + r * P - 0.5, s.H); }
      for (x = 1; x <= cols; x++) { g.moveTo(sx, x * P - 0.5); g.lineTo(s.W, x * P - 0.5); }
      g.stroke();
      /* The seed. */
      u = sx + 0.5 * P - 0.5; x = (c + 0.5) * P - 0.5; k = KG.ease((T - 40) / 300) * (P * 1.5 - 0.5);
      if (k > 0) { g.fillStyle = C.cream; g.fillRect(u - k, x - k, k * 2, k * 2); }
    }
  };
});
