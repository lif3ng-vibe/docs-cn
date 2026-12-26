#!/usr/bin/env node
/**
 * 全站静态资产审计：扫描镜像所有文本文件里的站内资产引用（/_next、/docs-static、
 * /logos、/testimonials、/bots 等），报告磁盘缺失 + 一并抓回
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://orca.dev';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const RE = /\/(?:_next|docs-static|logos|testimonials|bots\/mascots)\/[A-Za-z0-9._@/%-]+\.(?:webp|png|jpe?g|svg|css|js|json|woff2?|md|txt|webmanifest|ico)/g;

const refs = new Map();
function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(html|js|json|css|xml|txt)$/i.test(f)) continue;
    const t = fs.readFileSync(p, 'utf8');
    const rel = path.relative(ROOT, p).split(path.sep).join('/');
    for (const m of t.matchAll(RE)) {
      const ref = m[0].split('?')[0];
      if (!refs.has(ref)) refs.set(ref, new Set());
      refs.get(ref).add(rel);
    }
  }
}
walk(ROOT);

async function fetchIt(p) {
  const res = await fetch(ORIGIN + p, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 Chrome/131' } });
  if (!res.ok) throw new Error(`${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

let missing = 0;
for (const [ref, srcs] of [...refs].sort()) {
  if (fs.existsSync(path.join(ROOT, ref.slice(1)))) continue;
  missing++;
  console.log(`MISSING ${ref}  ←  ${[...srcs].slice(0, 3).join(', ')}${srcs.size > 3 ? ` (+${srcs.size - 3})` : ''}`);
  try {
    const body = await fetchIt(ref);
    const dest = path.join(ROOT, ref.slice(1));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);
    console.log(`  FETCHED (${body.length}B)`);
  } catch (err) {
    console.log(`  FETCH-FAIL ${err.message}`);
  }
  await new Promise((r) => setTimeout(r, 40));
}
console.log(`\ntotal refs: ${refs.size}, missing: ${missing}`);
