---
title: "LiteLLM 的 Exa AI 搜索 API：Python 与网关"
sidebar_label: "Exa AI Search"
description: "把 Exa AI 搜索接入 LiteLLM：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持神经搜索或关键词搜索与结果高亮。"
---

# Exa AI 搜索

[Exa](https://exa.ai) 是一个面向 AI 应用构建的搜索引擎，支持神经（基于嵌入）搜索与关键词搜索；LiteLLM 通过 Python SDK 中的一个 `search()` 调用与 AI 网关上的 `/v1/search` 端点将其暴露出来。

**获取 API 密钥：** [https://exa.ai](https://exa.ai)

## LiteLLM Python SDK

```python showLineNumbers title="Exa AI Search"
import os
from litellm import search

os.environ["EXA_API_KEY"] = "exa-..."

response = search(
    query="latest AI developments",
    search_provider="exa_ai",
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
  - search_tool_name: exa-search
    litellm_params:
      search_provider: exa_ai
      api_key: os.environ/EXA_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/exa-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Exa AI Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["EXA_API_KEY"] = "exa-..."

response = search(
    query="AI research papers",
    search_provider="exa_ai",
    max_results=10,
    search_domain_filter=["arxiv.org"],
    # Exa-specific parameters
    type="neural",                   # 'neural', 'keyword', or 'auto'
    contents={"text": True},         # Request text content
    use_autoprompt=True              # Enable Exa's autoprompt
)
```

## Exa 响应字段

Exa 结果包含与其他搜索提供商相同的 `title`、`url`、`snippet` 和 `date` 字段。除此之外，只要 Exa 有返回，每个结果还会包含 Exa 的 `id`、`author`、`image`、`favicon`、`highlights`、`highlight_scores`、`summary`、`extras`、`score`、`subpages` 和 `entities`。响应还会在 `provider_metadata` 下携带 Exa 文档中的顶层字段（`requestId`、`costDollars`、`searchTime`、`resolvedSearchType`、`context`、`output`、`decisions`、`warnings` 和 `notices`）。如果 Exa 返回的结果没有这些字段，则会是普通形态。

| 字段 | 位置 | 出现条件 |
|-------|-------|--------------|
| `results[].highlights` | 每个结果 | 你请求了 `contents.highlights` |
| `results[].highlight_scores` | 每个结果 | Exa 对高亮片段评分时 |
| `results[].score` | 每个结果 | 你使用 `type="neural"` |
| `results[].summary` | 每个结果 | 你请求了 `contents.summary` |
| `results[].subpages` | 每个结果 | 你请求了子页面 |
| `provider_metadata` | 响应本体 | 每次 Exa 响应 |

`highlights` 是 Exa 从页面中摘出的、与你的查询最匹配的句子。如果你请求 highlights 但未请求正文，那么 `snippet` 就是这些高亮句子拼接而成的结果。`provider_metadata.costDollars` 是 Exa 对该次调用收取的费用。LiteLLM 会把 `costDollars.total` 作为该次调用成本记入 `x-litellm-response-cost` 与花费日志（除非你已为该模型自设价格 <SinceVersion v="1.117.0" />）。当 Exa 未上报总额时，LiteLLM 会按 Exa 该搜索类型的标价、结果数量以及摘要情况自行计算成本。

```python showLineNumbers title="Exa AI Search with highlights"
import os
from litellm import search

os.environ["EXA_API_KEY"] = "exa-..."

response = search(
    query="regional bank net interest margin outlook",
    search_provider="exa_ai",
    max_results=2,
    type="neural",
    contents={"highlights": {"numSentences": 1}},
)

for result in response.results:
    print(result.score, result.highlights)

print(response.provider_metadata["costDollars"])
```

```bash showLineNumbers title="Same request through the AI Gateway"
curl http://0.0.0.0:4000/v1/search/exa-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "regional bank net interest margin outlook",
    "max_results": 2,
    "type": "neural",
    "contents": {"highlights": {"numSentences": 1}}
  }'
```

```json title="Response"
{
  "object": "search",
  "results": [
    {
      "title": "Q2 earnings: net interest margin up 1 basis point",
      "url": "https://example.com/q2-earnings",
      "snippet": "Net interest income grew $9.3 million linked quarter.",
      "date": "2026-08-31T15:00:25.000Z",
      "last_updated": null,
      "highlights": ["Net interest income grew $9.3 million linked quarter."],
      "score": 0.42
    }
  ],
  "provider_metadata": {
    "requestId": "1c8916cb62f8d5a7d6ea19515a26d5dc",
    "resolvedSearchType": "neural",
    "searchTime": 6.5,
    "costDollars": {"total": 0.004, "search": {"neural": 0.004}}
  }
}
```

Web search 拦截只会把每个结果的标题、URL 和 snippet 传给模型，因此这些额外字段不会进入模型上下文。
