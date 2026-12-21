#!/usr/bin/env node
// 依据 sites.json 重写下拉选项标记区间（幂等）：check-upstream.yml 的检查下拉
// 与 sync-site.yml 的同步单站点下拉共用一份中文站 slug 列表（all 仅检查下拉有）；
// design-site.yml 的设计稿下拉只列上游无文档站、内容来自仓库 Markdown 的站
//（sites.json meta.upstreamDocs=md）。翻译/同步 CI 交付时自动调用；本地也可手动跑兜底。
// 用法：node scripts/gen-check-options.cjs
// 注：简报原稿此处为 ESM import，但 .cjs 文件 Node 一律按 CommonJS 解析（import 必然
// SyntaxError），故改 require；Node ≥22.12 默认支持 require(esm)，lib 无顶层 await 可直接加载
const { readFileSync, writeFileSync } = require('node:fs');
const { filterCheckableSites, optionLines, rewriteMarkedOptions } = require('./check-upstream-lib.mjs');

const sites = JSON.parse(readFileSync('sites.json', 'utf8'));
const slugs = filterCheckableSites(sites).map((s) => s.slug);
const TARGETS = [
  { file: '.github/workflows/check-upstream.yml', marker: 'CHECK_SITE_OPTIONS', lines: optionLines(sites) },
  // URL 形态 slug（copilotkit）无 hub 内站点目录，增量同步必为死端，不进同步下拉
  { file: '.github/ISSUE_TEMPLATE/sync-site.yml', marker: 'SYNC_SITE_OPTIONS', lines: slugs.filter((s) => !s.startsWith('http')).map((s) => `        - ${s}`) },
  // 设计稿下拉：仅上游无文档站（meta.upstreamDocs=md）的站；该类站均为仓库目录，无 URL 形态 slug
  { file: '.github/ISSUE_TEMPLATE/design-site.yml', marker: 'DESIGN_SITE_OPTIONS', lines: sites.filter((s) => s.meta?.upstreamDocs === 'md').map((s) => `        - ${s.slug}`) },
];
let failed = 0;
for (const t of TARGETS) {
  const next = rewriteMarkedOptions(readFileSync(t.file, 'utf8'), t.marker, t.lines);
  if (next == null) {
    console.error(`::error::${t.file} 缺少 ${t.marker} 标记区间，无法重写`);
    failed++;
    continue;
  }
  writeFileSync(t.file, next);
  console.log(`${t.file} 选项已更新（${t.lines.length} 项）`);
}
process.exit(failed ? 1 : 0);
