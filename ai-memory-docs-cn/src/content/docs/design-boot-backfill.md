---
title: "设计：钩子之前本地历史的启动时回填"
description: "项目存储全新且外壳正恢复一个已有本地转录历史的会话时，把这段历史一次性导入存储：SessionStart 触发的分离式 `ai-memory backfill` worker，空库门控 + 引导租约 + 逐会话游标保证幂等。"
source: "https://github.com/akitaonrails/ai-memory/blob/main/docs/design-boot-backfill.md"
---


**状态：已在 `release/2.3` 实现**。这是「存储全新时预载既有会话历史」这一想法的设计过程；它增加一个默认开启的捕获行为，并触及信任边界（回溯性的不可信文本进入存储）。

**竣工注记。** 与批准计划的两处偏差，均经一次活体冒烟验证：

1. **摄取路径是 B，不是 A。** 计划推荐路径 A（复用托管工作流的 begin → link → finish 端点，以获得增量游标）。一次活体冒烟证明 A 填的是*工作流连续性台账*，不是 `sessions`/`observations`/`pages` 管线：导入后 `observation` 计数保持为零，因此历史无法经 `memory_query` 检索。实现因此**把每份转录重放进 `/hook/batch`**（与活体捕获相同的入口，正如 companion 导入器所为）：`export_transcript` 规范化原生转录，然后每个事件作为 session-start / `user-prompt` / backfill-extension 观察被 POST，归因到原始智能体外壳 + 原生会话 id。重跑冒烟确认 `sessions 0→1, observations 0→5, pages 0→1`、逐智能体 `claude-code: 1`，以及第二次运行正确的空操作。
2. **不加新租约表（V65 弃用）**。「恰好导入一次」由空库门（只引导捕获会话为零的项目）加上一个逐检出的本地哨兵（`<data_dir>/backfill-state/<hash(cwd)>`）把守，后者阻止 SessionStart 触发重复孵化。活体钩子捕获（安装时向前）与回填（安装前历史）不重叠，因此没有需要对账的双重捕获。哨兵存在之前，一个以 `O_EXCL` 创建的兄弟标记 `<hash(cwd)>.inflight` 让爆发中的多个 SessionStart 只有一个能孵化 worker（#1287）。worker 在启动时、以及每导入一个会话后重写它，结束时移除它；30 分钟无人触碰的标记属于死掉的 worker，会被接管。

`backfill --dry-run` 只规划导入；它既不创建也不覆盖本地哨兵，因此不会压制后续的自动尝试。

自动路径分离且静默运行；`📼 imported N session(s)` 摘要只在**手工** `ai-memory backfill` 时显示。`backfill --session <id>` 查找那个确切的原生会话，包括比逐外壳枚举的最新 200 个会话更老的会话。它保留适配器的检出与顶层会话检查。对 Gemini CLI，文件名里的前八个 UUID 字符帮助定位转录。页眉仍必须匹配完整会话 ID 与检出。自动扫描与 `--max-sessions` 上限仍适用于常规的最新会话列举。失败的导入总是写进 stderr（分离 worker 的 `logs/backfill.log`），包括带 `--quiet` 时。任何失败会话都让命令在发出报告后以非零退出；`--json` 仍在 stdout 产出完整报告。其他被选中的会话仍被尝试，一次尝试的哨兵策略不变。

在下一次会话的启动上下文里露出计数是一个可能的后续工作（「通知交付」一节描述了它可复用的交付路径）。

## 问题

捕获是只向前的。生命周期钩子记录的是*从安装那一刻起*的事件。如果你已经在一个项目里工作了几周（一个磁盘上的长 Claude 或 Codex 会话），现在才安装 ai-memory，那些先前的上下文一概不在记忆里。你得到一次「冷启动」：一个本该提供跨会话连续性的工具，对你正在恢复的会话一无所知。

`ai-memory doctor` 命令（随本提案一同交付）把相关的缺口变得可见：「这个外壳在这里运行过但什么也没捕获」。本提案填补它的一个具体实例：**当项目的存储全新（为空）且外壳正在恢复一个已有本地转录历史的会话时，把那段历史导入一次，让第一批整编页面反映你真正做过的事，而不是空无一物。**

## 已存在的东西（不要重建）

难的部分（读一份原生转录、净化它、把它送进存储）已经建过两次。本提案围绕既有摄取加一个*触发器与守卫*，不加新导入器。

- **`ai-memory-workstream` 转录适配器**以只读方式读每个受支持外壳的原生会话存储，按 cwd 键控，把逐外壳的路径/id 编码集中在一处（`export_transcript`、`list_native_sessions`、`discover_native_session`）。`doctor` 已经复用 `list_native_sessions`；启动回填复用 `export_transcript`。
- **`export_transcript`** 返回 `ExportedTranscript { native_session_id, events: Vec<NewWorkstreamEvent>, source_cursor, losses }`：一个有界、可净化的可见事件台账（visible-event ledger）外加一个**不透明的增量游标**。`ai-memory run` 在托管子进程退出后调用它，并以大小有界的批次（`FinishManagedRunRequest`、`event_batches`）把事件 POST 到托管工作流 finish 端点；服务器持久化 `source_cursor`，使下一次读取是增量的。这是一个可用的回填引擎，只是今天只在托管启动*之后*运行。
- **companion 导入器**（`companions/ai-memory-importer`）有 `ExternalConversation`（「经 ai-memory 的钩子 API 重放一份通用外部对话」），带着本提案需要的界限：`MAX_CONVERSATION_MESSAGES = 128`、`MAX_USER_MESSAGE_BYTES = 16 KiB`、`MAX_CONVERSATION_TOTAL_BYTES = 1 MiB`、一个专用的 `external-import` 智能体 kind，全程经净化器。
- **净化器**（`ai-memory-hooks`，`Sanitized<NewObservation>`）是从不可信文本进入存储的唯一路径，且按构造强制（不变量 #6）。
- **钩子路径上的分离后台工作**已存在：原生钩子把事件写入暂存（spool）并经单独的分离进程排放（`hook_drain_process`），使钩子保持在其 ≤200 ms 预算内（不变量 #5）。启动回填借用这一模式。

## 决策（与操作者确认）

- **默认开启**，带干净的退出方式。
- **完整项目引导**：当存储在项目中首次启动时为空，导入该 cwd 在每个受支持外壳下的*所有*本地会话，而不只是当前恢复的会话。导入有硬上限并打印一行提示。

## 设计

### 1. 触发器——SessionStart 启动握手

SessionStart 钩子已经触发并已经联系服务器（它取热上下文/交接块）。把这一次往返扩展为顺带廉价地得知：

- **这个项目的存储为空吗？** 一次带作用域的计数，与 doctor 的 `GET /admin/sessions/by-agent` 对 `(workspace, project)` 同一家族；sessions 总和 == 0 即为空。空库就是门：一个已经确立的项目绝不被回溯导入（那会重复/改写真实历史并弄乱整编）。启动回填严格是一次性的**引导（bootstrap）**。
- **回填启用吗？** `[capture] backfill_on_start`（默认 true），可被 `AI_MEMORY_BACKFILL_ON_START` 与 `.ai-memory.toml` 标记键覆盖。

若为空且启用，钩子**孵化一个分离的 `ai-memory backfill` 进程**并立即返回。钩子绝不阻塞启动，也绝不内联做导入（不变量 #5）。若不为空，或已禁用，钩子不做任何新事。

### 2. Worker——`ai-memory backfill`（新的瘦 CLI 子命令）

一个分离的、本地侧只读的 worker。对解析出的 `(workspace, project)` 与 cwd：

1. 服务器侧复查空库，并取一个**引导租约**（lease，单写入器守卫的认领，如交接/消息的认领一次），使两个同时启动的外壳不能都导入。租约以 `(workspace_id, project_id)` 为键；第二个认领者空操作。
2. 为该 cwd 跨每个受支持外壳枚举本地会话（doctor 的 `scan_local` 集合），最新在前。
3. 对每个会话，至多到下文的上限，`export_transcript(...)` 并摄取事件，挂到外壳原生的会话 id 上，使导入的会话 id 与向前捕获本会使用的相同（Claude/Codex 本地 id == 服务器会话 id）。
4. 持久化每个会话的 `source_cursor`，使后续真实恢复从回填停止之处增量继续，不重复捕获重叠部分。
5. 向操作者的下一个表面打印一行提示：`📼 ai-memory imported N prior local sessions (~M events) for this project. Opt out with AI_MEMORY_BACKFILL_ON_START=0.`

手工控制：`ai-memory backfill` 可手工运行（幂等），带 `--all-sessions` / `--session <id>` / `--dry-run` / `--force`（显式重新导入非空存储），供想在启动路径之外使用它的操作者。

### 3. 摄取路径——两个选项

`export_transcript` 的事件是 `NewWorkstreamEvent`。两种落地方式：

- **(A) 复用托管工作流 finish 端点**（`FinishManagedRunRequest` + `source_cursor`，按 `event_batches` 分批）。最佳契合：游标与增量语义已存在，服务器已整编工作流台账。代价：它目前耦合到一个托管的*运行*生命周期（一个 `WorkstreamCheckpoint`、一个 `exit_code`）；回填没有活着的子进程，因此需要「无运行即 finish」的入口，意味着为钩子前历史造一个合成的/被收养的工作流。
- **(B) 作为净化后的钩子观察重放**（导入器的做法）。更简单、无生命周期；与普通捕获/整编路径整合。代价：需要 `NewWorkstreamEvent → NewObservation` 映射与自己的幂等机制（没有内建游标）。

**推荐：(A)**，扩展一个无生命周期的 finish 端点「import」变体。它端到端保住增量 `source_cursor` 契约（对步骤 4 至关重要：回填历史与恢复的活会话之间的重叠绝不能被捕获两次），并复用服务器既有的工作流整编而不是发明一个观察映射。游标是偏好 A 的主要理由。
### 4. 幂等与重叠

三道守卫，全部复用既有机制：

- **空库门：** 只有空存储引导；有数据的存储绝不被自动路径触碰。
- **引导租约：** 逐项目认领一次（交接/消息模式）防止同时启动下的并发双重导入。
- **逐会话 `source_cursor`：** 导入会话的游标被持久化，所以当操作者的活恢复随后产生新事件时，向前捕获从游标*之后*继续。没有事件既被回填又被活捕获。

### 5. 上限（硬性的，不可协商）

完整项目引导可能很大（单个真实 Codex 会话约 1.85 万事件）。给一切设界，默认值以保护启动与单写入器行为者为考量：

- `max_sessions`（例如每项目最新的 25 个本地会话）。
- 整个引导范围的 `max_events_total` 与 `max_bytes_total`。
- `max_events_per_session`（宁要广度，不要一个巨型会话）。
- 逐事件/逐消息字节上限继承自净化器 + 导入器常量。
- 以既有的大小有界批次摄取；绝不做一次无界 POST。
- 碰到上限时：导入装得下的（最新在前），把截断记进 `losses`，在提示中打印。绝不无痕静默丢弃。

竣工时（#3212）：一个会话按转录分页读取，至多 16 页、50,000 事件与 128 MiB 缓冲的钩子载荷，且事件数绝不超过该运行 50,000 事件总量中剩余的部分。触顶的会话导入装得下的事件，最旧在前，并在 stderr 打印上限。重跑不会越过上限继续；摄取键使重复的前缀成为空操作。一个不前进的分页游标在 POST 任何东西之前就使该会话失败。

### 6. 安全

回溯文本与活钩子文本同样不可信，因为它是旧的模型/工具输出。

- **绝不绕过净化器。** 每条导入记录都过同一个 `Sanitized<NewObservation>` / 工作流净化边界与同样的上限。e2e 金丝雀秘密必须像从活体正文一样从回填正文中被 scrub。
- **捕获排除被遵守。** 最近 `.ai-memory.toml` 的 `[capture] ignore_paths` 同样适用于回填路径，不只活钩子。竣工时（`commands/transcript_capture.rs`），每条导入的工具调用都按其智能体的钩子形状重建（`ai_memory_hooks::tool_call_payload`）并由检出的 `CapturePolicy` 检视——与活钩子使用的同一张决策表。转录里与钩子叫法不同的工具按钩子的名字与字段重建（Codex 带 `{cmd, workdir}` 的 `exec_command` 变成 `Bash`）。Claude Code 与 Codex 逐记录记录工作目录（每行、每回合上下文）；适配器给每个事件标上它，导入由它解析相对参数与策略，回退到会话 cwd。一次活钩子会改道到另一检出的调用，以及一个记录 cwd 在本检出之外的事件，必须通过那个检出的准入门（`checkout_admits_capture`）、解析到与本检出相同的服务器 profile 路由（`delivers_to_same_server`）与相同项目（`routes_to_same_project`：来自 `hook_scope` 的同一组路由提示，且当这些把项目留给服务器时，是相同的仓库与标记边界，或仓库之外相同的目录），否则被丢弃；导入把每个事件归到一个项目之下，因此钩子会归到另一项目的事件被排除而不是错归。被改道的调用还要服从目的地的策略。压缩、检查点与注记事件服从同样的记录 cwd 检查。Claude Code `!` 命令的输出——被记录为以 `<bash-stdout>`/`<bash-stderr>` 或 `<local-command-stdout>` 块开头的用户消息——无论块里装着什么都丢弃，因为活捕获从不收到它。Claude Code 适配器还排除外壳为后台任务自行写下的用户回合（`origin.kind` 为 `task-notification`，或一个 `<task-notification>` 块：被监视命令的输出、完成的后台命令或智能体），这些没有提示钩子会收到，并把压缩摘要（`isCompactSummary`）记录为压缩事件——回填不 POST 它。匹配器不认识的工具（未知家族）只保留其家族（无论有无策略），与活服务器为它存储的一致；结果 id 匹配不到任何已记录调用、或根本没有调用的结果也是如此；台账占位符只保留家族与一个服务器校验接受的调用 id，绝无工具名。Drop 在 POST 任何东西之前同时移除调用与其结果；仅元数据决策以钩子的仅元数据正文连同其 `_ai_memory_capture` 协议 POST，服务器从其允许清单校验并重建。结果按原生 id 与其调用配对；没有时它取自上一条用户消息以来所有调用中最严格的决策，而 id 匹配不到调用或没有调用的结果在策略之下被丢弃。被保留的事件不携带协议：其正文是规范化的转录记录，不是服务器复查要读的原生载荷，服务器也从不收到 ignore 模式。`ai-memory run` 的台账在其分段上传前应用同样的决策。两者还应用钩子的仓库准入门（`checkout_admits_capture`）：在 allowlist 捕获模式下，没有标记文件的检出什么都不导入、提示词包括在内，恰如活钩子在那里什么都不发出；手工 `ai-memory backfill` 会说明这一点并在联系服务器之前停止。
- **空库 + 租约**防止回填覆盖或竞态一个已确立项目的真实历史。
- **Windows 上分离执行保持隐藏。** Git CLI 兜底与仓库探测使用 `CREATE_NO_WINDOW`，且一次回填按外壳缓存会话目录，而不是为每个选中会话重复同一检出探测。
- **多用户姿态。** 在共享服务器上，默认开启的长期本地历史回溯导入比单用户机器更敏感。回填归因到启动的操作者，只导入进*空*的项目作用域，并可通过标记逐项目退出。考虑把自动路径门控到默认（环回/单操作者）姿态，并在 `deployment_distinguishes_operators()` 的服务器上要求显式 `ai-memory backfill`（下文开放问题之一）。

### 7. 退出与配置

- 配置里 `[capture] backfill_on_start = true`（默认）。
- `AI_MEMORY_BACKFILL_ON_START=0` 环境变量覆盖（一次配置读取路径：在 `Config::load` 里读，绝不临时拼凑）。
- `.ai-memory.toml` 标记键，让特定项目无视全局配置退出（仿照 `ignore_paths` 的项目级作用域）。
- 无论自动设置如何，手工 `ai-memory backfill` 始终可用。

### 8. 外壳覆盖

恰好是拥有只读原生转录适配器的集合（doctor 的 `SCANNED_HARNESSES`）。存储不可读/缺席的外壳什么也不贡献。与 doctor 一样，回填绝不发明它读不到的历史。

## 与 `ai-memory doctor` 的关系

两个命令互补。doctor 检测覆盖缺口（一个外壳在这里运行过但什么也没捕获）；回填填充它首次启动的那个具体实例。文档应当互相交叉链接：doctor 是持续检查，回填是一次性引导。

## 测试计划

- **纯函数**：上限强制（会话/事件/字节、最新在前的截断）、空库门决策、启用/禁用解析、重叠/游标簿记。
- **检测器复用**：回填的本地枚举共享 doctor 的 `scan_local`；植入转录夹具模式扩展为「把植入的 Claude 会话导出并摄取进空的内存存储，断言观察落地、被净化、恰好一次」。
- **幂等**：跑两次回填 → 第二次空操作（租约 + 非空门）；回填之后的活恢复不双重捕获重叠（游标）。
- **安全**：植入转录中的金丝雀秘密被 scrub；植入文件工具事件中的 `ignore_paths` 命中被丢弃。
- **多会话**：两个并发启动 → 恰好一次导入（租约认领一次），另一个空操作。这是不变量 #16 的并发形状，在集成层级证明。

## 开放问题——竣工时已解决

这些是实现前的问题；已交付的特性（见顶部**竣工注记**）逐个解决了它们：

1. **摄取路径 A vs B：** 裁决为 **B**（经 `/hook` 重放）。一次活体冒烟证明路径 A 填的是工作流连续性台账而非可检索的记忆管线（observation 计数保持为零），因此被放弃。
2. **共享服务器默认：** 交付为**默认开启**，带 `AI_MEMORY_BACKFILL_ON_START=false` / `--no` 式退出；空库门使它在任何姿态下都安全（它只引导空项目）。
3. **通知交付：** 自动路径分离且静默运行；摘要在手工 `ai-memory backfill` 时显示。在下一次会话的启动上下文里露出它仍是可能的后续。
4. **整编质量：** 在硬上限之后交付（最新 25 个会话 / 5 万事件）并持续迭代；专项评测仍是后续工作。

## Semver

增量（新子命令、新配置键、新默认开启行为、无破坏性变更）→ **minor**，目标 `release/2.3`。
