---
title: "LiteLLM Python SDK 的 Pydantic Logfire 追踪"
sidebar_label: "Logfire"
description: "通过 logfire 回调把 LiteLLM Python SDK 的追踪记录发送到 Pydantic Logfire，查看每次调用的质量、成本与延迟生产追踪。"
---

import Image from '@theme/IdealImage';

# Logfire

Logfire 是面向 LLM 应用的开源可观测性与分析平台，
提供详尽的生产环境追踪记录，以及对质量、成本与延迟的细粒度视图。

<Image img={require('../../img/logfire.png')} />

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
:::

## 前置要求

使用本集成前，请确保已安装以下软件包

```shell
uv add litellm

uv add opentelemetry-api==1.25.0
uv add opentelemetry-sdk==1.25.0
uv add opentelemetry-exporter-otlp==1.25.0
```

## 快速开始

从 [Logfire](https://logfire.pydantic.dev/) 获取你的 Logfire token

```python
litellm.callbacks = ["logfire"]
```

```python
# uv add logfire
import litellm
import os

# from https://logfire.pydantic.dev/
os.environ["LOGFIRE_TOKEN"] = ""

# Optionally customize the base url
# from https://logfire.pydantic.dev/
os.environ["LOGFIRE_BASE_URL"] = ""

# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set logfire as a callback, litellm will send the data to logfire
litellm.success_callback = ["logfire"]

# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
