// 抓 contextmode.ai 英文底稿 → site/（幂等：已存在且非空的文件跳过）
// 站点是服务端渲染的手写静态站：无框架、正文直接在 HTML 里。
// 布局：页面 <path> → site/<path>/index.html（目录式，GH Pages 原生支持无后缀 URL）。
// 同站附带：每页 .md 副本（llms.txt 约定，机器面向，随站镜像不翻译）、
// llms.txt / llms-full.txt / robots.txt / sitemap.xml / og 图 / favicon / styles / js。
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, dirname as dd } from 'node:path';

const BASE = 'https://contextmode.ai';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, 'site');

const saved = { page: 0, asset: 0, skip: 0 };
const fails = [];

async function save(rel, bytes) {
  const dest = join(SITE, rel);
  if (existsSync(dest)) {
    try { if ((await stat(dest)).size > 0) { saved.skip++; return; } } catch {}
  }
  await mkdir(dd(dest), { recursive: true });
  await writeFile(dest, bytes);
}

async function fetchBin(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      if (res.status === 429) { await new Promise(r => setTimeout(r, 3000 * (i + 1))); continue; }
      throw new Error(`${res.status}`);
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise(r => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

function pageRel(pathname) {
  let p = pathname.replace(/^\/+/, '');
  if (p === '') return 'index.html';
  return `${p}/index.html`;
}

// 从 HTML 收集本站资源引用（含 .md 副本链接）
function collectRefs(html) {
  const out = new Set();
  const add = (v) => {
    if (!v) return;
    for (const part of v.split(',')) { // srcset 可以逗号分项
      const u = part.trim().split(/\s+/)[0].split('?')[0].split('#')[0];
      if (!u || /^(https?:|\/\/|#|mailto:|tel:|data:)/.test(u)) continue;
      if (!u.startsWith('/')) continue;
      out.add(u);
    }
  };
  for (const m of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) add(m[1]);
  for (const m of html.matchAll(/<meta (?:property|name)="(?:og:image|og:url|twitter:image)" content="([^"]+)"/g)) {
    const u = m[1];
    if (u.startsWith('/')) out.add(u);
  }
  return out;
}

// 1. sitemap → 页面清单（含 og 图）
const smXml = (await fetchBin(`${BASE}/sitemap.xml`)).toString('utf8');
const pages = [...smXml.matchAll(/<url><loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const ogImgs = [...smXml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m => new URL(m[1]).pathname);
console.log(`sitemap: ${pages.length} pages, ${ogImgs.length} og images`);

// 2. 逐页抓 HTML，边抓边收集资源引用
const refs = new Set();
for (const p of pages) {
  const rel = pageRel(p);
  try {
    const b = await fetchBin(BASE + p);
    await save(rel, b);
    saved.page++;
    for (const r of collectRefs(b.toString('utf8'))) refs.add(r);
  } catch (e) { fails.push(`PAGE ${p} ${e.message}`); }
  if (saved.page % 20 === 0) console.log(`  …${saved.page} pages`);
  await new Promise(r => setTimeout(r, 120)); // 温和限速
}
console.log(`pages: ${saved.page} ok`);

// 3. og 图 + 根级固定文件
for (const p of ogImgs) refs.add(p);
for (const p of ['/llms.txt', '/llms-full.txt', '/robots.txt', '/sitemap.xml']) refs.add(p);

// 4. 资源与附属文件：工作清单循环（新发现的引用本轮内继续取，直到收敛）
const done = new Set();
let queue = [...refs].sort();
while (queue.length) {
  const next = [];
  for (const r of queue) {
    if (done.has(r)) continue;
    done.add(r);
    const bare = r.split('?')[0];
    const last = bare.split('/').filter(Boolean).pop() || '';
    const isPage = !last.includes('.');
    const rel = isPage ? pageRel(bare) : bare.replace(/^\/+/, '');
    try {
      const b = await fetchBin(BASE + r);
      await save(rel, b);
      saved.asset++;
      if (isPage) for (const q of collectRefs(b.toString('utf8'))) if (!done.has(q)) next.push(q);
      // CSS 内部引用跟进（本站 CSS 无 url()，防御性支持）
      if (bare.endsWith('.css')) {
        const css = b.toString('utf8');
        for (const m of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
          const u = m[2];
          if (u.startsWith('/') && !u.startsWith('//')) {
            const rb = await fetchBin(BASE + u);
            await save(u.replace(/^\/+/, ''), rb);
            saved.asset++;
          }
        }
      }
    } catch (e) { fails.push(`ASSET ${r} ${e.message}`); }
    await new Promise(r => setTimeout(r, 60));
  }
  queue = [...new Set(next)].sort();
  if (queue.length) console.log(`  +${queue.length} newly discovered refs`);
}
console.log(`assets+aux: ${saved.asset} (skipped existing: ${saved.skip})`);
if (fails.length) { console.log('FAILS:'); for (const f of fails) console.log(' ', f); process.exit(1); }
console.log('DONE');
