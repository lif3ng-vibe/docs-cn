#!/usr/bin/env node
// 跨页锚点回修：翻译完成后，把 docs/users/*.md 里指向「已翻译页」的跨页锚点
// （page.md#en-anchor）改写为该页映射表里的中文 slug。同页锚点由各翻译子代理就地重写。
// 用法：node remap-cross-anchors.cjs
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs', 'users');
const MAPS = path.join(ROOT, '.anchor-maps');

// 站点 slug 算法（markdownHeadings.js 同款）
const siteSlug = (label) => label.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

// 1. 收集所有映射表：slug → Map(enAnchor → zhSlug)
// 拆片文件的映射命名为 <slug>.p1.map.md / <slug>.p2.map.md，这里按 .pN 后缀合并回 <slug>。
const maps = new Map();
for (const batch of fs.readdirSync(MAPS)) {
  const dir = path.join(MAPS, batch);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.map.md')) continue;
    const slug = file.replace(/\.map\.md$/, '').replace(/\.p\d+$/, '');
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    const table = maps.get(slug) ?? new Map();
    for (const line of text.split('\n')) {
      const m = line.match(/^\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(\S+)\s*$/);
      if (!m || m[1] === '原英文标题') continue;
      const enAnchor = siteSlug(m[1].trim().replace(/^#+\s*/, ''));
      if (enAnchor) table.set(enAnchor, m[3].trim());
    }
    if (table.size) maps.set(slug, table);
  }
}
console.log(`loaded ${maps.size} anchor maps`);

// 2. 改写跨页锚点（page.md#anchor）+ 拆片间裸锚点（#anchor 指向本页其他片段的英文标题）
const anchorRe = /\]\(([^)#\s]+\.md)#([^)\s]+)\)/g;
const bareRe = /\]\(#([^)\s]+)\)/g;
let rewritten = 0;
const unresolved = [];
for (const file of fs.readdirSync(DOCS)) {
  if (!file.endsWith('.md')) continue;
  const full = path.join(DOCS, file);
  const src = fs.readFileSync(full, 'utf8');
  let touched = false;
  const slug = file.replace(/\.md$/, '');
  const ownMap = maps.get(slug);
  let out = src.replace(anchorRe, (whole, page, anchor) => {
    const target = page.replace(/\.md$/, '');
    // 已回修过的锚点（含 CJK）或目标页未翻译：保持原样，跳过
    if (/\p{Script=Han}/u.test(anchor)) return whole;
    const table = maps.get(target);
    if (!table) return whole;
    const hit = table.get(anchor.toLowerCase());
    if (!hit) { unresolved.push(`${file} -> ${page}#${anchor}`); return whole; }
    if (hit === anchor) return whole;
    rewritten += 1;
    touched = true;
    return `](${page}#${hit})`;
  });
  if (ownMap) {
    out = out.replace(bareRe, (whole, anchor) => {
      if (/\p{Script=Han}/u.test(anchor)) return whole;
      const hit = ownMap.get(anchor.toLowerCase());
      if (!hit || hit === anchor) return whole; // 已是中文或非英文标题引用
      rewritten += 1;
      touched = true;
      return `](#${hit})`;
    });
  }
  if (touched) fs.writeFileSync(full, out);
}
console.log(`rewritten anchors: ${rewritten}`);
if (unresolved.length) {
  console.log('unresolved (target anchor not in map):');
  for (const u of [...new Set(unresolved)]) console.log('  ' + u);
  process.exitCode = 1;
} else {
  console.log('all cross-page anchors resolved');
}
