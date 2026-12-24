---
title: "用 OpenTelemetry 追踪执行"
description: "把 n8n 的工作流和节点执行追踪发送到 OpenTelemetry collector。"
---


把 n8n 的工作流和节点执行追踪发送到 OpenTelemetry collector。

n8n 可以针对工作流和节点执行发出 [OpenTelemetry](https://opentelemetry.io/) 追踪（trace）。利用这些追踪，你可以在可观测性体系中监控执行延迟、调试故障，并跨服务跟踪请求。

:::note
**预览状态**

OpenTelemetry 追踪自 n8n 2.19.0 起处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。n8n 计划在之后的版本中添加 OpenTelemetry 格式的指标。
:::

观看 n8n 中 OpenTelemetry 追踪的概览视频：

[▶ 内嵌视频 / 内容](https://www.youtube.com/embed/xOi8K_-GLRM)

## 你会得到什么 <a id="what-you-get"></a>

开启追踪后，n8n 会为每次执行导出两类 span：

* **`workflow.execute`**：每次工作流执行一个 span。它记录工作流 ID、名称、版本、项目、节点数、执行模式、状态以及任何错误类型。
* **`node.execute`**：每次节点执行一个 span，嵌套在所属工作流的 span 内。它记录节点 ID、名称、类型、版本、输入和输出条目数，以及所属的执行、工作流和项目。从 n8n 3.7.0 起，[子节点](/key-concept-glossary/#sub-node-n8n)的 span 改为嵌套在调用它的节点（例如 **AI Agent** 节点）的 span 内。请参阅 [Span 层级](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#span-层级)。

n8n 在 span 结束时才导出它。想查看仍在进行中的运行，请开启 [start spans](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#start-span)。

工作流、节点和[智能体](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#agent-tracing) span 是 n8n 默认导出的全部 span。要添加来自其他来源（例如表达式）的 span，请参阅[选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)。

n8n 还会延续入站 webhook 请求发起的追踪，并能为出站请求添加追踪头。请参阅[传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)。

要开启追踪，请参阅[设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)。

## 本节内容

* [设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)：开启追踪、选择 OTLP 协议，并了解 n8n 如何读取标准的 `OTEL_*` 变量。
* [选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)：查看哪些 span 会到达你的 OTLP 端点、减少其数量，并开启额外的追踪来源。
* [传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)：把 n8n 追踪与上游调用方和下游服务关联起来。
* [添加自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)：为项目、工作流和节点 span 添加你自己的属性，或通过外部钩子添加。
* [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)：查询 n8n 如何嵌套 span 以及每个 span 上的属性，并解读一次崩溃执行的 span。
* [OpenTelemetry 追踪故障排查](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/)：解决追踪、span 和属性缺失的问题。

## 相关资源 <a id="related-resources"></a>

* [让 n8n 持续运行](/deploy/host-n8n/keep-n8n-running/)
* [n8n 日志](/deploy/host-n8n/keep-n8n-running/set-up-logging/)
* [监控](/deploy/host-n8n/keep-n8n-running/monitor-n8n/)
* [排查执行计数问题](/deploy/host-n8n/keep-n8n-running/troubleshoot-execution-counts/)
* [用 Grafana 可视化指标](/deploy/host-n8n/keep-n8n-running/visualize-metrics-with-grafana/)
* [备份与恢复](/deploy/host-n8n/keep-n8n-running/backup-and-restore/)
* [更新 n8n](/deploy/host-n8n/keep-n8n-running/update-n8n/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)
* [W3C Trace Context 规范](https://www.w3.org/TR/trace-context/)
* [W3C Baggage 规范](https://www.w3.org/TR/baggage/)
* [OpenTelemetry Collector 文档](https://opentelemetry.io/docs/collector/)

