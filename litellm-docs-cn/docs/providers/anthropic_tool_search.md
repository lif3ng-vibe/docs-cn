---
title: "LiteLLM 中的 Anthropic 工具搜索"
sidebar_label: "工具搜索"
description: "通过 LiteLLM 使用 Claude 工具搜索，从庞大工具目录中按需加载工具，在 Chat Completions、Messages 和 Responses 上均有 regex 与 BM25 两种变体。"
---

# 工具搜索

工具搜索让 Claude 能从庞大的工具目录（10,000+ 个工具）中动态发现并按需加载工具。Claude 不再把所有工具定义预先塞进上下文窗口，而是搜索你的工具目录，只加载它需要的工具。

## 支持的提供商

| 提供商 | Chat Completions API | Messages API | [Responses API](#responses-api) |
|----------|---------------------|--------------|---------------|
| **Anthropic API** | ✅ | ✅ | ✅ |
| **Azure Anthropic**（Microsoft Foundry） | ✅ | ✅ | ✅ |
| **Google Cloud Vertex AI** | ✅ | ✅ | ✅ |
| **Amazon Bedrock** | ✅（仅 Invoke API，Claude 4.5 及更新版本） | ✅（仅 Invoke API，Claude 4.5 及更新版本） | ✅（仅 Invoke API，Claude 4.5 及更新版本） |


## 优势

- **上下文效率**：避免让工具定义占用大量上下文窗口
- **更好的工具选择**：工具超过 30 到 50 个时，Claude 的工具选择准确率会下降。工具搜索即使面对上千个工具也能维持准确率
- **按需加载**：只在 Claude 需要时才加载工具

## 工具搜索变体

LiteLLM 同时支持两种工具搜索变体：

### 1. Regex 工具搜索（`tool_search_tool_regex_20251119`）

Claude 构造正则表达式来搜索工具。最适合精确模式匹配（速度更快）。

### 2. BM25 工具搜索（`tool_search_tool_bm25_20251119`）

Claude 用自然语言查询、以 BM25 算法搜索工具。最适合自然语言语义搜索。

在 Amazon Bedrock 上，两种变体都通过 Invoke API（`bedrock/invoke/` 模型）工作，而非 Converse。在 [PR #52959](https://github.com/BerriAI/litellm/pull/52959) 之前，LiteLLM 会把 BM25 工具从 Bedrock Chat Completions 请求中丢弃，所以如果 Bedrock 上的 Claude 无法用 BM25 找到你的延迟加载工具，请升级。

---

## Chat Completions API

### SDK 用法

#### Regex 工具搜索基础示例

```python showLineNumbers title="Basic Tool Search Example"
import litellm

response = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=[
        {"role": "user", "content": "What is the weather in San Francisco?"}
    ],
    tools=[
        # Tool search tool (regex variant)
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        # Deferred tool - will be loaded on-demand
        {
            "type": "function",
            "function": {
                "name": "get_weather",
                "description": "Get the weather at a specific location",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "location": {"type": "string"},
                        "unit": {
                            "type": "string",
                            "enum": ["celsius", "fahrenheit"]
                        }
                    },
                    "required": ["location"]
                }
            },
            "defer_loading": True  # Mark for deferred loading
        }
    ]
)

print(response.choices[0].message.content)
```

#### BM25 工具搜索示例

```python showLineNumbers title="BM25 Tool Search"
import litellm

response = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=[
        {"role": "user", "content": "Search for Python files containing 'authentication'"}
    ],
    tools=[
        # Tool search tool (BM25 variant)
        {
            "type": "tool_search_tool_bm25_20251119",
            "name": "tool_search_tool_bm25"
        },
        # Deferred tools...
        {
            "type": "function",
            "function": {
                "name": "search_codebase",
                "description": "Search through codebase files by content and filename",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "query": {"type": "string"},
                        "file_pattern": {"type": "string"}
                    },
                    "required": ["query"]
                }
            },
            "defer_loading": True
        }
    ]
)
```

#### Azure Anthropic 示例

```python showLineNumbers title="Azure Anthropic Tool Search"
import litellm

response = litellm.completion(
    model="azure_anthropic/{{anthropic}}",
    api_base="https://<your-resource>.services.ai.azure.com/anthropic",
    api_key="your-azure-api-key",
    messages=[
        {"role": "user", "content": "What's the weather like?"}
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "type": "function",
            "function": {
                "name": "get_weather",
                "description": "Get current weather",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "location": {"type": "string"}
                    },
                    "required": ["location"]
                }
            },
            "defer_loading": True
        }
    ]
)
```

#### Vertex AI 示例

```python showLineNumbers title="Vertex AI Tool Search"
import litellm

response = litellm.completion(
    model="vertex_ai/{{anthropic}}",
    vertex_project="your-project-id",
    vertex_location="us-central1",
    messages=[
        {"role": "user", "content": "Search my documents"}
    ],
    tools=[
        {
            "type": "tool_search_tool_bm25_20251119",
            "name": "tool_search_tool_bm25"
        },
        # Your deferred tools...
    ]
)
```

#### Bedrock 示例

```python showLineNumbers title="Bedrock Tool Search (Invoke)"
import litellm

response = litellm.completion(
    model="bedrock/invoke/global.anthropic.{{anthropic_large}}",
    messages=[
        {"role": "user", "content": "Where is my parcel? The tracking number is 1Z999AA10123456784."}
    ],
    tools=[
        {
            "type": "tool_search_tool_bm25_20251119",
            "name": "tool_search_tool_bm25"
        },
        {
            "type": "function",
            "function": {
                "name": "lookup_package_tracking",
                "description": "Look up the delivery status of a parcel by tracking number",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "tracking_number": {"type": "string"}
                    },
                    "required": ["tracking_number"]
                }
            },
            "defer_loading": True
        }
    ]
)
```

#### 流式支持

```python showLineNumbers title="Streaming with Tool Search"
import litellm

response = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=[
        {"role": "user", "content": "Get the weather"}
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "type": "function",
            "function": {
                "name": "get_weather",
                "description": "Get weather information",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "location": {"type": "string"}
                    },
                    "required": ["location"]
                }
            },
            "defer_loading": True
        }
    ],
    stream=True
)

for chunk in response:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="")
```

### AI 网关用法

工具搜索通过 LiteLLM 代理自动生效。

#### 代理配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

#### 客户端请求

```python showLineNumbers title="Client Request via Proxy"
from anthropic import Anthropic

client = Anthropic(
    api_key="your-litellm-proxy-key",
    base_url="http://0.0.0.0:4000"
)

response = client.messages.create(
    model="claude-sonnet",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "What's the weather?"}
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "name": "get_weather",
            "description": "Get weather information",
            "input_schema": {
                "type": "object",
                "properties": {
                    "location": {"type": "string"}
                },
                "required": ["location"]
            },
            "defer_loading": True
        }
    ]
)
```

---

## Messages API

Messages API 通过 `litellm.anthropic.messages` 接口提供原生的 Anthropic 风格工具搜索支持。

### SDK 用法

#### 基础示例

```python showLineNumbers title="Messages API - Basic Tool Search"
import litellm

response = await litellm.anthropic.messages.acreate(
    model="anthropic/{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": "What's the weather in San Francisco?"
        }
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "name": "get_weather",
            "description": "Get the current weather for a location",
            "input_schema": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "The city and state, e.g. San Francisco, CA"
                    }
                },
                "required": ["location"]
            },
            "defer_loading": True
        }
    ],
    max_tokens=1024,
    extra_headers={"anthropic-beta": "advanced-tool-use-2025-11-20"}
)

print(response)
```

#### Azure Anthropic Messages 示例

```python showLineNumbers title="Azure Anthropic Messages API"
import litellm

response = await litellm.anthropic.messages.acreate(
    model="azure_anthropic/{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": "What's the stock price of Apple?"
        }
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "name": "get_stock_price",
            "description": "Get the current stock price for a ticker symbol",
            "input_schema": {
                "type": "object",
                "properties": {
                    "ticker": {
                        "type": "string",
                        "description": "The stock ticker symbol, e.g. AAPL"
                    }
                },
                "required": ["ticker"]
            },
            "defer_loading": True
        }
    ],
    max_tokens=1024,
    extra_headers={"anthropic-beta": "advanced-tool-use-2025-11-20"}
)
```

#### Vertex AI Messages 示例

```python showLineNumbers title="Vertex AI Messages API"
import litellm

response = await litellm.anthropic.messages.acreate(
    model="vertex_ai/{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": "Search the web for information about AI"
        }
    ],
    tools=[
        {
            "type": "tool_search_tool_bm25_20251119",
            "name": "tool_search_tool_bm25"
        },
        {
            "name": "search_web",
            "description": "Search the web for information",
            "input_schema": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The search query"
                    }
                },
                "required": ["query"]
            },
            "defer_loading": True
        }
    ],
    max_tokens=1024,
    extra_headers={"anthropic-beta": "tool-search-tool-2025-10-19"}
)
```

#### Bedrock Messages 示例

```python showLineNumbers title="Bedrock Messages API (Invoke)"
import litellm

response = await litellm.anthropic.messages.acreate(
    model="bedrock/invoke/global.anthropic.{{anthropic_large}}",
    messages=[
        {
            "role": "user",
            "content": "What's the weather?"
        }
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "name": "get_weather",
            "description": "Get weather information",
            "input_schema": {
                "type": "object",
                "properties": {
                    "location": {"type": "string"}
                },
                "required": ["location"]
            },
            "defer_loading": True
        }
    ],
    max_tokens=1024,
    extra_headers={"anthropic-beta": "tool-search-tool-2025-10-19"}
)
```

#### 流式支持

```python showLineNumbers title="Messages API - Streaming"
import litellm
import json

response = await litellm.anthropic.messages.acreate(
    model="anthropic/{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": "What's the weather in Tokyo?"
        }
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "name": "get_weather",
            "description": "Get weather information",
            "input_schema": {
                "type": "object",
                "properties": {
                    "location": {"type": "string"}
                },
                "required": ["location"]
            },
            "defer_loading": True
        }
    ],
    max_tokens=1024,
    stream=True,
    extra_headers={"anthropic-beta": "advanced-tool-use-2025-11-20"}
)

async for chunk in response:
    if isinstance(chunk, bytes):
        chunk_str = chunk.decode("utf-8")
        for line in chunk_str.split("\n"):
            if line.startswith("data: "):
                try:
                    json_data = json.loads(line[6:])
                    print(json_data)
                except json.JSONDecodeError:
                    pass
```

### AI 网关用法

把代理配置成使用 Messages API 端点即可。

#### 代理配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: claude-sonnet-messages
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

#### 客户端请求

```python showLineNumbers title="Client Request via Proxy (Messages API)"
from anthropic import Anthropic

client = Anthropic(
    api_key="your-litellm-proxy-key",
    base_url="http://0.0.0.0:4000"
)

response = client.messages.create(
    model="claude-sonnet-messages",
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": "What's the weather?"
        }
    ],
    tools=[
        {
            "type": "tool_search_tool_regex_20251119",
            "name": "tool_search_tool_regex"
        },
        {
            "name": "get_weather",
            "description": "Get weather information",
            "input_schema": {
                "type": "object",
                "properties": {
                    "location": {"type": "string"}
                },
                "required": ["location"]
            },
            "defer_loading": True
        }
    ],
    extra_headers={"anthropic-beta": "advanced-tool-use-2025-11-20"}
)

print(response)
```

---

## Responses API

从 v1.107.0 起，OpenAI Responses API 调用方可以在 `/v1/responses` 上把 OpenAI 的 `tool_search` 工具发给 Claude 模型。LiteLLM 会代之以 Anthropic 的 regex 工具搜索工具发给 Claude，并把 Claude 的搜索结果作为 `tool_search_call` 输出项返回，因此同一个请求在 OpenAI 和 Claude 模型上都能工作。

带 `"execution": "server"` 或不带 `execution` 的 `{"type": "tool_search"}` 工具会变成 `tool_search_tool_regex_20251119`。函数工具保留 `defer_loading`，`namespace` 工具的成员工具同样保留。Claude 的搜索会以 `tool_search_call` 项返回，出现在它引发的那个 `function_call` 之前。它的 `call_id` 是 Anthropic 的 `srvtoolu_` ID，`id` 是 `tsc_` 加上该 ID，`arguments` 是一个承载 Claude 搜索模式的对象，`execution` 为 `server`。流式响应会以 `response.output_item.added` 和 `response.output_item.done` 事件发送它，搜索模式位于 `done` 事件中。

后续轮次可以把 `tool_search_call` 作为输入项与其余输出一起传回，也可以在代理[存储会话](../response_api.md#会话管理)时使用 `previous_response_id`。LiteLLM 发给 Claude 的请求里不包含这条搜索调用，所以 Claude 看得到函数调用及其输出，却看不到找到它们的搜索，它的回答可能会说自己直接调用了工具而没有先搜索。

该功能适用于 LiteLLM 会构造 Anthropic 请求的路由（Anthropic、Azure Anthropic、Vertex AI 和 Bedrock Invoke），且要求模型的成本表条目带 `supports_tool_search`，也就是 Claude 4.5 及更新版本。在所有其他路由上（包括 Bedrock Converse），LiteLLM 会丢弃 `tool_search` 工具、记录一条告警，并以不带 `defer_loading` 的方式发送函数工具。

OpenAI 工具搜索中有两处不做转换。LiteLLM 会丢弃带 `"execution": "client"` 的 `tool_search` 工具，并且在 Claude 路由上保留其他工具的 `defer_loading`，所以当请求中所有工具都是延迟加载时，Anthropic 会返回 400（`All tools cannot be deferred.`）。LiteLLM 也不返回 `tool_search_output` 项。OpenAI 会在这个项里填入搜索加载的那些工具的定义，而调用方本来就有这些定义。

### AI 网关用法

#### 代理配置

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

#### 客户端请求

这个请求里的每个函数工具都设置了 `defer_loading`，所以 Claude 必须先搜索才能找到它需要的那个。

```bash showLineNumbers title="tool_search on a Claude model through /v1/responses"
curl http://0.0.0.0:4000/v1/responses \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet",
    "input": "What is the weather in Paris right now? Use the right tool.",
    "tools": [
      {"type": "tool_search", "execution": "server"},
      {"type": "function", "name": "get_weather", "description": "Get the current weather for a city", "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}, "defer_loading": true},
      {"type": "function", "name": "get_stock_price", "description": "Get the current stock price for a ticker", "parameters": {"type": "object", "properties": {"ticker": {"type": "string"}}, "required": ["ticker"]}, "defer_loading": true},
      {"type": "function", "name": "send_email", "description": "Send an email to a recipient", "parameters": {"type": "object", "properties": {"to": {"type": "string"}, "body": {"type": "string"}}, "required": ["to", "body"]}, "defer_loading": true}
    ]
  }'
```

响应的 `output` 数组先放搜索调用，再放函数调用：

```json showLineNumbers title="Response output"
[
  {
    "id": "tsc_srvtoolu_01F8hTt8WqVTUttskjushEVj",
    "arguments": {"pattern": "weather|forecast|temperature"},
    "call_id": "srvtoolu_01F8hTt8WqVTUttskjushEVj",
    "execution": "server",
    "status": "completed",
    "type": "tool_search_call"
  },
  {
    "arguments": "{\"city\": \"Paris\"}",
    "call_id": "toolu_01K24WmFy7Wp67qTowYf2cw3",
    "name": "get_weather",
    "type": "function_call",
    "id": "fc_toolu_01K24WmFy7Wp67qTowYf2cw3",
    "namespace": null,
    "status": "completed"
  }
]
```

用 OpenAI Python SDK 时，后续轮次会把第一个响应的 output 连同函数结果一起传回：

```python showLineNumbers title="tool_search on a Claude model with the OpenAI SDK"
from openai import OpenAI

client = OpenAI(api_key="your-litellm-proxy-key", base_url="http://0.0.0.0:4000")

tools = [
    {"type": "tool_search"},
    {
        "type": "function",
        "name": "get_weather",
        "description": "Get the current weather for a city",
        "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]},
        "defer_loading": True,
    },
    {
        "type": "function",
        "name": "send_email",
        "description": "Send an email to a recipient",
        "parameters": {
            "type": "object",
            "properties": {"to": {"type": "string"}, "body": {"type": "string"}},
            "required": ["to", "body"],
        },
        "defer_loading": True,
    },
]

question = [{"role": "user", "content": "What is the weather in Paris right now? Use the right tool."}]
response = client.responses.create(model="claude-sonnet", input=question, tools=tools)

for item in response.output:
    if item.type == "tool_search_call":
        print(f"Searched with {item.arguments}")
    elif item.type == "function_call":
        print(f"Called {item.name}({item.arguments})")

weather_call = next(item for item in response.output if item.type == "function_call")
follow_up = client.responses.create(
    model="claude-sonnet",
    input=[
        *question,
        *response.output,
        {"type": "function_call_output", "call_id": weather_call.call_id, "output": '{"temp_c": 18, "condition": "cloudy"}'},
    ],
    tools=tools,
)
print(follow_up.output_text)
```

---

## 非 Claude 模型上的 Claude Code 工具搜索

设置 `ENABLE_TOOL_SEARCH=true` 的 Claude Code 会以 `defer_loading: true` 发送庞大的工具集（例如 MCP 服务器工具），并附带一个按需加载它们的 `ToolSearch` 工具。每次加载都会改变 Claude Code 在下一次请求中发送的工具列表。在 `/v1/messages` 后面的非 Claude 模型上，这种变化会破坏提供商的提示词缓存，于是每次工具加载后的那个请求都要支付完整的输入价格。

在部署的 `model_info` 里设置 `deferred_tools`，即可选择 LiteLLM 为该部署处理这些延迟加载工具的方式。

<SinceVersion v="1.113.0" />

| 取值 | LiteLLM 发送什么 | 适用场景 |
|-------|--------------------|------------|
| `drop`（默认） | 把每个延迟加载工具当作普通工具发送，不带 `defer_loading` | 可以接受缓存失效的后端 |
| `native` | 请求发往提供商的 Responses API，`ToolSearch` 作为客户端 `tool_search`，延迟加载工具保持延迟 | Azure OpenAI 和 OpenAI |
| `emulate` | 一份固定的工具列表，延迟加载工具被替换为一个按名称调用已加载工具的 `CallLoadedTool` 工具 | 仅支持对话补全的后端，例如 Bedrock 或 Fireworks Kimi |
| `passthrough` | 每个工具连同 Claude Code 发来的 `defer_loading` 标记原样发送，每个 `ToolSearch` 结果以列出已加载工具的文本形式发送 | 接受 Anthropic 式延迟加载的后端 |

使用 `emulate` 时，`ToolSearch` 结果会以文本形式到达模型，逐个列出已加载工具及其描述和输入 schema，模型再通过 `CallLoadedTool` 调用工具。LiteLLM 会以被加载工具自己的名称把这次调用返回给 Claude Code，因此 Claude Code 照常执行该工具。整个会话期间工具列表保持不变，所以提示词缓存能跨工具加载保留。对没有 `ToolSearch` 工具的请求，`emulate` 不会造成任何改变。

使用 `native` 时，即使开启了 `use_chat_completions_url_for_anthropic_messages`，部署也会走 Responses API，这样一段对话不会在中途切换 API 而丢掉缓存。把 `tool_choice` 强制为 `ToolSearch` 的请求会返回 400，因为 Responses API 无法强制客户端工具搜索。

使用 `emulate` 时，被加载工具的参数会以 `CallLoadedTool` 的自由格式 `input` 到达模型，提供商不再对照工具 schema 校验它们。带 `strict: true` 的延迟加载工具在 `emulate` 下会返回 400，因为 `CallLoadedTool` 无法强制严格输入。只有当调用点名的是会话中某条 `ToolSearch` 结果加载过的工具时，LiteLLM 才会以真实工具名返回该 `CallLoadedTool` 调用；其他任何调用都会以 `CallLoadedTool` 的形式到达客户端。把 `tool_choice` 强制到某个延迟加载工具的请求，会被改为强制经过固定该工具名的 `CallLoadedTool`。

`deferred_tools` 只在 LiteLLM 把 `/v1/messages` 转换为其他 API 的场景生效。LiteLLM 直接走提供商自身 `/v1/messages` API 的提供商（例如 Anthropic）会按 Claude Code 原样收到延迟加载工具，所以在那里设置 `passthrough` 以外的任何值都会返回 400。

未知取值、在上述两家之外的提供商上用 `native`、或在 API 本身拒绝 `defer_loading` 的 OpenAI、Azure OpenAI、Mistral 上用 `passthrough`，都会返回 400。同样返回 400 的还有无法把 `defer_loading` 传给模型的路由上的 `passthrough`：Bedrock Converse、Bedrock 原生对话路由（许多请求参数会回退到 Converse）、Gemini 和 Vertex AI Gemini。设置 `drop_params: true` 后，LiteLLM 会改用 `drop`（并忽略提供商自身 `/v1/messages` API 上的该项设置）、丢弃强制的 `ToolSearch` `tool_choice`、在 `emulate` 下以不带 `strict` 的方式发送 `strict` 延迟加载工具，并记录一条点名该设置的告警。

代理默认会对 Claude Code 请求开启 `drop_params`，所以 Claude Code 会话得到的是上述回退和告警，而不是 400。要让它也返回 400，请在 `litellm_settings` 下设置 `drop_params: false`。

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: azure-gpt
    litellm_params:
      model: azure/{{openai_large}}
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
    model_info:
      deferred_tools: native
  - model_name: kimi
    litellm_params:
      model: bedrock/chat_completions/us.moonshotai.kimi-k3.1
      aws_region_name: us-east-1
    model_info:
      deferred_tools: emulate
```

开启工具搜索后让 Claude Code 指向代理，然后使用一个 MCP 工具。工具加载之后的那个请求，其 usage 中大部分输入会体现为 `cache_read_input_tokens`。

```bash showLineNumbers title="Start Claude Code"
export ANTHROPIC_BASE_URL=http://0.0.0.0:4000
export ANTHROPIC_AUTH_TOKEN=$LITELLM_API_KEY
export ENABLE_TOOL_SEARCH=true
claude --model kimi
```

---

## 更多资源

- [Anthropic 工具搜索文档](https://docs.anthropic.com/en/docs/build-with-claude/tool-use/tool-search)
- [LiteLLM 工具调用指南](https://docs.litellm.ai/docs/completion/function_call)
