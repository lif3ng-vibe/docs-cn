---
title: "设置 OpenTelemetry 追踪"
description: "在 n8n 中开启 OpenTelemetry 追踪、选择 OTLP 协议，并了解 n8n 如何读取标准的 OTEL\\_\\* 环境变量。"
---


在 n8n 中开启 OpenTelemetry 追踪、选择 OTLP 协议，并了解 n8n 如何读取标准的 OTEL\_\* 环境变量。

在 **实例设置** > **OpenTelemetry** 中开启追踪，或使用环境变量，然后把 n8n 指向你的 OpenTelemetry collector。

:::note
**预览状态**

OpenTelemetry 追踪处于预览（Preview）阶段，后续版本可能变化。请避免在生产工作流中依赖它。Preview 的含义请参阅[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 在 UI 中启用追踪 <a id="enable-tracing-in-the-ui"></a>

:::note
**功能可用性**

从 UI 配置 OpenTelemetry 追踪自 n8n 2.27.0 起可用。你必须是实例所有者或管理员才能在 UI 中配置 OpenTelemetry。
:::

除了设置环境变量，你还可以从 **实例设置** > **OpenTelemetry** 配置追踪。n8n 无需重启即可应用更改，并在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下把配置同步到所有 worker 和 webhook 处理器。

配置追踪：

1. 选择 **实例设置** > **OpenTelemetry**。
2. 开启 **Enable OpenTelemetry**。
3. 在 **Collector connection** 下，输入你的 **OTLP 端点**和其他连接细节。
4. 在 **追踪** 下，设置你的采样和 span 选项。
5. 选择 **保存设置**。

要检查 n8n 能否连接你的 collector，在 **验证配置** 下选择 **发送测试追踪**。n8n 会发送一个测试 span，并报告 collector 是否接受它。保存前后都可以运行。

每个字段都对应一个环境变量，显示在字段的工具提示中。完整列表请参阅 [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)。

:::note
**环境变量优先**

如果你用环境变量设置了某个选项，n8n 会使用该值并禁用 UI 中对应的字段。要从 UI 管理某项设置，请保持它的环境变量不设置。n8n 重启时，环境变量会覆盖 UI 中保存的值。
:::

## 用环境变量启用追踪 <a id="enable-tracing-with-environment-variables"></a>

在每个需要启用工作流追踪的 n8n 实例（main、worker 和 webhook 处理器）上设置以下环境变量：

```bash
export N8N_OTEL_ENABLED=true
export N8N_OTEL_EXPORTER_OTLP_ENDPOINT=http://<your-collector-host>:4318
```

重启 n8n。实例会开始通过 OTLP HTTP、以 Protobuf 编码导出 span。要改用 gRPC 导出，请参阅[选择 OTLP 协议](#选择-otlp-协议)。

默认情况下，n8n 会在端点后追加 `/v1/traces`。请把 `N8N_OTEL_EXPORTER_OTLP_ENDPOINT` 指向 collector 的基础 URL，而不是 traces 路径。端点必须是 `http://` 或 `https://` URL。如果你设置了其他协议，或不写协议，n8n 会记录警告并使用默认端点。

如果你的 collector 需要认证，把 `N8N_OTEL_EXPORTER_OTLP_HEADERS` 设为逗号分隔的 `key=value` 列表：

```bash
export N8N_OTEL_EXPORTER_OTLP_HEADERS="authorization=Bearer <your-token>,x-tenant=acme"

// For added protection - It is recommended to use the `_FILE` postfix if you are putting a token in here:
export N8N_OTEL_EXPORTER_OTLP_HEADERS_FILE=/mnt/otel-headers
```

支持的完整变量列表请参阅 [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)。

:::note
**队列模式**

在[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)下，必须在所有实例上设置 OpenTelemetry 变量。追踪上下文会在实例之间传播。
:::

如果你使用 [terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块在 AWS 上部署 n8n，模块专属设置请参阅[在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/#opentelemetry-追踪)。

## 用 Jaeger 试用 <a id="try-it-out-with-jaeger"></a>

你可以把追踪发送到本地的 [Jaeger](https://www.jaegertracing.io/) 实例，直观地看到它们。

1. 把以下内容保存为 `docker-compose.yml`：

```yaml
services:
  jaeger:
    image: jaegertracing/jaeger:latest
    ports:
      - "16686:16686" # UI
      - "4317:4317"   # OTLP gRPC
      - "4318:4318"   # OTLP HTTP
```

2. 启动 Jaeger：

```bash
docker compose up -d
```

3. 在开启追踪并指向 Jaeger 的情况下启动 n8n。搭建细节请参阅[启动 n8n](https://github.com/n8n-io/n8n/blob/master/CONTRIBUTING.md)：

```bash
N8N_OTEL_ENABLED=true N8N_OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318 n8n start
```

5. 运行一个工作流，然后打开 <http://localhost:16686> 的 Jaeger UI——选择 "n8n" 作为 service 并点击 "Find traces"，即可看到 n8n 发出的 OpenTelemetry 追踪。

## 选择 OTLP 协议

:::note
**功能可用性**

OTLP gRPC 协议以及 **Protocol** 设置和 `N8N_OTEL_EXPORTER_OTLP_PROTOCOL` 环境变量自 n8n 2.39.0 起可用。
:::

n8n 可以通过两种 OTLP 传输导出追踪：

* **`http/protobuf`**（默认）：基于 HTTP 的 OTLP，Protobuf 编码。按照惯例，collector 在端口 4318 监听它。它能穿过不支持 HTTP/2 的代理、ingress 和防火墙，调试也更简单。
* **`grpc`**：基于 gRPC 的 OTLP。按照惯例，collector 在端口 4317 监听它。HTTP/2 多路复用和二进制分帧让每次导出的开销更低——差异在高 span 量时最明显。它要求端到端支持 HTTP/2，某些代理和负载均衡器需要显式配置 HTTP/2。

除非你的 collector 只接受 gRPC，或你需要通过支持 HTTP/2 的基础设施导出大量追踪，否则请保持默认的 `http/protobuf`。

要选择协议，在 **实例设置** > **OpenTelemetry** 中设置 **Protocol** 字段，或设置环境变量：

```bash
export N8N_OTEL_EXPORTER_OTLP_PROTOCOL=grpc
```

变量名及其取值（`http/protobuf` 和 `grpc`）与上游的 [`OTEL_EXPORTER_OTLP_PROTOCOL`](https://opentelemetry.io/docs/specs/otel/protocol/exporter/) 规范一致。与 **实例设置** > **OpenTelemetry** 中的其他字段一样，一旦设置了环境变量，n8n 会禁用 **Protocol** 字段。

### TLS

端点协议同时控制两种协议的 TLS。`https://` 开启 TLS，`http://` 关闭 TLS。n8n 不接受 `grpc://` 协议。

要信任自定义证书颁发机构，或为双向 TLS（mTLS）出示客户端证书，请使用上游 OpenTelemetry 变量 `OTEL_EXPORTER_OTLP_CERTIFICATE`、`OTEL_EXPORTER_OTLP_CLIENT_KEY` 和 `OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE`。对 `http/protobuf` 协议，`NODE_EXTRA_CA_CERTS` 也可用。n8n 没有自己的证书设置项。

### gRPC 行为差异

`grpc` 协议与 `http/protobuf` 有以下不同：

* **端点中要写明端口**。 不带显式端口的 gRPC 端点会连接 443 端口（gRPC 默认端口），而不是 4317。请写成 `http://<your-collector-host>:4317`。
* **gRPC 端点不接受 URL 路径**。 n8n 会忽略 **Trace path** 设置（`N8N_OTEL_EXPORTER_OTLP_TRACING_PATH`）并在 UI 中隐藏该行。n8n 会保留已保存的值，如果你切换回 `http/protobuf` 会重新应用。
* **自定义头会变成 gRPC metadata**。 n8n 会把键转换为小写。它会跳过 gRPC 拒绝的条目（包括带文本值的 `-bin` 后缀键），并记录警告而不是让启动失败。
* **启动连接性检查会等待 gRPC 通道就绪**。 通道就绪能证明 n8n 可以打开 TCP 连接、为 `https://` 完成 TLS 握手并建立 HTTP/2 连接，但不能证明端点在提供 OTLP 服务。请用 **实例设置** > **OpenTelemetry** 中的 **发送测试追踪** 确认 collector 收到了 span。该检查不会阻塞启动。

## 标准 OpenTelemetry 环境变量

:::note
**功能可用性**

本节描述的 n8n 对标准 `OTEL_*` 变量的处理自 n8n 2.47.0 和 n8n 3.1.0 起可用，n8n 3.0.x 不包含。
:::

OpenTelemetry 定义了标准的 `OTEL_*` 环境变量。n8n 为大多数选项提供自己的设置；凡是有的，n8n 的设置优先于标准变量。少数标准变量（例如 `OTEL_SDK_DISABLED`）无论 n8n 设置如何都会生效。请参阅 [n8n 应用的变量](#n8n-应用的变量)。

对每个有 n8n 设置的选项，n8n 使用它找到的第一个值：

1. `N8N_OTEL_*` 环境变量或其 `_FILE` 变体。随后 n8n 会禁用 **实例设置** > **OpenTelemetry** 中对应的字段。
2. **实例设置** > **OpenTelemetry** 中保存的值。
3. n8n 的默认值。

对这些选项，n8n 会忽略标准 `OTEL_*` 变量，即使你什么都没设置也一样。唯一的例外是 headers：n8n 会把 `OTEL_EXPORTER_OTLP_HEADERS` 中的键合并到自己的值里。对 n8n 没有设置项的选项（例如超时和压缩），n8n 会应用标准变量。

### n8n 应用的变量

| 变量                                                                                                                                        | 在 n8n 中的作用                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OTEL_SDK_DISABLED`                                                                                                                       | 设为 `true` 可关闭 n8n 中的全部 OpenTelemetry，包括向 Microsoft 导出 Microsoft Agent 365 span。n8n 会在启动时记录警告。                                                                                                                                                                                                                                    |
| `OTEL_RESOURCE_ATTRIBUTES`                                                                                                                | 为每个 span 添加资源属性。n8n 自己的 `service.name`、`service.version`、`n8n.instance.id` 和 `n8n.instance.role` 优先于这里相同的键。                                                                                                                                                                                                                      |
| `OTEL_NODE_RESOURCE_DETECTORS`                                                                                                            | 选择运行哪些资源探测器。默认为 `env,process,host`。                                                                                                                                                                                                                                                                                                       |
| `OTEL_EXPORTER_OTLP_HEADERS`、`OTEL_EXPORTER_OTLP_TRACES_HEADERS`                                                                          | 为导出请求添加头。当某个键同时出现在 `N8N_OTEL_EXPORTER_OTLP_HEADERS` 中时，以 n8n 的值为准。                                                                                                                                                                                                                                                             |
| `OTEL_EXPORTER_OTLP_TIMEOUT`、`OTEL_EXPORTER_OTLP_TRACES_TIMEOUT`                                                                          | 设置导出请求超时，默认 10 秒。**发送测试追踪** 改用 `N8N_OTEL_STARTUP_CONNECTIVITY_TIMEOUT_MS`。                                                                                                                                                                                                                                                           |
| `OTEL_EXPORTER_OTLP_COMPRESSION`、`OTEL_EXPORTER_OTLP_TRACES_COMPRESSION`                                                                  | 压缩导出请求。                                                                                                                                                                                                                                                                                                                                           |
| `OTEL_EXPORTER_OTLP_CERTIFICATE`、`OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE`、`OTEL_EXPORTER_OTLP_CLIENT_KEY` 及其 `_TRACES_` 版本             | 设置自定义证书颁发机构和双向 TLS。请参阅 [TLS](#tls)。                                                                                                                                                                                                                                                                                                   |
| `OTEL_BSP_*`                                                                                                                              | 为你的 OTLP 端点调优批量 span 处理器，例如 `OTEL_BSP_MAX_QUEUE_SIZE`。                                                                                                                                                                                                                                                                                    |
| `OTEL_PROPAGATORS`                                                                                                                        | 选择 n8n 向出站请求添加哪些追踪头。请参阅[出站追踪头](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/#出站追踪头)。                                                                                                                                |
| `OTEL_TRACES_SAMPLER`                                                                                                                     | 选择采样器。自 n8n 2.50.9 和 n8n 3.6.0 起可用。比例来自 `N8N_OTEL_TRACES_SAMPLE_RATE` 或 **设置** > **OpenTelemetry** 中的 **Trace sample rate**。请参阅[选择采样器](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/#选择采样器)。 |
| `OTEL_LOG_LEVEL`                                                                                                                          | 设置 n8n 日志中 OpenTelemetry 诊断信息的级别。默认为 `warn`。                                                                                                                                                                                                                                                                                            |

### n8n 忽略的变量

设置这些变量时，n8n 不会记录警告（`OTEL_TRACES_SAMPLER_ARG` 除外）。请改用对应的 n8n 变量。

| 变量                                                                | 应改用                                                                      |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `OTEL_SERVICE_NAME`                                                 | `N8N_OTEL_EXPORTER_SERVICE_NAME`                                            |
| `OTEL_EXPORTER_OTLP_ENDPOINT`、`OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | `N8N_OTEL_EXPORTER_OTLP_ENDPOINT` 和 `N8N_OTEL_EXPORTER_OTLP_TRACING_PATH` |
| `OTEL_EXPORTER_OTLP_PROTOCOL`                                       | `N8N_OTEL_EXPORTER_OTLP_PROTOCOL`                                           |
| `OTEL_TRACES_SAMPLER_ARG`                                           | `N8N_OTEL_TRACES_SAMPLE_RATE`                                               |
| `OTEL_TRACES_EXPORTER`                                              | `N8N_OTEL_ENABLED`                                                          |
| `OTEL_METRICS_EXPORTER`、`OTEL_LOGS_EXPORTER`                       | 无。n8n 只通过 OpenTelemetry 导出追踪。                                     |

所有 `N8N_OTEL_*` 变量请参阅 [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)。

## 不要设置库级 OpenTelemetry 标志

n8n 在启动时只初始化一次 OpenTelemetry。n8n 使用的某些库有自己的环境变量，会启动一套独立的 OpenTelemetry 配置。不要设置它们。它们会绕过 n8n 的追踪来源，还可能把 span 发到你没选过的地方。

| 变量                                                                                                                            | 设置后会发生什么                                                                                                                                                                   | 应改用                                                          |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `DAYTONA_OTEL_ENABLED`、`DAYTONA_EXPERIMENTAL_OTEL_ENABLED`                                                                      | Daytona 客户端会启动自己的 OpenTelemetry 配置和导出器，并用控制台输出替换 n8n 的 OpenTelemetry 诊断日志。                                                                            | `N8N_DAYTONA_TRACING_ENABLED`                                   |
| `MISTRAL_SDK_TELEMETRY`                                                                                                         | Mistral 客户端可能启动自己的导出器，把 span 发送给 Mistral。                                                                                                                        | 无。n8n 不导出 Mistral span。                                   |
| `NODE_OPTIONS=--require @opentelemetry/auto-instrumentations-node/register`，或在 n8n 之前加载的任何其他 OpenTelemetry 配置      | n8n 发现已有配置后会退让。工作流 span 会发到那套配置，n8n 忽略自己的 OpenTelemetry 设置，也不再向 Microsoft 发送 Microsoft Agent 365 span。                                            | `N8N_OTEL_*` 变量或 **实例设置** > **OpenTelemetry**            |

## 相关资源

* [用 OpenTelemetry 追踪执行](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/)
* [选择 n8n 导出哪些 span](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/choose-which-spans-n8n-exports/)
* [传播追踪上下文](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/propagate-trace-context/)
* [添加自定义 span 属性](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/add-custom-span-attributes/)
* [Span 参考](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/span-reference/)
* [OpenTelemetry 追踪故障排查](/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/troubleshoot-tracing/)
* [OpenTelemetry 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/)
* [OpenTelemetry Collector 文档](https://opentelemetry.io/docs/collector/)

