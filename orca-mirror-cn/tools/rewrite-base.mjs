#!/usr/bin/env node
/**
 * 部署前改写：根相对链接 → /docs-cn/orca-mirror/ 前缀（GitHub Pages 子路径）。
 *
 * 翻译完成后、commit 部署前执行一次：
 *   node tools/rewrite-base.mjs
 *
 * - 存在于镜像内的路径（页面/静态资源）→ 加 BASE 前缀
 * - next/image 优化器 URL（/_next/image?url=X&w=&q=）→ 解码为 X 本身：
 *   本地路径加 BASE 前缀，外域（raw.githubusercontent.com 插件封面）保持绝对
 * - /api/* 端点 → 官方绝对 URL（GitHub Pages 无对应函数）
 * - 二进制下载链接（dmg/exe/...）→ 官方绝对 URL（下载引导指官方，handy 先例）
 * - sitemap.xml / robots.txt → 指向镜像部署 URL
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = '/docs-cn/orca-mirror';
const OFFICIAL = 'https://orca.dev';
const SITE_URL = 'https://lif3ng-vibe.github.io';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

// 存在于镜像内的真实路径前缀：站点分区 + 静态资源区
const LOCAL_PREFIXES = [
  '/_next/',                // 主站 Next.js 静态资源
  '/docs-static/',          // docs 站 Next.js 静态资源
  '/docs',                  // docs 站页面 + /docs/*.md 原文 + docs 图标
  '/bots', '/plugins', '/changelog', '/download', '/enterprise',
  '/privacy', '/terms',
  '/testimonials/', '/logos/', '/favicon.ico', '/apple-icon.png', '/icon.png',
  '/logo.svg', '/og-image.png', '/manifest.webmanifest',
  '/robots.txt', '/sitemap.xml',
];
// 站点根链接（"/"、"/#xxx"）→ 镜像根；用字符串构造正则（字面量经工具写盘会反斜杠翻倍）
const ROOT = new RegExp('^(\\\\' + '/)(?:#.*)?$');
void ROOT;

const API_RE = /\/api\/[A-Za-z0-9_@/.-]+/g;
// 外域 release 重定向端点（302 → GitHub Releases）不入镜像，一律指官方绝对 URL
const REDIRECT_EXTERNAL = new Set(['/download/android']);
const BIN_EXT_RE = /\.(?:dmg|exe|msi|pkg|zip|tar\.gz|rpm|deb|appimage|snappkg|ipa)(?:\?.*)?$/i;
function isBinUrl(clean) { return BIN_EXT_RE.test(clean.split('#')[0]); }

function isRootUrl(url) {
  // "/"、"/#xxx" → 真；零依赖正则
  return url === '/' || (url.startsWith('/#') && !url.slice(2).includes('/'));
}

function prefixLocal(url) {
  const clean = url.split('#')[0].split('?')[0];
  if (clean === BASE || clean.startsWith(BASE + '/')) return null; // 已改写
  if (clean === '') return null;
  if (isRootUrl(url)) return BASE + (url === '/' ? '/' : url.replace('/#', '/#'));
  const isLocal = LOCAL_PREFIXES.some((p) => clean === p || clean.startsWith(p));
  if (!isLocal) return null;
  if (clean.startsWith('/api/')) return null;
  if (REDIRECT_EXTERNAL.has(clean)) return null; // 改写段（官方绝对）在调用方处理
  return BASE + url;
}

function countOf(counts, key, n) { counts[key] = (counts[key] || 0) + n; }

function rewriteOptUrls(text, counts) {
  // /_next/image?url=<enc>&w=&q=（&amp; 变体一并吃掉）→ 解码后的 URL
  const re = /\/_next\/image\?url=([^&"'\\\s)]+)(?:&(?:amp;)?[a-z]+=[^&"'\\\s)]*)*/g;
  return text.replace(re, (whole, enc) => {
    let decoded;
    try { decoded = decodeURIComponent(enc); } catch { return whole; }
    countOf(counts, 'opt', 1);
    if (decoded.startsWith('/')) {
      // 本地资源：srcset 宽度描述符（" 1080w"）不受影响，直接指文件
      const p = prefixLocal(decoded);
      return p || decoded;
    }
    return decoded; // 外域：直指源文件，去优化器
  });
}

function rewrite(text, fileLabel, counts, ext) {
  let out = text;
  // Cloudflare email-decode 外部脚本：静态托管无 /cdn-cgi/scripts，标签剥除（impeccable 先例）
  out = out.replace(/<script[^>]*src="[^"]*\/cdn-cgi\/scripts\/[^"]*email-decode[^"]*"[^>]*>\s*<\/script>/gi, () => { countOf(counts, 'cdn', 1); return ''; });

  // Cloudflare RUM beacon（cloudflareinsights.com）：出站回源 /cdn-cgi/rum 在静态
  // 托管 501 → Next 全局错误浮层，标签整体剥除（impeccable cdn-cgi 剥除先例）
  out = out.replace(/<script[^>]*cloudflareinsights[^>]*>\s*<\/script>/gi, (m) => {
    countOf(counts, 'cfbeacon', 1);
    return '';
  });

  out = rewriteOptUrls(out, counts);

  // 双引号根相对 URL（html 属性、js 字符串、json）
  out = out.replace(/"(\/[^"*\n]+)"/g, (m, url) => {
    if (url.startsWith('//')) return m;
    const pathOnly = url.split('#')[0].split('?')[0];
    if (isBinUrl(pathOnly) || REDIRECT_EXTERNAL.has(pathOnly)) { countOf(counts, 'bin', 1); return `"${OFFICIAL}${url}"`; }
    if (pathOnly.startsWith('/api/')) { countOf(counts, 'api', 1); return `"${OFFICIAL}${url}"`; }
    const p = prefixLocal(url);
    if (p && p !== url) { countOf(counts, 'base', 1); return `"${p}"`; }
    return m;
  });
  // 单引号 js 字符串
  out = out.replace(/'(\/[^'\n]+)'/g, (m, url) => {
    if (url.startsWith('//')) return m;
    const pathOnly = url.split('#')[0].split('?')[0];
    if (isBinUrl(pathOnly) || REDIRECT_EXTERNAL.has(pathOnly)) { countOf(counts, 'bin', 1); return `'${OFFICIAL}${url}'`; }
    if (pathOnly.startsWith('/api/')) { countOf(counts, 'api', 1); return `'${OFFICIAL}${url}'`; }
    const p = prefixLocal(url);
    if (p && p !== url) { countOf(counts, 'base', 1); return `'${p}'`; }
    return m;
  });
  // css url(...)
  out = out.replace(/url\(\s*(['"]?)(\/[^)'"]+)\1\s*\)/g, (m, _q, url) => {
    const clean = url.split('#')[0].split('?')[0];
    if (isBinUrl(clean) || REDIRECT_EXTERNAL.has(clean)) { countOf(counts, 'bin', 1); return `url(${OFFICIAL}${url})`; }
    if (clean.startsWith('/api/')) { countOf(counts, 'api', 1); return `url(${OFFICIAL}${url})`; }
    const p = prefixLocal(url);
    if (p && p !== url) { countOf(counts, 'base', 1); return `url(${p})`; }
    return m;
  });
  // srcset 多候选
  out = out.replace(/(srcset=")([^"]*)(")/g, (m, pre, val, post) => {
    let changed = false;
    const nv = val.split(',').map((part) => {
      const t = part.trim().split(/\s+/);
      if (!t[0].startsWith('/') || t[0].startsWith('/_next/image')) return part;
      if (isBinUrl(t[0].split('?')[0])) { changed = true; return OFFICIAL + t[0] + ' ' + t.slice(1).join(' '); }
      const p = prefixLocal(t[0]);
      if (p && p !== t[0]) { changed = true; return [p, ...t.slice(1)].join(' '); }
      return part;
    }).join(', ');
    if (changed) countOf(counts, 'base', 1);
    return changed ? pre + nv + post : m;
  });

  // 裸（无引号包裹）二进制/表单 action 兜底略；sitemap/robots 单独重写
  if (ext === '.xml' || ext === '.txt') {
    if (out.includes(OFFICIAL)) { countOf(counts, 'sitemap', 1); out = out.replaceAll(OFFICIAL, SITE_URL + BASE); }
  }
  return out;
}

let files = 0;
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    const ext = path.extname(p).toLowerCase().slice(1);
    if (!['html', 'css', 'js', 'json', 'xml', 'txt', 'webmanifest', 'svg'].includes(ext)) continue;
    const t = fs.readFileSync(p, 'utf8');
    const counts = {};
    const out = rewrite(t, p, counts, ext);
    if (process.env.DBG) console.log('DBG', path.relative(OUT,p), JSON.stringify(counts));
    const summary = Object.entries(counts).map(([k, v]) => `${k}=${v}`).join(' ');
    if (out !== t) { fs.writeFileSync(p, out); }
    files++;
    if (summary) console.log(`${path.relative(OUT, p)}  ${summary}`);
  }
}

walk(OUT);
console.log(`rewritten: ${files} files scanned (base=${BASE})`);
