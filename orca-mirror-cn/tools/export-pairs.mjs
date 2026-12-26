#!/usr/bin/env node
/**
 * 可见区对子导出器：git 基线 vs 当前文件的可见区 diff 节点对 + 属性对。
 *   node tools/export-pairs.mjs <page...>      # page = 相对 site/
 * 输出 /tmp/orca-pairs/<rel>.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = path.dirname(HERE);
const BASE_REF = process.env.PAYLOAD_BASE_REF || 'a7dba4da3';

function textNodes(html) {
  let t = html.replace(/<(script|style|pre|code)[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, '\u0001');
  return t.split('\u0001').map(s => s.trim()).filter(Boolean)
    .map(s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—'));
}
function attrValues(html) {
  const vis = html.replace(/<script[\s\S]*?<\/script>/gi, '<S/>');
  return [...vis.matchAll(/\s(?:content|alt|aria-label|placeholder|title)="([^"]*)"/g)].map(m => m[1]).filter(v => v && /[A-Za-z]/.test(v));
}

for (const rel of process.argv.slice(2)) {
  const gitP = `orca-mirror-cn/site/${rel}`;
  const file = path.join(PROJECT, gitP);
  let base;
  try { base = execFileSync('git', ['-C', PROJECT, 'show', `${BASE_REF}:${gitP}`], { maxBuffer: 1 << 28 }).toString(); }
  catch { console.log(`no-base ${rel}`); continue; }
  const cur = fs.readFileSync(file, 'utf8');
  const a = textNodes(base), b = textNodes(cur);
  const pairs = [];
  if (a.length === b.length) {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && !/[一-鿿]/.test(a[i])) pairs.push([a[i], b[i]]);
  }
  const av = [attrValues(base), attrValues(cur)];
  if (av[0].length === av[1].length) {
    for (let i = 0; i < av[0].length; i++) if (av[0][i] !== av[1][i] && !/[一-鿿]/.test(av[0][i])) pairs.push([av[0][i], av[1][i]]);
  }
  const out = `/tmp/orca-pairs/${rel}.json`;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(pairs));
  console.log(`${rel}: ${pairs.length} pairs`);
}
