/* SAST closing: a whole codebase, too small to read, and one lens that reads
   it. The files hang side by side from above the frame, and each one ends where
   it ends: short ones on the left, over the words, longer ones toward the lens,
   so the words stand in the ground under a ragged row of file ends. The lens
   travels the files, and what passes under it is the same code at full size. It
   stops on the one line that matters. The pointer takes the lens: read anything
   you like, it goes back to the finding when you leave. */
KG.scene('.kc-lens', function (s) {
  var C = KG.C, CH = 2.4, LH = 6, M = 3.6, FS = 14, R = 200, WIDE = 50, MONO = "px ui-monospace, 'SF Mono', Menlo, Consolas, monospace", cols = [], map = null, sheet = null, CELL = 24, copy = null, hit = null, way = [], lx = { x: 0, v: 0 }, ly = { x: 0, v: 0 }, last = 0, fresh = true, rest = null, snap = 0;
  var BAD = [
    "// Unpack an uploaded theme into the workspace.", "router.post('/themes/:id/unpack', async (req, res) => {", "  const theme = await themes.get(req.params.id)", "  if (!theme) return res.status(404).end()", "  const dir = path.join(ROOT, theme.workspaceId)", "  await fs.mkdir(dir, { recursive: true })", "  exec('tar -xf ' + req.body.file)", "  await themes.mark(theme.id, 'unpacked')", "  res.json({ ok: true })", "})", ""];
  var CODE = [
    "import { z } from 'zod'\nimport { db } from '../db'\nimport { queue } from '../queue'\nimport { logger } from '../logger'\n",
    "export function slugify(title) {\n  return title\n    .toLowerCase()\n    .normalize('NFKD')\n    .replace(/[^a-z0-9]+/g, '-')\n    .replace(/^-|-$/g, '')\n}\n",
    "const Invite = z.object({\n  email: z.string().email(),\n  role: z.enum(['member', 'admin']),\n  teamId: z.string().uuid(),\n})\n",
    "export async function getTeam(id, viewer) {\n  const team = await db.team.findUnique({\n    where: { id },\n    include: { members: true },\n  })\n  if (!team) throw new NotFound('team')\n  if (!canRead(viewer, team)) throw new Forbidden()\n  return team\n}\n",
    "// Retry with a little jitter so workers spread out.\nexport async function retry(fn, times = 5) {\n  for (let i = 0; i < times; i++) {\n    try {\n      return await fn()\n    } catch (err) {\n      if (i === times - 1) throw err\n      await sleep(2 ** i * 100 + Math.random() * 50)\n    }\n  }\n}\n",
    "function groupBy(list, key) {\n  const out = new Map()\n  for (const item of list) {\n    const k = key(item)\n    if (!out.has(k)) out.set(k, [])\n    out.get(k).push(item)\n  }\n  return out\n}\n",
    "router.get('/teams/:id', requireUser, async (req, res) => {\n  const team = await getTeam(req.params.id, req.user)\n  res.json(serialize(team))\n})\n",
    "router.post('/invites', requireAdmin, async (req, res) => {\n  const input = Invite.parse(req.body)\n  const invite = await db.invite.create({ data: input })\n  await queue.add('send-invite', { id: invite.id })\n  res.status(201).json({ id: invite.id })\n})\n",
    "export class Cache {\n  constructor(limit = 500) {\n    this.limit = limit\n    this.items = new Map()\n  }\n\n  get(key) {\n    const hit = this.items.get(key)\n    if (!hit || hit.until < Date.now()) return null\n    return hit.value\n  }\n\n  set(key, value, ttl = 60_000) {\n    if (this.items.size >= this.limit) this.evict()\n    this.items.set(key, { value, until: Date.now() + ttl })\n  }\n}\n",
    "export function paginate(query, page, size = 25) {\n  const take = Math.min(size, 100)\n  return query.skip((page - 1) * take).take(take)\n}\n",
    "queue.process('resize', async (job) => {\n  const image = await store.read(job.data.key)\n  const small = await sharp(image).resize(640).webp()\n  await store.write(job.data.key + '.webp', small)\n  logger.info('resized', { key: job.data.key })\n})\n",
    "function verifyWebhook(req) {\n  const sent = req.get('x-signature') ?? ''\n  const want = hmac(process.env.HOOK_SECRET, req.rawBody)\n  return safeEqual(sent, want)\n}\n",
    "export const formatMoney = (cents, currency = 'USD') =>\n  new Intl.NumberFormat('en-US', {\n    style: 'currency',\n    currency,\n  }).format(cents / 100)\n",
    "describe('paginate', () => {\n  it('never returns more than 100 rows', () => {\n    const q = fakeQuery()\n    paginate(q, 1, 5000)\n    expect(q.taken).toBe(100)\n  })\n})\n"
  ];
  var KEY = /^(import|from|export|async|function|return|const|let|for|of|if|try|catch|throw|new|await|class|constructor|this|null|true)$/, TOK = /(\/\/.*$)|('[^']*')|([A-Za-z_$][\w$]*)|([^\sA-Za-z_$']+)/g;
  function tokens(line) {
    var out = [], m; TOK.lastIndex = 0;
    while ((m = TOK.exec(line))) out.push({ at: m.index, t: m[0], k: m[1] ? 3 : m[2] ? 2 : m[3] && KEY.test(m[3]) ? 1 : 0 });
    return out;
  }
  var SEEN = [C.smoke, C.stone, C.rule, C.rule], READ = [C.cream, C.stone, C.mist, C.smoke];
  /* What the lens shows is the same lines at reading size, each set once on a
     sheet. A frame only places them, so they glide with the lens. Text set anew
     in every frame hops from pixel to pixel instead. */
  function print(list) {
    var d = s.dpr, W = CH * M, cell = Math.round(24 * d), long = 0, g; CELL = cell / d; list.forEach(function (l) { long = Math.max(long, l.n); });
    sheet = document.createElement('canvas'); sheet.width = Math.ceil((long * W + 6) * d); sheet.height = (list.length + 1) * cell; g = sheet.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    g.font = FS + MONO; g.textBaseline = 'middle'; if ('textRendering' in g) g.textRendering = 'geometricPrecision';
    list.forEach(function (l, i) { l.w = l.n * W + 6; l.y = i; l.t.forEach(function (t) { g.fillStyle = READ[t.k]; g.fillText(t.t, 3 + t.at * W, (i + 0.5) * CELL); }); });
    /* The line that was found, turned inside out: dark type on a light bar. */
    g.fillStyle = C.cream; g.fillRect(0, Math.round((list.length * CELL + 1) * d) / d, cols[hit.c].l[hit.l].n * W + 6, CELL - 2); g.fillStyle = C.night; cols[hit.c].l[hit.l].t.forEach(function (t) { g.fillText(t.t, 3 + t.at * W, (list.length + 0.5) * CELL); }); hit.y2 = list.length;
  }
  /* One line of the sheet, or a part of it, from a to b. */
  function place(g, row, a, b, x, y) { var d = s.dpr; if (b > a) g.drawImage(sheet, a * d, row * CELL * d, (b - a) * d, CELL * d, x + a, y, b - a, CELL); }
  /* Keep the whole lens off the copy: slide out along a ray from the corner. */
  function clear(q) {
    var dx = q[0], dy = q[1] - s.H, n = Math.hypot(dx, dy) || 1, i, at = 0, go = 1200; dx /= n; dy /= n; if (dx < 0.02 && dy > -0.02) dy = -1;
    function off(k) { return Math.hypot(Math.max(0, q[0] + dx * k - copy.r), Math.max(0, copy.y - q[1] - dy * k)) >= R; }
    if (!off(0)) for (i = 0; i < 16; i++) { go /= 2; if (!off(at + go)) at += go; if (i === 15) at += go; }
    q[0] += dx * at; q[1] += dy * at; return q;
  }
  /* Where the hand is, so the lens knows where it will come to rest. */
  var hand = null;
  s.listen(s.host, 'pointermove', function (e) { if (e.pointerType === 'touch') return; var r = s.host.getBoundingClientRect(); hand = [e.clientX - r.left, e.clientY - r.top]; });
  s.listen(s.host, 'pointerleave', function () { hand = null; });
  return {
    settle: 3000,
    build: function () {
      var small = s.small, r = KG.rng(11), c, n, i, x, d = s.dpr, h = s.box('h2', 0);
      R = small ? Math.min(148, s.W * 0.38) : KG.clamp(s.W * 0.148, 170, 270); M = small ? 3.4 : 3.75; LH = 6; CH = 2.4;
      copy = { y: h.y - (small ? 44 : 76), r: small ? s.W : h.r + 84 };
      var book = {}, list = []; function set(line) { if (!line) return null; if (!book[line]) list.push(book[line] = { t: tokens(line), n: line.length }); return book[line]; }
      var step = WIDE * CH + (small ? 14 : 22), count = Math.ceil(s.W / step) + 1, hx = small ? s.W * 0.5 : s.W * 0.7, hy = (small ? copy.y * 0.56 : s.H * 0.47);
      var x0 = hx - Math.round(hx / step) * step - 19 * CH, hl = Math.max(0, Math.round(hy / LH) - 7), hc = Math.max(0, Math.min(count - 1, Math.round((hx - 19 * CH - x0) / step)));
      /* How long each file is. Over the words a file has to end above them; past
         them it may run down to the fade. k is how much of that it takes. */
      var over = s.W, lines, j, m, k, part, low; if (!small) { var t = document.createRange(); t.selectNodeContents(s.host.querySelector('h2')); over = 0; [].forEach.call(t.getClientRects(), function (b) { over = Math.max(over, b.right - s.host.getBoundingClientRect().left); }); over += 40; }
      var first = 0; while (x0 + first * step + WIDE * CH < 0) first++; var past = first; while (x0 + past * step < over) past++;
      cols = []; for (c = 0; c <= count; c++) {
        low = c < past ? h.y - (small ? 26 : 44) : s.H * 0.83;
        k = c === hc ? (small ? 1 : 0.97) : c < past ? (small ? [0.8, 0.93, 0.7][c % 3] : KG.lerp(0.36, 0.98, (c - first) / Math.max(1, past - 1 - first)) - [0, 0.1, 0, 0.08, 0.02][(past - 1 - c) % 5]) : [0.72, 0.9, 0.8, 1, 0.76, 0.93][(c - past) % 6];
        n = Math.floor(low * k / LH); j = Math.floor(r() * CODE.length); lines = CODE[j].split('\n').slice(Math.floor(r() * 6)); if (c === hc) n -= BAD.length;
        /* Whole functions only, until the next one would not fit. */
        for (m = 0; m < CODE.length; m++) { j = (j + 1 + Math.floor(r() * 5)) % CODE.length; for (i = 0; i < CODE.length; i++) { part = CODE[(j + i) % CODE.length].split('\n'); if (lines.length + part.length <= n + 1) { lines = lines.concat(part); m = -1; break; } } if (i === CODE.length) break; }
        if (c === hc) { i = Math.min(hl, lines.length); while (i > 0 && lines[i - 1] !== '') i--; hl = i; lines = lines.slice(0, hl).concat(BAD, lines.slice(hl)); }
        cols.push({ x: x0 + c * step, l: lines.map(set) });
      }
      hit = { c: hc, l: hl + 6, x: cols[hc].x + 2 * CH, y: (hl + 6) * LH + 2, w: 32 * CH }; hit.cx = hit.x + hit.w / 2; hit.cy = hit.y + 1;
      map = document.createElement('canvas'); map.width = Math.round(s.W * d); map.height = Math.round(s.H * d); var g = map.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      cols.forEach(function (col) { col.l.forEach(function (line, y) { var top = y * LH + 1; if (line) line.t.forEach(function (t) { x = col.x + t.at * CH; n = Math.min(t.t.length, WIDE - t.at) * CH; if (n <= 0) return; g.fillStyle = SEEN[t.k]; g.fillRect(x, top, n - 0.8, 2.2); }); }); });
      g.font = '100' + MONO; FS = CH * M / (g.measureText('0').width / 100); print(list);
      var W = s.W, H = s.H; way = small ? [[W * 0.2, H * 0.12], [W * 0.75, H * 0.16], [W * 0.3, hit.cy + 30], [hit.cx, hit.cy]] : [[W * 0.13, H * 0.2], [W * 0.5, H * 0.24], [W * 0.88, H * 0.62], [hit.cx, hit.cy]]; fresh = true;
    },
    draw: function (g, T, p) {
      var now = performance.now(), dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, i, j, d = s.dpr; last = now;
      /* The way there: one smooth curve through the files, slowing to a stop. */
      var u = KG.inout((T - 150) / 2350), v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u;
      var q = [b0 * way[0][0] + b1 * way[1][0] + b2 * way[2][0] + b3 * way[3][0], b0 * way[0][1] + b1 * way[1][1] + b2 * way[2][1] + b3 * way[3][1]];
      q = clear([KG.lerp(q[0], p.mx, p.on), KG.lerp(q[1], p.my, p.on)]);
      if (s.still || fresh || T < 30) { lx.x = q[0]; ly.x = q[1]; lx.v = ly.v = 0; fresh = false; } else { KG.follow(lx, q[0], dt, 0.14); KG.follow(ly, q[1], dt, 0.14); if (Math.abs(lx.x - q[0]) + Math.abs(ly.x - q[1]) > 0.05) s.kick(); }
      var cx = lx.x, cy = ly.x, rad = R * KG.ease((T + 60) / 420), lit = s.still ? 1 : KG.inout((T - 2600) / 380);
      g.drawImage(map, 0, 0, s.W, s.H);
      /* The finding is read out left to right, in both sizes at once. */
      if (lit > 0) { g.fillStyle = C.cream; g.fillRect(hit.x, hit.y - 1.4, hit.w * lit, 3.4); }
      if (rad < 1) return;
      g.save(); g.beginPath(); g.arc(cx, cy, rad, 0, 6.2832); g.fillStyle = C.night; g.fill(); g.clip();
      /* Over the last few pixels before the lens rests, each line eases onto
         whole pixels, so what you stop to read is sharp. While the hand still
         moves the lines stay free, and they let go as gently as they settled:
         rounded to a moving point they would hop a pixel at a time. */
      var y0 = Math.max(0, Math.floor((cy - rad / M) / LH) - 1), y1 = Math.ceil((cy + rad / M) / LH) + 1, end = clear(hand && !s.still ? hand.slice() : way[3].slice()), same = rest && Math.hypot(end[0] - rest[0], end[1] - rest[1]) < 0.01, want = same ? 1 - KG.inout((Math.hypot(cx - end[0], cy - end[1]) - 0.1) / 3) : 0;
      snap = s.still ? 1 : snap + KG.clamp(want - snap, -dt / 0.14, dt / 0.14); if (s.still || !same && snap < 0.001) rest = end; if (!s.still && (!same || Math.abs(snap - want) > 0.001)) s.kick();
      if (!rest) rest = end; var calm = KG.inout(snap), grid = function (v) { return (Math.round(v * d) / d - v) * calm; };
      for (i = 0; i < cols.length; i++) {
        var col = cols[i], x = cx + (col.x - cx) * M - 3; if (x > cx + rad) continue; x += grid(rest[0] + (col.x - rest[0]) * M - 3);
        for (j = y0; j < y1 && j < col.l.length; j++) {
          var line = col.l[j]; if (!line || x + line.w < cx - rad) continue;
          var y = cy + (j * LH + 2.1 - cy) * M - CELL / 2; y += grid(rest[1] + (j * LH + 2.1 - rest[1]) * M - CELL / 2);
          if (lit > 0 && i === hit.c && j === hit.l) { var edge = lit === 1 ? line.w : Math.min(line.w, 3 + (hit.x + hit.w * lit - col.x) * M); place(g, hit.y2, 0, edge, x, y); place(g, line.y, edge, line.w, x, y); }
          else place(g, line.y, 0, line.w, x, y);
        }
      }
      g.restore();
      g.strokeStyle = C.cream; g.lineWidth = s.small ? 3 : 4; g.beginPath(); g.arc(cx, cy, rad, 0, 6.2832); g.stroke();
    }
  };
});
