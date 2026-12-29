---
title: "LiteLLM 的 Perplexity 搜索 API：配置"
sidebar_label: "Perplexity AI Search"
description: "把 Perplexity 网页搜索接入 LiteLLM：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，使用 PERPLEXITYAI_API_KEY 与 max_results。"
---

# Perplexity AI 搜索

[Perplexity Search API](https://docs.perplexity.ai/api-reference/search-post) 从 Perplexity 的搜索索引返回排序后的网页结果；LiteLLM 通过 Python SDK 中的一个 `search()` 调用与 AI 网关上的 `/v1/search` 端点将其暴露出来。

**获取 API 密钥：** [https://www.perplexity.ai/settings/api](https://www.perplexity.ai/settings/api)

## LiteLLM Python SDK

```python showLineNumbers title="Perplexity Search"
import os
from litellm import search

os.environ["PERPLEXITYAI_API_KEY"] = "pplx-..."

response = search(
    query="latest AI developments",
    search_provider="perplexity",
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
  - search_tool_name: perplexity-search
    litellm_params:
      search_provider: perplexity
      api_key: os.environ/PERPLEXITYAI_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/perplexity-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```
