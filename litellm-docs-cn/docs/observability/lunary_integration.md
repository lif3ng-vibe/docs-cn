---
title: "Lunary 追踪接入 LiteLLM：Python SDK 与网关"
sidebar_label: "Lunary"
description: "把 LiteLLM 的调用从 Python SDK 或 AI 网关发送到 Lunary，并在 Lunary 中追踪 LangChain ChatLiteLLM、提示词模板与自定义链。"
---

import Image from '@theme/IdealImage';

# Lunary

[Lunary](https://lunary.ai/) 是一个开源平台，提供[可观测性](https://lunary.ai/docs/features/observe)、[提示词管理](https://lunary.ai/docs/features/prompts)与[分析](https://lunary.ai/docs/features/observe#analytics)能力，帮助团队管理并改进 LLM 聊天机器人。

你可以随时通过[邮件](mailto:hello@lunary.ai)联系我们，或直接[预约演示](https://lunary.ai/schedule)。

<video controls width='900' >
  <source src='https://lunary.ai/videos/demo-annotated.mp4'/>
</video>


## 在 LiteLLM Python SDK 中使用
### 前置要求

```shell
uv add litellm lunary
```

### 快速开始

首先，在 [Lunary 仪表板](https://app.lunary.ai/)上获取你的 Lunary 公钥。

只需 2 行代码，即可用 Lunary 立刻把你的响应记录到**所有提供商**：

```python
litellm.success_callback = ["lunary"]
litellm.failure_callback = ["lunary"]
```

完整代码：
```python
from litellm import completion

os.environ["LUNARY_PUBLIC_KEY"] = "your-lunary-public-key" # from https://app.lunary.ai/)
os.environ["OPENAI_API_KEY"] = ""

litellm.success_callback = ["lunary"]
litellm.failure_callback = ["lunary"]

response = completion(
  model="{{openai_large}}",
  messages=[{"role": "user", "content": "Hi there 👋"}],
  user="ishaan_litellm"
)
```

### 与 LangChain ChatLiteLLM 搭配使用
```python
import os
from langchain.chat_models import ChatLiteLLM
from langchain.schema import HumanMessage
import litellm

os.environ["LUNARY_PUBLIC_KEY"] = "" # from https://app.lunary.ai/settings
os.environ['OPENAI_API_KEY']="sk-..."

litellm.success_callback = ["lunary"] 
litellm.failure_callback = ["lunary"] 

chat = ChatLiteLLM(
  model="{{openai_large}}"
)
messages = [
    HumanMessage(
        content="what model are you"
    )
]
chat(messages)
```


### 与提示词模板搭配使用

你可以用 Lunary 管理[提示词模板](https://lunary.ai/docs/features/prompts)，并通过 LiteLLM 在所有 LLM 提供商上使用它们。

```python
from litellm import completion
import lunary

template = lunary.render_template("template-slug", {
  "name": "John", # Inject variables
})

litellm.success_callback = ["lunary"]

result = completion(**template)
```

### 与自定义链搭配使用
你可以把 LLM 调用包进自定义链（custom chain）中，从而以追踪记录的形式查看它们。

```python
import litellm
from litellm import completion
import lunary

litellm.success_callback = ["lunary"]
litellm.failure_callback = ["lunary"]

@lunary.chain("My custom chain name")
def my_chain(chain_input):
  chain_run_id = lunary.run_manager.current_run_id
  response = completion(
    model="{{openai_large}}", 
    messages=[{"role": "user", "content": "Say 1"}],
    metadata={"parent_run_id": chain_run_id},
  )

  response = completion(
    model="{{openai_large}}", 
    messages=[{"role": "user", "content": "Say 2"}],
    metadata={"parent_run_id": chain_run_id},
  )
  chain_output = response.choices[0].message
  return chain_output

my_chain("Chain input")
```

<Image img={require('../../img/lunary-trace.png')} />

## 在 LiteLLM 代理服务器中使用
### 第 1 步：安装依赖并设置环境变量 
安装依赖
```shell
uv add litellm lunary
```

从 https://app.lunary.ai/settings 获取你的 Lunary 公钥
```shell
export LUNARY_PUBLIC_KEY="<your-public-key>"
```

### 第 2 步：创建 `config.yaml` 并设置 `lunary` 回调

```yaml
model_list:
  - model_name: "*"
    litellm_params:
      model: "*"
litellm_settings:
  success_callback: ["lunary"]
  failure_callback: ["lunary"]
```

### 第 3 步：启动 LiteLLM 代理
```shell
litellm --config config.yaml
```

### 第 4 步：发起请求

```shell
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-d '{
    "model": "{{openai_large}}",
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful math tutor. Guide the user through the solution step by step."
      },
      {
        "role": "user",
        "content": "how can I solve 8x + 7 = -23"
      }
    ]
}'
```

你可以在[这一页](https://docs.litellm.ai/docs/proxy/user_keys)了解向 LiteLLM 代理发起请求的更多方式。


## 支持与交流

- [预约演示 👋](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)
- [社区 Discord 💭](https://discord.gg/wuPM9dRgDw)
- 我们的邮箱 ✉️：ishaan@berri.ai / krrish@berri.ai
