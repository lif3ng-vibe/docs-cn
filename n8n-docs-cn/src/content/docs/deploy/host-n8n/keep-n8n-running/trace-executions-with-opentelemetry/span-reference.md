---
title: "Span 参考"
description: "查询 n8n 导出的 OpenTelemetry span 如何嵌套、每个 span 上的属性，并了解如何解读一次崩溃执行的 span。"
---


查询 n8n 导出的 OpenTelemetry span 如何嵌套、每个 span 上的属性，并了解如何解读一次崩溃执行的 span。

查询 n8n 导出的 span 如何嵌套、每个 span 上的属性，以及如何解读一次崩溃执行的 span。

:::note
**预览状态**

OpenTelemetry 追踪处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 资源属性

每个 span 都包含标识 n8n 实例的资源属性：

* `service.name`（默认 `n8n`）
* `service.version`（n8n 版本）
* `n8n.instance.id`
* `n8n.instance.role`（例如 `main`、`worker` 或 `webhook`）

## Span 层级

:::note
**功能可用性**

子节点 span 嵌套自 n8n 3.7.0 起可用。在此之前，每个节点 span 都直接位于 `workflow.execute` 之下。
:::

大多数节点 span 是 `workflow.execute` 的直接子级。[子节点](/key-concept-glossary/#sub-node-n8n) span 不同：它们位于使用它们的节点的 span 之下。例如，**AI Agent** 节点的聊天模型、记忆和工具 span 都位于 **AI Agent** span 之下：

```mermaid
graph TD
	W["workflow.execute"] --> TR["node.execute: Chat Trigger"]
	W --> A["node.execute: AI Agent"]
	A --> M["node.execute: Chat Model"]
	A --> MEM["node.execute: Memory"]
	A --> MCP["node.execute: MCP Client Tool"]
	MCP --> S["MCP server spans"]
	W --> N["node.execute: next node"]
```

开启[出站追踪头](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/#出站追踪头)后，工具会把自己的 span 传给它调用的服务。如果该服务（例如 MCP server）也把追踪发到同一个后端，它的 span 会显示在该工具的 span 之下。

这种嵌套无法关闭。如果某个查询或看板寻找直接位于 `workflow.execute` 之下的节点 span，它将找不到位于使用它们的节点的 span 之下的子节点 span。span 名称、属性和 trace ID 保持不变。

### span 未按预期嵌套时

* **同一节点并行运行两次**： n8n 按节点名各追踪一个 span，因此一个节点的两次并行运行共享同一个 span。当 3 之前的节点版本的 **AI Agent** 节点同时调用同一工具两次，或子智能体并行运行其工具时会发生这种情况。此时：
  * 第一次运行的 span 在第二次运行开始时结束，`n8n.node.termination_reason` 被设为 `replaced_by_concurrent_run`。
  * 两次运行的子 span 都位于第二次运行的 span 之下。如果 n8n [发送了 `traceparent`](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/#出站追踪头)，两次运行也会发送该 span。
  * 该 span 在两次运行中先结束的那个完成时结束，且只显示该运行的条目数和状态。如果另一次运行失败，你在追踪中看不到它的错误。
* **等待之后**： 处于等待状态的节点版本 3 的 **AI Agent** 节点（例如等待一个人在回路工具）在恢复时没有自己的 span。等待之后它的工具和聊天模型 span 会直接位于 `workflow.execute` 之下。
* **子工作流：** 子工作流的 `workflow.execute` span 位于父工作流的 `workflow.execute` span 之下，而不是位于启动它的 **Execute Sub-workflow** 或 **Call n8n Workflow Tool** 节点的 span 之下。

## 工作流 span（`workflow.execute`） <a id="workflow-span-workflowexecute"></a>

| 属性                           | 说明                                                                                                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `n8n.workflow.id`              | 工作流 ID。                                                                                                                                                                                                    |
| `n8n.workflow.name`            | 工作流名称。                                                                                                                                                                                                  |
| `n8n.workflow.version_id`      | 工作流版本 ID。                                                                                                                                                                                               |
| `n8n.workflow.node_count`      | 工作流中的节点数。崩溃执行的[重建 span](#已记录与重建的-span)上没有此属性。                                                                                                                              |
| `n8n.project.id`               | 项目 ID。自 n8n 2.23.0 起可用。                                                                                                                                                                               |
| `n8n.project.name`             | 项目名称。仅限团队项目：个人项目的名称包含其所有者的姓名和邮箱，因此 n8n 不导出它。自 n8n 2.44.0 起可用。                                                                                                        |
| `n8n.execution.id`             | 执行 ID。                                                                                                                                                                                                     |
| `n8n.execution.mode`           | 执行模式（例如 `manual`、`webhook`、`trigger`、`retry`）。                                                                                                                                                      |
| `n8n.execution.status`         | 最终执行状态，包括[崩溃执行](#崩溃的执行)的 `crashed`。                                                                                                                                                        |
| `n8n.execution.is_retry`       | 如果该执行是重试则为 `true`。                                                                                                                                                                                 |
| `n8n.execution.retry_of`       | 执行为重试时的原始执行 ID。                                                                                                                                                                                   |
| `n8n.execution.error_type`     | 错误类名，执行失败时设置。崩溃时为 `WorkflowCrashedError`。                                                                                                                                                    |
| `n8n.execution.crash.detector` | 发现崩溃的检查项：`stall`、`queue-recovery`、`startup-recovery`、`start-failure` 或 `workflow-deactivation`。参见 [n8n 如何检测崩溃](#n8n-如何检测崩溃)。自 n8n 2.42.0 起可用。                                |
| `n8n.execution.reconstructed`  | n8n 在崩溃后重建该 span 时为 `true`，结束原始 span 时为 `false`。参见[已记录与重建的 span](#已记录与重建的-span)。自 n8n 2.42.0 起可用。                                                                      |
| `n8n.continuation.reason`      | 工作流在等待后恢复时设置在 span link 上。                                                                                                                                                                     |
| `n8n.project.custom.<key>`     | 通过[项目级自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)设置的自定义属性。                                     |
| `n8n.workflow.custom.<key>`    | 通过[工作流级自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)设置的自定义属性。                                    |

## 节点 span（`node.execute`） <a id="node-span-nodeexecute"></a>

| 属性                          | 说明                                                                                                                                                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `n8n.node.id`                 | 节点 ID。                                                                                                                                                                                                                                                                                         |
| `n8n.node.name`               | 节点名称。                                                                                                                                                                                                                                                                                        |
| `n8n.node.type`               | 节点类型（例如 `n8n-nodes-base.httpRequest`）。                                                                                                                                                                                                                                                   |
| `n8n.node.type_version`       | 节点类型版本。                                                                                                                                                                                                                                                                                    |
| `n8n.node.items.input`        | 节点收到的输入条目数。                                                                                                                                                                                                                                                                            |
| `n8n.node.items.output`       | 节点产出的输出条目数。                                                                                                                                                                                                                                                                            |
| `n8n.node.termination_reason` | 节点 span 未正常完成而结束的原因：`workflow_cancelled`、`workflow_crashed` 或 `replaced_by_concurrent_run`。最后一种表示同一节点的[重叠运行](#span-未按预期嵌套时)替换了该 span。它没有错误状态，自 n8n 3.7.0 起可用。                                                                            |
| `n8n.node.custom.<key>`       | 通过节点设置中的[节点级自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)或自定义节点代码中的 `metadata.tracing` 设置的自定义属性。                                                                      |

节点 span 自 n8n 2.42.0 起还会携带 `n8n.project.id`，自 n8n 2.44.0 起还会携带 `n8n.execution.id`、`n8n.workflow.id`、`n8n.workflow.name` 和 `n8n.project.name`，取值与所属工作流 span 相同。要在 Jaeger 中找到某次执行的全部 span，可按标签 `n8n.execution.id=<execution-id>` 搜索。

节点失败时，n8n 会在该 span 上记录一个 `exception` 事件，带有标准 OpenTelemetry 异常属性（`exception.type`、`exception.message`、`exception.stacktrace`）。

## 智能体运行 span（`<agent name>.generate` 或 `<agent name>.stream`） <a id="agent-run-span"></a>

| 属性                     | 说明                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `gen_ai.operation.name`  | 始终为 `invoke_agent`。                                                                                      |
| `gen_ai.agent.name`      | 智能体名称。                                                                                                 |
| `gen_ai.request.model`   | 模型 ID，已知时为 `<provider>/<model name>`。                                                                |
| `gen_ai.conversation.id` | 线程 ID。                                                                                                    |
| `gen_ai.prompt`          | 序列化后的提示词、工具数量和工具目录。`N8N_AGENTS_TRACING_RECORD_INPUTS` 为 `false` 时省略。                  |
| `agent_id`               | 智能体 ID。                                                                                                  |
| `project_id`             | 项目 ID。                                                                                                    |
| `thread_id`              | 线程 ID。                                                                                                    |
| `source`                 | 运行的启动来源（例如 `workflow` 或某个聊天集成的名称）。                                                     |
| `user_id`                | 用户 ID，已知时提供。                                                                                        |
| `model_id`               | 模型 ID，已知时为 `<provider>/<model name>`。                                                                |
| `execution_id`           | 执行 ID，针对由工作流触发的运行。                                                                            |
| `workflow_id`            | 工作流 ID，针对由工作流触发的运行。                                                                          |
| `node_id`                | 节点 ID，针对由工作流触发的运行。                                                                            |

## 工具调用 span（`execute_tool <tool name>`） <a id="tool-call-span"></a>

| 属性                         | 说明                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `gen_ai.operation.name`      | 始终为 `execute_tool`。                                                          |
| `gen_ai.tool.name`           | 工具名称。                                                                       |
| `gen_ai.tool.call.id`        | 工具调用 ID。                                                                    |
| `gen_ai.agent.name`          | 智能体名称。                                                                     |
| `gen_ai.tool.call.arguments` | 工具调用参数。`N8N_AGENTS_TRACING_RECORD_INPUTS` 为 `false` 时省略。             |
| `gen_ai.tool.call.result`    | 工具调用结果。`N8N_AGENTS_TRACING_RECORD_OUTPUTS` 为 `false` 时省略。            |

## 表达式 span

每个 `expression.evaluate` span 携带以下属性：

| 属性                          | 说明                                              |
| ----------------------------- | ------------------------------------------------- |
| `expression.engine`           | 后端表达式引擎，`vm` 或 `quickjs`。               |
| `expression.duration_seconds` | 求值耗时。                                        |
| `expression.outcome`          | `healthy`、`slow` 或 `error`。                    |
| `expression.error.type`       | 错误类型，求值失败时提供。                        |

要开启表达式 span，请参阅[追踪表达式求值](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#追踪表达式求值)。

## 崩溃的执行

:::note
**功能可用性**

崩溃执行的 span 自 n8n 2.42.0 起可用。
:::

当运行它的 n8n 实例在未记录结果的情况下停止（例如内存耗尽被杀或容器被驱逐）时，该执行被标记为 `crashed`。n8n 会在之后察觉到执行无法完成时才把它标记为 `crashed`。在 n8n 2.42.0 之前，这类执行不产生任何 span，因此追踪后端中的错误率完全漏掉了平台故障。从 n8n 2.42.0 起，崩溃执行会产生一个 `workflow.execute` span。

### 接收崩溃 span

发出该 span 的是察觉到崩溃的实例，而不是运行该执行的实例。在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，这是主实例，所以要在主实例上启用 OpenTelemetry，而不是只在 worker 上。在常规模式下，唯一的 main 实例既运行也检查自己的执行，正常配置即可覆盖。

### 解读崩溃 span

崩溃 span 带有常规的[工作流 span 属性](#workflow-span-workflowexecute)，外加：

| 属性                           | 值                                                                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `n8n.execution.status`         | `crashed`                                                                                                                          |
| `n8n.execution.error_type`     | `WorkflowCrashedError`                                                                                                             |
| `n8n.execution.crash.detector` | 发现崩溃的检查项。参见 [n8n 如何检测崩溃](#n8n-如何检测崩溃)。                                                                     |
| `n8n.execution.reconstructed`  | n8n 结束原始 span 时为 `false`，重建一个时为 `true`。参见[已记录与重建的 span](#已记录与重建的-span)。                             |

该 span 状态为 error，并带有一个 `exception` 事件。

### n8n 如何检测崩溃

| 探测器                  | 含义                                                                             |
| ----------------------- | -------------------------------------------------------------------------------- |
| `stall`                 | 队列模式。worker 停止续期它的任务锁。                                            |
| `queue-recovery`        | 队列模式。周期性检查发现一个正在运行、但队列中没有对应任务的执行。               |
| `startup-recovery`      | n8n 重启后发现一个仍标记为运行中的执行。                                         |
| `start-failure`         | 执行无法启动。                                                                   |
| `workflow-deactivation` | 有人在执行进行中时取消了该工作流的发布。                                         |

### 已记录与重建的 span

启动执行的实例会打开它的 `workflow.execute` span。如果同一实例检测到崩溃，它会就地结束该 span 并置 `n8n.execution.reconstructed=false`。该 span 保留启动时设置的所有属性。该实例上仍处于打开状态的节点 span 会以 `n8n.node.termination_reason=workflow_crashed` 结束。

如果由另一个实例检测到崩溃（例如主实例重启之后），则不存在打开的 span。n8n 会从执行上存储的追踪上下文出发，在同一条追踪中重建一个 `workflow.execute` span，并置 `n8n.execution.reconstructed=true`。重建的 span 携带工作流 ID、工作流名称、工作流版本 ID、项目 ID、项目和[工作流自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)、执行 ID、执行模式、`n8n.execution.is_retry` 和 `n8n.execution.retry_of`。它缺少：

* `n8n.workflow.node_count`。
* 它自己的节点 span。崩溃前已导出的节点 span 仍留在追踪中。实例死掉时正在运行的节点没有 span。
* 指向前一个 span 的 span link（当执行曾从等待中恢复时）。

它的工作流自定义属性来自该工作流当前的设置，而不是运行时的那个版本。

### 崩溃执行的注意事项

* **时长反映的是检测滞后，不是运行时间**。 崩溃 span 在 n8n 检测到崩溃时结束，而不是实例死掉时。对 `stall` 来说是 1 到 2 分钟，对 `queue-recovery` 是下一次周期性检查，对 `startup-recovery` 是下一次重启。请把 `n8n.execution.status=crashed` 的 span 从延迟指标中排除，只计入错误率指标。
* **重建的 span 显示缺少父 span**。 存储的追踪上下文是原始 span 的 ID，而 OpenTelemetry 无法复用 span ID。重建的 span 是那个从未结束的 span 的子级，因此 Jaeger 等后端会标记缺少父 span。出现该警告属预期行为。
* **卡住的队列任务状态发生了变化**。 在 n8n 2.42.0 之前，worker 死掉的任务以 `error` 结束；从 n8n 2.42.0 起，它以 `crashed` 结束，探测器为 `stall`。只匹配 `n8n.execution.status=error` 的告警会漏掉这些。

## 相关资源

* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)
* [选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)
* [传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)
* [添加自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)
* [OpenTelemetry 追踪故障排查](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/)

