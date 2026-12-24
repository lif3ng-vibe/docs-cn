---
title: "传播追踪上下文"
description: "用 W3C trace context 和 baggage 头把 n8n 追踪与上游调用方和下游服务关联起来。"
---


用 W3C trace context 和 baggage 头把 n8n 追踪与上游调用方和下游服务关联起来。

n8n 会延续入站请求发起的追踪，并把追踪传递给你的工作流所调用的服务。

:::note
**预览状态**

OpenTelemetry 追踪处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## n8n 如何传播追踪上下文

n8n 在以下场景处理追踪上下文传播：

* **入站**：如果 webhook 请求带有 [W3C `traceparent` 头](https://www.w3.org/TR/trace-context/)，n8n 会把它用作工作流 span 的父级，从而把 n8n 工作流追踪与上游调用方关联起来。从 n8n 2.47.0 起，n8n 还会读取 [`baggage` 头](https://www.w3.org/TR/baggage/)。读取该头只是为了转发它，因此必须开启 **发送出站追踪头**。请参阅[转发调用方的 baggage](#转发调用方的-baggage)。
* **出站**：HTTP Request 节点（以及使用 n8n HTTP 辅助工具的其他节点）可以在出站请求上添加 `traceparent`、`tracestate` 和 `baggage` 头。支持 W3C trace context 的下游服务可以延续追踪。请参阅[出站追踪头](#出站追踪头)。
* **子工作流**：子工作流的 span 以父工作流的 span 作为父级。
* **恢复的工作流**：当工作流在等待后恢复时，新的 span 会用 span link 关联回之前的 span。

## 出站追踪头

:::note
**功能可用性**

在出站请求上发送 `baggage` 头以及 `OTEL_PROPAGATORS` 环境变量自 n8n 2.47.0 起可用。
:::

**发送出站追踪头** 决定 n8n 是否向出站请求添加任何追踪头，默认开启。你可以在 **实例设置** > **OpenTelemetry** 下设置它，或使用 `N8N_OTEL_TRACES_INJECT_OUTBOUND` 环境变量。与 **实例设置** > **OpenTelemetry** 中的其他字段一样，一旦设置了环境变量，n8n 会禁用该字段。

`OTEL_PROPAGATORS` 决定开关打开时 n8n 写入哪些头：

| `N8N_OTEL_TRACES_INJECT_OUTBOUND` | `OTEL_PROPAGATORS` | n8n 发送的头                            |
| --------------------------------- | ------------------ | -------------------------------------- |
| 关闭                              | 任意值             | 无                                     |
| 开启                              | 未设置             | `traceparent`、`tracestate`、`baggage` |
| 开启                              | `tracecontext`     | `traceparent`、`tracestate`            |
| 开启                              | `baggage`          | `baggage`                              |
| 开启                              | `none`             | 无                                     |

n8n 只在追踪携带 `tracestate` 时发送它，只在执行携带条目时发送 `baggage`。

`OTEL_PROPAGATORS` 是标准的 OpenTelemetry 变量，接受逗号分隔的名称列表，默认为 `tracecontext,baggage`，大小写不敏感。n8n 会略过它不支持的名称（例如 `b3`）并记录一条警告。

它只影响出站头，不会改变 n8n 从入站请求中读取的内容。

n8n 在启动时读取一次 `OTEL_PROPAGATORS`，因此修改需要重启。**发送出站追踪头** 开关则无需重启即可生效。

要阻止 n8n 发送任何追踪头：

```bash
export N8N_OTEL_TRACES_INJECT_OUTBOUND=false
```

要保留追踪上下文但去掉 `baggage` 头：

```bash
export OTEL_PROPAGATORS=tracecontext
```

### 转发调用方的 baggage

当 webhook 请求携带 [W3C `baggage` 头](https://www.w3.org/TR/baggage/)时，n8n 会在该执行发起的出站请求上转发这些条目。下游服务随后可以把同样的条目（例如租户 ID）放到自己的遥测数据上。

转发需要满足：OpenTelemetry 已开启、**发送出站追踪头** 已开启，且 propagators 中包含 `baggage`。

:::caution
**调用方的 baggage 会离开你的实例**

n8n 会把调用方的条目转发给该执行调用的每一个主机，包括第三方 API。子工作流和错误工作流会发送启动它的那次运行的 baggage。条目来自调用方，n8n 无法判断它们是否适合分享。要保留追踪上下文但丢弃调用方的条目，请设置 `OTEL_PROPAGATORS=tracecontext`。
:::

n8n 处理这些条目的方式：

* n8n 会丢弃所有键以 `n8n.` 开头的条目。该前缀保留给 n8n 自己的属性，调用方无法伪造。
* n8n 会丢弃超出 OpenTelemetry 限制的条目：最多 180 个条目、单个条目最多 4,096 字节、总量最多 8,192 字节。被丢弃的条目永远不会到达下游服务。
* n8n 把条目保存在执行上，因此它们能穿过[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)的 worker，也能在 Wait 节点之后的恢复中保留。
* n8n 转发条目但不记录它们。`tenant.id` 条目会出现在请求头上，但永远不会作为 [span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)出现。
* [`otel.configure` 外部钩子](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/#用外部钩子修改导出的遥测数据)可以添加自己的条目。当与调用方的条目设置相同键时，以钩子的为准。

## 相关资源

* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)
* [选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)
* [添加自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)
* [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)
* [OpenTelemetry 追踪故障排查](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)
* [W3C Trace Context 规范](https://www.w3.org/TR/trace-context/)
* [W3C Baggage 规范](https://www.w3.org/TR/baggage/)

