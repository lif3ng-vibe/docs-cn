---
title: "LiteLLM 接入 Parallel AI 搜索 API（面向智能体）"
sidebar_label: "Parallel AI 搜索"
description: "在 LiteLLM 中加入 Parallel AI 网页搜索：在 Python SDK 调用 search()，或在 AI 网关调用 /v1/search，支持 base 与 pro 处理器及搜索拦截。"
---

# Parallel AI 搜索

[Parallel AI](https://www.parallel.ai) 是一个面向 AI 智能体构建的网页搜索 API；LiteLLM 通过 Python SDK 里的一次 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥：** [https://www.parallel.ai](https://www.parallel.ai)

## LiteLLM Python SDK

```python showLineNumbers title="Parallel AI Search"
import os
from litellm import search

os.environ["PARALLEL_AI_API_KEY"] = "..."

response = search(
    query="latest AI developments",
    search_provider="parallel_ai",
    max_results=5
)
```

## LiteLLM AI 网关

### 1. 配置 config.yaml

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

search_tools:
  - search_tool_name: parallel-search
    litellm_params:
      search_provider: parallel_ai
      api_key: os.environ/PARALLEL_AI_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/parallel-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Parallel AI Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["PARALLEL_AI_API_KEY"] = "..."

response = search(
    query="latest developments in quantum computing",
    search_provider="parallel_ai",
    max_results=5,
    # Parallel AI-specific parameters
    processor="pro",                 # 'base' or 'pro'
    max_chars_per_result=500         # Max characters per result
)
```

## 网页搜索拦截

当一个 Parallel AI 搜索工具作为[网页搜索拦截](../integrations/websearch_interception.md)的后端时，被拦截的 `litellm_web_search` 工具中可选的 `objective` 与 `search_queries` 字段会以 `objective`、`search_queries` 的形式转发给 Parallel 的 v1 Search API，这样模型的一次工具调用就能同时从多个关键词角度进行搜索。目前 Parallel AI 是唯一接收这种更丰富结构的搜索提供商；其他所有提供商拿到的都只是工具调用里的单个 `query`。

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: claude
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

search_tools:
  - search_tool_name: parallel-search
    litellm_params:
      search_provider: parallel_ai
      api_key: os.environ/PARALLEL_AI_API_KEY
      max_results: 5

litellm_settings:
  callbacks: ["websearch_interception"]
  websearch_interception_params:
    enabled_providers: ["anthropic"]
    search_tool_name: parallel-search
```

```bash showLineNumbers title="Request"
curl http://0.0.0.0:4000/v1/messages \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "What is the latest stable Node.js release and what changed in it?"}],
    "tools": [{"type": "web_search_20250305", "name": "web_search"}]
  }'
```

模型看到的是[三字段模式](../integrations/websearch_interception.md#模型看到的搜索工具)，通常会填满全部三个字段。随后 LiteLLM 会把模型的 `objective` 及其最多五条 `search_queries` 发给 Parallel；超出第五条之后的查询会在请求发出前被丢弃，以符合 Parallel 的上限。

```json title="Outbound Parallel AI request"
{
  "objective": "Find the most current stable Node.js release version and what changes were included in that release",
  "search_queries": ["latest stable Node.js release", "Node.js newest version changelog", "current Node.js LTS release"],
  "mode": "basic",
  "advanced_settings": {"max_results": 5}
}
```

当模型只填了 `query`，或者你用单个 `query` 字符串调用 `/v1/search/parallel-search` 时，该字符串会同时作为只含一项的 `search_queries` 列表和 `objective` 发送。直接搜索调用中 `query` 传入的字符串列表也会以同样的方式映射为 `search_queries`，而 `objective` 只在你显式提供时才会传递。在搜索工具的 `litellm_params` 里设置的 `objective` 会保留在每一个请求上，模型的 `objective` 则被丢弃。
