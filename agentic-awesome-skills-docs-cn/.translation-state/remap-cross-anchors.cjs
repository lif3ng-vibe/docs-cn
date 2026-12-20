#!/usr/bin/env node
// 跨页锚点回修：翻译完成后，把 docs/users/*.md 里指向「已翻译页」的跨页锚点
// （page.md#en-anchor）改写为该页映射表里的中文 slug。同页锚点由各翻译子代理就地重写。
// 用法：node remap-cross-anchors.cjs
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs', 'users');
const MAPS = path.join(ROOT, '.anchor-maps');

// 1. 收集所有映射表：slug → Map(enAnchor → zhSlug)
const maps = new Map();
for (const batch of fs.readdirSync(MAPS)) {
  const dir = path.join(MAPS, batch);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.map.md')) continue;
    const slug = file.replace(/\.map\.md$/, '');
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    const table = new Map();
    for (const line of text.split('\n')) {
      const m = line.match(/^\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(\S+)\s*$/);
      if (!m || m[1] === '原英文标题') continue;
      table.set(m[1].trim().toLowerCase(), m[3].trim());
    }
    if (table.size) maps.set(slug, table);
  }
}
console.log(`loaded ${maps.size} anchor maps`);

// 2. 改写跨页锚点
const anchorRe = /\]\(([^)#\s]+\.md)#([^)\s]+)\)/g;
let rewritten = 0;
const unresolved = [];
for (const file of fs.readdirSync(DOCS)) {
  if (!file.endsWith('.md')) continue;
  const full = path.join(DOCS, file);
  const src = fs.readFileSync(full, 'utf8');
  let touched = false;
  const out = src.replace(anchorRe, (whole, page, anchor) => {
    const slug = page.replace(/\.md$/, '');
    const table = maps.get(slug);
    if (!table) return whole; // 目标页未翻译：保持原样
    const hit = table.get(anchor.toLowerCase());
    if (!hit) { unresolved.push(`${file} -> ${page}#${anchor}`); return whole; }
    if (hit === anchor) return whole;
    rewritten += 1;
    touched = true;
    return `](${page}#${hit})`;
  });
  if (touched) fs.writeFileSync(full, out);
}
console.log(`rewritten cross-page anchors: ${rewritten}`);
if (unresolved.length) {
  console.log('unresolved (target anchor not in map):');
  for (const u of [...new Set(unresolved)]) console.log('  ' + u);
  process.exitCode = 1;
} else {
  console.log('all cross-page anchors resolved');
}
