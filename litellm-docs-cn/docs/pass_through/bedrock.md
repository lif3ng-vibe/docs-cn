# Bedrock（boto3）SDK

面向 Bedrock 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ✅ | 适用于 `/invoke` 与 `/converse` 端点 |
| 负载均衡 | ✅ | 可以在多个部署之间对 `/invoke`、`/converse` 路由做负载均衡| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如果你需要这个功能请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ✅ | |

只需把 `https://bedrock-runtime.{aws_region_name}.amazonaws.com` 替换为 `LITELLM_PROXY_BASE_URL/bedrock` 🚀

## 概览

LiteLLM 支持两种调用 Bedrock 端点的方式：

### 1. **使用 config.yaml**（模型端点推荐）

在 `config.yaml` 中定义 Bedrock 模型并按名称引用。代理会处理认证与路由。

**适用于**：`/converse`、`/converse-stream`、`/invoke`、`/invoke-with-response-stream`

```yaml showLineNumbers
model_list:
  - model_name: my-bedrock-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      custom_llm_provider: bedrock
```

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/my-bedrock-model/converse' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{"messages": [{"role": "user", "content": [{"text": "Hello"}]}]}'
```

### 2. **直接透传**（非模型端点）

通过环境变量设置 AWS 凭据，然后直接调用 Bedrock 端点。

**适用于**：防护栏（Guardrails）、知识库（Knowledge Bases）、Agents 以及其他非模型端点

```bash showLineNumbers
export AWS_ACCESS_KEY_ID=""
export AWS_SECRET_ACCESS_KEY=""
export AWS_REGION_NAME="us-west-2"
```

```bash showLineNumbers
curl "http://0.0.0.0:4000/bedrock/guardrail/my-guardrail-id/version/1/apply" \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{"contents": [{"text": {"text": "Hello"}}], "source": "INPUT"}'
```

支持**全部** Bedrock 端点（包括流式）。

[**查看所有 Bedrock 端点**](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html)

## 快速上手

我们来调用 Bedrock 的 [`/converse` 端点](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html)

1. 创建一个包含你的 Bedrock 模型的 `config.yaml` 文件

```yaml showLineNumbers
model_list:
  - model_name: my-bedrock-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      custom_llm_provider: bedrock
```

设置你的 AWS 凭据：

```bash showLineNumbers
export AWS_ACCESS_KEY_ID=""  # Access key
export AWS_SECRET_ACCESS_KEY="" # Secret access key
```

2. 启动 LiteLLM 代理 

```bash showLineNumbers
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

使用 config 中的模型名称调用 Bedrock converse 端点：

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/my-bedrock-model/converse' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
        {
            "role": "user",
            "content": [{"text": "Hello, how are you?"}]
        }
    ],
    "inferenceConfig": {
        "maxTokens": 100
    }
}'
```

## 使用 config.yaml 配置

用 config.yaml 定义 Bedrock 模型，然后经由透传端点使用它们。

### 1. 在 config.yaml 中定义模型

```yaml showLineNumbers
model_list:
  - model_name: my-claude-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      custom_llm_provider: bedrock
  
  - model_name: my-cohere-model
    litellm_params:
      model: bedrock/cohere.command-r-v1:0
      aws_region_name: us-east-1
      custom_llm_provider: bedrock
```

### 2. 用配置启动代理

```bash showLineNumbers
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 调用 Bedrock Converse 端点

在 URL 路径中使用 config 里的 `model_name`：

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/my-claude-model/converse' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
        {
            "role": "user",
            "content": [{"text": "Hello, how are you?"}]
        }
    ],
    "inferenceConfig": {
        "temperature": 0.5,
        "maxTokens": 100
    }
}'
```

### 4. 调用 Bedrock Converse Stream 端点

流式响应请使用 `/converse-stream` 端点：

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/my-claude-model/converse-stream' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
        {
            "role": "user",
            "content": [{"text": "Tell me a short story"}]
        }
    ],
    "inferenceConfig": {
        "temperature": 0.7,
        "maxTokens": 200
    }
}'
```

#### `/converse-stream` 上的 post_call 防护栏

调用方密钥上的 `post_call` 防护栏会在 `/converse-stream` 流式输出的同时进行扫描，方式与扫描 `/v1/chat/completions` 流相同：

- `streaming_buffer_until_moderated: false` 时（大多数防护栏的默认值），代理会按 Bedrock 发送的节奏转发帧，每 `streaming_sampling_rate` 帧（默认 5）扫描一次文本，并在结尾再扫一次。文本会在防护栏给出判定之前到达客户端，且不应用脱敏。每次扫描都会暂停流，直到防护栏返回结果，因此慢防护栏会拉长长回答的耗时（Bedrock 防护栏下，一段 700 词的回答约花 50 秒而不是 12 秒）；改用 `streaming_end_of_stream_only: true` 可改为只在结尾扫描一次。
- `streaming_buffer_until_moderated: true` 时（[Bedrock 防护栏](../proxy/guardrails/bedrock#上下文接地contextual-grounding)的默认值），代理会先扣住整个流，完成扫描后再按内容块应用脱敏发送。
- 首帧之后被拦截会以 AWS `validationException` 事件结束流，AWS SDK 会将其抛成携带防护栏消息的 `EventStreamError`。首帧之前被拦截则返回 HTTP 错误。
- 用自己的钩子而非 `apply_guardrail` 扫描响应的防护栏（例如未开启 `use_v2: true` 的 Noma 防护栏）、设置了 `mask_response_content: true` 的防护栏、开启 `streaming_buffer_release_on_scan: true` 的扣流防护栏、开启 `run_in_parallel: true` 的 post_call 防护栏，以及 post_call 策略管道，仍会扣住整个流并一次性扫描。对 Noma，请设置 `use_v2: true` 以便在流到达时扫描。

### config.yaml 下支持的 Bedrock 端点

使用 config.yaml 中的模型时，可以调用任意 Bedrock 端点：

| 端点 | 说明 | 示例 |
|----------|-------------|---------|
| `/model/{model_name}/converse` | Converse API | `http://0.0.0.0:4000/bedrock/model/my-claude-model/converse` |
| `/model/{model_name}/converse-stream` | 流式 Converse | `http://0.0.0.0:4000/bedrock/model/my-claude-model/converse-stream` |
| `/model/{model_name}/invoke` | 旧版 Invoke API | `http://0.0.0.0:4000/bedrock/model/my-claude-model/invoke` |
| `/model/{model_name}/invoke-with-response-stream` | 旧版流式 | `http://0.0.0.0:4000/bedrock/model/my-claude-model/invoke-with-response-stream` |

代理会自动把 `model_name` 解析为你的 `config.yaml` 中配置的实际 Bedrock 模型 ID 和区域。

### 跨多个部署的负载均衡

用同一个 `model_name` 定义多个 Bedrock 部署，即可启用自动负载均衡。

#### 1. 在 config.yaml 中定义多个部署

```yaml showLineNumbers
model_list:
  # First deployment - us-west-2
  - model_name: my-claude-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      custom_llm_provider: bedrock
  
  # Second deployment - us-east-1 (load balanced)
  - model_name: my-claude-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
      custom_llm_provider: bedrock
```

#### 2. 用配置启动代理

```bash showLineNumbers
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

#### 3. 调用端点——请求会被自动负载均衡

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/my-claude-model/invoke' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "max_tokens": 100,
    "messages": [
        {
            "role": "user",
            "content": "Hello, how are you?"
        }
    ],
    "anthropic_version": "bedrock-2023-05-31"
}'
```

代理会自动把请求分发到 `us-west-2` 和 `us-east-1` 两个部署上。这对所有 Bedrock 端点都生效：`/invoke`、`/invoke-with-response-stream`、`/converse` 和 `/converse-stream`。

#### 在负载均衡下使用 boto3 SDK

你也可以用 boto3 SDK 调用这个负载均衡端点：

```python showLineNumbers
import boto3
import json
import os

# Set dummy AWS credentials (required by boto3, but not used by LiteLLM proxy)
os.environ['AWS_ACCESS_KEY_ID'] = 'dummy'
os.environ['AWS_SECRET_ACCESS_KEY'] = 'dummy'
os.environ['AWS_BEARER_TOKEN_BEDROCK'] = "sk-<your-litellm-api-key>"  # your litellm proxy api key

# Point boto3 to the LiteLLM proxy
bedrock_runtime = boto3.client(
    service_name='bedrock-runtime',
    region_name='us-west-2',
    endpoint_url='http://0.0.0.0:4000/bedrock'
)

# Call the load-balanced model
response = bedrock_runtime.invoke_model(
    modelId='my-claude-model',  # Your model_name from config.yaml
    contentType='application/json',
    accept='application/json',
    body=json.dumps({
        "max_tokens": 100,
        "messages": [
            {
                "role": "user",
                "content": "Hello, how are you?"
            }
        ],
        "anthropic_version": "bedrock-2023-05-31"
    })
)

# Parse response
response_body = json.loads(response['body'].read())
print(response_body['content'][0]['text'])
```

代理会自动把你的 boto3 请求负载均衡到所有已配置的部署上。

### config.yaml 模型上的 Bedrock 防护栏

<SinceVersion v="1.108.0" />

`config.yaml` 中模型上的 `guardrailConfig`（或界面上添加的模型）同样会作用于这些透传路由，方式与其在 `/v1/chat/completions` 上一致

```yaml showLineNumbers
model_list:
  - model_name: my-claude-model
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      guardrailConfig:
        guardrailIdentifier: ff6ujrregl1q
        guardrailVersion: DRAFT
        trace: enabled
```

| 路由 | 代理如何发送防护栏 |
|-------|-----------------------------------|
| `/converse` | 请求体中的 `guardrailConfig` |
| `/converse-stream` | 请求体中的 `guardrailConfig`，若你设置了 `streamProcessingMode` 也一并携带 |
| `/invoke`、`/invoke-with-response-stream` | `X-Amzn-Bedrock-GuardrailIdentifier`、`X-Amzn-Bedrock-GuardrailVersion` 与 `X-Amzn-Bedrock-Trace` 请求头 |

模型的防护栏会替换调用方在请求体或请求头中携带的任何防护栏，因此调用方无法将其关闭或另选一个。负载均衡下，每个请求都会套用服务它的部署所配置的防护栏。

当 Bedrock 拦截请求时，`/converse` 返回 `stopReason: guardrail_intervened`，`/invoke` 返回 `amazon-bedrock-guardrailAction: INTERVENED`，均附带你的拦截消息；`trace` 启用时还会附带防护栏追踪。

`/invoke` 路由只接受 `guardrailIdentifier`、`guardrailVersion` 与 `trace`。模型的 `guardrailConfig` 缺少 `guardrailVersion`、或引用了不存在的防护栏时，这些路由会返回 400，与 `/v1/chat/completions` 一致。

透传会把请求体原样发给 Bedrock，因此 Bedrock 会检查其中的每条消息。要让 Bedrock 只检查 Converse 请求的一部分，可把该部分包进 `guardContent` 块，参见 [Selectively evaluate content](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-converse-api.html)。

### 来自 Bedrock 请求元数据的会话 ID

<SinceVersion v="1.109.0" />

Bedrock 客户端可以用[请求元数据](https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-request-metadata.html)标记每次调用：在 `/converse` 与 `/converse-stream` 上作为请求体里的 `requestMetadata` 字段发送，或在 `/invoke` 与 `/invoke-with-response-stream` 上作为 `X-Amzn-Bedrock-Request-Metadata` JSON 请求头发送。当元数据里带有 `sessionId`、`threadId` 或 `conversationId` 键时，代理会把它的值用作该次调用的 LiteLLM 会话 ID，因此发送相同值的调用会在花费日志里归入同一个会话。按键的这个顺序依次检查，取第一个非空字符串并原样使用。同一请求上若带 `x-litellm-session-id` 或 `x-litellm-trace-id` 请求头，则以请求头为准。

使用上文创建的 `bedrock_runtime` 客户端：

```python showLineNumbers
response = bedrock_runtime.converse(
    modelId='my-claude-model',  # Your model_name from config.yaml
    messages=[{"role": "user", "content": [{"text": "Hello, how are you?"}]}],
    requestMetadata={"threadId": "thread-abc-123"},
)
```

## 示例

`http://0.0.0.0:4000/bedrock` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

关键改动： 

| **原始端点**                                           | **替换为**                        |
|------------------------------------------------------|-----------------------------------|
| `https://bedrock-runtime.{aws_region_name}.amazonaws.com`          | `http://0.0.0.0:4000/bedrock`（LITELLM_PROXY_BASE_URL="`http://0.0.0.0:4000`"）      |
| `AWS4-HMAC-SHA256..`                                 | `Bearer anything`（若代理上已配置虚拟密钥，请使用 `Bearer LITELLM_VIRTUAL_KEY`）                    |



### **示例 1：Converse API**

#### LiteLLM 代理调用 

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/cohere.command-r-v1:0/converse' \
-H 'Authorization: Bearer sk-anything' \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
         {"role": "user",
        "content": [{"text": "Hello"}]
    }
    ]
}'
```

#### 直接调用 Bedrock API 

```bash showLineNumbers
curl -X POST 'https://bedrock-runtime.us-west-2.amazonaws.com/model/cohere.command-r-v1:0/converse' \
-H 'Authorization: AWS4-HMAC-SHA256..' \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
         {"role": "user",
        "content": [{"text": "Hello"}]
    }
    ]
}'
```

### **示例 2：应用防护栏**

**准备**：为直接透传设置 AWS 凭据

```bash showLineNumbers
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"
export AWS_REGION_NAME="us-west-2"
```

启动代理：

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

#### LiteLLM 代理调用 

```bash showLineNumbers
curl "http://0.0.0.0:4000/bedrock/guardrail/guardrailIdentifier/version/guardrailVersion/apply" \
    -H 'Authorization: Bearer sk-anything' \
    -H 'Content-Type: application/json' \
    -X POST \
    -d '{
      "contents": [{"text": {"text": "Hello world"}}],
      "source": "INPUT"
       }'
```

#### 直接调用 Bedrock API

```bash showLineNumbers
curl "https://bedrock-runtime.us-west-2.amazonaws.com/guardrail/guardrailIdentifier/version/guardrailVersion/apply" \
    -H 'Authorization: AWS4-HMAC-SHA256..' \
    -H 'Content-Type: application/json' \
    -X POST \
    -d '{
      "contents": [{"text": {"text": "Hello world"}}],
      "source": "INPUT"
       }'
```

### **示例 3：查询知识库**

**准备**：为直接透传设置 AWS 凭据

```bash showLineNumbers
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"
export AWS_REGION_NAME="us-west-2"
```

启动代理：

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

#### LiteLLM 代理调用

```bash showLineNumbers
curl -X POST "http://0.0.0.0:4000/bedrock/knowledgebases/{knowledgeBaseId}/retrieve" \
-H 'Authorization: Bearer sk-anything' \
-H 'Content-Type: application/json' \
-d '{
    "nextToken": "string",
    "retrievalConfiguration": { 
        "vectorSearchConfiguration": { 
          "filter": { ... },
          "numberOfResults": number,
          "overrideSearchType": "string"
        }
    },
    "retrievalQuery": { 
        "text": "string"
    }
}'
```

#### 直接调用 Bedrock API 

```bash showLineNumbers
curl -X POST "https://bedrock-agent-runtime.us-west-2.amazonaws.com/knowledgebases/{knowledgeBaseId}/retrieve" \
-H 'Authorization: AWS4-HMAC-SHA256..' \
-H 'Content-Type: application/json' \
-d '{
    "nextToken": "string",
    "retrievalConfiguration": { 
        "vectorSearchConfiguration": { 
          "filter": { ... },
          "numberOfResults": number,
          "overrideSearchType": "string"
        }
    },
    "retrievalQuery": { 
        "text": "string"
    }
}'
```


## 高级——配合虚拟密钥使用 

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把原始的 AWS 密钥交给开发者，同时仍然让他们能用 AWS Bedrock 端点。

### 用法

1. 配置环境

```bash showLineNumbers
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""
export AWS_ACCESS_KEY_ID=""  # Access key
export AWS_SECRET_ACCESS_KEY="" # Secret access key
export AWS_REGION_NAME="" # us-east-1, us-east-2, us-west-1, us-west-2
```

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

2. 生成虚拟密钥 

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{}'
```

预期响应 

```bash showLineNumbers
{
    ...
    "key": "sk-<virtual-key>"
}
```

3. 测试一下！ 


```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/bedrock/model/cohere.command-r-v1:0/converse' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
         {"role": "user",
        "content": [{"text": "Hello"}]
    }
    ]
}'
```

## 高级——Bedrock Agents 

通过 LiteLLM 代理调用 Bedrock Agents

**准备**：在你的 LiteLLM 代理服务器上设置 AWS 凭据

```bash showLineNumbers
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"
export AWS_REGION_NAME="us-west-2"
```

启动代理：

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

**从 Python 调用**：

```python showLineNumbers
import os 
import boto3

# Set dummy AWS credentials (required by boto3, but not used by LiteLLM proxy)
os.environ["AWS_ACCESS_KEY_ID"] = "dummy"
os.environ["AWS_SECRET_ACCESS_KEY"] = "dummy"
os.environ["AWS_BEARER_TOKEN_BEDROCK"] = "sk-<your-litellm-api-key>"  # your litellm proxy api key

# Create the client
runtime_client = boto3.client(
    service_name="bedrock-agent-runtime", 
    region_name="us-west-2", 
    endpoint_url="http://0.0.0.0:4000/bedrock"
)

response = runtime_client.invoke_agent(
    agentId="L1RT58GYRW",
    agentAliasId="MFPSBCXYTW",
    sessionId="12345",
    inputText="Who do you know?"
)

completion = ""

for event in response.get("completion"):
    chunk = event["chunk"]
    completion += chunk["bytes"].decode()

print(completion)
```

## 在 LiteLLM 中使用 LangChain AWS SDK

你可以把 [LangChain AWS SDK](https://python.langchain.com/docs/integrations/chat/bedrock/) 与 LiteLLM 代理搭配使用，获得成本追踪、负载均衡以及其他 LiteLLM 能力。

### 快速上手

**1. 安装 LangChain AWS**：

```bash showLineNumbers
uv add langchain-aws
```

**2. 配置 LiteLLM 代理**：

创建一个 `config.yaml`：

```yaml showLineNumbers
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
      custom_llm_provider: bedrock
```

启动代理：

```bash showLineNumbers
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"

litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

**3. 让 LangChain 走 LiteLLM**：

```python showLineNumbers
from langchain_aws import ChatBedrockConverse
from langchain_core.messages import HumanMessage

# Your LiteLLM API key
API_KEY = "Bearer sk-<your-litellm-api-key>"

# Initialize ChatBedrockConverse pointing to LiteLLM proxy
llm = ChatBedrockConverse(
    model_id="us.anthropic.{{anthropic}}",
    endpoint_url="http://localhost:4000/bedrock",
    region_name="us-east-1",
    aws_access_key_id=API_KEY,
    aws_secret_access_key="bedrock"  # Any non-empty value works
)

# Invoke the model
messages = [HumanMessage(content="Hello, how are you?")]
response = llm.invoke(messages)

print(response.content)
```

### 进阶示例：带引用的 PDF 文档处理

LangChain AWS SDK 支持 Bedrock 的文档处理能力。下面展示如何与 LiteLLM 搭配使用：

```python showLineNumbers
import os
import json
from langchain_aws import ChatBedrockConverse
from langchain_core.messages import HumanMessage

# Your LiteLLM API key
API_KEY = "Bearer sk-<your-litellm-api-key>"

def get_llm() -> ChatBedrockConverse:
    """Initialize LLM pointing to LiteLLM proxy"""
    llm = ChatBedrockConverse(
        model_id="us.anthropic.{{anthropic}}",
        base_model_id="anthropic.{{anthropic}}",
        endpoint_url="http://localhost:4000/bedrock",
        region_name="us-east-1",
        aws_access_key_id=API_KEY,
        aws_secret_access_key="bedrock"
    )
    return llm

if __name__ == "__main__":
    # Initialize the LLM
    llm = get_llm()
    
    # Read PDF file as bytes (Converse API requires raw bytes)
    with open("your-document.pdf", "rb") as file:
        file_bytes = file.read()
    
    # Prepare messages with document attachment
    messages = [
        HumanMessage(content=[
            {"text": "What is the policy number in this document?"},
            {
                "document": {
                    "format": "pdf",
                    "name": "PolicyDocument",
                    "source": {"bytes": file_bytes},
                    "citations": {"enabled": True}
                }
            }
        ])
    ]
    
    # Invoke the LLM
    response = llm.invoke(messages)
    
    # Print response with citations
    print(json.dumps(response.content, indent=4))
```

### 支持的 LangChain 能力

所有 LangChain AWS 能力都可以搭配 LiteLLM 使用：

| 功能 | 支持情况 | 说明 |
|---------|-----------|-------|
| 文本生成 | ✅ | 完整支持 |
| 流式 | ✅ | 使用 `stream()` 方法 |
| 文档处理 | ✅ | PDF、图片等 |
| 引用 | ✅ | 在文档配置中启用 |
| 工具调用 | ✅ | 支持函数调用 |
| 多模态 | ✅ | 文本 + 图片 + 文档 |

### 故障排查

**问题**：`UnknownOperationException` 报错

**解决**：确认端点 URL 格式正确：
- ✅ 正确：`http://localhost:4000/bedrock`
- ❌ 错误：`http://localhost:4000/bedrock/v2`

**问题**：认证报错

**解决**：确保 API 密钥格式正确：
```python
aws_access_key_id="Bearer sk-<your-litellm-api-key>"  # Include "Bearer " prefix
```
