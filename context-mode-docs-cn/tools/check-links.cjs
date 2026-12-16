#!/usr/bin/env node
'use strict';
// 全站链接与锚点校验（阶段 B 终检）：
// 1. 页面内链（/docs-cn/context-mode/…）必须有对应 site/ 文件（目录式 index.html）
// 2. 跨页/页内锚点 href="…#x" 的目标页必须含 id="x"
// 3. 资源引用（css/js/img/favicon）必须存在
// 排除：script 内容（不解析）、外链（http*）、mailto/tel/data、纯 #
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', 'site');
const BASE = '/docs-cn/context-mode';
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
})(ROOT);
const htmls = files.filter(f => f.endsWith('.html'));
const existsSet = new Set(files.map(f => path.relative(ROOT, f)));

function resolve(rel) {
  // rel: 已剥 BASE 的站内路径（无 query），返回相对 site/ 的文件路径或 null
  if (rel === '' || rel === '/') rel = '/';
  const clean = rel.split('?')[0];
  const tries = clean === '/' ? ['index.html'] : clean.endsWith('/') ? [clean + 'index.html'] : [clean.replace(/^\/+/, ''), clean.replace(/^\/+/, '') + '/index.html'];
  for (const t of tries) if (existsSet.has(t)) return t;
  return null;
}

const problems = [];
for (const full of htmls) {
  const rel = path.relative(ROOT, full);
  let html = fs.readFileSync(full, 'utf8');
  // 先收 script 外链 src（strip 会把整个 <script> 元素删掉，src 会漏查）
  for (const m of html.matchAll(/<script[^>]*\bsrc="([^"]*)"/g)) {
    const v = m[1];
    if (/^(https?:|\/\/|data:)/.test(v) || !v.startsWith('/')) continue;
    if (!v.startsWith(BASE)) { problems.push(`${rel}: 未加前缀的 script src ${v}`); continue; }
    if (!resolve(v.slice(BASE.length))) problems.push(`${rel}: script 资源缺失 ${v}`);
  }
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  // 收集本页全部 id
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  for (const m of html.matchAll(/\bhref="([^"]*)"/g)) {
    const v = m[1];
    if (/^(https?:|\/\/|mailto:|tel:|data:)/.test(v) || v === '' || v === '#') continue;
    if (v.startsWith('?')) continue; // 同页 query 链接（stats 页 tab 切换，JS 驱动）
    if (v.startsWith('#')) { // 页内锚点
      if (!ids.has(v.slice(1))) problems.push(`${rel}: 页内锚点缺失 id ${v}`);
      continue;
    }
    if (!v.startsWith(BASE)) { problems.push(`${rel}: 未加前缀的内链 ${v}`); continue; }
    const [p0, hash] = v.slice(BASE.length).split('#');
    const p = p0.split('?')[0];
    const target = resolve(p);
    if (!target) { problems.push(`${rel}: 死链 ${v}`); continue; }
    if (hash) {
      const tHtml = fs.readFileSync(path.join(ROOT, target), 'utf8');
      const tIds = new Set([...tHtml.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]));
      if (!tIds.has(hash)) problems.push(`${rel}: 跨页锚点落空 ${v}`);
    }
  }
  for (const m of html.matchAll(/\b(?:src|poster)="([^"]*)"/g)) {
    const v = m[1];
    if (/^(https?:|\/\/|data:)/.test(v) || !v.startsWith('/')) continue;
    if (!v.startsWith(BASE)) { problems.push(`${rel}: 未加前缀的资源 ${v}`); continue; }
    if (!resolve(v.slice(BASE.length).split('#')[0])) problems.push(`${rel}: 资源缺失 ${v}`);
  }
  // srcset
  for (const m of html.matchAll(/\bsrcset="([^"]*)"/g)) {
    for (const part of m[1].split(',')) {
      const v = part.trim().split(/\s+/)[0];
      if (!v || !v.startsWith('/') || v.startsWith('//')) continue;
      if (!v.startsWith(BASE)) { problems.push(`${rel}: 未加前缀 srcset ${v}`); continue; }
      if (!resolve(v.slice(BASE.length))) problems.push(`${rel}: srcset 资源缺失 ${v}`);
    }
  }
}
console.log(`checked ${htmls.length} html files`);
if (problems.length) {
  console.log(problems.slice(0, 60).join('\n'));
  console.log(`\n${problems.length} link/anchor problems`);
  process.exit(1);
}
console.log('LINKS-OK');
