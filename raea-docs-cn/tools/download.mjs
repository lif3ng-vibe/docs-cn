// download.mjs — 抓取 raea.io 全站页面与静态资产到 upstream/（镜像底稿，英文原版）
// 用法：node tools/download.mjs [--pages-only]
// 产物：upstream/<path>/index.html（目录式 URL）、upstream/assets/...（资产）
//       data/asset-manifest.json（资产清单）
// 红线：mp4/webm 视频不抓（43-57MB 级，镜像降级用 HTML 里的 poster 图）；media.raea.io 外域不抓（指官方）。
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pexec = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UP = path.join(ROOT, 'upstream');
const DATA = path.join(ROOT, 'data');
const ORIGIN = 'https://raea.io';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const CONCURRENCY = 3;
const DELAY_MS = 400;
const args = process.argv.slice(2);
const pagesOnly = args.includes('--pages-only');

fs.mkdirSync(UP, { recursive: true });
fs.mkdirSync(DATA, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function pool(items, worker, concurrency = CONCURRENCY) {
  const queue = [...items];
  let done = 0;
  const runners = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const item = queue.shift();
      try { await worker(item); } catch (e) { console.error(`  ! ${JSON.stringify(item).slice(0, 140)}: ${e.message.split('\n')[0]}`); }
      done++;
      if (done % 20 === 0) console.log(`  [${done}/${item ? '' : ''}${done + queue.length}]`);
      await sleep(DELAY_MS);
    }
  });
  await Promise.all(runners);
}

async function curlTo(url, outFile, attempts = 4) {
  for (let i = 0; i < attempts; i++) {
    try {
      await pexec('curl', ['-sL', '--max-time', '90', '-A', UA, '-o', outFile, url], { maxBuffer: 64 * 1024 * 1024 });
      const size = fs.existsSync(outFile) ? fs.statSync(outFile).size : 0;
      if (size > 0) return size;
    } catch { /* retry */ }
    await sleep(1500 * (i + 1));
  }
  throw new Error(`download failed after ${attempts} tries`);
}

// URL 路径 → 本地文件路径（目录式 URL 落 index.html）
function localPath(p) {
  let rel = p.replace(/^\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  return path.join(UP, rel);
}

// 从 HTML 里提取同源资产引用
function extractAssets(html, pagePath) {
  const found = new Set();
  const add = (u) => {
    if (!u) return;
    u = u.replace(/&#x2F;/g, '/').replace(/&amp;/g, '&');
    if (u.startsWith('https://' + 'raea.io/')) u = u.slice('https://raea.io'.length);
    else if (u.startsWith('//raea.io/')) u = u.slice('//raea.io'.length);
    if (!u.startsWith('/')) return; // 相对/外域不管（外域指官方）
    if (/\.(mp4|webm)(\?|$)/.test(u)) return; // 视频不抓
    if (u.startsWith('/cdn-cgi/l/')) return; // 邮件保护链接不是资产
    if (u.startsWith('/download/')) return; // 下载跳转链接不是资产
    found.add(u.split('#')[0]);
  };
  for (const m of html.matchAll(/(?:src|href|poster|srcset|data-src|content)\s*=\s*"([^"]+)"/g)) add(m[1]);
  for (const m of html.matchAll(/(?:src|href|poster|srcset|data-src|content)\s*=\s*'([^']+)'/g)) add(m[1]);
  // srcset 里的多候選
  const out = [];
  for (const u of found) {
    if (u.includes(',')) { for (const part of u.split(',')) { const t = part.trim().split(/\s+/)[0]; if (t.startsWith('/')) out.push(t); } }
    else out.push(u);
  }
  return out.filter((u) => {
    if (/\.(html|php)$/i.test(u)) return false;
    if (u === '/' || u.endsWith('/')) return false; // 页面链接由 sitemap 负责
    return /\.(js|css|png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|json|txt|xml|map)$/i.test(u);
  });
}

// ---------- 1. sitemap 页面清单 ----------
const sitemap = await (async () => {
  const f = path.join(DATA, 'sitemap.xml');
  if (!fs.existsSync(f)) await curlTo(ORIGIN + '/sitemap.xml', f);
  return fs.readFileSync(f, 'utf8').match(/<loc>([^<]+)<\/loc>/g).map((s) => s.replace(/<\/?loc>/g, ''));
})();
const pages = sitemap.map((u) => new URL(u).pathname);
console.log(`sitemap: ${pages.length} pages`);

// ---------- 2. 抓页面 ----------
const assetSet = new Set();
await pool(pages, async (p) => {
  const out = localPath(p);
  if (fs.existsSync(out) && fs.statSync(out).size > 0) return;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await curlTo(ORIGIN + p, out);
  const html = fs.readFileSync(out, 'utf8');
  for (const a of extractAssets(html, p)) assetSet.add(a);
});
console.log(`pages done; unique same-origin assets discovered: ${assetSet.size}`);

// ---------- 3. 抓资产 ----------
if (!pagesOnly) {
  const assets = [...assetSet];
  const manifest = [];
  await pool(assets, async (a) => {
    const out = localPath(a);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (fs.existsSync(out) && fs.statSync(out).size > 0) { manifest.push({ url: a, size: fs.statSync(out).size }); return; }
    const size = await curlTo(ORIGIN + a, out);
    manifest.push({ url: a, size });
  });
  manifest.sort((x, y) => x.url.localeCompare(y.url));
  fs.writeFileSync(path.join(DATA, 'asset-manifest.json'), JSON.stringify(manifest, null, 1));
  const totalMB = manifest.reduce((s, m) => s + m.size, 0) / 1048576;
  console.log(`assets done: ${manifest.length} files, ${totalMB.toFixed(1)} MB`);

  // CSS 里 url() 引用的资产（字体等）HTML 里看不到，补抓
  const cssAssets = new Set();
  for (const f of fs.readdirSync(path.join(UP, 'assets'))) {
    if (!f.endsWith('.css')) continue;
    const css = fs.readFileSync(path.join(UP, 'assets', f), 'utf8');
    for (const m of css.matchAll(/url\(\s*['"]?\/([^'")]+)['"]?\s*\)/g)) cssAssets.add('/' + m[1]);
  }
  const cssList = [...cssAssets];
  await pool(cssList, async (a) => {
    const out = localPath(a);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (fs.existsSync(out) && fs.statSync(out).size > 0) return;
    await curlTo(ORIGIN + a, out);
  });
  if (cssList.length) console.log(`css assets done: ${cssList.length}`);
}

// ---------- 4. 额外抓取：hero-stage 应用 + 404 页 + 邮件保护脚本 ----------
const extras = ['/hero-stage/app/', '/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js'];
{
  // hero-stage 资产从其 HTML 里发现（递归一层：入口 HTML + 预加载清单）
  const hsIndex = path.join(UP, 'hero-stage/app/index.html');
  if (!fs.existsSync(hsIndex)) {
    fs.mkdirSync(path.dirname(hsIndex), { recursive: true });
    await curlTo(ORIGIN + '/hero-stage/app/', hsIndex);
  }
  const hs = fs.readFileSync(hsIndex, 'utf8');
  for (const a of extractAssets(hs, '/hero-stage/app/')) extras.push(a);
  // hero-stage 的资产引用是 /hero-stage/app/assets/...，上面 extractAssets 已带全路径
}
if (!pagesOnly) {
  await pool([...new Set(extras)], async (a) => {
    const out = localPath(a);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (fs.existsSync(out) && fs.statSync(out).size > 0) return;
    await curlTo(ORIGIN + a, out);
  });
}

// ---------- 5. 404 页（若有；已抓则不重抓——该页内容每次请求轮换，重抓会与 TM 漂移） ----------
if (!pagesOnly) {
  const f404 = path.join(UP, '404.html');
  try {
    if (!(fs.existsSync(f404) && fs.statSync(f404).size > 0)) await curlTo(ORIGIN + '/404.html', f404);
  } catch { /* 无 404 页就算了 */ }
}

// ---------- 6. 深度资产补扫：已抓 HTML/CSS/JS 里引用的图片/字体/manifest 全部补齐 ----------
if (!pagesOnly) {
  const deep = new Set();
  const extOk = /\.(png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|webmanifest|json|csv|zip)/i;
  (function scan(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { scan(p); continue; }
      if (!/\.(html|css|js)$/.test(e.name)) continue;
      const src = fs.readFileSync(p, 'utf8');
      for (const m of src.matchAll(/`\.\/([a-zA-Z0-9/._@-]+)`/g)) deep.add('/assets/' + m[1]);
      for (const m of src.matchAll(/["'`(,]((?:https?:\/\/raea\.io)?\/[a-zA-Z0-9/._@-]+)["')`,\s]/g)) {
        let u = m[1];
        if (u.startsWith('https://raea.io')) u = u.slice('https://raea.io'.length);
        if (u.startsWith('//')) u = u.slice(1);
        if (u.startsWith('/') && !u.startsWith('//') && extOk.test(u) && !u.startsWith('/cdn-cgi/')) deep.add(u);
        // 动态 import 的相对 chunk（`./docs-xxx.js`）→ 解析为 /assets/
        if (u.startsWith('./') && extOk.test(u)) deep.add('/assets/' + u.slice(2));
      }
    }
  })(UP);
  const deepList = [...deep];
  await pool(deepList, async (a) => {
    const out = localPath(a);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (fs.existsSync(out) && fs.statSync(out).size > 0) return;
    await curlTo(ORIGIN + a, out);
  });
  console.log(`deep asset scan: ${deepList.length} refs`);
}

// ---------- 汇总 ----------
let files = 0, bytes = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name));
    else { files++; bytes += fs.statSync(path.join(dir, e.name)).size; }
  }
})(UP);
console.log(`upstream/ total: ${files} files, ${(bytes / 1048576).toFixed(1)} MB`);
