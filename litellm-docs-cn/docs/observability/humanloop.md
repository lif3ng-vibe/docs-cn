---
title: "LiteLLM 的 Humanloop 提示词管理"
sidebar_label: "Humanloop"
description: "在 LiteLLM 中使用 Humanloop 提示词：从 Python SDK 或 AI 网关按 prompt_id 调用托管提示词并传入变量，并选择在哪里指定模型。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Humanloop

[Humanloop](https://humanloop.com/docs/v5/getting-started/overview) 帮助产品团队借助一流的评估、提示词管理与可观测性工具，基于 LLM 构建健壮的 AI 功能。


## 入门

使用 Humanloop 管理横跨所有 LiteLLM 提供商的提示词。



<Tabs>

<TabItem value="sdk" label="SDK">

```python
import os 
import litellm

os.environ["HUMANLOOP_API_KEY"] = "" # [OPTIONAL] set here or in `.completion`

litellm.set_verbose = True # see raw request to provider

resp = litellm.completion(
    model="humanloop/{{openai_small}}",
    prompt_id="test-chat-prompt",
    prompt_variables={"user_message": "this is used"}, # [OPTIONAL]
    messages=[{"role": "user", "content": "<IGNORED>"}],
    # humanloop_api_key="..." ## alternative to setting env var
)
```



</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: humanloop/{{openai_small}}
      prompt_id: "<humanloop_prompt_id>"
      api_key: os.environ/OPENAI_API_KEY
```

2. 启动代理服务器

```bash
litellm --config config.yaml --detailed_debug
```

3. 测试一下！

<Tabs>
<TabItem value="curl" label="CURL">

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "{{openai_small}}",
    "messages": [
        {
            "role": "user",
            "content": "THIS WILL BE IGNORED"
        }
    ],
    "prompt_variables": {
        "key": "this is used"
    }
}'
```
</TabItem>
<TabItem value="OpenAI Python SDK" label="OpenAI Python SDK">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(
    model="{{openai_small}}",
    messages = [
        {
            "role": "user",
            "content": "this is a test request, write a short poem"
        }
    ],
    extra_body={
        "prompt_variables": { # [OPTIONAL]
            "key": "this is used"
        }
    }
)

print(response)
```

</TabItem>
</Tabs>

</TabItem>
</Tabs>


**预期日志：**

```
POST Request Sent from LiteLLM:
curl -X POST \
https://api.openai.com/v1/ \
-d '{'model': '{{openai_small}}', 'messages': <YOUR HUMANLOOP PROMPT TEMPLATE>}'
```

## 如何设置模型 


## 如何设置模型 

### 在 LiteLLM 侧设置模型 

你可以使用 `humanloop/<litellm_model_name>`

<Tabs>
<TabItem value="sdk" label="SDK">

```python
litellm.completion(
    model="humanloop/{{openai_small}}", # or `humanloop/anthropic/{{anthropic}}`
    # ...
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: humanloop/{{openai_small}} # OR humanloop/anthropic/{{anthropic}}
      prompt_id: <humanloop_prompt_id>
      api_key: os.environ/OPENAI_API_KEY
```

</TabItem>
</Tabs>

### 在 Humanloop 侧设置模型

LiteLLM 会调用 humanloop 的 `https://api.humanloop.com/v5/prompts/<your-prompt-id>` 端点来获取提示词模板。

这同时会返回 Humanloop 上为该模板设置的模型。

```bash
{
  "template": [
    {
      ... # your prompt template
    }
  ],
  "model": "{{openai_small}}" # your template model
}
```
