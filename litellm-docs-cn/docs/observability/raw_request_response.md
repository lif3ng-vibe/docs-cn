---
title: "在 LiteLLM 中记录原始 LLM 请求与响应"
sidebar_label: "原始请求/响应日志"
description: "在 Langfuse、OpenTelemetry 等日志工具中查看 LiteLLM 发给每个提供商的原始请求，并返回原始 OpenAI 响应头。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 原始请求/响应日志


## 日志记录
在你的日志提供商（OTEL/Langfuse 等）中查看 LiteLLM 发出的原始请求/响应。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
# uv add langfuse 
import litellm
import os

# log raw request/response
litellm.log_raw_request_response = True

# from https://cloud.langfuse.com/
os.environ["LANGFUSE_PUBLIC_KEY"] = ""
os.environ["LANGFUSE_SECRET_KEY"] = ""
# Optional, defaults to https://cloud.langfuse.com
os.environ["LANGFUSE_HOST"] # optional

# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set langfuse as a callback, litellm will send the data to langfuse
litellm.success_callback = ["langfuse"] 
 
# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```


</TabItem>
<TabItem value="proxy" label="PROXY">


```yaml
litellm_settings:
  log_raw_request_response: True
```


</TabItem>
</Tabs>

**预期日志效果**

<Image img={require('../../img/raw_request_log.png')}/>


## 返回原始响应头 

返回 LLM 提供商的原始响应头。

目前仅支持 openai。 

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import litellm
import os

litellm.return_response_headers = True

## set ENV variables
os.environ["OPENAI_API_KEY"] = "your-api-key"

response = litellm.completion(
  model="{{openai_small}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}]
)

print(response._hidden_params)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}
      api_key: os.environ/GROQ_API_KEY

litellm_settings:
  return_response_headers: true
```

2. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "{{openai_small}}",
    "messages": [
        { "role": "system", "content": "Use your tools smartly"},
        { "role": "user", "content": "What time is it now? Use your tool"}
    ]
}'
```
</TabItem>
</Tabs>


**预期响应效果**

<Image img={require('../../img/raw_response_headers.png')}/>
