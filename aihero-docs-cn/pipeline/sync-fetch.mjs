#!/usr/bin/env node
// sync-fetch.mjs — 增量同步抓取：上游最新 HTML 存 data/sync-staging/（不碰 site/），补抓缺失资产
// 用法：node pipeline/sync-fetch.mjs <list.json> [--assets]
//   list.json = 页面相对路径数组（'' = 首页）
// 资产落 site/（只增不改：existsSync 跳过，既有页引用的旧 chunk 不受影响）
// 产物：data/sync-fetch-report.json
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pexec = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const STAGING = path.join(ROOT, 'data', 'sync-staging');
const DATA = path.join(ROOT, 'data');
const ORIGIN = 'https://www.aihero.dev';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
const CONCURRENCY = 3; // 全程并发 ≤3（与 download.mjs 同口径）

const args = process.argv.slice(2);
const listFile = args.find(a => !a.startsWith('--'));
const doAssets = args.includes('--assets');
if (!listFile) { console.error('usage: node pipeline/sync-fetch.mjs <list.json> [--assets]'); process.exit(2); }
const pages = JSON.parse(fs.readFileSync(listFile, 'utf8'));
fs.mkdirSync(STAGING, { recursive: true });

async function pool(items, worker, concurrency = CONCURRENCY) {
  const queue = [...items];
  const runners = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const item = queue.shift();
      try { await worker(item); } catch (e) { console.error(`  ! ${item}: ${e.message.split('\n')[0]}`); }
    }
  });
  await Promise.all(runners);
}

async function curlTo(url, outFile, attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    try {
      await pexec('curl', ['-sL', '--max-time', '90', '-A', UA, '-o', outFile, url], { maxBuffer: 64 * 1024 * 1024 });
      const size = fs.existsSync(outFile) ? fs.statSync(outFile).size : 0;
      if (size > 0) return size;
    } catch { /* retry */ }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  throw new Error(`download failed after ${attempts} tries`);
}

function sanity(html, page) {
  if (!/<title[> ]/.test(html)) throw new Error('no <title> — suspicious');
  if (/lang="zh-CN"/.test(html)) throw new Error('upstream returned zh-CN?!');
  if (!/self\.__next_f/.test(html) && page !== '') console.error(`  ⚠ ${page}: no flight payload`);
}

// ---------- 1. 页面 → staging ----------
const report = { ok: [], fail: [] };
await pool(pages, async (p) => {
  const rel = p === '' ? 'index.html' : path.join(p, 'index.html');
  const out = path.join(STAGING, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const size = await curlTo(`${ORIGIN}/${p}`, out);
  const html = fs.readFileSync(out, 'utf8');
  sanity(html, p);
  if (size < 5000) throw new Error(`suspiciously small (${size}b): /${p}`);
  report.ok.push(p);
  console.log(`  page /${p} (${size}b)`);
});
console.log(`pages ok=${report.ok.length} fail=${report.fail.length}`);
fs.writeFileSync(path.join(DATA, 'sync-fetch-report.json'), JSON.stringify(report, null, 1));
if (report.ok.length !== pages.length) {
  console.error('some pages failed — see data/sync-fetch-report.json');
  process.exit(1);
}

// ---------- 2. 补抓缺失资产（staging 页新引用的 chunk/图片等） ----------
if (doAssets) {
  const ASSET_RE = /(?:href|src|imagesrcset|srcset|content)="(\/[^"]*)"/g;
  const assets = new Set();
  function addAsset(u) {
    if (!u.startsWith('/')) return;
    if (u.startsWith('/api/') || u.startsWith('/mcp') || u.startsWith('/oauth')) return;
    if (/\.(html?|md|xml|txt|webmanifest)$/i.test(u) && !u.startsWith('/_next/')) return;
    const clean = u.split('#')[0].split('?')[0];
    // 无扩展名且非 _next → 是页面链接（如 /sandcastle/cli、/training-partners），不是静态资产
    if (!u.startsWith('/_next/') && !/\.[a-zA-Z0-9]+$/.test(clean)) return;
    assets.add(u.split('#')[0]);
  }
  for (const p of pages) {
    const rel = p === '' ? 'index.html' : path.join(p, 'index.html');
    const html = fs.readFileSync(path.join(STAGING, rel), 'utf8');
    for (const m of html.matchAll(ASSET_RE)) {
      for (const part of m[1].split(',')) {
        const u = part.trim().split(/\s+/)[0];
        addAsset(u);
        if (u.startsWith('/_next/image?')) {
          try {
            const q = new URLSearchParams(u.split('?')[1]);
            const orig = q.get('url');
            if (orig && orig.startsWith('/')) addAsset(orig);
          } catch { /* ignore */ }
        }
      }
    }
  }
  console.log(`assets referenced by staging pages: ${assets.size}`);
  const missing = [...assets].filter(u => !fs.existsSync(path.join(SITE, decodeURIComponent(u.split('?')[0]))));
  console.log(`missing in site/: ${missing.length}`);
  let done = 0;
  await pool(missing, async (u) => {
    const rel = decodeURIComponent(u.split('?')[0]);
    const out = path.join(SITE, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await curlTo(`${ORIGIN}${u}`, out);
    done++;
    if (done % 25 === 0) console.log(`  assets ${done}/${missing.length}`);
  });
  console.log(`assets fetched: ${done}/${missing.length}`);
}
console.log('sync-fetch complete');
