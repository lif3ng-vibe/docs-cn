/* What the diagrams share on top of core.js: type, bundles of hairlines,
   hatching and the few small marks. Everything is in the host's own pixels. */
(function () {
  var KG = window.KG; if (!KG || !KG.C) return;
  var C = KG.C, A = KG.art = {}, FONT = '', MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace', q = A.q = [0, 0];
  function tones() { A.tones = [C.graphite, C.rule, C.smoke, C.stone, C.mist, C.cream]; }
  tones();
  window.addEventListener('kg-themechange', tones);
  /* A label. o: s size, w weight, c color, a align, m monospace for code. */
  A.t = function (g, str, x, y, o) {
    o = o || {}; if (!FONT) FONT = getComputedStyle(document.body).fontFamily || 'Helvetica Neue, Arial, sans-serif';
    g.font = (o.w || 500) + ' ' + (o.s || 13) + 'px ' + (o.m ? MONO : FONT); g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = o.c || C.cream; g.fillText(str, x, y); return o.width ? g.measureText(str).width : 0;
  };
  /* A name with its smaller line under it. */
  A.pair = function (g, name, sub, x, y, o) { o = o || {}; A.t(g, name, x, y, { s: o.s || 14, w: 600, a: o.a, c: o.c }); if (sub) A.t(g, sub, x, y + 17, { s: 12.5, w: 400, a: o.a, c: o.d || C.stone }); };
  /* Add a sampled curve to the open path. f(u) writes its point into A.q. */
  A.curve = function (g, f, n, a, b) { a = a || 0; b = b == null ? 1 : b; for (var i = 0; i <= n; i++) { f(a + (b - a) * i / n); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } };
  A.ink = function (g, tone, w) { g.strokeStyle = tone; g.lineWidth = w || 1; g.stroke(); };
  /* Parallel lines inside a circle, at an angle. */
  A.hatch = function (g, x, y, r, ang, step, shift) {
    var c = Math.cos(ang), s = Math.sin(ang), o, h; shift = shift || 0;
    for (o = -Math.floor(r / step) * step + shift % step; o < r; o += step) { if (o <= -r) continue; h = Math.sqrt(r * r - o * o); g.moveTo(x - s * o - c * h, y + c * o - s * h); g.lineTo(x - s * o + c * h, y + c * o + s * h); }
  };
  A.ring = function (g, x, y, r) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); };
  A.dot = function (g, x, y, r, tone) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = tone || C.cream; g.fill(); };
  /* A wire that was cut: it stops, and the rest of it hangs off line. */
  A.cut = function (g, x0, y0, x1, y1, at, gap, tone) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, a = at * L - gap / 2, b = at * L + gap / 2;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ux * a, y0 + uy * a); A.ink(g, C.cream);
    g.beginPath(); g.moveTo(x0 + ux * b - uy * 7, y0 + uy * b + ux * 7); g.lineTo(x1, y1); A.ink(g, tone || C.smoke);
  };
  /* Bell curve around 0, and a soft step. */
  A.bell = function (x, w) { x /= w; return Math.exp(-x * x); };
  A.step = function (x, a, b) { x = KG.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  A.mod = function (x, m) { return ((x % m) + m) % m; };
})();
