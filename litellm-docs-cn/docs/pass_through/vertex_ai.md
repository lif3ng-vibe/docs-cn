import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Vertex AI SDK

面向 Vertex AI 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ✅ | 支持 `/generateContent` 端点上的所有模型 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如果你需要这个功能请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ✅ | |

## 支持的端点

LiteLLM 支持 3 条 Vertex AI 透传路由：

1. `/vertex_ai` → 路由到 `https://{vertex_location}-aiplatform.googleapis.com/`
2. `/vertex_ai/discovery` → 路由到 [`https://discoveryengine.googleapis.com`](https://discoveryengine.googleapis.com/) - [查看搜索数据存储指南](./vertex_ai_search_datastores.md)
3. `/vertex_ai/live` → 升级为 Vertex AI Live API WebSocket（`google.cloud.aiplatform.v1.LlmBidiService/BidiGenerateContent`）- [查看 Live WebSocket 指南](./vertex_ai_live_websocket.md)

## 如何使用

只需把 `https://REGION-aiplatform.googleapis.com` 替换为 `LITELLM_PROXY_BASE_URL/vertex_ai`

LiteLLM 支持 3 种经由透传调用 Vertex AI 端点的流程：

1. **指定凭据**：管理员为特定项目/区域设置透传凭据。

2. **默认凭据**：管理员设置默认凭据。

3. **客户端凭据**：用户可以把客户端侧凭据透传给 Vertex AI（默认行为——如果没有找到默认凭据或映射凭据，请求会被直接透传）。


## 用法示例

<Tabs>
<TabItem value="specific_credentials" label="Specific Project/Region">

```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: adroit-crow-413218
      vertex_location: us-central1
      vertex_credentials: /path/to/credentials.json
      use_in_pass_through: true # 👈 KEY CHANGE
```

</TabItem>
<TabItem value="default_credentials" label="Default Credentials">

<Tabs>
<TabItem value="yaml" label="Set in config.yaml">

```yaml
default_vertex_config:
  vertex_project: adroit-crow-413218
  vertex_location: us-central1
  vertex_credentials: /path/to/credentials.json
```
</TabItem>
<TabItem value="env_var" label="Set in environment variables">

```bash
export DEFAULT_VERTEXAI_PROJECT="adroit-crow-413218"
export DEFAULT_VERTEXAI_LOCATION="us-central1"
export DEFAULT_GOOGLE_APPLICATION_CREDENTIALS="/path/to/credentials.json"
```

</TabItem>
</Tabs>
</TabItem>
<TabItem value="client_credentials" label="Client Credentials">

试用 Gemini 3.8 Flash（curl）

```
MODEL_ID="{{gemini_flash}}"
PROJECT_ID="YOUR_PROJECT_ID"
```

```bash
curl \
  -X POST \
  -H "Authorization: Bearer $(gcloud auth application-default print-access-token)" \
  -H "Content-Type: application/json" \
  "${LITELLM_PROXY_BASE_URL}/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/${MODEL_ID}:streamGenerateContent" -d \
  $'{
    "contents": {
      "role": "user",
      "parts": [
        {
        "fileData": {
          "mimeType": "image/png",
          "fileUri": "gs://generativeai-downloads/images/scones.jpg"
          }
        },
        {
          "text": "Describe this picture."
        }
      ]
    }
  }'
```

</TabItem>
</Tabs>


#### **用法示例**

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/${MODEL_ID}:generateContent \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{
    "contents":[{
      "role": "user", 
      "parts":[{"text": "How are you doing today?"}]
    }]
  }'
```

</TabItem>
<TabItem value="js" label="Vertex Node.js SDK">

```javascript
const { VertexAI } = require('@google-cloud/vertexai');

const vertexAI = new VertexAI({
    project: 'your-project-id', // enter your vertex project id
    location: 'us-central1', // enter your vertex region
    apiEndpoint: "localhost:4000/vertex_ai" // <proxy-server-url>/vertex_ai # note, do not include 'https://' in the url
});

const model = vertexAI.getGenerativeModel({
    model: '{{gemini_pro}}'
}, {
    customHeaders: {
        "x-litellm-api-key": "sk-<your-litellm-api-key>" // Your litellm Virtual Key
    }
});

async function generateContent() {
    try {
        const prompt = {
            contents: [{
                role: 'user',
                parts: [{ text: 'How are you doing today?' }]
            }]
        };

        const response = await model.generateContent(prompt);
        console.log('Response:', response);
    } catch (error) {
        console.error('Error:', error);
    }
}

generateContent();
```

</TabItem>
</Tabs>


## Vertex AI Live API WebSocket

LiteLLM 现在可以代理 Vertex AI Live API，让你在无需把 Google 凭据暴露给客户端的情况下，试用 Gemini Live 模型的流式音频/文本。

- 通过 `default_vertex_config` 或环境变量配置默认 Vertex 凭据（见上文示例）。
- 连接到 `wss://<PROXY_URL>/vertex_ai/live`。LiteLLM 会把你保存的凭据换成短期有效的访问令牌，并在两个方向上转发消息。
- 可选的查询参数 `vertex_project`、`vertex_location` 和 `model` 让你为多项目环境或仅提供全局端点的模型覆盖默认值。

```python title="client.py"
import asyncio
import json

from websockets.asyncio.client import connect


async def main() -> None:
    headers = {
        "x-litellm-api-key": "Bearer sk-your-litellm-key",
        "Content-Type": "application/json",
    }
    async with connect(
        "ws://localhost:4000/vertex_ai/live",
        additional_headers=headers,
    ) as ws:
        await ws.send(
            json.dumps(
                {
                    "setup": {
                        "model": "projects/your-project/locations/us-central1/publishers/google/models/gemini-2.0-flash-live-preview-04-09",
                        "generation_config": {"response_modalities": ["TEXT"]},
                    }
                }
            )
        )

        async for message in ws:
            print("server:", message)


if __name__ == "__main__":
    asyncio.run(main())
```


## 快速上手

我们来调用 Vertex AI 的 [`/generateContent` 端点](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference)

1. 把 Vertex AI 凭据加入你的环境 

```bash
export DEFAULT_VERTEXAI_PROJECT="" # "adroit-crow-413218"
export DEFAULT_VERTEXAI_LOCATION="" # "us-central1"
export DEFAULT_GOOGLE_APPLICATION_CREDENTIALS="" # "/Users/Downloads/adroit-crow-413218-a956eef1a2a8.json"
```

2. 启动 LiteLLM 代理 

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

我们来调用 Google AI Studio 的 Token 计数端点

```bash
curl http://localhost:4000/vertex-ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/{{gemini_pro}}:generateContent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "contents":[{
      "role": "user",
      "parts":[{"text": "How are you doing today?"}]
    }]
  }'
```



## 支持的 API 端点

- Gemini API
- Embeddings API
- Code Completion API
- Batch prediction API
- Tuning API
- CountTokens API

#### Vertex AI 认证

LiteLLM 代理服务器支持两种 Vertex AI 认证方式：

1. 把 Vertex 凭据从客户端传给代理服务器

2. 在代理服务器上设置 Vertex AI 凭据


## 用法示例

### Gemini API（Generate Content）



```shell
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/{{gemini_flash}}:generateContent \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{"contents":[{"role": "user", "parts":[{"text": "hi"}]}]}'
```



### Embeddings API


```shell
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/textembedding-gecko@001:predict \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{"instances":[{"content": "gm"}]}'
```


### Token 计数 API {#count-tokens-api}

```shell
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/{{gemini_flash}}:countTokens \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{"contents":[{"role": "user", "parts":[{"text": "hi"}]}]}'
```
### Tuning API 

创建微调作业


```shell
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/{{gemini_flash}}:tuningJobs \
      -H "Content-Type: application/json" \
      -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
      -d '{
  "baseModel": "{{gemini_flash}}",
  "supervisedTuningSpec" : {
      "training_dataset_uri": "gs://cloud-samples-data/ai-platform/generative_ai/sft_train_data.jsonl"
  }
}'
```

## 高级

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把原始的 Anthropic API 密钥交给开发者，同时仍然让他们能用 Anthropic 端点。

### 配合虚拟密钥使用 

1. 配置环境

```bash
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""

# vertex ai credentials
export DEFAULT_VERTEXAI_PROJECT="" # "adroit-crow-413218"
export DEFAULT_VERTEXAI_LOCATION="" # "us-central1"
export DEFAULT_GOOGLE_APPLICATION_CREDENTIALS="" # "/Users/Downloads/adroit-crow-413218-a956eef1a2a8.json"
```

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

2. 生成虚拟密钥 

```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{}'
```

预期响应 

```bash
{
    ...
    "key": "sk-<virtual-key>"
}
```

3. 测试一下！ 


```bash
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/{{gemini_pro}}:generateContent \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -d '{
    "contents":[{
      "role": "user", 
      "parts":[{"text": "How are you doing today?"}]
    }]
  }'
```

### 在请求头中发送 `tags`

如果你想让 `tags` 被记录进 LiteLLM 数据库并出现在日志回调上，可以用这个功能。

把 `tags` 以逗号分隔的形式放进请求头。在下面的示例中，下列 tags 会被追踪：

```
tags: ["vertex-js-sdk", "pass-through-endpoint"]
```

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-central1/publishers/google/models/{{gemini_pro}}:generateContent \
  -H "Content-Type: application/json" \
  -H "x-litellm-api-key: Bearer $LITELLM_API_KEY" \
  -H "tags: vertex-js-sdk,pass-through-endpoint" \
  -d '{
    "contents":[{
      "role": "user", 
      "parts":[{"text": "How are you doing today?"}]
    }]
  }'
```

</TabItem>
<TabItem value="js" label="Vertex Node.js SDK">

```javascript
const { VertexAI } = require('@google-cloud/vertexai');

const vertexAI = new VertexAI({
    project: 'your-project-id', // enter your vertex project id
    location: 'us-central1', // enter your vertex region
    apiEndpoint: "localhost:4000/vertex_ai" // <proxy-server-url>/vertex_ai # note, do not include 'https://' in the url
});

const model = vertexAI.getGenerativeModel({
    model: '{{gemini_pro}}'
}, {
    customHeaders: {
        "x-litellm-api-key": "sk-<your-litellm-api-key>", // Your litellm Virtual Key
        "tags": "vertex-js-sdk,pass-through-endpoint"
    }
});

async function generateContent() {
    try {
        const prompt = {
            contents: [{
                role: 'user',
                parts: [{ text: 'How are you doing today?' }]
            }]
        };

        const response = await model.generateContent(prompt);
        console.log('Response:', response);
    } catch (error) {
        console.error('Error:', error);
    }
}

generateContent();
```

</TabItem>
</Tabs>

### 在 Vertex AI 上使用 Anthropic Beta 特性

经由 Vertex AI 透传使用 Anthropic 模型时（例如 Vertex 上的 Claude），你可以启用扩展上下文窗口等 Anthropic beta 特性。

调用 Anthropic 模型时，`anthropic-beta` 请求头会被自动转发给 Vertex AI。

```bash
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-east5/publishers/anthropic/models/{{anthropic}}:rawPredict \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "anthropic-beta: context-1m-2025-08-07" \
  -d '{
    "anthropic_version": "vertex-2023-10-16",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 500
  }'
```

### 使用 `x-pass-` 前缀转发自定义请求头

任何自定义请求头只要加上 `x-pass-` 前缀，就可以转发给提供商。该前缀会在请求头发送给提供商之前被剥掉。

例如：
- `x-pass-anthropic-beta: value` 变成 `anthropic-beta: value`
- `x-pass-custom-header: value` 变成 `custom-header: value`

当你需要发送默认允许清单之外的提供商特有请求头时，这个功能很有用。

```bash
curl http://localhost:4000/vertex_ai/v1/projects/${PROJECT_ID}/locations/us-east5/publishers/anthropic/models/{{anthropic}}:rawPredict \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "x-pass-anthropic-beta: context-1m-2025-08-07" \
  -H "x-pass-custom-feature: enabled" \
  -d '{
    "anthropic_version": "vertex-2023-10-16",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 500
  }'
```

:::info
`x-pass-` 前缀对所有 LLM 透传端点都有效，不限于 Vertex AI。
:::

### 移除 Vertex AI 拒绝的 Anthropic Beta 值 {#removing-anthropic-beta-values-vertex-ai-rejects}

<SinceVersion v="1.108.0" />

某些 Anthropic API 能接受的 `anthropic-beta` 取值，在 Vertex AI 上调用 Claude 时会收到 400。例如 ``Unexpected value(s) `files-api-2025-04-14` for the `anthropic-beta` header``。当你无法控制的客户端发送了这类取值时，把它列入 `general_settings.vertex_ai_pass_through_drop_anthropic_betas`，`/vertex_ai/*` 与 `/vertex-ai/*` 路由就会在调用 Vertex AI 之前把它剥掉。

```yaml
general_settings:
  vertex_ai_pass_through_drop_anthropic_betas: ["files-api-2025-04-14"]
```

采用该配置后，携带 `anthropic-beta: interleaved-thinking-2025-05-14,files-api-2025-04-14` 的请求到达 Vertex AI 时会变为 `anthropic-beta: interleaved-thinking-2025-05-14`。客户端的其他取值保持原有顺序，若剥完为空则整个请求头被移除。以 `x-pass-anthropic-beta` 发送的取值同样会被剥除。匹配在去除空格后精确且区分大小写，条目中包含多个逗号分隔取值时会按请求头的方式拆分。

该清单作用于所有 Vertex AI Claude 模型。如果你列出了另一个模型需要的 beta，它在该模型上同样被剥除，使用该功能对应请求体字段的请求将收到 Vertex AI 的 400。取值不是字符串列表时，代理会在启动时校验失败并报出键名。配置重载可以在不重启的情况下生效；`store_model_in_db: true` 的代理上 `/config/field/update` 亦可。
