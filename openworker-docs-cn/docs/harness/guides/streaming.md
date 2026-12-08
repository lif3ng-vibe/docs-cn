# 流式输出、重试与提供商诊断

一次智能体轮次（turn）可以发起多次模型调用，失败的调用可以重试。UI 应围绕尝试 ID（attempt ID）来构建，而不是把每一段文本增量拼接进一条永久消息。在轮次完成之前，一次成功的模型尝试仍是临时性的：它可能会请求工具，也可能后面还跟着另一次模型调用。

```typescript
import { AttemptOutput } from "@openworkerai/harness-sdk";

const display = new AttemptOutput(); // Create one projection for this run.
const run = await session.send("Explain the trade-offs", {
  output: { reasoning: true, bufferAttempts: false },
});
for await (const item of run.events()) {
  display.apply(item);
  // Render as escaped text; never inject model text as HTML.
  answerElement.textContent = display.text;
  thinkingElement.textContent = display.reasoning;
}
const result = await run.result();
if (result.status !== "completed") display.interrupt();
// Save result.finalOutput as the final answer, not the accumulated stream.
```

该辅助函数会在一次尝试失败时立即移除失败的候选文本与推理内容（reasoning）。重放的事件 ID 会被忽略。它会限制保留的尝试数量与展示用的字符数；这些限制不会截断持久化对话记录。取消一次运行（run）后，请调用 `interrupt()` 丢弃剩余的所有临时输出。若想完全不显示失败的候选内容，请设置 `bufferAttempts: true`：运行时只会在该提供商尝试成功完成后才释放用于展示的增量。这是以增量输出换取重试期间更安静的 UI。

Rust 通过 `TurnOptions.output` / `OutputOptions` 以及带类型的 `RunEvent::AttemptStarted`、`AttemptFinished`、`TextDelta`、`ReasoningDelta`、`ModelActivity` 与 `ProviderError` 暴露同样的选项。请按 `(session_id, turn_id, attempt_id)` 维护各自的缓冲区，并丢弃失败或被中断的缓冲区。TypeScript 摘要使用 `attemptId`；原始日志（journal）保留 `attempt_id`。

| 事件 | 含义 |
| --- | --- |
| `model_attempt_started` | 一次提供商尝试开始。 |
| `assistant_delta` | 该尝试的候选回答文本。 |
| `reasoning_delta` | 需显式开启的、由提供商指定的展示用推理内容，与回答相互独立。 |
| `model_activity` | 请求仍在进行中；包含已用毫秒数，每五秒最多一次。 |
| `model_attempt_finished` | 该尝试已完成或失败。 |
| `provider_error` | 针对失败尝试的安全结构化诊断信息。 |

activity 事件只是活性信号，并不代表模型已完成某个特定任务。它不会延长请求超时时间，也不会增加提供商调用。

## 启用推理内容展示

推理内容展示默认关闭。`output.reasoning: true` 只会暴露提供商支持的展示文本。它绝不会解码加密的推理内容、暴露签名，也不会揭示被删改的思考内容（redacted thinking）。每次尝试的展示内容上限为 64 KiB；`reasoning_display_limited` 会记录何时达到该展示上限。

- **OpenAI Responses**：会请求 `reasoning.summary: "auto"` 并转发 `response.reasoning_summary_text.delta`。请使用支持摘要的模型。
- **Anthropic**：转发 `thinking_delta`。请为所选模型显式配置 thinking 生成；仅开启展示并不会启用生成。
- **Chat Completions**：当所选 endpoint/模型提供 `reasoning_content` 或 `reasoning` 文本时予以转发。harness 不会猜测厂商的生成设置，也不会从回答文本中提取隐藏的推理内容。

对于 Anthropic，请选择你的具体模型支持的模式：

```typescript
await harness.setModelProvider({
  name: "Claude", api: "anthropic",
  credentials: { apiKeyEnv: "ANTHROPIC_API_KEY" },
  thinking: { type: "adaptive" },
  // For a model using an explicit thinking budget instead:
  // thinking: { type: "enabled", budgetTokens: 2048 },
});
```

Rust 使用 `ModelProvider::anthropic("Claude").thinking(AnthropicThinking::Adaptive)` 或 `AnthropicThinking::Enabled { budget_tokens: 2048 }`。启用（enabled）预算必须至少为 1,024 token。配置值是一个上限：harness 会把它压低到当前调用的输出限制之下。如果剩余额度容纳不下最小 thinking 预算加上一个回答 token，请求就会省略该手动 thinking 配置。最终的 turn-limit 摘要也会省略智能体的 thinking 配置，以免很小的摘要预留额度被更大的手动预算拒绝。先前的 thinking/签名块仍会原样重放。

这些设置适用于工作智能体的调用，而不适用于连接探测、压缩器（compactor）、审查器（reviewer）或最终的 turn-limit 摘要。省略某个请求设置时会使用提供商/模型默认值；对于 thinking 始终开启的模型，这并不能保证关闭 thinking。输出限制仍然是硬性上限。在提供商注册期间省略设置会保留已有的选择。`{ type: "disabled" }` 只应用于支持该模式的模型；一些仅支持 adaptive 的模型会拒绝该模式。提供商配置在重启与凭据轮换后依然保留。参见 [Anthropic 的模型专属 thinking 规则](https://platform.claude.com/docs/en/build-with-claude/thinking-troubleshooting)。

输出护栏和阻塞式 output/工具钩子（hook）会同时抑制候选推理内容与候选回答文本，对没有工具的智能体也是如此。选择开启展示并不会绕过检查，也不会让被扣留的内容进入遥测。

提供商契约详见 [OpenAI 摘要](https://developers.openai.com/api/docs/guides/reasoning#reasoning-summaries)、[Anthropic thinking 流](https://platform.claude.com/docs/en/build-with-claude/streaming#thinking-delta)与 [Together 推理字段](https://docs.together.ai/docs/inference/chat/reasoning)。

## 诊断提供商故障

运行失败的结果会在 TypeScript 中暴露 `providerError`，或在 Rust 中暴露 `provider_error`。诊断信息包含类别、是否可重试，以及可用的 HTTP 状态码、API、请求 ID 与固定的解析器/白名单上游代码。探测失败会通过 `HarnessError.context.providerError` 或 Rust 的 `Error::Provider` 暴露同样的数据。例如 `invalid_tool_call_index` 代码可以在不记录工具参数的前提下指出流式工具调用索引格式有误。

```typescript
const result = await run.result();
if (result.providerError) {
  const { category, httpStatus, requestId, code } = result.providerError;
  console.error({ category, httpStatus, requestId, code });
}
```

上游响应体、提示词、密钥与任意错误消息都不会包含在这些诊断信息中。需要更多细节时，请拿着请求 ID 与提供商沟通。可重试的提供商错误并不授权应用重放工具操作：请保留 SDK 的运行引用，并对未知结局进行核对。

## 带工具审批的流式输出

整个轮次请使用同一次持久化提交，包括等待审批所耗费的时间。UI 要展示真实提议的工具与参数；绝不编造审批。

### 流式、审批并继续同一轮次

该辅助函数提供了完整的循环。应用需要提供转义文本渲染、activity UI，以及同时展示 `pending.tool` 与 `pending.arguments` 的审批卡片。

```typescript
import { AttemptOutput, type Session, type RunEvent, type Interruption }
  from '@openworkerai/harness-sdk';

type Approval = Extract<Interruption, { kind: 'approval' }>;
export async function streamWithApprovals(session: Session, text: string, ui: {
  renderText(text: string): void;
  renderActivity(event: RunEvent): void;
  approve(proposal: Approval): Promise<boolean>;
}) {
  const display = new AttemptOutput();
  let stream = (await session.send(text)).events();
  while (true) {
    for await (const event of stream) {
      display.apply(event);
      ui.renderText(display.text); // Replace; do not append the whole projection.
      ui.renderActivity(event);
    }
    const result = await stream.result();
    if (result.status !== 'interrupted') {
      if (result.status === 'completed') ui.renderText(result.finalOutput ?? display.text);
      else { display.interrupt(); ui.renderText(display.text); }
      return result;
    }
    if (!result.interruptions.length) throw new Error('No pending interaction');
    for (const pending of result.interruptions) {
      if (pending.kind !== 'approval') return result; // Route questions/safety separately.
      const allowed = await ui.approve(pending);
      await session.respond(pending, { decision: allowed ? 'once' : 'deny' });
    }
    stream = await session.resumeStreamed(stream.checkpoint());
  }
}
```

审批之后不要通过重发用户消息来继续：请保留提交内容与已消费的游标。Stop 请使用 `session.cancel()`。关闭观察者不会取消执行，也不能成为自动批准的理由。请持久化保存会话引用与流 checkpoint 以备崩溃恢复，之后再核对（reconcile）未决的交互。在 Rust 中，请在处理完一个事件后持久化 `Run::checkpoint()` 或 `RunStream::checkpoint()`，并在重新连接后使用 `session.resume_streamed_from(&checkpoint)`。checkpoint 记录每个会话最后已投递的 journal 位置。最后一次保存的 checkpoint 之后的事件可以重放。

Rust 的 `RunEvent::ModelUsage` 会报告一次已完成模型调用的提供商用量总计。如果提供商省略了用量信息，SDK 就不会发出用量事件。请使用会话与 journal 事件 ID，避免在重放时重复计数。

对于非流式流程，`session.runWith(input, handler)` 会在发生中断时调用真实的应用 handler；`{ defer: true }` 则让决策保持待定。

## 展示审批决策

流式事件可以包含 `approvalDecision`，这独立于其摘要：

```typescript
for await (const item of run.events()) {
  const decision = item.approvalDecision;
  if (decision) {
    console.log(decision.tool, decision.verdict, decision.reason ?? 'No explanation available');
    // Scope interactionId/callId with item.sessionId and item.event.turn_id.
  }
}
```

`verdict` 为 `allow`、`deny` 或 `unsure`。`origin` 用于区分 LLM `reviewer`（即自动批准者）、人工、会话授权、硬性策略、bypass 与应用策略。`unsure` 会请求人工审批，且不会执行该调用。这些决策都会持久化保存；观察或重放它们绝不会批准另一个操作，也不会重新运行一次审查。Rust 暴露 `RunEvent::ApprovalDecision` 与 `ApprovalVerdict`；既有的 `AutoApproved` 事件仍然可用，并且可以携带相同的决策元数据。

原因说明是可选的，限制在 512 个字符以内；当内容保护将其扣留，或检测到明显的凭据标记时会予以省略。请为应用的敏感数据配置内容护栏；这个边界过滤器并不是通用的密钥检测器。说明文字请按不可信文本展示。被拒绝的工具响应在可用时会附带一段安全的原因说明，外加“不要重试或规避该决策”的指示。人工与硬性策略的拒绝使用通用说明，不会复制私有策略错误。较旧的 journal 可能缺少识别人工决策或调用所需的元数据；SDK 不会去猜测。

## 提供商路由元数据

提供商集成可以在一次成功尝试之后，通过 `model_route` journal 事件上报请求 ID 与经过校验的路由。TypeScript 暴露 `model_route` 摘要（`requestId`、`routeLocus`、`responseModel`）；Rust 暴露 `RunEvent::ModelRoute`。这些字段是可选的，且只包含有界的标识符，不含提示词或原始提供商载荷。不上报任何内容的集成不会发出路由事件。失败或不完整的回执不会产生成功的路由。

即使关闭内容捕获，追踪也会以 `openworker.request.id` 导出同一个请求 ID。路由与有效模型属性需要元数据捕获。关联 ID 绝不会成为指标维度。
