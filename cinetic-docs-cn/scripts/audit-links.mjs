#!/usr/bin/env node
// 全站链接审计：src/content/docs 里每个链接目标必须属于以下之一才算绿——
//   1) 站内页面（以 / 开头且对应 src/content/docs/<slug>.md 存在，或裸 /）
//   2) public 静态文件（/media/… /studio-assets/…）
//   3) 纯页内锚点（#…）
//   4) 外链（http/https/mailto）
// 其余（../ 相对路径、漏改的 md 路径）= 报错退出 1
// 用法：node scripts/audit-links.mjs
import fs from 'node:fs';
import path from 'node:path';

const DOCS = path.resolve(import.meta.dirname, '../src/content/docs');
const PUB = path.resolve(import.meta.dirname, '../public');

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.md')) yield p;
  }
}
function slugExists(sitePath) {
  if (sitePath === '/' || sitePath === '') return fs.existsSync(path.join(DOCS, 'index.md'));
  return fs.existsSync(path.join(DOCS, sitePath.replace(/^\//, '') + '.md'));
}
function pubExists(sitePath) {
  return fs.existsSync(path.join(PUB, sitePath.replace(/^\//, '')));
}

const MD_LINK = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const HTML_HREF = /\b(href|src)=("|')([^"']+)\2/g;
const bad = [];
let total = 0;

for (const f of walk(DOCS)) {
  const rel = path.relative(DOCS, f);
  const text = fs.readFileSync(f, 'utf8')
    // 剥围栏代码块与行内 code（代码示例里的 src="…" 是占位参数不是链接）
    .replace(/```[\s\S]*?```/g, '')
    .replace(/~~~[\s\S]*?~~~/g, '')
    .replace(/`[^`\n]*`/g, '');
  const targets = [];
  for (const m of text.matchAll(MD_LINK)) targets.push(m[1]);
  for (const m of text.matchAll(HTML_HREF)) targets.push(m[3]);
  for (const raw of targets) {
    total++;
    const t = raw.split('#')[0];
    if (!t) continue; // 纯锚点
    if (/^(https?:|mailto:|data:)/i.test(t)) continue;
    if (t.startsWith('/')) {
      if (slugExists(t) || pubExists(t)) continue;
      bad.push(`${rel} → ${raw}（站内目标不存在）`);
      continue;
    }
    bad.push(`${rel} → ${raw}（相对路径未改写）`);
  }
}
console.log(`checked ${total} links across all pages`);
if (bad.length) {
  console.log(`BAD ${bad.length}:`);
  for (const b of bad) console.log('  ' + b);
  process.exit(1);
}
console.log('CLEAN');
