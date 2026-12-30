---
title: "配合 LiteLLM 使用 Linkup 搜索 API：Python 与网关"
sidebar_label: "Linkup 搜索"
description: "在 LiteLLM 中加入 Linkup 网页搜索：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持深度搜索、带来源的答案与日期过滤。"
---

# Linkup 搜索

[Linkup](https://linkup.so) 是一个面向 AI 应用的网页搜索 API，返回搜索结果或附带来源的答案；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥：** [https://linkup.so](https://linkup.so)

## LiteLLM Python SDK

```python showLineNumbers title="Linkup Search"
import os
from litellm import search

os.environ["LINKUP_API_KEY"] = "..."

response = search(
    query="latest AI developments",
    search_provider="linkup",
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
  - search_tool_name: linkup-search
    litellm_params:
      search_provider: linkup
      api_key: os.environ/LINKUP_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/linkup-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Linkup Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["LINKUP_API_KEY"] = "..."

response = search(
    query="machine learning research",
    search_provider="linkup",
    max_results=10,
    # Linkup-specific parameters
    depth="deep",                      # "standard" (faster) or "deep" (more comprehensive)
    outputType="searchResults",        # "searchResults", "sourcedAnswer", or "structured"
    includeSources=True,               # Include sources in response
    includeImages=True,                # Include images in results
    fromDate="2024-01-01",             # Start date filter (YYYY-MM-DD)
    toDate="2024-12-31",               # End date filter (YYYY-MM-DD)
    includeDomains=["arxiv.org", "nature.com"],  # Domains to search (max 100)
    excludeDomains=["wikipedia.com"],  # Domains to exclude
    includeInlineCitations=True,       # Include inline citations in sourcedAnswer
)
```

## 功能特性

Linkup 提供具备上下文检索能力的强大网页搜索：

### 搜索深度
控制搜索的精准度与速度：
- `standard` - 结果返回更快
- `deep` - 耗时更长，但结果更全面

### 输出类型
选择结果的呈现方式：
- `searchResults` - 返回带 URL 和内容的搜索结果列表
- `sourcedAnswer` - 返回附带来源的 AI 生成答案
- `structured` - 按自定义 JSON schema 格式返回结果

### 日期过滤
按日期区间过滤结果：
```python
response = search(
    query="AI developments",
    search_provider="linkup",
    fromDate="2024-06-01",
    toDate="2024-12-31"
)
```

### 域名过滤
包含或排除特定域名：
```python
response = search(
    query="research papers",
    search_provider="linkup",
    includeDomains=["arxiv.org", "nature.com", "ieee.org"],
    excludeDomains=["wikipedia.com"]
)
```

### 结构化输出
以自定义 JSON schema 格式获取结果：
```python
response = search(
    query="Microsoft 2024 revenue",
    search_provider="linkup",
    outputType="structured",
    structuredOutputSchema='{"type": "object", "properties": {"revenue": {"type": "string"}, "year": {"type": "string"}}}'
)
```

## 成本

LiteLLM 依据[模型成本表](/docs/proxy/model_cost_map)为每次 Linkup 搜索计价。携带 `depth: "deep"` 的搜索按 `linkup/search-deep` 条目计费，`standard` 搜索或未带 `depth` 的搜索按 `linkup/search` 计费。这适用于 SDK、代理上的每个 `/search` 路由，以及代理为 [Web search 拦截](/docs/integrations/websearch_interception)执行的搜索。

要为两种深度都设置你自己的费率，请在搜索工具上设置 `input_cost_per_query`，参见[按查询自定义定价](/docs/search#custom-per-query-pricing)。通过 `litellm.register_model` 为 `linkup/search` 注册的价格会持续作用于 deep 搜索，直到你同样注册 `linkup/search-deep`。

## 响应格式

Linkup 返回的结果格式如下：

```json
{
  "results": [
    {
      "type": "text",
      "name": "Microsoft 2024 Annual Report",
      "url": "https://www.microsoft.com/investor/reports/ar24/index.html",
      "content": "Highlights from fiscal year 2024..."
    }
  ]
}
```

LiteLLM 会把它转换为标准的 `SearchResponse` 格式：
- `results[].name` → `SearchResult.title`
- `results[].url` → `SearchResult.url`
- `results[].content` → `SearchResult.snippet`
