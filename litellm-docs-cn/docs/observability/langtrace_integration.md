---
title: "LiteLLM AI 网关的 Langtrace 追踪"
sidebar_label: "Langtrace"
description: "把 LiteLLM 追踪记录从 Python SDK 或 AI 网关发送到 Langtrace——直接发到它的 /api/trace 端点，或经 OpenTelemetry Collector 走 OTel v2。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Langtrace

面向 LLM 应用的开源可观测性与评估平台，官网 [langtrace.ai](https://langtrace.ai/)。

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

```shell
uv add litellm
```

Langtrace 在自定义路径（`/api/trace`）上以 `x-api-key` 请求头接收 OTLP，而 OpenTelemetry v2 导出到 `/v1/traces` 且不带 Langtrace 凭据。设置 `LITELLM_OTEL_V2=true` 时，需要在两者之间架一台 OpenTelemetry Collector：litellm 导出到 collector，collector 再带着你的密钥把 span 转发给 Langtrace。`langtrace` 预设套用 Langtrace 的属性架构；collector 只负责投递，这正是 `LANGTRACE_API_KEY` 放在 collector 的环境里而不是代理环境里的原因

不设置 `LITELLM_OTEL_V2` 时，`langtrace` 回调会直接 POST 到 `https://app.langtrace.ai/api/trace`，把代理上设置的 `LANGTRACE_API_KEY` 作为 `x-api-key` 请求头发送，无需 collector。把 `LANGTRACE_API_HOST` 设为自托管 Langtrace 的 base URL（例如 `https://langtrace.example.com`），回调就会 POST 到 `<host>/api/trace`。该配置方式见[代理日志指南](../proxy/logging#langtrace)

## 快速开始

<Tabs>
<TabItem value="python" label="SDK">

```python
import litellm
import os

os.environ["LITELLM_OTEL_V2"] = "true"
os.environ["OTEL_ENDPOINT"] = "http://otel-collector:4318"
# LLM API Keys
os.environ["OPENAI_API_KEY"] = ""

# set langtrace as a callback, litellm will send the data to langtrace
litellm.callbacks = ["langtrace"]

# openai call
response = litellm.completion(
  model="{{openai_large}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["langtrace"]
```

2. 把 litellm 指向你的 collector

```shell
LITELLM_OTEL_V2=true
OTEL_ENDPOINT="http://otel-collector:4318"
```

3. 配置 collector

`otel-collector-config.yaml`，并把 `LANGTRACE_API_KEY` 设置到 collector 的环境中：

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
exporters:
  otlphttp/langtrace:
    encoding: json
    compression: none
    traces_endpoint: https://app.langtrace.ai/api/trace
    headers:
      x-api-key: ${env:LANGTRACE_API_KEY}
      Content-Type: application/json
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlphttp/langtrace]
```

4. 启动 LiteLLM 代理服务器

```bash
litellm --config /path/to/config.yaml
```

5. 测试一下！

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_large}}",
  "messages": [
    {
      "role": "user",
      "content": "Hey, how are you?"
    }
  ]
}'
```

</TabItem>
</Tabs>

## Langtrace 会渲染什么

打开 Langtrace UI；span 会经过你的 collector，在规范的 `gen_ai.*` 键之外同时携带 `langtrace.*` 与 `llm.*` 键。

`langtrace` 映射器会添加：提供商对应的 `langtrace.service.name`、请求与响应标识符（`llm.model`、`gen_ai.response.model`、`gen_ai.response_id`、`gen_ai.system_fingerprint`）、请求参数（`llm.temperature`、`top_p`、`top_k`、`max_tokens`、`frequency_penalty`、`presence_penalty`）、`llm.stream` 标志、`llm.token.counts.*` 的用量拆分，以及开启内容捕获时的 `llm.prompts` / `llm.completions`。完整属性表见 [Span 属性](./opentelemetry_v2#seeing-your-traces)。

![LiteLLM trace in Langtrace](/img/observability/otel_v2_langtrace.png)

## OpenTelemetry 完整参考

本页只覆盖 Langtrace 专属的配置。span 属性、提示词与响应捕获、指标、分布式追踪，以及哪些路由会被追踪，请参见 [OpenTelemetry v2 指南](./opentelemetry_v2)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
