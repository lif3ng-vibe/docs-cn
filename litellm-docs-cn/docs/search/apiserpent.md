---
title: "LiteLLM 接入 APISerpent SERP API：配置"
sidebar_label: "APISerpent 搜索"
description: "在 LiteLLM 中加入 APISerpent 的 SERP 结果：在 Python SDK 调用 search()，或在 AI 网关调用 /v1/search，支持 Google、Bing、Yahoo、DuckDuckGo。"
---

# APISerpent 搜索

**获取 API 密钥：** [https://apiserpent.com](https://apiserpent.com)

[APISerpent](https://apiserpent.com) 是一个多引擎 SERP API（Google、Bing、Yahoo、DuckDuckGo），提供两个端点，由 `deep` 标志选择：

| 模式 | 端点 | `deep` | 结果数 |
|---|---|---|---|
| **快速搜索**（默认） | `https://apiserpent.com/api/search/quick` | `False` | `num` 1–100 |
| **深度搜索** | `https://apiserpent.com/api/search` | `True` | `num` 10–100 |

两种模式均按每 1000 次搜索 $0.60 计费。

## LiteLLM Python SDK

```python showLineNumbers title="APISerpent Search"
import os
from litellm import search

os.environ["APISERPENT_API_KEY"] = "your-api-key"

response = search(
    query="latest AI developments",
    search_provider="apiserpent",
    max_results=5
)

for result in response.results:
    print(f"{result.title}: {result.url}")
    print(f"Snippet: {result.snippet}\n")
```

### 深度搜索

```python showLineNumbers title="APISerpent Deep Search"
from litellm import search

response = search(
    query="open source vector databases comparison",
    search_provider="apiserpent",
    deep=True,            # routes to /api/search
    max_results=20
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
  - search_tool_name: apiserpent-search
    litellm_params:
      search_provider: apiserpent
      api_key: os.environ/APISERPENT_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/apiserpent-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 统一参数

APISerpent 支持标准的 Perplexity 统一规范参数：

```python showLineNumbers title="APISerpent Search with unified parameters"
from litellm import search

response = search(
    query="machine learning research",
    search_provider="apiserpent",
    max_results=10,                              # -> num (clamped to the endpoint range)
    search_domain_filter=["arxiv.org"],          # -> site: filters appended to the query
    country="US"                                 # -> country (lowercased)
)
```

| 统一规范参数 | 映射到的 APISerpent 参数 |
|---|---|
| `max_results` | `num`（会被钳制：快速 1–100，深度 10–100） |
| `search_domain_filter` | 追加到 `q` 后的 `site:` 子句 |
| `country` | `country`（转为小写） |
| `max_tokens_per_page` | _已忽略（无对应参数）_ |

## 提供商特有参数

任何 APISerpent 特有的参数都可以作为关键字参数传入：

```python showLineNumbers title="APISerpent Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["APISERPENT_API_KEY"] = "your-api-key"

response = search(
    query="elektroauto reichweite",
    search_provider="apiserpent",
    max_results=10,
    # APISerpent-specific parameters
    engine="bing",          # 'google' (default), 'bing', 'yahoo', or 'ddg'
    country="de",           # localized results
    language="de",          # 2-letter ISO language code
    freshness="d",          # time filter: 'h', 'd', '7d', 'w', 'm', 'y'
    safe="strict",          # SafeSearch: 'off', 'moderate', or 'strict'
    pages=2                 # pages to scrape (1-10)
)
```

| 参数 | 类型 | 描述 |
|---|---|---|
| `engine` | string | `google`（默认）、`bing`、`yahoo` 或 `ddg` |
| `country` | string | 用于本地化结果的国家/地区代码（默认 `us`） |
| `language` | string | 两位 ISO 语言代码（例如 `en`、`es`、`de`） |
| `freshness` | string | 时间过滤：`h`、`d`、`7d`、`w`、`m`、`y` |
| `safe` | string | SafeSearch：`off`、`moderate` 或 `strict` |
| `pages` | integer | 要抓取的页数（1–10） |
| `format` | string | `full`（默认）或 `simple` |
| `pixel_position` | boolean | 是否包含像素坐标（仅限付费层） |

`num` 会被钳制到其有效区间（快速搜索为 1–100，深度搜索为 10–100），`pages` 必须在 1–10 之间；超出范围的值会抛出 `ValueError`。

## 响应说明

APISerpent 的 full 格式响应把结果嵌套在 `results.organic` 下。LiteLLM 适配器会把每条 organic 结果的 `title`、`url` 与 `snippet` 映射进统一的 [`SearchResponse`](/docs/search#response-format) 结构。
