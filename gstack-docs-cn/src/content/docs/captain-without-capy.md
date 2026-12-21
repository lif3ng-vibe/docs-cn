---
title: "没有 Capy 也在本地跑并行 agent 工人"
---


`crew/bin/gstack-crew` 让一个本地控制器在一台机器上并行运行多个编码 agent 工人：使用朴素的 **Claude Code**（`claude -p`）或 **Codex CLI**（`codex exec`），跑在隔离的 git worktree 里。你不需要 Capy、云端线程，也不需要外部编排服务。

这是 **Phase 1（仅本地）**。网页版 Claude Code、Codex 云端这类云工人后端，在其任务 API 稳定之前有意不在范围内；传入云宿主名称会被显式拒绝。

## 前提条件

- **Git**，需支持 worktree（Git 2.20+）。
- `PATH` 上有 **Bun >= 1.4.2**（用于运行 `crew/bin/gstack-crew` 与 `bin/gstack-ship-queue`）。
- 至少一个已认证的本地编码 CLI：
  - **Claude Code**（`claude` 在 `PATH` 上，或设置 `GSTACK_CLAUDE_BIN`），或
  - **Codex CLI**（`codex` 在 `PATH` 上，或设置 `GSTACK_CODEX_BIN`）。
- **GitHub CLI（`gh`）**：如果你要把完成的分支交给 `gstack-ship-queue`，需对目标仓库完成认证。

直接从你的 gstack 检出里运行 `gstack-crew`（例如 `~/.claude/skills/gstack/crew/bin/gstack-crew`），或把 `crew/bin` 加进 `PATH`。

## 安全边界

无人值守的本地工人运行在你自己的机器上，因此 `gstack-crew` 对每个工人强制四条硬性限制：

1. **受限权限——显式的 worktree 白名单**。
   - **Claude Code（`claude -p`）**：以 `--permission-mode dontAsk`、`--setting-sources ""`（隔离用户/项目设置）、显式的 `--tools Read,Edit,Write,Glob,Grep,Bash`、`--strict-mcp-config`、hooks 关闭运行，并带按 worktree 的 `--allowedTools` 白名单（`Read`、`Edit`、`Write`、`Glob`、`Grep` 严格限制在该工人的 worktree 路径内，外加一小份本地 git 与测试命令白名单）。`--disallowedTools` 显式封锁 `mcp__*`、`WebFetch`、`WebSearch`、`git merge`、`gh pr merge`、强推、`git -c`/`--output`/`--no-index`/`commit -F`、`sudo` 以及网络拉取命令。传入 `--allow-bash <prefix>` 可加一个安全命令前缀（例如 `vitest`）；不受限的 shell、裸根命令、带路径限定的二进制、merge/push/旗标绕过一律拒绝。注意：白名单内的测试运行器（`bun test`、`npm test`、`bun run`、`npm run`）会以你本地用户权限执行仓库测试脚本，除非你把运行包进 OS 沙箱。
   - **Codex CLI（`codex exec`）**：始终以 `--sandbox workspace-write`、`-C <worktree>`、`approval_policy="never"`、`sandbox_workspace_write.network_access=false`、`mcp_servers={}`（清掉继承自 `~/.codex/config.toml` 的 MCP servers，让外部工具无法绕过沙箱）与 `-c model_reasoning_effort="high"`（钉死，使无人值守工人绝不从 `~/.codex/config.toml` 继承 Persistent 模式；`persistent` 会被拒绝）运行。全权与绕过旗标从不发出。注意：Codex 的 `workspace-write` 沙箱把 `-C <worktree>` 之外的关联 worktree `.git` 元数据保持只读，因此若 Codex 工人留下干净且已验证却未提交的改动，请在运行 `ready` 或 `land` 之前先在其 worktree 里提交。
2. **每个工人独立的支出上限与墙钟超时**。
   - 每个工人都要求为正的 `--spend-cap <usd>`（默认 `$10`）与 `--timeout <seconds>`（默认 `1800` 秒）。
   - 对 **Claude Code**，会把 `--max-budget-usd` 传给 CLI，控制器实时解析流式 JSONL 输出，累计花费一达到 `--spend-cap` 就终止整个进程组。
   - 对 **Codex CLI**，`codex exec --json` 在 `turn.completed`（每轮结束时）上报 token 用量，因此 `--timeout` 是轮内的实时上限，`--spend-cap` 则在 `turn.completed` 时立即检查（把超限运行标为 `stopped`、`stop_reason=spend_cap`，并在调高 `--spend-cap` 之前阻止继续 `resume`）。当省略 `--model` 或 `lib/pricing.ts` 里没有该模型时，Codex token 用量会保守地按 `gpt-6.3-astra` 费率（每 MTok `$8/$40`）计价，使上限不会低估更贵的模型。无人值守的 Codex 工人请把 `--timeout` 设紧。
   - 只要已用时间达到 `--timeout` 或实时花费达到 `--spend-cap`，控制器就终止该工人的整个进程组（`SIGTERM`、宽限期、然后 `SIGKILL`），并在状态文件里记录确切的停止原因（`spend_cap` 或 `timeout`）。
3. **合并只经 `gstack-ship-queue`**。
   - 工人只提交到自己的 worktree 分支，从不合并。
   - `gstack-crew land` 校验工人已停止且 worktree 干净，然后严格委托给 `bin/gstack-ship-queue land --pr <n> --pin <sha>`。`gstack-crew` 从不直接运行 `git merge` 或 `gh pr merge`。
4. **持久状态与崩溃恢复**。
   - 状态存放在 gstack 的状态根目录之下（`$GSTACK_STATE_ROOT/crew-local/<repo>-<hash>/state.json`，权限 `0600`，在文件锁下原子写入；可用 `--state-dir` 覆盖），旁边还有共享花费文件（`spend.json`）、每次运行的 stdout JSONL 日志（`logs/<id>-<run_id>.jsonl`）与单独的 stderr 日志（`logs/<id>-<run_id>.stderr.log`）。
   - `gstack-crew status` 会检查每个运行中工人的 OS 进程存活。若某工人被杀或崩溃（OOM、SIGKILL、笔记本休眠/重启），`status` 把它干净地转为 `crashed`，从其 JSONL 日志恢复花费与会话 ID，结清未决的花费预留，并保持其 worktree 与分支原样。
   - `gstack-crew resume --lane <id>` 在同一个 worktree 与分支上接着干，预算用剩余的（对 Claude Code 会传 `--resume <session_id>`，除非设置了 `--fresh-session`）。

## 快速上手

### 1. 在自己的 worktree 里启动一个本地工人

```bash
crew/bin/gstack-crew start \
  --lane auth-retry \
  --harness claude \
  --planned "src/auth/**" --planned "test/auth.test.ts" \
  --spend-cap 5 \
  --timeout 900 \
  --prompt "Add exponential backoff to token refresh and cover it with unit tests."
```

本地 `--harness codex --model gpt-6.3-astra` 车道跑在真实的 Codex 执行宿主上，`model_reasoning_effort="high"` 已钉死（`codex` 缺席时以 `HARNESS_NOT_FOUND` 失败即关闭，而不是悄悄换掉），与 [model-policy.md](https://github.com/garrytan/gstack/blob/main/docs/model-policy.md#task-class-routing-defaults) 里的受限 bug 路线一致。要在后台启动、让 shell 立即返回，加 `--detach`：

```bash
crew/bin/gstack-crew start \
  --lane docs-api \
  --harness codex \
  --planned "docs/api.md" \
  --spend-cap 3 \
  --timeout 600 \
  --detach \
  --prompt "Document the v2 pagination query parameters in docs/api.md."
```

### 2. 用清单并行运行多个互不相交的工人

创建 `workers.json`：

```json
{
  "lanes": [
    {
      "lane": "auth-retry",
      "harness": "claude",
      "planned": ["src/auth/**", "test/auth.test.ts"],
      "spend_cap": 5,
      "timeout": 900,
      "prompt": "Add exponential backoff to token refresh and add tests."
    },
    {
      "lane": "docs-api",
      "harness": "codex",
      "planned": ["docs/api.md"],
      "spend_cap": 3,
      "timeout": 600,
      "prompt": "Document the v2 pagination query parameters in docs/api.md."
    }
  ]
}
```

把它们一起跑起来：

```bash
crew/bin/gstack-crew run --manifest workers.json --concurrency 2
```

在创建任何 worktree 之前，`gstack-crew` 会把每个工人的 `planned` 路径与同级工人及既有分支 diff 对照（用 `crew/lib/lane-ownership.ts`），若两个工人声明了重叠文件就拒绝启动。

### 3. 查看状态并恢复崩溃或已停止的工人

```bash
crew/bin/gstack-crew status
crew/bin/gstack-crew status --json
```

若某工人被杀（`status=crashed`）或触了上限（`status=stopped`，`stop_reason=spend_cap` 或 `stop_reason=timeout`），在同一个 worktree 与分支里恢复它：

```bash
# 用剩余预算恢复一个崩溃的工人
crew/bin/gstack-crew resume --lane auth-retry

# 调高上限，让停在花费限额上的工人继续
crew/bin/gstack-crew resume --lane auth-retry --spend-cap 10 --timeout 1200
```

### 4. 停止、交接给 `gstack-ship-queue` 并清理

```bash
# 干净地停掉一个运行中的工人（保留其 worktree 与分支）
crew/bin/gstack-crew stop --lane auth-retry

# 当该工人的分支已有带 /gstack-ship 验证的 PR：
crew/bin/gstack-crew ready --lane auth-retry --pr 42 --no-screen

# 只经 gstack-ship-queue 落地（先 dry-run 检查一遍）
crew/bin/gstack-crew land --lane auth-retry --pr 42 --dry-run
crew/bin/gstack-crew land --lane auth-retry --pr 42

# 移除已完成的 worktree
crew/bin/gstack-crew clean --finished
```

## 命令参考

| 命令 | 用途 |
|---|---|
| `start` | 创建一个 git worktree 与分支、持久化状态，并运行一个本地 `claude` 或 `codex` 工人（前台或 `--detach`）。 |
| `run` | 校验 JSON 清单里两两之间的文件归属，并以最多 `--concurrency` 的并行度运行工人。 |
| `status` | 核对进程存活、恢复崩溃的工人，并显示 worktree SHA、脏状态、花费对上限与停止原因。 |
| `resume` | 在既有的 worktree 与分支里重启 `crashed`、`stopped`、`failed` 或 `completed`（未落地）的工人（必要时从分支重新挂回 worktree）。 |
| `stop` | 向一个工人的进程组（或 `--all`）先发 `SIGTERM` 再发 `SIGKILL`，结清本次尝试的花费，并保留其 worktree 与分支。 |
| `ready` | 校验工人已停止且干净，从其 worktree 运行 `gstack-ship-queue ready`，成功时记录 PR 号与 HEAD SHA。 |
| `land` | 校验工人已停止且干净，然后运行 `gstack-ship-queue land --pr <n> --pin <sha>`。 |
| `clean` | 移除 `--lane <id>` 或 `--finished` 的 worktree（仅限 `completed` 与 `landed`，保留 `crashed`/`stopped`/`failed` 车道）；有存活工人或脏 worktree 时拒绝，除非传入 `--force`（可选 `--delete-branch`）。 |

所有命令都支持的通用旗标：`--repo <path>`、`--state-dir <dir>`、`--json`。

## Phase 1 的限制

- **仅限本地机器**：每个工人都是本地 git worktree 里的本地进程。云执行后端计划在 Phase 2 提供。
- **不自动创建 PR**：工人只提交到自己的分支；先开 PR 并运行 `/gstack-ship`，再调用 `gstack-crew ready` 与 `gstack-crew land`。
- **Codex CLI 按 token 估算花费**：当 `codex exec --json` 只报 token 数、没有直接金额时，花费按 gstack 的模型价格表（`lib/pricing.ts`）估算。
