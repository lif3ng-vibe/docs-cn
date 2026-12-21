#!/usr/bin/env node
// 解析 sync-site issue 表单（GitHub issue form 产出的 "### 标题" 分节格式）
// → 以 GITHUB_ENV 的 heredoc 块格式打印 KEY=VALUE，workflow 直接追加消费。
// 上线方式留空/其他值一律 auto（增量风险低于新站，spec 默认自动合并）。
// 校验失败（slug 为空）→ stderr 说明 + 退出 1，走既有表单解析失败回帖路径。
// 用法：node scripts/ci-parse-sync-issue.mjs <issue-body.md>
import { readFileSync } from 'node:fs';

const body = readFileSync(process.argv[2], 'utf8');

// label 必须与 .github/ISSUE_TEMPLATE/sync-site.yml 的 label 逐字一致
const LABELS = [
  ['站点 slug', 'SLUG'],
  ['只同步这些路径', 'SCOPE'],
  ['上线方式', 'DEPLOY_MODE'],
  ['术语约定补充', 'GLOSSARY_NOTES'],
];

const sections = {};
let cur = null;
for (const line of body.split(/\r?\n/)) {
  const m = /^###\s+(.+?)\s*$/.exec(line);
  if (m) {
    cur = m[1].trim();
    sections[cur] = [];
    continue;
  }
  if (cur) sections[cur].push(line);
}
// GitHub 表单对留空的可选字段填字面量 "_No response_"（或 "No response"；下拉框是 "None"），按空值处理
const EMPTY_MARKERS = /^_?\s*(?:no response|none)\s*_?$/i;
const val = (label) => {
  const v = (sections[label] || []).join('\n').trim();
  return EMPTY_MARKERS.test(v) ? '' : v;
};

const out = {};
for (const [label, key] of LABELS) out[key] = val(label);
out.DEPLOY_MODE = out.DEPLOY_MODE === '人工 review 后合并' ? 'review' : 'auto';
if (!out.SLUG) {
  console.error('站点 slug 为空——sync 表单必填');
  process.exit(1);
}
// heredoc 分隔符镜像 v1 ci-parse-translate-issue.mjs：裸 "EOF" 会被值中恰好一行 EOF 截断，用哨兵防注入
const DELIM = '__SYNC_ENV_EOF__';
for (const [, key] of LABELS) {
  console.log(`${key}<<${DELIM}`);
  console.log(out[key]);
  console.log(DELIM);
}
