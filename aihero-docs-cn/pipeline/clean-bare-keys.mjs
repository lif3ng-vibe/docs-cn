#!/usr/bin/env node
// clean-bare-keys.mjs — 清理 backfill 误拷的裸短词键：保留 HEAD 既有键与各页 spec 判定过的键
// 用法：node pipeline/clean-bare-keys.mjs <list.json>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TR = path.join(ROOT, 'data', 'translations');
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

// 各页 spec 里出现过的键（soft/strict 均算——代理做过安全判定的都保留）
const specKeys = new Map(); // page -> Set(prefix)
for (const f of fs.readdirSync('/tmp').filter(f => f.startsWith('spec-') && f.endsWith('.json'))) {
  try {
    const spec = JSON.parse(fs.readFileSync(`/tmp/${f}`, 'utf8'));
    for (const [page, body] of Object.entries(spec)) {
      const entries = body && typeof body === 'object' ? { ...(body.soft ?? {}), ...(body.strict ?? body) } : {};
      const set = specKeys.get(page) ?? new Set();
      for (const k of Object.keys(entries)) set.add(k);
      specKeys.set(page, set);
    }
  } catch { /* skip */ }
}

function headTable(key) {
  try {
    const out = execFileSync('git', ['show', `HEAD:./data/translations/${key}.json`], { cwd: ROOT, maxBuffer: 16 * 1024 * 1024 });
    return new Set(Object.keys(JSON.parse(out)));
  } catch { return new Set(); }
}

const isBareShortWord = (en) => en.length < 12 && !/\s/.test(en) && !/[^\w]/.test(en);

let total = 0;
for (const page of list) {
  const key = page === '' ? '_home' : page;
  const dest = path.join(TR, `${key}.json`);
  if (!fs.existsSync(dest)) continue;
  const table = JSON.parse(fs.readFileSync(dest, 'utf8'));
  const head = headTable(key);
  const specs = specKeys.get(page) ?? new Set();
  const dropped = [];
  for (const k of Object.keys(table)) {
    if (!isBareShortWord(k)) continue;
    if (head.has(k)) continue;           // 本页 HEAD 既有键（已上线口径）
    if (specs.has(k)) continue;          // spec 判定过的键（含 identity 键）
    delete table[k];
    dropped.push(k);
  }
  if (dropped.length) {
    fs.writeFileSync(dest, JSON.stringify(table, null, 1) + '\n');
    console.log(`${key}: -${dropped.length} [${dropped.slice(0, 12).join(' | ')}]`);
  }
  total += dropped.length;
}
console.log(`clean done: -${total}`);
