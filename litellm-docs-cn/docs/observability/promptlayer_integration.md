---
title: "LiteLLM Python SDK 的 PromptLayer 日志"
sidebar_label: "PromptLayer"
description: "用 promptlayer 回调与元数据，把 LiteLLM Python SDK 跨 OpenAI、Azure、Anthropic 及其他提供商的请求记录到 PromptLayer。"
---

import Image from '@theme/IdealImage';

# PromptLayer


:::tip

本项目由社区维护，如果你遇到了 bug，请在下方仓库提交 issue
https://github.com/BerriAI/litellm

:::


Promptlayer 是一个面向提示词工程师的平台。记录 OpenAI 请求、搜索使用历史、追踪性能，并以可视化方式管理提示词模板。

<Image img={require('../../img/promptlayer.png')} />

## 用 PromptLayer 跨所有 LLM 提供商（OpenAI、Azure、Anthropic、Cohere、Replicate、PaLM）记录请求

liteLLM 提供 `callbacks`，让你可以根据响应状态轻松记录数据。

### 使用回调

从 https://promptlayer.com/ 获取你的 PromptLayer API 密钥

只需 2 行代码，即可用 promptlayer 立刻把你的响应记录到**所有提供商**：

```python
litellm.success_callback = ["promptlayer"]

```

完整代码

```python
from litellm import completion

## set env variables
os.environ["PROMPTLAYER_API_KEY"] = "your-promptlayer-key"

os.environ["OPENAI_API_KEY"], os.environ["COHERE_API_KEY"] = "", ""

# set callbacks
litellm.success_callback = ["promptlayer"]

#openai call
response = completion(model="{{openai_small}}", messages=[{"role": "user", "content": "Hi 👋 - i'm openai"}])

#cohere call
response = completion(model="command-nightly", messages=[{"role": "user", "content": "Hi 👋 - i'm cohere"}])
```

### 记录元数据 

你也可以把补全调用的元数据记录到 Promptlayer。

你可以通过 metadata 参数为补全调用添加元数据：
```python 
completion(model,messages, metadata={"model": "ai21"})
```

**完整代码**
```python
from litellm import completion

## set env variables
os.environ["PROMPTLAYER_API_KEY"] = "your-promptlayer-key"

os.environ["OPENAI_API_KEY"], os.environ["COHERE_API_KEY"] = "", ""

# set callbacks
litellm.success_callback = ["promptlayer"]

#openai call - log llm provider is openai
response = completion(model="{{openai_small}}", messages=[{"role": "user", "content": "Hi 👋 - i'm openai"}], metadata={"provider": "openai"})

#cohere call - log llm provider is cohere
response = completion(model="command-nightly", messages=[{"role": "user", "content": "Hi 👋 - i'm cohere"}], metadata={"provider": "cohere"})
```

感谢来自 [Vim-GPT](https://github.com/nsbradford/VimGPT) 的 [Nick Bradford](https://github.com/nsbradford) 提出这一建议。 

## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
