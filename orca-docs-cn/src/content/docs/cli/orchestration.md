---
title: "编排"
description: "用 Run、任务、受监督的工作者、消息与决策门协调多个智能体。"
source: "https://www.onorca.dev/docs/cli/orchestration"
---

编排是 Orca 的结构化多智能体层：**Run**（命名空间 + 协调者收件箱）、任务（Task）、调度（Dispatch）、受监督的工作者（worker）、消息与决策门（decision gate）。

当你需要明确的归属、完成追踪或 DAG 时使用它。要给另一个智能体发一条单向消息，用 `orca orchestration send --to <terminal handle or orca_session_id:<id>> --subject "<topic>" --body "<message>"`；不需要 Run 或 Task。不做监督、完全移交归属时，用 `orca-cli` 技能里的 `worktree create --agent` 或 `agent launch`。

> **实验性** 使用这些命令前，先在 Settings → Experimental 中启用编排。实验性的 Orchestration 面板及其开关暂时不可用。CLI 与运行中的 Orca 运行时通信，因此 `orca status --json` 应当先成功。

> **旧命令已退役** `orca orchestration run` 和 `run-stop`（以及 `coordinator-start` / `coordinator-stop`）**不产生任何效果**。它们返回指向 `orca skills get orchestration --full` 的恢复说明。请使用下面的 Run + worker-start 流程。

工作者可以启动辅助工作者，上限由 Settings 里的 **Nested worker depth**（嵌套工作者深度）决定。默认 4；之前设为 1 的 profile 会一次性升到 4，之后的设置保留。停止一个工作者也会停止它的辅助工作者。

## 输出

每条编排命令默认打印一个简短视图：包含下一条命令需要的 ID 与状态，最后一步是下一步该做什么。`--json` 把同样字段打印成一行 JSON（`{"ok":true,"result":{...}}`）。`--full --json` 把 Orca 返回的完整记录以格式化 JSON 打印；单独的 `--full` 打印较长的文本回执。失败或未确认的结果以非零码退出并向 stderr 写 `error: <code>: <message>`。

## 核心模型

- **Run**——持久命名空间与主收件箱。从不调度或安置工作者。
- **任务（Task）**——带规格、依赖与状态的工作项，状态取值：`pending`、`ready`、`dispatched`、`completed`、`failed`、`blocked`。
- **调度（Dispatch）**——任务在某终端上的一次执行尝试；是 `worker_done` 的生命周期权威。
- **消息（Message）**——收件箱邮件（`status`、`dispatch`、`worker_done`、`escalation`、`question`、`heartbeat` 等）。
- **决策门（decision gate）**——由协调者持有的问题，在解决之前会阻塞任务。

完成权威来自活动调度上下文。工作者的完成消息应同时带 `taskId` 和 `dispatchId`。

终端里打印的任务 ID（形如 `task_...`）是可点击链接。点击后会向 Orca 运行时查询该任务当前的调度，并聚焦被指派的终端——即使任务位于远程或 SSH 运行时也是如此。

## 推荐的受监督循环

```bash
orca orchestration run-create --objective "Split checkout QA and summarize blockers"
orca orchestration task-create --spec "Audit billing settings for mobile layout" --task-title "Billing audit"
orca orchestration worker-start --task <taskId> --worktree current --agent codex
# 或新建 worktree：
orca orchestration worker-start --task <taskId> --worktree new-child --name billing-audit --agent codex --setup run
# 可选的按工作者 model / effort（Claude、Codex、Copilot、Cursor、Antigravity、Grok、Muse、Pi；不能与 --terminal 同用）：
orca orchestration worker-start --task <taskId> --worktree current --agent claude --model <opaque-model-id> --effort high
```

`--agent` 接受工作者服务器上启用的任意 Orca 智能体 ID，例如 `claude`、`codex`、`copilot`、`cursor`、`antigravity`、`muse`、`opencode` 或 `opencode2`。`--model` 接受 Claude、Codex、Copilot、Cursor、Antigravity、Grok、Muse 与 Pi 的提供商不透明模型 ID（例如 `--agent muse --model muse-spark-1.3`，Antigravity 用 `agy models` 里的模型 slug）；Pi 接受 `provider/id` 选择器并把 `--effort` 映射到它自己的 `--thinking` 档位（off、minimal、low、medium、high、xhigh、max）；OpenCode 只在既有 worktree 里接受按启动的模型，且要求执行主机校验其 CLI 版本与模型可用性（只作用于该工作者，不改默认值）；OpenCode 仍不支持 effort。其他智能体使用其自身配置里的模型。`--effort` 必须搭配 `--model`，且仅在该智能体/模型支持相应档位时生效；对比 Orca 内置列表更新的 Codex 模型，`--effort` 接受完整的已知档位表（含 `max` 与 `ultra`），前提是所装 Codex 支持。两个标志都不能与 `--terminal`（复用既有窗格）同用。覆盖只对那次启动生效，并作为 `model` / `effort` 显示在启动回执中（`--full --json` 显示 `launch.requested` / `launch.effective`）。联邦启动要求工作者所在主机声明支持启动偏好。

新建 worktree 时省略 `--name` 可让 Orca 生成一个。

开启[聊天界面](/agents/native-chat)后，`worker-start` 以新智能体标签页相同的方式启动受支持的智能体：智能体与主机支持时以结构化聊天打开，否则以终端打开。`--terminal` 仍然复用既有窗格。

Orca 会在启动工作者之前为本地 Antigravity 子 worktree 准备好信任。此信任设置不支持经 SSH 的 Antigravity 监督。其常规智能体特性见[受支持的智能体](/agents/supported)。

工作者启动后，结束你的回合。工作者上报、提问或停止时，Orca 会唤醒协调者。在聊天里，每条消息完整到达：直接处理它。当唤醒点名一个 `check` 命令（一个终端，或一条因过大无法整体送达的聊天消息）时，运行它并处理它打印的每条消息：

```bash
orca orchestration check --run <runId>
```

工作者上报完成（在工作者的窗格中执行；带上注入的 ID）：

```bash
orca orchestration send \
 --type worker_done \
 --subject "Completed mobile audit" \
 --body "Fixed footer overlap; no follow-ups." \
 --task-id <taskId> \
 --dispatch-id <dispatchId> \
 --outcome succeeded \
 --files-modified "src/app/settings/Billing.tsx"
```

`worker_done` 必须带 `--outcome succeeded|failed`。`failed` 只表示工作者无法完成工作（如无仓库访问权限）；即使结果糟糕（如测试发现了 bug），完成的工作也算 `succeeded`——把问题列在正文里。

检查 / 恢复：

```bash
orca orchestration worker-show --dispatch <dispatchId>
orca orchestration worker-read --dispatch <dispatchId> --limit 50
orca orchestration worker-stop --dispatch <dispatchId>
# worker_done 被接受后：复用同一终端做后续调度，或释放它
#（先归档可查看的输出，再只关闭那个协调者持有的智能体终端）：
orca orchestration worker-release --dispatch <dispatchId>
# 工作者完成之后保持打开（或启动时就用 worker-start --keep-open）：
orca orchestration worker-keep-open --dispatch <dispatchId>
# --retry-of 复用失败工作者的工作区，除非传 --worktree（另一台电脑重复传 --on）：
orca orchestration worker-start --task <taskId> --retry-of <dispatchId> --agent codex
```

工作者停在权限提示上时，escalation 会点名该提示。只有人能批准它，所以在它的收尾消息到达之前继续做别的工作；如果它卡住了任务，带上理由拒绝它，工作者会换条路继续：

```bash
orca orchestration deny --dispatch <dispatchId> --prompt <approvalId> --reason "<what to do instead>"
```

如果用户在 Orca 的编排设置里打开了 **Let coordinators approve worker permission prompts**（允许协调者批准工作者权限提示），协调者也可以带理由批准。用户仍会看到 Allow 与 Deny，先答者生效。运行工作者的机器应用它自己的设置：

```bash
orca orchestration approve --dispatch <dispatchId> --prompt <approvalId> --reason "<reason>"
```

不要为了重读输出而让已完成的工作者终端一直开着——`worker-release` 之后再 `worker-read` 即可。当 release 返回 `release_pending` 或 `release_unknown` 时，不要用宽泛的 `terminal close` 代替，按回执中的恢复操作处理。

## 联邦工作者（可选）

对另一个项目或指定机器上的新 worktree，运行 `orca host list --json`（只有 `kind: environment` 的行是配对服务器；若用户给的名字匹配多种主机类型——如既是 SSH 目标又是服务器——应当询问），并对每台配对服务器比较 `orca project setups --environment local --json` 与 `orca project setups --environment <server-id> --json`。按 `projectId` 匹配，在应答机器上选择 `setupState: ready`、`repoId` 非空、`kind` 不是 `folder` 且 `hostId: local` 的行，把它的 `repoId` 作为 `--repo id:<repoId>` 传入。`hostId` 不是 `local` 的行描述的是服务器身后的 SSH 目标，无法经 `--on` 承载新 worktree：如果那是唯一的 setup，或固定机器没有可用的 setup，就不要启动——告诉用户它注册在哪、为什么用不了。在既有工作区里工作时，直接用该工作区确切的 worktree 选择器，不需要 `--repo`。

尊重用户的机器选择。完整的选择顺序与如何在 Task 规格里记录安置，运行 `orca skills get orchestration --reference references/placement-and-remote.md`。

```bash
orca orchestration worker-start \
 --task <taskId> \
 --on windows \
 --worktree new-top-level \
 --repo id:<repoId> \
 --name remote-worker \
 --agent codex \
 --setup run
orca orchestration send --to dispatch:<dispatchId> --subject "Follow-up" --body "…"
```

想把它嵌进你工作区的侧边栏树里，改用 `--worktree new-child`。过旧、无法跨机器嵌套的服务器仍会以顶层方式启动工作者，回执里带一条 `warning`。

后续命令按调度 ID 路由；不要重复 `--on`。

## 低层调度（自定义拓扑）

```bash
orca worktree create --name billing-audit --agent codex --json
orca terminal wait --terminal <workerHandle> --for tui-idle --timeout-ms 60000 --json
orca orchestration dispatch --task <taskId> --to <workerHandle> --inject
```

## 消息说明

- 默认 `check` 把所绑定 Run 最早的未读邮件作为一个投递（Delivery）返回（FIFO）并标记为已处理。`--ack <deliveryId>` 用于确认较旧 Orca（不会自动标记）的投递；单独使用时不读新邮件，搭配 `--wait` 则先确认再等待并取下一条投递。
- `--peek` / `--all` 不消费邮件，也不返回 `deliveryId`，因此单靠它们不会清空邮箱。`--all` 与 Run 的 `--peek` 最多显示 100 行。要清空邮箱，反复执行不带参数的 `check` 直到它打印 `No messages.`（`--json` 时直到 `messages` 为空）；在要求 `--ack <deliveryId>` 的旧版 Orca 上，先确认每条投递，否则 `check` 会再次返回它。
- 组地址：`@all`、`@idle`、`@claude`、`@codex`、`@opencode`、`@gemini`、`@droid`、`@grok`、`@cursor`、`@worktree:<id>`——绝不能用于 `worker_done`。
- 除 `@worktree:<id>` 外的每个组都指发送者自己 Run 的活跃调度，投递到它们的调度邮箱（嵌套协调者则是子 Run 邮箱）。不在任何 Run 里的发送者会被拒绝；`--run` 必须与受众匹配，且绝不赋予成员资格。
- Run 组不包含其所属协调者。提出阻塞问题的工作者发往 `run:<id>`。`@worktree:<id>` 包含该工作区中的协调者。
- PowerShell 中组地址要加引号：`--to "@all"`。
- `send` 会唤醒收件人。例行进展不需要发消息或唤醒时，活跃的工作者可以用 `orca orchestration task-update --id <taskId> --note "..."`（最多 500 字符）。备注显示在工作者视图中；较旧的运行时可能不支持。

```bash
orca orchestration send --to @all --subject "Heads up" --body "Pausing dispatches for a review."
orca orchestration send --to @idle --subject "Anyone free?"
orca orchestration send --to @codex --subject "Codex workers in this Run only"
```

等待期间，CLI 每 15 秒向 stderr 输出一行简短 JSON 心跳。stdout 始终是最终命令结果。

## 工作者契约

被调度的工作者会收到一段前导说明，告知如何与协调者通信：

- `worker_done` 恰好发送一次，失败也要发，并带 `--outcome`。
- 附一段简短的 `--body` 摘要：做了什么、发现了什么、还剩什么。
- 同时带任务 ID 和调度 ID，防止过期的重试完成错误的调度。
- 提问用 `orca orchestration ask`，不要用本地 TUI 提示，然后结束你的回合。Orca 会把答案作为邮件唤醒你：聊天里它会整体到达，除非太大无法塞进一条聊天消息；唤醒点名 `check` 命令时，运行它。

```bash
orca orchestration ask \
 --question "Should I update the shared component or only this page?" \
 --options "shared,page-only"
```

`ask` 记录问题并立即返回 `pending: true`。加 `--wait`（或 `--resume <message_id>`）改为阻塞等待答案；`--json` 时用 `jq -r .result.answer` 读取。

## 决策门

工作者向协调者提问用 `ask`。当协调者已建好任务 DAG、想让某任务在决策记录之前保持阻塞时，使用显式决策门：

```bash
orca orchestration gate-create \
 --task <taskId> \
 --question "Merge the shared button change into the task branch?" \
 --options '["yes","no"]'

orca orchestration gate-resolve --id <gateId> --resolution "yes"
```

第一个决议被保留。重复它算成功；不同的决议则以 `answer_conflict` 失败。

## 恢复

```bash
orca orchestration dispatch-show --task <taskId>
orca orchestration dispatch-show --task <taskId> --preamble
orca orchestration task-list
orca orchestration task-update --id <taskId> --status blocked --result '{"reason":"waiting on credentials"}'
```

只有在有意放弃编排状态时才重置：

```bash
orca orchestration reset --tasks
orca orchestration reset --messages
orca orchestration reset --all
```

`reset` 影响运行时全局的编排状态。除非本意就是清理，否则不要在其他协调者活跃时运行它。

## 工作者结束时

- **已收尾（Settled）** 指调度尝试（`worker_done` 时还包括其任务）有了结果：`worker_done` 让两者同时完成（`succeeded`）或失败（`failed`）。终端工作者未上报就退出时，Orca 将调度判为失败（任务回到 `ready`，熔断器触发则任务失败）并给协调者发邮件。`exited` 的 `stopReason` 确认进程退出。`lost` 的 `stopReason` 可能来自窗格关闭、无法确认退出或存续的重启恢复，或其他失联路径——发邮件或重试之前先用 `worker-show` 检查，因为原智能体可能仍在运行。
- **已结束（Ended）** 指会话处于休眠而非销毁。完成的工作者可以在其智能体休息时自动关闭，除非保持打开（`--keep-open` 或 `worker-keep-open`），这不改变任务的结果。记录持久保存。在本地 Orca 与声明 `orchestration.remote-owned-workers.v1` 的配对服务器上，`send --to dispatch:<id>` 可以复用符合条件的打开智能体、重开可恢复的会话，或启动后续任务；回执会说明发生了哪种。只有旧式配对服务器附着会以 `dispatch_inactive` 拒绝 `send`，此时用 `worker-start --on <server>` 开始新工作。
- **已销毁（Destroyed）** 需要进程已消失的证据。`worker-stop` 只在确认停止或退出后才收尾未收尾的工作者；否则以 `stop_unknown` 退出码 1（再次行动前先 `worker-show`）。`worker-release` 为已收尾的工作者做完成后清理（并回收启动失败遗留的活终端）：`release_pending` 在清单或重连之后重试，`release_unknown` 以退出码 1 结束——检查 `worker-show`，再不带 `--retry-request`（新的请求 ID）重试。已收尾工作者的清扫只释放有证据的退出。

沉默、超时或 `unverifiable` 的存活状态都不构成退出证据；已收尾的任务仍可能有活的或无法验证的资源。`worker-abandon` 会围栏该指派，但不杀进程也不证明退出。完整的状态词汇表运行 `orca skills get orchestration --reference references/worker-teardown.md`。

## 选择正确的命令

要给另一个智能体发单向消息，用 `orca orchestration send`。普通邮件会带着发送者头部整体送达聊天（单条聊天消息装不下的大消息会提示改运行 `orca orchestration check`）；Orca 绝不会把你的话打进终端智能体的输入框（它经 `check` 读邮件）；回执意味着邮件已存储，不等于已读。发往已完成工作者 `dispatch:<id>` 的消息，在本地 Orca 或带 `orchestration.remote-owned-workers.v1` 的配对服务器上可以改为启动后续任务；回执会说明是哪种（调度后续不要传 `--on`）。只有旧式配对服务器附着会以 `dispatch_inactive` 拒绝 `send`；被拒时用 `worker-start --on <server>` 开始新工作。shell、dev server 与 REPL 用 `orca terminal send`，绝不用它给智能体发消息。

当工作者必须上报 `worker_done`、通过协调者提问、并按任务 ID 被追踪时，用 `orca orchestration worker-start`（或 `dispatch --inject`）。

需要持久 Run 命名空间与受监督的多智能体循环时，用 `orca orchestration run-create` + 任务 + 工作者——而不是已退役的 `orchestration run` 命令。

## 完整指南

命令标志随应用演进。安装后，智能体应运行：

```
orca skills get orchestration --full
```
