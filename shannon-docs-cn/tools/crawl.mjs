#!/usr/bin/env node
/**
 * Crawl https://keygraph.io into ./site/ as a static mirror.
 *
 * - Seeds: /sitemap.xml (营销站) + /docs/sitemap-0.xml (Starlight docs 站)
 *   + robots.txt + favicon 族 + docs llms.txt 三件套 + pagefind 入口
 * - Discovers: HTML attrs (href/src/srcset/poster/content), CSS url(),
 *   JS/JSON 字符串里的 /public/ 与 /docs/ 根相对资源路径
 * - pagefind 分片：pagefind.js / *.json 里的引号内同目录相对引用自动解析入队
 * - 页面存为 <path>/index.html（目录格式）；带扩展名资源存原路径（剥 query）
 *
 * 串行抓取（70ms 间隔），按 orca-mirror/impeccable-mirror 先例。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://keygraph.io';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

// 站点无大体积二进制分发（安装走代码块命令），仅常规体积护栏
const seen = new Set();
const queue = [];
let pages = 0;
let assets = 0;
let skipped = 0;

function enqueue(urlPath) {
  if (!urlPath || !urlPath.startsWith('/')) return false;
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean || seen.has(clean)) return false;
  seen.add(clean);
  queue.push(clean);
  return true;
}

function localPathFor(urlPath) {
  let p = urlPath;
  if (p.endsWith('/')) p += 'index.html';
  else if (!/\.[a-z0-9]+$/i.test(urlPath)) p += '/index.html';
  return path.join(OUT, p.replaceAll('/', path.sep));
}

async function fetchIt(urlPath) {
  const res = await fetch(ORIGIN + urlPath, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
      Accept: 'text/html,*/*',
    },
    redirect: 'manual',
  });
  if (res.status >= 300 && res.status < 400) {
    throw new Error(`REDIRECT ${res.status} ${urlPath} -> ${res.headers.get('location') || ''}`);
  }
  if (!res.ok) throw new Error(`${res.status} ${urlPath}`);
  const len = Number(res.headers.get('content-length') || 0);
  if (len > 30 * 1024 * 1024) throw new Error(`TOO-LARGE ${len} ${urlPath}`);
  return Buffer.from(await res.arrayBuffer());
}

const HTML_RE = /(?:href|src|poster|data-src|action)="(\/[^"]*)"/g;
const SRCSET_RE = /srcset="([^"]*)"/g;
const CONTENT_URL_RE = /content="(\/[^" ]*\.(?:png|jpg|jpeg|webp|svg|ico|mp4|wav|webm))"/g;
const CSS_URL_RE = /url\(\s*['"]?(\/[^'")]+)['"]?\s*\)/g;
// JS/JSON 里的根相对资源字符串（主站 /public 资产 + docs 站 _astro 资产与 pagefind）
const JS_ASSET_RE = /["'](\/(?:public|docs\/_astro|docs\/pagefind|docs\/favicon[^"']*)\/[^"'\s\\]+)["']/g;

function extractRefs(kind, text) {
  const refs = [];
  const regexes = kind === 'html' ? [HTML_RE, SRCSET_RE, CONTENT_URL_RE]
    : kind === 'css' ? [CSS_URL_RE]
    : kind === 'js' ? [JS_ASSET_RE]
    : [];
  for (const re of regexes) {
    for (const m of text.matchAll(re)) {
      const candidates = re === SRCSET_RE ? m[1].split(',') : [m[1]];
      for (const cand of candidates) {
        const ref = cand.trim().split(/\s+/)[0];
        if (ref && ref.startsWith('/')) refs.push(ref);
      }
    }
  }
  return refs;
}

// pagefind 分片自引用（相对路径引号串，如 "./fragment/pagefind.xxx.pf_fragment"）：
// 基于当前文件同目录解析为根相对路径入队
function extractPagefindSelfRefs(urlPath, text) {
  if (!urlPath.includes('/pagefind/')) return [];
  const refs = [];
  const base = urlPath.replace(/[^/]*$/, '');
  for (const m of text.matchAll(/["']\.\/([^"'\s\\]+)["']/g)) {
    refs.push(base + m[1]);
  }
  return refs;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  // Seeds：双 sitemap + 已知静态端点
  for (const smPath of ['/sitemap.xml', '/docs/sitemap-0.xml']) {
    const sm = (await fetchIt(smPath)).toString();
    for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) enqueue(new URL(m[1]).pathname);
  }
  enqueue('/sitemap.xml');
  enqueue('/docs/sitemap-index.xml');
  enqueue('/robots.txt');
  // 主站 favicon 族（HTML 里是相对引用 public/...，显式播种）
  for (const p of ['/public/favicon-k.ico', '/public/favicon-k.svg', '/public/web-app-manifest-512x512.png', '/favicon.ico']) enqueue(p);
  // docs 站辅助端点：AI 索引三件套（保持英文，README 已知限制）+ pagefind 入口
  for (const p of ['/docs/llms.txt', '/docs/llms-full.txt', '/docs/llms-small.txt', '/docs/pagefind/pagefind.js', '/docs/pagefind/pagefind-entry.json']) enqueue(p);

  while (queue.length > 0) {
    const urlPath = queue.shift();
    const dest = localPathFor(urlPath);
    let body;
    try {
      body = await fetchIt(urlPath);
    } catch (err) {
      console.error(`SKIP ${err.message}`);
      skipped++;
      continue;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);

    const ext = (urlPath.match(/\.([a-z0-9]{1,5})$/i) || [])[1]?.toLowerCase();
    const isHtml = !ext;
    const text = body.toString('utf8');
    const kind = ext === 'css' ? 'css'
      : ext === 'js' || ext === 'json' ? 'js'
      : 'html';

    if (isHtml) {
      pages++;
      for (const ref of extractRefs('html', text)) enqueue(ref);
    } else if (kind === 'css' || kind === 'js') {
      assets++;
      for (const ref of extractRefs(kind, text)) enqueue(ref);
      for (const ref of extractPagefindSelfRefs(urlPath, text)) enqueue(ref);
    } else if (kind === 'json') {
      assets++;
      for (const ref of extractPagefindSelfRefs(urlPath, text)) enqueue(ref);
    } else {
      assets++;
    }
    process.stdout.write(`\r${queue.length} queued | ${pages} pages, ${assets} assets, ${skipped} bad   `);
    await new Promise((r) => setTimeout(r, 70));
  }
  console.log(`\ndone: ${pages} pages, ${assets} assets, ${skipped} bad`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
