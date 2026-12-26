#!/usr/bin/env node
/**
 * Next.js 懒加载 chunk 闭包：turbopack chunk 里用 `static/chunks/xxx.js`
 * 相对引用（相对所在树 /_next 或 /docs-static/_next）。
 * 逐树扫描文本引用 → 对照 origin 抓缺件 → 反复至不动点。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://orca.dev';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');

const TREES = [
  { dir: path.join(ROOT, '_next'), base: '/_next' },
  { dir: path.join(ROOT, 'docs-static', '_next'), base: '/docs-static/_next' },
];

const RE = /static\/(?:chunks|media)\/[A-Za-z0-9._%-]+\.(?:css|js|woff2?)/g;
// CSS chunk 内的相对资源引用：url(../media/...woff2)、url(../chunks/...)
const RE_CSS_REL = /\.\.\/((?:media|chunks|js)\/[A-Za-z0-9._%-]+\.(?:css|js|woff2?))/g;

async function fetchIt(p) {
  const res = await fetch(ORIGIN + p, { headers: { 'User-Agent': 'Mozilla/5.0 Chrome/131' }, redirect: 'manual' });
  if (!res.ok) throw new Error(`${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

let round = 0;
let total = 0;
for (const tree of TREES) {
  if (!fs.existsSync(tree.dir)) continue;
  let fetchedInTree = 0;
  let changed = true;
  while (changed) {
    changed = false;
    round++;
    const refs = new Set();
    (function walk(d) {
      for (const f of fs.readdirSync(d)) {
        const p = path.join(d, f);
        if (fs.statSync(p).isDirectory()) walk(p);
        else if (/\.(js|css|json|html)$/i.test(f)) {
          for (const m of fs.readFileSync(p, 'utf8').matchAll(RE)) refs.add(m[0]);
          for (const m of fs.readFileSync(p, 'utf8').matchAll(RE_CSS_REL)) refs.add('static/' + m[1]);
        }
      }
    })(tree.dir);
    for (const rel of refs) {
      const dest = path.join(tree.dir, rel);
      if (fs.existsSync(dest)) continue;
      try {
        const body = await fetchIt(tree.base + '/' + rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, body);
        total++; fetchedInTree++;
        changed = true; // 新文件可能再引用更深的 chunk
      } catch (err) {
        console.log(`FETCH-FAIL ${tree.base}/${rel}: ${err.message}`);
      }
      await new Promise((r) => setTimeout(r, 30));
    }
  }
  console.log(`${tree.base}: +${fetchedInTree} files (rounds=${round})`);
}
console.log(`closure done: +${total} total`);
