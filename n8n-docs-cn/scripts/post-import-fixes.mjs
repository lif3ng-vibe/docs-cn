#!/usr/bin/env node
// 导入后修复（幂等，可重复运行；import-n8n.mjs 末尾自动调用）：
//  1. raw HTML 属性里的 GitBook CDN 图（href/src/srcset）→ 本地 /img/<name>
//     （markdown 形式 ](CDN) 已在导入时改写；此处兜底卡片/嵌入 HTML 的引用）
//     本地名按 sanitizeImgName 同款规则从 CDN URL 反推（b64url(pathname) 尾 10 位 + 清洗文件名）
//  2. GitBook 图标 token `<i class="fa-…">:x:</i>` → 移除（GitBook 图标字体不随镜像分发，留着只显示字面量）
//  3. 非 .md 的 docs.n8n.io 内链 → 解析为镜像内路径（精确 / readme landing / 同名子页），解析失败留原站外链
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const docsDir = join(root, 'src', 'content', 'docs');
const imgDir = join(root, 'public', 'img');
const imgFiles = new Set(existsSync(imgDir) ? readdirSync(imgDir) : []);

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

// ---------- 页面集合（fsPath 归一后的站点路径） ----------
const fsPath = (p) => p.split('/').map((seg) => seg.replaceAll('.', '-')).join('/');
const pages = new Set();
for (const f of walk(docsDir)) {
  if (!f.endsWith('.md')) continue;
  const rel = relative(docsDir, f).replace(/\.md$/, '');
  pages.add(rel === 'index' ? '' : rel);
}
function resolvePage(x) {
  const p = x.replace(/^\/|\/$/g, '');
  if (pages.has(p)) return `/${fsPath(p)}/`;
  if (p === '') return '/';
  if (pages.has(`${p}/readme`)) return `/${fsPath(`${p}/readme`)}/`;
  const base = p.split('/').pop();
  if (base && pages.has(`${p}/${base}`)) return `/${fsPath(`${p}/${base}`)}/`;
  return null;
}

// ---------- CDN URL → 本地名（与 import-n8n.mjs sanitizeImgName 同规则） ----------
function nameFor(url) {
  const u = new URL(url);
  const h = Buffer.from(u.pathname).toString('base64url').slice(-10);
  let base = decodeURIComponent(u.pathname).split('/').pop() || 'image';
  base = base.replace(/\?.*$/, '');
  if (!/\.[a-z0-9]{2,5}$/i.test(base)) base += '.png';
  return `${h}-${base.toLowerCase().replace(/[^a-z0-9._-]/g, '-')}`;
}

// 先扫一遍收集 HTML 属性里的 CDN 图 URL（围栏外），缺本地文件的补下载
const pending = new Map(); // name -> url
{
  let inFence = false;
  for (const f of walk(docsDir)) {
    if (!f.endsWith('.md')) continue;
    for (const line of readFileSync(f, 'utf8').split('\n')) {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) continue;
      for (const m of line.matchAll(/\s(?:src|srcset|href)="(https:\/\/[^"]*gitbook[^"]*)"/gi)) {
        let u;
        try {
          u = new URL(m[1]);
        } catch {
          continue;
        }
        if (!/gitbook/i.test(u.host)) continue;
        if (/~gitbook/.test(u.host)) continue;
        const name = nameFor(m[1]);
        if (!imgFiles.has(name)) pending.set(name, m[1]);
      }
    }
  }
}
if (pending.size) {
  console.log(`补下载 HTML 属性 CDN 图: ${pending.size} 张`);
  const queue = [...pending.entries()];
  let done = 0;
  let fail = 0;
  async function worker() {
    while (queue.length) {
      const [name, url] = queue.shift();
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 100) throw new Error('too small');
        writeFileSync(join(imgDir, name), buf);
        imgFiles.add(name);
        done++;
      } catch (e) {
        fail++;
        if (fail <= 5) console.error(`  下载失败 ${url.slice(0, 90)} → ${e.message}`);
      }
    }
  }
  mkdirSync(imgDir, { recursive: true });
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log(`  补下载完成 ${done}${fail ? `，失败 ${fail}` : ''}`);
}

function cdnToLocal(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!/gitbook/i.test(u.host) || /~gitbook/.test(u.host)) return null;
  const name = nameFor(url);
  return imgFiles.has(name) ? `/img/${name}` : null;
}

const report = { img: 0, imgMiss: 0, icons: 0, links: 0, linkMiss: 0 };
const missSamples = new Set();

for (const f of walk(docsDir)) {
  if (!f.endsWith('.md')) continue;
  const src = readFileSync(f, 'utf8');
  const lines = src.split('\n');
  let inFence = false;
  let changed = 0;
  const out = lines.map((line) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) return line;
    let l = line;
    // 2. 图标 token
    l = l.replace(/<i class="fa-[a-z0-9-]+">:[a-z0-9-]+:<\/i>/g, () => {
      report.icons++;
      changed++;
      return '';
    });
    // 1. HTML 属性 CDN 图
    l = l.replace(/\s(src|srcset|href)="(https:\/\/[^"]*gitbook[^"]*)"/gi, (all, attr, url) => {
      const local = cdnToLocal(url);
      if (!local) {
        report.imgMiss++;
        missSamples.add(url.slice(0, 110));
        return all;
      }
      report.img++;
      changed++;
      return ` ${attr}="${local}"`;
    });
    // 3. 非 .md 内链（在行内代码外）
    const parts = l.split(/(`[^`]*`)/);
    l = parts
      .map((seg, i) => {
        if (i % 2 === 1) return seg;
        return seg.replace(/\]\(https:\/\/docs\.n8n\.io\/([^)\s]*?)(#[^)\s]*)?\)/g, (all, path, anchor) => {
          if (/\.md$/.test(path)) return all; // .md 形式导入时已处理；残留即索引外页面
          const target = resolvePage(path);
          if (!target) {
            report.linkMiss++;
            missSamples.add(`link ${path}`);
            return all;
          }
          report.links++;
          changed++;
          return `](${target}${anchor || ''})`;
        });
      })
      .join('');
    return l;
  });
  if (changed > 0) writeFileSync(f, out.join('\n'));
}

console.log(`post-import-fixes: HTML CDN 图本地化 ${report.img}${report.imgMiss ? `（未命中 ${report.imgMiss}）` : ''}，图标清除 ${report.icons}，非 .md 内链改写 ${report.links}${report.linkMiss ? `（留外链 ${report.linkMiss}）` : ''}`);
if (missSamples.size) console.log('  未命中样例:', [...missSamples].slice(0, 5).join(' | '));
