# LiteLLM 搭配 Scalekit

为你的 LiteLLM 驱动的代理添加经过认证的工具调用。[Scalekit](https://docs.scalekit.com/agentkit/overview/) 为 100+ 第三方应用（Gmail、GitHub、Slack、Salesforce 等）管理 OAuth 流程、令牌存储和 API 执行。你的代理在运行时挑选工具，LiteLLM 把模型调用路由到任意提供商。

## 概览

- 从 Scalekit 拉取按用户限定范围的工具定义，并作为函数 schema 传给 `litellm.completion()`
- 自由切换模型，同一套工具定义在 OpenAI、Anthropic、Bedrock、Vertex AI 以及 LiteLLM 支持的所有其他提供商上都能用
- 通过 Scalekit 执行工具调用，无需为每个第三方应用管理 API 密钥、端点或认证请求头

## 前置要求

- Python {{python_min_version}}+
- 一个已配置连接的 [Scalekit 账号](https://app.scalekit.com)（本教程使用 Gmail）
- 至少一个 LLM 提供商的 API 密钥，或一个正在运行的 LiteLLM 代理
- 来自 Dashboard → **Developers** → **API Credentials** 的 Scalekit API 凭据（`SCALEKIT_CLIENT_ID`、`SCALEKIT_CLIENT_SECRET`、`SCALEKIT_ENV_URL`）

## 1. 安装依赖

```bash
pip install litellm scalekit-sdk-python
```

## 2. 初始化客户端

```python showLineNumbers title="setup.py"
import os
import json
import litellm
import scalekit.client
from google.protobuf.json_format import MessageToDict  # installed with scalekit-sdk-python

scalekit_client = scalekit.client.ScalekitClient(
    client_id=os.getenv("SCALEKIT_CLIENT_ID"),
    client_secret=os.getenv("SCALEKIT_CLIENT_SECRET"),
    env_url=os.getenv("SCALEKIT_ENV_URL"),
)
actions = scalekit_client.actions
```

## 3. 授权用户

创建一个已连接账号并完成 OAuth 流程。账号状态变为 `ACTIVE` 后，Scalekit 就能代表该用户执行工具。

```python showLineNumbers title="authorize.py"
connection_name = os.getenv("GMAIL_CONNECTION_NAME", "gmail")

response = actions.get_or_create_connected_account(
    connection_name=connection_name,
    identifier="user_123",  # your app's user ID
)
connected_account = response.connected_account

if connected_account.status != "ACTIVE":
    link = actions.get_authorization_link(
        connection_name=connection_name,
        identifier="user_123",
    )
    print("Authorize Gmail:", link.link)
    input("Press Enter after completing authorization...")
```

## 4. 获取受限工具

`list_scoped_tools` 只返回该用户有权调用的工具。把它们转换为 OpenAI 的函数调用格式——LiteLLM 在所有提供商上统一的正是这种格式。

```python showLineNumbers title="fetch_tools.py"
scoped_response, _ = actions.tools.list_scoped_tools(
    identifier="user_123",
    filter={"connection_names": [connection_name]},
    page_size=100,
)

# Convert to OpenAI function-calling format (used by litellm for all providers)
llm_tools = [
    {
        "type": "function",
        "function": {
            "name": MessageToDict(t.tool).get("definition", {}).get("name"),
            "description": MessageToDict(t.tool).get("definition", {}).get("description", ""),
            "parameters": MessageToDict(t.tool).get("definition", {}).get("input_schema", {}),
        },
    }
    for t in scoped_response.tools
]
```

## 5. 运行代理循环

带着工具定义调用 `litellm.completion()`。当模型返回工具调用时，通过 Scalekit 执行它们并把结果回传。修改 `model` 参数即可切换提供商，其余代码无需改动。

```python showLineNumbers title="agent_loop.py"
messages = [{"role": "user", "content": "Fetch my last 5 unread emails and summarize them"}]

while True:
    response = litellm.completion(
        model="anthropic/{{anthropic}}",  # swap to any litellm-supported model
        tools=llm_tools,
        messages=messages,
    )
    message = response.choices[0].message

    if not message.tool_calls:
        print(message.content)
        break

    # Append assistant message with tool calls
    messages.append(message)

    # Execute each tool call through Scalekit
    for tc in message.tool_calls:
        result = actions.execute_tool(
            tool_name=tc.function.name,
            identifier="user_123",
            tool_input=json.loads(tc.function.arguments),
        )
        messages.append({
            "role": "tool",
            "tool_call_id": tc.id,
            "content": str(result.data),
        })
```

## 6. 完整可运行示例

完整的端到端脚本，复制即可运行：

```python showLineNumbers title="scalekit_agent.py"
import os
import json
import litellm
import scalekit.client
from google.protobuf.json_format import MessageToDict

# --- Configuration ---
MODEL = os.getenv("MODEL", "anthropic/{{anthropic}}")
CONNECTION_NAME = os.getenv("GMAIL_CONNECTION_NAME", "gmail")
USER_ID = "user_123"

# --- Initialize ---
scalekit_client = scalekit.client.ScalekitClient(
    client_id=os.getenv("SCALEKIT_CLIENT_ID"),
    client_secret=os.getenv("SCALEKIT_CLIENT_SECRET"),
    env_url=os.getenv("SCALEKIT_ENV_URL"),
)
actions = scalekit_client.actions

# --- Authorize user ---
response = actions.get_or_create_connected_account(
    connection_name=CONNECTION_NAME,
    identifier=USER_ID,
)
if response.connected_account.status != "ACTIVE":
    link = actions.get_authorization_link(
        connection_name=CONNECTION_NAME,
        identifier=USER_ID,
    )
    print("Authorize Gmail:", link.link)
    input("Press Enter after completing authorization...")

# --- Fetch tools ---
scoped_response, _ = actions.tools.list_scoped_tools(
    identifier=USER_ID,
    filter={"connection_names": [CONNECTION_NAME]},
    page_size=100,
)
llm_tools = [
    {
        "type": "function",
        "function": {
            "name": MessageToDict(t.tool).get("definition", {}).get("name"),
            "description": MessageToDict(t.tool).get("definition", {}).get("description", ""),
            "parameters": MessageToDict(t.tool).get("definition", {}).get("input_schema", {}),
        },
    }
    for t in scoped_response.tools
]
print(f"Loaded {len(llm_tools)} tools for {CONNECTION_NAME}")

# --- Agent loop ---
messages = [{"role": "user", "content": "Fetch my last 5 unread emails and summarize them"}]

while True:
    response = litellm.completion(model=MODEL, tools=llm_tools, messages=messages)
    message = response.choices[0].message

    if not message.tool_calls:
        print(message.content)
        break

    messages.append(message)
    for tc in message.tool_calls:
        print(f"  Calling tool: {tc.function.name}")
        result = actions.execute_tool(
            tool_name=tc.function.name,
            identifier=USER_ID,
            tool_input=json.loads(tc.function.arguments),
        )
        messages.append({
            "role": "tool",
            "tool_call_id": tc.id,
            "content": str(result.data),
        })
```

修改 `MODEL` 环境变量即可切换模型：

```bash
# OpenAI
MODEL={{openai_large}} python scalekit_agent.py

# Anthropic
MODEL=anthropic/{{anthropic}} python scalekit_agent.py

# AWS Bedrock
MODEL=bedrock/us.anthropic.{{anthropic}} python scalekit_agent.py

# Via LiteLLM Proxy
OPENAI_API_BASE=http://localhost:4000 OPENAI_API_KEY=sk-<your-api-key> MODEL={{anthropic}} python scalekit_agent.py
```

## 经由 LiteLLM 代理获得成本追踪与速率限制

如果你在运行 LiteLLM 代理，把代理指向它即可获得集中的模型管理、成本追踪和速率限制。代理代码保持不变，只需设置代理 URL：

```python showLineNumbers title="proxy_agent.py"
import litellm

# Point litellm at your proxy
response = litellm.completion(
    model="{{anthropic}}",                          # model name from your proxy config
    api_base="http://localhost:4000",                  # proxy URL
    api_key="sk-<your-litellm-api-key>",                                 # proxy virtual key
    tools=llm_tools,
    messages=messages,
)
```

或者使用环境变量，代码完全不用改：

```bash
export OPENAI_API_BASE="http://localhost:4000"
export OPENAI_API_KEY="sk-<your-api-key>"
python scalekit_agent.py
```

## 端到端示例：收件箱分诊代理

一个把 Scalekit 工具执行与经 LiteLLM 的分阶段模型路由结合起来的生产级示例，参见 [litellm-agentkit-inbox-triage](https://github.com/scalekit-developers/litellm-agentkit-inbox-triage)。它演示了：

- 轮询 Gmail，并在流水线各阶段用不同模型对话程分类
- 使用关键词规则加 LLM 决胜，路由到 GitHub 仓库
- 通过 Scalekit 工具调用循环搜索相关 GitHub issue
- 通知 Slack，并在创建 issue 或发送回复前等待人工批准

## 故障排查

| 问题 | 解决办法 |
|-------|----------|
| `execute_tool` 返回 “connection not found” | `connection_name` 必须与 Dashboard → **AgentKit** → **Connections** 中显示的标签完全一致（包括大小写）。建议改用环境变量而不是硬编码。 |
| 已连接账号一直停在 `PENDING` | 用户尚未完成 OAuth 流程。重新生成授权链接，让用户在浏览器中打开它。 |
| 模型返回文本而不是工具调用 | 并非所有模型都支持函数调用。请使用支持的模型（GPT-4o、Claude Sonnet/Opus、Gemini Pro）。查看[支持的提供商](../providers/)。 |
| `litellm.completion()` 抛出认证错误 | 确认你已设置 LLM 提供商的 API 密钥（`OPENAI_API_KEY`、`ANTHROPIC_API_KEY` 等），或确认你的代理 URL 与密钥正确无误。 |

## 相关资源

- [Scalekit 文档](https://docs.scalekit.com/agentkit/overview/)——完整文档
- [内置工具参考](https://docs.scalekit.com/agentkit/tools/scalekit-optimized-tools/)——跨 100+ 连接器的工具调用
- [支持的连接器](https://docs.scalekit.com/agentkit/connectors/)——Gmail、GitHub、Slack、Salesforce 等
- [LiteLLM 代理快速上手](../proxy/quick_start)——搭建集中式模型路由
- [LiteLLM 函数调用](../completion/function_call)——函数调用文档