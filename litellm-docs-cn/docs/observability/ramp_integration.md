---
title: "LiteLLM 的 Ramp 花费追踪：配置"
sidebar_label: "Ramp"
description: "把 LiteLLM 的 AI 用量与成本从 Python SDK 或 AI 网关发送到 Ramp 做花费追踪，记录 Token 数、模型成本与元数据。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Ramp

将 AI 用量与成本数据发送到 Ramp，实现自动化的花费追踪。

[Ramp](https://ramp.com/) 是一个财务自动化平台，帮助企业打理开支、企业卡与供应商付款。通过 Ramp 回调集成，你在 LiteLLM 上的 AI 用量——包括 Token 计数、模型成本与请求元数据——会自动发送到 Ramp，实时呈现花费情况。

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

1. 登录 [Ramp](https://app.ramp.com/)，在搜索栏中搜索 **“LiteLLM”**，点击搜索结果中的 **LiteLLM** 集成。

> **注意**：只有企业所有者和管理员才能访问并配置集成。

2. 在 LiteLLM 集成页面，点击右上角的 **Connect** 按钮。

3. 在 Connect LiteLLM 抽屉中，点击 **Generate API Key** 创建一个 API 密钥。

> **重要**：请立即复制该 API 密钥，因为它不会再次显示。如果丢失了，可以在集成设置中吊销现有密钥并重新生成。

```shell
pip install litellm
```

## 快速开始

设置你的 `RAMP_API_KEY`，并把 `"ramp"` 加入回调列表，即可开始把 LLM 用量记录到 Ramp。

<Tabs>
<TabItem value="python" label="SDK">

```python
litellm.callbacks = ["ramp"]
```

```python
import litellm
import os

# Ramp API Key
os.environ["RAMP_API_KEY"] = "your-ramp-api-key"

# LLM API Keys
os.environ['OPENAI_API_KEY'] = ""

# Set ramp as a callback
litellm.callbacks = ["ramp"]

# OpenAI call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi - I'm testing Ramp integration"}
  ]
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["ramp"]

environment_variables:
  RAMP_API_KEY: os.environ/RAMP_API_KEY
```

2. 启动 LiteLLM 代理服务器

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -L -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_small}}",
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

## 会记录哪些数据

LLM API 调用成功后，LiteLLM 会把[标准日志负载](https://docs.litellm.ai/docs/proxy/logging_spec)发送到 Ramp，其中包括：

- **请求详情**：模型、消息、参数
- **响应详情**：补全文本、Token 用量、延迟
- **元数据**：用户 ID、自定义元数据、时间戳
- **成本追踪**：基于 Token 用量计算的响应成本

## 认证

把 `RAMP_API_KEY` 环境变量设置为你的 Ramp API 密钥。

| 环境变量 | 说明 |
|---|---|
| `RAMP_API_KEY` | 你的 Ramp API 密钥（必填） |

## 支持与创始人交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的电话 📞 +1 (770) 8783-106 / ‭+1 (412) 618-6238‬
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
