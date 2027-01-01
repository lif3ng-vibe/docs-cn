import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  route, isCommandComment, titlePrefix, AWAITING_DEPLOY_LABEL, ASK_LABEL,
} from './ci-route-issue.mjs';

const L = (names) => JSON.stringify(names);
const pick = (r) => ({ skip: r.skip, sync: r.syncMode, design: r.designMode, compare: r.compareOnly });

test('issues：触发标签 translate / sync / design 决定模式', () => {
  assert.deepEqual(pick(route({ event: 'issues', label: 'translate' })), { skip: false, sync: false, design: false, compare: false });
  assert.deepEqual(pick(route({ event: 'issues', label: 'sync' })), { skip: false, sync: true, design: false, compare: false });
  assert.deepEqual(pick(route({ event: 'issues', label: 'design' })), { skip: false, sync: false, design: true, compare: false });
});

test('issues：非触发标签跳过', () => {
  const r = route({ event: 'issues', label: 'blocked' });
  assert.equal(r.skip, true);
  assert.match(r.reason, /非 translate\/sync\/design/);
});

test('issue_comment #19 实录：[sync] 标题 + 仅 blocked 标签 → 走 sync 而非翻译解析器', () => {
  const r = route({ event: 'issue_comment', comment: '/continue', title: '[sync] nimbus', issueLabelsJson: L(['blocked']) });
  assert.deepEqual(pick(r), { skip: false, sync: true, design: false, compare: false });
});

test('issue_comment：标题 [design] + /reply → design 模式', () => {
  const r = route({ event: 'issue_comment', comment: '/reply 选 A', title: '[design] gstack', issueLabelsJson: L(['needs-input']) });
  assert.deepEqual(pick(r), { skip: false, sync: false, design: true, compare: false });
});

test('issue_comment：awaiting-deploy 标签 → compare-only，模式仍按标题', () => {
  const r = route({ event: 'issue_comment', comment: '/continue', title: '[sync] nimbus', issueLabelsJson: L([AWAITING_DEPLOY_LABEL]) });
  assert.deepEqual(pick(r), { skip: false, sync: true, design: false, compare: true });
});

test('issue_comment：非命令评论跳过', () => {
  for (const c of ['looks good', '', '   ', '/approved', '/continue-foo', 'continue']) {
    assert.equal(route({ event: 'issue_comment', comment: c, title: '[sync] x' }).skip, true, JSON.stringify(c));
  }
});

test('issue_comment #50 实录预防：ask 问答单 /continue /reply → 跳过（归 ask-on-issue 管线）', () => {
  for (const c of ['/continue', '/reply 先回答 A', 'C:/Program Files/Git/continue']) {
    const r = route({ event: 'issue_comment', comment: c, title: '[ask] 仓库问题', issueLabelsJson: L([ASK_LABEL]) });
    assert.equal(r.skip, true, c);
    assert.match(r.reason, /ask/);
  }
  // 非命令的追问评论本就被「非命令」规则跳过——双保险不改变行为
  assert.equal(route({ event: 'issue_comment', comment: '追问：B1 之后呢', issueLabelsJson: L([ASK_LABEL]) }).skip, true);
});

test('issues：ask 标签非 translate/sync/design 触发标签 → 跳过', () => {
  const r = route({ event: 'issues', label: ASK_LABEL });
  assert.equal(r.skip, true);
  assert.match(r.reason, /非 translate\/sync\/design/);
});

test('isCommandComment：/continue 与 /reply…，容忍 MSYS 路径转换前缀与首尾空白', () => {
  assert.equal(isCommandComment('/continue'), true);
  assert.equal(isCommandComment('  /continue\n'), true);
  assert.equal(isCommandComment('C:/Program Files/Git/continue'), true);
  assert.equal(isCommandComment('/reply 都按照推荐'), true);
  assert.equal(isCommandComment('C:/Program Files/Git/reply 选 A'), true);
  assert.equal(isCommandComment('/replyfoo'), true); // 与原 glob /reply* 口径一致
  assert.equal(isCommandComment('/continue please'), false);
});

test('titlePrefix：方括号前缀，无匹配为空串', () => {
  assert.equal(titlePrefix('[sync] nimbus'), 'sync');
  assert.equal(titlePrefix('  [design] gstack '), 'design');
  assert.equal(titlePrefix('[translate] ai-sdk'), 'translate');
  assert.equal(titlePrefix('nimbus 同步'), '');
  assert.equal(titlePrefix(''), '');
});

test('模式判定：标题前缀优先，无前缀时 sync/design 标签后备，都没有即翻译', () => {
  assert.equal(route({ event: 'issue_comment', comment: '/continue', title: 'nimbus', issueLabelsJson: L(['sync']) }).syncMode, true);
  assert.equal(route({ event: 'issue_comment', comment: '/continue', title: 'gstack', issueLabelsJson: L(['design']) }).designMode, true);
  const none = route({ event: 'issue_comment', comment: '/continue', title: '随便', issueLabelsJson: L(['blocked']) });
  assert.deepEqual(pick(none), { skip: false, sync: false, design: false, compare: false });
  // 标题明确写 [translate] 时不被 sync 标签带偏
  assert.equal(route({ event: 'issue_comment', comment: '/continue', title: '[translate] x', issueLabelsJson: L(['sync']) }).syncMode, false);
});

test('workflow_dispatch：mode=sync/design 直接定模式；run/compare 按标题', () => {
  assert.equal(route({ event: 'workflow_dispatch', mode: 'sync', title: '' }).syncMode, true);
  assert.equal(route({ event: 'workflow_dispatch', mode: 'design', title: '' }).designMode, true);
  const cmp = route({ event: 'workflow_dispatch', mode: 'compare', title: '[sync] nimbus' });
  assert.deepEqual(pick(cmp), { skip: false, sync: true, design: false, compare: true });
  assert.deepEqual(pick(route({ event: 'workflow_dispatch', mode: 'run', title: '[translate] x' })), { skip: false, sync: false, design: false, compare: false });
});

test('workflow_dispatch mode=run + awaiting-deploy → compare-only', () => {
  const r = route({ event: 'workflow_dispatch', mode: 'run', title: '[translate] x', issueLabelsJson: L([AWAITING_DEPLOY_LABEL, 'blocked']) });
  assert.deepEqual(pick(r), { skip: false, sync: false, design: false, compare: true });
});

test('issueLabelsJson 容错：空、null、非数组、坏 JSON 一律视为无标签', () => {
  for (const j of ['', 'null', '{}', 'not json', undefined]) {
    const r = route({ event: 'issue_comment', comment: '/continue', title: '[translate] x', issueLabelsJson: j });
    assert.deepEqual(pick(r), { skip: false, sync: false, design: false, compare: false }, String(j));
  }
});

test('未知事件跳过', () => {
  assert.equal(route({ event: 'pull_request', title: '[sync] x' }).skip, true);
});

test('reason：单行、可供日志定位判定依据', () => {
  const r = route({ event: 'issue_comment', comment: '/continue', title: '[sync] nimbus', issueLabelsJson: L([AWAITING_DEPLOY_LABEL]) });
  assert.equal(/\n/.test(r.reason), false);
  assert.match(r.reason, /sync/);
  assert.match(r.reason, /compare-only/);
});
