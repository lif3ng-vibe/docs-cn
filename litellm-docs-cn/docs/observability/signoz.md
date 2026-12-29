---
title: "LiteLLM 的 SigNoz 追踪：Python SDK 与网关"
sidebar_label: "SigNoz"
description: "通过 signoz 回调把 LiteLLM 追踪记录发送到 SigNoz Cloud 或自托管实例，把每个团队或虚拟密钥路由到自己的账户，并添加指标。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# SigNoz

通过 `signoz` 回调，把 LiteLLM 追踪记录发送到 [SigNoz](https://signoz.io)——SigNoz Cloud 或自托管均可。一个端点字段同时覆盖这两种部署；在 OpenTelemetry v2 下，每个团队或虚拟密钥（virtual key）还可以用自己的摄取密钥，把追踪记录发送到各自的 SigNoz 账户。SigNoz 侧的配置（包括仪表板与告警）请见 [SigNoz 的 LiteLLM 可观测性文档](https://signoz.io/docs/litellm-observability/)。

## 前置要求

SigNoz Cloud 需要[你所在区域](https://signoz.io/docs/ingestion/signoz-cloud/overview/#endpoint)的摄取端点和一个[摄取密钥](https://signoz.io/docs/ingestion/signoz-cloud/keys/)。自托管 SigNoz 则需要 SigNoz OTel Collector 的 OTLP HTTP 端口 URL（默认 `4318`），且代理可访问。不需要额外的 Python 包；该回调使用 `litellm[proxy]` 自带的 OTLP HTTP 导出器。

## 快速开始

把 `signoz` 加入 `callbacks` 并指向你的 SigNoz 实例。推荐设置 `LITELLM_OTEL_V2=true`：它让每个请求产生一条覆盖 HTTP 调用、认证、防护栏、模型调用与花费写入的完整追踪记录，而且按团队路由也必须启用它。v2 追踪包含哪些内容见 [OpenTelemetry v2](./opentelemetry_v2)。

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["signoz"]
```

<Tabs>
<TabItem value="cloud" label="SigNoz Cloud" default>

```shell title=".env"
LITELLM_OTEL_V2=true
SIGNOZ_INGESTION_ENDPOINT="https://ingest.<region>.signoz.cloud:443"
SIGNOZ_INGESTION_KEY="<your-ingestion-key>"
```

把 `<region>` 替换为 `us`、`eu` 或 `in`，与你的 SigNoz Cloud 账户所在区域一致。

</TabItem>
<TabItem value="self-hosted" label="Self-hosted SigNoz">

```shell title=".env"
LITELLM_OTEL_V2=true
SIGNOZ_INGESTION_ENDPOINT="http://<signoz-otel-collector>:4318"
```

`SIGNOZ_INGESTION_KEY` 保持不设置。没有密钥时回调不会发送认证请求头，这正是自托管 collector 所期望的。只有当你的 collector 被配置为要求认证时才设置该密钥。

</TabItem>
</Tabs>

启动代理并发送一个请求：

```shell
curl -X POST 'http://localhost:4000/v1/chat/completions' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{"model": "{{openai_small}}", "messages": [{"role": "user", "content": "What is SigNoz?"}]}'
```

追踪记录会出现在 SigNoz 的 **Traces** 中，归属于 `OTEL_SERVICE_NAME` 指定的服务（默认 `litellm`），其中名为 `chat <model>` 的 span 携带规范的 `gen_ai.*` 属性，涵盖模型、提供商、Token 用量、成本与延迟。

`SIGNOZ_INGESTION_ENDPOINT` 是 OTLP 基础 URL。回调会自己追加 `/v1/traces`，已经以 `/v1/traces` 结尾的值则按原样使用。如果该变量未设置或为空，代理会在启动时记录一条点名 `SIGNOZ_INGESTION_ENDPOINT` 的错误，并且不导出任何数据；它没有默认端点。该回调始终使用 OTLP over HTTP；要使用 OTLP gRPC，请用[指标与日志](#metrics-and-logs)中介绍的通用 `otel` 回调。

你也可以在管理界面（Admin UI）的 **Settings > Logging & Alerts** 下启用该回调，SigNoz 会以一个磁贴的形式出现，填写同样两个值即可。

## 指标与日志 {#metrics-and-logs}

`signoz` 回调只导出追踪记录。LiteLLM 的 GenAI 指标与日志事件不会按厂商分别路由，而是遵循代理级的 OTLP 设置，因此要在 SigNoz 中看到它们，需要把标准 OpenTelemetry 变量指向同一目的地：

```shell title=".env"
LITELLM_OTEL_INTEGRATION_ENABLE_METRICS=true
OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
OTEL_EXPORTER_OTLP_ENDPOINT="https://ingest.<region>.signoz.cloud:443"
OTEL_EXPORTER_OTLP_HEADERS="signoz-ingestion-key=<your-ingestion-key>"
```

自托管 SigNoz 请去掉 `OTEL_EXPORTER_OTLP_HEADERS`。设置 `OTEL_EXPORTER_OTLP_ENDPOINT` 还会额外添加一个代理级追踪导出器，所以两个配置块同时存在时，每个 span 会到达 SigNoz 两次——一次来自 `signoz` 导出器，一次来自通用导出器。要么接受这一点，要么在不需要按团队路由时只用通用变量。指标名称与基数控制见 [Metrics](./opentelemetry_v2#metrics)。

## 按团队与按密钥路由 {#per-team-and-per-key-routing}

在 OTel v2 下，团队或虚拟密钥可以携带自己的 SigNoz 目的地，使该团队的追踪记录落到它自己的 SigNoz 账户，而其他人的仍留在代理级端点。这与[基于团队/密钥的日志记录](../proxy/team_logging)是同一套密钥/团队回调机制，其一般行为（覆盖与叠加模式、租户会收到什么、密钥优先于团队）在[按密钥 / 按团队凭据（多租户）](./opentelemetry_v2#per-key--per-team-credentials-multi-tenant)中说明。

需要 `LITELLM_OTEL_V2=true`。先把每个租户端点的主机加入白名单，否则代理会忽略该端点并给出警告：

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["signoz"]
  provider_url_destination_allowed_hosts: ["ingest.eu.signoz.cloud"]
```

在团队上注册回调：

```shell
curl -X POST 'http://localhost:4000/team/<team-id>/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "signoz",
    "callback_type": "success",
    "callback_vars": {
      "signoz_ingestion_endpoint": "https://ingest.eu.signoz.cloud:443",
      "signoz_ingestion_key": "<team-ingestion-key>"
    }
  }'
```

或在密钥上注册，包括不属于任何团队的密钥：

```shell
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" -H 'Content-Type: application/json' \
  -d '{
    "metadata": {
      "logging": [{
        "callback_name": "signoz",
        "callback_type": "success",
        "callback_vars": {
          "signoz_ingestion_endpoint": "https://ingest.eu.signoz.cloud:443",
          "signoz_ingestion_key": "<key-ingestion-key>"
        }
      }]
    }
  }'
```

管理界面在团队或密钥的日志设置里、SigNoz 磁贴下暴露同样的两个字段。摄取密钥以加密形式存储，读回时是掩码显示。

:::warning[团队与密钥回调必须携带摄取密钥]

团队或密钥级别的 SigNoz 回调必须携带 `signoz_ingestion_key`。支持把团队路由到无密钥 SigNoz 端点的能力是被有意移除的：否则代理将不得不把自己的摄取密钥发送到租户选择的 URL。只设置了 `signoz_ingestion_endpoint` 的团队或密钥会继续导出到代理级目的地，代理会记录一条说明此事的警告。无密钥的自托管 collector 只能由全局回调服务。

:::

这两个字段按如下方式协同工作。单独设置 `signoz_ingestion_key` 时，该租户的追踪记录会带着租户的密钥发往代理级端点——这是运营方与团队都在同一区域使用 SigNoz Cloud 时的常见情形。`signoz_ingestion_endpoint` 只有在与密钥同时设置、且其主机在 `provider_url_destination_allowed_hosts` 上时才会生效；没有密钥的端点，或主机不在白名单上的端点，会被忽略并在代理日志中给出警告，请求仍带着代理自己的密钥留在代理级目的地。代理绝不会把自己的摄取密钥发往租户 URL，租户的密钥也绝不会附加到其他后端的导出器上。因此运行无密钥自托管 collector 的团队无法按团队路由；请改为把全局回调指向它。两个字段都必须以 `http://` 或 `https://` 开头才会被考虑，格式错误的值会以同样方式被忽略。

这些字段从代理在认证时解析出的密钥与团队读取，从不读取请求体。除非 `general_settings.allow_client_side_credentials` 为 `true`，否则请求体或元数据中携带 `signoz_ingestion_endpoint` 或 `signoz_ingestion_key` 的请求会在任何提供商调用之前被 HTTP 401 拒绝——这条规则对其他所有回调凭据同样适用。

## 验证

回调已配置且有测试 span 入队时，`GET /health/services?service=signoz` 返回 200。由于 span 是批量异步发送的，这只能确认配置，不能确认送达；一个宕机或拒绝密钥的 SigNoz 端点在这里同样返回 200。要确认送达，请发送一次对话补全，然后到 SigNoz 中查找追踪记录。

如果 span 没有到达，可临时设置 `OTEL_EXPORTER="console"`；如果 span 打印到了标准输出，问题就出在端点或密钥，而不是 LiteLLM。SigNoz Cloud 返回 403 表示摄取密钥错误或属于其他区域；404 通常表示端点带有意外的路径。两种情况下调用方仍能拿到自己的响应；只有那一批 span 被丢弃，一旦目的地恢复接受，后续批次会正常落地。

代理收到 SIGTERM 时仍留在批处理器队列中的 span 可能丢失。这影响 LiteLLM 中所有基于 OpenTelemetry 的回调，不只是 SigNoz，该问题已在上游跟踪。

## 不使用 OTel v2 时

`signoz` 回调在不设置 `LITELLM_OTEL_V2` 时也能工作。此时它使用旧版 [OpenTelemetry 集成](./opentelemetry_integration)：同样两个环境变量、发往 `<endpoint>/v1/traces` 的 OTLP HTTP，以及设置了密钥时的 `signoz-ingestion-key` 请求头。这条路径不支持按团队与按密钥路由；团队或密钥上为 SigNoz 设置的 `callback_vars` 会被忽略，所有追踪记录都发往代理级目的地。

## 仪表板

SigNoz 发布了 [LiteLLM Proxy 仪表板](https://signoz.io/docs/dashboards/dashboard-templates/litellm-proxy-dashboard/)与 [LiteLLM SDK 仪表板](https://signoz.io/docs/dashboards/dashboard-templates/litellm-sdk-dashboard/)，并附导入说明。

![LiteLLM Proxy Dashboard Template](/img/observability/signoz_proxy_dashboard.webp)

## LiteLLM SDK

`signoz` 回调在 SDK 中同样可用。设置相同的环境变量，并在任何 LiteLLM 调用之前启用它：

```python
import litellm
from litellm import completion

litellm.callbacks = ["signoz"]

response = completion(
  model="openai/{{openai_large}}",
  messages=[{"content": "What is SigNoz", "role": "user"}]
)
print(response)
```

以上覆盖了追踪记录。如果还想从 SDK 应用发送日志与指标，请用 OpenTelemetry SDK 对进程进行插桩，并把一切指向 SigNoz，如下所示。

<Tabs>
<TabItem value="No Code" label="No Code (Recommended)" default>

当你使用标准插桩库且不想改动应用代码时，无代码自动插桩是最快的路径。

**第 1 步**：安装依赖包。

```bash
uv add \
  opentelemetry-api \
  opentelemetry-distro \
  opentelemetry-exporter-otlp \
  httpx \
  opentelemetry-instrumentation-httpx \
  litellm
```

**第 2 步**：为环境中已有的库安装插桩。

```bash
opentelemetry-bootstrap --action=install
```

**第 3 步**：在代码中、任何 LiteLLM 调用之前启用 LiteLLM 回调。

```python
import litellm

litellm.callbacks = ["otel"]
```

**第 4 步**：在自动插桩代理下运行应用。

```bash
OTEL_RESOURCE_ATTRIBUTES="service.name=<service_name>" \
OTEL_EXPORTER_OTLP_ENDPOINT="https://ingest.<region>.signoz.cloud:443" \
OTEL_EXPORTER_OTLP_HEADERS="signoz-ingestion-key=<your_ingestion_key>" \
OTEL_EXPORTER_OTLP_PROTOCOL=grpc \
OTEL_TRACES_EXPORTER=otlp \
OTEL_METRICS_EXPORTER=otlp \
OTEL_LOGS_EXPORTER=otlp \
OTEL_PYTHON_LOG_CORRELATION=true \
OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true \
OTEL_PYTHON_DISABLED_INSTRUMENTATIONS=openai \
opentelemetry-instrument <your_run_command>
```

OTLP gRPC 需要 `grpcio`；用 `uv add "litellm[grpc]"` 安装。`OTEL_PYTHON_DISABLED_INSTRUMENTATIONS=openai` 会关闭 OpenAI 插桩器，让 LLM 调用由 LiteLLM 追踪一次，而不是两次。把 `<service_name>`、`<region>`、`<your_ingestion_key>` 与 `<your_run_command>`（例如 `python main.py`）替换为你的值。自托管 SigNoz 请按 [Cloud to Self-Hosted](https://signoz.io/docs/ingestion/cloud-vs-self-hosted/#cloud-to-self-hosted) 的说明修改端点并去掉 headers 变量。

</TabItem>

<TabItem value="Code" label="Code">

基于代码的插桩让你能控制资源属性、采样以及导出器的构建方式。

**第 1 步**：安装依赖包。

```bash
uv add \
  opentelemetry-api \
  opentelemetry-sdk \
  opentelemetry-exporter-otlp \
  opentelemetry-instrumentation-httpx \
  opentelemetry-instrumentation-system-metrics \
  litellm
```

**第 2 步**：设置 tracer provider。

```python
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry import trace
import os

resource = Resource.create({"service.name": "<service_name>"})
provider = TracerProvider(resource=resource)
span_exporter = OTLPSpanExporter(
    endpoint=os.getenv("OTEL_EXPORTER_TRACES_ENDPOINT"),
    headers={"signoz-ingestion-key": os.getenv("SIGNOZ_INGESTION_KEY")},
)
provider.add_span_processor(BatchSpanProcessor(span_exporter))
trace.set_tracer_provider(provider)
```

`OTEL_EXPORTER_TRACES_ENDPOINT` 对[你的区域](https://signoz.io/docs/ingestion/signoz-cloud/overview/#endpoint)而言是 `https://ingest.<region>.signoz.cloud:443/v1/traces`，`SIGNOZ_INGESTION_KEY` 则是你的[摄取密钥](https://signoz.io/docs/ingestion/signoz-cloud/keys/)。

**第 3 步**：设置日志。

```python
import logging
from opentelemetry.sdk.resources import Resource
from opentelemetry._logs import set_logger_provider
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
import os

resource = Resource.create({"service.name": "<service_name>"})
logger_provider = LoggerProvider(resource=resource)
set_logger_provider(logger_provider)

otlp_log_exporter = OTLPLogExporter(
    endpoint=os.getenv("OTEL_EXPORTER_LOGS_ENDPOINT"),
    headers={"signoz-ingestion-key": os.getenv("SIGNOZ_INGESTION_KEY")},
)
logger_provider.add_log_record_processor(BatchLogRecordProcessor(otlp_log_exporter))
handler = LoggingHandler(level=logging.INFO, logger_provider=logger_provider)
logging.basicConfig(level=logging.INFO, handlers=[handler])

logger = logging.getLogger(__name__)
```

`OTEL_EXPORTER_LOGS_ENDPOINT` 是 `https://ingest.<region>.signoz.cloud:443/v1/logs`。

**第 4 步**：设置指标。

```python
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry import metrics
from opentelemetry.instrumentation.system_metrics import SystemMetricsInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor
import os

resource = Resource.create({"service.name": "<service_name>"})
metric_exporter = OTLPMetricExporter(
    endpoint=os.getenv("OTEL_EXPORTER_METRICS_ENDPOINT"),
    headers={"signoz-ingestion-key": os.getenv("SIGNOZ_INGESTION_KEY")},
)
reader = PeriodicExportingMetricReader(metric_exporter)
metrics.set_meter_provider(MeterProvider(metric_readers=[reader], resource=resource))

SystemMetricsInstrumentor().instrument()
HTTPXClientInstrumentor().instrument()
```

`OTEL_EXPORTER_METRICS_ENDPOINT` 是 `https://ingest.<region>.signoz.cloud:443/v1/metrics`。`SystemMetricsInstrumentor` 提供 CPU 与内存指标，`HTTPXClientInstrumentor` 提供出站 HTTP 请求指标（如耗时）。自定义指标见 [Python Custom Metrics](https://signoz.io/opentelemetry/python-custom-metrics/)。

**第 5 步**：启用 LiteLLM 回调并运行。

```python
import litellm
from litellm import completion

litellm.callbacks = ["otel"]

response = completion(
  model="openai/{{openai_large}}",
  messages=[{"content": "What is SigNoz", "role": "user"}]
)
print(response)
```

自托管 SigNoz 请按 [Cloud to Self-Hosted](https://signoz.io/docs/ingestion/cloud-vs-self-hosted/#cloud-to-self-hosted) 的说明修改端点并去掉请求头。

</TabItem>
</Tabs>

来自 SDK 的追踪、日志与指标会出现在 SigNoz 对应的标签页下，追踪记录上的 **Related Logs** 按钮可以打开与之关联的日志。

![LiteLLM SDK Detailed Trace View](/img/observability/signoz_sdk_detailed_traces.webp)

## 支持

SigNoz 侧的问题请使用 [SigNoz 社区 Slack](https://signoz.io/slack) 或 [SigNoz 支持](https://signoz.io/support/)。LiteLLM 回调的问题请在 [BerriAI/litellm](https://github.com/BerriAI/litellm/issues) 提 issue。
