---
title: "选择 n8n 导出哪些 span"
description: "查看 n8n 会向你的 OTLP 端点发送哪些 OpenTelemetry span、如何减少数量，以及如何开启额外的追踪来源。"
---


查看 n8n 会向你的 OTLP 端点发送哪些 OpenTelemetry span、如何减少数量，以及如何开启额外的追踪来源。

默认情况下，n8n 只向你的 OTLP 端点发送工作流、节点和智能体 span。来自其他任何来源的 span，都要等你用环境变量开启该来源后才会到达端点。

:::note
**预览状态**

OpenTelemetry 追踪处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**功能可用性**

Daytona 和 Microsoft Agent 365 追踪来源分别自 n8n 2.47.0 和 n8n 3.1.0 起可用，n8n 3.0.x 不包含它们。

表达式 span 自 n8n 2.19.0 起可用，并从 n8n 2.45.0 起默认关闭。
:::

本页介绍哪些内容会到达你的 OTLP 端点、哪些不会。有两个目的地不依赖你的端点：Microsoft Agent 365 span 默认发往 Microsoft，而设置 `N8N_SENTRY_DSN` 后 Sentry span 会发往 Sentry。请参阅[发送到 Microsoft 的 Microsoft Agent 365 span](#发送到-microsoft-的-microsoft-agent-365-span)和 [Sentry span](#sentry-span)。

如果你想先完成追踪配置，请参阅[设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)。

## n8n 默认导出哪些 span

开启 OpenTelemetry 追踪（`N8N_OTEL_ENABLED=true`，或在 **实例设置** > **OpenTelemetry** 中打开 **Enable OpenTelemetry**）后，n8n 会向你的 OTLP 端点发送这些 span：

| Span                                                                       | 来源                                     | 关闭方式                                   |
| -------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------ |
| `workflow.execute`                                                         | 每次工作流执行                           | 追踪开启期间始终开启                       |
| `node.execute`                                                             | 每次节点执行                             | `N8N_OTEL_TRACES_INCLUDE_NODE_SPANS=false` |
| `<agent-name>.generate`、`<agent-name>.stream`、`execute_tool <tool-name>` | 用 Agents 功能构建的智能体运行           | `N8N_AGENTS_TRACING_ENABLED=false`         |
| `workflow.execute.started`、`node.execute.started`                         | 可选的 start span，默认关闭             | 参见 [start span](#start-span)             |

关于每个 span 上的属性，请参阅 [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)。

n8n 会把其他所有来源的 span 挡在你的 OTLP 端点之外，包括节点内部使用的库。库可以创建 span，但除非你开启该来源，n8n 不会把它们发到你的端点。这样可以把引擎内部的遥测数据，以及你没选择发送的数据，挡在追踪后端之外。

## 采样 <a id="sampling"></a>

默认情况下，n8n 导出每一条追踪。要在繁忙的实例中降低数量，把 `N8N_OTEL_TRACES_SAMPLE_RATE` 或 **设置** > **OpenTelemetry** 中的 **Trace sample rate** 设为 `0` 到 `1` 之间的值：

```bash
# 导出 10% 的追踪 <a id="export-10percent-of-traces"></a>
export N8N_OTEL_TRACES_SAMPLE_RATE=0.1
```

使用默认采样器时，如果 webhook 调用带有 `traceparent` 头，则由调用方的 sampled 标志决定，而不是采样率。当该头以 `-00` 结尾时，n8n 会丢弃该追踪。

### 选择采样器

:::note
**功能可用性**

`OTEL_TRACES_SAMPLER` 自 n8n 2.50.9 和 n8n 3.6.0 起可用。
:::

要改用其他[标准采样器](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#general-sdk-configuration)，请在每个 main、worker 和 webhook 进程上设置 `OTEL_TRACES_SAMPLER`，然后重启 n8n。n8n 支持 `always_on`、`always_off`、`traceidratio`、`parentbased_always_on`、`parentbased_always_off`，以及默认值 `parentbased_traceidratio`。与 OpenTelemetry SDK 不同的是：

* 采样比例来自 `N8N_OTEL_TRACES_SAMPLE_RATE` 或 **设置** > **OpenTelemetry** 中的 **Trace sample rate**。n8n 会忽略 `OTEL_TRACES_SAMPLER_ARG`，并在你设置它时记录一条警告。
* 对任何其他取值（包括大写名称），n8n 会记录警告并使用默认值。

例如，即使在 `traceparent` 头以 `-00` 结尾时也应用采样率：

```bash
export OTEL_TRACES_SAMPLER=traceidratio
```

`traceidratio` 和 `always_on` 会忽略调用方的 sampled 标志，因此你的追踪后端可能显示 n8n span 却缺少其父 span。`always_on` 还会忽略采样率，导出每一条追踪。

:::note
默认情况下，n8n 只为[生产执行](/build/understand-workflows/understand-executions/types-of-executions/)输出追踪。要为所有工作流执行输出追踪，请设置 `N8N_OTEL_TRACES_PRODUCTION_ONLY=false`。
:::

## 减少 span 数量 <a id="reduce-span-volume"></a>

工作流中的每个节点都会产生自己的 span。对节点很多的工作流来说，这会产生超出所需的数据量。要只导出工作流级别的 span，设置：

```bash
export N8N_OTEL_TRACES_INCLUDE_NODE_SPANS=false
```

## 智能体追踪 <a id="agent-tracing"></a>

:::note
**功能可用性**

智能体追踪自 n8n 2.33.0 起可用。
:::

n8n 还可以用与工作流追踪相同的 tracer，为用 Agents 功能构建的智能体运行发出详细 span。这覆盖从工作流、聊天集成以及定时任务启动的智能体运行。

:::caution
**旧版 AI Agent 节点**

本节介绍的是新 Agents 功能的追踪。较旧的 AI Agent（LangChain）节点不产生智能体运行或工具调用的 span，而是产生一个标准的 `node.execute` span。从 n8n 2.46.0 起，该 span 及其聊天模型节点的 span 都带有 `gen_ai.*` 属性。
:::

智能体追踪随 OTel 模块的其他部分一起工作，默认开启：当你开启 `N8N_OTEL_ENABLED` 时，n8n 也会导出智能体 span，因为 `N8N_AGENTS_TRACING_ENABLED` 默认为 `true`。

要保留工作流和节点 span 但丢弃智能体 span，设置：

```bash
export N8N_AGENTS_TRACING_ENABLED=false
```

默认情况下，智能体追踪会记录提示词、工具参数、响应和工具结果。要排除敏感的输入或输出数据：

```bash
export N8N_AGENTS_TRACING_RECORD_INPUTS=false
export N8N_AGENTS_TRACING_RECORD_OUTPUTS=false
```

完整的变量列表请参阅 [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)。

### 你会得到什么 <a id="what-you-get-agents"></a>

每次智能体运行产生一个根 span，根据该运行是否流式输出响应，命名为 `<agent name>.generate` 或 `<agent name>.stream`。智能体发起的每次工具调用产生一个嵌套的 `execute_tool <tool name>` span。

这些 span 使用 OpenTelemetry 的 [GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)（`gen_ai.*` 属性），因此在任何 OTLP 后端都可读，不限于为 LangSmith 构建的工具。

关于每个 span 上的属性，请参阅[智能体运行 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#agent-run-span)和[工具调用 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#tool-call-span)。

## start span

:::note
**功能可用性**

start span 自 n8n 2.44.0 起可用。
:::

长时间运行的工作流或节点，在其 span 结束前在你的后端里是不可见的。开启 start span 后，n8n 会在工作流或节点启动的那一刻额外发送一个 0 毫秒的子 span。start span 携带那一刻与其父 span 相同的属性，因此你能立刻知道什么正在运行、运行在哪个工作流和项目中。

| start span                 | 父 span            | 设置                          | 环境变量                                   |
| -------------------------- | ------------------ | ----------------------------- | ------------------------------------------ |
| `workflow.execute.started` | `workflow.execute` | **发送工作流 start span**     | `N8N_OTEL_TRACES_EMIT_WORKFLOW_START_SPAN` |
| `node.execute.started`     | `node.execute`     | **发送节点 start span**       | `N8N_OTEL_TRACES_EMIT_NODE_START_SPAN`     |

两者默认关闭。在 **实例设置** > **OpenTelemetry** > **追踪** 下开启它们，或把环境变量设为 `true`。节点 start span 还需要开启 **包含节点 span**（`N8N_OTEL_TRACES_INCLUDE_NODE_SPANS`）。在队列模式下，请在主实例和每个 worker 上设置这些变量。

要使用公开 API，请用具有 `otel:manage` 权限范围的 API 密钥调用 `PUT /api/v1/settings/otel`，传入 `emitWorkflowStartSpan` 和 `emitNodeStartSpan`。该调用会替换全部 OpenTelemetry 设置。缺失必填字段的请求体会被 n8n 拒绝。如果省略可选字段 `exporterProtocol`、`emitWorkflowStartSpan` 或 `emitNodeStartSpan`，n8n 会把它重置为默认值。

## 开启其他追踪来源

你可以开启以下额外来源。每一种都要求 OpenTelemetry 追踪本身已开启。

| 来源                | 环境变量                                  | 默认值  | n8n 导出的 span                                                                                                                                                                                                     |
| ------------------- | ----------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 表达式              | `N8N_EXPRESSION_ENGINE_TRACES_ENABLED`    | `false` | `expression.evaluate`，针对每个失败的、耗时超过慢阈值或落入采样范围的表达式                                                                                                                                          |
| Daytona 沙箱        | `N8N_DAYTONA_TRACING_ENABLED`             | `false` | 智能体发起的每次 Daytona 客户端调用一个 span，命名为 `<class>.<method>`，例如 `Daytona.create`                                                                                                                       |
| Microsoft Agent 365 | `N8N_MICROSOFT_AGENT_365_TRACING_ENABLED` | `false` | 来自 [**Microsoft Agent 365 Trigger** 节点](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-microsoftagent365trigger/)的 `invoke_agent <agent-name>` 和 `agents.*` span |

开启某个来源：

1. 在每个 n8n 实例（main、worker 和 webhook 处理器）上把它的环境变量设为 `true`。
2. 重启 n8n。n8n 只在启动时读取这些变量。**实例设置** > **OpenTelemetry** 中的变更无需重启即可生效，但这些变量不行。

你的采样设置（例如 `N8N_OTEL_TRACES_SAMPLE_RATE`）同样作用于这些 span。

### 追踪表达式求值

表达式 span 帮你找出缓慢或失败的表达式。从 n8n 2.19.0 到 2.44.x，n8n 默认发送它们；从 n8n 2.45.0 起，它们默认关闭，需要你手动开启。

n8n 会为以下表达式创建 `expression.evaluate` span：

* 每个失败的表达式。
* 每个耗时超过 `N8N_EXPRESSION_ENGINE_SLOW_EVAL_THRESHOLD_MS`（默认 `50`）的表达式。
* 其他表达式按 `N8N_EXPRESSION_ENGINE_TRACES_SAMPLE_RATE`（默认 `0`，即不采样）设定的比例抽样。

```bash
# 只为失败和缓慢的表达式发送 span
export N8N_OTEL_ENABLED=true
export N8N_EXPRESSION_ENGINE_TRACES_ENABLED=true

# 把慢表达式的阈值从 50 ms 提高到 200 ms
export N8N_EXPRESSION_ENGINE_SLOW_EVAL_THRESHOLD_MS=200

# 同时为 1% 的健康表达式发送 span
export N8N_EXPRESSION_ENGINE_TRACES_SAMPLE_RATE=0.01
```

关于每个 span 上的属性，请参阅[表达式 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#表达式-span)。

表达式 span 需要 `vm` 或 `quickjs` 后端引擎，`legacy` 引擎永远不会创建它们。它们还要求 `N8N_EXPRESSION_ENGINE_OBSERVABILITY_ENABLED` 保持默认值 `true`。请参阅[表达式引擎环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine/)。

### 追踪 Daytona 沙箱

智能体可以在 Daytona 沙箱中运行代码。要追踪 n8n 对 Daytona 的调用（例如创建、启动和删除沙箱），设置：

```bash
export N8N_OTEL_ENABLED=true
export N8N_DAYTONA_TRACING_ENABLED=true
```

### 追踪 Microsoft Agent 365

要把 **Microsoft Agent 365 Trigger** 节点的 span 发送到你的 OTLP 端点，设置：

```bash
export N8N_OTEL_ENABLED=true
export N8N_MICROSOFT_AGENT_365_TRACING_ENABLED=true
```

:::caution
**Microsoft Agent 365 span 可能包含对话内容**

这些 span 可能包含用户消息和智能体回复。开启之前，请确认你的追踪后端存储了什么、谁能读取它。
:::

该变量只控制发往你 OTLP 端点的副本。n8n 还会把 Microsoft Agent 365 span 发送给 Microsoft，那部分由其他变量控制。请参阅[发送到 Microsoft 的 Microsoft Agent 365 span](#发送到-microsoft-的-microsoft-agent-365-span)。

## 发送到 Microsoft 的 Microsoft Agent 365 span

**Microsoft Agent 365 Trigger** 节点会把它 `invoke_agent <agent-name>` 的 span 发送到 Microsoft 的 Agent 365 可观测性服务。该导出默认开启，且不依赖 `N8N_OTEL_ENABLED` 或 **实例设置** > **OpenTelemetry**：即使 OpenTelemetry 追踪关闭它也会运行。除了下文变量之外，还有两种情况会阻止它：`OTEL_SDK_DISABLED=true`，以及在 n8n 之前加载的另一套 OpenTelemetry 配置。请参阅[不要设置库级 OpenTelemetry 标志](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/#不要设置库级-opentelemetry-标志)。

这些 span 可能包含用户消息和智能体回复。只有当 `ENABLE_OBSERVABILITY` 和 `ENABLE_A365_OBSERVABILITY_EXPORTER` 都未设置或为 `true` 时，n8n 才会把它们发送给 Microsoft。要停止该导出，在每台运行工作流的实例上把其中任意一个设为 `false`，然后重启 n8n：

```bash
export ENABLE_A365_OBSERVABILITY_EXPORTER=false
```

这两个变量请参阅 [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)。

发送给 Microsoft 的 span 携带服务名 `n8n-microsoft-agent-365`。`OTEL_BSP_*` 批处理设置对它们不生效。

## Sentry span

设置 `N8N_SENTRY_DSN` 后，n8n 会向 Sentry 报告错误和性能数据。Sentry span 只发往那个 Sentry DSN，永远不会到达你的 OTLP 端点；你的 OpenTelemetry span 也永远不会到达 Sentry。

Sentry 也不会为出站请求添加追踪头，追踪头只由 OpenTelemetry 设置控制。请参阅[出站追踪头](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/#出站追踪头)。

## 把 span 发送到不同的后端

n8n 只向一个 OTLP 端点导出。要把 span 发往多个后端，或把不同的 span 发往不同的后端，请把 n8n 指向一个 [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/)，并用 [filter processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/filterprocessor) 等组件在那里路由 span。

不要在 n8n 进程中加载第二套 OpenTelemetry 配置，否则 n8n 会退让并忽略自己的设置。请参阅[不要设置库级 OpenTelemetry 标志](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/#不要设置库级-opentelemetry-标志)。

要路由 n8n 的 span，可以按这些名称和属性匹配：

| Span                                          | 匹配依据                                                                                            |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 工作流和节点 span                             | span 名 `workflow.execute`、`workflow.execute.started`、`node.execute` 或 `node.execute.started`     |
| 智能体运行和工具调用                          | span 属性 `gen_ai.operation.name`                                                                   |
| 表达式求值                                    | span 名 `expression.evaluate`                                                                       |
| 来自某一实例类型的 span（例如 worker）        | 资源属性 `n8n.instance.role`                                                                        |

如果你把智能体 span 和工作流 span 发往不同后端，从工作流启动的智能体运行会缺少父 span 地到达，它嵌套在调用它的节点的 span 之下。从聊天集成启动的智能体运行会开启自己的追踪，因此到达时是完整的。

## 相关资源

* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)
* [传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)
* [添加自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)
* [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)
* [OpenTelemetry 追踪故障排查](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)
* [表达式引擎环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/expression-engine/)

