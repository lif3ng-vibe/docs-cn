---
title: Claude Code - 上下文管理
sidebar_label: Claude Code - 上下文管理
---

# Claude Code - 上下文管理

LiteLLM 在 Anthropic 以及其他多家提供商上支持 Anthropic 的 `context_management` beta。提供商没有原生支持时，会由**网关内 polyfill** 来应用这些编辑。

当你向 `/v1/messages` 发送带有 `context_management` 配置的请求（或通过 `litellm.anthropic.messages.*` 调用）时，LiteLLM 会根据请求发往的目标，按以下几种方式之一来处理它：

| 路由路径 | context_management 的应用方式 |
|---|---|
| **Anthropic API**，以及 Bedrock Invoke、Vertex AI、Azure AI、Databricks 上的 Claude | 透传给提供商，由其原生应用编辑。在 Azure AI 上，LiteLLM 会剥掉 `compact-2026-01-12` beta 请求头，因此 Azure 会以 400 拒绝 `compact_20260112`。在 Bedrock Invoke 上，LiteLLM 只透传 `clear_tool_uses_20250919` 和 `compact_20260112` 这两种编辑，其余一律剥除。在其他路由上，当请求以关闭思考的状态发出时，LiteLLM 会在[某些情况](#clear_thinking_20251015-且不带思考)下剥除 `clear_thinking_20251015` 编辑。 |
| **OpenAI Responses API**（`openai/*` 模型，以及少数仅提供 Responses API 的其他提供商部署，如 `perplexity/perplexity/sonar`） | `compact_20260112` 会转化为 Responses API 原生的压缩。其余编辑（如 `clear_tool_uses_20250919`）走**网关内 polyfill** |
| **LiteLLM 经由其自身 `/v1/messages` 端点调用的其他提供商**（DeepSeek、腾讯、MiniMax、BigModel、EdenAI、DashScope 的 Anthropic 端点、GitHub Copilot 与 Bedrock Mantle 上的 Claude 等） | 按原样透传。LiteLLM 不做 polyfill，也不做编辑校验，如何处理由提供商自行决定。唯一的例外是 `clear_thinking_20251015`：当请求以不带思考的状态直接发出时，LiteLLM 会在[某些情况](#clear_thinking_20251015-且不带思考)下剥除它 |
| **其他任何提供商**（OpenAI 对话补全、xAI、Gemini、Azure、Bedrock Converse、非 Anthropic 的 Bedrock 等） | **网关内 polyfill**：LiteLLM 在转发前对消息数组应用这些编辑 |

Databricks 上的 Claude <SinceVersion v="1.109.0" />：凡是名称以 `databricks-claude-` 或 `system.ai.claude-` 开头的端点都会透传，其余 Databricks 端点名称走 polyfill。DashScope 的 Anthropic 端点 <SinceVersion v="1.109.0" />：当部署的 `api_base` 指向它时会透传。只要部署的 `model_info.supported_endpoints` 列出了 `/v1/messages`，无论提供商是谁，请求都会按原样透传。

在 `openai/*` 模型上，`clear_tool_uses_20250919` 会在 `/v1/messages` 和 `/v1/messages/count_tokens` <SinceVersion v="1.109.0" /> 上于网关内运行，从而让计数与 `/v1/messages` 实际发送的历史一致。更早的版本会在后一条路径上直接丢弃该编辑且不告警。

带 `stop_sequences` 的 `openai/*` 请求会走对话补全（此时两种编辑都在 polyfill 中运行）。当代理以 `LITELLM_USE_CHAT_COMPLETIONS_URL_FOR_ANTHROPIC_MESSAGES=true` 运行时，所有 `openai/*` 请求同样如此。

在 polyfill 运行的场景下，你的 Claude Code 工具循环只需编写一次，照常传入 `context_management` 即可（无论代理背后是哪个模型）。

## 支持的编辑类型

| 编辑类型 | 状态 | 作用说明 |
|---|---|---|
| `clear_tool_uses_20250919` | ✅ **已支持** | 当达到触发阈值时，从对话历史中移除旧的 `tool_result` 内容，只完整保留最近的 `N` 条工具结果 |
| `clear_thinking_20251015` | ❌ 即将支持 | 从历史中清除扩展思考块。polyfill 会直接跳过它且不记录警告。参见 [LiteLLM 在其他路由上如何处理它](#clear_thinking_20251015-且不带思考) |
| `compact_20260112` | ✅ **已支持** | 摘要式编辑：LiteLLM 调用配置好的摘要模型，把摘要注入为系统前缀，并在响应中返回一个 `compaction` 块。在 OpenAI Responses API 路径上则由 OpenAI 来压缩 |

## 工作原理

```
Claude Code client
        │
        │  POST /v1/messages  { context_management: { edits: [...] } }
        ▼
┌─────────────────────────────────────────────────────────┐
│                    LiteLLM Proxy                        │
│                                                         │
│  1. Detect routing target                               │
│                                                         │
│  ┌──────────────────────┐   ┌────────────────────────┐  │
│  │  Anthropic and other │   │  Any other provider    │  │
│  │  native /v1/messages │   │  (OpenAI, xAI, Gemini, │  │
│  │  endpoints           │   │   Azure, …)            │  │
│  │                      │   │                        │  │
│  │  Pass context_mgmt   │   │  In-gateway polyfill:  │  │
│  │  spec through as-is  │   │                        │  │
│  │  (server applies it) │   │  clear_tool_uses:      │  │
│  └──────────┬───────────┘   │  • Count input tokens  │  │
│             │               │  • Check trigger       │  │
│             │               │  • Clear old results   │  │
│             │               │  • Keep N most recent  │  │
│             │               │                        │  │
│             │               │  compact_20260112:     │  │
│             │               │  • Slice at compaction │  │
│             │               │    block (if present)  │  │
│             │               │  • Check token trigger │  │
│             │               │  • Call summary model  │  │
│             │               │  • Inject summary as   │  │
│             │               │    system prefix       │  │
│             │               └──────────┬─────────────┘  │
│             │                          │                 │
│             └────────────┬─────────────┘                 │
│                          │                               │
│  2. Forward to provider  │                               │
│     (polyfill path drops │                               │
│      context_management) │                               │
└──────────────────────────┼──────────────────────────────┘
                           ▼
                    Upstream model
                           │
                    Response + usage
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│  LiteLLM attaches applied_edits to response             │
│  { context_management: { applied_edits: [...] } }       │
│  (compact also prepends a compaction block to content)  │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
                    Claude Code client
```

在 OpenAI Responses API 路径上，LiteLLM 会把 `compact_20260112` 作为 Responses API 自身的压缩设置发给 OpenAI，其余编辑则各自走正确的分支。

## 用法

### 基本请求

```python
import litellm

response = await litellm.anthropic.messages.acreate(
    model="xai/grok-4",          # any provider
    max_tokens=1024,
    messages=[...],              # your multi-turn tool history
    tools=[{"name": "get_weather", "description": "...", "input_schema": {...}}],
    context_management={
        "edits": [
            {
                "type": "clear_tool_uses_20250919",
                "trigger": {
                    "type": "input_tokens",
                    "value": 80000          # activate when history exceeds 80k tokens
                },
                "keep": {
                    "type": "tool_uses",
                    "value": 3              # keep the 3 most-recent tool results
                }
            }
        ]
    }
)
```

你也可以改用工具调用次数而非 Token 数来触发：

```python nolint
"trigger": {"type": "tool_uses", "value": 10}   # activate after 10 tool calls
```

### 通过代理调用（curl）

```bash
curl -X POST http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{openai_small}}",
    "max_tokens": 1024,
    "messages": [...],
    "tools": [...],
    "context_management": {
      "edits": [
        {
          "type": "clear_tool_uses_20250919",
          "trigger": {"type": "input_tokens", "value": 80000},
          "keep":    {"type": "tool_uses",    "value": 3}
        }
      ]
    }
  }'
```

---

## `compact_20260112` - 对话压缩

`compact_20260112` 编辑类型会在输入 Token 数超过阈值时对对话历史做摘要。借助 LiteLLM 的 polyfill，这一能力在所有运行 polyfill 的提供商上都可用，而不只限于 Anthropic。

在 OpenAI Responses API 路径上，LiteLLM 只把 `trigger.value` 作为 Responses API 的 `compact_threshold` 发给 OpenAI，由 OpenAI 自己压缩对话。`trigger.value` 低于 1,000 时 OpenAI 会以 400 拒绝。没有 `trigger.value` 时，OpenAI 会使用自己的默认阈值而不是 `150000`。LiteLLM 在这条路径上的响应不含 `compaction` 块，因此客户端会在下一次请求时重发完整历史，由 OpenAI 再次压缩。摘要模型、`instructions`、50,000 Token 下限，以及下文的 `compaction` 块与 `applied_edits`，都只在 polyfill 运行的场景下适用。

### 配置摘要模型

polyfill 会调用一个单独配置的模型来生成摘要。请在代理配置的 `general_settings` 中添加 `context_management_summary_model`：

```yaml
# proxy_server_config.yaml
general_settings:
  context_management_summary_model: {{anthropic}}   # any model alias in your model_list
```

如果不做此配置，polyfill 不会执行任何操作，并返回 `applied_edits[0].error: "summary_model_not_configured"`。

### 用法

```python
import litellm

response = await litellm.anthropic.messages.acreate(
    model="gemini/{{gemini_flash}}",   # any provider that runs the polyfill
    max_tokens=1024,
    messages=[...],                # multi-turn history
    context_management={
        "edits": [
            {
                "type": "compact_20260112",
                "trigger": {
                    "type": "input_tokens",
                    "value": 80000          # compact when history exceeds 80k tokens
                }
            }
        ]
    }
)
```

### 通过代理调用（curl）

```bash
curl -X POST http://localhost:4000/v1/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_flash}}",
    "max_tokens": 1024,
    "messages": [...],
    "context_management": {
      "edits": [
        {
          "type": "compact_20260112",
          "trigger": {"type": "input_tokens", "value": 80000}
        }
      ]
    }
  }'
```

### 工作机制（3 个阶段）

**阶段 A：切分已有的 compaction 块**

如果消息历史中已经存在 `compaction` 块（来自上一轮压缩），该块之前的所有内容都会被丢弃，其摘要文本会前置到系统提示词中，确保先前的上下文得以延续。

**阶段 B：阈值检查**

LiteLLM 会统计（切分后）消息历史的有效输入 Token 数。只要不超过触发阈值，请求就会立即转发，不做摘要调用。

**阶段 C：生成摘要（仅在超过阈值时）**

LiteLLM 携带完整对话历史和一段摘要指令，调用配置好的 `context_management_summary_model`。生成的摘要会：
- 以 `"Previous conversation summary: ..."` 前缀的形式注入系统消息，随下游模型调用一起发送
- 作为一个 `compaction` 内容块前置到响应的 `content` 数组返回，供 Claude Code 客户端维护滚动压缩状态

### 自定义摘要提示词

你可以通过 `instructions` 字段覆盖默认的摘要指令：

```python
context_management={
    "edits": [
        {
            "type": "compact_20260112",
            "trigger": {"type": "input_tokens", "value": 80000},
            "instructions": "Summarize the key decisions made and open questions. Wrap in <summary></summary> tags."
        }
    ]
}
```

摘要文本必须包裹在 `<summary>...</summary>` 标签内。如果模型返回的文本不含这些标签，就会设置 `applied_edits[0].error: "summary_extraction_failed"`，并原样转发未压缩的对话。

### `compact_20260112` - 配置项

| 字段 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `trigger.type` | 否 | `"input_tokens"` | 仅支持 `"input_tokens"`，其他取值会回退并给出警告 |
| `trigger.value` | 否 | `150000` | Token 阈值。必须 ≥ 50,000，否则请求会被拒绝并返回 400 |
| `instructions` | 否 | Anthropic 默认提示词 | 自定义摘要提示词，必须要求模型把输出包裹在 `<summary>` 标签内 |
| `pause_after_compaction` | 接受 | - | 请求中可以传入，但会被忽略（在 `applied_edits` 中记录警告） |

### `compact_20260112` - 响应

当压缩生效时，响应会包含 `context_management.applied_edits`，并在 `content` 数组前面加上一个 `compaction` 块：

```json
{
  "id": "msg_01XFDUDYJgAACzvnptvVoYEL",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "compaction",
      "content": "The user is building a Python CLI tool. We have implemented the argument parser and file reader. Next step is to add the output formatter."
    },
    {"type": "text", "text": "Sure, here's the output formatter..."}
  ],
  "model": "{{gemini_flash}}",
  "stop_reason": "end_turn",
  "usage": {"input_tokens": 420, "output_tokens": 120},
  "context_management": {
    "applied_edits": [
      {
        "type": "compact_20260112",
        "summary_input_tokens": 8400,
        "summary_output_tokens": 210
      }
    ]
  }
}
```

如果未达到触发条件，响应中**不含** `context_management` 字段，也不会前置 `compaction` 块。

### 错误处理

polyfill 采取尽力而为的策略。如果摘要调用失败或返回的摘要无法解析，原始对话会原样转发，并设置 `applied_edits[0].error`：

| `error` 取值 | 原因 |
|---|---|
| `"summary_model_not_configured"` | `general_settings` 中未设置 `context_management_summary_model` |
| `"summary_call_failed"` | 摘要模型调用抛出异常 |
| `"summary_extraction_failed"` | 摘要模型的响应中没有 `<summary>...</summary>` 块 |

### 客户端 compaction 块（无 `context_management` 编辑）

如果请求中**没有** `compact_20260112` 编辑，但消息历史中已存在 `compaction` 块（例如来自之前 Claude Code 的客户端压缩），LiteLLM 会自动执行仅切分转发：把此前的摘要移到系统前缀中，只把最新的用户问题发送到下游，不会调用摘要模型。

---

## `clear_tool_uses_20250919` - 配置项

| 字段 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `trigger` | 否 | `{"type": "input_tokens", "value": 100000}` | 必须是对象 |
| `trigger.type` | 否 | `"input_tokens"` | `"input_tokens"` 或 `"tool_uses"` |
| `trigger.value` | 否 | `100000` | 阈值；当前值**超过**该值时编辑才会生效 |
| `keep` | 否 | `{"type": "tool_uses", "value": 3}` | 必须是对象 |
| `keep.type` | 否 | `"tool_uses"` | 必须为 `"tool_uses"` |
| `keep.value` | 否 | `3` | 要保留的最近工具结果条数 |
| `clear_at_least.type` | 否 | - | 必须为 `"input_tokens"` |
| `clear_at_least.value` | 否 | - | 分批清除旧的工具调用，每批至少释放这么多 Token |
| `exclude_tools` | 否 | - | 永不清除其调用的工具名称列表 |
| `clear_tool_inputs` | 否 | `false` | 设为 `true`（或工具名称列表）可同时清空被清除 `tool_use` 的 `input` |

> **硬性下限**：无论 `keep` 如何设置，LiteLLM 的 polyfill 都不会清除最近一条已完成的 `tool_result`，也就是模型正要回复的那条结果。

`clear_at_least`、`exclude_tools` 与 `clear_tool_inputs` 生效 <SinceVersion v="1.109.0" />。更早的版本会接受它们但直接忽略。

polyfill 会接受一些 Anthropic API 会以 400 拒绝的取值，所以请只发送表中列出的取值。`null` 的 `trigger` 或 `keep` 会被视为缺失；其他任何 `trigger.type` 都会按输入 Token 计数。不是整数的 `trigger.value` 在 `input_tokens` 触发器下按 `100000` 处理，在 `tool_uses` 触发器下则永不触发。其他任何 `keep.type`，或不是非负整数的 `keep.value`，都会保留 3 条工具结果。取值为 `true` 的 `value` 按 1 计。

polyfill 按以下方式处理 `clear_at_least`、`exclude_tools`、小结果与畸形字段：

- **分批清除。** 设置 `clear_at_least` 时，旧的工具调用会按最旧优先分批清除。每一批至少释放 `clear_at_least.value` 个 Token（用 `litellm.token_counter` 统计被清除的结果与被清空的输入之和）。未凑满一批的会留待之后的请求处理，因此中间这些请求发送的历史相同，都能命中提示词缓存。
- **排除的工具。** `exclude_tools` 中工具的调用永不清除，也不计入 `keep`、`tool_uses` 触发器或批次。
- **小结果。** 结果为 1 到 46 字节文本的工具调用会被跳过，除非 `clear_tool_inputs` 覆盖了该工具。
- **畸形取值**：畸形字段（如 `exclude_tools: "memory"`，或不是对象的 `trigger`、`keep` <SinceVersion v="1.109.0" />）会导致一个同时指明编辑与字段的 HTTP 400（如 `context_management.edits.0.clear_tool_uses_20250919.trigger: Input should be an object`）。设为 `drop_params: true`（Claude Code 与 Codex 请求默认就是这一设置）时，LiteLLM 只丢弃该字段、改用默认值，该编辑与其余编辑照常应用。

## 响应

### 非流式

只要至少有一个编辑生效，响应中就会包含 `context_management` 字段：

```json
{
  "id": "msg_01XFDUDYJgAACzvnptvVoYEL",
  "type": "message",
  "role": "assistant",
  "content": [{"type": "text", "text": "Based on the latest weather data..."}],
  "model": "{{openai_small}}",
  "stop_reason": "end_turn",
  "usage": {
    "input_tokens": 620,
    "output_tokens": 45
  },
  "context_management": {
    "applied_edits": [
      {
        "type": "clear_tool_uses_20250919",
        "cleared_tool_uses": 3,
        "cleared_input_tokens": 8240
      }
    ]
  }
}
```

如果未达到触发条件（上下文还很小），响应中就**不含** `context_management` 字段。

### 流式

`context_management.applied_edits` 字段包含在最后一个 `message_delta` SSE 事件中：

```
event: message_start
data: {"type":"message_start","message":{"id":"msg_01...","type":"message","role":"assistant","content":[],"model":"{{openai_small}}","stop_reason":null,"usage":{"input_tokens":620,"output_tokens":0}}}

event: content_block_start
data: {"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}

event: content_block_delta
data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Based on"}}

event: content_block_delta
data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":" the latest weather data..."}}

event: content_block_stop
data: {"type":"content_block_stop","index":0}

event: message_delta
data: {
  "type": "message_delta",
  "delta": {"stop_reason": "end_turn", "stop_sequence": null},
  "usage": {"output_tokens": 45},
  "context_management": {
    "applied_edits": [
      {
        "type": "clear_tool_uses_20250919",
        "cleared_tool_uses": 3,
        "cleared_input_tokens": 8240
      }
    ]
  }
}

event: message_stop
data: {"type":"message_stop"}
```

## 禁用上下文管理

### 单次请求：省略该字段

只需不在请求体中包含 `context_management` 即可。

### 按模型：`additional_drop_params`

要让某个模型不走 polyfill，把 `context_management` 列入该模型的 `additional_drop_params`。此后 LiteLLM 会静默剔除发往该模型请求中的 `context_management`，而不再执行 polyfill：

```yaml
# proxy_server_config.yaml
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      additional_drop_params: ["context_management"]
```

或在调用时指定：

```python
import litellm
litellm.completion(..., additional_drop_params=["context_management"])
```

`drop_params: true` 无法禁用 polyfill。`context_management` 是 LiteLLM 支持的参数（在原生 `/v1/messages` 端点上透传，其余场景由 polyfill 实现），因此 `drop_params` 会保留它。唯一的例外是客户端关闭了思考的请求中的 `clear_thinking_20251015` 编辑 <SinceVersion v="1.114.0" />，即[下文](#clear_thinking_20251015-且不带思考)所述情况。在 polyfill 运行的 `clear_tool_uses_20250919` 编辑内，`drop_params` 只会丢弃畸形字段（如不是对象的 `trigger` 或 `keep`），该编辑会以这些字段的默认值继续执行。在透传路由上，编辑会原样交给提供商，因此 Anthropic 仍会对畸形字段返回 400。

来自 Claude Code 和 Codex 的请求（按其 user agent 识别）默认带 `drop_params: true`。如果请求自己设置了 `drop_params`，或代理配置设置了 `litellm_settings.drop_params: false`，这个默认值就会被关闭。于是 Claude Code 和 Codex 得到本页描述的丢弃行为，而其他客户端会拿到 400。参见 [Claude Code and Codex on the proxy](https://docs.litellm.ai/docs/completion/drop_params#claude-code-and-codex-on-the-proxy)。

`text` 不是字符串的 `tool_result` 文本块会收到 HTTP 400 <SinceVersion v="1.109.0" />（无论有没有编辑）：在运行 polyfill 的 `/v1/messages` 请求上如此，在所有 `/v1/messages/count_tokens` 请求上也如此。当 LiteLLM 把计数请求发给 Claude 时（如 Vertex AI 和 Azure AI 上），这个 400 来自 Claude。设为 `drop_params: true` 时，LiteLLM 会在任何编辑运行之前直接丢弃该文本块。

## `clear_thinking_20251015` 且不带思考

请求关闭思考时，Claude 会以 400 拒绝 `clear_thinking_20251015` 编辑。如果发往 Claude 的请求在发出时关闭了思考，LiteLLM 会在以下这些情况下剥除该编辑并保留其余编辑 <SinceVersion v="1.114.0" />：

- LiteLLM 关闭了客户端原本请求的思考（例如对不支持自适应思考的模型启用 adaptive thinking），或在 `/v1/messages` 上，LiteLLM 由 `reasoning_effort` 映射出的思考预算在 `max_tokens` 小于等于 1024 时放不下（即容纳不下 Claude 接受的最小预算）。`max_tokens` 更大时，LiteLLM 会把预算压缩到放得下，思考与编辑都保留。客户端自己的 `budget_tokens` 会按原样发给 Claude。在对话补全上，放不进 `max_tokens` 的 `reasoning_effort` 预算仍会因预算问题失败。
- 在 `/v1/messages` 上，部署把请求钉为 `reasoning_effort: none`，而该请求本来在请求思考（如 Claude Code 请求）。不带思考的请求会按下述 `drop_params` 的情况处理，因为 LiteLLM 分不清这个钉设与客户端自身的 effort。在对话补全上，客户端的思考会盖过部署的钉设，因此思考与编辑都保留。
- 复杂度路由（complexity router）层级无视客户端发来的思考，一律钉为 `reasoning_effort: none`。LiteLLM 会针对它选中的每个部署分别判断，设置了其他 effort 的回退会保留该编辑。总是思考的模型会把 `reasoning_effort: none` 转化为工具间思考（between-tools thinking，若它支持该模式，Claude Sonnet 5.5 就是如此），同样会在工具间思考下拒绝该编辑，因此 LiteLLM 会直接丢弃它。总是思考且没有工具间思考的模型（如 Claude Fable 5.2）会继续思考并保留编辑；这种情况下该钉设本身就需要 `drop_params`，否则 LiteLLM 会拒绝 `reasoning_effort: none`。
- 客户端自己用 `reasoning_effort: none` 或 `thinking: {"type": "disabled"}` 关闭思考，且 `drop_params` 开启。没有 `drop_params` 时，Claude 的 400 会原样返回，客户端由此得知该编辑没有起作用。在对话补全上，`thinking: {"type": "disabled"}` 与非 `none` 的 `reasoning_effort`（如 `high`）一起发送时，即使没有 `drop_params` 也会丢掉该编辑。
- 部署的 `additional_drop_params: ["thinking"]` 移除了客户端的思考。

一条把编辑原样发出、既没有任何思考也没有任何 effort、且模型默认不思考的请求，仍然会从 Claude 拿到那个 400，无论是否开启 `drop_params`。唯一的例外是处于钉为 `reasoning_effort: none` 的路由层级之后。

LiteLLM 经由其自身 `/v1/messages` 端点调用的其他提供商（如 DeepSeek、MiniMax、腾讯和 DashScope 的 Anthropic 端点）会在 LiteLLM 关闭客户端所请求的思考时得到同样的移除，情形包括：对 DeepSeek 的 `deepseek-chat` 启用自适应思考、路由层级钉为 `reasoning_effort: none`、部署丢弃 `thinking`，或客户端在 `drop_params` 开启时发送了 `thinking: {"type": "disabled"}`。MiniMax、腾讯和 DashScope 都遵循上述 `reasoning_effort: none` 的情形，DeepSeek 则只是照传并保留编辑。那里总是思考的模型（如 BigModel 的 GLM 5.3）当然会在上述所有情况下继续思考并保留编辑。

在所有这些情况下，LiteLLM 每次剥除该编辑都会记录一条警告，因此重试的请求每次尝试都会记一条。如果请求发出时既没有思考也没有任何 effort（例如部署丢弃了 `thinking` 之后），警告会建议设置 `model_info.thinking_on_by_default: true`。为请求未写思考、但模型本身会思考的模型设置它，LiteLLM 就会保留该编辑。LiteLLM 会把它应用到调用同一模型的每个部署（不只是设置它的那个部署），因此如果你有同一模型的另一个会丢弃 `thinking` 的部署，它随后会拿到 Claude 的 400。LiteLLM 对模型表中已如此标记的模型（如 Claude Opus 5、Sonnet 5 和 Haiku 5.5）已经这样做了，并且会对总是思考的模型（如 Claude Opus 5.5）保留该编辑。

Bedrock 在 `/v1/messages` 上的行为不同。Bedrock Invoke 不接受这个编辑，所以 LiteLLM 在那里会把它剥除，并且只在上面列出的情况下记录警告。如果发往 Bedrock Invoke 的请求带有该编辑，无论部署被钉为 `reasoning_effort: none`，还是客户端在未开启 `drop_params` 时发送了 `thinking: {"type": "disabled"}`，LiteLLM 都会强行打开思考。带自适应思考的 Claude 模型（如 Claude Sonnet 4.6）会得到 `low` effort 的自适应思考，而 Claude Opus 4、Opus 4.1、Opus 4.5、Sonnet 4 和 Sonnet 4.5 都会得到 1024 Token 的思考预算。`max_tokens` 小于等于 1024 时 LiteLLM 不会打开思考。其他模型（如 Claude Haiku 4.5）则既得不到思考也得不到编辑。Bedrock Mantle 以相同方式打开思考并把编辑一并发出。当 Mantle 在上述情况下无法重新打开思考时（即模型不属于上述那些，或 `max_tokens` 小于等于 1024），LiteLLM 会剥除该编辑。一条既没有思考也没有 effort、发往上述其他模型（如 Claude Haiku 4.5）的 Mantle 请求会保留编辑并拿到 Bedrock 的 400。这些 Mantle 规则适用于 `bedrock_mantle/` 模型。`bedrock/mantle/` 路由只接受 Invoke 接受的那些编辑，因此它剥除该编辑的方式与 Invoke 相同。

在钉为 `reasoning_effort: none` 的路由层级之后，两条路由都保持关闭思考，LiteLLM 会移除该编辑。总是思考的模型（如 Claude Opus 5.5）需要 `drop_params` 才能接受该钉设，随后 LiteLLM 会按上文所述以 `low` effort 打开自适应思考，Mantle 会把编辑一并发出。部署的 `additional_drop_params: ["thinking"]` 会在客户端发送 `thinking` 时把思考和编辑都移除。在默认思考或总是思考的模型上（如 Claude Sonnet 5 或 Opus 5.5），LiteLLM 会保留编辑，于是 Bedrock 以 `low` effort 打开自适应思考，Mantle 把编辑一并发出。客户端省略 `thinking` 时，部署没有可移除的东西，LiteLLM 仍会按上文所述打开思考，在 Mantle 上编辑也会被发出。

当 Claude 拒绝来自另一个模型的思考签名（thinking signature）时，LiteLLM 会直接去掉思考块重试。带 `clear_thinking_20251015` 编辑的请求在这次重试中会继续保持思考开启 <SinceVersion v="1.114.0" />，因为 Claude 会在没有思考时拒绝该编辑。

## 提供商支持矩阵

| 提供商 | `clear_tool_uses_20250919` | `compact_20260112` |
|---|---|---|
| `anthropic/*` | 原生透传 | 原生透传 |
| `bedrock/anthropic.*`（Invoke） | 原生透传 | 原生透传 |
| `bedrock/converse/*` | Polyfill | Polyfill |
| `openai/*`（Responses API，`/v1/messages` 上的默认路径） | Polyfill | 由 OpenAI 压缩，不返回 `compaction` 块 |
| `openai/*`（对话补全） | Polyfill | Polyfill |
| `azure/*` | Polyfill | Polyfill |
| `xai/*` | Polyfill | Polyfill |
| `gemini/*` | Polyfill | Polyfill |
| `vertex_ai/*`、`databricks/*`（`databricks-claude-*`、`system.ai.claude-*`）上的 Claude | 原生透传 | 原生透传 |
| `azure_ai/*` 上的 Claude | 原生透传 | Azure 返回 400，因为 LiteLLM 丢弃了 beta 请求头 |
| `vertex_ai/*`（其他模型） | Polyfill | Polyfill |
| `deepseek/*`、`tencent/*`、`minimax/*`、DashScope Anthropic 端点上的 `dashscope/*`，以及其他带原生 `/v1/messages` 端点的提供商 | 按原样透传 | 按原样透传 |
| DashScope OpenAI 兼容端点上的 `dashscope/*` | Polyfill | Polyfill |
| 其他所有没有原生 `/v1/messages` 端点的提供商 | Polyfill | Polyfill |

## 注意事项

- **`compact_20260112` 需要设置 `context_management_summary_model`**：必须在 `general_settings` 中配置（适用于 polyfill 运行的场景），否则该编辑虽被接受，却不会执行任何压缩。
- polyfill 阈值检查所用的 **Token 计数**基于 `litellm.token_counter`（未知模型回退到 tiktoken `cl100k_base`）。
- **`clear_tool_uses_20250919`** 会保持消息数组结构不变：消息数量相同、角色顺序一致，只有匹配消息内的 `tool_result.content` 会被替换为 `"[Cleared by context management]"`，并且当 `clear_tool_inputs` 覆盖该工具时，这些调用的 `tool_use.input` 也会被清空。
- **`compact_20260112`**（此处运行的是 polyfill）会把此前的全部历史折叠为一条系统前缀摘要加最后一个用户问题。响应中的 `compaction` 块让 Claude Code 客户端拿到摘要文本，供下一轮延续使用。
- `compact_20260112` 触发值的 50,000 Token 下限在所有运行 polyfill 的地方都由代理强制执行；低于该值的请求会被拒绝并返回 HTTP 400。
