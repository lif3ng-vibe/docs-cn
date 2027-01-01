---
title: "外部生命周期捕获"
description: "拥有外壳生命周期的编排器可经 `/hook/batch` 向共享 ai-memory 服务器发送生命周期事件：逐执行抑制原生捕获、保留交接与 MCP、有序批次与稳定的重试标识。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/external-lifecycle.md"
---

观察自己智能体的编排器（orchestrator）可以经 `/hook/batch` 向一台共享的 ai-memory 服务器发送生命周期事件。框架适配器属于核心之外；服务器继续掌管存储、检索、整编（consolidation）与持久记忆。

若要有意的写入、查询与交接而不带生命周期捕获，从[程序化记忆指南](/programmatic-memory/)开始。

## 启动前先选定一条捕获路径

在你启动的外壳（harness）环境里，把 `AI_MEMORY_CAPTURE_OWNER` 设为你的生产者命名空间，例如 `example.runtime`。任何非空白值都会让该进程及其继承子进程选择加入外部捕获。未设置、为空或纯空白的值保持正常的原生捕获。

```text
Orchestrator
  |-- launches harness with AI_MEMORY_CAPTURE_OWNER=example.runtime
  |-- records its lifecycle events with stable IDs
  `-- sends those events through POST /hook/batch

Harness
  |-- installed hooks keep delivering supported startup context
  `-- MCP keeps providing recall and deliberate memory writes
```

更新后的原生 hook 命令、POSIX/PowerShell 钩子包（hook bundle），以及生成的 OpenCode/OpenCode 2/OMP/Pi/OpenClaw 集成都识别该变量。升级后重新执行 `install-hooks`，以刷新暂存（staging）的脚本或生成的代码。更老的安装不认识这个上下文。

| 职责 | 外部捕获之下 |
|---|---|
| 原生生命周期观察（observation） | 在暂存（spool）、排队或 POST 之前即被跳过 |
| 原生 CLI 钩子排放（drain）与 SessionStart 补跑（backfill） | 跳过 |
| 受支持的交接、简报与收件箱通知投递 | 保留（`claim=0` 提供待处理交接而不消费它们） |
| 交接/会话感知 MCP 使用的原生身份 | 保留 |
| MCP 召回与有意写入 | 不变 |
| 仓库捕获策略 | 生产者在排队每个事件之前检查并应用它 |

Claude Code 经 `SessionStart` 请求启动上下文，Kimi Code 则经 `UserPromptSubmit` 请求，因为它会丢弃 `SessionStart` 的输出。在 `AI_MEMORY_CAPTURE_OWNER` 之下，交接查找发送 `claim=0`：服务器仍能解析项目并按 ID 宣告一条开放交接，把交接接力棒（baton）留给下一个交互会话或一次显式的 `memory_handoff_accept` 调用，而不被消费。

### 在自动化运行上跳过钩子捕获

当脚本或编排器启动不应留下任何会话历史的短命自动化外壳（`claude`、`codex` 或任何其他受支持客户端）时，你可以设置 `AI_MEMORY_CAPTURE_OWNER` 而不挂接外部 `/hook/batch` 生产者：

```bash
AI_MEMORY_CAPTURE_OWNER=automation claude -p "Check the build failure"
AI_MEMORY_CAPTURE_OWNER=automation codex exec "Run the migration check"
```

任何非空白标签都会在全部四个钩子前门上激活该守卫（guard）：原生 `ai-memory hook` 命令、POSIX shell 包、PowerShell 包，以及生成的 OpenCode、OpenCode 2、OMP、Pi 与 OpenClaw 插件。每个前门都在钩子运行时从进程环境读取 `AI_MEMORY_CAPTURE_OWNER`，因此重新执行 `ai-memory install-hooks --apply`、`ai-memory setup` 或 `ai-memory upgrade` 都能保留跳过行为，无需手工修改 `~/.claude/settings.json` 或 `~/.codex/hooks.json`。

在该自动化启动器的环境里设置该变量后，钩子不记录任何会话、观察（observation）、暂存（spool）文件或整编作业。MCP 召回工具对自动化智能体仍然可用，`SessionStart` 交接查找使用 `claim=0`，因此待处理的交互交接保持开放。

这是继承的进程上下文，不是服务器配置、安全身份，也不是租约（lease）。不要把它放进共享服务器的环境或全局 shell 配置。不带它的独立启动照常捕获。在一个进程里承载多个智能体的运行时会把这个变量作用于其安装的全部 ai-memory 集成；更细的捕获所有权必须由它自己管理。

该上下文生效时，`ai-memory hook --check-capture` 报告 `external_capture: true` 与 `admits_capture: false`。它不执行任何摄取或交接投递。生产者命名空间本身不会被打印，也不做认证。

外部生产者的预检（preflight）用 `policy_admits_capture`：它忽略捕获所有权，但检查仓库策略、事件资格、排除项、作用域完整性与服务器 profile 解析。部分作用域与被拒绝的 profile 返回 `false`。排队之前先应用 `disposition`，包括仅元数据的剥离（metadata-only stripping）。`scope` 含净化后的本地路由提示，每条至多 512 字节；超长提示被省略，预检失败即拒绝（fail-closed）。`scope_resolution` 区分显式、部分、服务器派生与不可用作用域。`server_may_remap` 警告服务器可能选择不同的坐标。原生路由取值不受该检查界限影响。

`ai-memory doctor` 报告这次调用是否把原生捕获委托了出去，并显示其已认证的机器身份。它的逐智能体计数会标记拥有多个捕获来源（原生事件或不同 extension，包括补跑）的会话。更老的服务器把这些字段留作未知；混合计数是一个诊断信号，不是重复的证明。

## 复用公共事件契约

对接活的外壳时，发送它实际的线协议（wire API）`agent`（例如 `claude-code` 或 `codex`）与原生 `session_id`。使用与其其余原生集成相同的会话 ID、cwd、作用域与已认证操作者。请求体里的会话 ID 优先于查询参数。只把摄取 ID 换成编排器的逻辑智能体 ID，会把它与原生交接/MCP 身份分离开。

为每个事件使用显式的 `workspace` 与 `project`。保留规范的生命周期名（`session-start`、`user-prompt-submit`、`post-tool-use`、`session-end` 等）与受支持的外壳 payload 形状。`session-end` 表示执行结束，而非一个回合完成。只含未知事件的会话对自动摘要而言不是实质会话。

为标注出处（provenance），设置 `extension=<producer-namespace>` 与显式的 `source_event=<event-name>`。要在已识别事件上保留命名空间，两者都需要。`extension` 接受至多 64 个 ASCII token 字符；`source_event` 接受 128 个。允许字母、数字、`.`、`_`、`-` 与 `:`。这些字段描述来源；它们不扩展核心事件枚举，也不保留任意元数据。

眼下请把逻辑智能体、父子关系与工作流 ID 保留在适配器侧的状态里。不要挪用原生 `agent_id` 字段：一些外壳 payload 把它们用作子智能体标记。既有的托管工作流（managed workstream）`managed_run` 字段也有自己的租约（lease）、台账（ledger）与交接行为。

### 稳定的重试标识

`ingest_key` 是既有的项目作用域键——摄取键（ingest key），独立于 `extension`。从稳定的事件身份一次性构造它，并在投递之前与事件一起持久化。绝不靠哈希提示词/工具内容来判断事件是否相同。

例如，使用 Node 的适配器可以这样派生一个 64 字符的键：

```javascript
import { createHash } from "node:crypto";

function ingestKey({ producer, actor, agent, sessionId, sourceEvent, eventId }) {
  const identity = JSON.stringify([
    "external-capture-v1", producer, actor, agent,
    sessionId, sourceEvent, eventId,
  ]);
  return createHash("sha256").update(identity, "utf8").digest("hex");
}
```

这里 `actor` 是适配器侧稳定的操作者命名空间，绝不是 bearer token。把 `eventId` 在其中唯一的那些坐标包含进去。拥有生产者级唯一事件 ID 的适配器可以用更小的元组。让它的编码与取值跨进程重启与实现语言保持稳定。

相同的生产者/事件身份在重试时产生相同的键。不同的事件 ID 或生产者命名空间即使 payload 相同也产生不同的键。在两个 extension 下复用原始事件 ID 作 `ingest_key` 并**不会**给它加命名空间。键接受 1 到 64 个 ASCII 字母、数字、`_` 或 `-`。畸形键会回退为无键摄取，所以发送前先校验它们。

服务器在一个事务里认领键与观察。已完成的回放被跳过；待处理的回放恢复下游工作而不插入另一条观察。普通客户端键在 **30 天**后过期。保留的、由服务器校验的 `recovery_<55 hex>` 命名空间只供原生转录恢复/补跑使用，并保持绑定到其实际存储的会话，直到该会话或项目被删除。这是有界的重试保护，不是永久去重，也不对每个 wiki 副作用提供精确一次（exactly-once）保证。

### 有序批次与恢复

一个批次使用既有的 `{url, body}` 条目数组：

```json
[
  {
    "url": "/hook?event=user-prompt-submit&agent=claude-code&workspace=team&project=app&extension=example.runtime&source_event=user-prompt-submit&ingest_key=example-runtime-run-17-prompt-4",
    "body": {
      "session_id": "native-session-17",
      "cwd": "/work/app",
      "prompt": "Continue the parser fix."
    }
  }
]
```

用普通的 bearer 认证把这份 JSON 发给 `POST /hook/batch`。每个条目里的 URL 提供事件查询；服务器不会抓取那个 URL。上面的短键假设运行时分配了生产者级唯一的 run ID。事件 ID 作用域更窄时用元组配方。

- 一个批次至多容纳 256 个条目。既有的请求体限制与净化照常适用。
- 批次处理内联进行，按数组顺序。并发请求之间没有全局顺序，一个批次也没有全有或全无的事务。
- 有 `accepted_indices` 时优先使用它。否则 `accepted` 是连续的已确认前缀。把每个未确认条目都保留下来供重试。
- `results` 按索引顺序为每个已确认索引包含一个 `{index, outcome}`，什么都没确认时是空数组。结果取值为 `stored`、`replayed`、`resumed`、`ignored_end`、`dropped_policy`、`dropped_subagent`、`dropped_unauthorized`、`dropped_collision` 与 `dropped_invalid`（SessionStart 之外没有会话 id，或会话已被清除）。丢弃是一种终结性确认。更老的服务器省略 `results`；中继（relay）把这些回执（receipt）记为 `unknown`。
- 被限流的来源可以被跳过而其他来源继续推进。即使在 HTTP 429 或部分失败时也要检查确认；`failed_index` 标出在先前跳过之后发生的处理失败。一个确认也可能意味着一次有意的策略丢弃，或一个永远无法存储的事件（除会话开始之外都没有会话 id），而不是一条新观察。
- 超时或响应丢失时，原样重试条目与键。饱和时退避，而不是打开无上限数量的请求。

离线/重启恢复很重要时，维护一个持久的生产者侧队列。可选的[生命周期中继](https://github.com/akitaonrails/ai-memory/tree/main/companions/ai-memory-relay)用一个单独的 CLI 提供一条。它接受来自编排器的事件，并在一个批次里只发送每个会话的第一个待处理事件。

发送会话的终结事件之前，先冲刷该会话更早的事件。顺序要紧的会话内部串行化投递；不同会话可以并发共享服务器。迟到的观察与更晚的终结事件走既有的恢复会话行为。停止父进程不会为子进程合成结束；那些生命周期跃迁必须由编排器上报。

`POST /hook` 仍然可用，但其 `202` 响应先于持久化。生产者需要内联处理确认时优先用 `/hook/batch`。会话属于首次捕获它的那个智能体。在另一个智能体名下点名它的事件会被丢弃（批次里为 `dropped_collision`）。服务器见过一次之后，对同一调用者后续点名该会话的 `POST /hook` 事件，会以 `409` 与 `{"error":"agent_mismatch","bound_agent":"<agent>"}` 作答。把 409 当作终结：用同一标签重发该事件不可能成功。

## 边界

该变量不会抹掉或取消既有的暂存条目。显式的 `hook-drain` 与其他独立钩子仍可投递那份积压。生成的集成也保留其既有的队列处置行为，可能会排放先前捕获的事件。在执行的第一个事件之前就选定捕获所有者；中途切换无法对已被独立路径生产出来的事件去重。

原生助手捕获（`--capture-assistant`）为该回合的 Stop 派生一个单独的 `ai-memory hook`。生成的 Pi 与 OpenCode 2 extension 会在那次派生之前排放它们的直接钩子队列，因此在线路径上 Stop 排在该回合已入队的提示词与工具事件之后。这种顺序是尽力而为且仅限在线：一个失败的被排队事件会被暂存并在另一次排放中恢复，所以它跨离线积压或跨进程重启的顺序没有保证。`agent_end`（OpenCode 2 里是 execution）处理器以即发即忘（fire-and-forget）方式调用漏斗，因此排放绝不阻塞回合。

手动补跑、导入器、`finalize-session` 与经 `ai-memory run` 的托管转录导入保持既有行为。不要把它们当作同一执行的独立生命周期生产者组合起来。外部捕获不会关闭原生外壳转录文件或其他厂商的钩子。

认证、所有者检查、准入（admission）规则与净化仍然生效。一个批次里的所有条目共享一个已认证身份；代表多个用户时按操作者拆分批次。`extension` 是自我声明的出处，捕获变量不授予任何权限。项目访问模式（access mode）与授权（grant）适用于 DB 用户 token。页面对已授权的项目成员共享；会话与交接所有权仍然适用。生产者命名空间只提供出处。见[多用户归因](/users/)。

本机制不引入任何框架适配器、工作流引擎、通用插件运行时或 OpenTelemetry 采集器。未来的 OpenTelemetry 适配器可以在边界上映射会话与工具调用身份。让摄取生产者身份与模型提供方（provider）保持分离，并保留 ai-memory 既有集成所需的原生会话身份。
