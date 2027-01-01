#!/usr/bin/env node
// CI Claude 会话预览站渲染器（issue #35 方案3 增量，本仓内形态）：
// 把 claude-sessions 分支（session-archive.mjs 的归档树）渲染成静态 HTML，
// 挂到 Pages /docs-cn/sessions/——「所有 CI claude 会话可查看」从分支裸 JSONL
// 升级为可浏览的会话列表 + 按消息渲染的会话页（子代理会话同场呈现）。
//
//   build --out <dir> [--src <归档树目录>] [--workdir <仓库>] [--branch <分支>]
//         [--max-runs N] [--max-html-bytes N] [--repo-url <url>]
//
//   - --src：直接读归档树目录（单测/本地演练用）。归档树布局（session-archive 产物）：
//       <src>/<workflow>/index.json                        run 级索引（最多 500 条）
//       <src>/<workflow>/issue-<N>/<runId>/<projectKey>/*.jsonl
//   - 无 --src：在 workdir 里 fetch 分支（--depth=1），先只抽各 workflow 的 index.json
//     定「最近 N 个 run」，再用 git archive 按 pathspec 抽这几个 run 的目录——
//     分支全树再大，落盘的也只有被渲染的部分（列表页的其余 run 走分支链接）。
//   - 分支不存在/无索引 → 照常产出空态列表页（入口链接永不 404）；意外异常退出非 0，
//     workflow 步以空态页兜底。
//
// 渲染护栏：单会话渲染预算 --max-html-bytes（默认 1MB）——超预算停止追加消息并
// 注明「已截断 + 分支原始 JSONL 链接」；文本/工具块各自再截断。全程 HTML 转义，
// 会话内容（含 <script> 等）不可能逃逸成活代码。
// 纯 Node 无依赖；git 走子进程（fetch 用检出步预配凭据，不拼带 token 的 URL）。
// CLI 与库一体：库函数具名导出供单测（node --test scripts/**/*.test.mjs）。

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEFAULT_BRANCH = 'claude-sessions';
export const DEFAULT_REPO_URL = 'https://github.com/lif3ng-vibe/docs-cn';
// 列表页列出全部 run（索引级元数据，很轻）；只有最近 N 个 run 渲染会话全文页
export const DEFAULT_MAX_RUNS = 10;
// 单会话页渲染预算（字节）；页面还受单块截断约束，实际通常远小于预算
export const DEFAULT_MAX_HTML_BYTES = 1024 * 1024;
// 单块内容截断（字符）
const TEXT_BLOCK_CAP = 8000;
const TOOL_INPUT_CAP = 4000;
const TOOL_RESULT_CAP = 6000;
const RAW_JSON_CAP = 2000;

// ---------- 基础工具 ----------

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function formatBytes(n) {
  n = Number(n) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function cap(s, max) {
  s = String(s);
  return s.length > max ? s.slice(0, max) + ` …（截断，完整内容见分支原始 JSONL）` : s;
}

// 从 message.content（字符串或块数组）抽出纯文本（user prompt / assistant text 共用）
export function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text)
    .join('\n');
}

// 单条 JSONL 分类：user 文本 / 助手文本 / 思考 / 工具调用 / 工具结果 / 其他
export function classifyEntry(e) {
  if (!e || typeof e !== 'object') return 'other';
  if (e.type === 'user') {
    const c = e.message?.content;
    if (Array.isArray(c) && c.some((b) => b && b.type === 'tool_result')) return 'tool-result';
    if (typeof c === 'string' && c.trim()) return 'user';
    if (Array.isArray(c) && textOf(c).trim()) return 'user';
    return 'other';
  }
  if (e.type === 'assistant' && Array.isArray(e.message?.content)) {
    if (e.message.content.some((b) => b && b.type === 'tool_use')) return 'tool-use';
    if (e.message.content.some((b) => b && b.type === 'thinking')) return 'thinking';
    if (textOf(e.message.content).trim()) return 'assistant';
  }
  return 'other';
}

// ---------- 时间工具（issue #35 修改：时间按访问者浏览器时区显示） ----------
// 静态站拿不到访问者时区 → 服务端渲染 UTC 文本兜底（无 JS 可读、可悬停看原值），
// 页内小脚本按浏览器时区改写 <time data-ts> 的文本。三个入口统一走 timeEl：
// run 归档时间（archivedAt ISO）、会话更新时间（mtimeMs）、消息时间（timestamp ISO）

function isoToMs(iso) {
  const t = Date.parse(String(iso || ''));
  return Number.isFinite(t) ? t : 0;
}

function fmtUtc(ms) {
  if (!ms) return '';
  return new Date(ms).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

// UTC 兜底文本 + data-ts 供前端改写；无有效时间戳渲染占位符
function timeEl(ms) {
  ms = Number(ms) || 0;
  if (!ms) return '—';
  return `<time data-ts="${ms}" title="UTC ${fmtUtc(ms)}">${fmtUtc(ms)}</time>`;
}

function tsMs(e) {
  const t = typeof e?.timestamp === 'string' ? e.timestamp : '';
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(t) ? isoToMs(t) : 0;
}

// ---------- 单条渲染 ----------

function pre(title, cls, body, open = false) {
  return `<details class="blk ${cls}"${open ? ' open' : ''}><summary>${escapeHtml(title)}</summary><pre>${escapeHtml(body)}</pre></details>`;
}

// 单条 JSONL → HTML；null = 无可渲染内容（空 assistant 行、非对象行等，不计入统计）。
// assistant 消息按块逐个渲染：text → 气泡、thinking → 折叠、tool_use → 折叠，
// 同一条消息可混合产出多种块。
export function renderEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const when = tsMs(e);
  const t = when ? ` ${timeEl(when)}` : '';
  if (e.type === 'user') {
    const c = e.message?.content;
    if (Array.isArray(c) && c.some((b) => b?.type === 'tool_result')) {
      const parts = [];
      for (const b of c) {
        if (b?.type !== 'tool_result') continue;
        let body = '';
        if (typeof b.content === 'string') body = b.content;
        else if (Array.isArray(b.content)) {
          body = b.content.map((x) => (x?.type === 'text' ? x.text : `[${x?.type || '块'}]`)).join('\n');
        } else body = JSON.stringify(b.content);
        parts.push(cap(body, TOOL_RESULT_CAP));
      }
      return parts.length ? pre(`工具结果${t}`, 'result', parts.join('\n\n──\n\n')) : null;
    }
    const text = textOf(c);
    return text.trim()
      ? `<div class="msg user"><span class="who">用户</span>${t}<div class="body">${escapeHtml(cap(text, TEXT_BLOCK_CAP))}</div></div>`
      : null;
  }
  if (e.type === 'assistant' && Array.isArray(e.message?.content)) {
    const parts = [];
    for (const b of e.message.content) {
      if (!b) continue;
      if (b.type === 'text' && typeof b.text === 'string' && b.text.trim()) {
        parts.push(`<div class="msg assistant"><span class="who">Claude</span>${t}<div class="body">${escapeHtml(cap(b.text, TEXT_BLOCK_CAP))}</div></div>`);
      } else if (b.type === 'thinking' && b.thinking) {
        parts.push(pre(`思考${t}`, 'think', cap(b.thinking, TEXT_BLOCK_CAP)));
      } else if (b.type === 'tool_use') {
        let input = '';
        try {
          input = JSON.stringify(b.input, null, 2);
        } catch {
          input = String(b.input);
        }
        parts.push(pre(`工具调用 · ${b.name || '未知工具'}${t}`, 'tool', cap(input, TOOL_INPUT_CAP)));
      }
    }
    return parts.length ? parts.join('\n') : null;
  }
  if (e.type === 'assistant') return null; // 无 message.content 数组的 assistant 行：无可渲染内容
  // system / summary / 其他：折叠原始 JSON（截断），可追溯但不刷屏
  let raw = '';
  try {
    raw = JSON.stringify(e, null, 2);
  } catch {
    raw = String(e);
  }
  return pre(`系统 · ${escapeHtml(String(e?.type || 'unknown'))}${t}`, 'sys', cap(raw, RAW_JSON_CAP));
}

// ---------- 页面骨架 ----------

const PAGE_CSS = `
:root { color-scheme: light dark; }
* { box-sizing: border-box; }
body { margin: 0; font: 15px/1.65 -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif; color: #1d2129; background: #f7f8fa; }
main { max-width: 980px; margin: 0 auto; padding: 24px 20px 64px; }
h1 { font-size: 22px; margin: 0 0 4px; }
.sub { color: #6b7280; margin: 0 0 20px; font-size: 13px; }
a { color: #0969da; text-decoration: none; }
a:hover { text-decoration: underline; }
.crumbs { font-size: 13px; color: #6b7280; margin-bottom: 16px; }
.stats { display: flex; gap: 18px; flex-wrap: wrap; font-size: 13px; color: #6b7280; margin-bottom: 16px; }
.wf { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px 18px; margin-bottom: 18px; }
.wf h2 { font-size: 16px; margin: 0 0 10px; }
table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
th, td { text-align: left; padding: 7px 10px; border-top: 1px solid #f0f1f3; vertical-align: top; }
th { color: #6b7280; font-weight: 600; font-size: 12.5px; border-top: 0; white-space: nowrap; }
.phase { display: inline-block; padding: 1px 8px; border-radius: 99px; background: #eef2ff; color: #4353c6; font-size: 12px; }
.phase.compare { background: #fff4e5; color: #a05a00; }
.empty { background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 20px 22px; color: #713f12; }
.msg { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px 16px; margin: 10px 0; }
.msg .who { font-weight: 700; margin-right: 8px; }
.msg.user { border-left: 3px solid #0969da; }
.msg.assistant { border-left: 3px solid #1a7f37; }
.msg.user .who { color: #0969da; }
.msg.assistant .who { color: #1a7f37; }
.msg .body { white-space: pre-wrap; word-break: break-word; margin-top: 6px; }
time { color: #9ca3af; font-size: 12px; font-weight: 400; }
details.blk { margin: 8px 0; font-size: 13.5px; }
details.blk summary { cursor: pointer; color: #6b7280; }
details.blk pre { white-space: pre-wrap; word-break: break-word; background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px 12px; margin: 8px 0 0; font-size: 12.5px; max-height: 480px; overflow: auto; }
details.think summary { color: #8250df; }
details.tool summary { color: #9a6700; }
details.result summary { color: #57606a; }
.sess-list { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 8px 18px; margin: 12px 0; }
.sess-list a { font-weight: 600; }
.badge { display: inline-block; padding: 1px 8px; border-radius: 99px; font-size: 12px; background: #eef2ff; color: #4353c6; margin-right: 6px; }
.badge.side { background: #fdf2e9; color: #a05a00; }
.meta-line { color: #6b7280; font-size: 12.5px; }
.cut { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 10px 14px; color: #713f12; font-size: 13px; }
.loading { color: #6b7280; padding: 28px 0; }
.loading::before { content: ""; display: inline-block; width: 14px; height: 14px; border: 2px solid #cbd5e1; border-top-color: #0969da; border-radius: 50%; margin-right: 8px; vertical-align: -2px; animation: sessspin 0.8s linear infinite; }
@keyframes sessspin { to { transform: rotate(360deg); } }
.chips-bar { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 14px; }
.chips-bar a { border: 1px solid #e5e7eb; border-radius: 99px; padding: 3px 12px; font-size: 13px; background: #fff; }
.vprog { color: #6b7280; font-size: 12.5px; padding: 10px 2px; }
#vsentinel { height: 1px; }
.ft-bar { position: sticky; top: 0; z-index: 6; display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 14px; padding: 10px 12px; background: #f7f8fa; border: 1px solid #e5e7eb; border-radius: 10px; }
.ft-chip { border: 1px solid #e5e7eb; background: #fff; color: inherit; border-radius: 99px; padding: 4px 12px; font-size: 13px; cursor: pointer; }
.ft-chip.on { background: #0969da; border-color: #0969da; color: #fff; }
#to-top { position: fixed; right: 18px; bottom: 18px; z-index: 9; border: 1px solid #d0d7de; background: #fff; color: inherit; border-radius: 99px; padding: 8px 14px; font-size: 13px; cursor: pointer; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12); }
#to-top[hidden] { display: none; }
.foot { color: #9ca3af; font-size: 12px; margin-top: 32px; }
@media (prefers-color-scheme: dark) {
  body { color: #e6e8eb; background: #101316; }
  .wf, .msg, .sess-list { background: #171b1f; border-color: #2b3238; }
  details.blk pre { background: #1d2226; border-color: #2b3238; }
  .sub, .crumbs, th, details.blk summary, .meta-line { color: #9aa4ae; }
  .empty, .cut { background: #2a2410; border-color: #665520; color: #e3c56b; }
  .phase, .badge { background: #232a4d; color: #9db1f5; }
  .phase.compare, .badge.side { background: #3d2c12; color: #d9a253; }
  a { color: #6cb0ff; }
  .chips-bar a { background: #171b1f; border-color: #2b3238; }
  .ft-bar { background: #101316; border-color: #2b3238; }
  .ft-chip { background: #171b1f; border-color: #2b3238; }
  .ft-chip.on { background: #2f6feb; border-color: #2f6feb; color: #fff; }
  #to-top { background: #171b1f; border-color: #2b3238; }
}
`;

function page({ title, crumbs, body, generatedAt, repoUrl = DEFAULT_REPO_URL, branch = DEFAULT_BRANCH }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(title)}</title>
<style>${PAGE_CSS}</style>
</head>
<body>
<main>
<nav class="crumbs">${crumbs}</nav>
${body}
<p class="foot">数据源 <a href="${escapeHtml(repoUrl)}/tree/${escapeHtml(branch)}" target="_blank" rel="noopener">claude-sessions 分支</a> · CI 归档自动渲染${generatedAt ? ` · 渲染于 ${timeEl(isoToMs(generatedAt)) || escapeHtml(generatedAt)}` : ''} · 非官方内部工具页</p>
</main>
<script>
// 时间按浏览器所在时区显示（issue #35 修改）：服务端已渲染 UTC 文本兜底，这里改写文本；
// title 属性保留 UTC 原值可悬停对照
(function () {
  var els = document.querySelectorAll('time[data-ts]');
  for (var i = 0; i < els.length; i++) {
    var ms = Number(els[i].getAttribute('data-ts'));
    if (!isFinite(ms) || !ms) continue;
    var d = new Date(ms);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    els[i].textContent = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
})();
</script>
</body>
</html>
`;
}

const relHref = (fromRel, toRel) => path.posix.relative(path.posix.dirname(fromRel), toRel);
const branchUrl = (repoUrl, branch, rel) => `${repoUrl}/tree/${branch}/${encodeURI(rel)}`;

// ---------- 会话页 / run 页 ----------

// 单会话 JSONL → 会话页 HTML；超预算截断并给分支原文链接
export function renderSessionPage({ workflow, issue, runId, projectKey, file, bytes, mtimeMs, kind, firstPrompt, content, maxHtmlBytes, repoUrl, branch, listRel }) {
  const lines = String(content || '').split('\n');
  const parts = [];
  let used = 0;
  let rendered = 0;
  let total = 0;
  let malformed = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      malformed++; // 非法行（转录尾部半行等）：计数后跳过
      continue;
    }
    const chunk = renderEntry(e);
    if (chunk === null) continue; // 无可渲染内容：不计入统计
    total++;
    if (used >= maxHtmlBytes) continue; // 超预算：只计数不渲染，页尾统一交代
    if (used + chunk.length > maxHtmlBytes) continue;
    parts.push(chunk);
    used += chunk.length;
    rendered++;
  }
  const rawRel = `${workflow}/issue-${issue}/${runId}/${projectKey}/${file}`;
  const rawLink = `<a href="${escapeHtml(`${repoUrl}/blob/${branch}/${encodeURI(rawRel)}`)}" target="_blank" rel="noopener">分支原始 JSONL</a>`;
  const malformedNote = malformed > 0 ? `（另跳过 ${malformed} 行无法解析）` : '';
  const cutNote =
    rendered < total
      ? `<p class="cut">⚠️ 会话较长：仅渲染 ${rendered}/${total} 条消息${malformedNote}（页面预算 ${formatBytes(maxHtmlBytes)}）。完整内容见 ${rawLink}。</p>`
      : `<p class="meta-line">共 ${total} 条消息${malformedNote} · ${formatBytes(bytes)} · <a href="${escapeHtml(`${repoUrl}/blob/${branch}/${encodeURI(rawRel)}`)}" target="_blank" rel="noopener">原始 JSONL</a></p>`;
  const body = `
<h1>${escapeHtml(file.replace(/\.jsonl$/, ''))}</h1>
<p class="sub"><span class="badge${kind === 'sidechain' ? ' side' : ''}">${kind === 'sidechain' ? '子代理会话' : '主会话'}</span>${escapeHtml(projectKey)} · ${formatBytes(bytes)} · 更新 ${timeEl(mtimeMs)}</p>
${firstPrompt ? `<p class="meta-line">首条提示：${escapeHtml(String(firstPrompt).slice(0, 240))}</p>` : ''}
${cutNote}
${parts.join('\n')}
`;
  const runRel = `${workflow}/issue-${issue}/${runId}/index.html`;
  return page({
    title: `${file.replace(/\.jsonl$/, '')} · docs-cn 会话`,
    crumbs: `<a href="${escapeHtml(relHref(rawRel + '.html', 'index.html'))}">会话列表</a> › <a href="${escapeHtml(relHref(rawRel + '.html', runRel))}">run ${escapeHtml(String(runId))}</a> › <a href="${escapeHtml(relHref(rawRel + '.html', listRel))}">${escapeHtml(workflow)}</a>`,
    body,
    generatedAt: '',
    repoUrl,
    branch,
  });
}

// ---------- run 目录扫描（索引明细缺失时的兜底） ----------

function scanRunDir(src, runRel) {
  const abs = path.join(src, runRel);
  let entries;
  try {
    entries = fs.readdirSync(abs, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const d of entries) {
    if (!d.isDirectory()) continue;
    let files;
    try {
      files = fs.readdirSync(path.join(abs, d.name));
    } catch {
      continue;
    }
    for (const f of files.filter((x) => x.endsWith('.jsonl'))) {
      let bytes = 0;
      let mtimeMs = 0;
      try {
        const st = fs.statSync(path.join(abs, d.name, f));
        bytes = st.size;
        mtimeMs = st.mtimeMs;
      } catch {
        /* 按 0 处理 */
      }
      out.push({ projectKey: d.name, file: f, bytes, mtimeMs, kind: 'main' });
    }
  }
  return out;
}

// ---------- 归档树 → 结构化 run 清单 ----------

// 读 <src>/<workflow>/index.json 全集，返回 [{ name, entries, dirs }]
// entries：索引条目（原序，末尾最新）；dirs：树里实际存在的 run 目录相对路径集合
export function gatherWorkflows(src) {
  let names;
  try {
    names = fs
      .readdirSync(src, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
  } catch {
    return [];
  }
  const out = [];
  for (const name of names) {
    let entries;
    try {
      entries = JSON.parse(fs.readFileSync(path.join(src, name, 'index.json'), 'utf8'));
    } catch {
      continue; // 目录无索引（半个归档也不渲染）
    }
    if (!Array.isArray(entries)) continue;
    const dirs = new Set();
    for (const p of listTree(src, name)) dirs.add(p);
    out.push({ name, entries, dirs });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function listTree(src, workflow) {
  const root = path.join(src, workflow);
  const found = [];
  const walk = (dir, rel) => {
    let items;
    try {
      items = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const it of items) {
      if (!it.isDirectory()) continue;
      const childRel = rel ? `${rel}/${it.name}` : it.name;
      if (/^issue-[^/]+$/.test(it.name)) {
        // issue 层下探 run 层
        let runs;
        try {
          runs = fs.readdirSync(path.join(dir, it.name), { withFileTypes: true });
        } catch {
          continue;
        }
        for (const r of runs) {
          if (r.isDirectory() && /^\w[\w.-]*$/.test(r.name)) found.push(`${workflow}/${childRel}/${r.name}`);
        }
      } else {
        walk(path.join(dir, it.name), childRel);
      }
    }
  };
  walk(root, '');
  return found;
}

// ---------- git 分支抽取（无 --src 时） ----------

// fetch 分支 → 只抽各 workflow 的 index.json 定最近 N 个 run → 按路径抽这些 run 目录。
// 分支缺失/空返回 null（上层照常渲染空态）；抽到的树落在返回的临时目录（调用方负责清理）。
export function extractBranchTree({ workdir, branch = DEFAULT_BRANCH, maxRuns = DEFAULT_MAX_RUNS }) {
  const git = (args, allowFail = false) => {
    const r = spawnSync('git', args, { cwd: workdir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0 && !allowFail) return null;
    return r;
  };
  const fetch = git(['fetch', '--quiet', '--depth=1', 'origin', branch], true);
  if (!fetch || fetch.status !== 0 || fetch.error) return null;
  const sha = git(['rev-parse', '--quiet', '--verify', 'FETCH_HEAD'], true)?.stdout?.trim();
  if (!sha || !/^[0-9a-f]{6,}$/.test(sha)) return null;
  const listing = git(['ls-tree', '-r', '--name-only', sha])?.stdout?.split('\n').filter(Boolean) || [];
  const indexPaths = listing.filter((p) => /^[^/]+\/index\.json$/.test(p));
  if (!indexPaths.length) return null;
  const workflows = indexPaths.map((p) => p.split('/')[0]);
  const runDirs = new Set(
    listing
      .map((p) => {
        const m = /^([^/]+)\/(issue-[^/]+)\/(\w[\w.-]*)\//.exec(p);
        return m ? `${m[1]}/${m[2]}/${m[3]}` : '';
      })
      .filter(Boolean),
  );

  // 逐 workflow 读索引，选定要渲染的最近 N 个 run（索引序，末端最新）
  const wanted = new Set(indexPaths);
  for (const wf of workflows) {
    let entries;
    try {
      entries = JSON.parse(git(['cat-file', '-p', `${sha}:${wf}/index.json`])?.stdout || '[]');
    } catch {
      continue;
    }
    if (!Array.isArray(entries)) continue;
    let picked = 0;
    for (const e of [...entries].reverse()) {
      if (picked >= maxRuns) break;
      const issue = String(e?.issue ?? '');
      const runId = String(e?.runId ?? '');
      if (!issue || !runId) continue;
      // 路径段卫生检查（索引内容不直接进 git pathspec）
      if (!/^[\w.-]+$/.test(issue) || !/^[\w.-]+$/.test(runId)) continue;
      const dir = `${wf}/issue-${issue}/${runId}`;
      if (!runDirs.has(dir)) continue; // 索引有但树里没有（数据被裁）→ 不渲染
      wanted.add(dir);
      picked++;
    }
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-sess-view-'));
  const tar = path.join(tmp, 'extract.tar');
  // git archive 输出直接落盘（stdio 重定向）——spawnSync 管道受 maxBuffer 硬上限约束，
  // 归档树含多 MB 会话 JSONL 必超限（实录：单 run 目录 1.3MB，子进程被杀 → status=null
  // → 恒渲染空态页，2026-12-28 线上空态事故）。文件重定向免疫体量
  const fd = fs.openSync(tar, 'w');
  let arch;
  try {
    arch = spawnSync('git', ['archive', '--format=tar', sha, '--', ...[...wanted]], {
      cwd: workdir,
      stdio: ['ignore', fd, 'inherit'],
    });
  } finally {
    fs.closeSync(fd);
  }
  if (arch.status !== 0 || arch.error || !fs.existsSync(tar) || fs.statSync(tar).size === 0) {
    fs.rmSync(tmp, { recursive: true, force: true });
    return null;
  }
  const untar = spawnSync('tar', ['-xf', tar, '-C', tmp]);
  fs.rmSync(tar, { force: true });
  if (untar.status !== 0) {
    fs.rmSync(tmp, { recursive: true, force: true });
    return null;
  }
  return { src: tmp, sha };
}

// ---------- build ----------

// 渲染整个预览站到 <out>；返回统计。恒写 <out>/index.html（无数据 = 空态页）。
export function buildViewer({
  src,
  out,
  maxRuns = DEFAULT_MAX_RUNS,
  maxHtmlBytes = DEFAULT_MAX_HTML_BYTES,
  repoUrl = DEFAULT_REPO_URL,
  branch = DEFAULT_BRANCH,
  now = new Date().toISOString(),
  log = (m) => console.log(m),
}) {
  fs.mkdirSync(out, { recursive: true });
  const wfs = gatherWorkflows(src);
  const write = (rel, html) => {
    const abs = path.join(out, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, html, 'utf8');
  };

  if (!wfs.length) {
    write(
      'index.html',
      page({
        title: 'docs-cn · CI Claude 会话预览',
        crumbs: '',
        generatedAt: now,
        body: `
<h1>CI Claude 会话预览</h1>
<p class="sub">docs-cn 仓库全部 CI claude 会话（request 提案/执行、translate 翻译/对照登记）的归档浏览。</p>
<div class="empty">
<p><strong>还没有任何会话归档。</strong></p>
<p>归档由 <a href="${escapeHtml(`${repoUrl}/blob/master/.github/workflows/request-on-issue.yml`)}" target="_blank" rel="noopener">request</a> 与 <a href="${escapeHtml(`${repoUrl}/blob/master/.github/workflows/translate-on-issue.yml`)}" target="_blank" rel="noopener">translate</a> workflow 的 claude 步之后的 always() 归档步自动写入 <a href="${escapeHtml(`${repoUrl}/tree/${branch}`)}" target="_blank" rel="noopener">${escapeHtml(branch)} 分支</a>；本页在每次 Pages 部署时重新渲染。首个含 claude 的 run 结束并部署后，这里会出现会话列表。</p>
<p class="meta-line">⚡ 无需等部署：<a href="live.html">实时版</a>页面异步拉取分支 raw 文件现场渲染，run 归档后即可看最新内容。</p>
</div>`,
        repoUrl,
        branch,
      }),
    );
    return { workflows: 0, runs: 0, sessions: 0, empty: true };
  }

  const listRel = 'index.html';
  let runPages = 0;
  let sessionPages = 0;
  let totalRuns = 0;
  const wfSections = [];

  for (const wf of wfs) {
    totalRuns += wf.entries.length;
    // 本 workflow 渲染的 run：索引序倒取（末端最新）且目录存在于树的最近 N 个
    const renderedDirs = [];
    for (let i = wf.entries.length - 1; i >= 0 && renderedDirs.length < maxRuns; i--) {
      const e = wf.entries[i];
      const dir = `${wf.name}/issue-${e?.issue}/${e?.runId}`;
      if (wf.dirs.has(dir) && !renderedDirs.includes(dir)) renderedDirs.push(dir);
    }
    const dirSet = new Set(renderedDirs);

    // run 页 + 会话页
    for (const dir of renderedDirs) {
      const entry = wf.entries.find((e) => `${wf.name}/issue-${e?.issue}/${e?.runId}` === dir) || {};
      const runRel = `${dir}/index.html`;
      const listFromRun = relHref(runRel, listRel);
      let sessions = Array.isArray(entry.sessions) && entry.sessions.length ? entry.sessions : scanRunDir(src, dir);
      const links = sessions
        .map((s) => {
          const sessRel = `${dir}/${s.projectKey}/${s.file.replace(/\.jsonl$/, '.html')}`;
          const rawRel = `${dir}/${s.projectKey}/${s.file}`;
          let content = '';
          try {
            content = fs.readFileSync(path.join(src, rawRel), 'utf8');
          } catch {
            return ''; // 文件缺失：跳过（索引与树不一致时不炸）
          }
          write(
            sessRel,
            renderSessionPage({
              workflow: wf.name,
              issue: entry.issue,
              runId: entry.runId,
              projectKey: s.projectKey,
              file: s.file,
              bytes: s.bytes,
              mtimeMs: s.mtimeMs,
              kind: s.kind || 'main',
              firstPrompt: s.firstPrompt,
              content,
              maxHtmlBytes,
              repoUrl,
              branch,
              listRel,
            }),
          );
          sessionPages++;
          return `<tr><td><span class="badge${(s.kind === 'sidechain' ? ' side' : '')}">${s.kind === 'sidechain' ? '子代理' : '主会话'}</span><a href="${escapeHtml(relHref(runRel, sessRel))}">${escapeHtml(s.file.replace(/\.jsonl$/, ''))}</a></td><td>${escapeHtml(s.projectKey)}</td><td>${formatBytes(s.bytes)}</td><td>${timeEl(s.mtimeMs)}</td><td>${escapeHtml(String(s.firstPrompt || '').slice(0, 120))}</td></tr>`;
        })
        .filter(Boolean)
        .join('');
      const rawDir = `${repoUrl}/tree/${branch}/${encodeURI(dir)}`;
      write(
        runRel,
        page({
          title: `run ${entry.runId} · ${wf.name} · docs-cn 会话`,
          crumbs: `<a href="${escapeHtml(listFromRun)}">会话列表</a> › ${escapeHtml(wf.name)} › issue ${escapeHtml(String(entry.issue))}`,
          generatedAt: '',
          repoUrl,
          branch,
          body: `
<h1>run ${escapeHtml(String(entry.runId))}</h1>
<p class="sub"><span class="phase${entry.phase === 'compare' ? ' compare' : ''}">${escapeHtml(String(entry.phase || '未标 phase'))}</span> issue <a href="${escapeHtml(`${repoUrl}/issues/${encodeURIComponent(String(entry.issue))}`)}" target="_blank" rel="noopener">#${escapeHtml(String(entry.issue))}</a> · 归档于 ${timeEl(isoToMs(entry.archivedAt))} · <a href="${escapeHtml(rawDir)}" target="_blank" rel="noopener">分支目录</a></p>
${entry.firstPrompt ? `<p class="meta-line">首条提示：${escapeHtml(String(entry.firstPrompt).slice(0, 300))}</p>` : ''}
<div class="sess-list"><table><thead><tr><th>会话</th><th>项目目录</th><th>体积</th><th>更新</th><th>首条提示</th></tr></thead><tbody>${links || '<tr><td colspan="5">（索引里没有会话明细）</td></tr>'}</tbody></table></div>`,
        }),
      );
      runPages++;
    }

    // 列表页里的 workflow 分组表（全部 run，含未渲染的老 run → 分支链接）
    const rows = [...wf.entries]
      .reverse()
      .map((e) => {
        const dir = `${wf.name}/issue-${e?.issue}/${e?.runId}`;
        const where = dirSet.has(dir)
          ? `<a href="${escapeHtml(relHref(listRel, `${dir}/index.html`))}">预览</a>`
          : '';
        const bytes = (e.sessions || []).reduce((a, s) => a + (Number(s.bytes) || 0), 0);
        return `<tr><td><a href="${escapeHtml(relHref(listRel, `${dir}/index.html`))}">${escapeHtml(String(e.runId))}</a></td><td><a href="${escapeHtml(`${repoUrl}/issues/${encodeURIComponent(String(e.issue))}`)}" target="_blank" rel="noopener">#${escapeHtml(String(e.issue))}</a></td><td><span class="phase${e.phase === 'compare' ? ' compare' : ''}">${escapeHtml(String(e.phase || '—'))}</span></td><td>${timeEl(isoToMs(e.archivedAt))}</td><td>${e.sessionCount ?? (e.sessions || []).length} 个 · ${formatBytes(bytes)}</td><td>${escapeHtml(String(e.firstPrompt || '').slice(0, 140))}</td><td>${where || `<a href="${escapeHtml(branchUrl(repoUrl, branch, dir))}" target="_blank" rel="noopener">分支</a>`}</td></tr>`;
      })
      .join('');
    wfSections.push(`<div class="wf"><h2>${escapeHtml(wf.name)}（${wf.entries.length} 个 run）</h2><table><thead><tr><th>run</th><th>issue</th><th>phase</th><th>归档时间</th><th>会话</th><th>首条提示</th><th>查看</th></tr></thead><tbody>${rows}</tbody></table></div>`);
  }

  const totalSessions = wfs.reduce((a, w) => a + w.entries.reduce((b, e) => b + (e.sessionCount ?? (e.sessions || []).length), 0), 0);
  write(
    listRel,
    page({
      title: 'docs-cn · CI Claude 会话预览',
      crumbs: '',
      generatedAt: now,
      body: `
<h1>CI Claude 会话预览</h1>
<p class="sub">request 提案/执行、translate 翻译/对照登记的全部 claude 会话归档（数据源 <a href="${escapeHtml(`${repoUrl}/tree/${branch}`)}" target="_blank" rel="noopener">${escapeHtml(branch)} 分支</a>）。仅最近 ${maxRuns} 个 run 渲染会话全文，更早的 run 走分支查看。时间按浏览器所在时区显示（悬停看 UTC 原值）。</p>
<p class="meta-line">⚡ 另有 <a href="live.html">实时版</a>：页面异步拉取分支 raw 文件现场渲染，最新会话免等部署。</p>
<div class="stats"><span>${wfs.length} 条 workflow 线</span><span>${totalRuns} 个 run</span><span>${totalSessions} 个会话文件</span></div>
${wfSections.join('\n')}`,
      repoUrl,
      branch,
    }),
  );

  // 实时页（issue #35 修改：页面运行时异步 fetch 分支 raw 文件渲染成 HTML，数据免部署
  // 即时——run 归档后即可看最新内容，不依赖任何 Pages 部署节奏）。模板
  // scripts/session-live.html（{{CSS}}/{{REPO_URL}}/{{BRANCH}}/{{RAW_BASE}} 占位，与静态页
  // 同款样式单一来源）；模板缺失跳过（不影响其余产物）
  const liveTpl = path.join(path.dirname(fileURLToPath(import.meta.url)), 'session-live.html');
  if (fs.existsSync(liveTpl)) {
    const rawBase = `${repoUrl.replace('https://github.com/', 'https://raw.githubusercontent.com/')}/${branch}`;
    const liveHtml = fs.readFileSync(liveTpl, 'utf8')
      .replace(/\{\{CSS\}\}/g, () => PAGE_CSS)
      .replace(/\{\{REPO_URL\}\}/g, () => repoUrl)
      .replace(/\{\{BRANCH\}\}/g, () => branch)
      .replace(/\{\{RAW_BASE\}\}/g, () => rawBase);
    write('live.html', liveHtml);
  }
  log(`session-viewer: ${wfs.length} workflow(s), ${totalRuns} run(s) listed, ${runPages} run page(s), ${sessionPages} session page(s)`);
  return { workflows: wfs.length, runs: totalRuns, renderedRuns: runPages, sessions: sessionPages, empty: false };
}

// ---------- CLI ----------

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) args[k] = v;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) args[k] = argv[++i];
      else args[k] = true;
    } else args._.push(a);
  }
  return args;
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] || '').href;
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  const die = (msg) => {
    console.error(msg);
    process.exit(2);
  };
  try {
    const cmd = args._[0];
    if (cmd !== 'build' || args.out === undefined) {
      die('用法: session-viewer.mjs build --out <dir> [--src <归档树目录>] [--workdir <仓库>] [--branch <分支>] [--max-runs N] [--max-html-bytes N] [--repo-url <url>]');
    }
    let src = args.src;
    let tmp;
    if (!src) {
      const workdir = args.workdir || process.cwd();
      const extracted = extractBranchTree({
        workdir,
        branch: args.branch || DEFAULT_BRANCH,
        maxRuns: Number(args['max-runs'] || DEFAULT_MAX_RUNS),
      });
      if (!extracted) {
        console.log('session-viewer: claude-sessions 分支不存在或无索引——渲染空态页');
        src = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-sess-empty-'));
        tmp = src;
      } else {
        src = extracted.src;
        tmp = src;
      }
    }
    try {
      const r = buildViewer({
        src,
        out: args.out,
        maxRuns: Number(args['max-runs'] || DEFAULT_MAX_RUNS),
        maxHtmlBytes: Number(args['max-html-bytes'] || DEFAULT_MAX_HTML_BYTES),
        repoUrl: args['repo-url'] || DEFAULT_REPO_URL,
        branch: args.branch || DEFAULT_BRANCH,
      });
      console.log(JSON.stringify(r));
    } finally {
      if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
    }
  } catch (e) {
    // 渲染失败由 workflow 步兜底空态页；这里报告即退非 0
    console.error('session-viewer:', e.message);
    process.exit(1);
  }
}
