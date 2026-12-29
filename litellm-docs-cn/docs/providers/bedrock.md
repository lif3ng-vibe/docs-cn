---
title: "AWS Bedrock API 搭配 LiteLLM AI 网关"
sidebar_label: "Bedrock"
description: "通过 Python SDK 或 AI 网关，用 LiteLLM 调用任意 AWS Bedrock 模型。在 config.yaml 中配置 boto3 或 API 密钥认证，支持流式、工具调用与 thinking。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# AWS Bedrock
所有 Bedrock 模型（Anthropic、Meta、Deepseek、Mistral、Amazon 等）均受支持

| 属性 | 详情 |
|-------|-------|
| 描述 | Amazon Bedrock 是一项全托管服务，提供多种高性能基础模型（FM）供选择。 |
| LiteLLM 上的提供商路由 | `bedrock/`（GPT-5.6 及更新版本可用[原生 Chat Completions](#原生-chat-completions-路由)）、[`bedrock/chat_completions/`](#原生-chat-completions-路由)、[`bedrock/converse/`](#设置-converse--invoke-路由)、[`bedrock/invoke/`](#设置-converse--invoke-路由)、[`bedrock/converse_like/`](#通过内部代理调用不兼容-bedrock-url)、`bedrock/llama/`、`bedrock/deepseek_r1/`、`bedrock/qwen3/`、[`bedrock/qwen2/`](./bedrock_imported.md#qwen2-导入模型)、[`bedrock/openai/`](./bedrock_imported.md#openai-兼容导入模型qwen-25-vl-等)、[`bedrock/moonshot`](./bedrock_imported.md#moonshot-kimi-k2-thinking) |
| 提供商文档 | [Amazon Bedrock ↗](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) |
| 支持的 OpenAI 端点 | `/chat/completions`、`/completions`、`/embeddings`、`/images/generations`、`/v1/realtime`|
| Rerank 端点 | `/rerank` |
| 透传端点 | [支持](../pass_through/bedrock.md) |
| 错误指南 | [ThrottlingException（429）](https://docs.litellm.ai/docs/errors/bedrock/throttling-exception)、[AccessDeniedException（403）](https://docs.litellm.ai/docs/errors/bedrock/access-denied-exception)、[ValidationException（400）](https://docs.litellm.ai/docs/errors/bedrock/validation-exception)、[ServiceUnavailable 与超时](https://docs.litellm.ai/docs/errors/bedrock/service-unavailable-timeout) |


LiteLLM 处理 Bedrock 请求需要系统中安装 `boto3`
```shell
uv add boto3>=1.28.57
```

:::info

**Amazon Nova** 模型自 <SinceVersion v="1.53.5" /> 起可用。

:::

## 认证

:::info

LiteLLM 使用 boto3 处理认证。以下所有方式都受支持 - https://boto3.amazonaws.com/v1/documentation/api/latest/guide/credentials.html#credentials。

:::
 
除传统 boto3 认证方式外，LiteLLM 还支持 API 密钥认证。API 密钥的更多细节见[官方文档](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)。

方式 1：使用 AWS_BEARER_TOKEN_BEDROCK 环境变量

```bash
export AWS_BEARER_TOKEN_BEDROCK="your-api-key"
```

方式 2：对 completion、embedding、image_generation API 调用，通过 api_key 参数传入 API 密钥。

<Tabs>
<TabItem value="sdk" label="SDK">
```python
response = completion(
  model="bedrock/us.anthropic.{{anthropic}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}],
  api_key="your-api-key"
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">
```yaml
model_list:
  - model_name: bedrock-claude-sonnet-4-5
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      api_key: os.environ/AWS_BEARER_TOKEN_BEDROCK
```
</TabItem>
</Tabs>

## 新版 Claude 模型的数据保留模式

Bedrock 上部分较新的 Anthropic 模型，只有在把 AWS 账户的数据保留模式设为 `aws_review` 之后才能运行。AWS 将 Claude Fable 5、Claude Fable 5.1、Claude Fable 5.2 与 Claude Opus 5.6 列为需要该设置的模型。在 Claude Fable 5 之前发布的 Claude 模型则不需要。该设置保存在 AWS 侧，LiteLLM 无法替你设置，升级 LiteLLM 也不会改变它。

在你设置该模式之前，Bedrock 会以 `ValidationException` 拒绝对这些模型的所有请求，LiteLLM 会将其作为 `400` 返回：

```text
litellm.BadRequestError: BedrockException - {"message":"data retention mode 'default' is not available for this model"}
```

请使用 AWS CLI 在 LiteLLM 发送请求的每个区域（即部署的 `aws_region_name`）设置该模式，所用凭证需有权调用 `bedrock:PutAccountDataRetention`：

```bash
aws bedrock put-account-data-retention --mode aws_review --region us-east-1

# check the current mode
aws bedrock get-account-data-retention --region us-east-1
```

在 `aws_review` 模式下，AWS 会把这些模型的输入与输出在 AWS 内部保留最多 30 天，并可能加以审查，因为 Anthropic 把人工审查作为开放访问的前提。AWS 不会把它们发给 Anthropic。无需审查的模型保持原有处理方式。如果你已经设置旧版 `provider_data_share` 模式，它仍然有效，无需更改。

该设置按区域、按端点分别生效。[Bedrock mantle 路由](./bedrock_mantle.md)使用的 bedrock-mantle 端点保留独立的设置，且 Bedrock 项目可以覆盖账户级模式，因此你可以把审查限制在单个项目内。如果你的组织无法接受数据保留，请向你的 AWS 客户团队询问这些模型的零数据保留方案。完整模型清单、mantle 与项目命令以及 IAM 控制详见 AWS 文档中的 [Data retention](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html)。

## 用法

<a target="_blank" href="https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/LiteLLM_Bedrock.ipynb">
  <img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open In Colab"/>
</a>


```python
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
  model="bedrock/us.anthropic.{{anthropic}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}]
)
```

## LiteLLM 代理用法

以下是通过 LiteLLM 代理服务器（Proxy Server）调用 Bedrock 的方法

### 1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-sonnet-4-5
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
```

所有可用的认证参数：

```
aws_access_key_id: Optional[str],
aws_secret_access_key: Optional[str],
aws_session_token: Optional[str],
aws_region_name: Optional[str],
aws_session_name: Optional[str],
aws_profile_name: Optional[str],
aws_role_name: Optional[str],
aws_web_identity_token: Optional[str],
aws_bedrock_runtime_endpoint: Optional[str],
api_key: Optional[str],
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml
```
### 3. 测试


<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "bedrock-claude-v1",
      "messages": [
        {
          "role": "user",
          "content": "what llm are you"
        }
      ]
    }
'
```
</TabItem>
<TabItem value="openai" label="OpenAI v1.0.0+">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="bedrock-claude-v1", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
])

print(response)

```
</TabItem>
<TabItem value="langchain" label="Langchain">

```python
from langchain.chat_models import ChatOpenAI
from langchain.prompts.chat import (
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate,
)
from langchain.schema import HumanMessage, SystemMessage

chat = ChatOpenAI(
    openai_api_base="http://0.0.0.0:4000", # set openai_api_base to the LiteLLM Proxy
    model = "bedrock-claude-v1",
    temperature=0.1
)

messages = [
    SystemMessage(
        content="You are a helpful assistant that im using to make a test request to."
    ),
    HumanMessage(
        content="test from litellm. tell me why it's amazing in 1 sentence"
    ),
]
response = chat(messages)

print(response)
```
</TabItem>
</Tabs>

## 设置 temperature、top p 等参数

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
  model="bedrock/us.anthropic.{{anthropic}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}],
  temperature=0.7,
  top_p=1
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

**在 yaml 中设置**

```yaml
model_list:
  - model_name: bedrock-claude-v1
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      temperature: <your-temp>
      top_p: <your-top-p>
```

**在请求中设置**

```python

import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="bedrock-claude-v1", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
],
temperature=0.7,
top_p=1
)

print(response)

```

</TabItem>
</Tabs>

## 传递提供商特有参数

传给 litellm 的非 OpenAI 参数会被视为提供商特有参数，并作为 kwarg 放入请求体。[了解更多](https://docs.litellm.ai/docs/completion/input#litellm-specific-params)

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
  model="bedrock/us.anthropic.{{anthropic}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}],
  top_k=1 # PROVIDER-SPECIFIC PARAM
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

**在 yaml 中设置**

```yaml
model_list:
  - model_name: bedrock-claude-v1
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      top_k: 1 # PROVIDER-SPECIFIC PARAM
```

**在请求中设置**

```python

import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="bedrock-claude-v1", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
],
temperature=0.7,
extra_body={
    "top_k": 1 # PROVIDER-SPECIFIC PARAM
}
)

print(response)

```

</TabItem>
</Tabs>

## 用法 - 请求元数据

为 Bedrock 请求附加元数据，用于日志记录与成本归属。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
    model="bedrock/us.anthropic.{{anthropic}}",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
    requestMetadata={
        "cost_center": "engineering",
        "user_id": "user123"
    }
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

**在 yaml 中设置**

```yaml
model_list:
  - model_name: bedrock-claude-v1
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      requestMetadata:
        cost_center: "engineering"
```

**在请求中设置**

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="bedrock-claude-v1",
    messages=[{"role": "user", "content": "Hello"}],
    extra_body={
        "requestMetadata": {"cost_center": "engineering"}
    }
)
```

</TabItem>
</Tabs>

### 从代理转发密钥、团队与组织标识

<SinceVersion v="1.99.0" />

代理可以根据发起调用的虚拟密钥（virtual key）自动填写请求元数据，使 Bedrock 的[模型调用日志](https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html)与 LiteLLM 花费日志一样携带密钥、团队和组织归属，而客户端无需任何改动。该功能默认关闭。在 `litellm_settings` 下列出要转发的字段：

```yaml
litellm_settings:
  bedrock_request_metadata_fields:
    - user_api_key_org_alias
    - user_api_key_team_alias
    - user_api_key_alias
    - user_api_key_user_id
    - spend_logs_metadata
```

采用该配置后，用组织 `platform` 中团队 `growth` 的密钥发出的请求抵达 Bedrock 时会带有 `{"user_api_key_org_alias": "platform", "user_api_key_team_alias": "growth", "user_api_key_alias": "...", "user_api_key_user_id": "...", ...}`，外加该请求 `spend_logs_metadata` 中的每一对键值。

| 字段 | 转发的值 |
|-------|-----------------|
| `user_api_key_alias` | 虚拟密钥的别名 |
| `user_api_key_hash` | 哈希后的虚拟密钥，与花费日志中显示的值一致 |
| `user_api_key_user_id` | 拥有该密钥的内部用户 |
| `user_api_key_user_email` | 拥有该密钥的内部用户的邮箱 |
| `user_api_key_end_user_id` | 请求的最终用户（客户）id，调用方传入时才有 |
| `user_api_key_team_id`、`user_api_key_team_alias` | 密钥所属的团队 |
| `user_api_key_org_id`、`user_api_key_org_alias` | 密钥所属的组织 |
| `user_api_key_project_id`、`user_api_key_project_alias` | 密钥所属的项目 |
| `user_api_key_request_route` | 客户端调用的路由，例如 `/v1/chat/completions` |
| `user_api_key_budget_reset_at` | 密钥预算下次重置的 ISO 8601 时间 |
| `spend_logs_metadata` | 请求的 [`spend_logs_metadata`](../proxy/cost_tracking.md#自定义花费日志元数据) 中的每一对键值 |

只有文本字段会被转发，因为 Bedrock 只接受字符串值。数值型的花费与预算字段（`user_api_key_spend`、`user_api_key_max_budget` 及其用户与团队变体）和 `user_api_key_auth_metadata` 即使被列出也会被跳过。某次请求上没有值的字段（例如密钥不属于任何团队时的 `user_api_key_team_alias`）会被省略。

`spend_logs_metadata` 是在不改动智能体代码的情况下转发自有维度（如智能体、成本中心）的方式。在密钥或团队的 `metadata` 中设置一次，LiteLLM 就会把它合并进用该密钥发出的每个请求；请求上显式传入的值优先于密钥与团队的默认值。这些键值对随后会同时落入 LiteLLM 花费日志与 Bedrock。

Bedrock 允许每个请求最多 16 对键值，键与值最长 256 个字符，且只允许 `a-z A-Z 0-9`、空白符以及 `:_@$#=/+,.-`。身份字段排在最前，按你列出的顺序，因此总能占到位置。在 Converse 上，调用方传入的 `requestMetadata` 随后排，`spend_logs_metadata` 填满剩余位置；两者使用同一键时以先写入的值为准。违反 Bedrock 规则的身份字段或 `spend_logs_metadata` 键值对会被丢弃，请求仍然成功，因此含撇号的团队别名不会导致调用失败。调用方传入的格式非法的 `requestMetadata` 会像 Bedrock 那样返回 400，除非开启了 `drop_params`——那样只会丢弃其中非法的键值对。该设置关闭时，`/bedrock` 透传路由会把请求体原样发送，由 Bedrock 自行拒绝非法内容，而 chat completions 在 `drop_params` 下仍会丢弃非法键值对。以 `user_api_key_` 开头的键为代理保留，调用方无法借 `requestMetadata` 或 `spend_logs_metadata` 伪造身份，调用方发送的任何 `X-Amzn-Bedrock-Request-Metadata` 请求头都会被替换。

LiteLLM 在 Converse 上把元数据写入 `requestMetadata` 请求体字段，在 Invoke 上写入需签名的 `X-Amzn-Bedrock-Request-Metadata` 请求头，覆盖 `/chat/completions`、`/v1/messages`，以及自 `v1.108.0` 起 `/bedrock` [透传路由](../pass_through/bedrock.md)的 `converse`、`converse-stream`、`invoke`、`invoke-with-response-stream` 动作。在透传 Invoke 调用上，若调用方的请求体已有 `requestMetadata`，LiteLLM 会改用请求体字段。在所有 Invoke 路由上，会把导致请求头超出 Bedrock 8500 字符上限的键值对从尾部丢弃，因此身份字段始终会被发送。该设置开启期间，默认走[原生 Chat Completions 路由](#原生-chat-completions-路由)的模型会改走 Converse，因为该端点没有请求元数据。AWS 不支持在 `bedrock-mantle` 模型上使用请求元数据。

AWS 只有在调用所在区域启用模型调用日志记录时才会记录请求元数据，且它不会出现在 Cost Explorer 或 CUR 中。`user_api_key_user_email` 与 `user_api_key_hash` 会进入你的 AWS 日志，LiteLLM 无法删除它们，因此除非确有必要，否则不要转发这两个字段。

## 用法 - 函数调用 / 工具调用

LiteLLM 通过 Bedrock 的 Converse 与 Invoke API 支持工具调用。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# set env
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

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
    model="bedrock/us.anthropic.{{anthropic}}",
    messages=messages,
    tools=tools,
    tool_choice="auto",
)
# Add any assertions, here to check response args
print(response)
assert isinstance(response.choices[0].message.tool_calls[0].function.name, str)
assert isinstance(
    response.choices[0].message.tool_calls[0].function.arguments, str
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-3-7
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}} # for bedrock invoke, specify `bedrock/invoke/<model>`
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "bedrock-claude-3-7",
  "messages": [
    {
      "role": "user",
      "content": "What'\''s the weather like in Boston today?"
    }
  ],
  "tools": [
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
              "description": "The city and state, e.g. San Francisco, CA"
            },
            "unit": {
              "type": "string",
              "enum": ["celsius", "fahrenheit"]
            }
          },
          "required": ["location"]
        }
      }
    }
  ],
  "tool_choice": "auto"
}'

```


</TabItem>
</Tabs>


## 用法 - 视觉

```python
from litellm import completion

# set env
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""


def encode_image(image_path):
    import base64

    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode("utf-8")


image_path = "../proxy/cached_logo.jpg"
# Getting the base64 string
base64_image = encode_image(image_path)
resp = litellm.completion(
    model="bedrock/us.anthropic.{{anthropic}}",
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
print(f"\nResponse: {resp}")
```


## 用法 - "thinking" / 推理内容

目前仅 Anthropic 的 Claude 3.7 Sonnet、DeepSeek R1 与 GPT-OSS 模型支持此功能。

<SinceVersion v="1.61.20" />

会在 `message` 与 `delta` 对象中返回 2 个新字段：
- `reasoning_content` - 字符串 - 响应的推理内容
- `thinking_blocks` - 对象列表（仅 Anthropic）- 响应的思考块

每个对象包含以下字段：
- `type` - Literal["thinking"] - 思考块的类型
- `thinking` - 字符串 - 响应的思考内容，同时也会在 `reasoning_content` 中返回
- `signature` - 字符串 - 由 Anthropic 返回的 base64 编码字符串。

若传入了 'thinking' 内容，Anthropic 在后续调用中会要求提供 `signature`（仅在使用 `thinking` 搭配工具调用时需要）。[了解更多](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking#understanding-thinking-blocks)

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# set env
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""


resp = completion(
    model="bedrock/us.anthropic.{{anthropic}}",
    messages=[{"role": "user", "content": "What is the capital of France?"}],
    reasoning_effort="low",
)

print(resp)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-3-7
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      reasoning_effort: "low" # EITHER HERE OR ON REQUEST
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "bedrock-claude-3-7",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "reasoning_effort": "low" # EITHER HERE OR ON CONFIG.YAML
  }'
```

</TabItem>
</Tabs>


**预期响应**

与 [Anthropic API 响应](../providers/anthropic#用法---思考--reasoning_content)相同。

```python
{
    "id": "chatcmpl-c661dfd7-7530-49c9-b0cc-d5018ba4727d",
    "created": 1740640366,
    "model": "us.anthropic.{{anthropic}}",
    "object": "chat.completion",
    "system_fingerprint": null,
    "choices": [
        {
            "finish_reason": "stop",
            "index": 0,
            "message": {
                "content": "The capital of France is Paris. It's not only the capital city but also the largest city in France, serving as the country's major cultural, economic, and political center.",
                "role": "assistant",
                "tool_calls": null,
                "function_call": null,
                "reasoning_content": "The capital of France is Paris. This is a straightforward factual question.",
                "thinking_blocks": [
                    {
                        "type": "thinking",
                        "thinking": "The capital of France is Paris. This is a straightforward factual question.",
                        "signature": "EqoBCkgIARABGAIiQL2UoU0b1OHYi+yCHpBY7U6FQW8/FcoLewocJQPa2HnmLM+NECy50y44F/kD4SULFXi57buI9fAvyBwtyjlOiO0SDE3+r3spdg6PLOo9PBoMma2ku5OTAoR46j9VIjDRlvNmBvff7YW4WI9oU8XagaOBSxLPxElrhyuxppEn7m6bfT40dqBSTDrfiw4FYB4qEPETTI6TA6wtjGAAqmFqKTo="
                    }
                ]
            }
        }
    ],
    "usage": {
        "completion_tokens": 64,
        "prompt_tokens": 42,
        "total_tokens": 106,
        "completion_tokens_details": null,
        "prompt_tokens_details": null
    }
}
```

### 向 Anthropic 模型传递 `thinking`

与 [Anthropic API 响应](../providers/anthropic#用法---思考--reasoning_content)相同。

## 用法 - `/chat/completions` 中的 Bedrock 搜索引用

如果你的工具会返回搜索来源，并希望在最终的助手响应里带上引用元数据，请在 `role: "tool"` 消息上传入 `search_results`。

### 请求结构

```json
{
  "model": "bedrock-claude-3-7",
  "messages": [
    {
      "role": "user",
      "content": "What is XX?"
    },
    {
      "role": "assistant",
      "tool_calls": [
        {
          "id": "tooluse_a4rBqeZNRTKj2lTskvaO4H",
          "type": "function",
          "function": {
            "name": "RAGRequest",
            "arguments": "{\"query\":\"What is Apptio?\"}"
          }
        }
      ]
    },
    {
      "role": "tool",
      "tool_call_id": "tooluse_a4rBqeZNRTKj2lTskvaO4H",
      "content": "XX is a company that makes calls to Bedrock using passthrough APIs via LiteLLM",
      "search_results": [
        {
          "source": "https://www.xx.com/about",
          "title": "About XX",
          "content": [
            {
              "text": "XX is a company that makes calls to Bedrock using passthrough APIs via LiteLLM"
            }
          ],
          "citations": {
            "enabled": true
          }
        }
      ]
    }
  ]
}
```

### 返回结果

LiteLLM 在 `message.content` 中返回常规助手文本，在 `message.annotations` 中返回引用元数据：

```json
{
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "XX is a technology business management company...",
        "annotations": [
          {
            "type": "url_citation",
            "url_citation": {
              "start_index": 0,
              "end_index": 42,
              "title": "About XX",
              "url": "https://www.xx.com/about"
            }
          }
        ]
      }
    }
  ]
}
```

:::note
如果只发送普通的 `tool.content` 文本（不带 `search_results`），你仍会得到正常回答，但不会有结构化的引用标注。
:::


## 用法 - Anthropic Beta 功能

LiteLLM 通过 `anthropic-beta` 请求头支持 AWS Bedrock 上的 Anthropic beta 功能，从而可以使用如下实验性特性：

- **1M 上下文窗口** - 最多 100 万 token 上下文（Claude Opus 4.6、Sonnet 4.5、Sonnet 4）
- **计算机使用工具** - 能操作计算机界面的 AI
- **省 token 工具** - 更高效的工具使用方式
- **扩展输出** - 最多 128K 输出 token
- **增强思考** - 更强的推理能力

### 支持的 Beta 功能

| Beta 功能 | 请求头取值 | 兼容模型 | 说明 |
|--------------|-------------|------------------|-------------|
| 1M 上下文窗口 | `context-1m-2025-08-07` | Claude Opus 4.6、Sonnet 4.5、Sonnet 4 | 启用 100 万 token 上下文窗口 |
| 计算机使用（最新） | `computer-use-2025-01-24` | Claude 3.7 Sonnet | 最新的计算机使用工具 |
| 计算机使用（旧版） | `computer-use-2024-10-22` | Claude 3.5 Sonnet v2 | 面向 Claude 3.5 的计算机使用工具 |
| 省 token 工具 | `token-efficient-tools-2025-02-19` | Claude 3.7 Sonnet | 更高效的工具使用 |
| 交错思考 | `interleaved-thinking-2025-05-14` | Claude 4 系列 | 增强的思考能力 |
| 扩展输出 | `output-128k-2025-02-19` | Claude 3.7 Sonnet | 最多 128K 输出 token |
| 开发者思考 | `dev-full-thinking-2025-05-14` | Claude 4 系列 | 面向开发者的原始思考模式 |

<Tabs>
<TabItem value="sdk" label="SDK">

**单个 Beta 功能**

```python keep-model-ids
from litellm import completion
import os

# set env
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

# Use 1M context window with Claude Sonnet 4
response = completion(
    model="bedrock/anthropic.claude-sonnet-4-20250514-v1:0",
    messages=[{"role": "user", "content": "Hello! Testing 1M context window."}],
    max_tokens=100,
    extra_headers={
        "anthropic-beta": "context-1m-2025-08-07"  # Enable 1M context
    }
)
```

**多个 Beta 功能**

```python keep-model-ids
from litellm import completion

# Combine multiple beta features (comma-separated)
response = completion(
    model="bedrock/converse/anthropic.claude-3-5-sonnet-20241022-v2:0",
    messages=[{"role": "user", "content": "Testing multiple beta features"}],
    max_tokens=100,
    extra_headers={
        "anthropic-beta": "computer-use-2024-10-22,context-1m-2025-08-07"
    }
)
```

**搭配 Beta 功能的计算机使用工具**

```python keep-model-ids
from litellm import completion

# Computer use tools automatically add computer-use-2024-10-22
# You can add additional beta features
response = completion(
    model="bedrock/converse/anthropic.claude-3-5-sonnet-20241022-v2:0",
    messages=[{"role": "user", "content": "Take a screenshot"}],
    tools=[{
        "type": "computer_20241022",
        "name": "computer",
        "display_width_px": 1920,
        "display_height_px": 1080
    }],
    extra_headers={
        "anthropic-beta": "context-1m-2025-08-07"  # Additional beta feature
    }
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

**在 YAML 配置中设置**

```yaml keep-model-ids
model_list:
  - model_name: claude-sonnet-4-1m
    litellm_params:
      model: bedrock/anthropic.claude-sonnet-4-20250514-v1:0
      extra_headers:
        anthropic-beta: "context-1m-2025-08-07"  # Enable 1M context

  - model_name: claude-computer-use
    litellm_params:
      model: bedrock/converse/anthropic.claude-3-5-sonnet-20241022-v2:0
      extra_headers:
        anthropic-beta: "computer-use-2024-10-22,context-1m-2025-08-07"

general_settings:
  forward_client_headers_to_llm_api: true  # Required for client-side header forwarding
```

**在请求中设置**

```python
import openai

client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="claude-sonnet-4-1m",
    messages=[{
        "role": "user", 
        "content": "Testing 1M context window"
    }],
    extra_headers={
        "anthropic-beta": "context-1m-2025-08-07"
    }
)
```

:::info
**关于客户端请求头转发**：使用代理并从客户端（如 OpenAI SDK）发送 `anthropic-beta` 请求头时，需要在代理的 `general_settings` 中启用 `forward_client_headers_to_llm_api: true`。这样代理才会从 HTTP 请求中提取请求头并转发给底层 LLM 提供商。
:::

</TabItem>
</Tabs>

:::info

Beta 功能可能需要你的 AWS 账户具备特殊访问权限或授权。部分功能只在特定 AWS 区域可用。可用性与访问要求请查阅 [AWS Bedrock 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-anthropic-claude-messages-request-response.html)。

:::

### 工具调用的即时输入流式

默认情况下，Claude 会先缓冲工具调用的完整输入 JSON 再开始流式输出，因此一次较大的工具调用（比如写入大文件）可能让流长时间静默，足以触发客户端的读取超时。在工具上设置 `eager_input_streaming: true` 后，其输入会边生成边流式输出。LiteLLM 会在所有 Bedrock 路由上（Converse 与 Invoke，`/v1/chat/completions`、`/v1/messages` 与 `/v1/responses`）把该标记转换为 `fine-grained-tool-streaming-2025-05-14` beta，因此对 Bedrock 上的所有 Claude 模型都有效，包括那些拒绝该逐工具字段的旧模型。该 beta 作用于整个请求：只要有一个工具设置了它，所有工具的输入都会即时流式输出，且在块结束前流式增量可能是残缺的 JSON。

<Tabs>
<TabItem value="sdk" label="SDK">

```python keep-model-ids
from litellm import completion

response = completion(
    model="bedrock/us.anthropic.claude-sonnet-4-5-20250929-v1:0",
    messages=[{"role": "user", "content": "Write a 2000 word README to docs/README.md"}],
    tools=[{
        "type": "function",
        "function": {
            "name": "write_file",
            "parameters": {
                "type": "object",
                "properties": {"path": {"type": "string"}, "content": {"type": "string"}},
                "required": ["path", "content"],
            },
        },
        "eager_input_streaming": True,
    }],
    stream=True,
)
for chunk in response:
    print(chunk.choices[0].delta.tool_calls)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

**在 YAML 配置中设置**

```yaml keep-model-ids
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.claude-sonnet-4-5-20250929-v1:0  # bedrock/converse/ and bedrock/invoke/ work too
```

**OpenAI 格式，`/v1/chat/completions`**

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "bedrock-claude",
    "messages": [{"role": "user", "content": "Write a 2000 word README to docs/README.md"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "write_file",
        "parameters": {
          "type": "object",
          "properties": {"path": {"type": "string"}, "content": {"type": "string"}},
          "required": ["path", "content"]
        }
      },
      "eager_input_streaming": true
    }],
    "stream": true
  }'
```

**Anthropic 格式，`/v1/messages`**

```bash
curl http://0.0.0.0:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: $LITELLM_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "bedrock-claude",
    "max_tokens": 4096,
    "messages": [{"role": "user", "content": "Write a 2000 word README to docs/README.md"}],
    "tools": [{
      "name": "write_file",
      "input_schema": {
        "type": "object",
        "properties": {"path": {"type": "string"}, "content": {"type": "string"}},
        "required": ["path", "content"]
      },
      "eager_input_streaming": true
    }],
    "stream": true
  }'
```

**OpenAI Responses 格式，`/v1/responses`**

```bash
curl http://0.0.0.0:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "bedrock-claude",
    "input": "Write a 2000 word README to docs/README.md",
    "tools": [{
      "type": "function",
      "name": "write_file",
      "parameters": {
        "type": "object",
        "properties": {"path": {"type": "string"}, "content": {"type": "string"}},
        "required": ["path", "content"]
      },
      "eager_input_streaming": true
    }],
    "stream": true
  }'
```

</TabItem>
</Tabs>


## 用法 - 结构化输出 / JSON 模式

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import os 
from pydantic import BaseModel

# set env
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

class CalendarEvent(BaseModel):
  name: str
  date: str
  participants: list[str]

class EventsList(BaseModel):
    events: list[CalendarEvent]

response = completion(
  model="bedrock/global.anthropic.{{anthropic}}", # specify invoke via `bedrock/invoke/global.anthropic.{{anthropic}}`
  response_format=EventsList,
  messages=[
    {"role": "system", "content": "You are a helpful assistant designed to output JSON."},
    {"role": "user", "content": "Who won the world series in 2020?"}
  ],
)
print(response.choices[0].message.content)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-3-7
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}} # specify invoke via `bedrock/invoke/<model_name>` 
      aws_access_key_id: os.environ/CUSTOM_AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/CUSTOM_AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/CUSTOM_AWS_REGION_NAME
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "bedrock-claude-3-7",
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful assistant designed to output JSON."
      },
      {
        "role": "user",
        "content": "Who won the worlde series in 2020?"
      }
    ],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "math_reasoning",
        "description": "reason about maths",
        "schema": {
          "type": "object",
          "properties": {
            "steps": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "explanation": { "type": "string" },
                  "output": { "type": "string" }
                },
                "required": ["explanation", "output"],
                "additionalProperties": false
              }
            },
            "final_answer": { "type": "string" }
          },
          "required": ["steps", "final_answer"],
          "additionalProperties": false
        },
        "strict": true
      }
    }
  }'
```
</TabItem>
</Tabs>

## 用法 - 延迟优化推理

<SinceVersion v="1.65.1" />

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="bedrock/anthropic.{{anthropic}}",
    messages=[{"role": "user", "content": "What is the capital of France?"}],
    performanceConfig={"latency": "optimized"},
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-3-7
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      performanceConfig: {"latency": "optimized"} # EITHER HERE OR ON REQUEST
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "bedrock-claude-3-7",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "performanceConfig": {"latency": "optimized"} # EITHER HERE OR ON CONFIG.YAML
  }'
```

</TabItem>
</Tabs>

## 用法 - 服务层级

通过 `serviceTier` 控制 Bedrock 请求的处理层级。Bedrock 接受 `priority`、`default`、`flex` 或 `reserved`。

- `priority`：以溢价获得更高优先级的处理
- `default`：标准处理层级，请求未指定层级时 Bedrock 也使用它
- `flex`：面向可容忍更高延迟的工作负载的成本优化处理
- `reserved`：为你的 AWS 账户预先购买的容量。需要由 AWS 客户团队开通，超出预留部分的流量会按标准层级运行。

Bedrock 的每个层级都按模型售卖，因此在固定某个层级之前，请先在 [Bedrock 服务层级指南](https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html)中查看对应模型的页面。

[Bedrock ServiceTier API 参考](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ServiceTier.html)

### 兼容 OpenAI 的 `service_tier` 参数

LiteLLM 也支持 OpenAI 风格的 `service_tier` 参数，并按下表把它映射为 Bedrock 原生的 `serviceTier` 格式，自 <SinceVersion v="1.111.0" /> 起，1.108.x LTS 线则自 `v1.108.26` 起。层级名不区分大小写。

| OpenAI `service_tier` | Bedrock `serviceTier` |
|-----------------------|----------------------|
| `"priority"` | `{"type": "priority"}` |
| `"default"` | `{"type": "default"}` |
| `"standard"` | `{"type": "default"}` |
| `"standard_only"` | `{"type": "default"}` |
| `"flex"` | `{"type": "flex"}` |
| `"reserved"` | `{"type": "reserved"}` |
| `"auto"` 或 `null` | 不发送，由 Bedrock 选用其默认层级 |
| 其他任何取值 | 返回 400 错误；开启 `drop_params` 时则被丢弃 |

在 v1.111.0 之前（1.108.x LTS 线为 v1.108.2 之前），LiteLLM 会把 `"auto"` 透传为 `{"type": "default"}`，透传 `priority`、`default` 与 `flex`，并无报错地丢弃其他所有取值（包括 `"reserved"`）。从 v1.108.2 到 v1.108.25，`"standard"` 以及任何大小写不同的名称（如 `"Priority"`）会返回 400，或在开启 `drop_params` 时被丢弃。在 v1.111.0 之前（LTS 线为 v1.108.26 之前），`bedrock/invoke/` 的 Nova 模型完全没有层级概念，因此会按默认层级运行。

该表同样适用于 `bedrock/invoke/` 的 Nova 模型（LiteLLM 在 `X-Amzn-Bedrock-Service-Tier` 请求头中发送层级），也适用于 `bedrock/invoke/` 的 Qwen 模型以及 Ministral 3、Magistral、Devstral 2、Voxtral 与 Mistral Large 3 模型（层级以字符串形式放在请求体中，最早见于 `v1.114.0-rc.1`）。<SinceVersion v="1.114.0" /> `bedrock/invoke/` 的 Kimi 模型会把 `service_tier` 原样发给 Bedrock，不套用该表、不返回 400，`drop_params` 也不会预先丢弃它（但下文的重试逻辑同样适用于它们）。其余 `bedrock/invoke/` 模型（包括 Claude 与 `mistral.mistral-large-2407-v1:0` 等旧版 Mistral 模型）以及 `bedrock/mantle/`、`bedrock/claude_platform/` 模型在 `/v1/chat/completions` 上不接受 `service_tier`，因此只会得到常见的"参数不支持"400，或在开启 `drop_params` 时被丢弃。在 `/v1/messages` 上，LiteLLM 对 Bedrock Invoke 上的 Claude 模型总是丢弃 `service_tier`（这也是不带路由前缀的 `bedrock/` Claude 模型在该端点上走的路由），而 `bedrock/mantle/` 的 Claude 模型则把它原样透传给 Bedrock。

在[原生 Chat Completions 路由](#原生-chat-completions-路由)上，凡是[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)条目含 `input_cost_per_token_ultrafast` 的模型（如 `us.openai.gpt-6.2-astra`），`"ultrafast"` 也会原样发给 Bedrock，请求随后按 ultrafast 费率计费。该路由上的其他模型以及 Converse 上的所有模型仍把 `"ultrafast"` 当作"其他任何取值"处理。

对 Bedrock 原生 Responses 路由上的 GPT 模型发起的 `/v1/responses` 调用会把 `service_tier` 原样透传给 Bedrock，因此此时不涉及上表、400 以及下文的重试。`bedrock/openai/` 导入模型路由上的模型也会按原样收到该值（不套表、不返回 400），不过下文的重试对它们仍然适用。

通过 `/v1/files` 上传的批处理行会在上传时校验（自 <SinceVersion v="1.111.0" /> 起；1.108.x LTS 线为 `v1.108.26`）。Nova 或 Claude 行不接受层级；OpenAI 格式模型（如 gpt-oss）的行接受任意大小写的 `default`、`flex` 或 `priority`，其中 `standard` 与 `standard_only` 会作为 `default` 发送。`"auto"` 在任何行上都通过且不发送层级；其他层级会导致上传失败并返回 400，错误信息会指出文件行号，除非开启了 `drop_params`。

```python
from litellm import completion

# Using OpenAI-style service_tier parameter
response = completion(
    model="bedrock/converse/us.amazon.nova-2-lite-v1:0",
    messages=[{"role": "user", "content": "Hello!"}],
    service_tier="priority"  # Automatically translated to serviceTier={"type": "priority"}
)
```

### Bedrock 无法提供的服务层级

取值不在上表内的 `service_tier`（例如 `"ultrafast"`）会让 LiteLLM 在调用 Bedrock 之前就返回 400：

```json
{
  "error": {
    "message": "litellm.UnsupportedParamsError: converse/us.amazon.nova-2-lite-v1:0 does not support service_tier='ultrafast' on this Bedrock route, which takes auto, standard, or one of default, flex, priority, reserved. To drop unsupported params, set `litellm.drop_params = True`, or `drop_params: true` under `litellm_settings` in the proxy config.\n\nLiteLLM: model group 'nova-lite' failed with the error above. No fallback was attempted.",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

要丢弃该值并改在默认层级上运行请求，可在部署上设置 `drop_params: true`，或用 `litellm_settings.drop_params: true` 对每个模型生效。

```yaml
model_list:
  - model_name: nova-lite
    litellm_params:
      model: bedrock/converse/us.amazon.nova-2-lite-v1:0
      aws_region_name: us-east-1
      drop_params: true
```

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "nova-lite",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "service_tier": "ultrafast"
  }'
```

请求会在默认层级上返回 200，代理会记录日志 `Dropping service_tier='ultrafast' for converse/us.amazon.nova-2-lite-v1:0, since this Bedrock route does not serve it.`

Bedrock 支持但该模型不售卖的层级（如 Claude 模型上的 `priority`）会被送达 Bedrock 并返回 400。在 Converse 上错误信息为 `The provided service tier is not supported for this model.`，在原生 Chat Completions 路径上则为 `'priority' is not supported for 'service_tier' on this model`。开启 `drop_params` 后，收到上述任一信息的请求会被 LiteLLM 去掉层级后重试一次，从而在默认层级上运行。未开启 `drop_params` 时，调用方会收到 Bedrock 的 400。若拒绝信息是其他文案（`bedrock/invoke/` 模型可能返回），即使开启 `drop_params` 也会原样传给调用方。该重试最早见于 `v1.114.0-rc.1`。<SinceVersion v="1.114.0" />

在该表覆盖的路由上，`"reserved"` 总会送达 Bedrock。在 Converse 上，未为该模型购买预留的账户可能收到形如 `The provided model identifier is invalid.` 的 400，这是 Bedrock 针对 Nova 2 Lite 会返回的信息。该信息不属于上述两种，因此即使开启 `drop_params`，LiteLLM 也不会重试。若 `"reserved"` 的拒绝信息措辞与那两种一致，则会与其他层级一样被重试。

LiteLLM 成本表中没有任何 Bedrock 模型带 reserved 价格，因此 `reserved` 调用的花费按该模型 `default` 层级的费率追踪。要追踪预留容量的实际成本，需要按[自定义定价](../proxy/custom_pricing.md)的说明在该部署上设置 `input_cost_per_token` 与 `output_cost_per_token`。

### Bedrock 原生 `serviceTier` 参数

LiteLLM 会把原生的 `serviceTier` 按原样发给 Bedrock，因此上表（及其大小写匹配与 400）对它不适用。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="bedrock/converse/qwen.qwen3-235b-a22b-2507-v1:0",
    messages=[{"role": "user", "content": "What is the capital of France?"}],
    serviceTier={"type": "priority"},
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: qwen3-235b-priority
    litellm_params:
      model: bedrock/converse/qwen.qwen3-235b-a22b-2507-v1:0
      aws_region_name: ap-northeast-1
      serviceTier:
        type: priority
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "qwen3-235b-priority",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "serviceTier": {"type": "priority"}
  }'
```

</TabItem>
</Tabs>

## 用法 - Bedrock 防护栏

[在 LiteLLM 中使用 Bedrock 防护栏](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-converse-api.html)的示例

### 使用 `guarded_text` 进行选择性内容审核

LiteLLM 支持使用 `guarded_text` 内容类型进行选择性内容审核。你可以用它标记哪些用户内容需要由 Bedrock 防护栏评估。如下文所述，LiteLLM 自己也会标记部分内容。

以下规则仅在 LiteLLM 把请求发往 Bedrock Converse API 时适用，`/v1/chat/completions` 上的多数 Bedrock 对话模型走的正是这条路径。请勿在其他 Bedrock 路由上使用 `guarded_text`：
- 在 Invoke 路由上，LiteLLM 把 `guardrailConfig` 作为请求头发送。该路由覆盖带 `bedrock/invoke/` 前缀的模型、LiteLLM 默认发往 Invoke 的模型（例如 `bedrock/mistral.mistral-7b-instruct-v0:2`），以及发往 Claude 模型的大多数 `/v1/messages` 请求。Bedrock 会把防护栏应用于整个提示词，提示词攻击过滤器除外——AWS 只对[防护栏输入标签](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-tagging.html)内的输入运行这些过滤器，而 LiteLLM 不会添加这些标签。被拦截的请求会以 `finish_reason: "stop"` 返回（在 `/v1/messages` 上为 `stop_reason: "end_turn"`），内容为防护栏的拦截信息。对 `bedrock/invoke/` 的 Claude 模型，LiteLLM 会移除 `guarded_text` 部分，模型因此看不到这些内容。对 `bedrock/invoke/` 的 Nova 模型，`guarded_text` 部分会收到 Bedrock 的 400，除非设置了 `drop_params: true`，那样会作为纯文本发送。
- 其他路由（如 `bedrock/openai/`、`bedrock/mantle/`、`bedrock/claude_platform/`）不在本文讨论范围内。

**LiteLLM 如何构建 `guardContent` 块：**
- 用户消息中 `type: "guarded_text"` 的内容会作为 [`guardContent`](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ContentBlock.html) 块发给 Bedrock。
- system 或 assistant 消息中的 `guarded_text` 部分同样作为 `guardContent` 发送，模型能看到它，防护栏也会评估它。当该部分位于请求开头系统消息之后、且会成为消息中唯一的 `guardContent` 时，LiteLLM 会改为以纯文本发送，让 Bedrock 继续评估整段对话。<SinceVersion v="1.112.0" />
- 请求不含 `guardrailConfig` 时，Bedrock 会拒绝 `guardContent` 并返回 400。设置 `drop_params: true` 后，LiteLLM 会改为以纯文本发送 `guarded_text` 部分。<SinceVersion v="1.112.0" />
- 当最后一条消息是用户消息时，LiteLLM 还会把该消息的文本部分作为 `guardContent` 发送，并对其前紧邻的用户消息做同样处理。已含 `guarded_text` 部分的用户消息会按原样发送，因此其 `type: "text"` 部分保持纯文本。图片与文档永远不会被包装。
- 出现在 user、assistant 或 tool 消息之后的 system 消息会作为用户消息发送，因此上述规则同样适用于它。位于请求开头的 system 消息保持为 system 消息。<SinceVersion v="1.104.0" /> 当这样的 system 消息紧跟 assistant 消息或工具结果并结束请求时，只有当某条用户消息含 `guarded_text` 部分时，LiteLLM 才会把它作为 `guardContent` 发送；否则按纯文本发送，让 Bedrock 继续评估整段对话。<SinceVersion v="1.112.0" />
- 当请求包含工具结果但没有 `tools` 参数时，LiteLLM 会把每个工具结果转换为一条用户消息。前提是 `litellm.bedrock_neutralize_orphaned_tool_blocks` 为 `True`，这也是默认值。<SinceVersion v="1.103.0" /> 只有当某条用户消息含 `guarded_text` 部分，或 LiteLLM 按上文所述包装了末尾的用户消息时，LiteLLM 才会把这些文本作为 `guardContent` 发送，无论它们位于对话的哪个位置；否则按纯文本发送，让 Bedrock 继续评估整段对话。<SinceVersion v="1.112.0" />

**Bedrock 防护栏评估哪些内容：**
- 当请求至少含一个 `guardContent` 块时，Bedrock 防护栏只评估这些 `guardContent` 块，AWS 下文指出的例外情况除外。普通的 `type: "text"` 部分、图片与文档不会被评估，因此图片内容过滤器看不到与文本一同出现在最后一条用户消息中的图片。
- 当请求不含 `guardContent` 块时，Bedrock 防护栏会评估每条 user 与 assistant 消息的文本。
- 两种情况下，Bedrock 都不会评估请求开头 system 消息的纯文本，也不会评估通过 `tools` 参数发送的工具结果。

:::note
当请求含任意 `guardContent` 块时，Bedrock 防护栏只评估以下内容：
- user、assistant 与 system 消息中的 `guarded_text` 部分
- 请求以一条或多条用户消息结尾时，末尾那些不含 `guarded_text` 部分的用户消息的文本
- 未通过 `tools` 参数发送的每个工具结果，无论位于对话何处

更早的轮次，以及含 `guarded_text` 部分的消息中的 `type: "text"` 部分，都不会被评估。必须检查的内容请放入 `guarded_text` 部分，例如客户端可以编辑对话历史的场景。

只有当请求不含上述任何块时，Bedrock 才会评估每条 user 与 assistant 消息。这种情况的例子有：没有用户消息含 `guarded_text` 部分，且请求以 assistant 消息、工具结果或紧随其后的 system 消息结尾。评估整段对话可能增加延迟与成本。

AWS 指出，在某些配置下 `guardContent` 块之外的内容仍可能被评估，例如上下文接地检查（contextual grounding checks）。详见 [Include a guardrail with the Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-converse-api.html)。
:::

<Tabs>
<TabItem value="sdk" label="LiteLLM SDK">

```python
from litellm import completion

# set env
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
    model="us.anthropic.{{anthropic}}",
    messages=[
        {
            "content": "where do i buy coffee from? ",
            "role": "user",
        }
    ],
    max_tokens=10,
    guardrailConfig={
        "guardrailIdentifier": "ff6ujrregl1q", # The identifier (ID) for the guardrail.
        "guardrailVersion": "DRAFT",           # The version of the guardrail.
        "trace": "disabled",                   # The trace behavior for the guardrail. Can either be "disabled" or "enabled"
    },
)

# Selective guardrail usage with guarded_text - only specific content is evaluated
response_guard = completion(
    model="us.anthropic.{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What is the main topic of this legal document?"},
                {"type": "guarded_text", "text": "This      document contains sensitive legal information that should be moderated by guardrails."}
            ]
        }
    ],
    guardrailConfig={
        "guardrailIdentifier": "gr-abc123",
        "guardrailVersion": "DRAFT"
    }
)
```
</TabItem>
<TabItem value="proxy" label="Proxy 按请求设置">

```python

import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="us.anthropic.{{anthropic}}", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
],
temperature=0.7,
extra_body={
    "guardrailConfig": {
        "guardrailIdentifier": "ff6ujrregl1q", # The identifier (ID) for the guardrail.
        "guardrailVersion": "DRAFT",           # The version of the guardrail.
        "trace": "disabled",                   # The trace behavior for the guardrail. Can either be "disabled" or "enabled"
    },
}
)

print(response)
```
</TabItem>
<TabItem value="proxy-config" label="Proxy 按 config.yaml 设置">

1. 更新 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-v1
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/CUSTOM_AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/CUSTOM_AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/CUSTOM_AWS_REGION_NAME
      guardrailConfig: {
        "guardrailIdentifier": "ff6ujrregl1q", # The identifier (ID) for the guardrail.
        "guardrailVersion": "DRAFT",           # The version of the guardrail.
        "trace": "disabled",                   # The trace behavior for the guardrail. Can either be "disabled" or "enabled"
    }

```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```python

import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="bedrock-claude-v1", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
],
temperature=0.7
)

# For adding selective guardrail usage with guarded_text
response_guard = client.chat.completions.create(model="bedrock-claude-v1", messages = [
   {
            "role": "user",
            "content": [
                {"type": "text", "text": "What is the main topic of this legal document?"},
                {"type": "guarded_text", "text": "This document contains sensitive legal information that should be moderated by guardrails."}
            ]
  }
],
temperature=0.7
) 

print(response_guard)
```
</TabItem>
</Tabs>

## 用法 - "助手预填"

在 Bedrock 上使用 Anthropic 的 Claude 时，你可以在 `messages` 数组末尾加入一条 `assistant` 角色消息来"替 Claude 开口"。

:::info

返回的补全结果_**不会**_包含你的"预填"文本，因为它本身就是提示词的一部分。请记得把你的预填内容拼在 Claude 补全结果的前面。

:::

```python keep-model-ids
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

messages = [
    {"role": "user", "content": "How do you say 'Hello' in German? Return your answer as a JSON object, like this:\n\n{ \"Hello\": \"Hallo\" }"},
    {"role": "assistant", "content": "{"},
]
response = completion(model="bedrock/anthropic.claude-v2", messages=messages)
```

### 发送给 Claude 的提示词示例

```

Human: How do you say 'Hello' in German? Return your answer as a JSON object, like this:

{ "Hello": "Hallo" }

Assistant: {
```

## 用法 - "System" 消息
在 Bedrock 上使用 Anthropic 的 Claude 2.1 时，`system` 角色消息会被自动格式化到位。

```python keep-model-ids
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

messages = [
    {"role": "system", "content": "You are a snarky assistant."},
    {"role": "user", "content": "How do I boil water?"},
]
response = completion(model="bedrock/anthropic.claude-v2:1", messages=messages)
```

### 发送给 Claude 的提示词示例

```
You are a snarky assistant.

Human: How do I boil water?

Assistant:
```



## 用法 - 流式
```python
import os
from litellm import completion

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
  model="bedrock/us.anthropic.{{anthropic}}",
  messages=[{ "content": "Hello, how are you?","role": "user"}],
  stream=True
)
for chunk in response:
  print(chunk)
```

#### 流式输出块示例
```json
{
  "choices": [
    {
      "finish_reason": null,
      "index": 0,
      "delta": {
        "content": "ase can appeal the case to a higher federal court. If a higher federal court rules in a way that conflicts with a ruling from a lower federal court or conflicts with a ruling from a higher state court, the parties involved in the case can appeal the case to the Supreme Court. In order to appeal a case to the Sup"
      }
    }
  ],
  "created": null,
  "model": "us.anthropic.{{anthropic}}",
  "usage": {
    "prompt_tokens": null,
    "completion_tokens": null,
    "total_tokens": null
  }
}
```

## 跨区域推理

LiteLLM 为所有[受支持的 Bedrock 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference-support.html)提供 Bedrock [跨区域推理](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)支持。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 
import os 


os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""


litellm.set_verbose = True # SEE RAW REQUEST

response = completion(
    model="bedrock/us.anthropic.{{anthropic}}",
    messages=messages,
    max_tokens=10,
    temperature=0.1,
)

print("Final Response: {}".format(response))
```

</TabItem>
<TabItem value="proxy" label="PROXY">

#### 1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-claude-sonnet
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
```


#### 2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

#### 3. 测试


<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "bedrock-claude-sonnet",
      "messages": [
        {
          "role": "user",
          "content": "what llm are you"
        }
      ]
    }
'
```
</TabItem>
<TabItem value="openai" label="OpenAI v1.0.0+">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(model="bedrock-claude-sonnet", messages = [
    {
        "role": "user",
        "content": "this is a test request, write a short poem"
    }
])

print(response)

```
</TabItem>
<TabItem value="langchain" label="Langchain">

```python
from langchain.chat_models import ChatOpenAI
from langchain.prompts.chat import (
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate,
)
from langchain.schema import HumanMessage, SystemMessage

chat = ChatOpenAI(
    openai_api_base="http://0.0.0.0:4000", # set openai_api_base to the LiteLLM Proxy
    model = "bedrock-claude-sonnet",
    temperature=0.1
)

messages = [
    SystemMessage(
        content="You are a helpful assistant that im using to make a test request to."
    ),
    HumanMessage(
        content="test from litellm. tell me why it's amazing in 1 sentence"
    ),
]
response = chat(messages)

print(response)
```

</TabItem>
</Tabs>
</TabItem>
</Tabs>


## 设置 `converse` / `invoke` 路由

<SinceVersion v="1.53.5" />

LiteLLM 默认使用 `invoke` 路由；对支持 `converse` 的 Bedrock 模型则使用 `converse` 路由。

要显式指定路由，请使用 `bedrock/converse/<model>` 或 `bedrock/invoke/<model>`。

GPT-5.6 及更新版本是例外：它们默认走 AWS 的 OpenAI 兼容端点，`bedrock/chat_completions/<model>` 则可让 AWS 在该端点提供的其他模型也走这条路。参见[原生 Chat Completions 路由](#原生-chat-completions-路由)。


例如：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

completion(model="bedrock/converse/us.amazon.nova-pro-v1:0")
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: bedrock-model
    litellm_params:
      model: bedrock/converse/us.amazon.nova-pro-v1:0
```

</TabItem>
</Tabs>

## 原生 Chat Completions 路由

AWS 在一个 OpenAI 兼容端点 `https://bedrock-runtime.{region}.amazonaws.com/openai/v1/chat/completions` 上提供部分 Bedrock 模型。对这些模型，LiteLLM 可以把你的 `/chat/completions` 请求按到达时的形态直接发往该端点，而不必在 Converse 之间来回转换。转换次数更少，意味着延迟更低、参数丢失的环节更少。

| 模型 | LiteLLM 模型名 | 默认路由 |
|-------|--------------------|---------------|
| GPT-5.6 Sol、Terra、Luna | `bedrock/us.openai.gpt-5.6-sol`、`bedrock/global.openai.gpt-5.6-sol` 以及 `terra` / `luna` 变体 | 原生 Chat Completions |
| GPT-6 Sol、Astra、Luna | `bedrock/us.openai.gpt-6-sol`、`bedrock/global.openai.gpt-6-sol` 以及 `astra` / `luna` 变体 | 原生 Chat Completions |
| GPT-6.1 Sol | `bedrock/us.openai.gpt-6.1-sol`、`bedrock/global.openai.gpt-6.1-sol` | 原生 Chat Completions |
| GPT-OSS 20B、120B | `bedrock/openai.gpt-oss-20b-1:0`、`bedrock/openai.gpt-oss-120b-1:0` 以及 `us-gov.` profile id | Converse；原生 Chat Completions 用 `bedrock/chat_completions/openai.gpt-oss-20b-1:0` |
| Grok 4.6 | `bedrock/us.xai.grok-4.6`、`bedrock/global.xai.grok-4.6`、`bedrock/us-gov.xai.grok-4.6` | Converse；原生 Chat Completions 用 `bedrock/chat_completions/us.xai.grok-4.6` |
| 其余所有模型（Claude、Nova、Llama、Mistral 等） | `bedrock/<model-id>` | 与之前一样，Converse 或 Invoke |

GPT-5.6 及之后的模型（`openai.gpt-5.6-*`、`openai.gpt-6-*`、`openai.gpt-6.1-*` 及更新），只要其[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)条目的 `supported_endpoints` 中列有 `/v1/chat/completions`（与把模型纳入原生 `/v1/responses` 路由的是同一个键），就默认走原生路由。较老的 GPT ID、GPT-OSS 与 Grok 仍保持原来的 Converse 路由，除非你给模型加 `bedrock/chat_completions/` 前缀。`bedrock/converse/` 可把任何模型固定在 Converse 上。认证、区域、`aws_bedrock_runtime_endpoint` 与成本追踪在两条路由上完全一致。部署同时具有 `api_base` 与 `aws_bedrock_runtime_endpoint` 时，两条路由都以 runtime 端点为准，无论 `api_base` 是不是完整的 `/openai/v1/chat/completions` URL。Converse 一直是这样的行为，原生 Chat Completions 自 <SinceVersion v="1.112.0" /> 起、1.108.x LTS 线自 `v1.108.16` 起也是如此。同样的版本起，Converse 还会从主机上去掉末尾的 chat 或 Responses 路径，因此 `https://gateway.example.com/openai/v1/chat/completions` 这样的 `api_base` 会以 `https://gateway.example.com/model/<id>/converse` 调用（更早的版本会在 `/chat/completions` 之后追加 Converse 路径）。`AWS_BEDROCK_RUNTIME_ENDPOINT` 环境变量在每条路由上的优先级不同，[原生 Responses 一节](#原生-responses-api-上的-openai-模型)有明确说明。模型名中的区域路径（`bedrock/chat_completions/us-gov-west-1/openai.gpt-oss-20b-1:0`）工作方式相同：区域用于选择端点，其后的 id 就是 AWS 收到的内容，显式的 `aws_region_name` 仍优先于该路径。[Bedrock openai 导入模型路由](./bedrock_imported.md#openai-兼容导入模型qwen-25-vl-等)是导入模型专用的另一条路由，保持不变。

代价是 OpenAI 兼容端点对少数 Converse 功能没有对应物，因此一旦用到其中之一，LiteLLM 会在该请求上回退到 Converse：

| 请求特征 | 使用的路由 | 原因 |
|---------|------------|-----|
| 请求体含 `guardrailConfig` | Converse | AWS 在 OpenAI 兼容端点上以 `X-Amzn-Bedrock-Guardrail*` 请求头接收防护栏，并拒绝请求体中的 `guardrailConfig` 字段，因此 LiteLLM 让这类请求保持在 Converse 上，防护栏行为不变 |
| 请求体含 `requestMetadata`、`performanceConfig`、`serviceTier` 或 `outputConfig` | Converse | 这些 Converse 请求体字段在 OpenAI 兼容端点上会被当作格式非法的输入拒绝 |
| `litellm_settings` 中设置了 `bedrock_request_metadata_fields` | 每个请求都用 Converse | LiteLLM 只把运维侧的请求元数据写入 Converse 请求体 |
| 以应用推理配置文件 ARN 作为模型 | Converse | LiteLLM 无法从 ARN 判断它背后是哪个模型 |
| 在成本表没有 `"supports_bedrock_runtime_chat_completions_tools_with_reasoning": true` 的模型上（目前是 GPT-5.6、GPT-6 与 GPT-6.1 系列）使用带非 `"none"`（或未设置）`reasoning_effort` 的函数 `tools` | Converse | 对这些模型，AWS 只在 `reasoning_effort` 为 `"none"` 时才在 Chat Completions 上接受函数工具，而 GPT-6.1 完全不接受 `"none"`，因此其工具调用总是走 Converse；GPT-OSS 与 Grok 带有该标记，任何推理力度下都接受工具 |
| 任意模型上使用 `"type": "json_object"` 的 `response_format`（无论是否带 LiteLLM 的 `response_schema` 键） | Converse | AWS 的 OpenAI 兼容端点对 `json_object` 会返回 400，除非消息中含 "json" 一词，因此 LiteLLM 保持 Converse 的处理方式：带 `response_schema` 时会转换为一个强制 `json_tool_call` 工具并返回你要求的 JSON，不带 schema 的 `json_object` 行为与以前在 Converse 上相同 |
| 在成本表没有 `"supports_bedrock_runtime_chat_completions_response_format": true` 的模型上（目前是 GPT-OSS）使用 JSON schema 形式的 `response_format`（`{"type": "json_schema", ...}` 或 Pydantic 模型） | Converse | AWS 在 Chat Completions 上接受 GPT-OSS 的 `response_format`，但最终仍返回自由文本，因此 LiteLLM 保留 Converse 的模拟方式（强制 `json_tool_call` 工具）来返回你要求的 JSON；GPT-5.6 及更新模型与 Grok 带有该标记，会原生执行 schema |
| `stop` 停止序列 | Converse | Converse 把 `stop` 作为 `stopSequences` 转发，AWS 对这些模型会返回 400，与该路由出现之前一样；原生发送时，GPT-OSS 与 Grok 会把 `stop` 也作用于其隐藏推理并以空内容作答，这比报错更糟 |
| `top_k` 或 `additionalModelRequestFields` | Converse | 只有 Converse 会转发这些模型专属字段 |
| 在 `/chat/completions` 上使用 `thinking` 块 | Converse | OpenAI 兼容端点没有 `thinking` 字段；在 `/v1/messages` 上 LiteLLM 会把 `thinking` 映射为 `reasoning_effort`，请求保持原生 |
| `bedrock/converse/<model>` | Converse | 你显式要求的 |

在原生路由上你会看到：响应包含 AWS 自己的 `id` 与 `service_tier` 字段；工具调用 id 是 AWS 原生的（GPT-5.6 及更新系列与 Grok 为 `call_0`，GPT-OSS 为 `chatcmpl-tool-...`），而不是 `tooluse_...`；`max_tokens` 以 `max_completion_tokens` 发送；JSON schema 形式的 `response_format` 按你写的原样发送；`service_tier` 遵循[服务层级](#用法---服务层级)一节中的表，层级以字符串发送，最早见于 `v1.114.0-rc.1` <SinceVersion v="1.114.0" />（更早版本按你写的原样发送）；`n` 大于 1 不受支持（与 Converse 相同）；GPT-OSS 的推理以 `reasoning_content` 返回（LiteLLM 会把它从 AWS 返回的内联 `<reasoning>...</reasoning>` 前缀中拆出来），且没有仅 Converse 才有的 `thinking_blocks` 字段；消息中的 `http(s)://` 图片 URL 会被 LiteLLM 下载并以内联 `data:` URL 发送，因为该端点自身不抓取远程图片；Grok 会丢弃 `reasoning_effort: "none"`（它总是推理），而 `low`、`medium`、`high` 与 `xhigh` 都会照常发送。

在 GPT-5.6 及更新系列上，AWS 把 `temperature`、`top_p`、`frequency_penalty`、`presence_penalty`、`logprobs` 与 `top_logprobs` 同关闭推理绑定：`reasoning_effort: "none"` 时 LiteLLM 会按你写的原样发送；任何其他推理力度或未设置时，AWS 会返回 400，因此 LiteLLM 会提前返回 400 并指明这些参数，或在开启 `drop_params` 时丢弃它们。GPT-6.1 完全不接受 `"none"`，因此它在 Bedrock 上从不采样。Converse 在任何推理力度下都拒绝这些模型的 `temperature` 与 `top_p`，所以原生路由上的 `reasoning_effort: "none"` 是让它们采样的唯一办法。GPT-OSS 总是拒绝 `logit_bias`，Grok 总是拒绝各惩罚项，在任何推理力度下都一样，处理方式同样是返回 400 或丢弃。

要把 GPT-OSS 或 Grok 发往原生端点，请给模型加 `bedrock/chat_completions/` 前缀：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

completion(model="bedrock/chat_completions/openai.gpt-oss-20b-1:0", messages=[{"role": "user", "content": "Hello"}])
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: gpt-oss-20b-native
    litellm_params:
      model: bedrock/chat_completions/openai.gpt-oss-20b-1:0
```

</TabItem>
</Tabs>

要让 GPT-5.6 或更新模型在每次请求上都走 Converse，请显式设置路由：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

completion(model="bedrock/converse/us.openai.gpt-5.6-sol", messages=[{"role": "user", "content": "Hello"}])
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: gpt-5.6-sol-converse
    litellm_params:
      model: bedrock/converse/us.openai.gpt-5.6-sol
```

</TabItem>
</Tabs>

## user/assistant 交替消息

使用 `user_continue_message` 添加一条默认用户消息，适用于客户端（如 Autogen）可能不遵守"以用户消息开始、以用户消息结束"的 user/assistant 交替规则的场景。


```yaml
model_list:
  - model_name: "bedrock-claude"
    litellm_params:
      model: "bedrock/us.anthropic.{{anthropic}}"
      user_continue_message: {"role": "user", "content": "Please continue"}
```

或者

只需设置 `litellm.modify_params=True`，LiteLLM 就会用默认的 user_continue_message 自动处理。

```yaml
model_list:
  - model_name: "bedrock-claude"
    litellm_params:
      model: "bedrock/us.anthropic.{{anthropic}}"

litellm_settings:
   modify_params: true
```

测试！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "bedrock-claude",
    "messages": [{"role": "assistant", "content": "Hey, how's it going?"}]
}'
```

## 用法 - PDF / 文档理解

LiteLLM 为 Bedrock 模型提供文档理解支持 - [AWS Bedrock 文档](https://docs.aws.amazon.com/nova/latest/userguide/modalities-document.html)。

:::info

LiteLLM 支持所有 Bedrock 文档类型——

例如："pdf"、"csv"、"doc"、"docx"、"xls"、"xlsx"、"html"、"txt"、"md"

你也可以用 `image_url` 或 `base64` 两种形式传入。

:::

### url

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm.utils import supports_pdf_input, completion

# set aws credentials
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""


# pdf url
image_url = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"

# Download the file
response = requests.get(url)
file_data = response.content

encoded_file = base64.b64encode(file_data).decode("utf-8")

# model
model = "bedrock/us.anthropic.{{anthropic}}"

image_content = [
    {"type": "text", "text": "What's this file about?"},
    {
        "type": "file",
        "file": {
            "file_data": f"data:application/pdf;base64,{encoded_file}", # PDF
        }
    },
]


if not supports_pdf_input(model, None):
    print("Model does not support image input")

response = completion(
    model=model,
    messages=[{"role": "user", "content": image_content}],
)
assert response is not None
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "bedrock-model",
    "messages": [
        {"role": "user", "content": {"type": "text", "text": "What's this file about?"}},
        {
            "type": "file",
            "file": {
                "file_data": f"data:application/pdf;base64,{encoded_file}", # PDF
            }
        }
    ]
}'
```
</TabItem>
</Tabs>

### base64

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm.utils import supports_pdf_input, completion

# set aws credentials
os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""


# pdf url
image_url = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
response = requests.get(url)
file_data = response.content

encoded_file = base64.b64encode(file_data).decode("utf-8")
base64_url = f"data:application/pdf;base64,{encoded_file}"

# model
model = "bedrock/us.anthropic.{{anthropic}}"

image_content = [
    {"type": "text", "text": "What's this file about?"},
    {
        "type": "image_url",
        "image_url": base64_url, # OR {"url": base64_url}
    },
]


if not supports_pdf_input(model, None):
    print("Model does not support image input")

response = completion(
    model=model,
    messages=[{"role": "user", "content": image_content}],
)
assert response is not None
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "bedrock-model",
    "messages": [
        {"role": "user", "content": {"type": "text", "text": "What's this file about?"}},
        {
            "type": "image_url",
            "image_url": "data:application/pdf;base64,{b64_encoded_file}",
        }
    ]
}'
```
</TabItem>
</Tabs>


### OpenAI GPT OSS

| 属性 | 详情 |
|----------|---------|
| 提供商路由 | `bedrock/converse/openai.gpt-oss-20b-1:0`、`bedrock/converse/openai.gpt-oss-120b-1:0`；[原生 Chat Completions 路由](#原生-chat-completions-路由)用 `bedrock/chat_completions/openai.gpt-oss-20b-1:0` |
| 提供商文档 | [Amazon Bedrock ↗](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) |

<Tabs>
<TabItem value="sdk" label="SDK">

```python title="GPT OSS SDK Usage" showLineNumbers
from litellm import completion
import os

# Set AWS credentials
os.environ["AWS_ACCESS_KEY_ID"] = "your-aws-access-key"
os.environ["AWS_SECRET_ACCESS_KEY"] = "your-aws-secret-key"
os.environ["AWS_REGION_NAME"] = "us-east-1"

# GPT OSS 20B model
response = completion(
    model="bedrock/converse/openai.gpt-oss-20b-1:0",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
)
print(response.choices[0].message.content)

# GPT OSS 120B model  
response = completion(
    model="bedrock/converse/openai.gpt-oss-120b-1:0",
    messages=[{"role": "user", "content": "Explain machine learning in simple terms"}],
)
print(response.choices[0].message.content)
```

</TabItem>

<TabItem value="proxy" label="Proxy">

**1. 添加到配置**

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: gpt-oss-20b
    litellm_params:
      model: bedrock/converse/openai.gpt-oss-20b-1:0
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
      
  - model_name: gpt-oss-120b
    litellm_params:
      model: bedrock/converse/openai.gpt-oss-120b-1:0
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
```

**2. 启动代理**

```bash title="Start LiteLLM Proxy" showLineNumbers
litellm --config /path/to/config.yaml

# RUNNING at http://0.0.0.0:4000
```

**3. 测试！**

```bash title="Test GPT OSS via Proxy" showLineNumbers
curl --location 'http://0.0.0.0:4000/chat/completions' \
  --header "Authorization: Bearer $LITELLM_API_KEY" \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "gpt-oss-20b",
    "messages": [
      {
        "role": "user", 
        "content": "What are the key benefits of open source AI?"
      }
    ]
  }'
```

</TabItem>
</Tabs>

## 原生 Responses API 上的 OpenAI 模型

AWS 在 bedrock-runtime 自己的 Responses 端点 `https://bedrock-runtime.{region}.amazonaws.com/openai/v1/responses` 上提供其 OpenAI 模型。对已加入的模型，LiteLLM 会把你的 `/v1/responses` 请求按到达时的形态发往该端点，而不是经由 Chat Completions 桥接转换成 Converse。这正是仅 Responses 支持的参数得以生效的原因：`prompt_cache_key` 能抵达 Bedrock，重复调用会在 `usage.input_tokens_details` 中报告缓存 token，而桥接方式会返回 400 并报 `bedrock does not support parameters: ['prompt_cache_key']`。

模型通过其在[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)条目中的 `"supported_endpoints": ["/v1/responses"]` 加入。目前包括 GPT-5.4 及更新版本的 `us.` 与 `global.` 推理配置文件，以及成本表为 GPT-5.4 与 GPT-5.6 列出的 `us-gov.` 与 `in.` profile。因此 `bedrock/us.openai.gpt-6-astra` 与 `bedrock/global.openai.gpt-5.6-sol` 走原生路由，而 `bedrock/openai.gpt-oss-120b-1:0` 仍走桥接。该标记可以在代理上通过 `model_info`、或在 SDK 中通过 `litellm.register_model` 按部署覆盖，接入一个模型只需改一处 JSON。

认证、区域与成本追踪与 Converse 上的行为一致：SigV4 凭证，或以 `api_key` 形式传入的 Bedrock API 密钥，主机按区域所属分区选取。以 `/openai/v1/responses` 结尾的 `aws_bedrock_runtime_endpoint` 会被原样使用；以 `/v1/responses` 或 `/responses` 结尾的，其结尾会被改为 `/openai/v1/responses`。

部署同时具有 `api_base` 与 `aws_bedrock_runtime_endpoint` 时，以 runtime 端点为准（与 Converse 及原生 Chat Completions 的优先级一致）。LiteLLM 会先从主机上去掉末尾的 `/openai/v1/chat/completions`、`/v1/chat/completions` 或 `/chat/completions`，再追加 `/openai/v1/responses`，因此一份配置就能同时服务两条路由，自 <SinceVersion v="1.112.0" /> 起，1.108.x LTS 线自 `v1.108.16` 起。

```yaml keep-model-ids
model_list:
  - model_name: gpt-6.1-sol
    litellm_params:
      model: bedrock/us.openai.gpt-6.1-sol
      aws_region_name: us-east-1
      api_base: https://gateway.example.com/openai/v1/chat/completions
      aws_bedrock_runtime_endpoint: https://bedrock-vpce.example.com
```

自 v1.112.0 与 v1.108.16 起，对 `gpt-6.1-sol` 发送的 `POST /v1/responses` 会到 `https://bedrock-vpce.example.com/openai/v1/responses`，对其发送的 `POST /v1/chat/completions` 会到 `https://bedrock-vpce.example.com/openai/v1/chat/completions`。调用方随请求传入的 `api_base`（在 [`configurable_clientside_auth_params`](../proxy/clientside_auth.md) 允许时）不影响主机选择，LiteLLM 仍会把调用发往部署的 `aws_bedrock_runtime_endpoint`。若调用走 runtime 端点而非 `api_base`，`x-litellm-model-api-base` 响应头会标明 runtime 端点的主机。

`AWS_BEDROCK_RUNTIME_ENDPOINT` 环境变量在每条路由上的优先级不同，它与 `api_base` 的先后关系与 v1.112.0 之前相同。在 `/v1/responses` 上，部署自己的 `api_base` 优先于它。在原生 Chat Completions 上，它优先于不是完整 `/chat/completions` URL 的 `api_base`。在 Converse 上（包括原生模型按请求回退到 Converse 的情况），它优先于任何 `api_base`。因此，如果设置了该环境变量，而 `api_base` 是 `https://gateway.example.com` 这样的裸主机，那么 chat 调用会走环境变量中的主机，Responses 调用会走 `api_base`。自 v1.112.0 与 v1.108.16 起，像上例那样在部署上设置 `aws_bedrock_runtime_endpoint`，会让原生 Chat Completions、Converse 与 `/v1/responses` 都落在同一台主机上。

原生路由上的差异：`background` 会被丢弃并记录一条代理警告，因为 bedrock-runtime 拒绝该参数，桥接方式此前也从未转发它。<SinceVersion v="1.113.3" /> `web_search` 工具会带着其选项原样转发给 bedrock-runtime；更早的版本会丢弃它并记录警告。当调用方的 IAM 角色被授予 `bedrock-websearch:InvokeSearch` 时，Bedrock 才会执行 `web_search`。没有该权限、而客户端默认发送 `web_search` 的调用方（如 Codex）会收到 Bedrock 的 403 错误，与 Bedrock Mantle 一致。<SinceVersion v="1.117.0" /> Bedrock 只在 `us-east-1`、`us-east-2`、`us-west-2` 与 `us-gov-west-1` 运行 `web_search`；在其他区域，请求会以 Bedrock 的 400 错误失败，除非开启 `drop_params`，那样 LiteLLM 会移除 `web_search` 工具，模型在不搜索的情况下作答。`file_search` 仍使用 LiteLLM 的模拟实现。`input_image` 块、`function_call_output` 列表以及 `computer_call_output` 截图中的远程 `http(s)` 图片 URL 会被下载并内联为 data URI，因为 bedrock-runtime 只接受 `data:` 与 `s3://` 图片。流式行为与 OpenAI 相同。

<Tabs>
<TabItem value="sdk" label="SDK">

```python title="Native Responses API SDK Usage" showLineNumbers
import os
from litellm import responses

os.environ["AWS_ACCESS_KEY_ID"] = "your-aws-access-key"
os.environ["AWS_SECRET_ACCESS_KEY"] = "your-aws-secret-key"
os.environ["AWS_REGION_NAME"] = "us-east-1"

response = responses(
    model="bedrock/us.openai.gpt-6-astra",
    input="Reply with the single word pong.",
    prompt_cache_key="my-session",
)
print(response.output_text)
```

</TabItem>

<TabItem value="proxy" label="Proxy">

**1. 添加到配置**

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-gpt-6-astra
    litellm_params:
      model: bedrock/us.openai.gpt-6-astra
      aws_region_name: us-east-1
```

**2. 启动代理**

```bash
litellm --config /path/to/config.yaml
```

**3. 调用 `/v1/responses`**

```bash
curl http://0.0.0.0:4000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "bedrock-gpt-6-astra",
    "input": "Reply with the single word pong.",
    "prompt_cache_key": "my-session"
  }'
```

</TabItem>
</Tabs>

## TwelveLabs Pegasus - 视频理解

TwelveLabs Pegasus 1.2 是一款视频理解模型，可以分析与描述视频内容。LiteLLM 通过 Bedrock 的 `/invoke` 端点支持该模型。

| 属性 | 详情 |
|----------|---------|
| 提供商路由 | `bedrock/us.twelvelabs.pegasus-1-2-v1:0`、`bedrock/eu.twelvelabs.pegasus-1-2-v1:0` |
| 提供商文档 | [TwelveLabs Pegasus Docs ↗](https://docs.twelvelabs.io/docs/models/pegasus) |
| 支持的参数 | `max_tokens`、`temperature`、`response_format` |
| 媒体输入 | S3 URI 或 base64 编码的视频 |

### 支持的功能

- **视频分析**：分析来自 S3 或 base64 输入的视频内容
- **结构化输出**：支持 JSON schema 响应格式
- **S3 集成**：支持带存储桶所有者指定的 S3 视频 URL

### S3 视频用法

<Tabs>
<TabItem value="sdk" label="SDK">

```python title="TwelveLabs Pegasus SDK Usage" showLineNumbers
from litellm import completion
import os

# Set AWS credentials
os.environ["AWS_ACCESS_KEY_ID"] = "your-aws-access-key"
os.environ["AWS_SECRET_ACCESS_KEY"] = "your-aws-secret-key"
os.environ["AWS_REGION_NAME"] = "us-east-1"

response = completion(
    model="bedrock/us.twelvelabs.pegasus-1-2-v1:0",
    messages=[{"role": "user", "content": "Describe what happens in this video."}],
    mediaSource={
        "s3Location": {
            "uri": "s3://your-bucket/video.mp4",
            "bucketOwner": "123456789012",  # 12-digit AWS account ID
        }
    },
    temperature=0.2
)

print(response.choices[0].message.content)
```

</TabItem>

<TabItem value="proxy" label="Proxy">

**1. 添加到配置**

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: pegasus-video
    litellm_params:
      model: bedrock/us.twelvelabs.pegasus-1-2-v1:0
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: os.environ/AWS_REGION_NAME
```

**2. 启动代理**

```bash title="Start LiteLLM Proxy" showLineNumbers
litellm --config /path/to/config.yaml

# RUNNING at http://0.0.0.0:4000
```

**3. 测试！**

```bash title="Test Pegasus via Proxy" showLineNumbers
curl --location 'http://0.0.0.0:4000/chat/completions' \
  --header "Authorization: Bearer $LITELLM_API_KEY" \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "pegasus-video",
    "messages": [
      {
        "role": "user",
        "content": "Describe what happens in this video."
      }
    ],
    "mediaSource": {
      "s3Location": {
        "uri": "s3://your-bucket/video.mp4",
        "bucketOwner": "123456789012"
      }
    },
    "temperature": 0.2
  }'
```

</TabItem>
</Tabs>

### 使用 Base64 视频

也可以直接以 base64 形式传入视频内容：

```python title="Base64 Video Input" showLineNumbers
from litellm import completion
import base64

# Read video file and encode to base64
with open("video.mp4", "rb") as video_file:
    video_base64 = base64.b64encode(video_file.read()).decode("utf-8")

response = completion(
    model="bedrock/us.twelvelabs.pegasus-1-2-v1:0",
    messages=[{"role": "user", "content": "What is happening in this video?"}],
    mediaSource={
        "base64String": video_base64
    },
    temperature=0.2,
)

print(response.choices[0].message.content)
```

### 重要说明

- **响应格式**：该模型支持通过带 JSON schema 的 `response_format` 输出结构化结果

## 预置吞吐量模型
使用预置吞吐量（provisioned throughput）Bedrock 模型时需传入：
- `model=bedrock/<base-model>`，例如 `model=bedrock/anthropic.{{anthropic}}`。`model` 可设为[受支持的 AWS 模型](#支持的-aws-bedrock-模型)中的任意一个
- `model_id=provisioned-model-arn` 

补全
```python
import litellm
response = litellm.completion(
    model="bedrock/anthropic.{{anthropic}}",
    model_id="provisioned-model-arn",
    messages=[{"content": "Hello, how are you?", "role": "user"}]
)
```

嵌入
```python
import litellm
response = litellm.embedding(
    model="bedrock/amazon.titan-embed-text-v1",
    model_id="provisioned-model-arn",
    input=["hi"],
)
```


## 支持的 AWS Bedrock 模型

LiteLLM 支持所有 Bedrock 模型。

下面是在 LiteLLM 中使用 Bedrock 模型的示例。完整清单请参考[模型成本表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)

Bedrock 上较新的 Claude 模型（Opus 5.5 也在其中）只能通过推理配置文件（inference profile）按需调用，因此请使用 `global.` 前缀或 `us.`、`eu.` 这样的地理前缀来调用（每个模型的 AWS 模型卡都列出了它所属的 profile）。裸模型 ID（如 `bedrock/anthropic.claude-opus-5-5`）会收到 AWS 的 400，除非该区域本身提供该模型（就 Opus 5.5 而言，AWS 仅列出伦敦）。`global.` 可以把请求发往任意商用 AWS 区域，因此如果你的团队有数据驻留要求，或有限制区域的 SCP，请阅读 [AWS 的全球跨区域推理指南](https://docs.aws.amazon.com/bedrock/latest/userguide/global-cross-region-inference.html)，或改用地理 profile。地理 profile 比 `global.` 贵 10%（对 Opus 5.5 而言，每百万输入 token 4.40 美元而非 4 美元），LiteLLM 会追踪 Opus 5.5 每个 profile 的成本。较旧的镜像需要远程成本表，除非设置了 `LITELLM_LOCAL_MODEL_COST_MAP`，否则 LiteLLM 会在启动时加载它。

| 模型名称                 | 命令                                                          |
|----------------------------|------------------------------------------------------------------|
| GPT-OSS 20B | `completion(model='bedrock/converse/openai.gpt-oss-20b-1:0', messages=messages)` | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| GPT-OSS 120B | `completion(model='bedrock/converse/openai.gpt-oss-120b-1:0', messages=messages)` | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Deepseek R1    | `completion(model='bedrock/us.deepseek.r1-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude Opus 5.5    | `completion(model='bedrock/global.anthropic.claude-opus-5-5', messages=messages)` 或 `completion(model='bedrock/us.anthropic.claude-opus-5-5', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude Sonnet 4.5    | `completion(model='bedrock/us.anthropic.claude-sonnet-4-5-20250929-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude Haiku 4.5    | `completion(model='bedrock/us.anthropic.claude-haiku-4-5-20251001-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude-V3  sonnet    | `completion(model='bedrock/anthropic.claude-3-sonnet-20240229-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude-V3 Haiku     | `completion(model='bedrock/anthropic.claude-3-haiku-20240307-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude-V3 Opus     | `completion(model='bedrock/anthropic.claude-3-opus-20240229-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude-V2.1      | `completion(model='bedrock/anthropic.claude-v2:1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude-V2        | `completion(model='bedrock/anthropic.claude-v2', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Anthropic Claude-Instant V1 | `completion(model='bedrock/anthropic.claude-instant-v1', messages=messages)` | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Meta llama3-1-405b        | `completion(model='bedrock/meta.llama3-1-405b-instruct-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Meta llama3-1-70b        | `completion(model='bedrock/meta.llama3-1-70b-instruct-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Meta llama3-1-8b        | `completion(model='bedrock/meta.llama3-1-8b-instruct-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Meta llama3-70b        | `completion(model='bedrock/meta.llama3-70b-instruct-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Meta llama3-8b | `completion(model='bedrock/meta.llama3-8b-instruct-v1:0', messages=messages)` | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`           |
| Amazon Titan Lite          | `completion(model='bedrock/amazon.titan-text-lite-v1', messages=messages)` | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Amazon Titan Express       | `completion(model='bedrock/amazon.titan-text-express-v1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Cohere Command             | `completion(model='bedrock/cohere.command-text-v14', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| AI21 J2-Mid                | `completion(model='bedrock/ai21.j2-mid-v1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| AI21 J2-Ultra              | `completion(model='bedrock/ai21.j2-ultra-v1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| AI21 Jamba-Instruct              | `completion(model='bedrock/ai21.jamba-instruct-v1:0', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Meta Llama 2 Chat 13b      | `completion(model='bedrock/meta.llama2-13b-chat-v1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Meta Llama 2 Chat 70b      | `completion(model='bedrock/meta.llama2-70b-chat-v1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Mistral 7B Instruct        | `completion(model='bedrock/mistral.mistral-7b-instruct-v0:2', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Mixtral 8x7B Instruct      | `completion(model='bedrock/mistral.mixtral-8x7b-instruct-v0:1', messages=messages)`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| TwelveLabs Pegasus 1.2 (US) | `completion(model='bedrock/us.twelvelabs.pegasus-1-2-v1:0', messages=messages, mediaSource={...})`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| TwelveLabs Pegasus 1.2 (EU) | `completion(model='bedrock/eu.twelvelabs.pegasus-1-2-v1:0', messages=messages, mediaSource={...})`   | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Moonshot Kimi K2 Thinking | `completion(model='bedrock/moonshot.kimi-k2-thinking', messages=messages)` 或 `completion(model='bedrock/invoke/moonshot.kimi-k2-thinking', messages=messages)` | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |
| Moonshot Kimi K3 | `completion(model='bedrock/global.moonshotai.kimi-k3', messages=messages)` 或 `completion(model='bedrock/us.moonshotai.kimi-k3', messages=messages)`。裸 `moonshotai.kimi-k3` ID 是仅推理配置文件条目，无法按需调用 | `os.environ['AWS_ACCESS_KEY_ID']`, `os.environ['AWS_SECRET_ACCESS_KEY']`, `os.environ['AWS_REGION_NAME']` |

## 最新模型别名

<SinceVersion v="1.109.0" />

`bedrock/<family>-latest` 形式的名称会跟随模型家族演进——当 LiteLLM 把家族指向更新的模型时，你的应用无需更换模型字符串。它们可以像其他 Bedrock 模型名一样使用。LiteLLM 会把当前目标模型发给 Bedrock，并按该模型的价格计费。别名的工作原理与全部提供商的完整清单见 [Latest model aliases](https://docs.litellm.ai/docs/model_latest_aliases)。

| 别名 | 模型家族 |
| --- | --- |
| `bedrock/gpt-luna-latest` | GPT Luna |
| `bedrock/gpt-sol-latest` | GPT Sol |
| `bedrock/gpt-terra-latest` | GPT Terra |
| `bedrock/gpt-astra-latest` | GPT Astra |
| `bedrock/claude-opus-latest` | Claude Opus |
| `bedrock/claude-sonnet-latest` | Claude Sonnet |
| `bedrock/claude-haiku-latest` | Claude Haiku |
| `bedrock/claude-fable-latest` | Claude Fable |
| `bedrock/grok-latest` | Grok |
| `bedrock/kimi-latest` | Kimi |
| `bedrock/glm-latest` | GLM |

## Bedrock 嵌入

### API 密钥
可以通过环境变量设置，或以**参数形式传给 litellm.embedding()**
```python
import os
os.environ["AWS_ACCESS_KEY_ID"] = ""        # Access key
os.environ["AWS_SECRET_ACCESS_KEY"] = ""    # Secret access key
os.environ["AWS_REGION_NAME"] = ""           # us-east-1, us-east-2, us-west-1, us-west-2
```

### 用法
```python
from litellm import embedding
response = embedding(
    model="bedrock/amazon.titan-embed-text-v1",
    input=["good morning from litellm"],
)
print(response)
```

#### Titan V2 的 encoding_format 支持
```python
from litellm import embedding
# Float format (default)
response = embedding(
    model="bedrock/amazon.titan-embed-text-v2:0",
    input=["good morning from litellm"],
    encoding_format="float"  # Returns float array
)

# Binary format
response = embedding(
    model="bedrock/amazon.titan-embed-text-v2:0",
    input=["good morning from litellm"],
    encoding_format="base64"  # Returns base64 encoded binary
)
```

## 支持的 AWS Bedrock 嵌入模型

| 模型名称           | 用法                               | 支持的其他 OpenAI 参数 |
|----------------------|---------------------------------------------|-----|
| Titan Embeddings V2 | `embedding(model="bedrock/amazon.titan-embed-text-v2:0", input=input)` | `dimensions`、`encoding_format` |
| Titan Embeddings - V1 | `embedding(model="bedrock/amazon.titan-embed-text-v1", input=input)` | [见此](https://github.com/BerriAI/litellm/blob/f5905e100068e7a4d61441d7453d7cf5609c2121/litellm/llms/bedrock/embed/amazon_titan_g1_transformation.py#L53) |
| Titan Multimodal Embeddings | `embedding(model="bedrock/amazon.titan-embed-image-v1", input=input)` | [见此](https://github.com/BerriAI/litellm/blob/f5905e100068e7a4d61441d7453d7cf5609c2121/litellm/llms/bedrock/embed/amazon_titan_multimodal_transformation.py#L28) |
| Cohere Embeddings - English | `embedding(model="bedrock/cohere.embed-english-v3", input=input)` | [见此](https://github.com/BerriAI/litellm/blob/f5905e100068e7a4d61441d7453d7cf5609c2121/litellm/llms/bedrock/embed/cohere_transformation.py#L18) |
| Cohere Embeddings - Multilingual | `embedding(model="bedrock/cohere.embed-multilingual-v3", input=input)` | [见此](https://github.com/BerriAI/litellm/blob/f5905e100068e7a4d61441d7453d7cf5609c2121/litellm/llms/bedrock/embed/cohere_transformation.py#L18) |

### 进阶 - [丢弃不支持的参数](../completion/drop_params#openai-代理用法)

### 进阶 - [传入模型/提供商专属参数](../completion/provider_specific_params#代理用法)

## 图像生成

在 Bedrock 上使用 Stability AI 模型请参见 [Bedrock 图像生成](./bedrock_image_gen)。


## Rerank API

要以 Cohere `/rerank` 格式使用 Bedrock 的 Rerank API，请参见 [Bedrock Rerank](./bedrock_rerank)。


## Bedrock 应用推理配置文件

使用 Bedrock 应用推理配置文件来追踪 AWS 上各项目的成本。

既可以把它放进模型名（`model="bedrock/arn:...`），也可以作为独立的 `model_id="arn:..` 参数传入。

### 通过 `model_id` 设置

<Tabs>
<TabItem label="SDK" value="sdk">

```python
from litellm import completion
import os 

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = ""

response = completion(
    model="bedrock/us.anthropic.{{anthropic}}",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
    model_id="arn:aws:bedrock:eu-central-1:000000000000:application-inference-profile/a0a0a0a0a0a0",
)

print(response)
```

</TabItem>
<TabItem label="PROXY" value="proxy">

1. 设置 config.yaml

```yaml
model_list:
  - model_name: anthropic-claude-sonnet-4-5
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      # You have to set the ARN application inference profile in the model_id parameter
      model_id: arn:aws:bedrock:eu-central-1:000000000000:application-inference-profile/a0a0a0a0a0a0
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "anthropic-claude-sonnet-4-5",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "List 5 important events in the XIX century"
        }
      ]
    }
  ]
}'
```

</TabItem>
</Tabs>

## Boto3 认证

### 以参数形式传入凭证 - Completion()
把 AWS 凭证作为参数传给 litellm.completion
```python
import os
from litellm import completion

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=[{ "content": "Hello, how are you?","role": "user"}],
            aws_access_key_id="",
            aws_secret_access_key="",
            aws_region_name="",
)
```

### 传入额外请求头与自定义 API 端点

调用自定义 API 端点时，可用于覆盖既有请求头（如 `Authorization`）

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import os
import litellm
from litellm import completion

litellm.set_verbose = True # SEE RAW REQUEST

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=[{ "content": "Hello, how are you?","role": "user"}],
            aws_access_key_id="",
            aws_secret_access_key="",
            aws_region_name="",
            aws_bedrock_runtime_endpoint="https://my-fake-endpoint.com",
            extra_headers={"key": "value"}
)
```
</TabItem>

<TabItem value="proxy" label="PROXY">

1. 设置 config.yaml

```yaml
model_list:
    - model_name: bedrock-model
      litellm_params:
        model: bedrock/us.anthropic.{{anthropic}}
        aws_access_key_id: ""
        aws_secret_access_key: ""
        aws_region_name: ""
        aws_bedrock_runtime_endpoint: "https://my-fake-endpoint.com"
        extra_headers: {"key": "value"}
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml --detailed_debug
```

3. 测试！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "bedrock-model",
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

</TabItem>

</Tabs>

### 使用 AWS Profile 的 SSO 登录
- 设置 `AWS_PROFILE` 环境变量
- 发起 bedrock 补全调用

```python
import os
from litellm import completion

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=[{ "content": "Hello, how are you?","role": "user"}]
)
```

或传入 `aws_profile_name`：

```python
import os
from litellm import completion

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=[{ "content": "Hello, how are you?","role": "user"}],
            aws_profile_name="dev-profile",
)
```

### STS 基于角色的认证

- 设置 `aws_role_name` 与 `aws_session_name`


| LiteLLM 参数 | Boto3 参数 | 说明 | Boto3 文档 |
|------------------|-----------------|-------------|-------------------|
| `aws_access_key_id` | `aws_access_key_id` | 与 IAM 用户或角色关联的 AWS 访问密钥 | [Credentials](https://boto3.amazonaws.com/v1/documentation/api/latest/guide/credentials.html) |
| `aws_secret_access_key` | `aws_secret_access_key` | 与该访问密钥关联的 AWS 秘密密钥 | [Credentials](https://boto3.amazonaws.com/v1/documentation/api/latest/guide/credentials.html) |
| `aws_role_name` | `RoleArn` | 要承担的角色的 Amazon 资源名称（ARN） | [AssumeRole API](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/sts.html#STS.Client.assume_role) |
| `aws_session_name` | `RoleSessionName` | 所承担角色会话的标识符 | [AssumeRole API](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/sts.html#STS.Client.assume_role) |
| `aws_session_tags` | `Tags` | 可选。在 AssumeRole 调用上作为会话标签发送的 `{"Key": <str>, "Value": <str>}` 键值对列表，例如 `[{"Key": "team", "Value": "genai"}]` | [AssumeRole API](https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/sts.html#STS.Client.assume_role) |

#### 会话标签

`aws_session_tags` 会把 [STS 会话标签](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_session-tags.html)附加到 AssumeRole 调用上。每个标签会以 `aws:PrincipalTag/<Key>` 的形式落在所承担的会话上，角色的信任策略与下游资源策略都可以据此做判断。CloudTrail 中的 AssumeRole 事件会在 `requestParameters.tags` 下列出这些标签，因此可以按标签归因角色会话

标签按部署设置，因此路由到该模型条目的每个请求都携带相同的标签。标签顺序无关紧要，且在同一角色上具有相同标签的部署会共享同一个缓存的 STS 会话。这适用于 Bedrock chat 与 invoke、嵌入、批处理以及 SageMaker 部署——凡是 LiteLLM 自己执行 AssumeRole 的地方都适用。目标角色的信任策略必须在 `sts:AssumeRole` 之外同时允许 `sts:TagSession`；参见[会话标签的信任策略](#会话标签的信任策略)

与 `aws_role_name`、`aws_session_name`、`aws_external_id` 一样，这是运维侧的设置。除非管理员通过 `general_settings.allow_client_side_credentials: true` 开放，或在部署的 `configurable_clientside_auth_params` 中列出，否则代理会以 HTTP 401 拒绝客户端请求体中的 `aws_session_tags`。参见[客户端侧 LLM 凭证](../proxy/clientside_auth.md)。在代理的模型管理端点（`/model/new`、`/model/update` 与 `PATCH /model/{model_id}/update`）上，只有代理管理员能设置或修改 `aws_session_tags`。团队管理员编辑团队模型时，若标签发生变化会收到 HTTP 403

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="bedrock/us.anthropic.{{anthropic_large}}",
    messages=[{"role": "user", "content": "Hello!"}],
    aws_region_name="us-east-1",
    aws_role_name="arn:aws:iam::123456789012:role/litellm-bedrock",
    aws_session_name="litellm-proxy",
    aws_session_tags=[{"Key": "team", "Value": "genai"}],
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic_large}}
      aws_region_name: us-east-1
      aws_role_name: arn:aws:iam::123456789012:role/litellm-bedrock
      aws_session_name: litellm-proxy
      aws_session_tags:
        - Key: team
          Value: genai
```

</TabItem>
</Tabs>

### 适用于本地与外部工作负载的 IAM Roles Anywhere

[IAM Roles Anywhere](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html) 把 IAM 角色扩展到 **AWS 之外**的工作负载（本地服务器、边缘设备、其他云）。它使用与普通 IAM 角色相同的 STS 机制，但通过 X.509 证书而非 AWS 凭证进行认证。

**设置**：把 [AWS Signing Helper](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/credential-helper.html) 配置为 `~/.aws/config` 中的凭证流程：

```ini
[profile litellm-roles-anywhere]
credential_process = aws_signing_helper credential-process \
    --certificate /path/to/certificate.pem \
    --private-key /path/to/private-key.pem \
    --trust-anchor-arn arn:aws:rolesanywhere:us-east-1:123456789012:trust-anchor/abc123 \
    --profile-arn arn:aws:rolesanywhere:us-east-1:123456789012:profile/def456 \
    --role-arn arn:aws:iam::123456789012:role/MyBedrockRole
```

**用法**：在 LiteLLM 中引用该 profile：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="bedrock/us.anthropic.{{anthropic}}",
    messages=[{"role": "user", "content": "Hello!"}],
    aws_profile_name="litellm-roles-anywhere",
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_profile_name: "litellm-roles-anywhere"
```

</TabItem>
</Tabs>

信任锚点与 profile 的设置参见 [IAM Roles Anywhere 入门指南](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/getting-started.html)。



然后发起 bedrock 补全调用

---

### AssumeRole 所需的 AWS IAM 策略

要在 LiteLLM 中使用 `aws_role_name`（STS AssumeRole），你的 IAM 用户或角色**必须**有权对目标角色调用 `sts:AssumeRole`。如果看到类似以下的错误：

```
An error occurred (AccessDenied) when calling the AssumeRole operation: User: arn:aws:sts::...:assumed-role/litellm-ecs-task-role/... is not authorized to perform: sts:AssumeRole on resource: arn:aws:iam::...:role/Enterprise/BedrockCrossAccountConsumer
```

这意味着运行 LiteLLM 的 IAM 身份**没有**承担目标角色的权限。你需要更新 IAM 策略以允许该操作。

#### IAM 策略示例

把 `<TARGET_ROLE_ARN>` 替换为你想承担的角色的 ARN（例如 `arn:aws:iam::123456789012:role/Enterprise/BedrockCrossAccountConsumer`）。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "sts:AssumeRole",
      "Resource": "<TARGET_ROLE_ARN>"
    }
  ]
}
```

**注意：**要使 AssumeRole 成功，目标角色自身也必须（通过其信任策略）信任发起调用的 IAM 身份。更多细节见 [AWS AssumeRole 文档](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-api.html)。

#### 会话标签的信任策略

部署设置了 `aws_session_tags` 时，目标角色的信任策略还必须允许 `sts:TagSession`，否则 AssumeRole 会失败并报 `AccessDenied ... is not authorized to perform: sts:TagSession`。把 `<LITELLM_IDENTITY_ARN>` 替换为运行 LiteLLM 的 IAM 身份。`Condition` 是可选的，用于让角色只接受携带预期标签的会话：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {"AWS": "<LITELLM_IDENTITY_ARN>"},
      "Action": ["sts:AssumeRole", "sts:TagSession"],
      "Condition": {"StringEquals": {"aws:RequestTag/team": "genai"}}
    }
  ]
}
```

---

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=messages,
            max_tokens=10,
            temperature=0.1,
            aws_role_name=aws_role_name,
            aws_session_name="my-test-session",
        )
```

如果你还需要动态设置访问该角色的 AWS 用户，请在 completion()/embedding() 函数中加入额外的参数

```python
from litellm import completion

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=messages,
            max_tokens=10,
            temperature=0.1,
            aws_region_name=aws_region_name,
            aws_access_key_id=aws_access_key_id,
            aws_secret_access_key=aws_secret_access_key,
            aws_role_name=aws_role_name,
            aws_session_name="my-test-session",
        )
```
</TabItem>

<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: bedrock/*
    litellm_params:
      model: bedrock/*
      aws_role_name: arn:aws:iam::888602223428:role/iam_local_role # AWS RoleArn
      aws_session_name: "bedrock-session" # AWS RoleSessionName
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID # [OPTIONAL - not required if using role]
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY # [OPTIONAL - not required if using role]
```


</TabItem>

</Tabs>

### 以参数形式传入外部 BedrockRuntime.Client - Completion()
  
这是一条已废弃的流程。Boto3 不支持异步，boto3.client 也无法让我们通过 httpx 发起 HTTP 调用。请改用上文的方法传入 AWS 参数。[查看认证代码](https://github.com/BerriAI/litellm/blob/55a20c7cce99a93d36a82bf3ae90ba3baf9a7f89/litellm/llms/bedrock_httpx.py#L284) [新增认证流程](https://github.com/BerriAI/litellm/issues)

:::warning





实验性 - 2024-06-23：
    `aws_access_key_id`、`aws_secret_access_key` 与 `aws_session_token` 会从 boto3.client 中提取并传给 httpx 客户端

:::

可以把外部 BedrockRuntime.Client 对象作为参数传给 litellm.completion。在使用 AWS 凭证 profile、SSO 会话、已承担角色的会话，或环境变量不可用于认证时很有用。

从会话凭证创建客户端：
```python
import boto3
from litellm import completion

bedrock = boto3.client(
            service_name="bedrock-runtime",
            region_name="us-east-1",
            aws_access_key_id="",
            aws_secret_access_key="",
            aws_session_token="",
)

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=[{ "content": "Hello, how are you?","role": "user"}],
            aws_bedrock_client=bedrock,
)
```

从 `~/.aws/config` 中的 AWS profile 创建客户端：
```python
import boto3
from litellm import completion

dev_session = boto3.Session(profile_name="dev-profile")
bedrock = dev_session.client(
            service_name="bedrock-runtime",
            region_name="us-east-1",
)

response = completion(
            model="bedrock/us.anthropic.{{anthropic}}",
            messages=[{ "content": "Hello, how are you?","role": "user"}],
            aws_bedrock_client=bedrock,
)
```
## 通过内部代理调用（不兼容 bedrock URL）

使用 `bedrock/converse_like/model` 端点，经由你的内部代理调用 bedrock converse 模型。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="bedrock/converse_like/some-model",
    messages=[{"role": "user", "content": "What's AWS?"}],
    api_key="sk-<your-litellm-api-key>",
    api_base="https://some-api-url/models",
    extra_headers={"test": "hello world"},
)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

1. 设置 config.yaml

```yaml
model_list:
    - model_name: anthropic-claude
      litellm_params:
        model: bedrock/converse_like/some-model
        api_base: https://some-api-url/models
```

2. 启动代理服务器

```bash
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

3. 测试！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "anthropic-claude",
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful math tutor. Guide the user through the solution step by step."
      },
      { "content": "Hello, how are you?", "role": "user" }
    ]
}'
```

</TabItem>
</Tabs>

**预期输出 URL**

```bash
https://some-api-url/models
```


