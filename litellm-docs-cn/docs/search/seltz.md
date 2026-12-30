---
title: "LiteLLM 中的 Seltz 搜索 API：Python SDK 与网关"
sidebar_label: "Seltz 搜索"
description: "把 Seltz 网页搜索接入 LiteLLM：在 Python SDK 中调用 search()，或在 AI 网关上调用 /v1/search，支持 scope、tier 和域名筛选。"
---
# Seltz 搜索

<SinceVersion v="1.114.0" />

[Seltz](https://seltz.ai?utm_source=litellm&utm_medium=integration&utm_campaign=marketplace) 是一个面向 AI 智能体的网页搜索 API。在 Python SDK 中它通过一个 `search()` 调用暴露，在 AI 网关上则通过 `/v1/search` 端点暴露。

**获取 API 密钥：** [https://console.seltz.ai/api-keys?utm_source=litellm&utm_medium=integration&utm_campaign=marketplace](https://console.seltz.ai/api-keys?utm_source=litellm&utm_medium=integration&utm_campaign=marketplace)

LiteLLM 发送 `POST https://api.seltz.ai/v1/search`。设置 `SELTZ_API_KEY` 或传入 `api_key`，密钥放在 `x-api-key` 请求头中。参见 [Seltz Search API](https://docs.seltz.ai/api-reference/search?utm_source=litellm&utm_medium=integration&utm_campaign=marketplace)。

默认主机是 `https://api.seltz.ai`。要使用其他主机，可在 SDK 调用或代理的 search 工具上设置 `api_base`，或设置 `SELTZ_API_BASE`。`/v1/search` 只会追加一次；已经以 `/v1` 或 `/v1/search` 结尾的 base 也走同样的路径。当调用者自行传入 `api_base` 时，请同时传 `api_key`，`SELTZ_API_KEY` 中的密钥不会发给该主机。调用未带 `api_base` 时，则使用 `SELTZ_API_KEY` 配合 `SELTZ_API_BASE`。

## LiteLLM Python SDK

```python showLineNumbers title="Seltz Search"
import os
from litellm import search

os.environ["SELTZ_API_KEY"] = "..."

response = search(
    query="latest AI developments",
    search_provider="seltz",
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
  - search_tool_name: seltz-search
    litellm_params:
      search_provider: seltz
      api_key: os.environ/SELTZ_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/seltz-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 参数

| LiteLLM 参数 | Seltz 请求 |
| --- | --- |
| `query` | `query`。多个查询会用空格拼接 |
| `max_results` | `max_results` |
| `search_domain_filter` | `include_domains`。同一调用上如果原生指定了 `include_domains`，则发送原生值 |
| `country` | Seltz 没有国家筛选，因此该调用返回 400。开启 [`drop_params`](/docs/completion/drop_params) 后会丢弃 `country` |
| `max_tokens_per_page` | `fields.content.max_characters_per_result`，按 1 Token 4 字符折算，并夹在 Seltz 的 100 到 1,000,000 之间。未设置时为 1,024 Token。以文本形式写的整数（例如来自 `os.environ/` 的值）会按该整数读取；其他任何非整数的值（例如 `true` 或 `512.5`）都会返回 400。如果原生 `fields` 返回页面文本，也会受此上限约束，除非其 `content` 自行设置了 `max_characters_per_result`。 |

`scope`、`tier`、`exclude_domains`、`from_date`、`to_date`、`fields` 和 `include_domains` 都会原样透传。`tier` 原样发送，Seltz 按名称匹配（忽略大小写与首尾空白），名称决定价格。参见 [Seltz 定价](https://docs.seltz.ai/pricing?utm_source=litellm&utm_medium=integration&utm_campaign=marketplace)。

`scope` 限定语料范围，取值为 `web`（beta）、`news`、`wikipedia`、`people`、`companies` 和 `financial-reports`。省略 `scope` 时按 Seltz 默认范围搜索；范围不存在或密钥无权访问时返回 404。`tier` 取 `base` 或 `pro`；省略时选择 `pro`。`base` 返回第一阶段的排序，`pro` 在此之上多加一个排序阶段。除这两个名称之外的 tier 名称都会被 Seltz 拒绝。`exclude_domains` 会剔除来自这些域名的结果。`from_date` 和 `to_date` 分别保留在该时间点当天或之后、当天或之前发布的文档（可以是一个日期、一个 UTC 时间，或 `now-7d` 这样的偏移量）。`fields` 选择 `content`、`snippets` 和 `properties`。`content` 和 `snippets` 接受 `true`、`false` 或选项对象，`null` 表示未设置。除非把 `properties` 设为 `false` 或空数组，否则都会返回。

```python showLineNumbers title="Seltz Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["SELTZ_API_KEY"] = "..."

response = search(
    query=["latest", "AI developments"],
    search_provider="seltz",
    max_results=5,
    search_domain_filter=["example.com"],
    scope="news",
    tier="base",
    exclude_domains=["spam.example"],
    from_date="now-7d",
    to_date="2025-10-28",
    fields={"snippets": True}
)
```

那次调用会把 `query` 合并为 `"latest AI developments"`，把 `search_domain_filter` 转成 `include_domains`，`tier` 保持 `"base"`。

## 响应

Seltz 的文档没有标题，因此 `title` 就是页面 URL。当 Seltz 返回段落时，`snippet` 是带换行的段落文本，`content` 仍保留在结果上；否则 `content` 会成为 `snippet`。页面文本与段落不会重复发送两份。`published_date` 会复制到 `date`，Seltz 没有该页面日期时 `date` 为 null。Seltz 返回了 `properties` 就保留在结果上，`request_id` 保留在响应上。其余文档字段与响应字段全部保留。`title`、`url`、`snippet`、`date`、`object` 和 `results` 保持上述映射值，即使负载里还带有这些键。`last_updated` 为 null。

```json title="Seltz search response"
{
  "object": "search",
  "request_id": "req-1",
  "results": [
    {
      "title": "https://example.com/filing",
      "url": "https://example.com/filing",
      "snippet": "Revenue grew.",
      "date": "2025-10-28T00:00:00Z",
      "last_updated": null,
      "content": "Revenue grew 12% on strong demand for the new line.",
      "properties": {"company": {"name": "Example"}}
    }
  ]
}
```

### 结果大小

未设置 `max_tokens_per_page` 时，LiteLLM 会向 Seltz 请求每个结果最多 4,096 字符的页面文本（即 [search API](/docs/search) 文档标注的默认值 1,024 Token），这些文本会成为 `snippet`。经[网页搜索拦截](/docs/integrations/websearch_interception)，10 个结果仍可能给模型上下文增加约 41,000 字符。你仍可在 search 工具上设置 `max_tokens_per_page`，让它发送得更少或更多（上限为 Seltz 的 1,000,000 字符）。返回页面文本的原生 `fields` 同样遵守该上限，除非其 `content` 自行设置了 `max_characters_per_result`。

```yaml showLineNumbers title="config.yaml"
search_tools:
  - search_tool_name: seltz-search
    litellm_params:
      search_provider: seltz
      api_key: os.environ/SELTZ_API_KEY
      max_tokens_per_page: 512
```

设为 `max_tokens_per_page: 512` 时，每个结果最多带 2,048 字符的页面文本。`fields: {"snippets": true}` 则只返回每页最好的段落。

## 成本

LiteLLM 按[模型成本表](/docs/proxy/model_cost_map)为每次 Seltz 搜索计价。[Seltz 官网定价](https://docs.seltz.ai/pricing?utm_source=litellm&utm_medium=integration&utm_campaign=marketplace)列出的价格为 Pro 每 1k 次 5 美元、Base 每 1k 次 3 美元。省略 `tier`（即 Pro）时，该搜索计为 0.005 美元；`tier` 为 `base` 时为 0.003 美元。

| `tier` | 成本表条目 | 单次搜索价格 |
| --- | --- | --- |
| 省略 | `seltz/search` | $0.005 |
| `pro` | `seltz/search-pro` | $0.005 |
| `base` | `seltz/search-base` | $0.003 |

`BASE` 和 ` Base ` 会使用 `seltz/search-base`，请求仍按原样发送该 tier 字符串。`base` 或 `pro` 之外的 tier 名称按 `seltz/search` 计价，但该名称会被 Seltz 拒绝。同样的定价适用于 SDK、代理上的每条 `/search` 路由，以及代理为[网页搜索拦截](/docs/integrations/websearch_interception)执行的网页搜索。

要按自己的费率计费，可按[自定义单次查询定价](/docs/search#custom-per-query-pricing)在 search 工具上设置 `input_cost_per_query`。用 `litellm.register_model` 为 `seltz/search` 注册的价格会继续作用于带 tier 的搜索，直到你同时注册该 tier 对应的条目（例如 `seltz/search-base`）。
