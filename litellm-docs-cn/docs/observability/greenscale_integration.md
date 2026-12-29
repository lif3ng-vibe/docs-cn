---
title: "Greenscale 记录 LiteLLM 日志：GenAI 花费"
sidebar_label: "Greenscale"
description: "通过 greenscale 回调把 LiteLLM Python SDK 的调用记录到 Greenscale，追踪 GenAI 花费，并附带项目、应用与客户元数据标记。"
---

# Greenscale


:::tip

本页面由社区维护，如果你遇到 bug，请提一个 issue
https://github.com/BerriAI/litellm

:::


[Greenscale](https://greenscale.ai/) 是一个面向 LLM 应用的生产环境监控平台，为你提供对 GenAI 花费与合规用量的细粒度洞察。Greenscale 只采集元数据，以最大限度降低个人身份信息（PII）的暴露风险。

## 入门

使用 Greenscale 记录横跨所有 LLM 提供商的请求。

LiteLLM 提供 `callbacks`，让你可以轻松地根据响应状态记录数据。

## 使用回调

首先，发邮件到 `hello@greenscale.ai` 获取 API_KEY。

只需 1 行代码，即可通过 Greenscale 立即记录**横跨所有提供商**的响应：

```python
litellm.success_callback = ["greenscale"]
```

### 完整代码

```python
from litellm import completion

## set env variables
os.environ['GREENSCALE_API_KEY'] = 'your-greenscale-api-key'
os.environ['GREENSCALE_ENDPOINT'] = 'greenscale-endpoint'
os.environ["OPENAI_API_KEY"]= ""

# set callback
litellm.success_callback = ["greenscale"]

#openai call
response = completion(
  model="{{openai_small}}",
  messages=[{"role": "user", "content": "Hi 👋 - i'm openai"}],
  metadata={
    "greenscale_project": "acme-project",
    "greenscale_application": "acme-application"
  }
)
```

## 在 metadata 中附加更多信息

你可以使用 completion 调用中的 `metadata` 字段并加上 `greenscale_` 前缀，向 Greenscale 发送任意附加信息。这对于发送关于请求本身的元数据很有用，例如项目与应用名称、customer_id、环境，或任何其他你想用来追踪用量的信息。`greenscale_project` 与 `greenscale_application` 是必填字段。

```python
#openai call with additional metadata
response = completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ],
  metadata={
    "greenscale_project": "acme-project",
    "greenscale_application": "acme-application",
    "greenscale_customer_id": "customer-123"
  }
)
```

## 支持与 Greenscale 团队交流

- [预约演示 👋](https://calendly.com/nandesh/greenscale)
- [官网 💻](https://greenscale.ai)
- 我们的邮箱 ✉️ `hello@greenscale.ai`
