/* The Shannon OSS panel in the Platform menu: a globe made of the logo's own
   blocks. The name runs around it in rings, each ring turning the other way
   from the next. Light comes from the upper right, so the side by the words
   stays dark. It opens with the menu and turns with the pointer, and nothing
   is drawn while the menu is shut. */
(function () {
  var KG = window.KG, wrap = document.getElementById('platform-dropdown'), host = wrap && wrap.querySelector('.nm-oss'), cv = host && host.querySelector('canvas');
  if (!KG || !KG.shannon || !cv) return;
  var g = cv.getContext('2d', { alpha: false }), C = KG.C, RINGS = 9, STEP = 0.325, TALL = 0.235, PER = 69, TONES = 14, W = 0, H = 0, D = 1, on = 0, t0 = 0, last = 0, raf = 0, off = 0;
  var lx = { x: 0, v: 0 }, ly = { x: 0, v: 0 }, tx = 0, ty = 0, rings = [], q, w, j;
  /* Every block of every name, as latitudes and a run of columns. */
  for (q = 0; q < RINGS; q++) {
    var mid = (q - (RINGS - 1) / 2) * STEP, words = Math.max(1, Math.round(4 * Math.cos(mid))), ring = { n: words * PER, dir: q % 2 ? 1 : -1, off: q * 1.7, f: [] };
    for (w = 0; w < words; w++) KG.shannon.faces.forEach(function (e) { var top = mid + TALL / 2 - e[1] / 120 * TALL, c = w * PER + e[0] / 12; ring.f.push([Math.sin(top), Math.cos(top), Math.sin(top - TALL * 0.18), Math.cos(top - TALL * 0.18), c, c + e[2] / 12]); });
    rings.push(ring);
  }
  function size() { var r = host.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (r.width === W && r.height === H && d === D && cv.width > 1) return; W = r.width; H = r.height; D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  function draw(open, t) {
    var R = W * 0.47, cx = W * 0.565, cy = R * 0.93, roll = 0.3 - 0.1 * lx.x, tilt = 0.34 + 0.24 * ly.x, cr = Math.cos(roll), sr = Math.sin(roll), ct = Math.cos(tilt), st = Math.sin(tilt), tones = [], back = new Path2D(), k, i;
    for (k = 0; k < TONES; k++) tones.push(new Path2D());
    function put(path, s, c, lo, first) { var x = c * Math.sin(lo), z = c * Math.cos(lo), x2 = x * cr - s * sr, y2 = x * sr + s * cr; x = cx + R * x2; s = cy - R * (y2 * ct - z * st); if (first) path.moveTo(x, s); else path.lineTo(x, s); }
    for (q = 0; q < RINGS; q++) {
      var ring = rings[q], turn = ring.off + ring.dir * (t * 0.07 + 2.2 * (1 - open)) + 0.7 * lx.x, per = 6.283185 / ring.n;
      for (i = 0; i < ring.f.length; i++) {
        var f = ring.f[i], m = (f[4] + f[5]) / 2 * per + turn, x = f[1] * Math.sin(m), z = f[1] * Math.cos(m), x2 = x * cr - f[0] * sr, y2 = x * sr + f[0] * cr, yy = y2 * ct - z * st, zz = y2 * st + z * ct, path;
        if (zz < -0.04) path = back;
        else { var light = 0.36 * x2 + 0.5 * yy + 0.79 * zz; k = Math.round(light * (TONES - 1)); if (k < 1) continue; path = tones[Math.min(TONES - 1, k)]; }
        for (j = f[4]; j <= f[5]; j++) put(path, f[0], f[1], j * per + turn, j === f[4]);
        for (j = f[5]; j >= f[4]; j--) put(path, f[2], f[3], j * per + turn, false);
        path.closePath();
      }
    }
    g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.fillStyle = C.night; g.fillRect(0, 0, W, H);
    g.fillStyle = C.charcoal; g.fill(back); g.fillStyle = C.cream;
    for (k = 1; k < TONES; k++) { g.globalAlpha = Math.min(1, 1.12 * Math.pow(k / (TONES - 1), 1.5)); g.fill(tones[k]); }
  }
  function frame(now) {
    if (!on || KG.still) {
      if (on) draw(1, 0);
      raf = 0;
      return;
    }
    if (!t0) t0 = last = now; var dt = Math.min(0.05, (now - last) / 1000); last = now; KG.follow(lx, tx, dt, 0.45); KG.follow(ly, ty, dt, 0.45);
    draw(KG.ease((now - t0) / 1500), (now - t0) / 1000); raf = requestAnimationFrame(frame);
  }
  function start() { clearTimeout(off); if (on) return; on = 1; size(); if (!W) { on = 0; return; } t0 = 0; lx.x = lx.v = ly.x = ly.v = tx = ty = 0; if (KG.still) { draw(1, 0); on = 0; } else if (!raf) raf = requestAnimationFrame(frame); }
  function stop() { clearTimeout(off); off = setTimeout(function () { on = 0; }, 240); }
  /* The star count, live from GitHub like the ones on the pages. Pages with a visible count ask immediately. Other pages wait
     for a pointer or focus in the header. The answer is kept for ten
     minutes in this tab, so moving around the site does not ask again. The
     number in the page stays if GitHub does not answer. */
  var nav = document.getElementById('main-nav'), stars = host.querySelector('[data-stars]'), KEY = 'kg-shannon-stars', asked = 0;
  var count = document.querySelector('#github-star-count-landing, #github-star-count-os, #shannon-star-count');
  function show(n) {
    var label = n.toLocaleString('en-US');
    stars.textContent = label + ' stars on GitHub';
    if (count) count.textContent = label;
  }
  function ask() {
    if (asked || !stars) return; asked = 1; var kept;
    try { kept = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    if (kept && kept.n && Date.now() - kept.t < 6e5) { show(kept.n); return; }
    fetch('https://api.github.com/repos/KeygraphHQ/shannon').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || typeof d.stargazers_count !== 'number') return;
      show(d.stargazers_count); try { sessionStorage.setItem(KEY, JSON.stringify({ n: d.stargazers_count, t: Date.now() })); } catch (e) {}
    }).catch(function () {});
  }
  if (count) ask();
  if (nav) { nav.addEventListener('pointerenter', ask); nav.addEventListener('focusin', ask); }
  wrap.addEventListener('pointerenter', start); wrap.addEventListener('pointerleave', stop);
  wrap.addEventListener('focusin', start); wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) stop(); });
  wrap.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); tx = KG.clamp((e.clientX - (r.left + r.width / 2)) / r.width, -1, 1); ty = KG.clamp((e.clientY - (r.top + r.height / 3)) / r.height, -1, 1); });
  window.addEventListener('resize', function () { if (on) size(); });
})();
