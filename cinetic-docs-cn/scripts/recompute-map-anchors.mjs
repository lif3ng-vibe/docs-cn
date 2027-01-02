#!/usr/bin/env node
// 重算锚点映射的新锚点列：对每个 .anchor-maps/**/*.map.md，
// 用全新 github-slugger 实例按行序重放「中文标题」列 → 新锚点（含同名去重 _n）。
// 术语统一等标题改写后跑一遍，保证映射与正文标题始终一致。
// 用法：node scripts/recompute-map-anchors.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const GithubSlugger = require('github-slugger').default;

const MAPS = path.resolve(import.meta.dirname, '../.anchor-maps');

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.map.md')) yield p;
  }
}

let files = 0, lines = 0, changed = 0;
for (const f of walk(MAPS)) {
  const slugger = new GithubSlugger(); // 每文件全新实例（同名锚点 _n 去重按页内顺序）
  const out = [];
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const parts = line.split('|').map((s) => s.trim());
    if (parts.length !== 3 || !parts[0] || parts[0].startsWith('#') || parts[0] === '原英文标题') {
      out.push(line);
      continue;
    }
    const [en, zh] = parts;
    const na = slugger.slug(zh);
    if (na !== parts[2]) changed++;
    lines++;
    out.push(`${en} | ${zh} | ${na}`);
  }
  fs.writeFileSync(f, out.join('\n'));
  files++;
}
console.log(`recomputed ${lines} entries across ${files} maps, ${changed} anchors changed`);
