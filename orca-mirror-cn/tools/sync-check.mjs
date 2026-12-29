#!/usr/bin/env node
/**
 * 逐页部署校验：
 *   node tools/sync-check.mjs [page ...]      # 无参 = 全站
 *
 * 每页检查：
 *   - BASE 前缀的 href/src 引用必须能在 site/ 内解析（外域/绝对/锚点放行）
 *   - 不得残留未改写的根相对引用（/download/android 与 /api/* 等官方端点除外——
 *     那些必须已改写为官方绝对 URL）
 *   - 可见文本须含 CJK；<title> 须带（汉化版）标记（白名单页除外）
 *   - 剥 script/style/pre/code 后无 markdown ** 粗体残留
 * 任何失败 → 退出码非 0。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(PROJ, 'site');
const BASE = '/docs-cn/orca-mirror';

// 保持官方指代的页（占位页/数据端点，不参与汉化标记检查）
const TITLE_SKIP = new Set(['docs/search-index.json', 'docs/llms.txt']);

function listHtmlPages() {
  const out = [];
  (function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (p.endsWith('.html')) out.push(path.relative(SITE, p));
    }
  })(SITE);
  return out;
}

let fail = 0;
function targetPath(url) {
  let p;
  try { p = decodeURIComponent(new URL(url, 'https://x').pathname); } catch { return null; }
  if (!p.startsWith(BASE)) return null;
  p = p.slice(BASE.length) || '/';
  const clean = p.split('#')[0].split('?')[0];
  if (clean === '/' || clean === '') return 'index.html';
  const c = clean.replace(/\/$/, '');
  for (const cand of [c + '/index.html', c + '.html', c]) {
    if (fs.existsSync(path.join(SITE, cand)) && fs.statSync(path.join(SITE, cand)).isFile()) return cand;
  }
  return null;
}

const pages = process.argv.slice(2).length ? process.argv.slice(2) : listHtmlPages().filter((p) => p !== 'index.html' || true);
for (const rel of pages) {
    if (rel.includes('icons.svg/')) { console.log('SKIP(svg)', rel); continue; }
  const file = path.join(SITE, rel);
  const label = rel;
  if (!fs.existsSync(file)) { console.log('FAIL', label, 'missing'); fail++; continue; }
  const html = fs.readFileSync(file, 'utf8');
  const problems = [];

  for (const m of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    const url = m[1];
    if (url.startsWith('#') || url.startsWith('http') || url.startsWith('data:') || url.startsWith('mailto:')) continue;
    if (!url.startsWith('/')) continue;
    if (url.startsWith(BASE + '/') || url === BASE) {
      const tgt = targetPath(url);
      if (!tgt) problems.push('dangling local ref: ' + url);
      continue;
    }
    if (url.startsWith('/api/')) { problems.push('un-rewritten api ref: ' + url); continue; }
    if (url.startsWith('/download/android')) { problems.push('un-rewritten release-redirect ref: ' + url); continue; }
    if (url.startsWith('/_next/image')) { problems.push('un-rewritten optimizer ref: ' + url); continue; }
    problems.push('un-rewritten root-relative ref: ' + url);
  }

  const visible = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
  if (!/[一-鿿]/.test(visible)) problems.push('no CJK in visible text');
  if (path.extname(rel) === '.html' && !TITLE_SKIP.has(rel.replace(/\/index\.html$/, '').replace(/\.html$/, ''))) {
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    if (!/（汉化版）/.test(title)) problems.push('title missing 汉化版 marker: ' + title);
  }
  const noCode = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<pre[\s\S]*?<\/pre>/gi, ' ').replace(/<code[\s\S]*?<\/code>/gi, ' ').replace(/<[^>]+>/g, ' ');
  if (/\*\*[^*]+\*\*/.test(noCode)) problems.push('markdown bold residue');

  if (problems.length) {
    fail++;
    console.log('FAIL', label);
    for (const p of problems) console.log('   -', p);
  } else {
    console.log('PASS', label);
  }
}
console.log(`\n${fail ? fail + ' pages FAILED' : 'ALL PASS'}`);
process.exit(fail ? 1 : 0);
