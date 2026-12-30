---
title: "配合 LiteLLM 使用 Bedrock AgentCore Web 搜索 API"
sidebar_label: "Amazon Bedrock AgentCore Web 搜索"
description: "在 LiteLLM 中使用 Bedrock AgentCore 网页搜索：Python SDK 里调用 search()，AI 网关上调用 /v1/search，使用 SigV4 认证且无需第三方密钥。"
---

# Amazon Bedrock AgentCore Web 搜索

[Amazon Bedrock AgentCore 上的 Web 搜索](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/built-in-tools-web-search.html) 是一项由 AWS 托管的网页索引，以 MCP 工具的形式暴露在 AgentCore Gateway 上，因此搜索流量始终留在 AWS 内部，并由 AWS 计费，而不是走第三方搜索 API

与其他搜索提供商不同，这里无需注册任何 API 密钥。你只需创建一个带 `web-search` 连接器目标的网关，然后把 LiteLLM 指向它的 MCP 端点

| | |
|---|---|
| 提供商 ID | `agentcore` |
| 网关 URL | `AGENTCORE_GATEWAY_URL`，或 `api_base` |
| 认证（AWS_IAM 网关） | SigV4，取自显式密钥或标准 AWS 凭证链 |
| 认证（CUSTOM_JWT 网关） | `AGENTCORE_GATEWAY_TOKEN`，或 `api_key` |
| 工具名称覆盖 | `AGENTCORE_SEARCH_TOOL_NAME`，或 `tool_name` |
| MCP 协议版本覆盖 | `AGENTCORE_MCP_PROTOCOL_VERSION` |

网关 URL 形如 `https://<gateway-id>.gateway.bedrock-agentcore.us-east-1.amazonaws.com/mcp`

## LiteLLM Python SDK

```python showLineNumbers title="AgentCore Web Search"
import os
from litellm import search

os.environ["AGENTCORE_GATEWAY_URL"] = "https://<gateway-id>.gateway.bedrock-agentcore.us-east-1.amazonaws.com/mcp"
os.environ["AWS_ACCESS_KEY_ID"] = "your-access-key"
os.environ["AWS_SECRET_ACCESS_KEY"] = "your-secret-key"

response = search(
    query="latest AI developments",
    search_provider="agentcore",
    max_results=5
)

for result in response.results:
    print(f"{result.title}: {result.url}")
    print(f"Snippet: {result.snippet}\n")
```

省略 AWS 密钥即可使用标准凭证链（环境变量、共享 profile、IRSA、实例角色），也可以在每次调用时传入 `aws_access_key_id`、`aws_secret_access_key`、`aws_session_token` 与 `aws_region_name`

对于 CUSTOM_JWT 网关，改为传入 OAuth2 bearer 令牌，不再使用任何 AWS 凭证：

```python showLineNumbers title="AgentCore Web Search with a CUSTOM_JWT gateway"
response = search(
    query="latest AI developments",
    search_provider="agentcore",
    api_key=os.environ["AGENTCORE_GATEWAY_TOKEN"]
)
```

## LiteLLM AI 网关

### 1. 配置 config.yaml

```yaml showLineNumbers title="config.yaml"
search_tools:
  - search_tool_name: agentcore-search
    litellm_params:
      search_provider: agentcore
      api_base: https://<gateway-id>.gateway.bedrock-agentcore.us-east-1.amazonaws.com/mcp
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/agentcore-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## Bedrock 的网页搜索拦截

由于该提供商不需要任何第三方密钥，它天然适合作为[网页搜索拦截](../completion/web_search)的后端——拦截功能会用某个搜索提供商来提供 Anthropic 原生的 `web_search` 工具（Claude Code 所使用的那种）：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: claude-sonnet
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1

search_tools:
  - search_tool_name: agentcore-search
    litellm_params:
      search_provider: agentcore
      api_base: https://<gateway-id>.gateway.bedrock-agentcore.us-east-1.amazonaws.com/mcp

litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers: ["bedrock"]
    search_tool_name: agentcore-search
```

## 统一参数

| 统一规范参数 | 映射到的 AgentCore 参数 |
|---|---|
| `max_results` | `maxResults` |
| `search_domain_filter` | _已忽略（无对应参数）_ |
| `country` | _已忽略（无对应参数）_ |
| `max_tokens_per_page` | _已忽略（无对应参数）_ |

AgentCore 将查询限制在 200 个字符以内，超长的查询会被截断

## 提供商特有参数

| 参数 | 类型 | 描述 |
|---|---|---|
| `tool_name` | string | 要调用的网关工具。默认为 `web-search-tool___WebSearch`，与 AWS 配置文档中使用的目标名称一致。只有当你的连接器目标名称不同的时候才需要设置。必须以 `___WebSearch` 结尾 |

## 注意事项

网关由 AWS 直接计费，因此 LiteLLM 会以零成本追踪 `agentcore/search`

SigV4 签名区域取自网关主机名。如果你用自定义主机名前置了网关，请把 `aws_region_name`（或 `AWS_REGION`，或某个 profile 的区域）设置为网关所在区域

`AGENTCORE_GATEWAY_TOKEN` 只在请求指向 `AGENTCORE_GATEWAY_URL` 所配置的网关时才会发送，因此调用方自行传入的 `api_base` 无法把它窃取出去。凭证也只走 https：除非主机是 localhost，否则纯 `http://` 的网关 URL 会被拒绝

LiteLLM 会在每个请求上发送 `MCP-Protocol-Version: 2025-03-26`，这是带默认 `protocolConfiguration` 的网关所能接受的版本。如果你的网关把 `supportedVersions` 钉在别的版本上，请把 `AGENTCORE_MCP_PROTOCOL_VERSION` 设为与之匹配，例如 `2025-06-18`
