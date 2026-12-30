---
title: "LiteLLM 的 Levo 追踪：Python SDK 与网关"
sidebar_label: "Levo"
description: "通过 OpenTelemetry 把 LiteLLM 追踪记录从 Python SDK 或 AI 网关发送到 Levo，用于 API 与 LLM 安全测试，需配置 collector URL 与密钥。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Levo

API 与 LLM 安全测试及可观测性平台，官网 [levo.ai](https://levo.ai/)。

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

```shell
uv add litellm
```

除了 API 密钥之外，你还需要一个 Levo collector URL。如果你没有，请联系 Levo 支持。

## 快速开始

<Tabs>
<TabItem value="python" label="SDK">

```python
import litellm
import os

os.environ["LITELLM_OTEL_V2"] = "true"
os.environ["LEVOAI_API_KEY"] = ""
os.environ["LEVOAI_ORG_ID"] = ""
os.environ["LEVOAI_WORKSPACE_ID"] = ""
os.environ["LEVOAI_COLLECTOR_URL"] = ""
# LLM API Keys
os.environ["OPENAI_API_KEY"] = ""

# set levo as a callback, litellm will send the data to levo
litellm.callbacks = ["levo"]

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
  callbacks: ["levo"]
```

2. 设置你的凭据

```shell
LITELLM_OTEL_V2=true
LEVOAI_API_KEY="your-api-key"
LEVOAI_ORG_ID="your-org-id"
LEVOAI_WORKSPACE_ID="your-workspace-id"
LEVOAI_COLLECTOR_URL="your-levo-collector-url"   # contact Levo support for this
```

3. 启动 LiteLLM 代理服务器

```bash
litellm --config /path/to/config.yaml
```

4. 测试一下！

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

## Levo 会展示什么

打开 Levo 仪表板。Levo 不会附加供应商映射器，因此 span 会以规范的 `gen_ai.*` 架构到达；完整的键列表见 [Span 属性](./opentelemetry_v2#span-attributes)。

该预设会把 span 路由到 `LEVOAI_COLLECTOR_URL`，并携带 `Authorization: Bearer $LEVOAI_API_KEY`，以及由 `LEVOAI_ORG_ID` 与 `LEVOAI_WORKSPACE_ID` 构造出的 `x-levo-organization-id` 和 `x-levo-workspace-id` 请求头。

## 配置

| 变量 | 是否必填 | 说明 |
|---|---|---|
| `LEVOAI_API_KEY` | 是 | |
| `LEVOAI_ORG_ID` | 是 | |
| `LEVOAI_WORKSPACE_ID` | 是 | |
| `LEVOAI_COLLECTOR_URL` | 是 | 按原样使用，不做任何路径处理，请提供 Levo 给你的准确 URL |

这四个变量都会在启动时校验；缺少任何一个都会抛出错误。若想给 span 打上环境标签，设置 `OTEL_ENVIRONMENT_NAME`，它会为每个 span 打上 `deployment.environment`。

## OpenTelemetry 完整参考

本页只覆盖 Levo 专属的配置。span 属性、提示词与响应捕获、指标、分布式追踪，以及哪些路由会被追踪，请参见 [OpenTelemetry v2 指南](./opentelemetry_v2)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
