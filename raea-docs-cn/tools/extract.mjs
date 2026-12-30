// extract.mjs — 从 upstream/ 的英文 HTML 里抽取可翻译单元（TM 底稿）
// 用法：node tools/extract.mjs
// 产物：
//   data/tm/<page>.json       每页有序翻译单元（entries: blocks + attrs，带占位符原文）
//   data/tm-unique.json       全局唯一字符串表 [{h, t, src, n, attr?}]（翻译分片底稿）
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { protect, segmentsOf, blocksOf, blockText, translatable } from './lib-seg.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UP = path.join(ROOT, 'upstream');
const DATA = path.join(ROOT, 'data');
const TM = path.join(DATA, 'tm');
fs.mkdirSync(TM, { recursive: true });

const ATTR_NAMES = ['title', 'alt', 'aria-label', 'aria-description', 'placeholder'];
const META_CONTENT = new Set(['description', 'og:title', 'og:description', 'og:site_name', 'og:image:alt', 'twitter:title', 'twitter:description', 'twitter:image:alt']);

function extractAttrs(masked) {
  const out = [];
  for (const m of masked.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^<>]*?))?>/g)) {
    const tag = m[1].toLowerCase();
    const attrs = m[2] || '';
    const grab = (name, isMeta) => {
      const mm = attrs.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'));
      if (mm && mm[1].trim()) out.push({ attr: isMeta ? 'meta-content' : name, filter: isMeta ? name : undefined, value: mm[1] });
    };
    for (const a of ATTR_NAMES) grab(a, false);
    if (tag === 'meta') {
      const nameM = attrs.match(/(?:name|property)\s*=\s*"([^"]*)"/i);
      if (nameM && META_CONTENT.has(nameM[1].toLowerCase())) grab('content', true);
    }
  }
  return out;
}

// ---------- 主流程 ----------
const pages = [];
(function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(p, r);
    else if (e.name.endsWith('.html')) pages.push(r);
  }
})(UP, '');
pages.sort();

const unique = new Map(); // hash → {t, src, n, attr?}
let totalUnits = 0, totalAttrs = 0;

for (const rel of pages) {
  const html = fs.readFileSync(path.join(UP, rel), 'utf8');
  const { out: masked, saved } = protect(html);
  const blocks = blocksOf(segmentsOf(masked));

  const entries = [];
  let idx = 0;
  for (const b of blocks) {
    if (!translatable(b)) continue;
    const ph = b.filter((p) => p.t === 'ph').map((p) => p.v);
    entries.push({ i: idx++, kind: 'b', text: blockText(b), ph });
    const h = crypto.createHash('sha1').update(blockText(b)).digest('hex').slice(0, 12);
    const u = unique.get(h);
    if (u) u.n++;
    else unique.set(h, { t: blockText(b), src: rel, n: 1 });
  }

  for (const a of extractAttrs(masked)) {
    entries.push({ i: idx++, kind: 'a', attr: a.attr, filter: a.filter, text: a.value });
    const h = crypto.createHash('sha1').update('a:' + a.value).digest('hex').slice(0, 12);
    const u = unique.get(h);
    if (u) u.n++;
    else unique.set(h, { t: a.value, src: rel, n: 1, attr: true });
    totalAttrs++;
  }

  fs.writeFileSync(path.join(TM, rel.replace(/\/+/g, '__').replace(/\.html$/, '.json')), JSON.stringify({ file: rel, saved, entries }));
  totalUnits += entries.length;
}

const uniqArr = [...unique.entries()].map(([h, v]) => ({ h, ...v }));
fs.writeFileSync(path.join(DATA, 'tm-unique.json'), JSON.stringify(uniqArr, null, 1));
console.log(`pages: ${pages.length}`);
console.log(`per-page units: ${totalUnits} (attrs ${totalAttrs})`);
console.log(`unique strings: ${uniqArr.length}`);
const chars = uniqArr.reduce((s, u) => s + u.t.length, 0);
console.log(`unique chars: ${chars} (~${Math.round(chars / 3.5)} en tokens)`);
