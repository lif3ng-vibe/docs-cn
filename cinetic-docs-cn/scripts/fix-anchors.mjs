#!/usr/bin/env node
// 锚点回修：站内链接的 #英文旧锚点 → #中文新锚点（译文标题的 github-slugger 产物）
// 映射来源：.anchor-maps/**/*.map.md（行格式：原英文标题 | 中文标题 | 新锚点）
// 用法：node scripts/fix-anchors.mjs   （改写 src/content/docs 全部 .md 并打印统计）
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const GithubSlugger = require('github-slugger').default;

const ROOT = path.resolve(import.meta.dirname, '..');
const DOCS = path.join(ROOT, 'src/content/docs');
const MAPS = path.join(ROOT, '.anchor-maps');

// 1) 收集映射：pageSlug(文件路径式，如 guides/setup) -> { oldAnchor: newAnchor }
const maps = new Map();
function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.map.md')) yield p;
  }
}
// 映射文件名 → 页面 slug（投放命名：<name>-v2 表 v2/<name>；批目录定前缀）
function pageSlugOfMap(rel) {
  const raw = rel.replace(/\.map\.md$/, ''); // 如 t4/skill-v2、t2/setup
  if (/^-v2$|v2$/.test(raw.replace(/^t\d+\//, '')) && raw.replace(/^t\d+\//, '').endsWith('-v2')) {
    // <name>-v2 → v2/<name>（先于 index 判定，避免 t6/index-v2 覆盖首页映射）
    return 'v2/' + raw.replace(/^t\d+\//, '').replace(/-v2$/, '');
  }
  const base = raw.replace(/^t\d+\//, '');
  if (base === 'index') return 'index'; // 首页（marketing README 映射）
  if (['setup', 'release', 'brand', 'studio', 'studio-previews', 'evaluation'].includes(base)) return `guides/${base}`;
  if (rel.startsWith('t2/')) return `guides/${base}`;
  if (rel.startsWith('t3/')) return `studio/${base}`;
  if (rel.startsWith('t4/')) return `v2/${base}`;
  return `v2/${base}`; // t5 / t6 全在 v2/
}

for (const f of walk(MAPS)) {
  const rel = path.relative(MAPS, f).replaceAll('\\', '/');
  const slug = pageSlugOfMap(rel);
  const slugger = new GithubSlugger(); // 每文件独立实例：旧锚点按目标页各自的标题序列去重
  const m = new Map();
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const parts = line.split('|').map((s) => s.trim());
    if (parts.length !== 3 || !parts[0] || parts[2] === '') continue;
    if (parts[0].startsWith('#') || parts[0] === '原英文标题') continue;
    const oldAnchor = slugger.slug(parts[0]);
    m.set(oldAnchor, parts[2]);
  }
  maps.set(slug, m);
}
console.log(`loaded ${maps.size} anchor maps`);

// 2) 站内路径 → 映射 slug
function pageSlugOf(sitePath) {
  if (!sitePath) return null;
  if (sitePath === '/') return 'index';
  return sitePath.replace(/^\//, '');
}

// 3) 改写
function* walkDocs(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walkDocs(p);
    else if (e.name.endsWith('.md')) yield p;
  }
}
let fixed = 0;
const missing = new Map(); // 未命中的旧锚点（用于人工检查）
for (const f of walkDocs(DOCS)) {
  const rel = path.relative(DOCS, f).replaceAll('\\', '/').replace(/\.md$/, '');
  let text = fs.readFileSync(f, 'utf8');
  // 剥代码块与行内 code（占位还原），避免改到示例
  const fences = [];
  const codes = [];
  const stripped = text
    .replace(/```[\s\S]*?```/g, (m) => `\u0000F${fences.push(m) - 1}\u0000`)
    .replace(/`[^`\n]*`/g, (m) => `\u0000C${codes.push(m) - 1}\u0000`);

  const rewrite = (full, pre, target, anchor, post) => {
    const sitePath = target.split('#')[0];
    if (sitePath && !/^(\/|https?:)/.test(sitePath) && sitePath !== '') return full;
    if (/^https?:/.test(sitePath)) return full;
    const slug = sitePath === '' ? rel : pageSlugOf(sitePath);
    const m = maps.get(slug);
    if (!m) {
      missing.set(`页面缺映射: ${slug}#${anchor}`, '—');
      return full;
    }
    const na = m.get(anchor);
    if (!na) {
      if (/^[a-z0-9-]+$/.test(anchor)) missing.set(`${slug}#${anchor}`, '映射里没有这条旧锚点');
      return full;
    }
    if (na === anchor) return full; // 新旧锚点相同（英文标题保留项），空转
    fixed++;
    return pre + target + '#' + na + post;
  };

  let out = stripped
    .replace(/(\]\()([^)\s]*)(#[^)\s]+)(\))/g, (m0, pre, t, a, post) => rewrite(m0, pre, t, a.slice(1), post))
    .replace(/(href=")([^"]*)(#)([^"]+)(")/g, (m0, pre, t, h, a, post) => rewrite(m0, pre, t, a, post));

  // 还原代码块与行内 code
  out = out.replace(/\u0000F(\d+)\u0000/g, (m0, i) => fences[+i]).replace(/\u0000C(\d+)\u0000/g, (m0, i) => codes[+i]);
  if (out !== text) fs.writeFileSync(f, out);
}
console.log(`rewrote ${fixed} anchors`);
for (const [k, v] of missing) console.log(`MISSING ${k} ${v}`);
if (!fixed) console.log('NOTE: 0 rewrites — check map file naming/slug correspondence');
