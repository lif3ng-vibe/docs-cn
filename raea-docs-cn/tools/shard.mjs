// shard.mjs — 把 tm-unique.json 切成翻译分片（按站点分区聚类，附上下文）
// 用法：node tools/shard.mjs
// 产物：data/shards/<name>.en.jsonl（{h,t,ctx} 行）——子代理据此产出 <name>.zh.jsonl（{h,z} 行）
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');
const SHARDS = path.join(DATA, 'shards');
fs.mkdirSync(SHARDS, { recursive: true });

const uniq = JSON.parse(fs.readFileSync(path.join(DATA, 'tm-unique.json'), 'utf8'));
const tok = (s) => s.replace(/\x00(\d+)\x00/g, '«$1»');

// ---------- 上下文：hash → 首个出现页的邻块 ----------
const ctxByHash = new Map();
for (const f of fs.readdirSync(path.join(DATA, 'tm'))) {
  const page = JSON.parse(fs.readFileSync(path.join(DATA, 'tm', f), 'utf8'));
  const es = page.entries.filter((e) => e.kind === 'b');
  es.forEach((e, i) => {
    const h = crypto.createHash('sha1').update(e.text).digest('hex').slice(0, 12);
    if (ctxByHash.has(h)) return;
    const prev = es[i - 1] ? tok(es[i - 1].text.replace(/\x00\d+\x00/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 90) : '';
    const next = es[i + 1] ? tok(es[i + 1].text.replace(/\x00\d+\x00/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 90) : '';
    ctxByHash.set(h, { page: page.file, prev, next });
  });
}

// ---------- 分区 ----------
function sectionOf(src) {
  const p = src.replace(/\/index\.html$/, '').replace(/\/$/, '');
  const parts = p.split('/');
  if (p === '' || p === '404') return 'root';
  if (parts[0] !== 'docs') return 'root';
  if (parts.length === 1) return 'docs';
  const sub = parts[1];
  if (sub === 'reference') return parts[2] ? `ref-${parts[2]}` : 'ref';
  return sub; // start / tutorials / guides / concepts / whats-new
}

const groups = new Map();
for (const u of uniq) {
  const sec = u.n >= 20 ? 'chrome' : sectionOf(u.src);
  if (!groups.has(sec)) groups.set(sec, []);
  groups.get(sec).push(u);
}

// ---------- 分片：目标 ~30K 源字符/片 ----------
const TARGET = 30000;
const jobs = [];
const order = ['chrome', 'docs', 'start', 'concepts', 'guides', 'tutorials', 'whats-new', 'ref-settings', 'root', 'ref', 'ref-cli', 'ref-sdk'];
for (const sec of order) {
  const list = (groups.get(sec) || []).sort((a, b) => a.src.localeCompare(b.src) || a.t.length - b.t.length);
  if (!list.length) continue;
  let cur = [], size = 0, idx = 1;
  for (const u of list) {
    if (size + u.t.length > TARGET && cur.length) {
      jobs.push({ name: `${sec}-${String(idx).padStart(2, '0')}`, items: cur });
      idx++; cur = []; size = 0;
    }
    cur.push(u); size += u.t.length;
  }
  if (cur.length) jobs.push({ name: `${sec}-${String(idx).padStart(2, '0')}`, items: cur });
}

for (const j of jobs) {
  const lines = j.items.map((u) => {
    const ctx = ctxByHash.get(u.h) || {};
    const tag = u.attr ? `[attr${u.src ? ' ' + u.src : ''}]` : '';
    const c = [tag || (ctx.page ? `[${ctx.page}]` : ''), ctx.prev ? `前文: ${ctx.prev}` : '', ctx.next ? `后文: ${ctx.next}` : ''].filter(Boolean).join(' | ');
    return JSON.stringify({ h: u.h, t: tok(u.t), ctx: c });
  });
  fs.writeFileSync(path.join(SHARDS, `${j.name}.en.jsonl`), lines.join('\n') + '\n');
  console.log(`${j.name}: ${j.items.length} strings, ${j.items.reduce((s, u) => s + u.t.length, 0)} chars`);
}
console.log(`total shards: ${jobs.length}`);
