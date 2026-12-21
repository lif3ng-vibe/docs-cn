#!/usr/bin/env node
// sync-diff.mjs — 增量同步抽串比对（清单限定）：staging 新页抽串 ↔ data/strings 旧串 diff → 翻译工作清单
// 用法：node pipeline/sync-diff.mjs <list.json> [out.json]
// 只处理 list 内页面：data/strings/<page>.json 刷新为最新英文串；list 外页面一律不碰
// 抽取分 DOM 可见文本（extract.mjs 口径）与 flight 子串两层分别 diff——上游新版构建的
// flight 序列化噪音 / 客户端渲染层变化得以与真实可见内容变化区分开
// 产物：data/sync-worklist.json = { page: { addedDom, addedFlight, addedAttrs, addedMeta, gone, need… } }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import * as cheerio from 'cheerio';

const pexec = promisify(execFile);
// 旧串权威来源 = git HEAD（工作树可能已被上一轮刷新，重入稳定）
async function loadOldStrings(rel) {
  try {
    const { stdout } = await pexec('git', ['show', `HEAD:./${rel}`], { cwd: ROOT, maxBuffer: 16 * 1024 * 1024 });
    return JSON.parse(stdout);
  } catch { return { texts: [], attrs: [], meta: [] }; }
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STAGING = path.join(ROOT, 'data', 'sync-staging');
const STRINGS = path.join(ROOT, 'data', 'strings');
const TR = path.join(ROOT, 'data', 'translations');

const args = process.argv.slice(2);
const listFile = args[0];
const outFile = args[1] || path.join(ROOT, 'data', 'sync-worklist.json');
if (!listFile) { console.error('usage: node pipeline/sync-diff.mjs <list.json> [out.json]'); process.exit(2); }
const pages = JSON.parse(fs.readFileSync(listFile, 'utf8'));

// ---------- 抽取（与 extract.mjs 同逻辑，另分出 flight 子串层；读取路径为任意文件） ----------
const PROTECTED = 'script, style, code, pre, textarea, template, svg';
function hasLatin(s) { return /[a-zA-Z]/.test(s); }

function extractFile(file) {
  const html = fs.readFileSync(file, 'utf8');
  const $ = cheerio.load(html);
  const texts = new Set();      // DOM 可见文本
  const flight = new Set();     // flight 子串
  const attrs = new Set();
  const metas = new Set();

  const title = $('title').first().text().trim();
  if (title) metas.add(title);
  for (const sel of [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:site_name"]',
    'meta[name="twitter:title"]',
    'meta[name="twitter:description"]',
  ]) {
    const v = $(sel).attr('content');
    if (v && v.trim() && hasLatin(v)) metas.add(v.trim());
  }

  $(PROTECTED).each((_, el) => { $(el).remove(); });
  const walkText = (node) => {
    for (const child of node.children ?? []) {
      if (child.type === 'text') {
        const t = child.data.replace(/\s+/g, ' ').trim();
        if (t.length >= 2 && hasLatin(t)) texts.add(t);
      } else if (child.type === 'tag') {
        walkText(child);
      }
    }
  };
  const bodyNode = $('body')[0];
  if (bodyNode) walkText(bodyNode);

  for (const el of $('body [title], body [aria-label], body [alt], body [placeholder]')) {
    for (const a of ['title', 'aria-label', 'alt', 'placeholder']) {
      const v = $(el).attr(a);
      if (v && v.trim() && hasLatin(v)) attrs.add(v.trim());
    }
  }

  const FLIGHT_RX = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  const CHILD_RX = /"(?:children|title|label|description|text)":"((?:[^"\\]|\\.)*)"/g;
  for (const m of html.matchAll(FLIGHT_RX)) {
    let seg;
    try { seg = JSON.parse('"' + m[1] + '"'); } catch { continue; }
    if (seg.length > 20000) continue;
    for (const c of seg.matchAll(CHILD_RX)) {
      let s;
      try { s = JSON.parse('"' + c[1] + '"'); } catch { continue; }
      const t = s.replace(/\s+/g, ' ').trim();
      if (t.length >= 2 && t.length <= 600 && hasLatin(t) && !/^[$/{}[\]<>]/.test(t)) flight.add(t);
    }
  }
  return { texts: [...texts], flight: [...flight], attrs: [...attrs], meta: [...metas] };
}

// ---------- 译文覆盖判定（chrome + 各页表） ----------
const covered = new Set();
(function loadTables(dir, relPrefix = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    const rel = relPrefix ? `${relPrefix}/${e.name}` : e.name;
    if (e.isDirectory()) { loadTables(full, rel); continue; }
    if (!e.name.endsWith('.json')) continue;
    const table = JSON.parse(fs.readFileSync(full, 'utf8'));
    for (const [en, zh] of Object.entries(table)) {
      if (typeof zh === 'string' && zh.trim()) covered.add(en);
    }
  }
})(TR);

// ---------- diff（仅 list 内页面） ----------
const stats = JSON.parse(fs.readFileSync(path.join(STRINGS, '_stats.json'), 'utf8'));
const worklist = {};
for (const p of pages) {
  const key = p === '' ? '_home' : p;
  const src = path.join(STAGING, p === '' ? 'index.html' : `${p}/index.html`);
  const fresh = extractFile(src);
  const union = [...new Set([...fresh.texts, ...fresh.flight])];
  const old = await loadOldStrings(path.relative(ROOT, path.join(STRINGS, `${key}.json`)));
  const oldSet = new Set(old.texts);
  const addedAll = union.filter(t => !oldSet.has(t));
  const addedDom = addedAll.filter(t => fresh.texts.includes(t));
  const addedFlight = addedAll.filter(t => !fresh.texts.includes(t));
  const addedAttrs = fresh.attrs.filter(t => !old.attrs.includes(t));
  const addedMeta = fresh.meta.filter(t => !old.meta.includes(t));
  const gone = old.texts.filter(t => !union.includes(t));
  const need = addedAll.filter(t => !covered.has(t));
  const needDom = addedDom.filter(t => !covered.has(t));
  const needAttrs = addedAttrs.filter(t => !covered.has(t));
  const needMeta = addedMeta.filter(t => !covered.has(t));

  // strings 文件刷新为最新英文串（union，保持 extract.mjs 文件格式；flight 层另存参考字段）
  const outPath = path.join(STRINGS, `${key}.json`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ texts: union, flightTexts: fresh.flight, attrs: fresh.attrs, meta: fresh.meta }, null, 1));
  stats[key] = { texts: union.length, attrs: fresh.attrs.length, meta: fresh.meta.length };

  worklist[p || '(home)'] = {
    addedDom, addedFlight, addedAttrs, addedMeta, gone,
    need, needDom, needAttrs, needMeta,
  };
  console.log(`  ${p || '(home)'}: +dom=${addedDom.length} +flight=${addedFlight.length} need=${need.length}(dom=${needDom.length}) gone=${gone.length}`);
}
fs.writeFileSync(outFile, JSON.stringify(worklist, null, 1));
fs.writeFileSync(path.join(STRINGS, '_stats.json'), JSON.stringify(stats, null, 2));
const tD = Object.values(worklist).reduce((s, w) => s + w.needDom.length, 0);
const tF = Object.values(worklist).reduce((s, w) => s + w.need.length - w.needDom.length, 0);
console.log(`sync-diff done: ${pages.length} pages, need dom=${tD} flight=${tF} → ${outFile}`);
