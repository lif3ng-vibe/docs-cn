---
title: "配合 LiteLLM 使用 Serper Google 搜索 API：配置指南"
sidebar_label: "Serper 搜索"
description: "把 Serper 的 Google 结果接入 LiteLLM：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持国家、语言与时间过滤。"
---

# Serper 搜索

[Serper](https://serper.dev) 是一个提供 Google 搜索结果的 API；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥：** [https://serper.dev](https://serper.dev)

## LiteLLM Python SDK

```python showLineNumbers title="Serper Search"
import os
from litellm import search

os.environ["SERPER_API_KEY"] = "your-api-key"

response = search(
    query="latest AI developments",
    search_provider="serper",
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
  - search_tool_name: serper-search
    litellm_params:
      search_provider: serper
      api_key: os.environ/SERPER_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/serper-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Serper Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["SERPER_API_KEY"] = "your-api-key"

response = search(
    query="latest tech news",
    search_provider="serper",
    max_results=10,
    # Serper-specific parameters
    gl="us",                    # Country/geolocation code
    hl="en",                    # Language code
    autocorrect=False,          # Disable autocorrect
    tbs="qdr:d",               # Time filter: past day ('qdr:h' hour, 'qdr:w' week, 'qdr:m' month)
    page=2                      # Page number
)
```
