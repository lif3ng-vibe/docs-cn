import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 搭配 LiteLLM 使用 Google GenAI SDK

通过 LiteLLM 代理，用 Google 官方的 GenAI SDK（JavaScript/TypeScript 与 Python）调用任何 LLM 提供商。

Google GenAI SDK（JS 端为 `@google/genai`，Python 端为 `google-genai`）为调用 Gemini 模型提供了原生接口。把它指向 LiteLLM 之后，同一套 SDK 即可用于 OpenAI、Anthropic、Bedrock、Azure、Vertex AI 或任何其他提供商，同时保留 Gemini 原生的请求/响应格式。

## 为什么搭配 LiteLLM 使用 Google GenAI SDK？

**开发者收益：**
- **通用模型访问**：通过 Google GenAI SDK 接口使用任何 LiteLLM 支持的模型（Anthropic、OpenAI、Vertex AI、Bedrock 等）
- **更高的速率限制与可靠性**：在多个模型与提供商之间做负载均衡，避免触达单个提供商的限额；再配上回退机制，即使某个提供商故障也能拿到响应

**代理管理员收益：**
- **集中管理**：通过一个 LiteLLM 代理实例控制所有模型的访问，无需给开发者逐一发放各提供商的 API 密钥
- **预算控制**：为所有 SDK 用量设置花费上限并追踪成本
- **日志与可观测性**：借助成本追踪、日志与分析追踪所有请求

| 功能 | 是否支持 | 说明 |
|---------|-----------|-------|
| 成本追踪 | ✅ | `/generateContent` 端点上的所有模型 |
| 日志 | ✅ | 适用于所有集成方式 |
| 流式 | ✅ | 支持 `streamGenerateContent` |
| 虚拟密钥 | ✅ | 用 LiteLLM 密钥替代 Google 密钥 |
| 负载均衡 | ✅ | 经由原生 Router 端点 |
| 回退机制 | ✅ | 经由原生 Router 端点 |

## 快速上手

### 1. 安装 SDK

<Tabs>
<TabItem value="js" label="JavaScript/TypeScript">

```bash
npm install @google/genai
```

</TabItem>
<TabItem value="python" label="Python">

```bash
uv add google-genai
```

</TabItem>
</Tabs>

### 2. 启动 LiteLLM 代理

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

```bash
litellm --config config.yaml
```

### 3. 通过 LiteLLM 调用 SDK

<Tabs>
<TabItem value="js" label="JavaScript/TypeScript">

```javascript title="index.js" showLineNumbers
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: "sk-<your-api-key>",  // LiteLLM virtual key (not a Google key)
  httpOptions: {
    baseUrl: "http://localhost:4000/gemini",  // LiteLLM proxy URL
  },
});

async function main() {
  const response = await ai.models.generateContent({
    model: "{{gemini_flash}}",
    contents: "Explain how AI works",
  });
  console.log(response.text);
}

main();
```

</TabItem>
<TabItem value="python" label="Python">

```python title="main.py" showLineNumbers
from google import genai

client = genai.Client(
    api_key="sk-<your-litellm-api-key>",  # LiteLLM virtual key (not a Google key)
    http_options={"base_url": "http://localhost:4000/gemini"},  # LiteLLM proxy URL
)

response = client.models.generate_content(
    model="{{gemini_flash}}",
    contents="Explain how AI works",
)
print(response.text)
```

</TabItem>
<TabItem value="curl" label="curl">

```bash
curl "http://localhost:4000/gemini/v1beta/models/{{gemini_flash}}:generateContent?key=sk-<your-litellm-api-key>" \
  -H 'Content-Type: application/json' \
  -X POST \
  -d '{
    "contents": [{
      "parts": [{"text": "Explain how AI works"}]
    }]
  }'
```

</TabItem>
</Tabs>

## 流式

<Tabs>
<TabItem value="js" label="JavaScript/TypeScript">

```javascript title="streaming.js" showLineNumbers
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: "sk-<your-api-key>",
  httpOptions: {
    baseUrl: "http://localhost:4000/gemini",
  },
});

async function main() {
  const response = await ai.models.generateContentStream({
    model: "{{gemini_flash}}",
    contents: "Write a short poem about the ocean",
  });

  for await (const chunk of response) {
    process.stdout.write(chunk.text);
  }
}

main();
```

</TabItem>
<TabItem value="python" label="Python">

```python title="streaming.py" showLineNumbers
from google import genai

client = genai.Client(
    api_key="sk-<your-litellm-api-key>",
    http_options={"base_url": "http://localhost:4000/gemini"},
)

response = client.models.generate_content_stream(
    model="{{gemini_flash}}",
    contents="Write a short poem about the ocean",
)

for chunk in response:
    print(chunk.text, end="")
```

</TabItem>
</Tabs>

## 多轮对话

<Tabs>
<TabItem value="js" label="JavaScript/TypeScript">

```javascript title="chat.js" showLineNumbers
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: "sk-<your-api-key>",
  httpOptions: {
    baseUrl: "http://localhost:4000/gemini",
  },
});

async function main() {
  const chat = ai.chats.create({
    model: "{{gemini_flash}}",
  });

  const response1 = await chat.sendMessage({ message: "I have 2 dogs and 3 cats." });
  console.log(response1.text);

  const response2 = await chat.sendMessage({ message: "How many pets is that in total?" });
  console.log(response2.text);
}

main();
```

</TabItem>
<TabItem value="python" label="Python">

```python title="chat.py" showLineNumbers
from google import genai

client = genai.Client(
    api_key="sk-<your-litellm-api-key>",
    http_options={"base_url": "http://localhost:4000/gemini"},
)

chat = client.chats.create(model="{{gemini_flash}}")

response1 = chat.send_message("I have 2 dogs and 3 cats.")
print(response1.text)

response2 = chat.send_message("How many pets is that in total?")
print(response2.text)
```

</TabItem>
</Tabs>


## 进阶：用 GenAI SDK 调用任意模型

默认情况下，GenAI SDK 面向的是 Gemini 模型。但借助 LiteLLM 的 Router，你可以把 GenAI SDK 的请求路由到**任何提供商**：Anthropic、OpenAI、Bedrock 等。

它的原理是用 `model_group_alias` 把 Gemini 模型名映射到你想要的提供商模型上，格式转换由 LiteLLM 在内部完成。

:::info

要让它生效，请把 SDK 的 `baseUrl` 指向 `http://localhost:4000`（不带 `/gemini`）。这样请求会走 LiteLLM 的原生 Google 端点，经由 Router 处理并支持模型别名。

:::

<Tabs>
<TabItem value="anthropic" label="Anthropic">

把 `{{gemini_flash}}` 的请求路由到 Claude Sonnet：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  model_group_alias: {"{{gemini_flash}}": "claude-sonnet"}
```

</TabItem>
<TabItem value="openai" label="OpenAI">

把 `{{gemini_flash}}` 的请求路由到 `{{openai_large}}`：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: openai-gpt
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

router_settings:
  model_group_alias: {"{{gemini_flash}}": "openai-gpt"}
```

</TabItem>
<TabItem value="bedrock" label="Bedrock">

把 `{{gemini_flash}}` 的请求路由到 Bedrock 上的 Claude：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
      aws_region_name: us-east-1

router_settings:
  model_group_alias: {"{{gemini_flash}}": "bedrock-claude"}
```

</TabItem>
<TabItem value="multi" label="Multi-Provider Load Balancing">

在 Anthropic 与 OpenAI 之间做负载均衡：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: my-model
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: my-model
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

router_settings:
  model_group_alias: {"{{gemini_flash}}": "my-model"}
```

</TabItem>
</Tabs>

然后把 SDK 的 `baseUrl` 指向 LiteLLM（不带 `/gemini`）来使用：

<Tabs>
<TabItem value="js" label="JavaScript/TypeScript">

```javascript title="any_model.js" showLineNumbers
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: "sk-<your-api-key>",
  httpOptions: {
    baseUrl: "http://localhost:4000",  // No /gemini — goes through the router
  },
});

async function main() {
  // This calls Claude/{{openai_large}}/Bedrock under the hood via model_group_alias
  const response = await ai.models.generateContent({
    model: "{{gemini_flash}}",
    contents: "Hello from any model!",
  });
  console.log(response.text);
}

main();
```

</TabItem>
<TabItem value="python" label="Python">

```python title="any_model.py" showLineNumbers
from google import genai

client = genai.Client(
    api_key="sk-<your-litellm-api-key>",
    http_options={"base_url": "http://localhost:4000"},  # No /gemini
)

# This calls Claude/{{openai_large}}/Bedrock under the hood via model_group_alias
response = client.models.generate_content(
    model="{{gemini_flash}}",
    contents="Hello from any model!",
)
print(response.text)
```

</TabItem>
</Tabs>


## 透传与原生 Router 端点的对比

LiteLLM 提供两种处理 GenAI SDK 请求的方式：

| | 透传（`/gemini`） | 原生 Router（`/`） |
|---|---|---|
| **baseUrl** | `http://localhost:4000/gemini` | `http://localhost:4000` |
| **模型** | 仅 Gemini | 经 `model_group_alias` 使用任意提供商 |
| **格式转换** | 无——直接代理到 Google | 内部完成转换 |
| **成本追踪** | ✅ | ✅ |
| **虚拟密钥** | ✅ | ✅ |
| **负载均衡** | ❌ | ✅ |
| **回退机制** | ❌ | ✅ |
| **最适合** | 简单的 Gemini 代理 | 多提供商路由 |

## 通过环境变量配置

也可以不写代码，改用环境变量配置 SDK：

```bash
# For JavaScript SDK (@google/genai)
export GOOGLE_GEMINI_BASE_URL="http://localhost:4000/gemini"
export GEMINI_API_KEY="sk-<your-litellm-api-key>"

# For Python SDK (google-genai)
# Note: The Python SDK does not support a base URL env var.
# Configure it in code with http_options={"base_url": "..."} instead.
export GEMINI_API_KEY="sk-<your-litellm-api-key>"
```

这对构建在 GenAI SDK 之上的工具（如 [Gemini CLI](./litellm_gemini_cli.md)）尤其有用。

## 相关资源

- [搭配 LiteLLM 使用 Gemini CLI](./litellm_gemini_cli.md)
- [Google AI Studio 透传](../pass_through/google_ai_studio)
- [搭配 LiteLLM 使用 Google ADK](./google_adk.md)
- [LiteLLM 代理快速上手](../proxy/quick_start)
- [`@google/genai` npm 包](https://www.npmjs.com/package/@google/genai)
- [`google-genai` PyPI 包](https://pypi.org/project/google-genai/)
