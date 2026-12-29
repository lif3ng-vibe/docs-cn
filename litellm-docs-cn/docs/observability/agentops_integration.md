---
title: "LiteLLM AI 网关的 AgentOps 追踪"
sidebar_label: "AgentOps"
description: "通过 OpenTelemetry v2 与 config.yaml 回调，把 LiteLLM 追踪记录从 Python SDK 或 AI 网关发送到 AgentOps，以及 AgentOps 接收的 gen_ai span。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# AgentOps

面向 AI 智能体的可观测性与开发者工具平台，官网 [agentops.ai](https://www.agentops.ai/)。

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

```shell
uv add litellm
```

## 快速开始

<Tabs>
<TabItem value="python" label="SDK">

```python
import litellm
import os

os.environ["LITELLM_OTEL_V2"] = "true"
os.environ["AGENTOPS_API_KEY"] = ""
# LLM API Keys
os.environ["OPENAI_API_KEY"] = ""

# set agentops as a callback, litellm will send the data to agentops
litellm.callbacks = ["agentops"]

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
  callbacks: ["agentops"]
```

2. 设置你的凭据

```shell
LITELLM_OTEL_V2=true
AGENTOPS_API_KEY="your-api-key"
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

## AgentOps 会展示什么

打开 AgentOps 仪表板即可查看。AgentOps 不会附加供应商映射器，因此 span 会以规范的 `gen_ai.*` 架构到达；完整的键列表见 [Span 属性](./opentelemetry_v2#span-attributes)。

该预设会在追踪记录上打三个资源级标签：取自 `AGENTOPS_SERVICE_NAME` 的 `service.name`、固定的 `telemetry.sdk.name`（值为 `agentops`），以及在你设置了 `AGENTOPS_ENVIRONMENT` 时取自该变量的 `deployment.environment`。AgentOps 依据认证令牌中编码的项目来路由追踪记录，所以项目名不会作为资源属性出现。

![LiteLLM trace in AgentOps](/img/observability/otel_v2_agentops.png)

## 配置

| 变量 | 是否必填 | 说明 |
|---|---|---|
| `AGENTOPS_API_KEY` | 是 | 会兑换成一个短期有效的 JWT |
| `AGENTOPS_SERVICE_NAME` | 否 | 默认为 `agentops` |
| `AGENTOPS_ENVIRONMENT` | 否 | 无默认值；只有你设置了它才会打上 `deployment.environment` |

追踪数据会发送到 `https://otlp.agentops.ai/v1/traces`。

## 值得了解

AgentOps 的认证令牌是在首次导出 span 时才生成的，而不是在启动时生成，因此第一次导出看起来可能稍有延迟。该现象每个进程只发生一次，属于预期行为；令牌随后会为进程生命周期缓存。

如果你想在 AgentOps UI 中区分不同环境，请设置 `AGENTOPS_SERVICE_NAME` 与 `AGENTOPS_ENVIRONMENT`。

## OpenTelemetry 完整参考

本页只覆盖 AgentOps 专属的配置。span 属性、提示词与响应捕获、指标、分布式追踪，以及哪些路由会被追踪，请参见 [OpenTelemetry v2 指南](./opentelemetry_v2)。

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
