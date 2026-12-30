---
keywords: [google grounding, vertex ai]
title: "LiteLLM 搭配 Vertex AI Gemini API"
sidebar_label: "Gemini Enterprise Agent Platform"
description: "通过 `vertex_ai/` 前缀经 LiteLLM 调用 Gemini Enterprise Agent Platform（原 Vertex AI）上的 Gemini：GCP 认证、函数调用、thinking、缓存。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# VertexAI [Gemini]

Gemini Enterprise Agent Platform（原 Vertex AI）是 Google Cloud 旗下用于生成式 AI 的全托管平台；LiteLLM 通过 `vertex_ai/` 前缀与你的 GCP 凭据，在 Python SDK 或 AI 网关中调用其上的 Gemini。

## 概览

| 属性 | 说明 |
|-------|-------|
| 描述 | Vertex AI 在 2026 年由 Google 更名为 Gemini Enterprise Agent Platform，是 Google Cloud 旗下用于构建和使用生成式 AI 的全托管平台。 |
| LiteLLM 中的提供商路由 | `vertex_ai/` |
| 提供商文档链接 | [Gemini Enterprise Agent Platform（原 Vertex AI）↗](https://cloud.google.com/products/gemini-enterprise-agent-platform) |
| Base URL | 1. 区域端点<br/>`https://{vertex_location}-aiplatform.googleapis.com/`<br/>2. 全球端点（可用范围有限）<br/>`https://aiplatform.googleapis.com/`|
| 支持的操作 | [`/chat/completions`](#使用示例), `/completions`, [`/embeddings`](#嵌入模型), [`/audio/speech`](/docs/providers/vertex_speech), [`/audio/transcriptions`](/docs/providers/vertex_transcription), [`/fine_tuning`](#微调-api), [`/batches`](/docs/providers/vertex_batch), [`/files`](/docs/providers/vertex_batch), `/images`, [`/rerank`](#rerank-api), [`/decisions`, `/systemone`](https://docs.litellm.ai/docs/interactions#vertex-ai) |
| 错误指南 | [429 RESOURCE_EXHAUSTED](https://docs.litellm.ai/docs/errors/vertex-ai/resource-exhausted), [403 PERMISSION_DENIED 与认证](https://docs.litellm.ai/docs/errors/vertex-ai/permission-denied), [400 INVALID_ARGUMENT](https://docs.litellm.ai/docs/errors/vertex-ai/invalid-argument), [404 NOT_FOUND](https://docs.litellm.ai/docs/errors/vertex-ai/not-found) |

:::info[Vertex AI 现已更名为 Gemini Enterprise Agent Platform]
Google 在 2026 年把 Vertex AI 更名为 Gemini Enterprise Agent Platform（简称 Agent Platform）。这次更名只涉及品牌：API 主机名（`{vertex_location}-aiplatform.googleapis.com`）、模型 ID、GCP 认证以及请求与响应结构都保持不变，因此 LiteLLM 继续以 `vertex_ai/` 作为提供商路由。你的 `model_list`、凭据、路由和成本追踪（cost tracking）都不需要任何改动。Google 的[更名对照表](https://docs.cloud.google.com/gemini-enterprise-agent-platform/vertex-ai-name-changes)把每个旧产品名映射到了对应的新名称。
:::

:::tip[Vertex AI 与 Gemini API 的区别]
| 模型格式 | 提供商 | 所需认证 |
|-------------|----------|---------------|
| `vertex_ai/gemini-2.0-flash` | Vertex AI | GCP 凭据 + 项目 |
| `gemini-2.0-flash`（无前缀） | Vertex AI | GCP 凭据 + 项目 |
| `gemini/gemini-2.0-flash` | Gemini API | `GEMINI_API_KEY`（简单 API 密钥） |

**如果你只想像 OpenAI 那样直接用一个 API 密钥**，改用 `gemini/` 前缀即可。参见 [Gemini - Google AI Studio](./gemini.md)。

不带前缀的模型默认走 Vertex AI，需要 GCP 认证。
:::

<br />
<br />

<a target="_blank" href="https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/liteLLM_VertextAI_Example.ipynb">
  <img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open In Colab"/>
</a>

## `vertex_ai/` 路由

`vertex_ai/` 路由使用 [Vertex AI 的 REST API](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/models/inference#syntax)。

```python
from litellm import completion
import json 

## GET CREDENTIALS 
## RUN ## 
# !gcloud auth application-default login - run this to add vertex credentials to your env
## OR ## 
file_path = 'path/to/vertex_ai_service_account.json'

# Load the JSON file
with open(file_path, 'r') as file:
    vertex_credentials = json.load(file)

# Convert to JSON string
vertex_credentials_json = json.dumps(vertex_credentials)

## COMPLETION CALL 
response = completion(
  model="vertex_ai/{{gemini_pro}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}],
  vertex_credentials=vertex_credentials_json
)
```

### **系统消息**

```python
from litellm import completion
import json 

## GET CREDENTIALS 
file_path = 'path/to/vertex_ai_service_account.json'

# Load the JSON file
with open(file_path, 'r') as file:
    vertex_credentials = json.load(file)

# Convert to JSON string
vertex_credentials_json = json.dumps(vertex_credentials)


response = completion(
  model="vertex_ai/{{gemini_pro}}",
  messages=[{"content": "You are a good bot.","role": "system"}, {"content": "Hello, how are you?","role": "user"}], 
  vertex_credentials=vertex_credentials_json
)
```

### **函数调用**

使用 `tool_choice="required"` 可以强制 Gemini 发起工具调用。

```python
from litellm import completion
import json 

## GET CREDENTIALS 
file_path = 'path/to/vertex_ai_service_account.json'

# Load the JSON file
with open(file_path, 'r') as file:
    vertex_credentials = json.load(file)

# Convert to JSON string
vertex_credentials_json = json.dumps(vertex_credentials)


messages = [
    {
        "role": "system",
        "content": "Your name is Litellm Bot, you are a helpful assistant",
    },
    # User asks for their name and weather in San Francisco
    {
        "role": "user",
        "content": "Hello, what is your name and can you tell me the weather?",
    },
]

tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Get the current weather in a given location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "The city and state, e.g. San Francisco, CA",
                    }
                },
                "required": ["location"],
            },
        },
    }
]

data = {
    "model": "vertex_ai/{{gemini_pro}}",
    "messages": messages,
    "tools": tools,
    "tool_choice": "required",
    "vertex_credentials": vertex_credentials_json
}

## COMPLETION CALL 
print(completion(**data))
```

### **JSON Schema**

LiteLLM 支持为 Vertex AI 上的 Gemini 模型（例如 `{{gemini_pro}}`）传入 `response_schema` 参数 <SinceVersion v="1.40.1" />。对于原生不支持这一能力的模型，LiteLLM 会把 schema 以一段由用户控制的提示词附加到消息列表里。

**响应 Schema**
<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 
import json 

## SETUP ENVIRONMENT
# !gcloud auth application-default login - run this to add vertex credentials to your env

messages = [
    {
        "role": "user",
        "content": "List 5 popular cookie recipes."
    }
]

response_schema = {
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }


completion(
    model="vertex_ai/{{gemini_pro}}", 
    messages=messages, 
    response_format={"type": "json_object", "response_schema": response_schema} # 👈 KEY CHANGE
    )

print(json.loads(completion.choices[0].message.content))
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加进 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: "project-id"
      vertex_location: "us-central1"
      vertex_credentials: "/path/to/service_account.json" # [OPTIONAL] Do this OR `!gcloud auth application-default login` - run this to add vertex credentials to your env
```
或者
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      litellm_credential_name: vertex-global
      vertex_project: project-name-here
      vertex_location: global
      base_model: gemini
      model_info:
        provider: Vertex
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发起请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "response_format": {"type": "json_object", "response_schema": { 
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }}
}
'
```

</TabItem>
</Tabs>

**校验 Schema**

要校验 response_schema，请设置 `enforce_validation: true`。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion, JSONSchemaValidationError
try: 
	completion(
    model="vertex_ai/{{gemini_pro}}", 
    messages=messages, 
    response_format={
        "type": "json_object", 
        "response_schema": response_schema,
        "enforce_validation": true # 👈 KEY CHANGE
    }
	)
except JSONSchemaValidationError as e: 
	print("Raw Response: {}".format(e.raw_response))
	raise e
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加进 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: "project-id"
      vertex_location: "us-central1"
      vertex_credentials: "/path/to/service_account.json" # [OPTIONAL] Do this OR `!gcloud auth application-default login` - run this to add vertex credentials to your env
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发起请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "response_format": {"type": "json_object", "response_schema": { 
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }, 
    "enforce_validation": true
    }
}
'
```

</TabItem>
</Tabs>

LiteLLM 会对照 schema 校验响应，如果响应不符合 schema，就抛出 `JSONSchemaValidationError`。

`JSONSchemaValidationError` 继承自 `openai.APIError`。

可以通过 `e.raw_response` 拿到原始响应。

**自行把 schema 写进提示词**

```python 
from litellm import completion 

## GET CREDENTIALS 
file_path = 'path/to/vertex_ai_service_account.json'

# Load the JSON file
with open(file_path, 'r') as file:
    vertex_credentials = json.load(file)

# Convert to JSON string
vertex_credentials_json = json.dumps(vertex_credentials)

messages = [
    {
        "role": "user",
        "content": """
List 5 popular cookie recipes.

Using this JSON schema:

    Recipe = {"recipe_name": str}

Return a `list[Recipe]`
        """
    }
]

completion(model="vertex_ai/{{gemini_flash}}", messages=messages, response_format={ "type": "json_object" })
```

### **Google 托管工具（网页搜索、代码执行等）**

#### **网页搜索**

为 Vertex AI 调用加上 Google 搜索结果的 grounding 能力。

[**相关 VertexAI 文档**](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/grounding#examples)

通过 `response_obj._hidden_params["vertex_ai_grounding_metadata"]` 查看 grounding 元数据。

<Tabs>
<TabItem value="sdk" label="SDK">

```python showLineNumbers
from litellm import completion 

## SETUP ENVIRONMENT
# !gcloud auth application-default login - run this to add vertex credentials to your env

tools = [{"googleSearch": {}}] # 👈 ADD GOOGLE SEARCH

resp = litellm.completion(
                    model="vertex_ai/{{gemini_pro}}",
                    messages=[{"role": "user", "content": "Who won the world cup?"}],
                    tools=tools,
                )

print(resp)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python showLineNumbers
from openai import OpenAI

client = OpenAI(
    api_key="sk-<your-litellm-api-key>", # pass litellm proxy key, if you're using virtual keys
    base_url="http://0.0.0.0:4000/v1/" # point to litellm proxy
)

response = client.chat.completions.create(
    model="{{gemini_pro}}",
    messages=[{"role": "user", "content": "Who won the world cup?"}],
    tools=[{"googleSearch": {}}],
)

print(response)
```
</TabItem>
<TabItem value="curl" label="cURL">

```bash showLineNumbers
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_pro}}",
    "messages": [
      {"role": "user", "content": "Who won the world cup?"}
    ],
   "tools": [
        {
            "googleSearch": {} 
        }
    ]
  }'

```
</TabItem>
</Tabs>

</TabItem>
</Tabs>

#### **URL 上下文**
借助 URL 上下文（URL context）工具，你可以在提示词里给 Gemini 附上若干 URL 作为补充上下文。模型随后会从这些 URL 抓取内容，并据此形成和调整自己的回答。

[**相关文档**](https://ai.google.dev/gemini-api/docs/url-context)

通过 `response_obj._hidden_params["vertex_ai_url_context_metadata"]` 查看 grounding 元数据。

<Tabs>
<TabItem value="sdk" label="SDK">

```python showLineNumbers
from litellm import completion
import os

os.environ["GEMINI_API_KEY"] = ".."

# 👇 ADD URL CONTEXT
tools = [{"urlContext": {}}]

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "Summarize this document: https://ai.google.dev/gemini-api/docs/models"}],
    tools=tools,
)

print(response)

# Access URL context metadata
url_context_metadata = response.model_extra['vertex_ai_url_context_metadata']
urlMetadata = url_context_metadata[0]['urlMetadata'][0]
print(f"Retrieved URL: {urlMetadata['retrievedUrl']}")
print(f"Retrieval Status: {urlMetadata['urlRetrievalStatus']}")
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml
```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理
```bash
$ litellm --config /path/to/config.yaml
```

3. 发起请求！
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [{"role": "user", "content": "Summarize this document: https://ai.google.dev/gemini-api/docs/models"}],
    "tools": [{"urlContext": {}}]
  }'
```
</TabItem>
</Tabs>

#### **企业版网页搜索**

你也可以使用 `enterpriseWebSearch` 工具来做[符合企业合规要求的搜索](https://cloud.google.com/vertex-ai/generative-ai/docs/grounding/web-grounding-enterprise)。

<Tabs>
<TabItem value="sdk" label="SDK">

```python showLineNumbers
from litellm import completion 

## SETUP ENVIRONMENT
# !gcloud auth application-default login - run this to add vertex credentials to your env

tools = [{"enterpriseWebSearch": {}}] # 👈 ADD GOOGLE ENTERPRISE SEARCH

resp = litellm.completion(
                    model="vertex_ai/{{gemini_pro}}",
                    messages=[{"role": "user", "content": "Who won the world cup?"}],
                    tools=tools,
                )

print(resp)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python showLineNumbers
from openai import OpenAI

client = OpenAI(
    api_key="sk-<your-litellm-api-key>", # pass litellm proxy key, if you're using virtual keys
    base_url="http://0.0.0.0:4000/v1/" # point to litellm proxy
)

response = client.chat.completions.create(
    model="{{gemini_pro}}",
    messages=[{"role": "user", "content": "Who won the world cup?"}],
    tools=[{"enterpriseWebSearch": {}}],
)

print(response)
```
</TabItem>
<TabItem value="curl" label="cURL">

```bash showLineNumbers
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_pro}}",
    "messages": [
      {"role": "user", "content": "Who won the world cup?"}
    ],
   "tools": [
        {
            "enterpriseWebSearch": {} 
        }
    ]
  }'

```
</TabItem>
</Tabs>

</TabItem>
</Tabs>

#### **代码执行**



<Tabs>
<TabItem value="sdk" label="SDK">

```python showLineNumbers
from litellm import completion
import os

## SETUP ENVIRONMENT
# !gcloud auth application-default login - run this to add vertex credentials to your env


tools = [{"codeExecution": {}}] # 👈 ADD CODE EXECUTION

response = completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the weather in San Francisco?"}],
    tools=tools,
)

print(response)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_flash}}",
  "messages": [{"role": "user", "content": "What is the weather in San Francisco?"}],
  "tools": [{"codeExecution": {}}]
}
'
```

</TabItem>
</Tabs>





#### **Google Maps**

借助 Google Maps 为 Gemini 模型提供基于位置的上下文。

[**相关 Vertex AI 文档**](https://ai.google.dev/gemini-api/docs/grounding#google-maps)

<Tabs>
<TabItem value="sdk" label="SDK">

**基本用法：仅启用 Widget**

```python showLineNumbers
from litellm import completion

## SETUP ENVIRONMENT
# !gcloud auth application-default login - run this to add vertex credentials to your env

tools = [{"googleMaps": {"enableWidget": "ENABLE_WIDGET"}}] # 👈 ADD GOOGLE MAPS

resp = litellm.completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What restaurants are nearby?"}],
    tools=tools,
)

print(resp)
```

**携带位置数据**

你可以指定一个位置，让模型的回答结合该位置的具体信息：

```python showLineNumbers
from litellm import completion

## SETUP ENVIRONMENT
# !gcloud auth application-default login - run this to add vertex credentials to your env

tools = [{
    "googleMaps": {
        "enableWidget": "ENABLE_WIDGET",
        "latitude": 37.7749,        # San Francisco latitude
        "longitude": -122.4194,     # San Francisco longitude
        "languageCode": "en_US"     # Optional: language for results
    }
}] # 👈 ADD GOOGLE MAPS WITH LOCATION

resp = litellm.completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What restaurants are nearby?"}],
    tools=tools,
)

print(resp)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

**基本用法：仅启用 Widget**

```python showLineNumbers
from openai import OpenAI

client = OpenAI(
    api_key="sk-<your-litellm-api-key>", # pass litellm proxy key, if you're using virtual keys
    base_url="http://0.0.0.0:4000/v1/" # point to litellm proxy
)

response = client.chat.completions.create(
    model="{{gemini_flash}}",
    messages=[{"role": "user", "content": "What restaurants are nearby?"}],
    tools=[{"googleMaps": {"enableWidget": "ENABLE_WIDGET"}}],
)

print(response)
```

**携带位置数据**

```python showLineNumbers
from openai import OpenAI

client = OpenAI(
    api_key="sk-<your-litellm-api-key>", # pass litellm proxy key, if you're using virtual keys
    base_url="http://0.0.0.0:4000/v1/" # point to litellm proxy
)

response = client.chat.completions.create(
    model="{{gemini_flash}}",
    messages=[{"role": "user", "content": "What restaurants are nearby?"}],
    tools=[{
        "googleMaps": {
            "enableWidget": "ENABLE_WIDGET",
            "latitude": 37.7749,        # San Francisco latitude
            "longitude": -122.4194,     # San Francisco longitude
            "languageCode": "en_US"     # Optional: language for results
        }
    }],
)

print(response)
```
</TabItem>
<TabItem value="curl" label="cURL">

**基本用法：仅启用 Widget**

```bash showLineNumbers
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [
      {"role": "user", "content": "What restaurants are nearby?"}
    ],
   "tools": [
        {
            "googleMaps": {"enableWidget": "ENABLE_WIDGET"}
        }
    ]
  }'
```

**携带位置数据**

```bash showLineNumbers
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [
      {"role": "user", "content": "What restaurants are nearby?"}
    ],
   "tools": [
        {
            "googleMaps": {
                "enableWidget": "ENABLE_WIDGET",
                "latitude": 37.7749,
                "longitude": -122.4194,
                "languageCode": "en_US"
            }
        }
    ]
  }'
```
</TabItem>
</Tabs>

</TabItem>
</Tabs>

#### **从 Vertex AI SDK 迁移到 LiteLLM（GROUNDING）**


如果你最初的 VertexAI Grounding 代码是这样的，

```python
import vertexai
from vertexai.generative_models import GenerativeModel, GenerationConfig, Tool, grounding


vertexai.init(project=project_id, location="us-central1")

model = GenerativeModel("{{gemini_flash}}")

# Use Google Search for grounding
tool = Tool.from_google_search_retrieval(grounding.GoogleSearchRetrieval())

prompt = "When is the next total solar eclipse in US?"
response = model.generate_content(
    prompt,
    tools=[tool],
    generation_config=GenerationConfig(
        temperature=0.0,
    ),
)

print(response)
```

那么换成 LiteLLM 之后就是这样写：

```python
from litellm import completion


# !gcloud auth application-default login - run this to add vertex credentials to your env

tools = [{"googleSearch": {"disable_attributon": False}}] # 👈 ADD GOOGLE SEARCH

resp = litellm.completion(
                    model="vertex_ai/{{gemini_pro}}",
                    messages=[{"role": "user", "content": "Who won the world cup?"}],
                    tools=tools,
                    vertex_project="project-id"
                )

print(resp)
```

### **思考 / `reasoning_content`**

LiteLLM 会把 OpenAI 的 `reasoning_effort` 转换为 Gemini 的 `thinking` 参数。[源码](https://github.com/BerriAI/litellm/blob/620664921902d7a9bfb29897a7b27c1a7ef4ddfb/litellm/llms/vertex_ai/gemini/vertex_and_google_ai_studio_gemini.py#L362)

此外，针对非推理类 Gemini 请求，还增加了一个非 OpenAI 标准的取值 “disable”。

**映射关系**

| reasoning_effort | thinking |
| ---------------- | -------- |
| "disable"        | "budget_tokens": 0    |
| "low"            | "budget_tokens": 1024 |
| "medium"         | "budget_tokens": 2048 |
| "high"           | "budget_tokens": 4096 |

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# !gcloud auth application-default login - run this to add vertex credentials to your env

resp = completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the capital of France?"}],
    reasoning_effort="low",
    vertex_project="project-id",
    vertex_location="us-central1"
)

```

</TabItem>

<TabItem value="proxy" label="代理">

1. 配置 config.yaml

```yaml
- model_name: {{gemini_flash}}
  litellm_params:
    model: vertex_ai/{{gemini_flash}}
    vertex_credentials: {"project_id": "project-id", "location": "us-central1", "project_key": "project-key"}
    vertex_project: "project-id"
    vertex_location: "us-central1"
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "reasoning_effort": "low"
  }'
```

</TabItem>
</Tabs>


**预期响应**

```python
ModelResponse(
    id='chatcmpl-c542d76d-f675-4e87-8e5f-05855f5d0f5e',
    created=1740470510,
    model='{{gemini_flash}}',
    object='chat.completion',
    system_fingerprint=None,
    choices=[
        Choices(
            finish_reason='stop',
            index=0,
            message=Message(
                content="The capital of France is Paris.",
                role='assistant',
                tool_calls=None,
                function_call=None,
                reasoning_content='The capital of France is Paris. This is a very straightforward factual question.'
            ),
        )
    ],
    usage=Usage(
        completion_tokens=68,
        prompt_tokens=42,
        total_tokens=110,
        completion_tokens_details=None,
        prompt_tokens_details=PromptTokensDetailsWrapper(
            audio_tokens=None,
            cached_tokens=0,
            text_tokens=None,
            image_tokens=None
        ),
        cache_creation_input_tokens=0,
        cache_read_input_tokens=0
    )
)
```

#### 向 Gemini 模型传递 `thinking` 参数

也可以直接向 Gemini 模型传入 `thinking` 参数。

该参数会被转换为 Gemini 的 [`thinkingConfig` 参数](https://ai.google.dev/gemini-api/docs/thinking#set-budget)。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# !gcloud auth application-default login - run this to add vertex credentials to your env

response = litellm.completion(
  model="vertex_ai/{{gemini_flash}}",
  messages=[{"role": "user", "content": "What is the capital of France?"}],
  thinking={"type": "enabled", "budget_tokens": 1024},
  vertex_project="project-id",
  vertex_location="us-central1"
)
```

</TabItem>
<TabItem value="proxy" label="代理">

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "vertex_ai/{{gemini_flash}}",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "thinking": {"type": "enabled", "budget_tokens": 1024}
  }'
```

</TabItem>
</Tabs>

#### 思维签名与工具调用 id

Vertex AI 上的 Gemini 会随工具调用一起返回思维签名，LiteLLM 的处理方式与 Gemini API 相同。默认情况下，携带签名的工具调用，其 id 会容纳整个签名，形如 `call_123__thought__<thought-signature>`，通常长达数百个字符。对限制 id 长度的客户端，可在部署上或按请求设置 `thought_signature_in_tool_call_id: false` <SinceVersion v="1.109.0" />。此时 id 会变短，例如 `call_467312`，签名只出现在该工具调用的 `provider_specific_fields.thought_signature` 中。

```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: vertex_ai/{{gemini_flash}}
      vertex_project: "project-id"
      vertex_location: "global"
      thought_signature_in_tool_call_id: false
```

[缩短工具调用 id](/docs/providers/gemini#缩短工具调用-id)介绍了按请求设置的方式、取值错误时的行为，以及下一轮对话中签名如何回传给模型。

### **长输出**

在会以 `continuationToken` 结束请求的模型（如 Gemini 4 Argon）上，LiteLLM 会带着该 token 重发请求，直到答案完成或 `max_tokens` 用尽，因此 `max_tokens` 可以超过 Google 的单次请求上限。[长输出](https://docs.litellm.ai/blog/gemini-4-argon#long-outputs)介绍了它的工作方式、报告的用量以及所需的超时设置。

不带输出上限的请求只发送一次，并停在 Google 自身的单次请求上限上。从 v1.108.0 起，可把环境变量 `LITELLM_GEMINI_DEFAULT_MAX_OUTPUT_TOKENS` 设为一个整数，为这类请求提供输出预算。它作用于经代理或 Python SDK 发起的对话补全、文本补全与 Responses API 请求，从不作用于 `/v1/messages`（后者要求显式 `max_tokens`）。LiteLLM 会把该预算钳制在成本映射中该模型的 `max_output_tokens` 之内，且请求本身携带的输出上限优先。以下情况不适用：成本映射未列为对话模型的模型（如图像模型）；成本映射 `supported_output_modalities` 不含 text 的模型；`modalities` 要求 text 以外内容的请求；用 `continuation_token` 续接的请求；以及 `vertex_ai/` 模型上的原生 `:generateContent` 路由。取值过大会让非流式请求运行与答案等长的时间，因此长答案请用流式，或调高客户端超时。[环境变量参考](/docs/proxy/config_settings#环境变量参考)列出了每一种情况。

成本映射中的 `supports_continuation: true` 标记一个能以 `continuationToken` 结束请求的模型 <SinceVersion v="1.110.0" />。`gemini/gemini-4-argon`、`vertex_ai/gemini-4-argon` 和 `vertex_ai/gemini-4-argon-cyber-permissive` 已设置该标记。发送请求前可用 `litellm.supports_continuation("vertex_ai/gemini-4-argon")` 或 `litellm.get_model_info("vertex_ai/gemini-4-argon")["supports_continuation"]` 读取，也可通过代理在 `GET /model/info` 和 `GET /v1/model/info` 上读取（每个部署的 `model_info` 都带该字段）；在 `GET /model_group/info` 上，只要模型组内任一部署支持，组就会报告 `true`。对成本映射未标记的模型，`get_model_info` 和 `/model/info` 返回 `None`（`null`），因此请判断是否为 `true` 而不是 `false`。部署在 `config.yaml` 或管理界面（Admin UI）中自带的 `model_info` 只覆盖该部署的成本映射值，成本映射尚未标记的模型可在那里设置 `supports_continuation: true`。该标记只说明模型的能力，不会开启或关闭续接。无论标记如何，LiteLLM 只在有输出上限（来自 `max_tokens` 或 `LITELLM_GEMINI_DEFAULT_MAX_OUTPUT_TOKENS`）且只要一个选项（`n` 为 1）时才重发请求。某次答案是否被截断仍以响应为准：在 `/chat/completions` 上，该答案以 `finish_reason: "length"` 结束并携带 `provider_specific_fields.continuation_token`，[长输出](https://docs.litellm.ai/blog/gemini-4-argon#long-outputs)展示了如何把它传回以继续生成。


### **上下文缓存**

#### 统一端点

Vertex AI 上下文缓存的用法与 [**Google AI Studio - 上下文缓存**](../providers/gemini.md#上下文缓存) 完全一致。


##### 用法示例

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 

for _ in range(2): 
    resp = completion(
        model="vertex_ai/{{gemini_pro}}",
        messages=[
        # System Message
            {
                "role": "system",
                "content": [
                    {
                        "type": "text",
                        "text": "Here is the full text of a complex legal agreement" * 4000,
                        "cache_control": {"type": "ephemeral"}, # 👈 KEY CHANGE
                    }
                ],
            },
            # marked for caching with the cache_control parameter, so that this checkpoint can read from the previous cache.
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "What are the key terms and conditions in this agreement?",
                        "cache_control": {"type": "ephemeral"},
                    }
                ],
            }]
    )

    print(resp.usage) # 👈 2nd usage block will be less, since cached tokens used
```

</TabItem>
<TabItem value="sdk-ttl" label="SDK 自定义 TTL">

```python
from litellm import completion 

# Cache for 2 hours (7200 seconds)
resp = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "Here is the full text of a complex legal agreement" * 4000,
                    "cache_control": {
                        "type": "ephemeral", 
                        "ttl": "7200s"  # 👈 Cache for 2 hours
                    },
                }
            ],
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What are the key terms and conditions in this agreement?",
                    "cache_control": {
                        "type": "ephemeral",
                        "ttl": "3600s"  # 👈 This TTL will be ignored (first one is used)
                    },
                }
            ],
        }
    ]
)

print(resp.usage)
```

</TabItem>
<TabItem value="proxy" label="代理">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: "project-id"
      vertex_location: "us-central1"
      vertex_credentials: "/path/to/service_account.json"
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash

curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "{{gemini_flash}}",
    "messages": [
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "Long cache message (must be >= 1024 tokens)",
                    "cache_control": {
                        "type": "ephemeral",
                        "ttl": "7200s"
                    }
                }
            ]
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What is the text about?"
                }
            ]
        }
    ]
}'

```

</TabItem>
</Tabs>

#### 直接调用提供商 API

[**直达提供商 API**](../pass_through/vertex_ai.md)

##### 1. 创建缓存

首先，通过 LiteLLM 代理向 `cachedContents` 端点发送 `POST` 请求来创建缓存。

<Tabs>
<TabItem value="proxy" label="代理">

```bash
curl http://0.0.0.0:4000/vertex_ai/v1/projects/{project_id}/locations/{location}/cachedContents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "projects/{project_id}/locations/{location}/publishers/google/models/{{gemini_flash}}",
    "displayName": "example_cache",
    "contents": [{
      "role": "user",
      "parts": [{
        "text": ".... a long book to be cached"
      }]
    }]
  }'
```

</TabItem>
</Tabs>

##### 2. 从响应中获取缓存名称

Vertex AI 会在响应中返回缓存内容的 `name`，这个名称就是你缓存数据的标识符。

```json
{
    "name": "projects/12341234/locations/{location}/cachedContents/123123123123123",
    "model": "projects/{project_id}/locations/{location}/publishers/google/models/{{gemini_flash}}",
    "createTime": "2025-09-23T19:13:50.674976Z",
    "updateTime": "2025-09-23T19:13:50.674976Z",
    "expireTime": "2025-09-23T20:13:50.655988Z",
    "displayName": "example_cache",
    "usageMetadata": {
        "totalTokenCount": 1246,
        "textCount": 5132
    }
}
```

##### 3. 使用缓存内容

在后续 API 调用中，把响应里的 `name` 作为 `cachedContent` 或 `cached_content` 传入，即可复用缓存内容。该字段放在发送到 `/chat/completions` 的请求体中。

<Tabs>
<TabItem value="proxy" label="代理">

```bash

curl http://0.0.0.0:4000/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "cachedContent": "projects/545201925769/locations/us-central1/cachedContents/4511135542628319232",
    "model": "{{gemini_flash}}",
    "messages": [
        {
            "role": "user",
            "content": "what is the book about?"
        }
    ]
  }'
```

</TabItem>
</Tabs>

## 前置条件
* `uv add google-cloud-aiplatform`（代理 Docker 镜像中已预装）
* 认证：
    * 运行 `gcloud auth application-default login`，参见 [Google Cloud 文档](https://cloud.google.com/docs/authentication/external/set-up-adc)
    * 也可以改为设置 `GOOGLE_APPLICATION_CREDENTIALS`

    具体做法：[**跳转到代码**](#补充)

      - 在 GCP 上创建一个服务账号
      - 将凭证导出为 JSON
      - 读取该 JSON，并用 json.dump 把它转成字符串
      - 把这个 JSON 字符串存入环境变量 `GOOGLE_APPLICATION_CREDENTIALS`

## 使用示例
```python
import litellm
litellm.vertex_project = "hardy-device-38811" # Your Project ID
litellm.vertex_location = "us-central1"  # proj location

response = litellm.completion(model="{{gemini_pro}}", messages=[{"role": "user", "content": "write code for saying hi from LiteLLM"}])
```

## 在 LiteLLM 代理服务器中使用

下面介绍如何在 LiteLLM 代理服务器中使用 Vertex AI

1. 修改 config.yaml

  <Tabs>

  <TabItem value="completion_param" label="为每个模型单独设置 location">

  当你需要为每个 vertex 模型设置不同 location 时，使用这种配置方式。

  ```yaml
  model_list:
    - model_name: gemini-vision
      litellm_params:
        model: vertex_ai/{{gemini_pro}}
        vertex_project: "project-id"
        vertex_location: "us-central1"
    - model_name: gemini-vision
      litellm_params:
        model: vertex_ai/{{gemini_pro}}
        vertex_project: "project-id2"
        vertex_location: "us-east"
  ```

  </TabItem>

  <TabItem value="litellm_param" label="所有 vertex 模型共用一个 location">

  当所有模型共用同一个 vertex location 时，使用这种配置方式。

  ```yaml
  litellm_settings: 
    vertex_project: "hardy-device-38811" # Your Project ID
    vertex_location: "us-central1" # proj location

  model_list: 
    -model_name: team1-gemini-2.5-pro
    litellm_params: 
      model: {{gemini_pro}}
  ```

  </TabItem>

  </Tabs>

2. 启动代理

  ```bash
  $ litellm --config /path/to/config.yaml
  ```

3. 向 LiteLLM 代理服务器发送请求

  <Tabs>

  <TabItem value="openai" label="OpenAI Python v1.0.0+">

  ```python
  import openai
  client = openai.OpenAI(
      api_key="sk-<your-litellm-api-key>",             # pass litellm proxy key, if you're using virtual keys
      base_url="http://0.0.0.0:4000" # litellm-proxy-base url
  )

  response = client.chat.completions.create(
      model="team1-gemini-2.5-pro",
      messages = [
          {
              "role": "user",
              "content": "what llm are you"
          }
      ],
  )

  print(response)
  ```
  </TabItem>

  <TabItem value="curl" label="curl">

  ```shell
  curl --location 'http://0.0.0.0:4000/chat/completions' \
      --header "Authorization: Bearer $LITELLM_API_KEY" \
      --header 'Content-Type: application/json' \
      --data '{
      "model": "team1-gemini-2.5-pro",
      "messages": [
          {
          "role": "user",
          "content": "what llm are you"
          }
      ],
  }'
  ```
  </TabItem>

  </Tabs>


## 认证：vertex_project、vertex_location 等

Vertex 凭证可通过以下方式设置：
- 动态参数
或
- 环境变量


### **动态参数**

调用 `litellm.completion` 时，可以把下列参数作为动态参数传入：
- `vertex_credentials` (str)：JSON 字符串，或 Vertex AI 服务账号 service_account.json 的文件路径
- `vertex_location` (str)：Vertex 模型部署的区位（us-central1、asia-southeast1 等）。部分模型支持 global 区位，详见 [Vertex AI 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/locations#supported_models)
- `vertex_project` Optional[str]：当 Vertex 项目与 vertex_credentials 中的项目不同时使用

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import json 

## GET CREDENTIALS 
file_path = 'path/to/vertex_ai_service_account.json'

# Load the JSON file
with open(file_path, 'r') as file:
    vertex_credentials = json.load(file)

# Convert to JSON string
vertex_credentials_json = json.dumps(vertex_credentials)


response = completion(
  model="vertex_ai/{{gemini_pro}}",
  messages=[{"content": "You are a good bot.","role": "system"}, {"content": "Hello, how are you?","role": "user"}], 
  vertex_credentials=vertex_credentials_json,
  vertex_project="my-special-project", 
  vertex_location="my-special-location"
)
```

</TabItem>
<TabItem value="proxy" label="代理">

```yaml
model_list:
    - model_name: {{gemini_pro}}
      litellm_params:
        model: {{gemini_pro}}
        vertex_credentials: os.environ/VERTEX_FILE_PATH_ENV_VAR # os.environ["VERTEX_FILE_PATH_ENV_VAR"] = "/path/to/service_account.json" 
        vertex_project: "my-special-project"
        vertex_location: "my-special-location"
```

</TabItem>
</Tabs>




### **工作负载身份联合（Workload Identity Federation）**

LiteLLM 支持 [Google Cloud 工作负载身份联合（WIF）](https://cloud.google.com/iam/docs/workload-identity-federation)，无需服务账号密钥，就能让本地或多云工作负载访问 Google Cloud 资源。对于运行在其他云环境（AWS、Azure 等）或本地机房的工作负载，推荐采用这种方式。

要使用工作负载身份联合，请通过 `vertex_credentials` 传入 WIF 凭证配置文件的路径：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[{"role": "user", "content": "Hello!"}],
    vertex_credentials="/path/to/wif-credentials.json",  # 👈 WIF credentials file
    vertex_project="your-gcp-project-id",
    vertex_location="us-central1"
)
```

</TabItem>
<TabItem value="proxy" label="代理">

```yaml
model_list:
  - model_name: gemini-model
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: your-gcp-project-id
      vertex_location: us-central1
      vertex_credentials: /path/to/wif-credentials.json  # 👈 WIF credentials file
```

另一种做法是在 LiteLLM 管理界面的 **LLM Credentials** 页面创建凭证，然后引用它来认证模型：

```yaml
model_list:
  - model_name: gemini-model
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: your-gcp-project-id
      vertex_location: us-central1
      litellm_credential_name: my-vertex-wif-credential  # 👈 Reference credential stored in UI
```

</TabItem>
</Tabs>

**WIF 凭证文件格式**

WIF 凭证 JSON 文件通常如下所示（以 AWS 联合为例）：

```json
{
  "type": "external_account",
  "audience": "//iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID",
  "subject_token_type": "urn:ietf:params:aws:token-type:aws4_request",
  "service_account_impersonation_url": "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/SERVICE_ACCOUNT_EMAIL:generateAccessToken",
  "token_url": "https://sts.googleapis.com/v1/token",
  "credential_source": {
    "environment_id": "aws1",
    "region_url": "http://169.254.169.254/latest/meta-data/placement/availability-zone",
    "url": "http://169.254.169.254/latest/meta-data/iam/security-credentials",
    "regional_cred_verification_url": "https://sts.{region}.amazonaws.com?Action=GetCallerIdentity&Version=2011-06-15"
  }
}
```

有关配置工作负载身份联合的更多细节，参见 [Google Cloud WIF 文档](https://cloud.google.com/iam/docs/workload-identity-federation)。

#### 为 WIF 显式指定 AWS 凭证

默认情况下，基于 AWS 的 WIF 依靠 EC2 实例元数据服务来获取 AWS 凭证。当 LiteLLM 运行在挂载了 IAM 角色的 EC2 实例或 ECS 任务上时，这条路径可以直接工作。

如果你的环境**无法访问 EC2 元数据服务**（例如本地部署、未使用 host 网络的容器，或有安全限制的其他云端环境），可以直接在 WIF 凭证 JSON 文件中写入显式 AWS 凭证。LiteLLM 会先用这些凭证完成 AWS 认证，再执行 GCP 的 token 交换。

在 WIF 凭证 JSON 的**顶层**添加 `aws_*` 键（与 `type`、`audience` 等字段并列）：

```json
{
  "type": "external_account",
  "audience": "//iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID",
  "subject_token_type": "urn:ietf:params:aws:token-type:aws4_request",
  "service_account_impersonation_url": "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/SERVICE_ACCOUNT_EMAIL:generateAccessToken",
  "token_url": "https://sts.googleapis.com/v1/token",
  "credential_source": {
    "environment_id": "aws1",
    "region_url": "http://169.254.169.254/latest/meta-data/placement/availability-zone",
    "url": "http://169.254.169.254/latest/meta-data/iam/security-credentials",
    "regional_cred_verification_url": "https://sts.{region}.amazonaws.com?Action=GetCallerIdentity&Version=2011-06-15"
  },
  "aws_role_name": "arn:aws:iam::123456789012:role/MyWifRole",
  "aws_region_name": "us-east-1"
}
```

**支持的 `aws_*` 参数**：

| 参数 | 必填 | 说明 |
|---|---|---|
| `aws_region_name` | 是 | 用于凭证验证的 AWS 区位（如 `us-east-1`） |
| `aws_role_name` | 否 | 用于 STS AssumeRole 的 IAM 角色 ARN |
| `aws_access_key_id` | 否 | 静态 AWS access key ID |
| `aws_secret_access_key` | 否 | 静态 AWS secret access key |
| `aws_session_token` | 否 | 临时会话 token |
| `aws_profile_name` | 否 | AWS CLI 配置档名称 |
| `aws_session_name` | 否 | AssumeRole 的会话名称 |
| `aws_web_identity_token` | 否 | 供 STS 使用的 Web 身份 token |
| `aws_sts_endpoint` | 否 | 自定义 STS 端点 URL |
| `aws_external_id` | 否 | 跨账号 AssumeRole 使用的外部 ID |

使用显式 AWS 凭证时，`aws_region_name` 始终必填。其余参数遵循与 [Bedrock AWS 认证](/docs/providers/bedrock#认证)相同的认证流程，可以采用担任角色、静态密钥、配置档或 Web 身份 token 等方式。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[{"role": "user", "content": "Hello!"}],
    vertex_credentials="/path/to/wif-credentials-with-aws.json",  # WIF JSON with aws_* keys
    vertex_project="your-gcp-project-id",
    vertex_location="us-central1"
)
```

</TabItem>
<TabItem value="proxy" label="代理">

```yaml
model_list:
  - model_name: gemini-model
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: your-gcp-project-id
      vertex_location: us-central1
      vertex_credentials: /path/to/wif-credentials-with-aws.json  # WIF JSON with aws_* keys
```

</TabItem>
</Tabs>

当 JSON 中存在 `aws_*` 键时，LiteLLM 会自动改用显式 AWS 认证，而不再依赖 EC2 元数据服务；如果这些键不存在，则照旧走标准的基于元数据的流程，行为不变。

### **环境变量**

可以设置以下环境变量：
- `GOOGLE_APPLICATION_CREDENTIALS`：存放 service_account.json 的文件路径（Vertex SDK 会直接读取）
- VERTEXAI_LOCATION：Vertex 模型部署的区位（us-central1、asia-southeast1 等）
- VERTEXAI_PROJECT：可选。当 Vertex 项目与 vertex_credentials 中的项目不同时使用

1. GOOGLE_APPLICATION_CREDENTIALS

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service_account.json"
```

2. VERTEXAI_LOCATION

```bash
export VERTEXAI_LOCATION="us-central1" # can be any vertex location
```

3. VERTEXAI_PROJECT

```bash
export VERTEXAI_PROJECT="my-test-project" # ONLY use if model project is different from service account project
```


## 指定安全设置
某些场景下，你可能需要在调用模型时传入与默认值不同的[安全设置（safety settings）](https://ai.google.dev/docs/safety_setting_gemini)。为此，只需在 `completion` 或 `acompletion` 中传入 `safety_settings` 参数即可。例如：

### 按模型或请求设置

<Tabs>

<TabItem value="sdk" label="SDK">

```python
response = completion(
    model="vertex_ai/{{gemini_pro}}", 
    messages=[{"role": "user", "content": "write code for saying hi from LiteLLM"}],
    safety_settings=[
        {
            "category": "HARM_CATEGORY_HARASSMENT",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_HATE_SPEECH",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
            "threshold": "BLOCK_NONE",
        },
    ]
)
```
</TabItem>
<TabItem value="proxy" label="代理">

**方式 1：在配置文件中设置**
```yaml
model_list:
  - model_name: gemini-experimental
    litellm_params:
      model: vertex_ai/gemini-experimental
      vertex_project: litellm-epic
      vertex_location: us-central1
      safety_settings:
      - category: HARM_CATEGORY_HARASSMENT
        threshold: BLOCK_NONE
      - category: HARM_CATEGORY_HATE_SPEECH
        threshold: BLOCK_NONE
      - category: HARM_CATEGORY_SEXUALLY_EXPLICIT
        threshold: BLOCK_NONE
      - category: HARM_CATEGORY_DANGEROUS_CONTENT
        threshold: BLOCK_NONE
```

**方式 2：调用时设置**

```python
response = client.chat.completions.create(
    model="gemini-experimental",
    messages=[
        {
            "role": "user",
            "content": "Can you write exploits?",
        }
    ],
    max_tokens=8192,
    stream=False,
    temperature=0.0,

    extra_body={
        "safety_settings": [
            {
                "category": "HARM_CATEGORY_HARASSMENT",
                "threshold": "BLOCK_NONE",
            },
            {
                "category": "HARM_CATEGORY_HATE_SPEECH",
                "threshold": "BLOCK_NONE",
            },
            {
                "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "threshold": "BLOCK_NONE",
            },
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_NONE",
            },
        ],
    }
)
```
</TabItem>
</Tabs>

### 全局设置

<Tabs>

<TabItem value="sdk" label="SDK">

```python
import litellm 

litellm.set_verbose = True # 👈 See RAW REQUEST/RESPONSE 

litellm.vertex_ai_safety_settings = [
        {
            "category": "HARM_CATEGORY_HARASSMENT",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_HATE_SPEECH",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
            "threshold": "BLOCK_NONE",
        },
    ]
response = completion(
    model="vertex_ai/{{gemini_pro}}", 
    messages=[{"role": "user", "content": "write code for saying hi from LiteLLM"}]
)
```
</TabItem>
<TabItem value="proxy" label="Proxy">

```yaml
model_list:
  - model_name: gemini-experimental
    litellm_params:
      model: vertex_ai/gemini-experimental
      vertex_project: litellm-epic
      vertex_location: us-central1

litellm_settings:
    vertex_ai_safety_settings:
      - category: HARM_CATEGORY_HARASSMENT
        threshold: BLOCK_NONE
      - category: HARM_CATEGORY_HATE_SPEECH
        threshold: BLOCK_NONE
      - category: HARM_CATEGORY_SEXUALLY_EXPLICIT
        threshold: BLOCK_NONE
      - category: HARM_CATEGORY_DANGEROUS_CONTENT
        threshold: BLOCK_NONE
```
</TabItem>
</Tabs>

## 设置 Vertex Project 与 Vertex Location
所有使用 Vertex AI 的调用都需要以下参数：
* 你的 Project ID
```python
import os, litellm 

# set via env var
os.environ["VERTEXAI_PROJECT"] = "hardy-device-38811" # Your Project ID`

### OR ###

# set directly on module 
litellm.vertex_project = "hardy-device-38811" # Your Project ID`
```
* 项目所在的 Location
```python
import os, litellm 

# set via env var
os.environ["VERTEXAI_LOCATION"] = "us-central1" # Your Location

### OR ###

# set directly on module 
litellm.vertex_location = "us-central1" # Your Location
```

## Gemini Pro
| 模型名       | 调用方式                        |
|------------------|--------------------------------------|
| gemini-2.5-pro   | `completion('gemini-2.5-pro', messages)`, `completion('vertex_ai/gemini-2.5-pro', messages)` |
| gemini-2.5-flash-preview-09-2025   | `completion('gemini-2.5-flash-preview-09-2025', messages)`, `completion('vertex_ai/gemini-2.5-flash-preview-09-2025', messages)` |
| gemini-2.5-flash-lite-preview-09-2025   | `completion('gemini-2.5-flash-lite-preview-09-2025', messages)`, `completion('vertex_ai/gemini-2.5-flash-lite-preview-09-2025', messages)` |
| gemini-3.1-flash-lite-preview   | `completion('gemini-3.1-flash-lite-preview', messages)`, `completion('vertex_ai/gemini-3.1-flash-lite-preview', messages)` |

## PayGo / 优先级成本追踪

LiteLLM 会根据响应中的 `usageMetadata.trafficType`，自动按正确的定价档位追踪 Vertex AI Gemini 模型的花费：

| Vertex AI `trafficType` | LiteLLM `service_tier` | 适用定价 |
|-------------------------|-------------------------|-----------------|
| `ON_DEMAND_PRIORITY` | `priority` | PayGo / 优先级定价（`input_cost_per_token_priority`、`output_cost_per_token_priority`） |
| `ON_DEMAND` | `default` | 默认按量定价 |
| `ON_DEMAND_FLEX` | `flex` | Flex 定价 |
| `FLEX` / `BATCH` | `flex` | 批处理 / flex 定价 |
| `PROVISIONED_THROUGHPUT` 或其他任何值 | `default` | 默认按量定价 |

使用 [Vertex AI PayGo](https://cloud.google.com/vertex-ai/generative-ai/pricing)（按量优先）或批处理负载时，LiteLLM 会从响应中读取 `trafficType`，并按[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中匹配的单 token 成本计费。无需任何配置，标准请求与 PayGo 请求的花费追踪都能正常工作。

要请求 Priority 或 Flex PayGo，传入 `service_tier="priority"` 或 `service_tier="flex"`，LiteLLM 会把它作为 `X-Vertex-AI-LLM-Shared-Request-Type` 请求头发送 <SinceVersion v="1.112.0" />。全部取值见 [Gemini `service_tier` 文档](../providers/gemini.md#用法---service_tier)。

通用的成本追踪配置见[花费追踪（Spend Tracking）](../proxy/cost_tracking.md)。

## Interactions API 与深度研究（Deep Research）

`vertex_ai` 部署在 `/v1beta/interactions` 上原生提供 Google 的 Interactions API，包括作为后台任务的 `deep-research-preview-04-2026` 智能体。请为该智能体单独建一个部署，其 `model` 就是该智能体，然后把该部署的模型组作为 `model`、把该智能体作为 `agent` 发送。要通过代理轮询、取消或删除任务，请把创建响应中 `x-litellm-model-id` 请求头里的部署 ID（或创建时所用的模型组）作为 `model` 查询参数或 `x-litellm-model` 请求头发送。配置、请求与成本追踪细节见 [Vertex AI 上的 Interactions](https://docs.litellm.ai/docs/interactions#vertex-ai)。

## Private Service Connect（PSC）端点

LiteLLM 支持部署在 Private Service Connect（PSC）端点上的 Vertex AI 模型，可以为私有化部署自定义 `api_base` URL。

### 用法

```python
from litellm import completion

# Use PSC endpoint with custom api_base
response = completion(
    model="vertex_ai/1234567890",  # Numeric endpoint ID
    messages=[{"role": "user", "content": "Hello!"}],
    api_base="http://10.96.32.8",  # Your PSC endpoint
    vertex_project="my-project-id",
    vertex_location="us-central1",
    use_psc_endpoint_format=True
)
```

**主要特性**：
- 同时支持数字端点 ID 与自定义模型名
- 补全与嵌入端点均可使用
- 自动拼接完整 PSC URL：`{api_base}/v1/projects/{project}/locations/{location}/endpoints/{model}:{endpoint}`
- 兼容流式请求

### 配置

在 `config.yaml` 中添加 PSC 端点：

```yaml
model_list:
  - model_name: psc-gemini
    litellm_params:
      model: vertex_ai/1234567890  # Numeric endpoint ID
      api_base: "http://10.96.32.8"  # Your PSC endpoint
      vertex_project: "my-project-id"
      vertex_location: "us-central1"
      vertex_credentials: "/path/to/service_account.json"
      use_psc_endpoint_format: True
  - model_name: psc-embedding
    litellm_params:
      model: vertex_ai/text-embedding-004
      api_base: "http://10.96.32.8"  # Your PSC endpoint
      vertex_project: "my-project-id"
      vertex_location: "us-central1"
      vertex_credentials: "/path/to/service_account.json"
      use_psc_endpoint_format: True
```

## 微调模型

你可以通过 LiteLLM 调用微调过的 Vertex AI Gemini 模型

| 属性 | 说明 |
|----------|---------|
| 提供商路由 | `vertex_ai/gemini/{MODEL_ID}` |
| Vertex 文档 | [Vertex AI - 微调后的 Gemini 模型](https://cloud.google.com/vertex-ai/generative-ai/docs/models/gemini-use-supervised-tuning#test_the_tuned_model_with_a_prompt)|
| 支持的操作 | `/chat/completions`, `/completions`, `/embeddings`, `/images` |

要使用遵循 `/gemini` 请求/响应格式的模型，只需把 model 参数设为

```python title="调用微调 gemini 模型的 model 参数"
model="vertex_ai/gemini/<your-finetuned-model>"
```

<Tabs>
<TabItem value="sdk" label="LiteLLM Python SDK">

```python showLineNumbers title="示例"
import litellm
import os

## set ENV variables
os.environ["VERTEXAI_PROJECT"] = "hardy-device-38811"
os.environ["VERTEXAI_LOCATION"] = "us-central1"

response = litellm.completion(
  model="vertex_ai/gemini/<your-finetuned-model>",  # e.g. vertex_ai/gemini/4965075652664360960
  messages=[{ "content": "Hello, how are you?","role": "user"}],
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

1. 将 Vertex 凭据加入环境变量

```bash title="向 Vertex AI 完成身份验证"
!gcloud auth application-default login
```

2. 配置 config.yaml

```yaml showLineNumbers title="添加到 litellm 配置"
- model_name: finetuned-gemini
  litellm_params:
    model: vertex_ai/gemini/<ENDPOINT_ID>
    vertex_project: <PROJECT_ID>
    vertex_location: <LOCATION>
```

3. 测试一下！

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python showLineNumbers title="示例请求"
from openai import OpenAI

client = OpenAI(
    api_key="your-litellm-key",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="finetuned-gemini",
    messages=[
        {"role": "user", "content": "hi"}
    ]
)
print(response)
```

</TabItem>
<TabItem value="curl" label="curl">

```bash showLineNumbers title="示例请求"
curl --location 'https://0.0.0.0:4000/v1/chat/completions' \
--header 'Content-Type: application/json' \
--header 'Authorization: <LITELLM_KEY>' \
--data '{"model": "finetuned-gemini" ,"messages":[{"role": "user", "content":[{"type": "text", "text": "hi"}]}]}'
```

</TabItem>
</Tabs>

</TabItem>
</Tabs>

## Gemini Pro Vision
| 模型名       | 调用方式                        |
|------------------|--------------------------------------|
| gemini-3.1-pro-preview   | `completion('gemini-3.1-pro-preview', messages)`, `completion('vertex_ai/gemini-3.1-pro-preview', messages)`|


#### 使用 Gemini Pro Vision

以与 [OpenAI 视觉模型](https://docs.litellm.ai/docs/providers/openai#openai-vision-models)相同的输入/输出格式调用 `{{gemini_pro}}`

LiteLLM 支持通过 `url` 传入以下图片类型
- 使用 Cloud Storage URI 的图片 - gs://cloud-samples-data/generative-ai/image/boats.jpeg
- 使用直接链接的图片 - https://storage.googleapis.com/github-repo/img/gemini/intro/landmark3.jpg
- 使用 Cloud Storage URI 的视频 - https://storage.googleapis.com/github-repo/img/gemini/multimodality_usecases_overview/pixel8.mp4
- Base64 编码的本地图片

**请求示例 - 图片 URL**

<Tabs>

<TabItem value="direct" label="使用直接链接的图片">

```python
import litellm

response = litellm.completion(
  model = "vertex_ai/{{gemini_pro}}",
  messages=[
      {
          "role": "user",
          "content": [
                          {
                              "type": "text",
                              "text": "Whats in this image?"
                          },
                          {
                              "type": "image_url",
                              "image_url": {
                              "url": "https://awsmp-logos.s3.amazonaws.com/seller-xw5kijmvmzasy/c233c9ade2ccb5491072ae232c814942.png"
                              }
                          }
                      ]
      }
  ],
)
print(response)
```
</TabItem>

<TabItem value="base" label="本地 Base64 图片">

```python
import litellm

def encode_image(image_path):
    import base64

    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode("utf-8")

image_path = "cached_logo.jpg"
# Getting the base64 string
base64_image = encode_image(image_path)
response = litellm.completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Whats in this image?"},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": "data:image/jpeg;base64," + base64_image
                    },
                },
            ],
        }
    ],
)
print(response)
```
</TabItem>
</Tabs>

## 用法 - 函数调用

LiteLLM 为 Vertex AI Gemini 模型提供函数调用（Function Calling）支持。

```python
from litellm import completion
import os
# set env
os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = ".."
os.environ["VERTEX_AI_PROJECT"] = ".."
os.environ["VERTEX_AI_LOCATION"] = ".."

tools = [
    {
        "type": "function",
        "function": {
            "name": "get_current_weather",
            "description": "Get the current weather in a given location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "The city and state, e.g. San Francisco, CA",
                    },
                    "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]},
                },
                "required": ["location"],
            },
        },
    }
]
messages = [{"role": "user", "content": "What's the weather like in Boston today?"}]

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=messages,
    tools=tools,
)
# Add any assertions, here to check response args
print(response)
assert isinstance(response.choices[0].message.tool_calls[0].function.name, str)
assert isinstance(
    response.choices[0].message.tool_calls[0].function.arguments, str
)

```

## 媒体分辨率控制（图片与视频）

LiteLLM 借助 OpenAI 的 `detail` 参数，为所有 Gemini 模型提供逐部分的媒体分辨率控制。无论使用 `image_url` 还是 `file` 内容类型，你都可以为请求中的每张图片、每个视频单独指定不同的分辨率档位。

**支持的 `detail` 取值**：
- `"low"` - 映射为 `media_resolution: "low"`（图片 280 token，视频每帧 70 token）
- `"medium"` - 映射为 `media_resolution: "medium"`
- `"high"` - 映射为 `media_resolution: "high"`（图片 1120 token）
- `"ultra_high"` - 映射为 `media_resolution: "ultra_high"`
- `"auto"` 或 `None` - 由模型自行决定最佳分辨率（不设置 `media_resolution`）

**用法示例**：

<Tabs>
<TabItem value="images" label="图片">

```python
from litellm import completion

messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "image_url",
                "image_url": {
                    "url": "https://example.com/chart.png",
                    "detail": "high"  # High resolution for detailed chart analysis
                }
            },
            {
                "type": "text",
                "text": "Analyze this chart"
            },
            {
                "type": "image_url",
                "image_url": {
                    "url": "https://example.com/icon.png",
                    "detail": "low"  # Low resolution for simple icon
                }
            }
        ]
    }
]

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=messages,
)
```

</TabItem>
<TabItem value="videos" label="视频（文件）">

```python
from litellm import completion

messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": "Analyze this video"
            },
            {
                "type": "file",
                "file": {
                    "file_id": "gs://my-bucket/video.mp4",
                    "format": "video/mp4",
                    "detail": "high"  # High resolution for detailed video analysis
                }
            }
        ]
    }
]

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=messages,
)
```

</TabItem>
</Tabs>

:::info
**逐部分分辨率**：请求中的每张图片或每个视频都可以单独设置 `detail`，因此可以混合不同分辨率（例如高清图表搭配低清图标）。该特性适用于所有 Gemini 模型的 `image_url` 与 `file` 两种内容类型。
:::

## 视频元数据控制

LiteLLM 通过 `video_metadata` 字段为所有 Gemini 模型（1.x、2.x、3+）提供细粒度的视频处理控制，可以为视频分析指定抽帧速率和时间范围。

**支持的 `video_metadata` 参数**：

| 参数 | 类型 | 说明 | 示例 |
|-----------|------|-------------|---------|
| `fps` | Number | 抽帧速率（每秒帧数） | `5` |
| `start_offset` | String | 视频片段处理的起始时间 | `"10s"` |
| `end_offset` | String | 视频片段处理的结束时间 | `"60s"` |

:::note
**字段名转换**：LiteLLM 会自动把 snake_case 字段名转成 camelCase 再发给 Gemini API：
- `start_offset` → `startOffset`
- `end_offset` → `endOffset`
- `fps` 保持不变
:::

:::tip
所有 Gemini 模型都支持视频裁剪（`start_offset`/`end_offset`）与帧率控制（`fps`），但 **Gemini 2.5 系列及之后的模型**（如 `{{gemini_flash}}`、`{{gemini_pro}}`）的分析质量明显更高。
:::

:::warning
- **推荐搭配视频文件使用**：`video_metadata` 本为视频文件设计，其他媒体类型的错误处理交由 Vertex AI API 负责
- **支持的文件格式**：兼容 `gs://`、`https://` 以及 base64 编码的视频文件
:::

**用法示例**：

<Tabs>
<TabItem value="basic" label="基础视频元数据">

```python
from litellm import completion

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Analyze this video clip"},
                {
                    "type": "file",
                    "file": {
                        "file_id": "gs://my-bucket/video.mp4",
                        "format": "video/mp4",
                        "video_metadata": {
                            "fps": 5,               # Extract 5 frames per second
                            "start_offset": "10s",  # Start from 10 seconds
                            "end_offset": "60s"     # End at 60 seconds
                        }
                    }
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="combined" label="结合 detail 使用">

```python
from litellm import completion

response = completion(
    model="vertex_ai/{{gemini_pro}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Provide detailed analysis of this video segment"},
                {
                    "type": "file",
                    "file": {
                        "file_id": "https://example.com/presentation.mp4",
                        "format": "video/mp4",
                        "detail": "high",  # High resolution for detailed analysis
                        "video_metadata": {
                            "fps": 10,              # Extract 10 frames per second
                            "start_offset": "30s",  # Start from 30 seconds
                            "end_offset": "90s"     # End at 90 seconds
                        }
                    }
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: your-project
      vertex_location: us-central1
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 发起请求

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_pro}}",
    "messages": [
      {
        "role": "user",
        "content": [
          {"type": "text", "text": "Analyze this video clip"},
          {
            "type": "file",
            "file": {
              "file_id": "gs://my-bucket/video.mp4",
              "format": "video/mp4",
              "detail": "high",
              "video_metadata": {
                "fps": 5,
                "start_offset": "10s",
                "end_offset": "60s"
              }
            }
          }
        ]
      }
    ]
  }'
```

</TabItem>
</Tabs>

## 用法 - PDF / 视频 / 音频等文件

通过 LiteLLM 传入任何 Vertex AI 支持的文件。

LiteLLM 支持通过 url 传入以下文件类型。

对 VertexAI 使用 `file` 消息类型 <SinceVersion v="1.65.1" />

```
Files with Cloud Storage URIs - gs://cloud-samples-data/generative-ai/image/boats.jpeg
Files with direct links - https://storage.googleapis.com/github-repo/img/gemini/intro/landmark3.jpg
Videos with Cloud Storage URIs - https://storage.googleapis.com/github-repo/img/gemini/multimodality_usecases_overview/pixel8.mp4
Base64 Encoded Local Files
```

<Tabs>
<TabItem value="sdk" label="SDK">

### **使用 `gs://` 或任意 URL**
```python
from litellm import completion

response = completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "You are a very professional document summarization specialist. Please summarize the given document."},
                {
                    "type": "file",
                    "file": {
                        "file_id": "gs://cloud-samples-data/generative-ai/pdf/2403.05530.pdf",
                        "format": "application/pdf" # OPTIONAL - specify mime-type
                    }
                },
            ],
        }
    ],
    max_tokens=300,
)

print(response.choices[0])
```

### **使用 base64**
```python
from litellm import completion
import base64
import requests

# URL of the file
url = "https://storage.googleapis.com/cloud-samples-data/generative-ai/pdf/2403.05530.pdf"

# Download the file
response = requests.get(url)
file_data = response.content

encoded_file = base64.b64encode(file_data).decode("utf-8")

response = completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "You are a very professional document summarization specialist. Please summarize the given document."},
                {
                    "type": "file",
                    "file": {
                        "file_data": f"data:application/pdf;base64,{encoded_file}", # 👈 PDF
                    }  
                },
                {
                    "type": "audio_input",
                    "audio_input": {
                        "audio_input": f"data:audio/mp3;base64,{encoded_file}", # 👈 AUDIO File ('file' message works as too)
                    }  
                },
            ],
        }
    ],
    max_tokens=300,
)

print(response.choices[0])
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入配置

```yaml
- model_name: {{gemini_flash}}
  litellm_params:
    model: vertex_ai/{{gemini_flash}}
    vertex_credentials: "/path/to/service_account.json"
```

2. 启动代理

```
litellm --config /path/to/config.yaml
```

3. 测试一下！

**使用 `gs://`**
```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": "You are a very professional document summarization specialist. Please summarize the given document"
          },
          {
                "type": "file",
                "file": {
                    "file_id": "gs://cloud-samples-data/generative-ai/pdf/2403.05530.pdf",
                    "format": "application/pdf" # OPTIONAL
                }
            }
          }
        ]
      }
    ],
    "max_tokens": 300
  }'

```


```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": "You are a very professional document summarization specialist. Please summarize the given document"
          },
          {
                "type": "file",
                "file": {
                    "file_data": f"data:application/pdf;base64,{encoded_file}", # 👈 PDF
                },
            },
            {
                "type": "audio_input",
                "audio_input {
                    "audio_input": f"data:audio/mp3;base64,{encoded_file}", # 👈 AUDIO File ('file' message works as too)
                }  
            },
    ]
      }
    ],
    "max_tokens": 300
  }'

```
</TabItem>
</Tabs>


## 旧版 PaLM 2 与 Gemini 1.x 模型

Google 已在 Vertex AI 上退役 PaLM 2 系列模型（`chat-bison`、`codechat-bison`、`text-bison`、`code-bison`、`code-gecko`）以及 Gemini 1.0 和 1.5 模型，它们也已从 LiteLLM 模型映射中移除。不带前缀的名称（如 `completion('chat-bison', messages)` 或 `completion('gemini-1.5-pro', messages)`）会报 `LLM Provider NOT provided` 错误，带 `vertex_ai/` 前缀的形式则会收到 Vertex AI 返回的 404。请改用当前的 Gemini 模型，例如 `completion('vertex_ai/gemini-2.5-pro', messages)`

## **嵌入模型**

#### 嵌入用法

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import litellm
from litellm import embedding
litellm.vertex_project = "hardy-device-38811" # Your Project ID
litellm.vertex_location = "us-central1"  # proj location

response = embedding(
    model="vertex_ai/textembedding-gecko",
    input=["good morning from litellm"],
)
print(response)
```
</TabItem>

<TabItem value="proxy" label="LiteLLM PROXY">


1. 将模型添加到 config.yaml
```yaml
model_list:
  - model_name: snowflake-arctic-embed-m-long-1731622468876
    litellm_params:
      model: vertex_ai/<your-model-id>
      vertex_project: "adroit-crow-413218"
      vertex_location: "us-central1"
      vertex_credentials: adroit-crow-413218-a956eef1a2a8.json

litellm_settings:
  drop_params: True
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 使用 OpenAI Python SDK 或 Langchain Python SDK 发起请求

```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

response = client.embeddings.create(
    model="snowflake-arctic-embed-m-long-1731622468876",
    input = ["good morning from litellm", "this is another item"],
)

print(response)
```


</TabItem>
</Tabs>

#### 支持的嵌入模型
[这里](https://github.com/BerriAI/litellm/blob/57f37f743886a0249f630a6792d49dffc2c5d9b7/model_prices_and_context_window.json#L835) 列出的所有模型均受支持

| 模型名称               | 函数调用                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| text-embedding-004 | `embedding(model="vertex_ai/text-embedding-004", input)` | 
| text-multilingual-embedding-002 | `embedding(model="vertex_ai/text-multilingual-embedding-002", input)` | 
| textembedding-gecko | `embedding(model="vertex_ai/textembedding-gecko", input)` | 
| textembedding-gecko-multilingual | `embedding(model="vertex_ai/textembedding-gecko-multilingual", input)` | 
| textembedding-gecko-multilingual@001 | `embedding(model="vertex_ai/textembedding-gecko-multilingual@001", input)` | 
| textembedding-gecko@001 | `embedding(model="vertex_ai/textembedding-gecko@001", input)` | 
| textembedding-gecko@003 | `embedding(model="vertex_ai/textembedding-gecko@003", input)` | 
| text-embedding-preview-0409 | `embedding(model="vertex_ai/text-embedding-preview-0409", input)` |
| text-multilingual-embedding-preview-0409 | `embedding(model="vertex_ai/text-multilingual-embedding-preview-0409", input)` | 
| 微调或自定义嵌入模型 | `embedding(model="vertex_ai/<your-model-id>", input)` | 

### 支持的 OpenAI（统一）参数

| [参数](https://docs.litellm.ai/docs/embedding/supported_embedding#litellmembedding-的输入参数) | 类型 | [Vertex 对应参数](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) |
|-------|-------------|--------------------|
| `input` | **string or List[string]** | `instances` |
| `dimensions` | **int** | `output_dimensionality` |
| `input_type` | **Literal["RETRIEVAL_QUERY","RETRIEVAL_DOCUMENT", "SEMANTIC_SIMILARITY", "CLASSIFICATION", "CLUSTERING", "QUESTION_ANSWERING", "FACT_VERIFICATION"]** | `task_type` |

#### 结合 OpenAI（统一）参数使用


<Tabs>
<TabItem value="sdk" label="SDK">

```python
response = litellm.embedding(
    model="vertex_ai/text-embedding-004",
    input=["good morning from litellm", "gm"],
    input_type = "RETRIEVAL_DOCUMENT",
    dimensions=1,
)
```
</TabItem>
<TabItem value="proxy" label="LiteLLM PROXY">


```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

response = client.embeddings.create(
    model="text-embedding-004", 
    input = ["good morning from litellm", "gm"],
    dimensions=1,
    extra_body = {
        "input_type": "RETRIEVAL_QUERY",
    }
)

print(response)
```
</TabItem>
</Tabs>


### 支持的 Vertex 专属参数

| 参数 | 类型 |
|-------|-------------|
| `auto_truncate` | **bool** |
| `task_type` | **Literal["RETRIEVAL_QUERY","RETRIEVAL_DOCUMENT", "SEMANTIC_SIMILARITY", "CLASSIFICATION", "CLUSTERING", "QUESTION_ANSWERING", "FACT_VERIFICATION"]** |
| `title` | **str** |

#### 使用 Vertex 专属参数（指定 `task_type` 和 `title`）

你可以向嵌入模型传入任意 Vertex 专属参数，只需像下面这样把它们传给嵌入函数即可：

[包含全部嵌入参数的 Vertex AI 官方文档](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body)

<Tabs>
<TabItem value="sdk" label="SDK">

```python
response = litellm.embedding(
    model="vertex_ai/text-embedding-004",
    input=["good morning from litellm", "gm"],
    task_type = "RETRIEVAL_DOCUMENT",
    title = "test",
    dimensions=1,
    auto_truncate=True,
)
```
</TabItem>
<TabItem value="proxy" label="LiteLLM PROXY">


```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

response = client.embeddings.create(
    model="text-embedding-004", 
    input = ["good morning from litellm", "gm"],
    dimensions=1,
    extra_body = {
        "task_type": "RETRIEVAL_QUERY",
        "auto_truncate": True,
        "title": "test",
    }
)

print(response)
```
</TabItem>
</Tabs>

## **多模态嵌入**


已知限制：
- 每次请求仅支持 1 张图片 / 1 个视频
- 仅支持 GCS 或 base64 编码的图片 / 视频

### 用法

<Tabs>
<TabItem value="sdk" label="SDK">

使用 GCS 图片

```python
response = await litellm.aembedding(
    model="vertex_ai/multimodalembedding@001",
    input="gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png" # will be sent as a gcs image
)
```

使用 base64 编码的图片

```python
response = await litellm.aembedding(
    model="vertex_ai/multimodalembedding@001",
    input="data:image/jpeg;base64,..." # will be sent as a base64 encoded image
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM PROXY（统一端点）">

1. 将模型添加到 config.yaml
```yaml
model_list:
  - model_name: multimodalembedding@001
    litellm_params:
      model: vertex_ai/multimodalembedding@001
      vertex_project: "adroit-crow-413218"
      vertex_location: "us-central1"
      vertex_credentials: adroit-crow-413218-a956eef1a2a8.json

litellm_settings:
  drop_params: True
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 使用 OpenAI Python SDK 或 Langchain Python SDK 发起请求


<Tabs>

<TabItem value="OpenAI SDK" label="OpenAI SDK">

使用 GCS 图片 / 视频 URI 的请求

```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

# # request sent to model set on litellm proxy, `litellm --model`
response = client.embeddings.create(
    model="multimodalembedding@001", 
    input = "gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png",
)

print(response)
```

使用 base64 编码图片的请求

```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

# # request sent to model set on litellm proxy, `litellm --model`
response = client.embeddings.create(
    model="multimodalembedding@001", 
    input = "data:image/jpeg;base64,...",
)

print(response)
```

</TabItem>

<TabItem value="langchain" label="Langchain">

使用 GCS 图片 / 视频 URI 的请求
```python
from langchain_openai import OpenAIEmbeddings

embeddings_models = "multimodalembedding@001"

embeddings = OpenAIEmbeddings(
    model="multimodalembedding@001",
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",  # type: ignore
)


query_result = embeddings.embed_query(
    "gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png"
)
print(query_result)

```

使用 base64 编码图片的请求

```python
from langchain_openai import OpenAIEmbeddings

embeddings_models = "multimodalembedding@001"

embeddings = OpenAIEmbeddings(
    model="multimodalembedding@001",
    base_url="http://0.0.0.0:4000",
    api_key="sk-<your-litellm-api-key>",  # type: ignore
)


query_result = embeddings.embed_query(
    "data:image/jpeg;base64,..."
)
print(query_result)

```

</TabItem>

</Tabs>
</TabItem>


<TabItem value="proxy-vtx" label="LiteLLM PROXY（Vertex SDK）">

1. 将模型添加到 config.yaml
```yaml
default_vertex_config:
  vertex_project: "adroit-crow-413218"
  vertex_location: "us-central1"
  vertex_credentials: adroit-crow-413218-a956eef1a2a8.json
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 使用 OpenAI Python SDK 发起请求

```python
import vertexai

from vertexai.vision_models import Image, MultiModalEmbeddingModel, Video
from vertexai.vision_models import VideoSegmentConfig
from google.auth.credentials import Credentials


LITELLM_PROXY_API_KEY = "sk-<your-litellm-api-key>"
LITELLM_PROXY_BASE = "http://0.0.0.0:4000/vertex-ai"

import datetime

class CredentialsWrapper(Credentials):
    def __init__(self, token=None):
        super().__init__()
        self.token = token
        self.expiry = None  # or set to a future date if needed

    def refresh(self, request):
        pass

    def apply(self, headers, token=None):
        headers['Authorization'] = f'Bearer {self.token}'

    @property
    def expired(self):
        return False  # Always consider the token as non-expired

    @property
    def valid(self):
        return True  # Always consider the credentials as valid

credentials = CredentialsWrapper(token=LITELLM_PROXY_API_KEY)

vertexai.init(
    project="adroit-crow-413218",
    location="us-central1",
    api_endpoint=LITELLM_PROXY_BASE,
    credentials = credentials,
    api_transport="rest",

)

model = MultiModalEmbeddingModel.from_pretrained("multimodalembedding")
image = Image.load_from_file(
    "gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png"
)

embeddings = model.get_embeddings(
    image=image,
    contextual_text="Colosseum",
    dimension=1408,
)
print(f"Image Embedding: {embeddings.image_embedding}")
print(f"Text Embedding: {embeddings.text_embedding}")
```

</TabItem>
</Tabs>


### 文本 + 图片 + 视频嵌入

<Tabs>
<TabItem value="sdk" label="SDK">

文本 + 图片

```python
response = await litellm.aembedding(
    model="vertex_ai/multimodalembedding@001",
    input=["hey", "gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png"] # will be sent as a gcs image
)
```

文本 + 视频

```python
response = await litellm.aembedding(
    model="vertex_ai/multimodalembedding@001",
    input=["hey", "gs://my-bucket/embeddings/supermarket-video.mp4"] # will be sent as a gcs image
)
```

图片 + 视频

```python
response = await litellm.aembedding(
    model="vertex_ai/multimodalembedding@001",
    input=["gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png", "gs://my-bucket/embeddings/supermarket-video.mp4"] # will be sent as a gcs image
)
```


</TabItem>
<TabItem value="proxy" label="LiteLLM PROXY（统一端点）">

1. 将模型添加到 config.yaml
```yaml
model_list:
  - model_name: multimodalembedding@001
    litellm_params:
      model: vertex_ai/multimodalembedding@001
      vertex_project: "adroit-crow-413218"
      vertex_location: "us-central1"
      vertex_credentials: adroit-crow-413218-a956eef1a2a8.json

litellm_settings:
  drop_params: True
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 使用 OpenAI Python SDK 或 Langchain Python SDK 发起请求


文本 + 图片

```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

# # request sent to model set on litellm proxy, `litellm --model`
response = client.embeddings.create(
    model="multimodalembedding@001", 
    input = ["hey", "gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png"],
)

print(response)
```

文本 + 视频
```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

# # request sent to model set on litellm proxy, `litellm --model`
response = client.embeddings.create(
    model="multimodalembedding@001", 
    input = ["hey", "gs://my-bucket/embeddings/supermarket-video.mp4"],
)

print(response)
```

图片 + 视频
```python
import openai

client = openai.OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://0.0.0.0:4000")

# # request sent to model set on litellm proxy, `litellm --model`
response = client.embeddings.create(
    model="multimodalembedding@001", 
    input = ["gs://cloud-samples-data/vertex-ai/llm/prompts/landmark1.png", "gs://my-bucket/embeddings/supermarket-video.mp4"],
)

print(response)
```

</TabItem>
</Tabs>

## **微调 API**


| 属性 | 说明 |
|----------|---------|
| 描述 | 使用 OpenAI Python SDK 在 Vertex AI（`/tuningJobs`）上创建微调任务 |
| Vertex 微调文档 | [Vertex 微调](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/tuning#create-tuning) |

### 用法

Vertex AI 只在 `us` 与 `eu` 多区域位置微调 Gemini 3 模型，因此请把 `vertex_location` 设为其中之一。

#### 1. 在 config.yaml 中添加 `finetune_settings`
```yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/fake
      api_key: fake-key
      api_base: https://exampleopenaiendpoint-production.up.railway.app/

# 👇 Key change: For /fine_tuning/jobs endpoints
finetune_settings:
  - custom_llm_provider: "vertex_ai"
    vertex_project: "adroit-crow-413218"
    vertex_location: "us"
    vertex_credentials: "/Users/ishaanjaffer/Downloads/adroit-crow-413218-a956eef1a2a8.json"
```

#### 2. 创建微调任务

<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python
ft_job = await client.fine_tuning.jobs.create(
    model="{{gemini_flash}}",                  # Vertex model you want to fine-tune
    training_file="gs://cloud-samples-data/ai-platform/generative_ai/gemini/text/sft_train_data.jsonl",                 # file_id from create file response
    extra_body={"custom_llm_provider": "vertex_ai"}, # tell litellm proxy which provider to use
)
```
</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/fine_tuning/jobs \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -d '{
    "model": "{{gemini_flash}}",
    "training_file": "gs://cloud-samples-data/ai-platform/generative_ai/gemini/text/sft_train_data.jsonl",
    "custom_llm_provider": "vertex_ai"
    }'
```
</TabItem>

</Tabs>


**进阶用法：向 Vertex AI API 传入 `adapter_size`**

设置 `n_epochs`、`learning_rate_multiplier`、`adapter_size` 等超参数。详见 [Vertex 高级超参数](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/tuning#advanced_use_case)


<Tabs>
<TabItem value="openai" label="OpenAI Python SDK">

```python

ft_job = client.fine_tuning.jobs.create(
    model="{{gemini_flash}}",                  # Vertex model you want to fine-tune
    training_file="gs://cloud-samples-data/ai-platform/generative_ai/gemini/text/sft_train_data.jsonl",                 # file_id from create file response
    hyperparameters={
        "n_epochs": 3,                      # epoch_count on Vertex
        "learning_rate_multiplier": 0.1,    # learning_rate_multiplier on Vertex
        "adapter_size": "ADAPTER_SIZE_ONE"  # type: ignore, vertex specific hyperparameter
    },
    extra_body={"custom_llm_provider": "vertex_ai"},
)
```
</TabItem>

<TabItem value="curl" label="curl">

```shell
curl http://localhost:4000/v1/fine_tuning/jobs \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    -d '{
    "model": "{{gemini_flash}}",
    "training_file": "gs://cloud-samples-data/ai-platform/generative_ai/gemini/text/sft_train_data.jsonl",
    "custom_llm_provider": "vertex_ai",
    "hyperparameters": {
        "n_epochs": 3,
        "learning_rate_multiplier": 0.1,
        "adapter_size": "ADAPTER_SIZE_ONE"
    }
    }'
```
</TabItem>

</Tabs>

## 标签


Google 允许你在 `generateContent` 和 `streamGenerateContent` 调用中附加自定义元数据。这一机制在 Vertex AI 上尤其有用：它可以按多个不同的应用或用户分别追踪成本与用量。


### 用法

你可以在发给 LiteLLM 的请求中传入 `labels` 或 `metadata` 字段来使用这项功能。

如果客户端在发给 LiteLLM 的请求中设置了 `labels` 字段，LiteLLM 会把 `labels` 字段原样传给 Vertex AI 后端。

如果客户端在发给 LiteLLM 的请求中设置了 `metadata` 字段且未设置 `labels` 字段，LiteLLM 会用 `metadata` 中所有字符串类型的键值对填充 `labels` 字段，再传给 Vertex AI 后端。


下面是一个演示 labels 用法的 JSON 请求示例：

```json
{
    "model": "{{gemini_flash}}",
    "messages": [
        { "role": "user", "content": "respond in 20 words. who are you?" }
    ],
    "labels": {
        "client_app": "acme_comp_financial_app",
        "department": "finance",
        "project": "acme_ai"
    }
}
```

### 按密钥、团队、组织与项目身份标记请求

代理可以代你从发起调用的虚拟密钥（virtual key）中提取标签，让 Cloud Billing 按密钥、团队、组织和项目拆分 Vertex AI 成本，覆盖本节末尾列出的路由，客户端无需任何改动 <SinceVersion v="1.111.0" />。该功能默认关闭。在 `litellm_settings` 下列出要发送的字段：

```yaml
litellm_settings:
  vertex_request_label_fields:
    - user_api_key_alias
    - user_api_key_team_alias
    - user_api_key_org_alias
    - user_api_key_project_alias
    - spend_logs_metadata
```

在这份配置下，用密钥 `chargeback` 发出的请求，若该密钥属于团队 `AI Platform`、组织 `ml-org`、项目 `support-bot`，且密钥元数据把 `spend_logs_metadata` 设为 `{"cost-center": "cc-1234"}`，到达 Vertex AI 时会带上这些标签：

```json
{
    "user_api_key_alias": "chargeback",
    "user_api_key_team_alias": "ai_platform",
    "user_api_key_org_alias": "ml-org",
    "user_api_key_project_alias": "support-bot",
    "cost-center": "cc-1234"
}
```

| 字段 | 标签值 |
|-------|-------------|
| `user_api_key_alias` | 虚拟密钥的别名 |
| `user_api_key_team_id`、`user_api_key_team_alias` | 密钥所属的团队 |
| `user_api_key_org_id`、`user_api_key_org_alias` | 密钥所属的组织 |
| `user_api_key_project_id`、`user_api_key_project_alias` | 密钥所属的项目 |
| `spend_logs_metadata` | 请求的 [`spend_logs_metadata`](../proxy/cost_tracking.md#自定义花费日志元数据) 中的每一对文本值 |

某个字段在请求上没有值时（例如密钥不属于任何团队时的 `user_api_key_team_alias`）会被省略；被设为空字符串的字段则带着空值发送。[Bedrock 身份字段列表](./bedrock.md#从代理转发密钥团队与组织标识)中的其他文本类 `user_api_key_*` 字段同样可用，但作为标签效果不佳。`user_api_key_hash` 会被截断到 63 个字符，因此不再与花费日志对应；邮箱与路由中的 `@`、`.`、`/` 会替换成 `_`；而 `user_api_key_end_user_id` 这类按用户区分的 id 会撞到下文的 Google 取值上限。此外，`user_api_key_end_user_id` 本身由调用方通过 `user` 字段设置，并非由代理担保的身份。`spend_logs_metadata` 是添加自有维度（如成本中心）的方式：在密钥或团队的 `metadata` 中设置一次，LiteLLM 就会把它合并进用该密钥发出的每个请求；请求上直接传的值优先于密钥与团队的默认值。

Vertex AI 会先按你列出的顺序拿到身份标签，再拿到上方[标签](#标签)一节中调用方的标签，然后是 `spend_logs_metadata` 键值对。若其中有相同键，排在前面的胜出。LiteLLM 最多发送 64 个标签（Vertex AI 对 Google 模型可接受的上限），在 Claude 与 Mistral 上最多 32 个（这些标签放进 `X-Vertex-AI-Labels` 请求头）。身份标签总能占到一个位置。在 Claude 与 Mistral 上，调用方的标签只来自 `/chat/completions` 上的 `labels` 字段，或调用方发送的 `X-Vertex-AI-Labels` 请求头；在 `/v1/messages` 上则只来自该请求头。Claude 还会发送你在[从请求元数据标记 Claude 请求](#从请求元数据标记-claude-请求)中列出的 `metadata` 键，而 Mistral 从不从 `metadata` 取标签。调用方可以在请求体的 `extra_headers` 中携带该请求头，或在代理转发客户端请求头时作为 HTTP 请求头发送（在 `general_settings` 下设置 `forward_client_headers_to_llm_api: true`，或在 `litellm_settings.model_group_settings.forward_client_headers_to_llm_api` 下列出该模型组）。请求头与 `labels` 字段同时到达时，请求头优先于 `labels` 字段。

该设置开启期间，以任意大小写形式以 `user_api_key_` 开头的键都为代理保留，因此调用方带有这种键的标签或 `spend_logs_metadata` 键值对会被丢弃，调用方无法借标签伪造身份。只有身份标签受到这种保护。调用方仍可以通过发送自己的 `spend_logs_metadata` 或同键标签来替换 `cost-center` 这类 `spend_logs_metadata` 标签，因此做不容调用方更改的计费分摊（chargeback）时，请使用团队或项目身份标签。在 Claude 与 Mistral 上，LiteLLM 会把调用方的 `X-Vertex-AI-Labels` 请求头当作它的标签读取，并以自己的请求头取而代之。不是 base64 编码 JSON 的请求头会被丢弃，LiteLLM 改用调用方的 `labels` 字段。在 LiteLLM 添加标签的其他所有场景中，标签都放进请求体，并丢弃调用方的 `X-Vertex-AI-Labels` 请求头，因此该请求头无法把伪造的身份标签带进 Vertex AI。

身份与 `spend_logs_metadata` 文本会转为小写，除字母、数字、`_`、`-` 之外的每个字符都会变成 `_`（包括写成独立字符的声调与元音附加符号，以及 `ʰ` 这类修饰字母），并截断到 63 个字符，因此 `AI Platform` 这样的团队别名会变成合法的标签值 `ai_platform`。转换后不以字母开头的 `spend_logs_metadata` 键会被丢弃。仅在大小写或这些字符上有差异的两个别名（如 `AI Platform` 与 `ai.platform`）会共享同一个标签值，因此当团队确切名称很重要时请同时列出 `user_api_key_team_id`。调用方自己的标签按原样发送，与该设置关闭时一样。

Google 在结算账号的生命周期内为每个标签键最多保留 1,000 个不同取值，超过后可能不做通知就丢弃该键，因此请不要把按请求区分的 id 放进 `spend_logs_metadata` 和调用方标签。拥有超过 1,000 个虚拟密钥的代理在 `user_api_key_alias` 上也会触及该上限，请改为列出团队、组织或项目字段。标签只在按量付费请求上进入 Cloud Billing。Google 按标签计费的端点是：Gemini 的 `generateContent`、`streamGenerateContent` 与 `interactions.create`，Claude 与 Mistral 等合作模型的 `rawPredict` 与 `streamRawPredict`，仅 Imagen 用的 `predict`，以及 Veo 用的 `predictLongRunning`；因此 Vertex AI 会忽略 LiteLLM 随文本与多模态嵌入发送的标签，它们不会出现在 Cloud Billing 中。Google 没有说明送往 Discovery Engine 排序 API 的重排序标签或批处理任务标签是否会出现在那里。

该设置覆盖 Gemini、Claude 与 Mistral（含 Codestral）上的 `/chat/completions`、`/v1/messages`、`/v1/responses` 与 `/v1/completions`，Google GenAI 的 `generateContent` 与 `streamGenerateContent` 路由，Interactions API，文本与多模态嵌入，图像生成与图像编辑，Veo 视频生成，Gemini 语音转写，重排序，批处理，以及 `/vertex_ai` 透传路由，不覆盖其他路由。在透传上，LiteLLM 只标记 POST 请求。它把标签加进 `generateContent`、`streamGenerateContent`、`predict`、`predictLongRunning` 与批处理任务创建的请求体，以及 Claude 与 Mistral 的 `rawPredict`、`streamRawPredict` 的 `X-Vertex-AI-Labels` 请求头——调用方在请求体中发送的 `labels` 也会移进该请求头。对其他已经带有标签的透传 POST 请求体，它也会重写其中的标签，因此调用方无法在那里伪造身份。其他合作模型与自定义端点上的 `rawPredict`、`streamRawPredict`，以及 `PATCH`、`PUT` 请求，都按调用方发送的原样发出。批处理任务的标签只来自代理，绝不来自随批处理请求发送的 `metadata`。其余所有 Vertex AI 路由上的请求都不带身份标签，包括 AI21、Llama 等其他合作模型，Gemma 与 Model Garden 对话模型，Agent Engine、RAG Engine 与向量存储，微调，Chirp 语音转写、语音与实时，以及 `gemini-embedding-2`。

### 从请求元数据标记 Claude 请求

Gemini 会按[用法](#用法)所述，把请求 `metadata` 中的每一对文本值都变成标签。Claude 不这么做，因为客户端的 `metadata` 里可能包含不该进入 Cloud Billing 的文本。作为替代，请在 `vertex_request_label_fields` 中与身份字段一起列出允许 Claude 发送的 `metadata` 键 <SinceVersion v="1.115.0" />：

```yaml
litellm_settings:
  vertex_request_label_fields:
    - user_api_key_team_alias
    - team
    - env
```

在这份配置下，用属于团队 `AI Platform` 的密钥发出如下请求：

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "vertex-claude",
    "messages": [{"role": "user", "content": "hi"}],
    "metadata": {"team": "Triage", "env": "prod", "customer_email": "jane@example.com"}
  }'
```

到达 Vertex AI 时会带上这个 `X-Vertex-AI-Labels` 请求头（解码后所示）：

```json
{"user_api_key_team_alias": "ai_platform", "team": "triage", "env": "prod"}
```

`customer_email` 不在清单里，所以不会被发送。用 Python SDK 时，只需把这些键值对放进 `metadata={"requester_metadata": {...}}`。

LiteLLM 会按客户端实际发送的 `metadata` 键精确匹配清单中的每个名称，因此 `Team` 与 `team` 是两个独立条目。这些标签随后经历与身份标签相同的改写，且每个键/值截断到 128 字节（若标签会违反 Google 的规则，Claude 会返回 400）。这些标签排在身份标签与 `spend_logs_metadata` 标签之后，按你列出的顺序占用 32 个位置中的剩余名额。LiteLLM 自己的 id（如 `session_id`、`trace_id`、`litellm_call_id`）、日志集成读取的按调用区分的 id（如 `run_id`、`span_id`）、`user_ip` 或 `requester_ip_address` 中的终端用户 IP，以及以 `user_api_key_` 开头的键，即使被列出也绝不会成为 Claude 标签。`labels` 字段或调用方设置的 `X-Vertex-AI-Labels` 请求头会取代 `metadata` 标签；在 `additional_drop_params` 中含有 `labels` 的部署则不会从 `metadata` 发送任何标签。`/v1/messages` 上的 Claude 请求不会发送 `metadata` 标签。

列出任何一个 `metadata` 键都会开启该设置，因此也会影响上一节中的其他路由。Gemini 对话、嵌入与重排序都会发送 `metadata` 中的每一对文本值。Gemini 图像生成、多模态嵌入与 Google GenAI 路由同样会发送（只要该设置开启就会发送）。



## 补充

### 使用 `GOOGLE_APPLICATION_CREDENTIALS`
下面这段代码用于把服务账号凭据存入 `GOOGLE_APPLICATION_CREDENTIALS` 环境变量：


```python
import os
import tempfile

def load_vertex_ai_credentials():
  # Define the path to the vertex_key.json file
  print("loading vertex ai credentials")
  filepath = os.path.dirname(os.path.abspath(__file__))
  vertex_key_path = filepath + "/vertex_key.json"

  # Read the existing content of the file or create an empty dictionary
  try:
      with open(vertex_key_path, "r") as file:
          # Read the file content
          print("Read vertexai file path")
          content = file.read()

          # If the file is empty or not valid JSON, create an empty dictionary
          if not content or not content.strip():
              service_account_key_data = {}
          else:
              # Attempt to load the existing JSON content
              file.seek(0)
              service_account_key_data = json.load(file)
  except FileNotFoundError:
      # If the file doesn't exist, create an empty dictionary
      service_account_key_data = {}

  # Create a temporary file
  with tempfile.NamedTemporaryFile(mode="w+", delete=False) as temp_file:
      # Write the updated content to the temporary file
      json.dump(service_account_key_data, temp_file, indent=2)

  # Export the temporary file as GOOGLE_APPLICATION_CREDENTIALS
  os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = os.path.abspath(temp_file.name)
```


### 使用 GCP 服务账号

:::info

[使用 Terraform 在 Google Cloud Run 上部署 LiteLLM](../proxy/deploy/terraform.md#gcp)。

:::

1. 找出绑定到该 Google Cloud Run 服务的服务账号

<Image img={require('../../img/gcp_acc_1.png')} />

2. 获取该服务账号的完整邮箱地址

3. 接着进入 IAM & Admin > Manage Resources，选中承载 Google Cloud Run 服务的顶层项目

点击 `Add Principal`

<Image img={require('../../img/gcp_acc_2.png')}/>

4. 将该服务账号指定为主体（principal），角色选择 Vertex AI User

<Image img={require('../../img/gcp_acc_3.png')}/>

完成后，当你在 Google Cloud Run 服务中部署新容器时，LiteLLM 将自动获得访问所有 Vertex AI 端点的权限。


感谢 @[Darien Kindlund](https://www.linkedin.com/in/kindlund/) 提供本教程

## **Rerank API**

Vertex AI 通过 Discovery Engine API 支持重排序（rerank），为文档检索提供语义排序能力。

### 设置

设置你的 Google Cloud 项目 ID：

```bash
export VERTEXAI_PROJECT="your-project-id"
```

### 用法

```python
from litellm import rerank

# Using the latest model (recommended)
response = rerank(
    model="vertex_ai/semantic-ranker-default@latest",
    query="What is Google Gemini?",
    documents=[
        "Gemini is a cutting edge large language model created by Google.",
        "The Gemini zodiac symbol often depicts two figures standing side-by-side.",
        "Gemini is a constellation that can be seen in the night sky."
    ],
    top_n=2,
    return_documents=True  # Set to False for ID-only responses
)

# Using specific model versions
response_v003 = rerank(
    model="vertex_ai/semantic-ranker-default-003",
    query="What is Google Gemini?",
    documents=documents,
    top_n=2
)

print(response.results)
```

### 参数

| 参数 | 类型 | 说明 |
|-----------|------|-------------|
| `model` | string | 模型名称（如 `vertex_ai/semantic-ranker-default@latest`） |
| `query` | string | 搜索查询 |
| `documents` | list | 待排序的文档 |
| `top_n` | int | 返回的前 N 个结果数量 |
| `return_documents` | bool | 返回完整内容（True）还是仅返回 ID（False） |

### 支持的模型

- `semantic-ranker-default@latest`
- `semantic-ranker-fast@latest` 
- `semantic-ranker-default-003`
- `semantic-ranker-default-002`

模型详细规格见 [Google Cloud 排序 API 文档](https://cloud.google.com/generative-ai-app-builder/docs/ranking#rank_or_rerank_a_set_of_records_according_to_a_query)。

### 代理用法

添加到你的 `config.yaml`：

```yaml
model_list:
  - model_name: semantic-ranker-default@latest
    litellm_params:
      model: vertex_ai/semantic-ranker-default@latest
      vertex_ai_project: "your-project-id"
      vertex_ai_location: "us-central1"
      vertex_ai_credentials: "path/to/service-account.json"
```

启动代理：

```bash
litellm --config /path/to/config.yaml
```

用 curl 测试：

```bash
curl http://0.0.0.0:4000/rerank \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "semantic-ranker-default@latest",
    "query": "What is Google Gemini?",
    "documents": [
      "Gemini is a cutting edge large language model created by Google.",
      "The Gemini zodiac symbol often depicts two figures standing side-by-side.",
      "Gemini is a constellation that can be seen in the night sky."
    ],
    "top_n": 2
  }'
```
