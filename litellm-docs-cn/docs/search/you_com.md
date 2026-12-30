---
title: "配合 LiteLLM 使用 You.com 搜索 API：配置指南"
sidebar_label: "You.com 搜索"
description: "在 LiteLLM 中加入 You.com 网页搜索：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，免费层免密钥，也可使用 API 密钥。"
---

# You.com 搜索

[You.com](https://you.com/docs) 的搜索 API 为 LLM 应用返回网页与新闻结果；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥（可选，用于更高的速率限制）：** [https://you.com/docs](https://you.com/docs)

You.com 提供两个层级：

| 模式 | 端点 | 认证 | 限制 |
|---|---|---|---|
| **免密钥免费层**（默认） | `https://api.you.com/v1/agents/search` | 无 | 按 IP 限流，约每天 100 次查询 |
| **带密钥层** | `https://ydc-index.io/v1/search` | `X-API-Key` | 更高的速率限制 |

如果未设置 `YOUCOM_API_KEY`，适配器会自动使用免密钥端点，因此上手无需注册。

## LiteLLM Python SDK

### 免密钥（零配置）

```python showLineNumbers title="You.com Search - keyless"
from litellm import search

response = search(
    query="latest AI developments",
    search_provider="you_com",
    max_results=5
)

for result in response.results:
    print(f"{result.title}: {result.url}")
    print(f"Snippet: {result.snippet}\n")
```

### 使用 API 密钥（更高限额）

```python showLineNumbers title="You.com Search - keyed"
import os
from litellm import search

os.environ["YOUCOM_API_KEY"] = "sk-..."

response = search(
    query="latest AI developments",
    search_provider="you_com",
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
  - search_tool_name: you-com-search
    litellm_params:
      search_provider: you_com
      # api_key optional - omit to use the keyless free tier
      api_key: os.environ/YOUCOM_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/you-com-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 统一参数

You.com 支持标准的 Perplexity 统一规范参数：

```python showLineNumbers title="You.com Search with unified parameters"
from litellm import search

response = search(
    query="machine learning research",
    search_provider="you_com",
    max_results=10,                              # -> count
    search_domain_filter=["arxiv.org"],          # -> include_domains
    country="US"                                 # -> country (lowercased)
)
```

| 统一规范参数 | 映射到的 You.com 参数 |
|---|---|
| `max_results` | `count` |
| `search_domain_filter` | `include_domains` |
| `country` | `country`（转为小写） |
| `max_tokens_per_page` | _已忽略（无对应参数）_ |

## 提供商特有参数

任何 You.com 特有的参数都可以作为关键字参数传入；无法识别的参数会原样转发到上游请求体：

```python showLineNumbers title="You.com Search with provider-specific parameters"
from litellm import search

response = search(
    query="AI breakthroughs",
    search_provider="you_com",
    # You.com-specific parameters (passed through verbatim)
    freshness="week",                            # 'day', 'week', 'month', 'year', or date range
    exclude_domains=["example.com"],
    language="en"
)
```

## 响应说明

You.com 的 API 把结果拆分在 `web` 与 `news` 两个数组中。LiteLLM 适配器会把两者摊平成一个有序的 `results` 列表（先 web，后 news），使响应符合统一的 [`SearchResponse`](/docs/search#response-format) 结构。

对每条结果而言：
- `snippet` 优先取上游 `snippets` 数组的第一项；否则回退到 `description`。
- `date` 由上游 `page_age`（ISO 8601 日期时间）填充。
