#!/usr/bin/env node
/**
 * Crawl https://orca.dev into ./site/ as a static mirror.
 *
 * - Seeds: /sitemap.xml (marketing) + /docs/sitemap.xml (docs 站) + 已知静态资源
 * - Discovers: HTML attrs (href/src/srcset/content), CSS url(), JS 字符串里的
 *   /_next/static 与 /docs-static 相对资源路径
 * - next/image 优化器 URL（/_next/image?url=<enc>[&w=&q=]）不入镜像：
 *   解码 url= 参数，本地路径入抓取队列（部署后改写为直指该文件）
 * - 页面存为 <path>/index.html（目录格式，与上游一致）；带扩展名资源存原路径
 *
 * 串行抓取（60ms 间隔），按 impeccable-mirror 先例。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://orca.dev';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

// 二进制安装包不进镜像（体积/版权），部署改写为官方绝对 URL
const SKIP_ASSET_RE = /\.(dmg|exe|msi|pkg|zip|tar\.gz|rpm|deb|appimage|snappkg|ipa)(\?|$)/i;
const OPT_RE = /\/_next\/image\?url=([^&"'\\\s)]+)/g;

const seen = new Set();
const queue = [];

function enqueue(urlPath) {
  if (!urlPath || !urlPath.startsWith('/')) return false;
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean || seen.has(clean)) return false;
  if (clean.startsWith('/_next/image')) return false;
  if (SKIP_ASSET_RE.test(clean)) { console.error(`SKIP-BINARY ${clean}`); return false; }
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

function decodeOptParam(enc) {
  return decodeURIComponent(enc);
}

// 已知非镜像端点（外域 release 重定向，部署改写为官方绝对 URL）
const REDIRECT_EXTERNAL = new Set(['/download/android']);

async function fetchIt(urlPath) {
  const res = await fetch(ORIGIN + urlPath, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
      Accept: urlPath.endsWith('.md') ? 'text/plain,*/*' : 'text/html,*/*',
    },
    redirect: 'manual',
  });
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get('location') || '';
    if (REDIRECT_EXTERNAL.has(urlPath.split('?')[0])) {
      throw new Error(`REDIRECT-EXTERNAL ${urlPath}`);
    }
    // 站内别名重定向：跟随目的页（别名本身不落文件，改写段按需处理）
    throw new Error(`REDIRECT ${res.status} ${urlPath} -> ${loc}`);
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

// JS chunk / JSON 数据里的根相对资源字符串（含 docs 站 /docs-static 前缀）
const JS_ASSET_RE = /["'](\/(?:_next|docs-static|docs\/favicon|logos|testimonials|bots)\/[^"'\s\\]+)["']/g;
// RSC payload / script 内嵌 URL（含转义形态）
const FLIGHT_URL_RE = /"(\/[A-Za-z0-9_@/.-]*(?:\.[a-z0-9]{2,5})?)"/g;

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
        let ref = cand.trim().split(/\s+/)[0];
        if (!ref || !ref.startsWith('/')) continue;
        // next/image 优化器：解码本地资源并入队；外域资源不镜像
        if (ref.startsWith('/_next/image')) {
          const params = ref.split('?')[1] || '';
          const urlParam = (params.match(/url=([^&]+)/) || [])[1];
          if (!urlParam) continue;
          const decoded = decodeOptParam(urlParam);
          if (decoded.startsWith('/')) enqueue(decoded);
          continue;
        }
        refs.push(ref);
      }
    }
  }
  return refs;
}

// docs 站页面 HTML 中的 RSC payload（自跳转 script）也存有根相对 URL 字符串，
// 单独扫一遍 flight 形态（限 HTML，防误抓噪声过多）
function extractFlightRefs(text) {
  const refs = [];
  for (const m of text.matchAll(/"(\/(?:_next|docs-static|logos|testimonials|bots)\/[^"'\s\\]*?\.(?:css|js|svg|png|jpg|jpeg|webp|ico|woff2?|mp4|webm|md))"/g)) {
    refs.push(m[1]);
  }
  return refs;
}

let pages = 0;
let assets = 0;
let skipped = 0;

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  // Seeds：双 sitemap + 已知静态资源
  const sm = (await fetchIt('/sitemap.xml')).toString();
  for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) enqueue(new URL(m[1]).pathname);
  const dsm = (await fetchIt('/docs/sitemap.xml')).toString();
  for (const m of dsm.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    enqueue(new URL(m[1]).pathname);
    // docs 站每页带同路径 .md 原文（View source 链接），全部镜像
    enqueue(new URL(m[1]).pathname + '.md');
  }
  // docs 站辅助端点：搜索索引（保持英文，见 README 已知限制）+ llms.txt + favicon
  enqueue('/docs/search-index.json');
  enqueue('/docs/llms.txt');
  enqueue('/docs/favicon.ico');
  enqueue('/robots.txt');
  enqueue('/favicon.ico');
  enqueue('/logo.svg');
  enqueue('/og-image.png');
  enqueue('/manifest.webmanifest');

  // download 平台子页（sitemap 未收录，从 /download 页链接发现，这里显式播种）
  for (const p of ['macos-arm64', 'macos-x64', 'windows', 'windows-arm64', 'linux', 'android']) {
    enqueue(`/download/started?platform=${p}`);
  }

  while (queue.length > 0) {
    const urlPath = queue.shift();
    const dest = localPathFor(urlPath);
    let body;
    try {
      body = await fetchIt(urlPath);
    } catch (err) {
      console.error(`SKIP ${err.message}`);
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
      for (const ref of extractFlightRefs(text)) enqueue(ref);
    } else if (kind === 'css' || kind === 'js') {
      assets++;
      for (const ref of extractRefs(kind, text)) enqueue(ref);
    } else {
      assets++;
    }
    process.stdout.write(`\r${queue.length} queued | ${pages} pages, ${assets} assets, ${skipped} bad`);
    await new Promise((r) => setTimeout(r, 60));
  }
  console.log(`\ndone: ${pages} pages, ${assets} assets`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
