/* Whitebox hero: inside the box. A room in one-point perspective whose walls,
   floor and ceiling are the target's source code; the copy is the back wall.
   One path is lit: user input on the left wall, through a helper on the floor,
   to the query on the right wall, where the finding is. Text is set in short runs.
   Each run is drawn once, at the size it has on screen, into a sheet; a frame
   only places those pieces, so the room moves smoothly. */
(function () {
  var host = document.querySelector('.kh-room'), cv = host && host.querySelector('.kh-canvas');
  var wall = host && host.querySelector('.kh-wall');
  var ctx = cv && cv.getContext && cv.getContext('2d', { alpha: false });
  if (!ctx) return;
  var C = KG.C;
  var still = window.__kgEmbed || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── the code (a sample app). [[ ]] marks a token on the traced path. ── */
  var LEFT = [
    "import { Router } from 'express'", "import { db } from '../db'", "import { auth } from '../auth'", "import { buildFilter } from '../lib/filter'", "",
    "export const orders = Router()", "", "orders.use(auth.session)", "", "orders.get('/search', async (req, res) => {",
    "  const page = Number(req.query.page ?? 1)", "  const size = Math.min(50, Number(req.query.size))", "  const user = await auth.user(req)", "  if (!user) return res.status(401).end()", "",
    "  const [[term = req.query.q]]", "", "  const filter = buildFilter(term, user)", "  const rows = await findOrders(filter, page, size)", "", "  res.json({ page, size, rows })", "})", "",
    "orders.get('/:id', async (req, res) => {", "  const id = Number(req.params.id)", "  const row = await db.one(ORDER_BY_ID, [id])", "  if (row.user_id !== req.user.id) {", "    return res.status(404).end()", "  }", "  res.json(row)", "})", "",
    "orders.post('/', validate(OrderInput), async (req, res) => {", "  const order = await createOrder(req.user, req.body)", "  await queue.publish('order.created', order.id)", "  res.status(201).json(order)", "})"
  ];
  var RIGHT = [
    "import { Pool } from 'pg'", "import { config } from './config'", "", "const pool = new Pool(config.database)", "",
    "export async function findOrders(filter, page, size) {", "  const offset = (page - 1) * size", "  const sql = 'SELECT id, total, status'", "    + ' FROM orders WHERE ' + filter", "    + ' ORDER BY created_at DESC'", "    + ' LIMIT ' + size + ' OFFSET ' + offset", "",
    "  const result = await [[pool.query(sql)]]", "", "  return result.rows.map(toOrder)", "}", "",
    "export async function one(text, values) {", "  const result = await pool.query(text, values)", "  return result.rows[0] ?? null", "}", "",
    "function toOrder(row) {", "  return {", "    id: row.id,", "    total: Number(row.total),", "    status: row.status,", "    placed: row.created_at.toISOString(),", "  }", "}", "",
    "export async function close() {", "  await pool.end()", "}", "", "process.on('SIGTERM', close)"
  ];
  var FLOOR = [
    "// lib/filter.ts", "import type { User } from '../types'", "", "const SORTABLE = ['created_at', 'total', 'status']", "",
    "export function buildFilter(term: string, user: User) {", "  const owner = 'user_id = ' + user.id", "  const match = [[\"name LIKE '%\" + term + \"%'\"]]", "", "  return owner + ' AND ' + match", "}", "",
    "export function sortKey(value: string) {", "  return SORTABLE.includes(value) ? value : 'created_at'", "}", "", "export function pageSize(value: unknown) {", "  const size = Number(value)", "  return Number.isInteger(size) ? Math.min(size, 50) : 20", "}", "",
    "export function toCsv(rows: Order[]) {", "  const head = Object.keys(rows[0]).join(',')", "  return [head, ...rows.map(line)].join('\\n')", "}", "", "function line(row: Order) {", "  return Object.values(row).map(escapeCell).join(',')", "}"
  ];
  var CEIL = [
    "import express from 'express'", "import helmet from 'helmet'", "import { orders } from './routes/orders'", "import { invoices } from './routes/invoices'", "import { sessions } from './routes/sessions'", "import { health } from './routes/health'", "",
    "const app = express()", "", "app.use(helmet())", "app.use(express.json({ limit: '100kb' }))", "app.use(requestId())", "app.use(rateLimit({ window: 60, max: 300 }))", "",
    "app.use('/api/orders', orders)", "app.use('/api/invoices', invoices)", "app.use('/api/sessions', sessions)", "app.use('/healthz', health)", "",
    "app.use((err, req, res, next) => {", "  log.error({ id: req.id, err })", "  res.status(err.status ?? 500).json({ id: req.id })", "})", "", "app.listen(config.port, () => {", "  log.info('listening on ' + config.port)", "})"
  ];

  var AUTH = [
    "// auth/session.ts", "import { redis } from '../redis'", "import { verify } from './token'", "",
    "export async function session(req, res, next) {", "  const token = req.cookies.session", "  if (!token) return next()", "  const claims = await verify(token)",
    "  const live = await redis.get('session:' + claims.sid)", "  req.user = live ? JSON.parse(live) : null", "  next()", "}", "",
    "export async function rotate(sid: string) {", "  const next = crypto.randomUUID()", "  await redis.rename('session:' + sid, 'session:' + next)", "  return next", "}", "",
    "export function requireRole(role: Role) {", "  return (req, res, next) => {", "    if (!req.user) return res.status(401).end()", "    if (!req.user.roles.includes(role)) {", "      return res.status(403).end()", "    }", "    next()", "  }", "}"
  ];
  var INVOICES = [
    "// routes/invoices.ts", "export const invoices = Router()", "", "invoices.get('/:id/export', async (req, res) => {", "  const invoice = await Invoice.find(req.params.id)", "  if (!invoice) return res.status(404).end()",
    "  const file = await render(invoice, req.query.format)", "  res.type(file.type).send(file.body)", "})", "", "invoices.post('/:id/send', async (req, res) => {", "  const to = req.body.email ?? req.user.email", "  await mail.send({ to, template: 'invoice' })", "  res.status(202).end()", "})", "",
    "async function render(invoice, format = 'pdf') {", "  const html = await view('invoice', { invoice })", "  return format === 'pdf' ? toPdf(html) : toCsv(invoice)", "}", "", "export async function total(user: User) {", "  const rows = await Invoice.where({ user: user.id })", "  return rows.reduce((sum, r) => sum + r.amount, 0)", "}"
  ];

  /* ── geometry ───────────────────────────────────────────────────────────
     Back wall at depth 1, where one world unit is one screen pixel. A point at
     depth d lands at V + (P - V) / d. */
  var W = 0, H = 0, dpr = 1, B = null, V = [0, 0], V0 = [0, 0], F = 900, FS = 12, LH = 17, CW = 7, HEAVY = 3, REST = [], runs = [], path = [], under = [], back = [], DMIN = 0.3;
  function scr(X, Y, d) { return [V[0] + (X - V[0]) / d, V[1] + (Y - V[1]) / d]; }
  /* Wall coordinates (s along the text, t down the text) to screen. */
  function on(face, s, t) {
    if (face === 'R') return scr(B.x1, B.y0 + t, 1 - s / F);
    if (face === 'L') return scr(B.x0, B.y0 + t, 1 - (B.left - s) / F);
    if (face === 'F') return scr(B.x0 + s, B.y1, 1 - t / F);
    return scr(B.x0 + s, B.y0, 1 - (B.top - t) / F);
  }
  /* The same point before the view is applied: X, Y and 1 over the depth. */
  function flat(face, s, t) { return [face === 'R' ? B.x1 : face === 'L' ? B.x0 : B.x0 + s, face === 'F' ? B.y1 : face === 'C' ? B.y0 : B.y0 + t, 1 / depth(face, s, t)]; }
  function depth(face, s, t) { return face === 'R' ? 1 - s / F : face === 'L' ? 1 - (B.left - s) / F : face === 'F' ? 1 - t / F : 1 - (B.top - t) / F; }

  function lay(face, lines, sMax, tMax, pad) {
    var marks = null, n = Math.ceil(tMax / LH);
    for (var i = 0; i < n; i++) {
      var raw = lines[i % lines.length], t = (i + 0.78) * LH, col = 0, lit = false, at = 0;
      while (at < raw.length) {
        if (raw.substr(at, 2) === '[[') { lit = i < lines.length; at += 2; if (lit) marks = { face: face, s0: pad + col * CW, t: t }; continue; }
        if (raw.substr(at, 2) === ']]') { if (lit) marks.s1 = pad + col * CW; lit = false; at += 2; continue; }
        var txt = ''; while (txt.length < 3 && at < raw.length && raw.substr(at, 2) !== '[[' && raw.substr(at, 2) !== ']]') txt += raw[at++];
        var s = pad + col * CW, w = txt.length * CW; col += txt.length;
        if (!txt.trim() || s + w > sMax) continue;
        if (depth(face, s, t) < DMIN || depth(face, s + w, t) < DMIN || t > tMax) continue;
        runs.push({ face: face, s: s, t: t, w: w, txt: txt, lit: lit, d: depth(face, s + w / 2, t) });
      }
    }
    return marks;
  }

  function tail(a, n) { return a.slice(Math.max(0, a.length - n)); }
  function build() {
    var r = host.getBoundingClientRect(), b = wall.getBoundingClientRect();
    if (!r.width) return;
    ox = r.left + window.scrollX; oy = r.top + window.scrollY;
    W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1); room = null;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, cv.width, cv.height);   /* never a black flash */
    B = { x0: b.left - r.left, y0: b.top - r.top, x1: b.right - r.left, y1: b.bottom - r.top };
    var small = W < 700;
    FS = small ? 9 : 12; LH = small ? 12.5 : 17; F = small ? 560 : 900;
    ctx.font = FS + "px ui-monospace, 'SF Mono', Menlo, Consolas, monospace"; CW = ctx.measureText('0').width;
    V0 = [B.x0 + (B.x1 - B.x0) * 0.46, B.y0 + (B.y1 - B.y0) * 0.44]; V = V0.slice();
    /* How deep each wall runs before the frame cuts it. */
    var dl = Math.max(DMIN, (V0[0] - B.x0) / (V0[0] + 30)), dt = Math.max(DMIN, (V0[1] - B.y0) / (V0[1] + 30));
    B.left = (1 - dl) * F; B.top = (1 - dt) * F;
    runs = [];
    var tight = W - B.x1 < 140;   /* a thin right wall: pull the path closer */
    var h = B.y1 - B.y0, w = B.x1 - B.x0, far = (1 - DMIN) * F;
    var mL = lay('L', LEFT, B.left - 8, h, 30), mF = lay('F', tight ? FLOOR.slice(5) : FLOOR, w, far, 24);
    var col = Math.max(62 * CW, w * 0.56);
    lay('F', AUTH, w - 8, far, col); lay('R', INVOICES, far, h, 12 + 58 * CW);
    var mR = lay('R', tight ? RIGHT.map(function (l) { return l.indexOf('[[') < 0 ? l : '[[query(sql)]]'; }) : RIGHT, far, h, 12);
    var up = Math.floor((B.top - 4) / LH);
    lay('C', tail(CEIL, up), w, B.top - 4, 24); lay('C', tail(INVOICES, up), w - 8, B.top - 4, col);
    HEAVY = 1;   /* the path is a line like every other one */
    sheet();
    runs.forEach(function (q) { q.p = flat(q.face, q.s, q.t).concat(flat(q.face, q.s + q.w, q.t), flat(q.face, q.s, q.t - FS)); q.glow = 0; });
    path = [];
    if (mL && mF && mR) {
      /* One slice through the room at the depth of the floor token: down the
         left wall, across the floor, up the right wall. */
      var u = LH * 0.5, k = mF.t + LH * 0.8, sL = B.left - k;
      under = [['L', Math.min(mL.s0, sL), mL.t + u], ['L', Math.max(Math.min(mL.s1, B.left), sL), mL.t + u]];
      path = [['L', sL, mL.t + u], ['L', sL, h], ['F', w, k], ['R', k, mR.t + u], ['R', mR.s1, mR.t + u]];
      back = [['R', mR.s0, mR.t + u], ['R', k, mR.t + u]];
    }
  }

  /* ── the sheet ────────────────────────────────────────────────────────── */
  var MONO = "px ui-monospace, 'SF Mono', Menlo, Consolas, monospace", sheets = {}, SIDE = 2048, tall = [], LIT = 0;
  function sheet() {
    var x = 0, y = 0, row = 0, pg = 0; sheets = {}; tall = []; LIT = 0;
    /* Several small pages: one big one is slow on large screens. The lit words
       come first, so theirs can stay tiny. */
    runs.sort(function (a, b) { return b.lit - a.lit; });
    runs = runs.filter(function (q) {
      var a = on(q.face, q.s, q.t), b = on(q.face, q.s + q.w, q.t), u = on(q.face, q.s, q.t - FS);
      if (Math.max(a[0], b[0]) < -90 || Math.min(a[0], b[0]) > W + 90 || Math.max(a[1], u[1]) < -70 || Math.min(a[1], u[1]) > H + 80) return false;
      var kx = dpr * Math.hypot(b[0] - a[0], b[1] - a[1]) / q.w, ky = dpr * Math.hypot(a[0] - u[0], a[1] - u[1]) / FS;
      /* A little over size where the angle squeezes the letters, true size up close. */
      q.kx = kx * (kx < dpr * 0.6 ? 1.6 : kx < dpr * 1.4 ? 1.25 : 1.04); q.ky = ky * (ky < dpr * 0.6 ? 1.6 : ky < dpr * 1.4 ? 1.25 : 1.04);
      q.up = Math.ceil(FS * q.ky) + 2; q.sw = Math.ceil(q.w * q.kx) + 6; q.sh = q.up + Math.ceil(FS * 0.34 * q.ky) + 2;
      if (x + q.sw > SIDE) { x = 0; y += row + 1; row = 0; }
      if (y + q.sh > SIDE) { tall[pg++] = Math.min(SIDE, y + row + 1); x = y = row = 0; }
      q.pg = pg; q.sx = x; q.sy = y; x += q.sw + 1; row = Math.max(row, q.sh); if (q.lit) LIT = y + row + 1;
      return true;
    });
    tall[pg] = y + row + 1;
  }
  function tone(color) {
    if (sheets[color]) return sheets[color];
    var pages = (color === C.cream ? [LIT || 1] : tall).map(function (h, n) {
      var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = SIDE; c.height = h;
      /* The text is only set once; the other tones are the same page, recolored. */
      if (color !== C.smoke) { g.drawImage(tone(C.smoke)[n], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, SIDE, h); return c; }
      g.font = FS + MONO; g.textBaseline = 'alphabetic'; g.fillStyle = color;
      runs.forEach(function (q) { if (q.pg === n) { g.setTransform(q.kx, 0, 0, q.ky, q.sx + 3, q.sy + q.up); g.fillText(q.txt, 0, 0); } });
      return c;
    });
    return (sheets[color] = pages);
  }

  /* ── drawing ──────────────────────────────────────────────────────────── */
  var px = -1e4, py = -1e4, t0 = 0, raf = 0, tx = 0, ty = 0, cx = { x: 0, v: 0 }, cy = { x: 0, v: 0 }, last = 0, on_ = true, ox = 0, oy = 0;
  /* The figure follows the pointer on a critically damped spring, timed by the
     clock, so it moves the same on a 60 Hz and a 120 Hz screen. */
  function follow(o, to, dt) {
    var w = 2 / 0.32, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = o.x - to, t = (o.v + w * c) * dt;
    o.v = (o.v - w * t) * e; o.x = to + (c + t) * e;
  }
  function moving(o, to, eps) { return Math.abs(o.x - to) > eps || Math.abs(o.v) > eps * 4; }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x); }
  /* Place one run, k of the way in. */
  function put(q, src, k) {
    var p = q.p, x = V[0], y = V[1], ax = x + (p[0] - x) * p[2], ay = y + (p[1] - y) * p[2], bx = x + (p[3] - x) * p[5], by = y + (p[4] - y) * p[5], ux = x + (p[6] - x) * p[8], uy = y + (p[7] - y) * p[8], ix = D / (q.w * q.kx), iy = D / (FS * q.ky);
    if (k !== alpha) ctx.globalAlpha = alpha = k;
    ctx.setTransform((bx - ax) * ix, (by - ay) * ix, (ax - ux) * iy, (ay - uy) * iy, D * ax, D * ay);
    ctx.drawImage(src[q.pg], q.sx, q.sy, q.sw, q.sh, -3, -q.up, q.sw, q.sh);
  }
  var alpha = 1, over = [], D = 1, full = false, rest = 0, room = null;
  function line(a, b, c) { ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  function frame(now) {
    raf = 0; if (!B) return;
    /* Have every sheet ready before anything moves, then start the clock. */
    if (!sheets[C.mist]) { tone(C.mist); tone(C.cream); if (!t0 && !still) return kick(); }
    if (!t0) t0 = now;
    var T = still ? 1e6 : now - t0;
    KG.watch(now, last); var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    /* On a slow computer the room stops where it is: the code is kept as one
       picture and only what the pointer lights is drawn again. */
    var kept = KG.pace.step > 0 && T > 1900, take = kept && !room;
    if (kept) { tx = cx.x; ty = cy.x; cx.v = cy.v = 0; } else room = null;
    follow(cx, tx, dt); follow(cy, ty, dt);
    V = [V0[0] + cx.x, V0[1] + cy.x];
    fit(full || kept ? dpr : KG.pixels(dpr)); full = false;
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 1;
    if (kept && !take) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(room, 0, 0); }
    /* room edges */
    var C4 = [[B.x0, B.y0], [B.x1, B.y0], [B.x1, B.y1], [B.x0, B.y1]];
    if (!kept || take) C4.forEach(function (c, n) { line(c, scr(c[0], c[1], 0.12), C.rule); line(c, C4[(n + 1) % 4], C.rule); });
    /* the code, wiping from the back wall towards the viewer. Nothing switches:
       a run comes up over a few frames, and so does its lighter tone. */
    var SOFT = 0.06, reach = T < 1800 ? 1 - ease(T / 1800) * (1 - DMIN + SOFT) : 0, R2 = 150 * 150, hot = ease((T - 1800) / 260), turn = dt / 0.13, wait = false, x0 = V[0], y0 = V[1];
    var base = tone(C.smoke), lift = tone(C.mist), cream = tone(C.cream); over.length = 0; alpha = 1;
    for (var i = 0; i < runs.length; i++) {
      var q = runs[i]; if (q.d <= reach) continue;
      var p = q.p, ax = x0 + (p[0] - x0) * p[2], ay = y0 + (p[1] - y0) * p[2], bx = x0 + (p[3] - x0) * p[5], uy = y0 + (p[7] - y0) * p[8];
      if (Math.max(ax, bx) < -20 || Math.min(ax, bx) > W + 20 || Math.max(ay, uy) < -20 || Math.min(ay, uy) > H + 40) continue;
      var dx = (ax + bx) / 2 - px, dy = (ay + uy) / 2 - py, near = dx * dx + dy * dy < R2 ? 1 : 0;
      if (still) q.glow = near; else if (q.glow !== near) { q.glow = near ? Math.min(1, q.glow + turn) : Math.max(0, q.glow - turn); wait = true; }
      var k = q.lit && hot > 0 ? hot : q.glow, show = reach ? Math.min(1, (q.d - reach) / SOFT) : 1;
      if (take) put(q, base, 1); else if (k < 1 && !kept) put(q, base, show * (1 - k));
      if (k > 0) over.push(q);
    }
    if (take) { room = document.createElement('canvas'); room.width = cv.width; room.height = cv.height; room.getContext('2d', { alpha: false }).drawImage(cv, 0, 0); }
    for (i = 0; i < over.length; i++) { q = over[i]; put(q, q.lit && hot > 0 ? cream : lift, (q.lit && hot > 0 ? hot : q.glow) * (reach ? Math.min(1, (q.d - reach) / SOFT) : 1)); }
    ctx.globalAlpha = 1; ctx.setTransform(D, 0, 0, D, 0, 0);
    /* the path, then the finding, last */
    if (path.length) {
      var at = function (p) { return on(p[0], p[1], p[2]); };
      var P = path.map(at), L = 0, seg = [];
      for (var k = 1; k < P.length; k++) { var l = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); seg.push(l); L += l; }
      var go = ease((T - 1800) / 1400) * L, pts = [P[0]];
      /* The short ends run out from the path instead of appearing. */
      var out = function (set, from, f) { return set.map(function (p) { return on(p[0], from + (p[1] - from) * f, p[2]); }); };
      for (k = 1; k < P.length && go > 0; k++) { var f = Math.min(1, go / seg[k - 1]); pts.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f]); go -= seg[k - 1]; }
      /* Where the path comes to rest, and how near it is to being there. */
      var drift = moving(cx, tx, 0.02) || moving(cy, ty, 0.02), calm = drift ? Math.max(0, 1 - Math.hypot(cx.x - tx, cy.x - ty) / 2) : 1;
      if (drift) { var v = V; V = [V0[0] + tx, V0[1] + ty]; REST = path.map(at); V = v; }
      if (T > 1800) heavy(calm, [pts, out(under, path[0][1], hot)].concat(T > 3100 ? [out(back, back[1][1], ease((T - 3100) / 200))] : []));
      var e = P[P.length - 1], g = ease((T - 3200) / 200);
      if (g > 0) { ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(e[0], e[1], 3 * g, 0, 6.2832); ctx.fill(); }
    }
    if (on_ && (T < 3600 || wait || moving(cx, tx, 0.02) || moving(cy, ty, 0.02))) kick(); else { last = 0; if (D !== dpr) sharpen(); }
  }
  /* The ground knocks out the code behind the lines first, then the lines. The
     long level and upright pieces are laid as bars while the view drifts: as
     strokes they creep in quarter pixels. The bars ease onto the place where the
     stroke will be, so at rest it is the stroke again and nothing steps. */
  function heavy(calm, sets) {
    ctx.lineJoin = 'miter'; ctx.lineCap = 'square';
    [[C.night, HEAVY + 7], [C.cream, HEAVY]].forEach(function (pen) {
      var w = pen[1], crisp = function (v) { return (Math.round(v * 4 * D) / (4 * D) - v) * calm; }; ctx.strokeStyle = ctx.fillStyle = pen[0]; ctx.lineWidth = w;
      sets.forEach(function (pts, s) {
        var bars = []; ctx.beginPath();
        pts.forEach(function (p, n) {
          var q = n ? pts[n - 1] : null, i = !q || s || calm === 1 ? -1 : Math.abs(p[1] - q[1]) < 0.01 ? 1 : Math.abs(p[0] - q[0]) < 0.01 ? 0 : -1;
          if (i >= 0) { var a = crisp(REST[n][i] - w / 2), t = w + crisp(REST[n][i] + w / 2) - a, j = 1 - i, from = Math.min(p[j], q[j]) - w / 2, long = Math.abs(p[j] - q[j]) + w; bars.push(i ? [from, p[1] - w / 2 + a, long, t] : [p[0] - w / 2 + a, from, t, long]); }
          ctx[n && i < 0 ? 'lineTo' : 'moveTo'](p[0], p[1]);
        });
        ctx.stroke(); bars.forEach(function (r) { ctx.fillRect(r[0], r[1], r[2], r[3]); });
      });
    });
    ctx.lineWidth = 1; ctx.lineCap = 'butt';
  }
  /* A computer that falls behind paints fewer pixels while this moves, and the
     full picture once it rests. See KG.watch in scenes/core.js. */
  function fit(px) { var w = Math.round(W * px), h = Math.round(H * px); D = px; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function sharpen() { clearTimeout(rest); rest = setTimeout(function () { if (!raf && on_) { full = true; frame(performance.now()); } }, 90); }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  host.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    px = e.pageX - ox; py = e.pageY - oy;
    if (!still) { tx = (px / W - 0.5) * -70; ty = (py / H - 0.5) * -44; } kick();
  });
  host.addEventListener('pointerleave', function () { px = py = -1e4; tx = ty = 0; kick(); });
  /* Rebuild only when the hero's own size changes, and draw before it shows. */
  window.addEventListener('kg-themechange', function () { build(); kick(); });
  function resized() { var r = host.getBoundingClientRect(); if (r.width !== W || r.height !== H) { build(); if (raf) cancelAnimationFrame(raf); frame(performance.now()); } }
  if (window.ResizeObserver) new ResizeObserver(resized).observe(host); else window.addEventListener('resize', resized);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { on_ = es[0].isIntersecting; full = full || (!last && D === dpr); if (on_) kick(); }).observe(host);
  build(); kick();
})();
