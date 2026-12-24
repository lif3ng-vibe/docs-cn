---
title: "OpenTelemetry 追踪故障排查"
description: "解决用 OpenTelemetry 追踪 n8n 时追踪、span 和属性缺失的问题。"
---


解决用 OpenTelemetry 追踪 n8n 时追踪、span 和属性缺失的问题。

查明追踪、span 或属性为什么没有到达你的追踪后端。

:::note
**预览状态**

OpenTelemetry 追踪处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 后端中没有出现追踪 <a id="no-traces-appear-in-your-backend"></a>

如果 n8n 在启动时无法连接 OTLP 端点，它会记录一条错误：

```
Failed to connect to OpenTelemetry OTLP endpoint during startup
```

请检查：

* `N8N_OTEL_ENABLED` 是否设为 `true`。
* `N8N_OTEL_EXPORTER_OTLP_ENDPOINT` 是否指向 collector 的基础 URL（而不是 `/v1/traces` 路径）。
* n8n 的容器或主机能否访问 collector。
* 所需的 `N8N_OTEL_EXPORTER_OTLP_HEADERS`（例如认证令牌）是否已设置。

如果你使用 `grpc` 协议，还要检查端点是否写明了端口。否则 n8n 会连接 443 端口而不是 4317。

n8n 默认以 `warn` 级别记录 OpenTelemetry 诊断信息。设置 `N8N_LOG_LEVEL=debug` 可以看到更多细节。

## gRPC 配私有 CA 时启动连接性报错

`grpc` 协议的启动连接性检查使用默认的 TLS 信任库。它不读取 `OTEL_EXPORTER_OTLP_CERTIFICATE`、`OTEL_EXPORTER_OTLP_CLIENT_KEY` 或 `OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE`，而导出器会遵守它们。位于私有证书颁发机构之后的、或要求 mTLS 的 collector 可能无法通过检查并记录 `Failed to connect to OpenTelemetry OTLP endpoint during startup`，而实际导出却正常。该检查不会阻塞启动。请用 **实例设置** > **OpenTelemetry** 中的 **发送测试追踪** 确认 collector 收到了 span。

## 自定义 span 属性缺失 <a id="custom-span-attributes-are-missing"></a>

请检查：

* 你持有自托管的企业版许可证。
* `N8N_OTEL_ENABLED` 已设为 `true`。
* 对节点级 span 属性，`N8N_OTEL_TRACES_INCLUDE_NODE_SPANS` 没有设为 `false`。
* 如果你设置了 `N8N_OTEL_TRACES_CUSTOM_ATTRIBUTE_PREFIXES`，请按新键名搜索。n8n 会丢弃与内置属性匹配的键。请参阅[修改属性前缀](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/#修改属性前缀)。

## 出站请求没有 `baggage` 头

请检查：

* OpenTelemetry 已在 **实例设置** > **OpenTelemetry** 中开启，或 `N8N_OTEL_ENABLED` 已设为 `true`。
* **发送出站追踪头** 已开启，且 `N8N_OTEL_TRACES_INJECT_OUTBOUND` 没有设为 `false`。
* `OTEL_PROPAGATORS` 未设置或包含 `baggage`。
* 修改 `OTEL_PROPAGATORS` 后你重启了 n8n。
* 该出站调用来自使用 n8n HTTP 辅助工具的节点。自行发起原始 HTTP 调用的节点不会获得这些头。
* 启动该执行的 webhook 请求携带了 `baggage` 头。
* 这些条目并非全部以 `n8n.` 开头——n8n 会丢弃这类条目。
* 调用方的 `baggage` 头在 OpenTelemetry 限制之内，n8n 会丢弃超限条目。

请参阅[转发调用方的 baggage](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/#转发调用方的-baggage)。

## 崩溃的执行没有 span

请在主实例上启用 OpenTelemetry。在队列模式下，是主实例检测崩溃并发出 span，所以只在 worker 上启用不会产生崩溃 span。请在每种实例类型上设置相同的变量，这样 worker span 才能保留其父上下文。

实例死掉时正在运行的节点没有 span。崩溃前已导出的节点 span 仍留在追踪中。请参阅[崩溃的执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#崩溃的执行)。

## 重建的 span 显示缺少父 span 的警告

n8n 从执行上存储的追踪上下文重建该 span。该上下文是原始 span 的 ID，而那个 span 从未结束，OpenTelemetry 无法复用 span ID。这使重建的 span 成为一个后端从未收到的 span 的子级。出现该警告属预期行为。该 span 携带 `n8n.execution.reconstructed=true`。请参阅[注意事项](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/#崩溃执行的注意事项)。

## worker 追踪缺少父上下文 <a id="worker-traces-are-missing-parent-context"></a>

在队列模式下，worker 从数据库读取父级追踪上下文。如果你只在主实例上设置了 OpenTelemetry 环境变量，worker span 将无法关联到父工作流追踪。请在每种实例类型上设置相同的变量。

## 没有出现智能体 span <a id="no-agent-spans-appear"></a>

智能体 span 依赖 OTel 模块。请检查：

* `N8N_OTEL_ENABLED` 是否设为 `true`。
* `N8N_AGENTS_TRACING_ENABLED` 是否没有设为 `false`。它默认为 `true`。

当 `N8N_OTEL_ENABLED` 为 `false` 时，智能体运行仍会完成，但无论 `N8N_AGENTS_TRACING_ENABLED` 取什么值，n8n 都不会为它们发出 span。

## 表达式 span 没有出现

请检查：

* `N8N_OTEL_ENABLED` 为 `true`，或 OpenTelemetry 已在 **实例设置** > **OpenTelemetry** 中开启。
* 在每台运行工作流的实例上 `N8N_EXPRESSION_ENGINE_TRACES_ENABLED` 为 `true`。在队列模式下，请在主实例和每个 worker 上都设置。
* `N8N_EXPRESSION_ENGINE` 为 `vm` 或 `quickjs`，而不是 `legacy`。
* 设置变量后你重启了 n8n。
* 你的表达式足够慢、会失败，或落入采样范围。默认采样率为 `0` 时，n8n 只为失败和缓慢的表达式发送 span。

## n8n 提示已注册了另一套 OpenTelemetry 配置

启动时，n8n 记录如下警告：

```
Another OpenTelemetry setup is already registered, so n8n sends its spans there, ignores its own OpenTelemetry settings and sends no Microsoft Agent 365 spans to Microsoft
```

有东西在 n8n 启动之前初始化了 OpenTelemetry，通常是 `NODE_OPTIONS` 中的 `--require`。移除它，改用 `N8N_OTEL_*` 变量或 **实例设置** > **OpenTelemetry** 来配置追踪。

## n8n 不发送 span，并记录 `OTEL_SDK_DISABLED is true`

`OTEL_SDK_DISABLED=true` 会关闭 n8n 中的全部 OpenTelemetry，无论 n8n 设置如何。移除该变量或把它设为 `false`，然后重启 n8n。

## 某个标准 `OTEL_*` 变量不生效

n8n 会在不告警的情况下忽略某些标准变量。请查看 [n8n 忽略的变量](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/#n8n-忽略的变量)，改用对应的 `N8N_OTEL_*` 变量。

## 相关资源

* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [设置 OpenTelemetry 追踪](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/set-up-tracing/)
* [选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)
* [传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)
* [添加自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)
* [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)

