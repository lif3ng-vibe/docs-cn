#!/usr/bin/env node
/**
 * 部署前改写：根相对链接 → /docs-cn/shannon/ 前缀（GitHub Pages 子路径）。
 *
 *   node tools/rewrite-base.mjs
 *
 * - 存在于镜像内的路径（页面/静态资源）→ 加 BASE 前缀
 * - /demo（302 → cal.com 预约页）→ 官方绝对 URL
 * - 外域（typekit/cal.com/github/discord）不动
 * - sitemap*.xml / robots.txt / llms*.txt 内的官方绝对 URL → 镜像 URL
 * 翻译完成后、commit 部署前执行一次（幂等：已带前缀的跳过）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = '/docs-cn/shannon';
const OFFICIAL = 'https://keygraph.io';
const SITE_URL = 'https://lif3ng-vibe.github.io';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

const LOCAL_PREFIXES = [
  '/public/',
  '/docs/',
  '/robots.txt',
  '/sitemap.xml',
  '/favicon.ico',
  '/blog', '/about', '/contact', '/pricing', '/enterprise', '/integrations',
  '/attestation', '/open-source', '/security-scanner', '/cve-mcp', '/sca',
  '/shannon-benchmark', '/community-program', '/trust', '/code-security-posture',
  '/subprocessors', '/terms', '/privacy', '/dpa',
  '/agentic-whitebox-pentester', '/agentic-sast', '/agentic-blackbox-pentester',
  '/keygraph-vs-',
];
// 302 外链端点 → 官方绝对 URL（静态托管无对应跳转）
const REDIRECT_EXTERNAL = { '/demo': 'https://cal.com/team/keygraph/keygraph-technical-demo' };
// 静态托管无法提供的 well-known 端点 → 官方绝对 URL
const WELLKNOWN_EXTERNAL = ['/.well-known/'];

function isRootUrl(url) {
  return url === '/' || (url.startsWith('/#') && !url.slice(2).includes('/'));
}

function prefixLocal(url) {
  const clean = url.split('#')[0].split('?')[0];
  if (clean === BASE || clean.startsWith(BASE + '/')) return null; // 已改写
  if (clean === '') return null;
  if (isRootUrl(url)) return BASE + url;
  const isLocal = LOCAL_PREFIXES.some((p) => clean === p.replace(/\/$/, '') || clean.startsWith(p));
  if (!isLocal) return null;
  return BASE + url;
}

const counts = {};
function countOf(key, n) { counts[key] = (counts[key] || 0) + n; }

function rewrite(text) {
  let out = text;
  // 裸根 "/"（href="/" 等）
  out = out.replace(/((?:href|src)=")\/(")/g, (_m, pre) => { countOf('root', 1); return `${pre}${BASE}/"`; });
  // 双引号根相对 URL（html 属性、js 字符串、json；+ 量词：裸 "/" 由上面的精准规则处理，避免误伤 JS 的 "/" 字面量）
  out = out.replace(/"(\/[^"*\n]+)"/g, (m, url) => {
    if (url.startsWith('//')) return m;
    const pathOnly = url.split('#')[0].split('?')[0];
    if (REDIRECT_EXTERNAL[pathOnly]) { countOf('demo', 1); return `"${REDIRECT_EXTERNAL[pathOnly]}"`; }
    if (WELLKNOWN_EXTERNAL.some((w) => pathOnly.startsWith(w))) { countOf('wellknown', 1); return `"${OFFICIAL}${url}"`; }
    const p = prefixLocal(url);
    if (p && p !== url) { countOf('base', 1); return `"${p}"`; }
    return m;
  });
  // 单引号 js 字符串
  out = out.replace(/'(\/[^'\n]+)'/g, (m, url) => {
    if (url.startsWith('//')) return m;
    const pathOnly = url.split('#')[0].split('?')[0];
    if (REDIRECT_EXTERNAL[pathOnly]) { countOf('demo', 1); return `'${REDIRECT_EXTERNAL[pathOnly]}'`; }
    if (WELLKNOWN_EXTERNAL.some((w) => pathOnly.startsWith(w))) { countOf('wellknown', 1); return `'${OFFICIAL}${url}'`; }
    const p = prefixLocal(url);
    if (p && p !== url) { countOf('base', 1); return `'${p}'`; }
    return m;
  });
  // css url(...)
  out = out.replace(/url\(\s*(['"]?)(\/[^)'"]+)\1\s*\)/g, (m, _q, url) => {
    const p = prefixLocal(url);
    if (p && p !== url) { countOf('base', 1); return `url(${p})`; }
    return m;
  });
  // srcset 多候选
  out = out.replace(/(srcset=")([^"]*)(")/g, (m, pre, val, post) => {
    let changed = false;
    const nv = val.split(',').map((part) => {
      const t = part.trim().split(/\s+/);
      if (!t[0].startsWith('/')) return part;
      const p = prefixLocal(t[0]);
      if (p && p !== t[0]) { changed = true; return [p, ...t.slice(1)].join(' '); }
      return part;
    }).join(', ');
    if (changed) countOf('srcset', 1);
    return changed ? pre + nv + post : m;
  });
  return out;
}

function rewriteSitemapLike(p, text) {
  const rel = path.relative(OUT, p);
  if (/^(sitemap.*\.xml|robots\.txt)$/.test(rel) || rel.startsWith('docs/sitemap')) {
    if (text.includes(OFFICIAL)) { countOf('sitemap', 1); return text.replaceAll(OFFICIAL, SITE_URL + BASE); }
  }
  if (rel.startsWith('docs/llms')) {
    // llms.txt 三件套里的站内根相对引用指镜像；外链不动
    return text.replace(/\((\/(public|docs|blog|about|contact|pricing)[^)]*)\)/g, (_m, u) => `(${prefixLocal(u.split('#')[0]) || u})`);
  }
  return text;
}

let files = 0;
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    const ext = path.extname(p).toLowerCase();
    if (!['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg', '.webmanifest'].includes(ext)) continue;
    const t = fs.readFileSync(p, 'utf8');
    let out = rewrite(t);
    out = rewriteSitemapLike(p, out);
    if (out !== t) fs.writeFileSync(p, out);
    files++;
  }
}
walk(OUT);
console.log(`rewritten: ${files} files scanned (base=${BASE})`, JSON.stringify(counts));
