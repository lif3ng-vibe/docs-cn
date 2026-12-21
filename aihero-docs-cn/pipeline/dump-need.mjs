#!/usr/bin/env node
// dump-need.mjs — 按文档序打印某页的待译串（need）及上下文，供翻译参照
// 用法：node pipeline/dump-need.mjs <page>   （page='' 为首页；读 data/sync-worklist.json）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STAGING = path.join(ROOT, 'data', 'sync-staging');
const wl = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'sync-worklist.json'), 'utf8'));

const page = process.argv[2] ?? '';
const key = page === '' ? '(home)' : page;
const w = wl[key];
if (!w) { console.error(`no worklist entry for ${key}`); process.exit(1); }
const need = new Set([...w.need, ...w.needAttrs, ...w.needMeta]);

const file = path.join(STAGING, page === '' ? 'index.html' : `${page}/index.html`);
const html = fs.readFileSync(file, 'utf8');
// 可见文本流（同 extract 口径剥保护段），按文档序切分文本段
const stripped = html
  .replace(/<(script|style|code|pre|textarea|svg|template)\b[\s\S]*?<\/\1\s*>/gi, '\n\u0000\n')
  .replace(/<[^>]+>/g, '\n');
const lines = stripped.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);

let shown = 0;
for (let i = 0; i < lines.length; i++) {
  if (need.has(lines[i])) {
    const ctx = lines.slice(Math.max(0, i - 1), i + 2).join(' ⏎ ');
    console.log(`#${shown++} ${JSON.stringify(lines[i])}\n   ctx: ${ctx.slice(0, 240)}`);
  }
}
// flight 层 need 串（不在 DOM 里的）
const domSeen = new Set(lines);
const flightNeed = [...need].filter(t => !domSeen.has(t) && !w.addedAttrs.includes(t) && !w.addedMeta.includes(t));
if (flightNeed.length) {
  console.log(`\n--- flight-only need (${flightNeed.length}) ---`);
  for (const t of flightNeed) console.log(JSON.stringify(t.slice(0, 200)));
}
