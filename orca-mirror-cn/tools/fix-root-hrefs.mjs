#!/usr/bin/env node
/**
 * 裸根 href 补丁：href="/" → href="/docs-cn/orca-mirror/"（含 payload 转义形态）。
 *   node tools/fix-root-hrefs.mjs
 * 仅 .html；chunk .js 不动（"/" 在 chunk 里另有语义）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(HERE, 'site');
const BASE = '/docs-cn/orca-mirror';
const BS = '\\';
let files = 0, n = 0;
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    if (!p.endsWith('.html')) continue;
    const before = fs.readFileSync(p, 'utf8');
    let t = before;
    for (const k of [0, 1, 2]) {
      const q = BS.repeat(k) + '"';
      const needle = `href=${q}/${q}`;
      t = t.split(needle).join(`href=${q}${BASE}/${q}`);
    }
    if (t !== before) { fs.writeFileSync(p, t); n += 1; files++; }
  }
})(SITE);
console.log(`fix-root-hrefs: ${files} files patched`);
