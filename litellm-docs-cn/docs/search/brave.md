---
title: "配合 LiteLLM 使用 Brave 搜索 API：Python 与网关"
sidebar_label: "Brave 搜索"
description: "在 LiteLLM 中加入 Brave 网页搜索：设置 BRAVE_API_KEY，在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，并在 config.yaml 中注册。"
---

# Brave 搜索

[Brave 搜索 API](https://brave.com/search/api/) 从 Brave 自有的独立搜索索引返回网页结果；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

先前往 https://brave.com/search/api/ 创建一个免费的 API 密钥即可开始。

想了解 Brave Search API 支持的其他参数，请访问 https://api-dashboard.search.brave.com/api-reference/web/search/post。

## LiteLLM Python SDK

```python showLineNumbers title="Brave Search"
import os
from litellm import search

os.environ["BRAVE_API_KEY"] = "BSATzx..."

response = search(
    query="Brave browser features",
    search_provider="brave",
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
  - search_tool_name: brave-search
    litellm_params:
      search_provider: brave
      api_key: os.environ/BRAVE_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/brave-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "query": "Brave browser features", "max_results": 5 }'
```
