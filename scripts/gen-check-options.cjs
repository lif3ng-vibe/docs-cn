#!/usr/bin/env node
// 依据 sites.json 重写 check-upstream.yml 的下拉选项标记区间（幂等）。
// 翻译 CI（translate-on-issue 交付步）收录新站时自动调用；本地也可手动跑兜底。
// 用法：node scripts/gen-check-options.cjs
// 注：简报原稿此处为 ESM import，但 .cjs 文件 Node 一律按 CommonJS 解析（import 必然
// SyntaxError），故改 require；Node ≥22.12 默认支持 require(esm)，lib 无顶层 await 可直接加载
const { readFileSync, writeFileSync } = require('node:fs');
const { filterCheckableSites, optionLines, rewriteMarkedOptions } = require('./check-upstream-lib.mjs');

const WORKFLOW = '.github/workflows/check-upstream.yml';
const sites = JSON.parse(readFileSync('sites.json', 'utf8'));
const next = rewriteMarkedOptions(readFileSync(WORKFLOW, 'utf8'), 'CHECK_SITE_OPTIONS', optionLines(sites));
if (next == null) {
  console.error(`::error::${WORKFLOW} 缺少 CHECK_SITE_OPTIONS 标记区间，无法重写`);
  process.exit(1);
}
writeFileSync(WORKFLOW, next);
console.log(`check-upstream.yml 下拉选项已更新：all + ${filterCheckableSites(sites).length} 站`);
