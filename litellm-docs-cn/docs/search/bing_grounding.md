---
title: "LiteLLM 接入 Grounding with Bing Search API"
sidebar_label: "Grounding with Bing Search（Microsoft Foundry）"
description: "在 LiteLLM 中使用 Grounding with Bing Search：经由 Microsoft Foundry 项目，在 Python SDK 调用 search()，或在 AI 网关调用 /v1/search。"
---

# Grounding with Bing Search（Microsoft Foundry）

[Grounding with Bing Search](https://learn.microsoft.com/en-us/azure/ai-foundry/agents/how-to/tools/bing-grounding) 在 [Microsoft Foundry](https://learn.microsoft.com/en-us/azure/ai-foundry/) 项目里通过一个模型部署来执行网页搜索，使用的是该项目的 Responses API。搜索由模型完成并返回带引用的结果，因此搜索流量始终留在你的 Foundry 项目内，并由 Azure 计费

共有两种模式，取决于你是否设置了 Grounding with Bing 连接：

- **Web 搜索模式**（默认）：模型内置的 `web_search` 工具。它不需要任何 Bing 资源，也不按次支付 Bing 费用，因此 LiteLLM 以零成本追踪它
- **连接模式**：付费的 Grounding with Bing（G1）连接，通过 `BING_GROUNDING_CONNECTION_ID` 选择。LiteLLM 按 `bing_grounding/search` 的映射价格追踪它

两种模式调用的都是同一个模型部署，其 Token 用量由 Azure 在你的 Foundry 账户上计费

| | |
|---|---|
| 提供商 ID | `bing_grounding` |
| 项目端点 | `BING_GROUNDING_PROJECT_ENDPOINT`，或 `api_base` |
| 模型部署 | `BING_GROUNDING_MODEL`（必填） |
| 认证（Azure API 密钥） | `api_key`，以 `api-key` 请求头发送 |
| 认证（Entra 令牌） | `BING_GROUNDING_TOKEN`，以 `Authorization: Bearer` 发送 |
| 认证（azure-identity） | 任何 `DefaultAzureCredential` 来源，作用域为 `https://ai.azure.com/.default` |
| Grounding with Bing 连接 | `BING_GROUNDING_CONNECTION_ID`（可选，用于切换到连接模式） |

项目端点形如 `https://<account>.services.ai.azure.com/api/projects/<project>`

## LiteLLM Python SDK

```python showLineNumbers title="Grounding with Bing Search"
import os
from litellm import search

os.environ["BING_GROUNDING_PROJECT_ENDPOINT"] = "https://<account>.services.ai.azure.com/api/projects/<project>"
os.environ["BING_GROUNDING_MODEL"] = "{{openai_large}}"
os.environ["BING_GROUNDING_TOKEN"] = "<entra bearer token>"

response = search(
    query="latest AI developments",
    search_provider="bing_grounding",
    max_results=5
)

for result in response.results:
    print(f"{result.title}: {result.url}")
    print(f"Snippet: {result.snippet}\n")
```

### 认证

每次调用传入一个 Azure API 密钥，它会随 `api-key` 请求头发送：

```python showLineNumbers title="Grounding with Bing Search with an Azure API key"
response = search(
    query="latest AI developments",
    search_provider="bing_grounding",
    api_key=os.environ["AZURE_AI_API_KEY"]
)
```

或者省略 `BING_GROUNDING_TOKEN` 与 `api_key`，让 LiteLLM 从标准 [azure-identity](https://learn.microsoft.com/en-us/python/api/overview/azure/identity-readme) 凭证链（`AZURE_CLIENT_ID` / `AZURE_CLIENT_SECRET` / `AZURE_TENANT_ID`、共享 profile、托管标识，或其他任何 `DefaultAzureCredential` 来源）为作用域 `https://ai.azure.com/.default` 签发一个 Entra 令牌

### 连接模式（付费的 Grounding with Bing）

把 `BING_GROUNDING_CONNECTION_ID` 设为 Grounding with Bing（G1）资源的项目连接。此后模型会经由这条付费连接进行搜索，而不是使用内置工具，LiteLLM 会追踪 `bing_grounding/search` 的成本：

```python showLineNumbers title="Grounding with Bing Search in connection mode"
os.environ["BING_GROUNDING_CONNECTION_ID"] = (
    "/subscriptions/<sub>/resourceGroups/<rg>/providers/Microsoft.CognitiveServices"
    "/accounts/<account>/projects/<project>/connections/<bing-connection>"
)

response = search(
    query="latest AI developments",
    search_provider="bing_grounding",
    max_results=5
)
```

## LiteLLM AI 网关

### 1. 配置 config.yaml

```yaml showLineNumbers title="config.yaml"
search_tools:
  - search_tool_name: bing-grounding-search
    litellm_params:
      search_provider: bing_grounding
```

在代理的环境中设置 `BING_GROUNDING_PROJECT_ENDPOINT`、`BING_GROUNDING_MODEL`，以及认证选项之一。`BING_GROUNDING_CONNECTION_ID` 是可选的，用于切换到连接模式

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/bing-grounding-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 网页搜索拦截

Grounding with Bing Search 天然适合作为[网页搜索拦截](../completion/web_search)的后端——拦截功能会用某个搜索提供商来提供模型原生的 `web_search` 工具。把拦截指向已配置的工具即可：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

search_tools:
  - search_tool_name: bing-grounding-search
    litellm_params:
      search_provider: bing_grounding

litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers: ["openai"]
    search_tool_name: bing-grounding-search
```

## 统一参数

| 统一规范参数 | Web 搜索模式 | 连接模式 |
|---|---|---|
| `max_results` | 在事后限制返回的结果数（内置工具没有数量旋钮） | 映射到搜索配置的 `count` |
| `country` | 映射到近似的 `user_location` | _已忽略（连接的 `market` 需要完整的区域设置，单独一个国家代码无法填充）_ |
| `search_domain_filter` | _已忽略（无对应参数）_ | _已忽略（无对应参数）_ |
| `max_tokens_per_page` | _已忽略（无对应参数）_ | _已忽略（无对应参数）_ |

## 注意事项

Web 搜索模式以零成本追踪，因为内置的 `web_search` 工具不按次支付 Bing 费用。连接模式按 `bing_grounding/search` 的映射价格追踪，即 Grounding with Bing（G1）的按次搜索费用。模型部署的 Token 用量则由 Azure 在你的 Foundry 账户上单独计费

Entra 令牌（`BING_GROUNDING_TOKEN` 或通过 azure-identity 签发的令牌）只会发往 `BING_GROUNDING_PROJECT_ENDPOINT` 所配置的端点，因此调用方自行传入的 `api_base` 无法把它窃取出去。调用方传入的 `api_key` 会被当作 Azure API 密钥，改放在 `api-key` 请求头中发送

LiteLLM 会向 `<project-endpoint>/openai/v1/responses` 发起 POST 请求；如果端点本身没有以该路径结尾，LiteLLM 会自动补上

如果接地搜索返回 `failed` 或 `incomplete` 且没有任何结果，LiteLLM 会抛出错误而不是返回一个空的成功响应，这样一次失败的搜索就不会被当作正常的零结果命中记录下来
