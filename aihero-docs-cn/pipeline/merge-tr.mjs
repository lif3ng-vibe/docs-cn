#!/usr/bin/env node
// merge-tr.cjs — 把翻译 spec（{英文串前缀: 中文}）合并进 data/translations/<page>.json
// 前缀 → 工作清单 need 串精确匹配（必须唯一命中），杜绝手抄长 key 的错漏
// 用法：node pipeline/merge-tr.cjs <spec.json> [page2.json ...]
//   spec.json = { "pagePath 或 _chrome": { "英文前缀…": "中文", ... }, ... }
//   目标文件已存在的键不覆盖（除非 spec 值与现值不同——以 spec 为准并报告）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TR = path.join(ROOT, 'data', 'translations');
const wl = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'sync-worklist.json'), 'utf8'));

// 全部 need 串池（page → 字符串列表）
const pool = new Map();
for (const [p, w] of Object.entries(wl)) {
  pool.set(p === '(home)' ? '' : p, [...w.need, ...w.needAttrs, ...w.needMeta]);
}

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
// 页面全串池（staging 抽取，供家具类非 need 串的精确匹配）
let pageStrings = new Map();
if (fs.existsSync('/tmp/page-strings.json')) {
  const ps = JSON.parse(fs.readFileSync('/tmp/page-strings.json', 'utf8'));
  pageStrings = new Map(Object.entries(ps));
}
let bad = 0;
for (const [page, body] of Object.entries(spec)) {
  // spec 结构：{page: {strict:{...}, soft:{...}}} 或旧式扁平 {...}（全 strict）
  const isStructured = 'strict' in body || 'soft' in body;
  const entries = isStructured ? (body.strict ?? {}) : body;
  const softEntries = isStructured ? (body.soft ?? {}) : {};
  const strings = pool.get(page) || [];
  const allOnPage = pageStrings.get(page === '_chrome' ? '' : page) || [];
  const destRel = page === '_chrome' ? '_chrome.json' : `${page}.json`;
  const dest = path.join(TR, destRel);
  const table = fs.existsSync(dest) ? JSON.parse(fs.readFileSync(dest, 'utf8')) : {};
  let added = 0, updated = 0, skipped = 0;
  for (const [prefix, zh] of Object.entries({ ...softEntries, ...entries })) {
    const soft = !(prefix in entries);
    if (typeof zh !== 'string' || !zh.trim()) { console.error(`✗ ${page}: 空译文 ${JSON.stringify(prefix.slice(0, 50))}`); bad++; continue; }
    // 匹配顺序：need 精确 → 页面全串精确 → need 唯一前缀 → 页面全串唯一前缀
    let key = strings.includes(prefix) ? prefix : null;
    if (!key && allOnPage.includes(prefix)) key = prefix;
    if (!key) {
      const uniq = (arr) => {
        const hits = arr.filter(s => s.startsWith(prefix));
        return hits.length === 1 ? hits[0] : null;
      };
      key = uniq(strings) ?? uniq(allOnPage);
      if (!key) {
        if (prefix in table) key = prefix;
        else if (soft) { skipped++; continue; }
        else { console.error(`✗ ${page}: 未命中/歧义 ${JSON.stringify(prefix.slice(0, 60))}`); bad++; continue; }
      }
    }
    if (table[key] === zh) continue;
    if (table[key] !== undefined) updated++; else added++;
    table[key] = zh;
  }
  if (skipped) console.log(`  (${page}: ${skipped} 串不在本页，跳过)`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  // 新文件按字母序整理；已有文件保持插入序（避免无关 churn），新键追加在尾部
  const isNew = !fs.existsSync(dest);
  const out = isNew ? Object.fromEntries(Object.entries(table).sort(([a], [b]) => a.localeCompare(b))) : table;
  fs.writeFileSync(dest, JSON.stringify(out, null, 1) + '\n');
  console.log(`${destRel}: +${added} ~${updated} (total ${Object.keys(table).length})`);
}
process.exit(bad ? 1 : 0);
