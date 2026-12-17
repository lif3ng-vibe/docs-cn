# 合并后部署验证失败的 `/continue` 续跑 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让 auto 模式合并后部署验证失败的 issue，`/continue` 能只重验证部署并打终态标签（不重跑翻译、不被误关单）。

**Architecture:** 门禁路由判定抽成纯函数脚本 `scripts/ci-route-issue.mjs`（事件/标签/评论/mode/标题/issue 标签 → SKIP、SYNC_MODE、DESIGN_MODE、COMPARE_ONLY）；模式以 issue 标题前缀为准、标签后备；部署验证未过打新状态标签 `awaiting-deploy`，门禁见此标签即 `COMPARE_ONLY=true`，复用工作流既有的 compare-only 快车道（跳过翻译各步、跳过 deploy 轮询、直接验 URL）。

**Tech Stack:** GitHub Actions workflow YAML + bash；Node ESM（`node:test`、`node:assert/strict`）；`gh` CLI。

**Spec:** `docs/superpowers/specs/2026-12-17-continue-awaiting-deploy-design.md`

## Global Constraints

- 基线分支 `fix/continue-awaiting-deploy`（自 `origin/master` 3e4af813 切出）；提交不带 Co-Authored-By 等署名尾注。
- 新标签名 `awaiting-deploy`，颜色 `d93f0b`，描述「已合并 master 但部署验证未过；修好部署后评论 /continue 只重验证上线（不重跑翻译）」。
- 表单标题前缀 `[translate]` / `[sync]` / `[design]` 为模式判定的首要依据（`.github/ISSUE_TEMPLATE/*.yml` 的 `title` 字段）。
- 测试命令：`npm test`（`node --test "scripts/**/*.test.mjs"`）。
- 不改动 `check-upstream.yml`、`deploy-pages.yml`；不动 nimbus 构建配置（范围外）。

---

### Task 1: 路由判定脚本（TDD）

**Files:**
- Create: `scripts/ci-route-issue.mjs`
- Test: `scripts/ci-route-issue.test.mjs`

**Interfaces:**
- Produces: `route({ event, label, comment, mode, title, issueLabelsJson }) → { skip, syncMode, designMode, compareOnly, reason }`；`isCommandComment(comment) → boolean`；`titlePrefix(title) → string`；常量 `AWAITING_DEPLOY_LABEL = 'awaiting-deploy'`。CLI：`node scripts/ci-route-issue.mjs --event <e> [--label <l>] [--comment <c>] [--mode <m>] [--title <t>] [--issue-labels-json <json>]`，输出 GITHUB_ENV 格式行 `SKIP / SYNC_MODE / DESIGN_MODE / COMPARE_ONLY / MODE / REASON`。

- [ ] **Step 1: 写失败的测试**

`scripts/ci-route-issue.test.mjs`：

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  route, isCommandComment, titlePrefix, AWAITING_DEPLOY_LABEL,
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
```

- [ ] **Step 2: 跑测试确认失败**

Run: `node --test scripts/ci-route-issue.test.mjs`
Expected: FAIL——`Cannot find module './ci-route-issue.mjs'`。

- [ ] **Step 3: 最小实现**

`scripts/ci-route-issue.mjs`：

```js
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
```

- [ ] **Step 4: 跑测试确认通过**

Run: `node --test scripts/ci-route-issue.test.mjs`
Expected: PASS，全部用例 ok。

Run: `npm test`
Expected: 既有 `check-upstream*.test.mjs` + 新测试全部通过，0 fail。

- [ ] **Step 5: 提交**

```bash
git add scripts/ci-route-issue.mjs scripts/ci-route-issue.test.mjs docs/superpowers/specs/2026-12-17-continue-awaiting-deploy-design.md docs/superpowers/plans/2026-12-17-continue-awaiting-deploy.md
git commit -m "ci(translate-on-issue): 门禁路由判定抽成 ci-route-issue.mjs——标题前缀定模式、awaiting-deploy → compare-only"
```

---

### Task 2: 门禁步改调路由脚本

**Files:**
- Modify: `.github/workflows/translate-on-issue.yml`（「触发门禁（类型过滤 + 写权限校验）」步，整步 `env` + `run` 替换）

**Interfaces:**
- Consumes: Task 1 的 CLI（`--event/--label/--comment/--mode/--title/--issue-labels-json`）与输出键。
- Produces: `GITHUB_ENV` 的 `DOCS_RUN`、`CLAUDE_CODE=skipped`（跳过时）、`ISSUE_NUMBER`、`SYNC_MODE`、`DESIGN_MODE`、`COMPARE_ONLY`、`MODE`——键名与取值（`true`/`false`）与原 bash 写法一致，后续步的 `if:` 表达式零改动。

- [ ] **Step 1: 替换门禁步**

把 `- name: 触发门禁（类型过滤 + 写权限校验）` 整步（到 `- name: checkout hub` 之前）替换为：

```yaml
      - name: 触发门禁（类型过滤 + 写权限校验）
        env:
          GH_TOKEN: ${{ github.token }}
          # /continue|/reply 的路由要看 issue 标题与标签：事件载荷自带（checkout 尚未执行，不必再
          # gh issue view）；手动 dispatch 无载荷，run 内用 gh 补取
          EVENT: ${{ github.event_name }}
          LABEL: ${{ github.event.label.name }}
          COMMENT: ${{ github.event.comment.body }}
          ISSUE_TITLE: ${{ github.event.issue.title }}
          ISSUE_LABELS_JSON: ${{ toJSON(github.event.issue.labels.*.name) }}
          SENDER: ${{ github.event.sender.login }}
          DISPATCH_ISSUE: ${{ inputs.issue }}
        run: |
          set -euo pipefail
          MODE="${{ inputs.mode }}"
          [ -n "$MODE" ] || MODE=run
          # probe：只测 PAT 对 docs-compare 的访问（不进任何翻译/登记逻辑）
          if [ "$MODE" = "probe" ]; then
            if GH_TOKEN="${{ secrets.DOCS_CN_PAT }}" gh api repos/lif3ng-vibe/docs-compare --jq .full_name >/tmp/probe.out 2>&1; then
              RESULT="✅ PAT 可访问 docs-compare（$(cat /tmp/probe.out)）——对照登记可用"
            else
              RESULT="❌ PAT 仍不可访问 docs-compare——请到 token 编辑页把 lif3ng-vibe/docs-compare 加进 Repository access 后保存（token 值不变，无需改 secret）"
            fi
            echo "$RESULT"
            {
              echo "### PAT 探测（docs-compare 访问权限）"
              echo
              echo "$RESULT"
            } >> "$GITHUB_STEP_SUMMARY"
            echo "DOCS_RUN=false" >> "$GITHUB_ENV"
            echo "CLAUDE_CODE=skipped" >> "$GITHUB_ENV"
            exit 0
          fi
          ISSUE_NUMBER=""
          case "$EVENT" in
            issues|issue_comment) ISSUE_NUMBER="${{ github.event.issue.number }}" ;;
            workflow_dispatch)
              ISSUE_NUMBER="$DISPATCH_ISSUE"
              if [ -z "$ISSUE_NUMBER" ]; then
                echo "::error::mode=$MODE 需要 issue 编号（-f issue=<N>）"
                exit 1
              fi
              ISSUE_TITLE="$(gh issue view "$ISSUE_NUMBER" --json title --jq .title)"
              ISSUE_LABELS_JSON="$(gh issue view "$ISSUE_NUMBER" --json labels --jq 'map(.name)')"
              ;;
          esac
          # 是否跳过 / sync|design 模式 / compare-only 全由脚本判定：模式以 issue 标题前缀为准——
          # 自动合并步会摘 sync/design 标签，合并后的 /continue 靠标签路由会落进翻译表单解析器
          # （issue #19 实录）；awaiting-deploy 标签 = 已合并待部署验证 → compare-only 只重验证上线
          ROUTE="$(node scripts/ci-route-issue.mjs --event "$EVENT" --label "$LABEL" --comment "$COMMENT" \
            --mode "$MODE" --title "$ISSUE_TITLE" --issue-labels-json "$ISSUE_LABELS_JSON")"
          printf '%s\n' "$ROUTE" >> "$GITHUB_ENV"
          REASON="$(printf '%s\n' "$ROUTE" | sed -n 's/^REASON=//p')"
          if printf '%s\n' "$ROUTE" | grep -qx 'SKIP=1'; then
            echo "跳过：$REASON"
            echo "DOCS_RUN=false" >> "$GITHUB_ENV"
            # 哨兵：CLAUDE_CODE 不留空。GitHub 表达式里 '' == '0' 会被数字强转判真，
            # 后续 startsWith/比较依赖非空非数字的明确值
            echo "CLAUDE_CODE=skipped" >> "$GITHUB_ENV"
            exit 0
          fi
          echo "路由：$REASON"
          PERM="$(gh api "repos/${{ github.repository }}/collaborators/$SENDER/permission" --jq .permission)"
          case "$PERM" in
            admin|maintain|write) ;;
            *) echo "::error::触发者 $SENDER 对本仓库无写权限（$PERM），拒绝执行"; exit 1 ;;
          esac
          echo "ISSUE_NUMBER=$ISSUE_NUMBER" >> "$GITHUB_ENV"
          echo "DOCS_RUN=true" >> "$GITHUB_ENV"
```

注意：原步的 `SYNC_MODE=false`/`DESIGN_MODE=false` 初始化、`issues` 分支的标签过滤、`issue_comment` 分支的 `case "$TRIMMED"` 与两次 `gh issue view`、`if [ "$MODE" = "compare" ]` 均已并入脚本，整段删除。

- [ ] **Step 2: 头部注释补状态契约**

在 `#   回帖 blocked。注意 job 级 timeout 到点直接杀死整 job，兜底回帖不会执行，` 两行之后（即 `#   此场景直接 /continue 即可（checkpoint 已推）` 之后）插入：

```
# - 部署验证未过（hub deploy 红或镜像站非 200）回帖 awaiting-deploy：已合并 master、只差重新部署；
#   门禁见此标签走 compare-only 快车道，/continue 只重验证上线并打终态标签（不重跑翻译、不重算上游）
```

- [ ] **Step 3: 验证**

Run: `bash -n <(sed -n '/name: 触发门禁/,/name: checkout hub/p' .github/workflows/translate-on-issue.yml | sed '1,/^        run: |/d' | sed '$d' | sed 's/^          //')`
Expected: 无语法错误输出（exit 0）。

Run（真机数据只读演练，#19 当前 labels=[blocked]）:
```bash
node scripts/ci-route-issue.mjs --event issue_comment --comment /continue --mode run \
  --title "$(gh issue view 19 -R lif3ng-vibe/docs-cn --json title --jq .title)" \
  --issue-labels-json "$(gh issue view 19 -R lif3ng-vibe/docs-cn --json labels --jq 'map(.name)')"
```
Expected:
```
SKIP=0
SYNC_MODE=true
DESIGN_MODE=false
COMPARE_ONLY=false
MODE=run
REASON=标题前缀 sync 判定 sync
```

- [ ] **Step 4: 提交**

```bash
git add .github/workflows/translate-on-issue.yml
git commit -m "ci(translate-on-issue): 门禁改调 ci-route-issue——评论/dispatch 模式按标题前缀判定，awaiting-deploy 走 compare-only"
```

---

### Task 3: parse 步 sync 分支绕开关单门

**Files:**
- Modify: `.github/workflows/translate-on-issue.yml`（「拉取 issue 并解析表单」步 sync 分支）

**Interfaces:**
- Consumes: `env.COMPARE_ONLY`（Task 2 写入）。

- [ ] **Step 1: 加 compare-only 短路**

在 sync 分支 `node -e '… 不在已收录中文站列表 …' '` 校验块之后、`SYNC_EXIT=0` 之前插入：

```bash
          if [ "${COMPARE_ONLY:-}" = "true" ]; then
            # compare-only（awaiting-deploy 重验证 / mode=compare）：不重算上游变更——
            # 增量同步已合并、基线已推进，check-upstream 会判 clean 把待验证的 issue 误关单（issue #19 实录）
            echo "compare-only：跳过 check-upstream 重算"
            exit 0
          fi
```

- [ ] **Step 2: 验证**

Run: `grep -n "compare-only：跳过 check-upstream 重算" .github/workflows/translate-on-issue.yml`
Expected: 恰好 1 行命中，且位于 `node scripts/check-upstream.mjs --site "$SLUG" --out sync-changes.json` 之前。

- [ ] **Step 3: 提交**

```bash
git add .github/workflows/translate-on-issue.yml
git commit -m "ci(translate-on-issue): sync 分支 compare-only 时跳过 check-upstream 重算——防基线已推进被误判 clean 关单"
```

---

### Task 4: 「等部署上线」步打 awaiting-deploy + 回帖指引

**Files:**
- Modify: `.github/workflows/translate-on-issue.yml`（「等部署上线」步）

- [ ] **Step 1: 幂等建标签 + 待办说明变量**

把

```bash
          MISS=0
          if [ "${COMPARE_ONLY:-}" = "true" ]; then
            echo "compare-only：站点此前已合并上线，跳过 deploy 轮询，直接验证 URL"
```

替换为

```bash
          MISS=0
          # 待办说明：sync 无对照登记步，不要写"对照登记已中止"
          if [ "${SYNC_MODE:-false}" = "true" ]; then PENDING_NOTE="（未打 \`synced\` 标签）"; else PENDING_NOTE="（未打 \`deployed\` 标签，对照登记待补）"; fi
          # awaiting-deploy = 已合并 master 但部署验证未过；幂等创建，防标签不存在时 add 静默失败丢状态
          gh label create awaiting-deploy --force --color d93f0b --description "已合并 master 但部署验证未过；修好部署后评论 /continue 只重验证上线（不重跑翻译）" >/dev/null 2>&1 || true
          if [ "${COMPARE_ONLY:-}" = "true" ]; then
            echo "compare-only：站点此前已合并上线，跳过 deploy 轮询，直接验证 URL"
```

- [ ] **Step 2: 两条失败路径换标签 + 改回帖**

deploy 失败路径，把

```bash
                gh issue comment "$ISSUE_NUMBER" --body "部署未成功 ⛔ hub deploy 失败（conclusion=${CC}），镜像站尚未上线（未打 \`${DONE_LABEL}\` 标签，对照登记已中止）。修复 deploy-pages 并确认上线后，评论 \`/continue\` 或用 \`mode=compare\` 重试登记。"
                gh issue edit "$ISSUE_NUMBER" --remove-label "$DONE_LABEL" || true
                gh issue edit "$ISSUE_NUMBER" --add-label blocked || true
```

替换为

```bash
                gh issue comment "$ISSUE_NUMBER" --body "部署未成功 ⛔ hub deploy 失败（conclusion=${CC}），镜像站尚未上线${PENDING_NOTE}。修复 deploy-pages 后用 \`gh workflow run deploy-pages.yml\` 重新部署，确认镜像站 200 后评论 \`/continue\`——只重验证部署并打标签，不会重跑翻译。"
                gh issue edit "$ISSUE_NUMBER" --remove-label "$DONE_LABEL" || true
                gh issue edit "$ISSUE_NUMBER" --add-label awaiting-deploy || true
```

URL 非 200 路径，把

```bash
          gh issue comment "$ISSUE_NUMBER" --body "部署未验证上线 ⛔ 镜像站 ${URL} 返回 HTTP ${CODE_HTTP:-无响应}（未打 \`${DONE_LABEL}\` 标签，对照登记已中止）。请检查部署后评论 \`/continue\` 或用 \`mode=compare\` 重试。"
          gh issue edit "$ISSUE_NUMBER" --remove-label "$DONE_LABEL" || true
          gh issue edit "$ISSUE_NUMBER" --add-label blocked || true
```

替换为

```bash
          gh issue comment "$ISSUE_NUMBER" --body "部署未验证上线 ⛔ 镜像站 ${URL} 返回 HTTP ${CODE_HTTP:-无响应}${PENDING_NOTE}。排查最近一次 Deploy to GitHub Pages 的构建日志，必要时 \`gh workflow run deploy-pages.yml\` 重新部署；确认镜像站 200 后评论 \`/continue\`——只重验证部署并打标签，不会重跑翻译。"
          gh issue edit "$ISSUE_NUMBER" --remove-label "$DONE_LABEL" || true
          gh issue edit "$ISSUE_NUMBER" --add-label awaiting-deploy || true
```

- [ ] **Step 3: 成功路径收标签**

把成功分支的

```bash
              gh issue edit "$ISSUE_NUMBER" --remove-label quota-blocked || true
              gh issue edit "$ISSUE_NUMBER" --add-label "$DONE_LABEL" || true
```

替换为

```bash
              gh issue edit "$ISSUE_NUMBER" --remove-label quota-blocked || true
              gh issue edit "$ISSUE_NUMBER" --remove-label awaiting-deploy || true
              gh issue edit "$ISSUE_NUMBER" --add-label "$DONE_LABEL" || true
```

- [ ] **Step 4: 验证**

Run: `grep -n "awaiting-deploy" .github/workflows/translate-on-issue.yml`
Expected: 头部注释 2 行、门禁注释 1 行、本步 `gh label create` 1 行、成功路径 remove 1 行、两条失败路径 add 各 1 行。

Run: `grep -c 'add-label blocked' .github/workflows/translate-on-issue.yml`
Expected: 「等部署上线」步内 0 处（其余步的 blocked 回帖不动，总数较改前少 2）。

- [ ] **Step 5: 提交**

```bash
git add .github/workflows/translate-on-issue.yml
git commit -m "ci(translate-on-issue): 部署验证未过改打 awaiting-deploy，回帖指引改为修好部署后 /continue 只重验证"
```

---

### Task 5: 整体验证、建标签、推送

- [ ] **Step 1: 全量测试 + YAML 语法**

Run: `npm test`
Expected: 全部 pass，0 fail。

Run: `node -e "const y=require('yaml');y.parse(require('fs').readFileSync('.github/workflows/translate-on-issue.yml','utf8'));console.log('yaml ok')"`（若本仓库 node_modules 无 `yaml`，改用 `npx --yes -p yaml node -e "…同上…"`）
Expected: `yaml ok`。

- [ ] **Step 2: 路由脚本 CLI 冒烟**

Run:
```bash
node scripts/ci-route-issue.mjs --event issues --label sync
node scripts/ci-route-issue.mjs --event issues --label blocked
node scripts/ci-route-issue.mjs --event issue_comment --comment 'looks good' --title '[sync] nimbus'
node scripts/ci-route-issue.mjs --event issue_comment --comment /continue --title '[sync] nimbus' --issue-labels-json '["awaiting-deploy"]'
node scripts/ci-route-issue.mjs --event workflow_dispatch --mode compare --title '[sync] nimbus'
```
Expected（逐条）：`SKIP=0 SYNC_MODE=true`；`SKIP=1`；`SKIP=1`；`SKIP=0 SYNC_MODE=true COMPARE_ONLY=true`；`SKIP=0 SYNC_MODE=true COMPARE_ONLY=true MODE=compare`。

- [ ] **Step 3: 仓库建标签**

Run: `gh label create awaiting-deploy --repo lif3ng-vibe/docs-cn --force --color d93f0b --description "已合并 master 但部署验证未过；修好部署后评论 /continue 只重验证上线（不重跑翻译）"`
Expected: 无报错；`gh label list --repo lif3ng-vibe/docs-cn --search awaiting-deploy` 可见。

- [ ] **Step 4: 推送 master**

先把分支基于远端最新 master（远端可能已前进）：`git -c http.proxy=http://127.0.0.1:7897 fetch origin master` 成功则 `git rebase origin/master` 后 `git push origin HEAD:master`；github.com 不可达时改走 `scripts/push-via-api.cjs`（父提交取 `gh api repos/lif3ng-vibe/docs-cn/commits/master --jq .sha`，逐提交推送，`force` 仅在确认远端 tip 未前进时使用）。
Expected: `gh api repos/lif3ng-vibe/docs-cn/commits/master --jq .commit.message` 的首行为本分支最新提交。

- [ ] **Step 5: 收尾**

切回原分支：`git checkout translate/ollama`。
