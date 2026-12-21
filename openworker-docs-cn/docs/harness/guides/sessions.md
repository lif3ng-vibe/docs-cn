# 会话与恢复

智能体是一个可复用的定义。会话（session）则是它持久化的对话与执行状态。发送一条消息会启动一次运行（run）；运行会暴露事件，并最终给出结果或中断。请把会话引用（session reference）保存在你的应用数据库中。

使用 `session.state()` 查看当前活动、待处理的交互和未完成的定时器。重启之后，应重新挂接（reattach）到已保存的会话，而不是创建替代会话。重连/重放并不意味着重放副作用。如果某个操作的结局未知，请先查看其状态再重试。

## 智能体身份与工作区

智能体名称用于标识已持久化的定义。更改指令或其他定义字段通常需要新的名称。完全相同的注册是幂等的。本地应用工具的修改，参见[工具变更与已保存的会话](#工具变更与已保存的会话)。使用会话审批 API 在人工审批与 LLM 审查之间切换。

显式指定 `workspace` 可以选择工作目录。省略它通常会分配一个私有的暂存工作区（scratch workspace）。`scratch: false` 要求显式指定工作区；`scratch: true` 则不能与显式工作区同时使用。暂存工作区并不保证自动删除。请把状态保存在工具可访问的文件之外，并在应用回调中自行限定目录范围；工作区并不是操作系统沙盒。

## 应用重启后继续

把会话引用与应用的对话及所有者记录一起保存：

```typescript
const session = await agent.newSession();
const reference = session.reference(); // Persist in the application's database.
await session.run('Investigate this support request.');
```

在以相同的持久化状态启动 harness 并注册相同的智能体定义之后，加载该记录并重新挂接：

```typescript
const session = await agent.resumeSession(reference);
const state = await session.state(); // Inspect pending work or interactions first.
// Submit a new message only when the session is ready for it.
const result = await session.run('What should we do next?');
```

你的应用在加载引用之前应先完成用户鉴权。恢复会使用已保存的执行状态；它不会把旧的工具调用当作新任务重新执行。如果使用仅存于内存的凭据存储，请在启动时恢复模型凭据。

由 SDK 智能体定义创建的会话，只要智能体、工具定义和执行策略相同，就能在兼容的运行时构建之间延续。当相关设置与已保存的执行标识（execution identity）一致时，运行时还可以升级来自已发布的 beta.3 与 beta.5 运行时的会话。如果执行标识不兼容，恢复会返回 `SessionExecutionMismatch`。此时请使用原来的运行时与配置来打开该会话。

## 每轮的上下文与限制

对于会在轮次之间变化的应用侧偏好，TypeScript 中使用 `instructionAddendum`，Rust 中使用 `TurnOptions.instruction_addendum`。附录（addendum）会伴随该轮中的每一次模型调用和重试，能在恢复后保留，并包含在 before-model 钩子（hook）所检查的组装请求之中。用户输入护栏作用于用户消息，而不是这个应用侧字段。它随轮次一起存储，而不是作为用户对话记录文本存储，并且到下一轮就会失效。用户提供的文本请放在用户消息里；附录不会授予工具、审批或沙盒访问权限。

```typescript
const run = await session.send("Suggest names for my app.", {
  submissionId: "naming-turn-42",
  instructionAddendum: "Prefer .ai domains. The application budget is $40.",
  limits: {
    maxModelCalls: 8,
    maxOutputTokens: 60000,
    maxOutputTokensPerCall: 24000,
    summaryTokens: 512,
  },
});
```

`maxOutputTokensPerCall` 默认为 8,192，作用于每一次工作模型调用。该轮剩余预算可能会将其进一步压低。`maxOutputTokens` 是该轮的输出总预算，包含最终摘要的预留额度；提高单次调用上限并不会增加这个总量。可以把限制设置在智能体上作为默认值，或设置在 `send` 上仅对一轮生效。所选模型必须支持所请求的单次调用上限。复用同一个提交 ID 要求消息、上下文、限制和安全选项完全一致；附录一旦改变，就是带有新提交 ID 的新一轮。

## 引导自动批准器与压缩器

**源码预览**：请使用配套的更新版运行时。对于内嵌 Rust 会话与托管子进程的 TypeScript 会话，`autoApproverContext` 会向动作审查者提供应用事实与审查指引。`compaction.additionalInstructions` 则添加摘要指引。两者都可以设置在智能体、新会话或单轮上。

<!-- sdk-tabs -->
### TypeScript

```typescript
const session = await agent.newSession({
  autoApproverContext: "Staging workspace. Ask before publishing.",
  compaction: { additionalInstructions: "Preserve decisions and unfinished tests." },
});
await session.run("Continue.", {
  autoApproverContext: "For this turn, changes must remain inside src/.",
  compaction: { additionalInstructions: "Keep the migration checklist." },
});
```

### Rust

```rust
let session = agent.new_session_with(
    SessionOptions::default()
        .auto_approver_context("Staging workspace. Ask before publishing.")
        .compaction(CompactionOptions::additional_instructions(
            "Preserve decisions and unfinished tests."
        ))
).await?;
let run = session.send_with_options("Continue.", TurnOptions {
    auto_approver_context: Some("Changes must remain inside src/.".into()),
    compaction: Some(CompactionOptions::additional_instructions("Keep the migration checklist.")),
    ..Default::default()
}).await?;
let result = run.result().await?;
```
<!-- /sdk-tabs -->

优先级为：智能体 → 会话 → 轮次。省略的字段会继承上一级；空字符串会清除该作用域上继承的指引。轮次级覆盖在恢复后依然生效，并作用于该轮中的重试和工具后续调用。它们不会改变下一轮的默认值。在指引发生变化的情况下复用提交 ID 会失败。

每个字符串最多支持 32,000 个 UTF-8 字节，且不允许出现 NUL。指引与用户历史分开存储。审查者上下文不会启用自动批准，也不会授予工具访问权限：自动批准和审查者模型需要分别配置。硬性策略检查仍然最先运行；审查者不可用或不确定时，会改为询问人工。压缩指引是对必需摘要结构的补充。这些会话/轮次覆盖尚未由服务集群 REST 客户端暴露。

## 附加文件

SDK 支持把图像、PDF 和 UTF-8 文件作为有序的用户消息内容。便捷形式与交错形式、存储限制以及护栏行为，参见[附件](attachments.md)。

## 导入对话

只有创建新会话时才使用 `initialHistory`。常规恢复应当续用已有的会话引用。可移植的导入格式支持纯文本的用户/助手消息以及已完成的工具调用/结果：

```typescript
const session = await agent.newSession({ initialHistory: [
  { type: "user", text: "Check Atlas." },
  { type: "tool_call", callId: "old-lookup", name: "app__lookup",
    arguments: { name: "Atlas" } },
  { type: "tool_result", callId: "old-lookup", output: '{"available":false}' },
  { type: "assistant", text: "Atlas is taken." },
] });
```

导入的调用只是历史数据，永远不会执行。导入会在创建会话之前校验整份对话记录，且历史与新会话一起提交。非空对话记录必须以用户消息开头。每个工具调用都必须恰好有一个匹配的结果；重复 ID 和未完成的调用会被拒绝。限制为：最多 256 条记录；text/arguments/result 各自不超过 256,000 字节；序列化总量不超过 512,000 字节；参数嵌套最多 32 层。工具参数必须是对象。

该格式不接受系统消息、审批、运行时内部通知、图像或提供商私有的推理/签名数据。请把应用的对话记录转换为可移植字段，而不是直接传入提供商的原始 JSON。如果提供商要求带签名的推理元数据才能重放旧的工具调用，请恢复原来的 harness 会话，或者改为导入纯文本的对话摘要。导入永远不会恢复权限授予或进行中的操作。

导入只校验结构和边界；它不会对旧对话记录追溯执行用户输入护栏或工具结果钩子。应用必须在导入之前对迁移内容做净化处理。before-model 钩子可以在下一次模型调用之前检查组装后的请求，包括已导入的历史。

## 审批与提问

在你的 UI 中呈现持久化的审批/提问中断，然后把用户的真实回复发送回去。在智能体定义中配置决策路径：

| TypeScript 模式 | 行为 |
| --- | --- |
| `always`（默认） | 请求人工决策，除非有效的会话授权（grant）已覆盖该工具。 |
| `only` 加工具列表 | 对列出的工具请求审批；未列出的普通工具按应用策略自动批准。 |
| `auto` 加 `reviewerModel` | 由一个显式指定的 LLM 审查符合条件的调用：允许则执行，拒绝则返回拒绝，不确定时请求人工输入。 |
| `never` | 跳过审批审查；硬性安全检查仍然生效。 |

Rust 提供 `Approvals::Always`、`Only`、`auto(model)` 和 `Never`。自动审查可以包含只读工具。硬性拒绝和有效的会话授权会最先检查。特权子项/类型创建操作有附加要求；未列入 `only` 列表并不会自动豁免它们。

如果每一次变更都需要一张新卡片，请使用 `once`。`session` 授权覆盖整个工具（包括不同的有效参数），在重启后依然有效，并且不会覆盖硬性检查。提问与审批决策是相互独立的。完整的流式审批循环参见[完整的流式审批循环](streaming.md#带工具审批的流式输出)。

类型化的 `auto_approved` 摘要目前描述的是应用策略批准，而不是模型审查结论。原始的 `interaction_required` / `interaction_resolved` 事件可能包含 `data.review.verdict`、一个可安全展示的 `reason`、`origin` 以及嵌套的 `call.call_id`；请妥善处理缺失或被保留的内容。被拒绝的工具结果会告诉工作模型不要重试或规避该拒绝，但目前不包含审查者的理由。应用可以自行展示日志中可安全展示的理由。

无工具的指南（guide）型智能体可以禁用可选工具、记忆、规划和定时任务。自动跳过提问是一项独立设置，而不是一种授权模式。

带有应用工具的智能体也可以选择退出隐式会话工具：

```typescript
const agent = harness.createAgent({
  name: "naming", instructions: "Help the user choose a name.",
  tools: ["app.lookup"],
  builtinTools: { askUser: false, readHistory: false },
  defaultModel: { provider: "OpenAI", name: "YOUR_MODEL_ID" },
});
```

省略 `builtinTools` 会保留现有行为：只要所选工具目录非空，提问/历史工具就会随之启用，而完全无工具的智能体则两者都不会得到。显式设为 `true` 会启用该内置工具，包括在原本无工具的智能体上。被禁用的工具不会出现在提供商请求中，意外的调用会被拒绝。这些设置属于不可变的智能体定义；更改它们需要新的智能体身份和新的会话。

这些 API 需要更新版的原生运行时和 SDK 包。客户端会在发送新选项之前检查宿主能力。省略这些选项可以在升级后保留既有的智能体定义和会话 schema 摘要。

## 独立子智能体

在普通智能体上启用委派，然后让它的模型创建子智能体并向它们发消息。配置方式、面向模型的工具以及工作区行为，参见[子智能体与团队](subagents.md)。

## 团队

需要具名的智能体类型、看板通信以及可配置的沙盒位置时，使用显式的团队。参见[团队与独立子智能体的对比](subagents.md#选择智能体的协作方式)。

### 工具变更与已保存的会话

在宿主目录（catalog）中注册工具并不会把它们授予已有的会话。会话绑定的工具决定了它能调用什么。把新注册的工具显式授予已有会话的 API，需要对会话工具绑定和策略解析做单独的改动。

设想的 API 是 `session.addTools(["app.lookup"])`。受信任的调用方会在轮次之间添加已注册的工具，运行时会先依据应用和集群策略检查这些工具的路由与权限，然后才持久化扩充后的列表。新工具将沿用该会话既有的审批模式。该 API 已列入计划。

当执行过程发现目录已更新时，运行时会对比绑定到该会话的工具。与这些工具无关的目录变更不会影响这些绑定。描述符发生变化会使该工具的既有决策失效，并要求重新审批。描述符缺失会使该工具不可用，其余工具仍可使用。`tools_bound` 日志事件会报告发生变化和不可用的别名。当已保存的会话重新开始执行时，客户端可以展示这一事件。

仍然匹配的旧版目录指纹会保留该会话的审批。如果不一致，运行时会保留 bundle 的工具列表并要求重新审批，因为旧哈希无法识别具体是哪些变更。这一比较只针对目录发现。单独固定的宿主可执行文件、已安装的 bundle 和资源策略仍然必须一致。

通过 `registerTools()` 注册的应用工具定义默认是被固定的。在使用 SQLite 和 `sandbox: "off"` 的本地开发中，可以以 `toolFingerprinting: false` 启动 harness，以便修改独立智能体的应用工具并保留其已保存的对话。

```typescript
const harness = await Harness.start({
  stateDir: appStateDir,
  sandbox: "off",
  toolFingerprinting: false,
});
await harness.registerTools(appTools);
const agent = harness.createAgent({ ...agentDefinition, tools: currentToolNames });
const session = await agent.resumeSession(savedReference);
```

编辑回调的 schema，或者添加、删除、重命名应用工具之后，请重启应用并注册当前定义，然后再重新挂接。保持相同的状态目录和智能体名称。编辑工具之前，先结束或取消进行中的轮次。运行时会在执行下一轮之前检查新定义。新增或变更的工具需要重新审批，而未变更工具的已存授权仍然适用。指令、执行策略和非应用工具的绑定保持固定不变。

### 更改会话审批调用的方式

在轮次之间使用会话 API，在人工审批与 LLM 审查之间切换。处于活动状态的轮次——包括正在等待答复或审批的轮次——必须先完成或被取消。

```typescript
await session.setApprovalMode({
  mode: "auto",
  reviewerModel: { provider: "anthropic", name: "claude-sonnet-5-5" },
});
await session.setApprovalMode({ mode: "always" });
```

在 Rust 中，调用 `session.set_approval_mode(SessionApprovalMode::Auto(model)).await?` 或 `session.set_approval_mode(SessionApprovalMode::Always).await?`。这一选择在重启后依然保留，并且只作用于该会话。既有的有效会话授权和安全策略仍然适用。

### 压缩已保存的会话

在 `Harness.start()` 中设置 `compaction.maxTriggerTokens` 和 `compaction.keepRecentTokens` 来调整自动压缩。触发阈值取上限与 `contextWindow × triggerAtContextFraction` 两者中的较小值。上限默认为 250,000 个 token。默认情况下，压缩针对最近历史保留的目标约为有效触发阈值的四分之一。压缩会把消息组和工具调用组保持在一起。有效设置可以从 `(await session.state()).compaction` 读取。

在轮次之间调用 `await session.compact({ additionalInstructions: "Keep unresolved tasks." })`。它会使用已配置的压缩模型和指引，并把本次调用提供的指令附加进去。它返回一个摘要以及压缩前后历史 token 数的估计值；当没有可压缩的内容时返回 `null`。轮次正在运行或正在等待决策时，SDK 会拒绝该请求。

使用 `session.compact({ keepRecentTokens: 2_000 })` 可以在单次手动压缩中保留更少的历史。在 Rust 中，在 harness builder 上使用 `compaction_max_trigger_tokens()` 和 `compaction_keep_recent_tokens()`，然后用 `session.compaction_policy()` 读取设置。若要一次性覆盖，请设置 `ManualCompactionOptions.keep_recent_tokens` 并把这些选项传给 `session.compact_with_options()`。

原始会话日志（journal）在成功时记录 `compacting` 和 `compacted`。已启动却无法应用的压缩会发出带结果的 `compaction_finished`。两个收尾事件都包含 token 估计值。当提供商报告用量时，摘要器调用会发出 `model_usage`。可以使用会话 ID 通过 `event/read` 重放这些事件。原始对话记录仍然可用。这些估计值只覆盖历史，不包括工具 schema 以及在请求时注入的其他上下文。

### 展示达到上限的运行

在把 `finalOutput` 作为已完成的答案展示之前，先检查 `result.limitReached`（Rust 中为 `result.limit_reached`）。它携带原因、已配置的限制和用量计数器。原始日志会记录 `turn_budget_exceeded`。如果可用，`finalOutput` 中会包含模型文本。
