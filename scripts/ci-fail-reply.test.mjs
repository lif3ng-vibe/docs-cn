import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  attributeFailure, isTerminalStatus, pickPendingBatches, fmtElapsed, composeBody,
  JOB_TIMEOUT_MINUTES, TIMEOUT_WINDOW_MINUTES, TIME_BUDGET_MINUTES,
  ASK_JOB_TIMEOUT_MINUTES, ASK_TIMEOUT_WINDOW_MINUTES,
} from './ci-fail-reply.mjs';

// now = run 开始后正好 TIMEOUT_WINDOW_MINUTES 分钟（硬超时窗口边界）
const T0 = 1766569200; // 任意 epoch 秒
const AT_WINDOW = T0 + TIMEOUT_WINDOW_MINUTES * 60;
const AT_ASK_WINDOW = T0 + ASK_TIMEOUT_WINDOW_MINUTES * 60;
const ISO = (t) => new Date(t * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');

test('阈值常量：硬超时窗口低于 job 上限（保守），临期收敛阈值合理', () => {
  assert.equal(JOB_TIMEOUT_MINUTES, 350);
  assert.ok(TIMEOUT_WINDOW_MINUTES < JOB_TIMEOUT_MINUTES);
  assert.ok(TIME_BUDGET_MINUTES > 0 && TIME_BUDGET_MINUTES < 60);
});

test('issue #31 实录形态：CLAUDE_CODE 被 job 硬超时腰斩未写入 + 已运行超窗 → 判硬超时', () => {
  const r = attributeFailure({ kind: 'translate', claudeCode: '', runStarted: ISO(T0), now: AT_WINDOW + 600 });
  assert.equal(r.label, 'blocked');
  assert.equal(r.kind, 'hard-timeout');
  assert.match(r.reason, /硬超时上限（350 分钟）/);
  assert.match(r.reason, /已运行 5h 5/); // 350 分钟 = 5h 50m
  assert.match(r.next, /`\/continue`/);
  assert.match(r.next, /最后 checkpoint 之后的部分重做/);
});

test('退出码未知但无 RUN_STARTED（门禁早期失败形态）→ 异常退出而非硬超时', () => {
  const r = attributeFailure({ kind: 'translate', claudeCode: 'unknown', runStarted: '', now: AT_WINDOW + 600 });
  assert.equal(r.kind, 'abnormal-exit');
  assert.equal(r.label, 'blocked');
  assert.match(r.reason, /退出码 unknown/);
  assert.doesNotMatch(r.reason, /硬超时上限/);
});

test('退出码未知且已运行未达窗口 → 异常退出（附已运行时长）而非硬超时', () => {
  const r = attributeFailure({ kind: 'request', phase: 'execute', claudeCode: '', runStarted: ISO(T0), now: T0 + 60 * 30 });
  assert.equal(r.kind, 'abnormal-exit');
  assert.match(r.reason, /已运行 30m/);
  assert.match(r.next, /`continue`/); // request 管线触发词是裸 continue
});

test('429/API 错误行 → quota-blocked；收官叙述里的历史 429 不误报', () => {
  const r = attributeFailure({ kind: 'translate', claudeCode: '0', claudeStatus: 'done', logText: 'x\nAPI Error: 429 rate_limit_error\ny' });
  assert.equal(r.label, 'quota-blocked');
  const ok = attributeFailure({ kind: 'translate', claudeCode: '0', claudeStatus: 'done', logText: '上轮死于 429 限额，本轮收官' });
  assert.notEqual(ok.label, 'quota-blocked');
  assert.equal(ok.label, 'blocked'); // code=0 + STATUS=done = 收尾失败分支
  // 529 / credit 不足 / usage limit 也在网内
  for (const frag of ['API Error: 529 overloaded_error', 'insufficient credits', 'usage limit reached']) {
    assert.equal(attributeFailure({ kind: 'translate', logText: frag }).label, 'quota-blocked', frag);
  }
});

test('后台子代理截断特征行 → blocked + 核对环境变量指引', () => {
  const r = attributeFailure({ kind: 'translate', claudeCode: '0', claudeStatus: '', logText: 'Background tasks still running' });
  assert.equal(r.label, 'blocked');
  assert.match(r.reason, /后台子代理/);
});

test('静默退出：退出码 0 但 STATUS 契约外（running/空/unknown）→ quota-blocked', () => {
  for (const st of ['running', '', 'unknown', 'PROPOSED ']) {
    const r = attributeFailure({ kind: 'translate', claudeCode: '0', claudeStatus: st });
    assert.equal(r.label, 'quota-blocked', JSON.stringify(st));
    assert.match(r.reason, /静默退出/);
    assert.match(r.reason, new RegExp(`STATUS=${st.trim() || '空'}`));
  }
});

test('收尾阶段失败：退出码 0 + 契约终态 → blocked（translate 与 request 文案分立）', () => {
  const t = attributeFailure({ kind: 'translate', claudeCode: '0', claudeStatus: 'done' });
  assert.equal(t.label, 'blocked');
  assert.match(t.reason, /产物校验/);
  const r = attributeFailure({ kind: 'request', phase: 'execute', claudeCode: '0', claudeStatus: 'done' });
  assert.match(r.reason, /提案机械校验/);
  const p = attributeFailure({ kind: 'request', phase: 'propose', claudeCode: '0', claudeStatus: 'PROPOSED' });
  assert.match(p.reason, /提案机械校验/);
  const b = attributeFailure({ kind: 'request', phase: 'propose', claudeCode: '0', claudeStatus: 'BLOCKED' });
  assert.equal(b.kind, 'finalize-failed');
});

test('非零退出码：blocked + 退出码回显；接近上限时附超时疑似提示', () => {
  const r1 = attributeFailure({ kind: 'translate', claudeCode: '1' });
  assert.match(r1.reason, /退出码 1）/);
  assert.doesNotMatch(r1.reason, /接近硬超时/);
  const r2 = attributeFailure({ kind: 'request', claudeCode: '143', runStarted: ISO(T0), now: T0 + TIMEOUT_WINDOW_MINUTES * 60 + 60 });
  assert.match(r2.reason, /退出码 143/);
  assert.match(r2.reason, /接近硬超时上限 350 分钟/);
});

test('isTerminalStatus：translate 认 done/paused:*，request 按 phase 分立', () => {
  assert.equal(isTerminalStatus('translate', '', 'done'), true);
  assert.equal(isTerminalStatus('translate', '', 'paused:needs-input'), true);
  assert.equal(isTerminalStatus('translate', '', 'running'), false);
  assert.equal(isTerminalStatus('request', 'propose', 'PROPOSED'), true);
  assert.equal(isTerminalStatus('request', 'propose', 'BLOCKED'), true);
  assert.equal(isTerminalStatus('request', 'propose', 'done'), false); // propose 阶段不认执行契约
  assert.equal(isTerminalStatus('request', 'execute', 'paused:quota'), true);
  assert.equal(isTerminalStatus('request', 'execute', 'PROPOSED'), false);
});

test('pickPendingBatches：表格行/列表项计 ⬜，图例行与标题行豁免（pi/#25 口径）', () => {
  const md = [
    '# 进度',
    '| 批次 | 状态 |',
    '|------|------|',
    '| B1 | ✅ abc1234 |',
    '| B2 | ⬜ |',
    '  - B3 剩余 3 页 ⬜',
    '* B4 ⬜',
    '+ B5 ⬜',
    '> ⬜ = 未做（图例行）',
    '## ⬜ 标题行豁免',
    '正文里提到 B6 ⬜ 不算进度行',
  ].join('\n');
  const p = pickPendingBatches(md);
  assert.equal(p.count, 4);
  assert.equal(p.excerpt.length, 4);
  assert.match(p.excerpt[0], /B2/);
  assert.equal(pickPendingBatches('no marks', 5).count, 0);
  assert.equal(pickPendingBatches(md, 2).excerpt.length, 2);
  assert.equal(pickPendingBatches(md, 2).count, 4); // count 不被 excerpt 截断
});

test('fmtElapsed：小时分钟格式化与 null 兜底', () => {
  assert.equal(fmtElapsed(350), '5h 50m');
  assert.equal(fmtElapsed(60), '1h 0m');
  assert.equal(fmtElapsed(45), '45m');
  assert.equal(fmtElapsed(null), '未知');
});

test('composeBody：checkpoint/未完成批次/run 链接（Markdown 链接红线）/日志围栏齐全', () => {
  const a = attributeFailure({ kind: 'translate', claudeCode: '', runStarted: ISO(T0), now: AT_WINDOW + 600 });
  const body = composeBody({
    kind: 'translate', a,
    checkpoint: { sha: 'abc1234def', date: '2026-12-24 06:12:33 +0000', subject: 'feat(x): 批次⑨', localAhead: false },
    pending: { count: 3, excerpt: ['| B8 | ⬜ |', '- B9 ⬜'] },
    runUrl: 'https://github.com/o/r/actions/runs/123',
    logText: 'tail-line', hasLog: true,
  });
  assert.match(body, /^翻译中断 ⛔ /);
  assert.match(body, /最后 checkpoint `abc1234def`（2026-12-24 06:12:33 \+0000，feat\(x\): 批次⑨）/);
  assert.match(body, /尚有 3 个未完成批次/);
  assert.ok(body.includes('| B8 | ⬜ |'));
  assert.match(body, /\[日志\]\(https:\/\/github\.com\/o\/r\/actions\/runs\/123\)/);
  assert.ok(body.includes('tail-line'));
  assert.ok(body.includes('<details>'));
});

test('composeBody：propose 阶段（无分支无 progress）不产出上下文块', () => {
  const a = attributeFailure({ kind: 'request', phase: 'propose', claudeCode: '1' });
  const body = composeBody({ kind: 'request', phase: 'propose', a, runUrl: 'https://github.com/o/r/actions/runs/9', logText: '', hasLog: false });
  assert.match(body, /^需求提案中断 ⛔ /);
  assert.doesNotMatch(body, /断点续跑上下文/);
  assert.match(body, /（无日志文件）/);
  assert.match(body, /\[日志\]\(https:\/\/github\.com\/o\/r\/actions\/runs\/9\)/);
});

test('composeBody：本地残留未推时附核对提示', () => {
  const a = attributeFailure({ kind: 'request', phase: 'execute', claudeCode: '1' });
  const body = composeBody({
    kind: 'request', phase: 'execute', a,
    checkpoint: { sha: 'deadbee12', date: '2026-12-24 07:00:00 +0000', subject: 'wip', localAhead: true },
  });
  assert.match(body, /本地另有未推残留/);
});

test('CLI e2e：硬超时场景 stdout=label 一行、out 文件落正文、无 git 仓库时无上下文块', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ci-fail-reply-'));
  const log = join(dir, 'claude-run.log');
  writeFileSync(log, 'Terminate orphan process: (claude)\n');
  const out = join(dir, 'fail-body.md');
  const stdout = execFileSync(process.execPath, [
    join(process.cwd(), 'scripts', 'ci-fail-reply.mjs'),
    '--kind', 'translate',
    '--claude-code', '',
    '--claude-status', '',
    '--run-started', ISO(T0),
    '--now', String(AT_WINDOW + 300),
    '--log', log,
    '--progress', join(dir, 'no-such-progress.md'),
    '--run-url', 'https://github.com/o/r/actions/runs/51368776591',
    '--out', out,
  ], { cwd: dir, encoding: 'utf8' });
  assert.equal(stdout, 'blocked\n');
  const body = readFileSync(out, 'utf8');
  assert.match(body, /硬超时上限（350 分钟）/);
  assert.match(body, /\[日志\]\(https:\/\/github\.com\/o\/r\/actions\/runs\/51368776591\)/);
  assert.doesNotMatch(body, /断点续跑上下文/); // tmp 目录非 git 仓库 → checkpoint 收集失败不产出
  assert.match(body, /Terminate orphan process/);
});

// —— 取消归因（issue #31 追问：被其他 issue 顶掉 / 手动停止）——

test('取消归因：被顶掉优先于日志特征（瞬时 429 不冒充死因）且不打 label', () => {
  const r = attributeFailure({
    kind: 'translate', claudeCode: '', claudeStatus: '',
    logText: 'API Error: 429 rate limit exceeded\n', // 长 run 早期的瞬时 429
    runStarted: ISO(T0), now: T0 + 40 * 60, cancelCause: 'superseded',
  });
  assert.equal(r.kind, 'cancelled-superseded');
  assert.equal(r.label, ''); // 空 label = 不打 blocked 不转红
  assert.match(r.reason, /被新触发的 run 顶掉/);
  assert.match(r.reason, /并发组 cancel-in-progress/);
  assert.match(r.reason, /已运行 40m/);
  assert.match(r.reason, /翻译本身没出错/);
  assert.doesNotMatch(r.reason, /quota|额度/);
  assert.match(r.next, /`\/continue`/);
  assert.match(r.next, /以其回帖为准/);
});

test('取消归因：手动取消附已运行时长，恢复指引带残留兜底说明', () => {
  const r = attributeFailure({
    kind: 'request', phase: 'execute', claudeCode: '',
    runStarted: ISO(T0), now: T0 + 65 * 60, cancelCause: 'manual',
  });
  assert.equal(r.kind, 'cancelled-manual');
  assert.equal(r.label, '');
  assert.match(r.reason, /手动取消/);
  assert.match(r.reason, /已运行 1h 5m/);
  assert.match(r.next, /`continue`/); // request 触发词是裸 continue
  assert.match(r.next, /残留兜底步已把本 run 已 commit 未推的批次/);
});

test('取消归因：继任探测无结论 → cancelled-unknown（手动或被顶掉并列陈述）', () => {
  const r = attributeFailure({ kind: 'translate', cancelCause: 'unknown' });
  assert.equal(r.kind, 'cancelled-unknown');
  assert.equal(r.label, '');
  assert.match(r.reason, /手动停止或被并发组顶掉/);
  assert.match(r.reason, /继任 run 探测未得出结论/);
});

test('取消归因：cancelCause 为空/无效值 → 不进取消分支（走既有归因）', () => {
  const r = attributeFailure({ kind: 'translate', claudeCode: '1', cancelCause: '' });
  assert.equal(r.kind, 'abnormal-exit');
  assert.equal(r.label, 'blocked');
  const bogus = attributeFailure({ kind: 'translate', claudeCode: '', cancelCause: 'nope' });
  assert.notEqual(bogus.kind, 'cancelled-unknown');
  assert.equal(bogus.kind, 'abnormal-exit'); // 无 RUN_STARTED → 门禁早期形态
});

test('取消归因：未知退出码但运行超窗（取消 + 接近硬超时）→ 取消分支仍优先', () => {
  const r = attributeFailure({
    kind: 'translate', cancelCause: 'superseded',
    runStarted: ISO(T0), now: AT_WINDOW + 600,
  });
  assert.equal(r.kind, 'cancelled-superseded'); // 不误判 hard-timeout
});

test('composeBody：取消三形态标题分立（⏸，不与中断 ⛔ 混用）', () => {
  const cases = [
    ['cancelled-superseded', /^翻译 run 被新触发的 run 顶掉 ⏸ /, 'translate', ''],
    ['cancelled-manual', /^需求执行 run 被手动取消 ⏸ /, 'request', 'execute'],
    ['cancelled-unknown', /^提案 run 被取消（手动停止或被顶掉，待查） ⏸ /, 'request', 'propose'],
  ];
  for (const [kindName, headRe, kind, phase] of cases) {
    const a = { kind: kindName, label: '', reason: '原因', next: '下一步' };
    const body = composeBody({ kind, phase, a });
    assert.match(body, headRe, kindName);
    assert.doesNotMatch(body, /⛔/, kindName);
  }
  // 非取消 kind 不受影响
  const a = attributeFailure({ kind: 'translate', claudeCode: '1' });
  assert.match(composeBody({ kind: 'translate', a }), /^翻译中断 ⛔ /);
});

test('CLI e2e：--cancel-cause manual → stdout 空 label 一行、正文 ⏸ 标题', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ci-fail-reply-cancel-'));
  const out = join(dir, 'fail-body.md');
  const stdout = execFileSync(process.execPath, [
    join(process.cwd(), 'scripts', 'ci-fail-reply.mjs'),
    '--kind', 'translate',
    '--claude-code', '',
    '--claude-status', '',
    '--run-started', ISO(T0),
    '--now', String(T0 + 120 * 60),
    '--cancel-cause', 'manual',
    '--run-url', 'https://github.com/o/r/actions/runs/999',
    '--out', out,
  ], { cwd: dir, encoding: 'utf8' });
  assert.equal(stdout, '\n'); // 空 label 一行
  const body = readFileSync(out, 'utf8');
  assert.match(body, /^翻译 run 被手动取消 ⏸ /);
  assert.match(body, /已运行 2h 0m/);
  assert.match(body, /`\/continue`/);
});

// —— kind=ask（issue #50 仓库问答管线：只读无分支无 checkpoint，90 分钟口径）——

test('ask 常量：问答 job 超时 90 分钟，窗口低于上限保守', () => {
  assert.equal(ASK_JOB_TIMEOUT_MINUTES, 90);
  assert.ok(ASK_TIMEOUT_WINDOW_MINUTES < ASK_JOB_TIMEOUT_MINUTES);
});

test('ask isTerminalStatus：ANSWERED/BLOCKED 终态，done/paused 不认', () => {
  assert.equal(isTerminalStatus('ask', '', 'ANSWERED'), true);
  assert.equal(isTerminalStatus('ask', '', 'BLOCKED'), true);
  assert.equal(isTerminalStatus('ask', '', 'done'), false);
  assert.equal(isTerminalStatus('ask', '', 'paused:needs-input'), false);
  assert.equal(isTerminalStatus('ask', '', ''), false);
});

test('ask 硬超时：90 分钟口径 + 无断点恢复指引（残留兜底说明不出现）', () => {
  const r = attributeFailure({ kind: 'ask', claudeCode: '', runStarted: ISO(T0), now: AT_ASK_WINDOW + 300 });
  assert.equal(r.label, 'blocked');
  assert.equal(r.kind, 'hard-timeout');
  assert.match(r.reason, /硬超时上限（90 分钟）/);
  assert.match(r.reason, /仓库问答/);
  assert.match(r.next, /再次评论你的问题/);
  assert.doesNotMatch(r.next, /checkpoint|残留兜底|从断点续跑/);
});

test('ask 429 → quota-blocked + 无断点恢复指引', () => {
  const r = attributeFailure({ kind: 'ask', claudeCode: '0', claudeStatus: '', logText: 'x\nAPI Error: 429 rate_limit_error\ny' });
  assert.equal(r.label, 'quota-blocked');
  assert.match(r.next, /再次在本 issue 评论你的问题/);
  assert.doesNotMatch(r.next, /checkpoint/);
});

test('ask 静默退出与终态：STATUS 契约外判静默；ANSWERED 落收尾失败（回答标记口径）', () => {
  const silent = attributeFailure({ kind: 'ask', claudeCode: '0', claudeStatus: 'running' });
  assert.equal(silent.label, 'quota-blocked');
  assert.match(silent.reason, /静默退出/);
  const fin = attributeFailure({ kind: 'ask', claudeCode: '0', claudeStatus: 'ANSWERED' });
  assert.equal(fin.kind, 'finalize-failed');
  assert.match(fin.reason, /ask:base= 标记/);
  assert.match(fin.next, /再次评论你的问题/);
  const blocked = attributeFailure({ kind: 'ask', claudeCode: '0', claudeStatus: 'BLOCKED' });
  assert.equal(blocked.kind, 'finalize-failed'); // 终态仍进收尾失败分支 = 有失败要报
});

test('ask 取消归因：手动取消 ⏸ 词汇与恢复指引，无残留兜底句', () => {
  const r = attributeFailure({ kind: 'ask', claudeCode: '', runStarted: ISO(T0), now: T0 + 20 * 60, cancelCause: 'manual' });
  assert.equal(r.kind, 'cancelled-manual');
  assert.equal(r.label, '');
  assert.match(r.reason, /仓库问答进程被中断|手动取消/);
  assert.match(r.next, /再次在本 issue 评论你的问题/);
  assert.doesNotMatch(r.next, /残留兜底/);
});

test('composeBody ask：标题「仓库问答中断 ⛔」，无 checkpoint 不产出上下文块', () => {
  const a = attributeFailure({ kind: 'ask', claudeCode: '1' });
  const body = composeBody({ kind: 'ask', a, runUrl: 'https://github.com/o/r/actions/runs/77', logText: 'boom', hasLog: true });
  assert.match(body, /^仓库问答中断 ⛔ /);
  assert.doesNotMatch(body, /断点续跑上下文/);
  assert.match(body, /\[日志\]\(https:\/\/github\.com\/o\/r\/actions\/runs\/77\)/);
});

test('composeBody ask 取消标题：「仓库问答 run 被手动取消 ⏸」', () => {
  const a = { kind: 'cancelled-manual', label: '', reason: '原因', next: '下一步' };
  const body = composeBody({ kind: 'ask', a });
  assert.match(body, /^仓库问答 run 被手动取消 ⏸ /);
  assert.doesNotMatch(body, /⛔/);
});

test('CLI e2e：--kind ask 硬超时场景 stdout=label、正文 90 分钟口径', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ci-fail-reply-ask-'));
  const out = join(dir, 'fail-body.md');
  const stdout = execFileSync(process.execPath, [
    join(process.cwd(), 'scripts', 'ci-fail-reply.mjs'),
    '--kind', 'ask',
    '--claude-code', '',
    '--claude-status', '',
    '--run-started', ISO(T0),
    '--now', String(AT_ASK_WINDOW + 300),
    '--run-url', 'https://github.com/o/r/actions/runs/321',
    '--out', out,
  ], { cwd: dir, encoding: 'utf8' });
  assert.equal(stdout, 'blocked\n');
  const body = readFileSync(out, 'utf8');
  assert.match(body, /硬超时上限（90 分钟）/);
  assert.match(body, /^仓库问答中断 ⛔ /m);
  assert.doesNotMatch(body, /断点续跑上下文/);
});
