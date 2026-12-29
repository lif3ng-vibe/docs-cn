---
title: "Weights & Biases 记录 LiteLLM Python SDK 日志"
sidebar_label: "Weights & Biases"
description: "安装 wandb 并设置密钥后，通过 wandb 回调把 LiteLLM Python SDK 跨所有提供商的响应记录到 Weights & Biases。"
---

import Image from '@theme/IdealImage';

# Weights & Biases


:::tip

本集成由社区维护。如遇 bug，请到 https://github.com/BerriAI/litellm 提 issue

:::


Weights & Biases 帮助 AI 开发者更快构建更好的模型 https://wandb.ai

<Image img={require('../../img/wandb.png')} />

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
::: 

## 前置要求
使用本集成前，请确保已运行 `uv add wandb`
```shell
uv add wandb litellm
```

## 快速开始
只需 2 行代码，即可通过 Weights & Biases **跨所有提供商**即时记录你的响应

```python
litellm.success_callback = ["wandb"]
```
```python
# uv add wandb 
import litellm
import os

os.environ["WANDB_API_KEY"] = ""
# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set wandb as a callback, litellm will send the data to Weights & Biases
litellm.success_callback = ["wandb"] 
 
# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

## 支持与创始人交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️ ishaan@berri.ai / krrish@berri.ai
