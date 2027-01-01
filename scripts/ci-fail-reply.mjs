#!/usr/bin/env node
// CI 失败回帖的归因 + 正文生成（translate-on-issue / request-on-issue 两管线共用）：
// claude 退出码 / 状态契约 / run 日志特征 / RUN_STARTED 已运行时长 → LABEL + REASON + NEXT
// + fail-body 正文（含断点续跑上下文：最后 checkpoint sha + progress.md 未完成批次摘要）。
//
// 抽成 node 模块的动机（issue #31，litellm 同步 run 实录）：旧版归因逻辑内嵌在 workflow
// shell 步里，`set -euo pipefail` 下读被 job 级 timeout（350 分钟）强杀后从未写入的
// CLAUDE_CODE → unbound variable → 崩在发帖之前，issue 零回帖。node 参数默认值天然免疫，
// 归因逻辑从此进 node --test 单测——失败路径本身不可测这个老坑不再复发。
//
// 用法（workflow 失败回帖步调用；stdout 只输出 label 一行，诊断信息走 stderr）：
//   node ci-fail-reply.mjs --kind translate|request|ask [--phase propose|execute]
//     [--claude-code <v>] [--claude-status <v>] [--run-started <iso>]
//     [--log claude-run.log] [--progress <progress.md 路径>]
//     [--branch <translate/xxx>] [--run-url <run 页面 url>] [--out fail-body.md]
//     [--now <epoch 秒，测试注入时钟>] [--cancel-cause superseded|manual|unknown]
//   kind=ask（issue #50 仓库问答管线）：只读无分支无 checkpoint——无断点续跑语义，
//   恢复指引 = 再次评论问题重跑；job 超时口径 90 分钟（ASK_JOB_TIMEOUT_MINUTES）
//
// 取消归因（issue #31 追问）：并发组 cancel-in-progress（全局组，其他 issue 的新 run 顶掉
// 在跑 run）与 Actions 页面手动停止都让 job 变 cancelled——claude 步被杀，CLAUDE_CODE/STATUS
// 未及写入，与硬超时同形态但运行时长不足。workflow 步先用 job.status == 'cancelled' 认出
// 取消形态，再用 gh run list 探测有无继任 run 区分「被顶掉/手动」，经 --cancel-cause 传入。
// 取消是 job 死亡的地面真相，优先于日志特征（长 run 早期的瞬时 429 不该冒充死因）。
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// 与两 workflow 的 timeout-minutes 保持一致（GitHub job 上限 360，留余量）
export const JOB_TIMEOUT_MINUTES = 350;
// 已运行 ≥ 此分钟数且退出码未知 → 判「job 硬超时」（低于 350 上限，保守安全）
export const TIMEOUT_WINDOW_MINUTES = 340;
// 临期收敛（SKILL 进度纪律）：剩余 < 25 分钟不开新批次——保上下文做在死前而非死后
export const TIME_BUDGET_MINUTES = 25;
// 问答管线（ask-on-issue.yml，issue #50）：job 超时 90 分钟，窗口 85（低于上限保守安全）
export const ASK_JOB_TIMEOUT_MINUTES = 90;
export const ASK_TIMEOUT_WINDOW_MINUTES = 85;

// 只认 API 错误行形态——裸 grep '429' 会误命中 claude 收官汇报里的历史叙述
// （impeccable-mirror 实录：小结里一句「上轮死于 429 限额」把正常收官误报成额度耗尽）
const QUOTA_RE = /API Error:.*(429|529|rate.?limit|overloaded)|rate_limit_error|usage limit (reached|exceeded)|insufficient (credits?|balance|quota|funds)/i;
const BG_TRUNCATED = 'Background tasks still running';
const LOG_TAIL_CHARS = 4000;
const PENDING_EXCERPT_MAX = 5;

/** 状态契约终态判定（与两 workflow 的 CONTRACT_END 口径一致；ask 认 ANSWERED/BLOCKED） */
export function isTerminalStatus(kind, phase, status) {
  const s = String(status ?? '').trim();
  if (kind === 'ask') return s === 'ANSWERED' || s === 'BLOCKED';
  if (kind === 'request' && phase === 'propose') return s === 'PROPOSED' || s === 'BLOCKED';
  return /^(done|paused:)/.test(s);
}

/** ISO 时刻 → 距 now（epoch 秒）的分钟数；无法解析 → null */
export function elapsedMinutes(runStarted, now = Date.now() / 1000) {
  if (!runStarted) return null;
  const t = Date.parse(String(runStarted).trim());
  if (Number.isNaN(t)) return null;
  const m = (now - t / 1000) / 60;
  return m >= 0 ? Math.floor(m) : null;
}

/** 分钟数 → 'Xh Ym'（<60 分钟只显示分钟；null → '未知'） */
export function fmtElapsed(min) {
  if (min == null) return '未知';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/**
 * 失败归因：退出码 / 状态契约 / 日志特征 / 已运行时长 → { kind, label, reason, next }。
 * 分支顺序 = 旧版 workflow shell 的 if/elif 顺序，新增「job 硬超时」分支插在
 * 429 之后、静默退出之前（退出码未及写入是被强杀的签名特征）。
 * @param {{
 *   kind: 'translate'|'request', phase?: string,
 *   claudeCode?: string, claudeStatus?: string,
 *   logText?: string, runStarted?: string, now?: number,
 * }} i
 */
export function attributeFailure(i) {
  const kind = i.kind === 'request' || i.kind === 'ask' ? i.kind : 'translate';
  const cmd = kind === 'translate' ? '/continue' : 'continue';
  const noun = kind === 'translate' ? '翻译' : (kind === 'ask' ? '仓库问答' : '需求执行');
  const rawCode = String(i.claudeCode ?? '').trim();
  const code = rawCode || 'unknown';
  const numeric = /^[0-9]+$/.test(code);
  const status = String(i.claudeStatus ?? '').trim();
  const statusDisp = status || '空';
  const terminal = isTerminalStatus(kind, i.phase ?? '', status);
  const elapsedMin = elapsedMinutes(i.runStarted, i.now);
  const windowMin = kind === 'ask' ? ASK_TIMEOUT_WINDOW_MINUTES : TIMEOUT_WINDOW_MINUTES;
  const jobTimeout = kind === 'ask' ? ASK_JOB_TIMEOUT_MINUTES : JOB_TIMEOUT_MINUTES;
  const overWindow = elapsedMin != null && elapsedMin >= windowMin;
  const log = String(i.logText ?? '');
  const resumeHint = kind === 'ask'
    ? '再次在本 issue 评论你的问题即可重新触发问答（CI 每次都基于最新 master 重新作答，无断点）'
    : `评论 \`${cmd}\` 从断点续跑（已完成批次不会重${kind === 'translate' ? '译' : '做'}）`;
  // 问答只读无分支无残留兜底——残留说明仅写 run 型管线适用
  const residual = kind === 'ask' ? '' : '残留兜底步已把本 run 已 commit 未推的批次与工作区半成品补推上分支';
  const residualTxt = residual ? `（${residual}）` : '';
  const elapsedTxt = elapsedMin != null ? `，已运行 ${fmtElapsed(elapsedMin)}` : '';

  // 取消形态（job.status == 'cancelled'）是地面真相，最先判——长 run 早期的瞬时 429
  // /后台截断特征不该冒充死因。label 为空 = 不打 label 不转红（issue #31 追问口径）
  const cancelCause = String(i.cancelCause ?? '').trim();
  if (cancelCause === 'superseded') {
    return {
      kind: 'cancelled-superseded', label: '',
      reason: `本 run 被新触发的 run 顶掉（并发组 cancel-in-progress：同一工作流有更新的 run 接管并发槽，本 run 被强制取消${elapsedTxt}）——${noun}本身没出错`,
      next: `新 run 正在处理对应 issue，以其回帖为准；若其完成后本 issue 仍有缺口，${resumeHint}${residualTxt}。`,
    };
  }
  if (cancelCause === 'manual') {
    return {
      kind: 'cancelled-manual', label: '',
      reason: `CI run 被手动取消（Actions 页面停止或 gh run cancel${elapsedTxt}）——${noun}进程被中断，非本身出错`,
      next: `确认无需继续即可忽略本回帖；若要恢复，${resumeHint}${residualTxt}。`,
    };
  }
  if (cancelCause === 'unknown') {
    return {
      kind: 'cancelled-unknown', label: '',
      reason: `CI run 被取消（手动停止或被并发组顶掉——继任 run 探测未得出结论${elapsedTxt}）`,
      next: `${resumeHint}${residualTxt}。`,
    };
  }

  if (log.includes(BG_TRUNCATED)) {
    return {
      kind: 'bg-truncated', label: 'blocked',
      reason: `后台子代理被 print 模式等待上限截断（退出码 ${code}，STATUS=${statusDisp}）——CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0 未生效或 CLI 行为变更`,
      next: `${resumeHint}；并核对运行步的 CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS 环境变量是否仍被当前 CLI 版本识别。`,
    };
  }
  if (QUOTA_RE.test(log)) {
    return {
      kind: 'quota', label: 'quota-blocked',
      reason: '额度/限流耗尽（claude 日志见 API Error 429/限流/credit 不足）',
      next: kind === 'ask'
        ? '等额度恢复后再次在本 issue 评论你的问题，CI 会重新作答（问答无断点，基于最新 master 重算）。'
        : `等额度恢复后在本 issue 评论 \`${cmd}\`，CI 会从最后一次 checkpoint 断点续跑，已完成批次不会重${kind === 'translate' ? '译' : '做'}。`,
    };
  }
  if (!numeric && overWindow) {
    return {
      kind: 'hard-timeout', label: 'blocked',
      reason: `job 达到硬超时上限（${jobTimeout} 分钟）被强制取消（已运行 ${fmtElapsed(elapsedMin)}）——${noun}步中途被杀，退出码未及写入`,
      next: kind === 'ask'
        ? '再次评论你的问题即可重跑（问答无断点，本次作废的回答以重跑的新回答为准）。'
        : `评论 \`${cmd}\` 从断点续跑，最后 checkpoint 之后的部分重做（残留兜底步已把已 commit 未推的批次与工作区半成品补推上分支）。`,
    };
  }
  if (code === '0' && !terminal) {
    return {
      kind: 'silent-exit', label: 'quota-blocked',
      reason: `claude 中途静默退出（退出码 0 但 STATUS=${statusDisp}——未按状态契约写终态，通常死在批次中途）——常见为端点断流或额度耗尽`,
      next: `${resumeHint}；反复出现请检查中转端点额度与稳定性。`,
    };
  }
  if (!numeric) {
    const extra = elapsedMin != null ? `，已运行 ${fmtElapsed(elapsedMin)}` : '';
    return {
      kind: 'abnormal-exit', label: 'blocked',
      reason: `claude 进程异常退出（退出码 unknown——步被提前终止，日志未见 429/超时特征${extra}）`,
      next: `检查下方日志末尾与 [run 日志] 定位原因；处理后${resumeHint}。`,
    };
  }
  if (code !== '0') {
    const extra = overWindow
      ? `，已运行 ${fmtElapsed(elapsedMin)} 接近硬超时上限 ${JOB_TIMEOUT_MINUTES} 分钟——疑似超时前被杀`
      : '';
    return {
      kind: 'abnormal-exit', label: 'blocked',
      reason: `${noun}进程异常退出（退出码 ${code}${extra}）`,
      next: `检查下方日志末尾定位原因；处理后${resumeHint}。`,
    };
  }
  return {
    kind: 'finalize-failed', label: 'blocked',
    reason: kind === 'translate'
      ? '翻译进程正常退出，但收尾阶段失败（产物校验 / 兜底提交 / 合并或 PR 创建之一）'
      : kind === 'ask'
        ? '问答进程正常退出，但收尾阶段失败（回答标记机械校验——回帖缺 ask:base= 标记是最常见形态）'
        : 'claude 正常退出，但收尾阶段失败（提案机械校验 / 合并或 PR 创建之一）',
    next: kind === 'ask'
      ? '再次评论你的问题重新触发；反复失败看 run 日志定位。'
      : `常见三种：① 交付物问题——\`${cmd}\` 从断点续跑修复；② 合并冲突——\`${cmd}\` 后 CI 解冲突（双方${kind === 'translate' ? '条目' : '改动'}并存）；③ 若日志见 GitHub Actions is not permitted to create or approve pull requests——仓库 Settings → Actions → General 取消勾选「Forbid GitHub Actions from creating or approving pull requests」后重跑。看 run 日志定位。`,
  };
}

/**
 * progress.md → 未完成批次摘要。行级口径与 workflow 产物校验一致：
 * 只把「进度行」里的 ⬜ 判未完成——表格行（行首 |）与列表项（行首 -/* + 空格，含缩进）；
 * 图例行（> 开头）与标题行豁免（pi/#25 实录：图例行误判三次假失败）。
 * @returns {{count: number, excerpt: string[]}}
 */
export function pickPendingBatches(text, limit = PENDING_EXCERPT_MAX) {
  const rows = String(text ?? '').split('\n')
    .filter((l) => l.includes('⬜') && /^[ \t]*(\||[-*+][ \t])/.test(l));
  return {
    count: rows.length,
    excerpt: rows.slice(0, limit).map((l) => l.trim().slice(0, 120)),
  };
}

function safeRead(path) {
  if (!path) return '';
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
}

function shq(s) {
  return JSON.stringify(s);
}

function git(args, timeoutMs = 30000) {
  try {
    return execSync(`git ${args}`, {
      encoding: 'utf8', timeout: timeoutMs, stdio: ['ignore', 'pipe', 'ignore'],
      shell: '/bin/bash',
    }).trim();
  } catch {
    return '';
  }
}

/**
 * best-effort 收集断点续跑上下文：fetch 远端分支 tip（残留兜底步已补推，取远端为准），
 * fetch 失败退回本地 HEAD。返回 null = git 不可用（无上下文块）。
 */
export function gatherCheckpoint(branch) {
  if (!branch) return null;
  git(`fetch origin ${shq(branch)} --quiet`, 45000);
  let sha = git(`rev-parse --verify ${shq(`origin/${branch}^{commit}`)}`);
  if (!sha) sha = git('rev-parse HEAD');
  if (!/^[0-9a-f]{7,}$/.test(sha)) return null;
  const info = git(`log -1 --format=%ci%x1f%s ${shq(sha)}`);
  const [date, subject = ''] = info.split('\x1f');
  const localHead = git('rev-parse HEAD');
  return {
    sha: sha.slice(0, 10),
    date: date.trim(),
    subject: subject.trim().slice(0, 80),
    localAhead: Boolean(localHead) && localHead !== sha,
  };
}

/**
 * 组装 fail-body 正文（reduced markdown；裸 URL 一律 Markdown 链接——issue #28 红线）。
 * propose 阶段无分支无 progress，不产出上下文块。
 */
export function composeBody({ kind, phase = '', a, checkpoint = null, pending = null, runUrl = '', logText = '', hasLog = false }) {
  const noun = kind === 'translate' ? '翻译' : (kind === 'ask' ? '仓库问答' : (phase === 'propose' ? '提案' : '需求执行'));
  const cancelHead = {
    'cancelled-superseded': `${noun} run 被新触发的 run 顶掉 ⏸`,
    'cancelled-manual': `${noun} run 被手动取消 ⏸`,
    'cancelled-unknown': `${noun} run 被取消（手动停止或被顶掉，待查） ⏸`,
  }[a?.kind];
  const head = cancelHead ?? (kind === 'translate'
    ? '翻译中断 ⛔'
    : (kind === 'ask' ? '仓库问答中断 ⛔' : (phase === 'propose' ? '需求提案中断 ⛔' : '需求执行中断 ⛔')));
  const lines = [`${head} ${a.reason}`, '', a.next, ''];
  if (checkpoint) {
    // %ci 自带时区偏移（runner 恒为 +0000），不再补 UTC 后缀
    let ctx = `**断点续跑上下文**：最后 checkpoint \`${checkpoint.sha}\`（${checkpoint.date}，${checkpoint.subject}）`;
    if (pending && pending.count > 0) {
      ctx += `；progress.md 尚有 ${pending.count} 个未完成批次：`;
      lines.push(ctx, '', '```', ...pending.excerpt, '```', '');
    } else {
      lines.push(ctx, '');
    }
    if (checkpoint.localAhead) {
      lines.push('（本地另有未推残留——残留兜底步补推失败时会出现，`/continue` 首批会重推并核对。）', '');
    }
  }
  if (runUrl) lines.push(`本次 run：[日志](${runUrl})`, '');
  lines.push('<details><summary>日志末尾（点击展开）</summary>', '');
  lines.push('```');
  lines.push(hasLog ? logText.slice(-LOG_TAIL_CHARS) : '（无日志文件）');
  lines.push('```', '</details>', '');
  return lines.join('\n');
}

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith('--') || argv[i + 1] === undefined) {
      console.error('用法：--kind translate|request|ask [--phase p] [--claude-code v] [--claude-status s] [--run-started iso] [--log f] [--progress f] [--branch b] [--run-url u] [--out f] [--now epoch秒] [--cancel-cause superseded|manual|unknown]（参数均须成对）');
      process.exit(2);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  return a;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = parseArgs(process.argv.slice(2));
  const kind = a.kind === 'request' || a.kind === 'ask' ? a.kind : 'translate';
  if (!a.kind) {
    console.error('缺少 --kind');
    process.exit(2);
  }
  const phase = a.phase || '';
  // propose 阶段工作树是 master，git log 展示 master commit 会误导——不产出上下文块；
  // ask 只读无分支无 checkpoint，上下文块同样不适用
  const withContext = kind !== 'ask' && !(kind === 'request' && phase === 'propose');
  const logText = safeRead(a.log);
  const now = a.now ? Number(a.now) : undefined;
  const result = attributeFailure({
    kind, phase,
    claudeCode: a['claude-code'],
    claudeStatus: a['claude-status'],
    logText,
    runStarted: a['run-started'],
    now,
    cancelCause: a['cancel-cause'],
  });
  const checkpoint = withContext ? gatherCheckpoint(a.branch) : null;
  const pending = withContext && a.progress ? pickPendingBatches(safeRead(a.progress)) : null;
  const body = composeBody({
    kind, phase, a: result, checkpoint, pending,
    runUrl: a['run-url'] || '',
    logText, hasLog: Boolean(a.log) && logText.length > 0,
  });
  writeFileSync(a.out || 'fail-body.md', body);
  console.error(`[ci-fail-reply] kind=${kind} attribution=${result.kind} label=${result.label} elapsed=${fmtElapsed(elapsedMinutes(a['run-started'], now))} checkpoint=${checkpoint ? checkpoint.sha : '无'}`);
  process.stdout.write(`${result.label}\n`);
}
