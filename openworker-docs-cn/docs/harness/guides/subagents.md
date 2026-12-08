# 子智能体与团队

让智能体委派工作并汇总结果。

一个编码智能体可以让一个子级（child）去检查认证逻辑，同时让另一个子级审查测试。每个子级都拥有自己独立的会话和一套受限的工具目录。

## 选择智能体的协作方式

| | 独立子智能体 | 显式团队 |
| --- | --- | --- |
| 起步方式 | 一个普通智能体加上 `subagents.enabled` | 一个由 lead 和 agent 类型组成的团队 |
| 子级指令 | 由父模型提供提示词与上下文 | 已注册的类型；可选的经授权动态类型 |
| 通信 | 父级/子级直接消息与等待 | 直接消息和可选的看板提及（board mention） |
| 工作区 | 共享父级的沙盒/工作区 | 共享工作区，或单独配置的子级环境 |
| 最适合 | 任务过程中的临时性委派 | 反复出现的构建者/验证者（builder/verifier）或其他需要协调的工作流 |

## 启用独立子智能体

在一个普通智能体上启用委派。SDK 会提供其模型用于创建和协调子级所需的工具：

<!-- sdk-tabs -->
### TypeScript

```typescript
const assistant = harness.createAgent({
  name: "assistant",
  instructions: "Delegate source reviews and combine the findings.",
  tools: ["coding.read_file", "coding.list_files"],
  subagents: { enabled: true },
});
```

### Rust

```rust
let assistant = Agent::new("assistant")
    .instructions("Delegate source reviews and combine the findings.")
    .tool("coding.read_file")
    .tool("coding.list_files")
    .allow_subagents(true);
```
<!-- /sdk-tabs -->

模型会收到 `create_sub_agent`。它需要提供实例 ID、系统提示词、明确的任务/上下文、自身工具的一个子集，以及 `execution: "sync"` 或 `"async"`。每个子级都从一个全新的会话开始，不会复制父级的任何历史记录。同步（sync）会等待结果而不占用 worker 槽位；异步（async）则返回一个持久化的子级身份。

父级与子级通过持久化收件箱交换消息。父级可以等待、取消正在运行的子级或将其关闭。已完成的子级可以接受后续工作；被显式取消或关闭的子级不会自动恢复运行。创建遵循正常的审批策略，且不会批准子级后续使用的工具。

应用可以用 `creationGrant` 为每个父会话预先批准有限次数的创建。所请求的工具必须同时位于授权额度和父级的委派上限之内。当额度用尽后，将适用正常的审批策略。重试同一项已成功的创建时会复用现有的子级。

```typescript
subagents: {
  enabled: true,
  creationGrant: {
    maxCreations: 3,
    tools: ["coding.read_file", "coding.write_file"],
    workspace: { read: ["docs"], write: ["reports/"] },
  },
}
```

在 Rust 中，将 `SubagentOptions::creation_grant` 设为一个 `SubagentCreationGrant`。借助 `workspace.read`，通过该授权创建的子级在读取所列目录下的第一方文件时可以跳过审批。工作区根目录请使用 `"."`。`workspace.write` 会预先批准通过第一方 Unix coding runner 进行的单文件写入和编辑。其他调用（包括 shell 命令）则遵循已配置的审批策略。

当 LLM 审查器已启用且应用允许工作区外文件调用时，使用 OpenShell 的子级可以针对工作区之外的文件请求一次性裁决。参见[工作区之外的文件访问](tools.md#工作区之外的文件访问)。

子级最初共享父级的工作区和沙盒；如果要并发编辑，请为它们分配各自独立的路径。服务配置（service profile）必须允许共享环境。`maxConcurrent` 控制可以同时工作的子级数量（默认为 4）。`maxChildren` 控制可以保持打开的子级数量（默认为 32）。当子级的工作落定后，关闭它会释放一个槽位。已关闭的身份会保留其历史记录，且不能再被复用于不同的工作。运行时仍会对保留下来的定义历史施加限制。

如果提供了 `subagents.limits`，它会限制单个父回合内父级和子级的模型调用次数与输出 token 数。在后台继续运行的子级会保留它启动时所获得的预算。即使没有聚合上限，单回合限制仍然生效。设置 `subagents.childLimits` 可以限制每个子级的回合，否则它会继承创建它的那个父回合的有效限制。子级因触及上限而停止时，其结果中会与模型摘要一同报告 `limitReached`。

更多细节参见[完整的工具契约与配置](../../../skills/openworker-harness-builder/references/subagents.md)。

## 团队

lead 可以创建已注册 agent 类型的多个实例，通过持久化收件箱/看板提及进行通信，并且可以在等待时不占用执行槽位。共享工作区会使用各自独立的 worktree；相互独立的沙盒则通过显式交接来交换变更。创建团队不会扩大 lead 的权限。

会话与团队相关的 API 可继续参阅 [Rust SDK](../../../harness/harness-sdk/README.md) 或 [TypeScript SDK](../../../harness/typescript-sdk/README.md)。审批行为参见[对齐](alignment.md)，共享服务存储参见[部署选项](deployment.md)。

## 父模型收到的工具

由应用来启用委派，由模型来决定何时调用 `create_sub_agent`。例如：

```json
{
  "agent_id": "auth-reviewer",
  "system_prompt": "Review authentication code and report evidence. Do not modify files.",
  "context": "Inspect src/auth.ts for token refresh races. Include file and line references.",
  "tools": ["coding.read_file"],
  "execution": "async"
}
```

`agent_id` 标识一个实例，因此父级可以创建多个审查者。`context` 携带任务与相关细节；harness 不会复制父级的会话。重复相同的 ID 和参数会返回同一个子级；参数一旦改变就会产生冲突。后续工作请使用 `send_message`。

`sync` 会等待子级完成。`async` 则在子级运行期间返回其身份。父级还会收到 `send_message`、`wait_agent`、`cancel_agent` 和 `close_agent`。消息会在忙碌的智能体下一次模型调用时送达；已完成的子级可以为后续工作被唤醒。取消或关闭操作不会因一条消息而撤销。

## 在你的 UI 中处理子级活动

子级事件带有自己的会话/回合标识符，以及与父级的关系。当用户选中某个子级时，打开它的会话，并提供一条返回父级的面包屑导航。父级的流式输出结束并不意味着所有异步子级都已完成。请使用持久化会话/事件 API 来观察后续活动。

为支撑后台工作，请保持 harness 持续运行。为相关的子级会话展示审批：批准创建并不意味着预先批准其后续操作。参见[流式](streaming.md)与[可观测性](observability.md)。
