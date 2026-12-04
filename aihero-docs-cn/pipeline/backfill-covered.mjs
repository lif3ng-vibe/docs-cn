#!/usr/bin/env node
// backfill-covered.mjs — 跨页片段回填：页面上存在、全局其他表已有译文、但本页表与 chrome 都没有的串
// → 从既有表拷贝进本页表（新页与旧页共享 UI/表格片段；不补则 chrome 短键会咬碎这些英文片段）
// 用法：node pipeline/backfill-covered.mjs <list.json>   （list = 页面路径数组）
// 冲突处理：多表译文不一致时取多数派；平票优先 sandcastle/* 表（同域），并打印冲突清单供人工复核
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TR = path.join(ROOT, 'data', 'translations');

const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const pageStrings = JSON.parse(fs.readFileSync('/tmp/page-strings.json', 'utf8'));

// ---------- 装载全部表 ----------
const tables = new Map(); // rel -> Map(en -> zh)
(function load(dir, relPrefix = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    const rel = relPrefix ? `${relPrefix}/${e.name}` : e.name;
    if (e.isDirectory()) { load(full, rel); continue; }
    if (!e.name.endsWith('.json')) continue;
    const table = JSON.parse(fs.readFileSync(full, 'utf8'));
    tables.set(rel.replace(/\.json$/, ''), new Map(Object.entries(table).filter(([k, v]) => typeof v === 'string' && v.trim())));
  }
})(TR);

// ---------- 候选翻译索引：串 -> [{rel, zh}] ----------
const byString = new Map();
for (const [rel, table] of tables) {
  for (const [en, zh] of table) {
    if (!byString.has(en)) byString.set(en, []);
    byString.get(en).push({ rel, zh });
  }
}

// 裸短词键（无空白、无标点/数字、<12 字符）不从其他表盲目复制——它们是子串炸弹
// （as→设为 会咬 base/case/task；When→咬 When set…），这类键交由各页 spec 人工判定
function isBareShortWord(en) {
  return en.length < 12 && !/\s/.test(en) && !/[^\w]/.test(en);
}

function pickTranslation(en, selfRel) {
  const cands = (byString.get(en) || []).filter(c => c.rel !== selfRel && c.rel !== '_chrome');
  if (!cands.length) return null;
  const counts = new Map();
  for (const c of cands) counts.set(c.zh, (counts.get(c.zh) || 0) + 1);
  const max = Math.max(...counts.values());
  const top = [...counts.entries()].filter(([, n]) => n === max).map(([z]) => z);
  let zh = top[0];
  if (top.length > 1) {
    const sandFirst = cands.filter(c => top.includes(c.zh)).sort((a, b) =>
      (a.rel.startsWith('sandcastle/') ? 0 : 1) - (b.rel.startsWith('sandcastle/') ? 0 : 1));
    zh = sandFirst[0].zh;
    console.error(`  ⚠ 冲突 ${JSON.stringify(en.slice(0, 50))}: ${top.length} 种译文，取 ${JSON.stringify(zh.slice(0, 30))}`);
  }
  return zh;
}

let total = 0;
for (const page of list) {
  const key = page === '' ? '_home' : page;
  const rel = `${key}.json`;
  const dest = path.join(TR, rel);
  const table = new Map(Object.entries(fs.existsSync(dest) ? JSON.parse(fs.readFileSync(dest, 'utf8')) : {}));
  const chrome = tables.get('_chrome') || new Map();
  const onPage = pageStrings[page] || [];
  let added = 0;
  for (const en of onPage) {
    if (table.has(en) || chrome.has(en)) continue;
    if (isBareShortWord(en)) continue;
    const zh = pickTranslation(en, key);
    if (zh) { table.set(en, zh); added++; }
  }
  if (added) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, JSON.stringify(Object.fromEntries(table), null, 1) + '\n');
  }
  total += added;
  console.log(`${key}: +${added} (total ${table.size})`);
}
console.log(`backfill done: +${total}`);
