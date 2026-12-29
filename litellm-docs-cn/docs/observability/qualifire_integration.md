---
title: "LiteLLM AI 网关的 Qualifire 日志记录"
sidebar_label: "Qualifire"
description: "从 Python SDK 或 AI 网关把 LiteLLM 调用发送到 Qualifire 做评估与可观测性，包含环境变量配置与记录内容的说明。"
---

import Image from '@theme/IdealImage';

# Qualifire

[Qualifire](https://qualifire.ai/) 为生产级 AI 应用提供实时的智能体评估、防护栏（guardrails）与可观测性能力。

**核心特性**：

- **评估**——系统性评估 AI 行为，检测幻觉、越狱、策略违规及其他漏洞
- **防护栏**——实时干预，防范品牌受损、数据泄露与合规违规等风险
- **可观测性**——为 RAG 管道、聊天机器人与 AI 智能体提供完整的追踪与日志
- **提示词管理**——集中管理提示词，支持版本控制与无代码工作室

:::tip

在找 Qualifire 防护栏？请查看 [Qualifire 防护栏集成](../proxy/guardrails/qualifire.md)，了解实时内容审核、提示注入检测、PII 检查等更多能力。

:::

## 前置要求

1. 在 [Qualifire](https://app.qualifire.ai/) 注册账号
2. 在 Qualifire 仪表板中获取你的 API 密钥与 webhook URL

```bash
uv add litellm
```

## 快速开始

只需 2 行代码，即可通过 Qualifire **跨所有提供商**即时记录你的响应。

```python
litellm.callbacks = ["qualifire_eval"]
```

```python
import litellm
import os

# Set Qualifire credentials
os.environ["QUALIFIRE_API_KEY"] = "your-qualifire-api-key"
os.environ["QUALIFIRE_WEBHOOK_URL"] = "https://your-qualifire-webhook-url"

# LLM API Keys
os.environ['OPENAI_API_KEY'] = "your-openai-api-key"

# Set qualifire_eval as a callback & LiteLLM will send the data to Qualifire
litellm.callbacks = ["qualifire_eval"]

# OpenAI call
response = litellm.completion(
  model="{{openai_large}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

## 在 LiteLLM 代理中使用

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["qualifire_eval"]

general_settings:
  master_key: "sk-<your-litellm-master-key>"

environment_variables:
  QUALIFIRE_API_KEY: "your-qualifire-api-key"
  QUALIFIRE_WEBHOOK_URL: "https://app.qualifire.ai/api/v1/webhooks/evaluations"
```

2. 启动代理

```bash
litellm --config config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{ "model": "{{openai_large}}", "messages": [{"role": "user", "content": "Hi 👋 - i'm openai"}]}'
```

## 环境变量

| 变量                    | 说明                                                 |
| ----------------------- | ------------------------------------------------------ |
| `QUALIFIRE_API_KEY`     | 用于认证的 Qualifire API 密钥                           |
| `QUALIFIRE_WEBHOOK_URL` | 仪表板中的 Qualifire webhook 端点 URL                  |

## 会记录哪些内容

每次 LLM API 调用成功后，[LiteLLM 标准日志负载](https://docs.litellm.ai/docs/proxy/logging_spec)都会发送到你的 Qualifire 端点。

其中包括：

- 请求消息与参数
- 响应内容与元数据
- Token 用量统计
- 延迟指标
- 模型信息
- 成本数据

数据进入 Qualifire 之后，你可以：

- 运行评估，检测幻觉、毒性与策略违规
- 配置防护栏，实时拦截或修改响应
- 查看横跨整条 AI 管道的追踪记录
- 随时间追踪性能与质量指标
