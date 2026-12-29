---
title: "LiteLLM 中的 Anthropic 程序化工具调用"
sidebar_label: "Anthropic 程序化工具调用"
description: "通过 LiteLLM 使用 Anthropic 程序化工具调用，让 Claude 在容器中用代码调用你的工具，并支持 allowed_callers 与 caller 字段。"
---

# Anthropic 程序化工具调用

程序化工具调用（programmatic tool calling）让 Claude 在代码执行容器中编写代码、以编程方式调用你的工具，而不必每次工具调用都与模型往返一轮。这既能降低多工具工作流的延迟，又允许 Claude 在数据进入模型上下文窗口之前先过滤或处理数据，从而减少 token 消耗。

:::info
程序化工具调用需要 Anthropic 的代码执行工具（`code_execution_20260120`，无需 beta 请求头）。Anthropic 要求程序化工具调用使用 `code_execution_20260120` 或更高版本。该功能在 Anthropic API 以及托管在 Anthropic 基础设施上的 Microsoft Foundry 部署上可用。参见[提供商支持](#提供商支持)。
:::

## 模型兼容性

程序化工具调用可用于 Anthropic 在其[程序化工具调用文档](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)中列出的 Claude 模型。本页示例均使用 `{{anthropic}}` 搭配 `code_execution_20260120`。

## 快速上手

下面这个简单的例子演示了 Claude 如何以编程方式多次查询数据库并汇总结果：

```python
import litellm

response = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=[
        {
            "role": "user",
            "content": "Query sales data for the West, East, and Central regions, then tell me which region had the highest revenue"
        }
    ],
    tools=[
        {
            "type": "code_execution_20260120",
            "name": "code_execution"
        },
        {
            "type": "function",
            "function": {
                "name": "query_database",
                "description": "Execute a SQL query against the sales database. Returns a list of rows as JSON objects.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "sql": {
                            "type": "string",
                            "description": "SQL query to execute"
                        }
                    },
                    "required": ["sql"]
                }
            },
            "allowed_callers": ["code_execution_20260120"]
        }
    ]
)

print(response)
```

## 工作原理

当你把某个工具配置为可在代码执行中调用，且 Claude 决定使用该工具时：

1. Claude 编写 Python 代码，把工具当作函数来调用，其中可能包含多次工具调用以及前置/后置处理逻辑
2. Claude 通过代码执行在沙箱容器中运行这段代码
3. 工具函数被调用时，代码执行会暂停，LiteLLM 返回一个带有 `caller` 字段的工具调用
4. 你提供工具结果后，代码执行继续进行（中间结果不会加载进 Claude 的上下文窗口）
5. 全部代码执行完成后，Claude 拿到最终输出，继续处理任务

这种方式特别适合以下场景：

- **大批量数据处理**：在工具结果进入 Claude 的上下文之前，先做过滤或聚合
- **多步骤工作流**：串行或在循环中调用工具，工具调用之间无需再次采样 Claude，从而节省 token 和延迟
- **条件逻辑**：根据中间工具结果做决策

## `allowed_callers` 字段

`allowed_callers` 字段用于指定哪些上下文可以调用某个工具：

```python
{
    "type": "function",
    "function": {
        "name": "query_database",
        "description": "Execute a SQL query against the database",
        "parameters": {...}
    },
    "allowed_callers": ["code_execution_20260120"]
}
```

**可选值**：

- `["direct"]`：只有 Claude 能直接调用该工具（省略时的默认值）
- `["code_execution_20260120"]`：只能在代码执行中调用
- `["direct", "code_execution_20260120"]`：既可以被直接调用，也可以在代码执行中调用

:::tip
建议每个工具只在 `["direct"]` 和 `["code_execution_20260120"]` 中二选一，不要两者都启用，这样能给 Claude 更明确的指引，让它以最佳方式使用工具。
:::

## 响应中的 `caller` 字段

`message.tool_calls` 中的每一项都带有 `caller` 字段，用于标明它的调用方式：

**直接调用**（传统工具调用方式）：

```python
{
    "id": "toolu_abc123",
    "type": "function",
    "function": {"name": "query_database", "arguments": "{\"sql\": \"<sql>\"}"},
    "caller": {"type": "direct"}
}
```

**程序化调用**：

```python
{
    "id": "toolu_xyz789",
    "type": "function",
    "function": {"name": "query_database", "arguments": "{\"sql\": \"<sql>\"}"},
    "caller": {
        "type": "code_execution_20260120",
        "tool_id": "srvtoolu_abc123"
    }
}
```

`tool_id` 指向发起这次程序化调用的那次代码执行调用。该调用位于 `message.provider_specific_fields["server_tool_calls"]` 中。

## 容器生命周期

程序化工具调用使用代码执行容器：

- **容器创建**：除非你复用已有容器，否则每个会话都会创建一个新容器
- **过期时间**：容器在创建 30 天后过期。闲置约 5 分钟后，Anthropic 会为容器建立检查点（checkpoint），携带其 ID 的请求会把它恢复。
- **容器 ID**：传入 `container` 参数即可复用已有容器
- **复用**：传入容器 ID，可在多次请求之间保持状态

```python
# First request - creates a new container
response1 = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=[{"role": "user", "content": "Query the database"}],
    tools=[...]
)

# Get the container ID from the response
container = (response1.choices[0].message.provider_specific_fields or {}).get("container") or {}
container_id = container.get("id")

# Second request - reuse the same container
response2 = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=[...],
    tools=[...],
    container=container_id  # Reuse container
)
```

:::warning
当 Claude 的代码调用你的工具时，该调用会在约 4 分钟后在代码内部超时（计时从代码发起调用开始），Claude 可能会重试。你必须在这 4 分钟超时之前送回工具结果。暂停响应上的 `expires_at` 时间戳在这段超时之后，并不是你的截止时间。
:::

## 示例工作流

### 步骤 1：初始请求

```python
import json

import litellm

tools = [
    {
        "type": "code_execution_20260120",
        "name": "code_execution"
    },
    {
        "type": "function",
        "function": {
            "name": "query_database",
            "description": "Run a SQLite query against the sales database. The purchases table has customer_id, amount, and purchased_at (YYYY-MM-DD). Returns a list of rows as JSON objects.",
            "parameters": {
                "type": "object",
                "properties": {
                    "sql": {"type": "string", "description": "SQL query to execute"}
                },
                "required": ["sql"]
            }
        },
        "allowed_callers": ["code_execution_20260120"]
    }
]
messages = [{
    "role": "user",
    "content": "Query customer purchase history from the last quarter and identify our top 5 customers by revenue"
}]

response = litellm.completion(
    model="anthropic/{{anthropic}}",
    messages=messages,
    tools=tools
)
```

### 步骤 2：API 返回带工具调用的响应

Claude 会编写调用你的工具的代码。LiteLLM 随后把对你工具的调用放进 `message.tool_calls`，其中的 `caller` 指向发起它的那次代码执行调用。Claude 自己的代码执行调用是 Anthropic 运行的服务器端调用，因此不在 `tool_calls` 里，而是与运行代码的 `container` 一起位于 `message.provider_specific_fields["server_tool_calls"]` 中：

```python
{
    "role": "assistant",
    "content": None,
    "tool_calls": [
        {
            "id": "toolu_def456",
            "type": "function",
            "function": {
                "name": "query_database",
                "arguments": "{\"sql\": \"<sql>\"}"
            },
            "caller": {
                "type": "code_execution_20260120",
                "tool_id": "srvtoolu_abc123"
            }
        }
    ],
    "provider_specific_fields": {
        "server_tool_calls": [
            {
                "id": "srvtoolu_abc123",
                "type": "function",
                "function": {
                    "name": "code_execution",
                    "arguments": "{\"code\": \"results = await query_database({\\\"sql\\\": \\\"<sql>\\\"})\\n...\"}"
                },
                "caller": {"type": "direct"}
            }
        ],
        "container": {
            "id": "container_abc123",
            "expires_at": "2026-01-01T00:04:30Z"
        }
    }
}
```

在 Claude 的代码仍在等待你的工具时，`finish_reason` 为 `"tool_calls"`。

### 步骤 3：提供工具结果

按 LiteLLM 返回的原样追加这条 assistant 消息，再为每个工具调用追加一条 `tool` 消息，并携带容器 ID 发送下一个请求。LiteLLM 会从这条消息里把 Claude 的代码执行调用送回 Anthropic，因此不要用 `content` 和 `tool_calls` 重新拼装 assistant 消息。重复这一过程，直到 Claude 不再调用你的工具：

```python
import sqlite3

# Sample data so the example runs. Replace run_query with a call to your database.
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE purchases (customer_id TEXT, amount REAL, purchased_at TEXT);
INSERT INTO purchases VALUES
    ('C1', 30000, date('now', '-10 days')),
    ('C1', 15000, date('now', '-50 days')),
    ('C2', 38000, date('now', '-40 days')),
    ('C3', 32000, date('now', '-70 days')),
    ('C4', 28500, date('now', '-20 days')),
    ('C5', 24000, date('now', '-85 days')),
    ('C6', 18000, date('now', '-30 days')),
    ('C7', 60000, date('now', '-200 days'));
""")


def run_query(sql):
    try:
        cursor = db.execute(sql)
    except sqlite3.Error as error:
        return json.dumps({"error": str(error)})
    columns = [column[0] for column in cursor.description or []]
    return json.dumps([dict(zip(columns, row)) for row in cursor.fetchall()])


while response.choices[0].finish_reason == "tool_calls":
    message = response.choices[0].message
    messages.append(message)
    for tool_call in message.tool_calls:
        sql = json.loads(tool_call.function.arguments)["sql"]
        messages.append({
            "role": "tool",
            "tool_call_id": tool_call.id,
            "content": run_query(sql)
        })

    container = (message.provider_specific_fields or {}).get("container") or {}
    response = litellm.completion(
        model="anthropic/{{anthropic}}",
        messages=messages,
        tools=tools,
        container=container.get("id")
    )
```

在 Claude 的代码等待你的工具期间，Anthropic 需要容器 ID。如果你没有传 `container`，LiteLLM 会发送你追加的那条消息里的容器。容器只在创建它的账号上有效，因此如果你的代理模型组把 Claude 分散到多个账号上，就需要用[会话亲和（session affinity）](../routing#会话亲和粘性会话)把每段对话固定在一个部署上，并在该对话的每个请求中都带上同一个 `x-litellm-session-id` 请求头。

<SinceVersion v="1.117.0" /> 更早的版本无法跑通这个循环。从 1.110.0 起，循环中的第二个后续请求会收到 400，报错信息为 `code_execution tool use with id srvtoolu_... was found without a corresponding code_execution_tool_result block`。在 1.110.0 之前，Claude 的代码执行调用也会出现在 `message.tool_calls` 里，循环会把它的代码当成一条查询来执行，并在第一轮就失败。

### 步骤 4：最终响应

代码执行结束后，Claude 会给出最终响应。文本位于 `message.content`。每条回复的 `message.provider_specific_fields["tool_results"]` 都包含自上一个请求以来跑完的那些代码的输出。想看到 Claude 的代码打印过的全部内容，需要把循环中每条回复的 `tool_results` 收集起来：

```python
{
    "role": "assistant",
    "content": "I've analyzed the purchase history from last quarter. Your top 5 customers generated $167,500 in total revenue...",
    "tool_calls": None,
    "provider_specific_fields": {
        "tool_results": [
            {
                "type": "code_execution_tool_result",
                "tool_use_id": "srvtoolu_abc123",
                "content": {
                    "type": "code_execution_result",
                    "stdout": "Top 5 customers by revenue:\n1. Customer C1: $45,000\n...",
                    "stderr": "",
                    "return_code": 0
                }
            }
        ],
        "container": {
            "id": "container_abc123",
            "expires_at": "2026-01-01T00:09:30Z"
        }
    }
}
```

想追问后续问题，就把这条消息按 LiteLLM 返回的原样追加（再追加你的新 `user` 消息）。LiteLLM 会随消息一并送回代码执行输出，所以 Claude 仍然能看到自己的代码打印了什么。

### 服务器端调用的位置

在 `/v1/chat/completions` 和 `litellm.completion` 上，代码执行调用位于 `message.provider_specific_fields["server_tool_calls"]`，输出位于 `message.provider_specific_fields["tool_results"]`，容器位于 `message.provider_specific_fields["container"]`。`message.tool_calls` 里只有对你自己工具的调用。<SinceVersion v="1.110.0" /> 在 1.110.0 之前，代码执行调用也会出现在 `message.tool_calls` 里。

在 `/v1/responses` 和 `litellm.responses` 上，LiteLLM 完全不返回 Claude 的代码执行调用，`function_call` 条目也没有 `caller`。在该能力得到支持之前，程序化工具调用请使用 `/v1/chat/completions`。

### 通过 LiteLLM 代理使用

同样的循环也适用于代理的 `/v1/chat/completions`。使用如下配置：

```yaml
model_list:
  - model_name: claude
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

按步骤 1 定义 `tools` 和 `messages`，按步骤 3 定义 `db` 和 `run_query`（去掉步骤 1 里的 `litellm` import 与 `litellm.completion` 调用）。然后使用 OpenAI SDK（它没有 `container` 参数），并把容器 ID 放进 `extra_body` 传入：

```python
import json
import os

from openai import OpenAI

client = OpenAI(base_url="http://localhost:4000", api_key=os.environ["LITELLM_API_KEY"])

response = client.chat.completions.create(model="claude", messages=messages, tools=tools)
while response.choices[0].finish_reason == "tool_calls":
    message = response.choices[0].message
    messages.append(message)
    for tool_call in message.tool_calls:
        sql = json.loads(tool_call.function.arguments)["sql"]
        messages.append({
            "role": "tool",
            "tool_call_id": tool_call.id,
            "content": run_query(sql)
        })

    container = (getattr(message, "provider_specific_fields", None) or {}).get("container") or {}
    response = client.chat.completions.create(
        model="claude",
        messages=messages,
        tools=tools,
        extra_body={"container": container.get("id")}
    )
```

按 SDK 返回的原样追加消息对象（同步骤 3），代理才能拿回 Claude 的代码执行调用。

## 高级用法

### 用循环做批处理

Claude 能写出高效处理多项数据的代码：

```python
# Claude writes code like this:
regions = ["West", "East", "Central", "North", "South"]
results = {}
for region in regions:
    data = await query_database(f"SELECT SUM(revenue) FROM sales WHERE region='{region}'")
    results[region] = data[0]["total"]

top_region = max(results.items(), key=lambda x: x[1])
print(f"Top region: {top_region[0]} with ${top_region[1]:,}")
```

这种模式：
- 把模型往返次数从 N 次（每个区域一次）降到 1 次
- 在把结果交回 Claude 之前，先以编程方式处理大规模结果集
- 只返回汇总后的结论，从而节省 token

### 提前终止

Claude 可以在满足成功条件后立即停止处理：

```python
endpoints = ["us-east", "eu-west", "apac"]
for endpoint in endpoints:
    status = await check_health(endpoint)
    if status == "healthy":
        print(f"Found healthy endpoint: {endpoint}")
        break  # Stop early
```

### 数据过滤

```python
logs = await fetch_logs(server_id)
errors = [log for log in logs if "ERROR" in log]
print(f"Found {len(errors)} errors")
for error in errors[-10:]:  # Only return last 10 errors
    print(error)
```

## 最佳实践

### 工具设计

- **把输出描述写详细**：Claude 会在代码里反序列化工具结果，所以要清楚说明返回格式（JSON 结构、字段类型等）
- **返回结构化数据**：JSON 或其他易于解析的格式最适合程序化处理
- **让响应保持精简**：只返回必要的数据，把处理开销降到最低

### 何时使用程序化调用

**适合的场景**：

- 处理大规模数据集，而你只需要聚合值或摘要
- 包含 3 个及以上相互依赖的工具调用的多步骤工作流
- 需要对工具结果做过滤、排序或转换的操作
- 中间数据不应影响 Claude 推理过程的任务
- 跨大量条目的并行操作（例如检查 50 个端点）

**不太适合的场景**：

- 响应简单的单次工具调用
- 需要立即向用户反馈的工具
- 执行极快的操作，此时代码执行的开销会超过收益

## Token 效率

程序化工具调用可以显著降低 token 消耗：

- **程序化调用产生的工具结果不会进入 Claude 的上下文**——只有最终的代码输出才会
- **中间处理在代码中完成**——过滤、聚合等操作不消耗模型 token
- **一次代码执行中完成多次工具调用**——相比多次独立的模型轮次，开销更低

例如，直接调用 10 个工具消耗的 token 约为程序化调用并返回一份摘要的 10 倍。

## 提供商支持

LiteLLM 在以下兼容 Anthropic 的提供商上支持程序化工具调用：

- **标准 Anthropic API**（`anthropic/{{anthropic}}`）✅
- **Microsoft Foundry**（`azure_ai/{{anthropic}}`）✅，要求部署托管在 Anthropic 的基础设施上（model version 1）。托管在 Azure 上的部署会返回 `code_execution not supported in your workspace.`
- **Amazon Bedrock**（`bedrock/invoke/anthropic.{{anthropic}}`）❌ 不支持，因为 Bedrock 会拒绝代码执行工具
- **Google Cloud Vertex AI**（`vertex_ai/{{anthropic}}`）❌ 不支持

## 限制

### 功能不兼容项

- **结构化输出**（structured outputs）：带有 `strict: true` 的工具无法配合程序化调用使用
- **工具选择**（tool choice）：无法通过 `tool_choice` 强制以程序化方式调用某个特定工具
- **并行工具调用**（parallel tool use）：程序化调用不支持 `disable_parallel_tool_use: true`

### 工具限制

以下工具目前无法被程序化调用：

- 网页搜索（Web search）
- 网页抓取（Web fetch）
- MCP 连接器提供的工具

## 故障排查

### 常见问题

**"Tool not allowed" 报错**

- 检查工具定义里是否包含 `"allowed_callers": ["code_execution_20260120"]`
- 确认所用模型支持程序化工具调用（参见[模型兼容性](#模型兼容性)）

**工具调用超时**

- 在 Claude 的代码调用工具后的约 4 分钟内送回工具结果
- 考虑把工具本身的执行做得更快

**回复在 Claude 给出答案前就结束**

- 当 Claude 的代码长时间运行时，Anthropic 可能暂停这一轮。LiteLLM 会返回 `finish_reason` `"length"`，并把 `message.provider_specific_fields["stop_reason"]` 设为 `"pause_turn"`，步骤 3 的循环会在这条暂停回复上终止。
- 要让 Claude 跑完，就追加那条被暂停的消息，并带上同样的 `tools` 和 `container` 重发请求，其后不跟任何 user 消息。LiteLLM 会让该请求停在 Claude 未跑完的代码上，Anthropic 会从中断处继续。

**Microsoft Foundry 上的 `code_execution not supported in your workspace.`**

- 该部署托管在 Azure 上，而 Azure 不提供代码执行
- 用 model version 1 重新部署该模型（托管在 Anthropic 的基础设施上），并把 `azure_ai/` 指向那个部署

## 相关功能

- [Anthropic Tool Search](./anthropic_tool_search.md)：按需动态发现并加载工具
- [Anthropic 提供商](./anthropic.md)：Anthropic 提供商的通用文档
