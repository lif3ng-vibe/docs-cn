---
title: "LiteLLM 上的 Azure AI Foundry（AI Studio）API"
sidebar_label: "Azure AI"
description: "在 Python SDK 或 AI 网关上调用 Azure AI Foundry（原 AI Studio）上的 Command R、Mistral Large、Jamba 与 Claude，支持工具调用与重排序。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Azure AI Studio

LiteLLM 支持 Azure AI Studio 上的所有模型。


## 用法

<Tabs>
<TabItem value="sdk" label="SDK">

### 环境变量
```python
import os 
os.environ["AZURE_AI_API_KEY"] = ""
os.environ["AZURE_AI_API_BASE"] = ""
```

### 调用示例

```python
from litellm import completion
import os
## set ENV variables
os.environ["AZURE_AI_API_KEY"] = "azure ai key"
os.environ["AZURE_AI_API_BASE"] = "azure ai base url" # e.g.: https://Mistral-large-dfgfj-serverless.eastus2.inference.ai.azure.com/

# predibase llama-3 call
response = completion(
    model="azure_ai/command-r-plus", 
    messages = [{ "content": "Hello, how are you?","role": "user"}]
)
```

</TabItem>
<TabItem value="proxy" label="代理">

1. 将模型添加到 config.yaml 中

  ```yaml
  model_list:
    - model_name: command-r-plus
      litellm_params:
        model: azure_ai/command-r-plus
        api_key: os.environ/AZURE_AI_API_KEY
        api_base: os.environ/AZURE_AI_API_BASE
  ```



2. 启动代理

  ```bash
  $ litellm --config /path/to/config.yaml --debug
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
      model="command-r-plus",
      messages = [
        {
            "role": "system",
            "content": "Be a good human!"
        },
        {
            "role": "user",
            "content": "What do you know about earth?"
        }
    ]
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
      "model": "command-r-plus",
      "messages": [
        {
            "role": "system",
            "content": "Be a good human!"
        },
        {
            "role": "user",
            "content": "What do you know about earth?"
        }
        ],
  }'
  ```
  </TabItem>

  </Tabs>


</TabItem>

</Tabs>

## Foundry 项目与 `/openai/v1` 端点

<SinceVersion v="1.112.0" />

`api_base` 可以指向 Foundry 资源、它的 `/openai/v1` 端点，或一个 Foundry 项目。LiteLLM 会根据 `api_base` 的形态选择对话路由。1.108 LTS 线从 v1.108.16 起具备这一路由能力。

| `api_base` | 对话路由 |
|---|---|
| `https://<resource>.services.ai.azure.com` | `/models/chat/completions` |
| `https://<resource>.services.ai.azure.com/openai/v1` | `/openai/v1/chat/completions` |
| `https://<resource>.services.ai.azure.com/api/projects/<project>` | `/api/projects/<project>/openai/v1/chat/completions` |

某个 OpenAI 模型如果在资源根路径上返回 `400 Unknown model`（`code: unknown_model`），可以改用 `/openai/v1` 基地址。

在项目端点上，LiteLLM 不发送 `api-version`，因为该路由会拒绝任何取值。它把密钥以 `Authorization: Bearer` 发送，因此 `api_key` 里既可以放 API 密钥，也可以放 Microsoft Entra 令牌。没有 `api_key` 时，上表中的每条路由都会使用[使用 Microsoft Entra ID 的无密钥认证](#使用-microsoft-entra-id-的无密钥认证)中的凭证来换取令牌。除非 `azure_scope` 或 `AZURE_SCOPE` 指定了别的范围，服务主体会为 `https://ai.azure.com/.default` 获取令牌。项目前面的网关同样可用，只要其路径终止于 `/api/projects/<project>`，或以 `/openai`、`/models`、`/v1` 继续。LiteLLM 会保留网关的查询参数（例如 `subscription-key`），只丢弃 `api-version`。

在资源的 `/openai/v1` 端点上，LiteLLM 把密钥放在 `api-key` 请求头里，并原样传递你设置的任何 `api_version`（例如 `preview`）。

位于 `<resource>.openai.azure.com/openai/v1` 或 `<resource>.cognitiveservices.azure.com/openai/v1` 基地址上的 `azure_ai/gpt-4.1` 之类 OpenAI 模型会走 [Azure OpenAI](./azure/azure.md) 提供商，其花费会记录在 `azure` 名下。

在任何 Azure OpenAI 的 `/openai/v1` 基地址上，没有 `api_version` 的条目会把 Azure OpenAI v1 API 用于对话、嵌入与图像生成，即使 `AZURE_API_VERSION` 里是带日期的版本也一样。

```yaml
model_list:
  - model_name: gpt-4.1
    litellm_params:
      model: azure_ai/gpt-4.1
      api_base: https://my-resource.services.ai.azure.com/api/projects/my-project
      api_key: os.environ/AZURE_AI_API_KEY
```

```shell
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model": "gpt-4.1", "messages": [{"role": "user", "content": "What is 2+2? Answer in one word."}]}'
```

LiteLLM 会把请求发往 `https://my-resource.services.ai.azure.com/api/projects/my-project/openai/v1/chat/completions`，响应消息内容为 `Four`。同一个条目也服务 `/v1/responses` 与 `/v1/messages`。

## 使用 Microsoft Entra ID 的无密钥认证

如果条目上没有 `api_key`，且代理环境中没有 Azure 密钥（即没有 `AZURE_AI_API_KEY`、`AZURE_API_KEY` 或 `AZURE_OPENAI_API_KEY`），LiteLLM 会用 Microsoft Entra ID 令牌为 `azure_ai/` 的对话补全、Responses 与 Claude 请求签名。它对 OpenAI 与其他模型的作用方式与 [Foundry 上的 Claude](./azure/azure_anthropic.md)相同，因此跑在 AKS 或 Azure VM 上的代理可以用自己的工作负载标识或托管标识调用 Foundry，而无需 Foundry 密钥。

最小配置是打开 `enable_azure_ad_token_refresh`，随后它会从环境拉取凭证。`AZURE_TENANT_ID`、`AZURE_CLIENT_ID` 与 `AZURE_CLIENT_SECRET` 中的服务主体始终优先（无论是否打开该开关），而 `AZURE_CREDENTIAL` 对此毫无影响，所以当代理打算使用自己的工作负载或托管标识时（仍会读取 `AZURE_CLIENT_ID` 与 `AZURE_TENANT_ID`），请把 `AZURE_CLIENT_SECRET` 留空。设置了 `AZURE_FEDERATED_TOKEN_FILE` 时使用工作负载标识（AKS 会设置它），只设置 `AZURE_CLIENT_ID` 时使用用户分配的托管标识。否则 LiteLLM 会使用 `DefaultAzureCredential`，它会找到系统分配的托管标识或 `az login` 会话。可以设置 `AZURE_CREDENTIAL` 来强制指定（例如 `DefaultAzureCredential`）。其中的 `ManagedIdentityCredential` 要求 `AZURE_CLIENT_ID`，`ClientSecretCredential` 则要求服务主体的全部三个变量。

```yaml
model_list:
  - model_name: foundry-gpt
    litellm_params:
      model: azure_ai/<deployment>
      api_base: https://<resource>.services.ai.azure.com

litellm_settings:
  enable_azure_ad_token_refresh: true
```

```shell
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model": "foundry-gpt", "messages": [{"role": "user", "content": "What is 2+2? Answer in one word."}]}'
```

LiteLLM 为 `https://cognitiveservices.azure.com/.default` 获取令牌，以 `Authorization: Bearer` 发往 `https://<resource>.services.ai.azure.com/models/chat/completions`，响应消息内容为 `Four`。用同一个 `model` 发送 `POST /v1/responses` 会走 `/openai/v1/responses` 并以相同方式响应（无论是否流式）。在条目上设置 `azure_scope` 或设置 `AZURE_SCOPE` 可以请求不同范围的令牌。在 Python SDK 中，设置 `litellm.enable_azure_ad_token_refresh = True` 并省略 `api_key` 即可。

从 v1.112.0 起（1.108 LTS 线上是 v1.108.16），OpenAI 模型也可以使用资源的 `/openai/v1` 端点，此时 LiteLLM 会带着同一个令牌把对话转发到 `/openai/v1/chat/completions`。

```yaml
model_list:
  - model_name: foundry-gpt
    litellm_params:
      model: azure_ai/<deployment>
      api_base: https://<resource>.services.ai.azure.com/openai/v1

litellm_settings:
  enable_azure_ad_token_refresh: true
```

当某个部署在资源根路径上的对话请求返回 `400 Unknown model`（`code: unknown_model`），或该身份只有 Cognitive Services OpenAI User 角色（如下方角色表所示）时，请使用这个 `api_base`。

### LiteLLM 接受的凭证

| 凭证 | 条目上 | 环境中 | 是否需要 `enable_azure_ad_token_refresh` |
|---|---|---|---|
| 工作负载标识、托管标识或 `az login` | 无需任何设置 | 该身份所需的环境变量，例如 AKS 上的 `AZURE_CLIENT_ID` 与 `AZURE_FEDERATED_TOKEN_FILE` | 需要 |
| 服务主体 | `tenant_id`、`client_id`、`client_secret` | `AZURE_TENANT_ID`、`AZURE_CLIENT_ID`、`AZURE_CLIENT_SECRET` | 不需要 |
| 你自行获取的令牌 | `azure_ad_token` | `AZURE_AD_TOKEN` | 不需要，但该开关或环境中的服务主体会覆盖它 |

LiteLLM 无法刷新你传入的令牌，因此令牌一旦过期请求就会失败。在 v1.110.0 之前（1.108 LTS 线上是 v1.108.16），条目上的 `azure_ad_token` 在对话上也会返回 400，旧版本上请改用服务主体。[工作负载标识凭证](../proxy/model_management.md#工作负载身份凭据)介绍了 `azure_ad_token` 中的 OIDC 联合令牌，[Azure OpenAI 页面](./azure/azure.md#entra-id使用-client_idusernamepassword)介绍了用户名加密码的方式。

### 哪个凭证胜出

条目上的 `api_key` 始终优先。从 v1.115.0 起，条目自身的 Entra 凭证（`azure_ad_token`，或 `tenant_id`、`client_id`、`client_secret` 三者）会胜过环境中的所有密钥。当 `enable_azure_ad_token_refresh` 打开、或环境中存在服务主体时，LiteLLM 会丢弃条目上的静态 `azure_ad_token` 并改用那个身份。因此在这类代理上，请给条目配置自己的服务主体。带 `tenant_id` 与 `client_id` 的 `oidc/` 引用在开关打开时仍可工作，但环境中存在 `AZURE_CLIENT_SECRET` 时无法工作，因为 LiteLLM 会把这个密钥与条目的 `client_id` 配对，向 Entra 请求客户端密钥令牌。除此之外，代理环境中的密钥会胜过 `DefaultAzureCredential`、`AZURE_AD_TOKEN` 以及只在环境中设置的服务主体。`AZURE_AI_API_KEY` 在对话补全与 Responses 上就是这样胜出的；`AZURE_API_KEY` 与 `AZURE_OPENAI_API_KEY`（[Azure OpenAI](./azure/azure.md) 提供商的密钥）则在对话补全与 Claude 上胜出。在 Python SDK 中，`litellm.api_key` 与 `litellm.azure_key` 以同样方式胜出。所以请在无密钥代理上把这些全部留空，并给同一代理上任何带密钥的 `azure/` 或 `azure_ai/` 条目用 `api_key: os.environ/<你自己的变量名>` 提供密钥。

### 该身份需要的角色

每条 Foundry 路由检查的数据操作不同，因此身份需要在资源上拥有一个角色，授予其执行对应操作所需的权限。

| 请求 | Foundry 路由 | 数据操作 | 授予该权限的内置角色 |
|---|---|---|---|
| 对话，资源 `api_base` | `/models/chat/completions` | `Microsoft.CognitiveServices/accounts/MaaS/chat/completions/action` | Cognitive Services User、Foundry User |
| 对话，`/openai/v1` `api_base` | `/openai/v1/chat/completions` | `Microsoft.CognitiveServices/accounts/OpenAI/deployments/chat/completions/action` | Cognitive Services OpenAI User、Cognitive Services User、Foundry User |
| Responses，资源或 `/openai/v1` `api_base` | `/openai/v1/responses` | `Microsoft.CognitiveServices/accounts/OpenAI/responses/write` | Cognitive Services OpenAI User、Cognitive Services User、Foundry User |
| 对话，项目 `api_base` | `/api/projects/<project>/openai/v1/chat/completions` | `Microsoft.CognitiveServices/accounts/OpenAI/deployments/chat/completions/action` | Cognitive Services OpenAI User、Cognitive Services User、Foundry User |
| Responses，项目 `api_base` | `/api/projects/<project>/openai/v1/responses` | `Microsoft.CognitiveServices/accounts/AIServices/agents/write` | Cognitive Services User、Foundry User |
| Claude | `/anthropic/v1/messages` | `Microsoft.CognitiveServices/accounts/AIServices/providers/action` | Cognitive Services User、Foundry User |

只有 Cognitive Services OpenAI User 的身份，在资源 `api_base` 上对话会收到 401，Claude 收到 401，项目上的 Responses 收到 403；其余路由都正常。请授予它 Cognitive Services User（对 OpenAI 模型，也可以把 `api_base` 设为 `https://<resource>.services.ai.azure.com/openai/v1`）。

## 传递额外参数：max_tokens 与 temperature
litellm.completion 支持的全部参数请见[这里](https://docs.litellm.ai/docs/completion/input#已转换的-openai-参数)

```python
# !uv add litellm
from litellm import completion
import os
## set ENV variables
os.environ["AZURE_AI_API_KEY"] = "azure ai api key"
os.environ["AZURE_AI_API_BASE"] = "azure ai api base"

# command r plus call
response = completion(
    model="azure_ai/command-r-plus", 
    messages = [{ "content": "Hello, how are you?","role": "user"}],
    max_tokens=20,
    temperature=0.5
)
```

**代理**

```yaml
  model_list:
    - model_name: command-r-plus
      litellm_params:
        model: azure_ai/command-r-plus
        api_key: os.environ/AZURE_AI_API_KEY
        api_base: os.environ/AZURE_AI_API_BASE
        max_tokens: 20
        temperature: 0.5
```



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
      model="mistral",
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
      "model": "mistral",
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

## 函数调用

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# set env
os.environ["AZURE_AI_API_KEY"] = "your-api-key"
os.environ["AZURE_AI_API_BASE"] = "your-api-base"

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
    model="azure_ai/mistral-large-latest",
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

<TabItem value="proxy" label="代理">

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $YOUR_API_KEY" \
-d '{
  "model": "mistral",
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

## 支持的模型

LiteLLM 支持**所有** Azure AI 模型，下面是几个例子：

| 模型名                   | 调用方式                                                                                                                                                          |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Cohere command-r-plus | `completion(model="azure_ai/command-r-plus", messages)` | 
| Cohere command-r | `completion(model="azure_ai/command-r", messages)` | 
| mistral-large-latest | `completion(model="azure_ai/mistral-large-latest", messages)` | 
| AI21-Jamba-Instruct | `completion(model="azure_ai/ai21-jamba-instruct", messages)` | 

## 最新模型别名

<SinceVersion v="1.109.0" />

`azure_ai/<家族名>-latest` 形式的名称会跟随模型家族演进——当 LiteLLM 把家族指向更新的模型时，你的应用始终保留同一个模型字符串。可以像其他任何 Azure AI Foundry 模型名一样使用它们。LiteLLM 会把当前目标模型发给 Azure AI Foundry，并按该模型的价格计费。别名的工作原理与全部提供商的完整清单见 [Latest model aliases](https://docs.litellm.ai/docs/model_latest_aliases)。

| 别名 | 模型家族 |
| --- | --- |
| `azure_ai/gpt-luna-latest` | GPT Luna |
| `azure_ai/gpt-sol-latest` | GPT Sol |
| `azure_ai/gpt-terra-latest` | GPT Terra |
| `azure_ai/gpt-astra-latest` | GPT Astra |
| `azure_ai/gpt-mini-latest` | GPT Mini |
| `azure_ai/claude-opus-latest` | Claude Opus |
| `azure_ai/claude-sonnet-latest` | Claude Sonnet |
| `azure_ai/claude-haiku-latest` | Claude Haiku |
| `azure_ai/claude-fable-latest` | Claude Fable |
| `azure_ai/grok-latest` | Grok |
| `azure_ai/kimi-latest` | Kimi |
| `azure_ai/glm-latest` | GLM |
| `azure_ai/glm-flash-latest` | GLM Flash |
| `azure_ai/deepseek-pro-latest` | DeepSeek Pro |
| `azure_ai/deepseek-flash-latest` | DeepSeek Flash |
| `azure_ai/minimax-latest` | MiniMax |

## 用法：Azure Anthropic（Azure Foundry Claude）

LiteLLM 将 Azure Claude 部署统一经由 `azure_ai/` 提供商处理，Azure Foundry 上的 Claude Opus 模型因此可以继续搭配 Tool Search、Effort、流式输出等全部高级特性使用。把 `AZURE_AI_API_BASE` 指向 `https://<resource>.services.ai.azure.com/anthropic`（LiteLLM 会自动追加 `/v1/messages`），并使用 `AZURE_AI_API_KEY` 或 Azure AD 令牌完成身份验证。

<Tabs>
<TabItem value="sdk" label="LiteLLM Python SDK">

```python
import os
from litellm import completion

# Configure Azure credentials
os.environ["AZURE_AI_API_KEY"] = "your-azure-ai-api-key"
os.environ["AZURE_AI_API_BASE"] = "https://my-resource.services.ai.azure.com/anthropic"

response = completion(
    model="azure_ai/{{anthropic_large}}",
    messages=[{"role": "user", "content": "Explain how Azure Anthropic hosts Claude Opus differently from the public Anthropic API."}],
    max_tokens=1200,
    temperature=0.7,
    stream=True,
)

for chunk in response:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM 代理">

**1. 设置环境变量**

```bash
export AZURE_AI_API_KEY="your-azure-ai-api-key"
export AZURE_AI_API_BASE="https://my-resource.services.ai.azure.com/anthropic"
```

**2. 配置代理**

```yaml
model_list:
  - model_name: claude-4-azure
    litellm_params:
      model: azure_ai/{{anthropic_large}}
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE
```

**3. 启动 LiteLLM**

```bash
litellm --config /path/to/config.yaml
```

**4. 测试 Azure Claude 路由**

```bash
curl --location 'http://0.0.0.0:4000/chat/completions' \
  --header 'Content-Type: application/json' \
  --header 'Authorization: Bearer $LITELLM_KEY' \
  --data '{
    "model": "claude-4-azure",
    "messages": [
      {
        "role": "user",
        "content": "How do I use Claude Opus 4 via Azure Anthropic in LiteLLM?"
      }
    ],
    "max_tokens": 1024
  }'
```

</TabItem>
</Tabs>



## Rerank 端点

### 用法



<Tabs>
<TabItem value="sdk" label="LiteLLM SDK 用法">

```python
from litellm import rerank
import os

os.environ["AZURE_AI_API_KEY"] = "sk-.."
os.environ["AZURE_AI_API_BASE"] = "https://.."

query = "What is the capital of the United States?"
documents = [
    "Carson City is the capital city of the American state of Nevada.",
    "The Commonwealth of the Northern Mariana Islands is a group of islands in the Pacific Ocean. Its capital is Saipan.",
    "Washington, D.C. is the capital of the United States.",
    "Capital punishment has existed in the United States since before it was a country.",
]

response = rerank(
    model="azure_ai/cohere-rerank-v3.5",
    query=query,
    documents=documents,
    top_n=3,
)
print(response)
```
</TabItem>

<TabItem value="proxy" label="LiteLLM 代理用法">

LiteLLM 提供兼容 Cohere API 的 `/rerank` 端点，用于处理重排序（rerank）调用。

**设置**

把以下内容添加到 litellm 代理的 config.yaml 中

```yaml
model_list:
  - model_name: Salesforce/Llama-Rank-V1
    litellm_params:
      model: together_ai/Salesforce/Llama-Rank-V1
      api_key: os.environ/TOGETHERAI_API_KEY
  - model_name: cohere-rerank-v3.5
    litellm_params:
      model: azure_ai/cohere-rerank-v3.5
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE
```

启动 litellm

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

测试请求

```bash
curl http://0.0.0.0:4000/rerank \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "cohere-rerank-v3.5",
    "query": "What is the capital of the United States?",
    "documents": [
        "Carson City is the capital city of the American state of Nevada.",
        "The Commonwealth of the Northern Mariana Islands is a group of islands in the Pacific Ocean. Its capital is Saipan.",
        "Washington, D.C. is the capital of the United States.",
        "Capital punishment has existed in the United States since before it was a country."
    ],
    "top_n": 3
  }'
```

</TabItem>
</Tabs>
