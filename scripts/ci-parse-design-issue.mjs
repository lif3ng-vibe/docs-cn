#!/usr/bin/env node
// 解析 design-site issue 表单（GitHub issue form 产出的 "### 标题" 分节格式）
// → 以 GITHUB_ENV 的 heredoc 块格式打印 KEY=VALUE，workflow 直接追加消费。
// 并行站 slug 派生为 <slug>-site：目录/分支/sites.json 条目/部署路径/验证 URL 全部由
// slug 派生，整条翻译管线零改动复用，自然与现有 <slug>-docs-cn/ 并行部署互不干扰。
// 校验失败（slug 为空 / 不在设计稿名单）→ stderr 说明 + 退出 1，走既有表单解析失败回帖路径。
// 用法：node scripts/ci-parse-design-issue.mjs <issue-body.md>（cwd 须为仓库根，读 sites.json）
import { readFileSync, existsSync } from 'node:fs';

const body = readFileSync(process.argv[2], 'utf8');

// label 必须与 .github/ISSUE_TEMPLATE/design-site.yml 的 label 逐字一致
const LABELS = [
  ['站点 slug', 'SOURCE_SLUG'],
  ['设计倾向补充', 'DESIGN_NOTES'],
  ['上线方式', 'DEPLOY_MODE'],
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
if (!out.SOURCE_SLUG) {
  console.error('站点 slug 为空——design 表单必填');
  process.exit(1);
}
// 只接受 sites.json 登记为「上游无文档站、内容来自仓库 Markdown」的站——与模板下拉同一数据源
//（scripts/gen-check-options.cjs 按 meta.upstreamDocs=md 生成下拉），防止表单被手改成别的 slug
const sites = JSON.parse(readFileSync('sites.json', 'utf8'));
const arr = Array.isArray(sites) ? sites : (sites.sites || []);
const site = arr.find((x) => x.slug === out.SOURCE_SLUG && x.meta?.upstreamDocs === 'md');
if (!site) {
  console.error(`站点 [${out.SOURCE_SLUG}] 不在设计稿名单（sites.json 需 meta.upstreamDocs=md）——该模式只面向已译、上游无文档站的 Markdown 站`);
  process.exit(1);
}
// 源站目录按 hub 既有命名探测（与 workflow 站点目录解析步同口径）
const SOURCE_DIR = existsSync(`${out.SOURCE_SLUG}-docs-cn`) ? `${out.SOURCE_SLUG}-docs-cn` : `${out.SOURCE_SLUG}-cn`;
// 派生并行站 slug：<slug>-site → 目录 <slug>-site-docs-cn（workflow 站点目录解析步按 SLUG 自动得出，新站尚不存在走约定命名）
const SLUG = `${out.SOURCE_SLUG}-site`;
// SITE_MODE=design：workflow 据此放开 impeccable 升级步、跳过对照登记；prompt 分支由 DESIGN_MODE 选择
out.SLUG = SLUG;
out.SOURCE_DIR = SOURCE_DIR;
out.SITE_MODE = 'design';
// heredoc 分隔符镜像 v1 ci-parse-translate-issue.mjs：裸 "EOF" 会被值中恰好一行 EOF 截断，用哨兵防注入
const DELIM = '__DESIGN_ENV_EOF__';
for (const key of ['SLUG', 'SOURCE_SLUG', 'SOURCE_DIR', 'SITE_MODE', 'DESIGN_NOTES', 'DEPLOY_MODE']) {
  console.log(`${key}<<${DELIM}`);
  console.log(out[key]);
  console.log(DELIM);
}
console.error(`表单解析成功：源站=${out.SOURCE_SLUG}（${SOURCE_DIR}/）→ 并行站 slug=${SLUG} site=design deploy=${out.DEPLOY_MODE}${out.DESIGN_NOTES ? '（含设计倾向补充）' : ''}`);
