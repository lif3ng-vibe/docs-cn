---
title: "配合 LiteLLM 使用 Tavily 搜索 API：Python 与网关"
sidebar_label: "Tavily 搜索"
description: "在 LiteLLM 中加入 Tavily 网页搜索：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持主题、搜索深度与原始页面内容。"
---

# Tavily 搜索

[Tavily](https://tavily.com) 是一个为 AI 智能体与 LLM 应用打造的网页搜索 API；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥：** [https://tavily.com](https://tavily.com)

## LiteLLM Python SDK

```python showLineNumbers title="Tavily Search"
import os
from litellm import search

os.environ["TAVILY_API_KEY"] = "tvly-..."

response = search(
    query="latest AI developments",
    search_provider="tavily",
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
  - search_tool_name: tavily-search
    litellm_params:
      search_provider: tavily
      api_key: os.environ/TAVILY_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/tavily-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Tavily Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["TAVILY_API_KEY"] = "tvly-..."

response = search(
    query="latest tech news",
    search_provider="tavily",
    max_results=5,
    # Tavily-specific parameters
    topic="news",                    # 'general', 'news', 'finance'
    search_depth="advanced",         # 'basic', 'advanced'
    include_answer=True,             # Include AI-generated answer
    include_raw_content="markdown",  # Full page content, also accepts True or "text"
    include_images=True,
    include_favicon=True
)
```

## 响应

Tavily 响应保留标准的 `title`、`url` 与 `snippet` 字段。`snippet` 仍是 Tavily 的 `content`，而 `raw_content` 存放通过 `include_raw_content` 请求的完整页面内容。Tavily 返回了 `raw_content`、`score`、`favicon` 这些结果字段时就会带上它们。

```json title="Tavily search response"
{
  "object": "search",
  "results": [
    {
      "title": "Example article",
      "url": "https://example.com/article",
      "snippet": "A short excerpt from the article.",
      "date": null,
      "last_updated": null,
      "raw_content": "# Example article\n\nFull page content.",
      "score": 0.95,
      "favicon": "https://example.com/favicon.ico"
    }
  ],
  "provider_metadata": {
    "query": "latest tech news",
    "answer": "An answer based on the search results.",
    "images": ["https://example.com/image.png"],
    "request_id": "example-request-id",
    "response_time": 0.8
  }
}
```

`provider_metadata` 会保留 `results` 之外的每一个 Tavily 顶层字段。取决于请求与 Tavily 的响应，其中包括 `answer`、`images`、`request_id`、`response_time` 与 `usage`。想要这些可选值，请在请求里带上 `include_answer`、`include_images` 或 `include_favicon`。同样的响应映射适用于 Python SDK 与网关的搜索端点。
