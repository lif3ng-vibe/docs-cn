---
title: "LiteLLM 接入 SearchAPI.io Google 搜索 API"
sidebar_label: "SearchAPI.io（Google 搜索）"
description: "在 LiteLLM 中加入 SearchAPI.io 的 Google 搜索结果：在 Python SDK 调用 search()，或在 AI 网关调用 /v1/search，支持地区与时间过滤。"
---

# SearchAPI.io（Google 搜索）

先前往 https://www.searchapi.io/ 创建一个免费的 API 密钥即可开始。

SearchAPI.io 通过一个简单的 API 提供 Google 搜索结果的访问。它支持所有 Google 搜索参数，包括地区、语言、时间过滤等。

所有受支持参数的完整文档见 https://www.searchapi.io/docs/google。

## LiteLLM Python SDK

```python showLineNumbers title="SearchAPI.io Search"
import os
from litellm import search

os.environ["SEARCHAPI_API_KEY"] = "your-api-key"

response = search(
    query="latest AI developments",
    search_provider="searchapi",
    max_results=10
)

# Access search results
for result in response.results:
    print(f"{result.title}: {result.url}")
    print(f"Snippet: {result.snippet}\n")
```

### 使用 SearchAPI.io 参数的高级用法

SearchAPI.io 支持许多 Google 搜索特有的参数：

```python showLineNumbers title="Advanced SearchAPI.io Parameters"
import os
from litellm import search

os.environ["SEARCHAPI_API_KEY"] = "your-api-key"

response = search(
    query="machine learning research",
    search_provider="searchapi",
    max_results=10,
    # Unified parameters
    country="US",
    search_domain_filter=["arxiv.org", "nature.com"],
    # SearchAPI.io specific parameters
    gl="us",              # Country code
    hl="en",              # Interface language
    time_period="last_month",  # Time filter
    safe="active",        # SafeSearch
    device="desktop",     # Device type
    location="New York"   # Geographic location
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
  - search_tool_name: google-search
    litellm_params:
      search_provider: searchapi
      api_key: os.environ/SEARCHAPI_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/google-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 10,
    "country": "US"
  }'
```

## SearchAPI.io 特有参数

SearchAPI.io 支持许多 Google 搜索参数。下面是一些常用的：

| 参数 | 类型 | 描述 |
|-----------|------|-------------|
| `gl` | string | 国家/地区代码（例如 'us'、'uk'、'de'） |
| `hl` | string | 界面语言（例如 'en'、'es'、'fr'） |
| `location` | string | 地理位置（例如 'New York'、'London'） |
| `device` | string | 设备类型：'desktop'、'mobile'、'tablet' |
| `time_period` | string | 时间过滤：'last_hour'、'last_day'、'last_week'、'last_month'、'last_year' |
| `time_period_min` | string | 起始日期（MM/DD/YYYY） |
| `time_period_max` | string | 结束日期（MM/DD/YYYY） |
| `safe` | string | SafeSearch：'active' 或 'off' |
| `lr` | string | 语言限制（例如 'lang_en'、'lang_es'） |
| `cr` | string | 国家/地区限制 |
| `page` | integer | 分页时的页码 |

### 时间过滤示例

```python showLineNumbers title="Search with Time Filter"
response = search(
    query="AI breakthroughs",
    search_provider="searchapi",
    max_results=10,
    time_period="last_month"
)
```

### 自定义日期区间示例

```python showLineNumbers title="Search with Custom Date Range"
response = search(
    query="AI research papers",
    search_provider="searchapi",
    max_results=10,
    time_period_min="01/01/2024",
    time_period_max="03/01/2024"
)
```

### 位置示例

```python showLineNumbers title="Search with Location"
response = search(
    query="AI conferences",
    search_provider="searchapi",
    max_results=10,
    location="San Francisco",
    gl="us"
)
```

## 响应格式

SearchAPI.io 返回的结果采用标准的 LiteLLM 搜索格式：

```json
{
  "object": "search",
  "results": [
    {
      "title": "Latest AI Developments",
      "url": "https://example.com/ai-news",
      "snippet": "Recent breakthroughs in artificial intelligence...",
      "date": "2024-01-15"
    }
  ]
}
```

## 速率限制

SearchAPI.io 的速率限制因套餐而异：
- 免费层：每月 100 次请求
- 付费套餐：可获得更高的限额

可在 https://www.searchapi.io/dashboard 查看当前用量。

## 错误处理

```python showLineNumbers title="Error Handling"
from litellm import search
import os

os.environ["SEARCHAPI_API_KEY"] = "your-api-key"

try:
    response = search(
        query="test query",
        search_provider="searchapi",
        max_results=10
    )
    print(f"Found {len(response.results)} results")
except Exception as e:
    print(f"Search failed: {str(e)}")
```

## 更多资源

- SearchAPI.io 文档：https://www.searchapi.io/docs
- API 仪表板：https://www.searchapi.io/dashboard
- 定价：https://www.searchapi.io/pricing
