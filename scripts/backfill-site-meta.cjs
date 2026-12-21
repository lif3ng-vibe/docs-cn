#!/usr/bin/env node
// sites.json 存量回填（一次性）：translatedAt = git log pickaxe 该 slug 首次收录日期；
// updatedAt = meta.snap 日期；upstreamSha = meta.snap hex（仅 git 站）；闭源站写 check:"html"。
// 用法：node scripts/backfill-site-meta.cjs [--dry]（--dry 只打印不写）
// 注：简报原稿此处为 ESM import，但 .cjs 文件 Node 一律按 CommonJS 解析（import 必然
// SyntaxError），故改 require；Node ≥22.12 默认支持 require(esm)，lib 无顶层 await 可直接加载
const { readFileSync, writeFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { parseSnapDate, parseSnapSha, resolveMode } = require('./check-upstream-lib.mjs');

const DRY = process.argv.includes('--dry');
const SITES_FILE = 'sites.json';
// repo 指向的仓库并非站点源码的闭源站：自动规则会误判为 git，显式纠正
const HTML_OVERRIDES = new Set(['aihero', 'herdr', 'diagram-design', 'impeccable-mirror']);

const sites = JSON.parse(readFileSync(SITES_FILE, 'utf8'));

// 首次收录日期：pickaxe 找 slug 首次出现的提交（log 新→旧，取最末=最旧一条）
function firstSeenDate(slug) {
  const needle = `"slug": "${slug}"`;
  const out = execFileSync('git', ['log', '-S', needle, '--format=%as', '--', SITES_FILE], { encoding: 'utf8' });
  const dates = out.split('\n').map(s => s.trim()).filter(Boolean);
  return dates.length ? dates[dates.length - 1] : null;
}

for (const s of sites) {
  if (!s.meta) s.meta = {};
  if (HTML_OVERRIDES.has(s.slug) && !s.check) s.check = 'html';
  const mode = resolveMode(s);
  const got = [];
  if (!s.meta.translatedAt) {
    const v = firstSeenDate(s.slug);
    if (v) { s.meta.translatedAt = v; got.push(`translatedAt=${v}`); }
  }
  if (!s.meta.updatedAt) {
    const v = parseSnapDate(s.meta.snap);
    if (v) { s.meta.updatedAt = v; got.push(`updatedAt=${v}`); }
  }
  if (mode === 'git' && !s.meta.upstreamSha) {
    const v = parseSnapSha(s.meta.snap);
    if (v) { s.meta.upstreamSha = v; got.push(`upstreamSha=${v}`); }
  }
  console.log(`[backfill] ${s.slug} [${mode}] ${got.join(' ') || '（无可回填项）'}`);
}

// 缺口报告
const noTrans = sites.filter(s => !s.meta.translatedAt).map(s => s.slug);
const noSha = sites.filter(s => resolveMode(s) === 'git' && !s.meta.upstreamSha).map(s => s.slug);
if (noTrans.length) console.log(`[backfill] translatedAt 仍缺失：${noTrans.join(', ')}`);
if (noSha.length) console.log(`[backfill] upstreamSha 仍缺失（检查时会报基线缺失并给出当前 HEAD）：${noSha.join(', ')}`);

if (!DRY) {
  writeFileSync(SITES_FILE, JSON.stringify(sites, null, 2) + '\n');
  console.log('[backfill] 已写回 sites.json');
} else {
  console.log('[backfill] --dry：未写回');
}
