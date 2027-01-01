#!/usr/bin/env node
// translate-on-issue 门禁的路由判定（纯函数 + CLI）：事件 / 触发标签 / 评论 / dispatch mode /
// issue 标题与标签 → 是否跳过、sync|design 模式、是否 compare-only（直入部署验证/登记，跳过翻译）。
// 模式以 issue 标题前缀 [translate]/[sync]/[design] 为准（表单与检查 CI 开单时写死、收尾步不摘），
// sync/design 标签仅在标题无前缀时作后备——自动合并步会摘标签，合并后的 /continue 靠标签路由
// 会落进翻译表单解析器（issue #19 实录）。
// awaiting-deploy 标签 = 已合并 master 但部署验证未过 → compare-only 只重验证上线。
// 用法：node scripts/ci-route-issue.mjs --event <issues|issue_comment|workflow_dispatch>
//        [--label <触发标签>] [--comment <评论>] [--mode <run|sync|design|compare>]
//        [--title <issue 标题>] [--issue-labels-json '["a","b"]']
// 输出 GITHUB_ENV 格式：SKIP / SYNC_MODE / DESIGN_MODE / COMPARE_ONLY / MODE / REASON
import { pathToFileURL } from 'node:url';

export const TRIGGER_LABELS = ['translate', 'sync', 'design'];
export const AWAITING_DEPLOY_LABEL = 'awaiting-deploy';
// request 需求单（repo-request 表单 + request label）归 request-on-issue.yml 管线
export const REQUEST_LABEL = 'request';
// 仓库问答单（ask-repo 表单 + ask label）归 ask-on-issue.yml 管线（issue #50）：其触发词 =
// 任意非命令评论——/continue、/reply 对问答单无意义，落进翻译解析器只会回噪音——
// 与 request 单同款让路
export const ASK_LABEL = 'ask';
const MODES = ['run', 'sync', 'design', 'compare'];

// Windows Git Bash 下 gh CLI 发的 /continue 会被 MSYS 路径转换成 C:/Program Files/Git/continue
const MSYS_PREFIX = 'C:/Program Files/Git/';

/** 评论是否为续跑指令：/continue 或 /reply…（容忍 MSYS 路径转换前缀） */
export function isCommandComment(comment) {
  let s = String(comment ?? '').trim();
  if (s.startsWith(MSYS_PREFIX)) s = '/' + s.slice(MSYS_PREFIX.length);
  return s === '/continue' || s.startsWith('/reply');
}

/** 标题的方括号前缀："[sync] nimbus" → "sync"；无匹配 → "" */
export function titlePrefix(title) {
  return /^\[([a-z-]+)\]/.exec(String(title ?? '').trim())?.[1] ?? '';
}

function parseLabels(json) {
  try {
    const v = JSON.parse(json || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * @param {{event: string, label?: string, comment?: string, mode?: string, title?: string, issueLabelsJson?: string}} i
 * @returns {{skip: boolean, syncMode: boolean, designMode: boolean, compareOnly: boolean, reason: string}}
 */
export function route({ event, label = '', comment = '', mode = 'run', title = '', issueLabelsJson = '[]' }) {
  const labels = parseLabels(issueLabelsJson);
  const m = MODES.includes(mode) ? mode : 'run';
  const compareOnly = m === 'compare' || labels.includes(AWAITING_DEPLOY_LABEL);
  const decide = (kind, reason) => ({
    skip: false,
    syncMode: kind === 'sync',
    designMode: kind === 'design',
    compareOnly,
    reason,
  });
  const skip = (reason) => ({ skip: true, syncMode: false, designMode: false, compareOnly: false, reason });

  if (event === 'issues') {
    if (!TRIGGER_LABELS.includes(label)) return skip(`label=[${label}] 非 translate/sync/design`);
    return decide(label, `触发标签 ${label}`);
  }
  if (event === 'issue_comment') {
    if (!isCommandComment(comment)) return skip('非 /continue、/reply 评论');
    // request 需求单由 request-on-issue.yml 管线处理（其续跑词是裸 continue/继续）：
    // 防止 /continue 在需求单上误触本管线回「表单解析失败」噪音并误打 blocked label
    if (labels.includes(REQUEST_LABEL)) return skip('request 需求单，由 request-on-issue 管线处理');
    // ask 问答单由 ask-on-issue.yml 管线处理（其触发词 = 任意非命令评论，issue #50）：
    // 防止 /continue /reply 在问答单上误触翻译解析器回「表单解析失败」噪音并误打 label
    if (labels.includes(ASK_LABEL)) return skip('ask 问答单，由 ask-on-issue 管线处理');
  } else if (event !== 'workflow_dispatch') {
    return skip(`未知事件 ${event}`);
  }
  // dispatch 显式 mode 直接定模式；否则标题前缀优先，无前缀时看 sync/design 标签，都没有即翻译
  if (m === 'sync' || m === 'design') return decide(m, `mode=${m}${compareOnly ? '；compare-only' : ''}`);
  const prefix = titlePrefix(title);
  let kind = 'translate';
  let via = '默认翻译';
  if (TRIGGER_LABELS.includes(prefix)) {
    kind = prefix;
    via = `标题前缀 ${prefix}`;
  } else if (labels.includes('sync')) {
    kind = 'sync';
    via = 'sync 标签';
  } else if (labels.includes('design')) {
    kind = 'design';
    via = 'design 标签';
  }
  const tail = m === 'compare' ? '；mode=compare' : (compareOnly ? '；awaiting-deploy' : '');
  return decide(kind, `${via} 判定 ${kind}${tail ? `${tail} → compare-only` : ''}`);
}

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith('--') || argv[i + 1] === undefined) {
      console.error('用法：--event <e> [--label <l>] [--comment <c>] [--mode <m>] [--title <t>] [--issue-labels-json <json>]（参数均须成对）');
      process.exit(2);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  return a;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = parseArgs(process.argv.slice(2));
  if (!a.event) {
    console.error('缺少 --event');
    process.exit(2);
  }
  const r = route({
    event: a.event, label: a.label, comment: a.comment, mode: a.mode,
    title: a.title, issueLabelsJson: a['issue-labels-json'],
  });
  const b = (v) => (v ? 'true' : 'false');
  process.stdout.write([
    `SKIP=${r.skip ? 1 : 0}`,
    `SYNC_MODE=${b(r.syncMode)}`,
    `DESIGN_MODE=${b(r.designMode)}`,
    `COMPARE_ONLY=${b(r.compareOnly)}`,
    `MODE=${MODES.includes(a.mode) ? a.mode : 'run'}`,
    `REASON=${r.reason}`,
  ].join('\n') + '\n');
}
