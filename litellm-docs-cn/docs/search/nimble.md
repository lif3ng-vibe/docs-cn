---
title: "配合 LiteLLM 使用 Nimble 搜索 API：Python 与网关"
sidebar_label: "Nimble 搜索"
description: "在 LiteLLM 中加入 Nimble 网页搜索：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持聚焦模式、搜索深度与时间范围。"
---

# Nimble 搜索

[Nimble](https://www.nimbleway.com) 的搜索 API 返回实时网页结果，并支持新闻、购物、学术等聚焦模式；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥：** [https://online.nimbleway.com/settings/api-keys](https://online.nimbleway.com/settings/api-keys)

<SinceVersion v="1.98.0" />

## LiteLLM Python SDK

```python showLineNumbers title="Nimble Search"
import os
from litellm import search

os.environ["NIMBLE_API_KEY"] = "..."

response = search(
    query="latest AI developments",
    search_provider="nimble",
    max_results=5
)
```

## LiteLLM AI 网关

### 1. 配置 config.yaml

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: gpt-5.6
    litellm_params:
      model: gpt-5.6
      api_key: os.environ/OPENAI_API_KEY

search_tools:
  - search_tool_name: nimble-search
    litellm_params:
      search_provider: nimble
      api_key: os.environ/NIMBLE_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/nimble-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Nimble Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["NIMBLE_API_KEY"] = "..."

response = search(
    query="latest tech news",
    search_provider="nimble",
    max_results=5,
    # Nimble-specific parameters
    focus="news",                    # 'serp', 'general', 'news', 'location', 'coding',
                                     # 'academic', 'geo', 'shopping', 'social'
    search_depth="deep",             # 'lite', 'fast', 'deep' ('fast' needs focus='general')
    time_range="week",               # 'hour', 'day', 'week', 'month', 'year'
    output_format="markdown"         # 'plain_text', 'markdown', 'simplified_html'
)
```

域名限制既可以通过统一的 `search_domain_filter` 来设置（以 `-` 为前缀表示排除某个主机），也可以通过 Nimble 自己的 `include_domains` 与 `exclude_domains` 来设置；两者同时给出时，后者优先。完整参数集（包括 `content_type`、`start_date` 与 `end_date`）见 [Nimble Search API 参考](https://docs.nimbleway.com/api-reference/search/search)。

设置 `NIMBLE_API_BASE` 即可覆盖默认的 `https://sdk.nimbleway.com/v2` 端点。
