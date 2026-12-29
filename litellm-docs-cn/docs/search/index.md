---
title: "LiteLLM 中面向 AI 智能体的网页搜索 API"
sidebar_label: "概览"
description: "在 Python SDK 用一次 search() 调用、或在 AI 网关用 /v1/search，查询 21 个面向 AI 智能体的网页搜索 API，支持成本追踪与按密钥访问。"
---

# 概览

| 功能 | 支持情况 | 
|---------|-----------|
| 支持的提供商 | `perplexity`, `tavily`, `parallel_ai`, `exa_ai`, `brave`, `google_pse`, `dataforseo`, `firecrawl`, `searxng`, `linkup`, `duckduckgo`, `searchapi`, `serper`, `you_com`, `apiserpent`, `agentcore`, `nimble`, `bing_grounding`, `deepseek`, `webiq`, `seltz` |
| 成本追踪 | ✅ |
| 日志 | ✅ |
| 负载均衡 | ❌ |

:::tip

LiteLLM 遵循 [Perplexity API 的 Search API 请求/响应规范](https://docs.perplexity.ai/api-reference/search-post)

:::

<SinceVersion v="1.78.7" />

## **LiteLLM Python SDK 用法**
### 快速上手 

```python showLineNumbers title="Basic Search"
from litellm import search
import os

os.environ["PERPLEXITYAI_API_KEY"] = "pplx-..."

response = search(
    query="latest AI developments in 2024",
    search_provider="perplexity",
    max_results=5
)

# Access search results
for result in response.results:
    print(f"{result.title}: {result.url}")
    print(f"Snippet: {result.snippet}\n")
```

要使用 [Parallel AI 搜索](./parallel_ai.md)，请设置 `PARALLEL_API_KEY` 并传入 `search_provider="parallel_ai"`。

### 异步用法 

```python showLineNumbers title="Async Search"
from litellm import asearch
import os, asyncio

os.environ["PERPLEXITYAI_API_KEY"] = "pplx-..."

async def search_async(): 
    response = await asearch(
        query="machine learning research papers",
        search_provider="perplexity",
        max_results=10,
        search_domain_filter=["arxiv.org", "nature.com"]
    )
    
    # Access search results
    for result in response.results:
        print(f"{result.title}: {result.url}")
        print(f"Snippet: {result.snippet}")

asyncio.run(search_async())
```

### 可选参数

```python showLineNumbers title="Search with Options"
response = search(
    query="AI developments",
    search_provider="perplexity",
    # Unified parameters (work across all providers)
    max_results=10,                         # Maximum number of results (1-20)
    search_domain_filter=["arxiv.org"],     # Filter to specific domains
    country="US",                           # Country code filter
    max_tokens_per_page=1024                # Max tokens per page
)
```

## **LiteLLM AI 网关用法**

LiteLLM 提供一个与 Perplexity API 兼容的 `/search` 端点，用于处理搜索调用。

**配置**

把下面内容加入你的 litellm 代理 config.yaml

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
  
  - search_tool_name: tavily-search
    litellm_params:
      search_provider: tavily
      api_key: os.environ/TAVILY_API_KEY

  - search_tool_name: parallel-search
    litellm_params:
      search_provider: parallel_ai
      api_key: os.environ/PARALLEL_API_KEY
```

启动 litellm

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 测试请求

**方式 1：把搜索工具名称放进 URL（推荐——保持请求体与 Perplexity 兼容）**

```bash showLineNumbers title="cURL Request"
curl http://0.0.0.0:4000/v1/search/perplexity-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments 2024",
    "max_results": 5,
    "search_domain_filter": ["arxiv.org", "nature.com"],
    "country": "US"
  }'
```

**方式 2：把搜索工具名称放进请求体**

```bash showLineNumbers title="cURL Request with search_tool_name in body"
curl http://0.0.0.0:4000/v1/search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "search_tool_name": "perplexity-search",
    "query": "latest AI developments 2024",
    "max_results": 5
  }'
```

### 负载均衡

给多个搜索工具配置同一个 `search_tool_name`，即可在它们之间做负载均衡。每个请求会随机挑选其中一个匹配的工具。`router_settings.routing_strategy` 对搜索工具不生效，因此 `least-busy`、`latency-based-routing` 这类策略无法影响由哪个提供商来处理某次搜索请求

```yaml showLineNumbers title="config.yaml with load balancing"
search_tools:
  - search_tool_name: my-search
    litellm_params:
      search_provider: perplexity
      api_key: os.environ/PERPLEXITYAI_API_KEY
  
  - search_tool_name: my-search
    litellm_params:
      search_provider: tavily
      api_key: os.environ/TAVILY_API_KEY
  
  - search_tool_name: my-search
    litellm_params:
      search_provider: exa_ai
      api_key: os.environ/EXA_API_KEY

  - search_tool_name: my-search
    litellm_params:
      search_provider: brave
      api_key: os.environ/BRAVE_API_KEY
```

在负载均衡下测试：

```bash
curl http://0.0.0.0:4000/v1/search/my-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "AI developments",
    "max_results": 10
  }'
```

### 按查询自定义定价 {#custom-per-query-pricing}

在搜索工具的 `litellm_params` 下设置 `input_cost_per_query`，即可为每次搜索查询收取你自己的价格。LiteLLM 对该工具会改用这个价格而不是成本表价格，因此 `x-litellm-response-cost` 与花费日志会反映你实际支付的费率。它对所有搜索提供商都生效；未设置的工具则继续使用该提供商的成本表价格。

```yaml showLineNumbers title="config.yaml with a custom price"
search_tools:
  - search_tool_name: exa-search
    litellm_params:
      search_provider: exa_ai
      api_key: os.environ/EXA_API_KEY
      input_cost_per_query: 0.05
```

一个包含多条查询的请求会按每条查询计费一次。`0` 仍表示免费工具，不会被当作未设置。

在管理界面（Admin UI）中打开 **Search Tools**，在新增或编辑搜索工具时设置 **Cost per Query (USD)**。工具详情页会显示已配置的价格（未设置时显示 `Provider default`）。编辑时清空该字段即移除自定义价格，工具恢复使用成本表。

### 限制搜索工具访问 {#restrict-search-tool-access}

在密钥或团队上设置 `object_permission` 下的 `search_tools`，即可限定它可以调用哪些搜索工具。该允许清单作用于 `/search`、`/v1/search`、`/search/{search_tool_name}`、网页搜索拦截、搜索工具之间的路由器回退，以及 `/search_tools/list`

```bash showLineNumbers title="Grant a team one search tool"
curl http://0.0.0.0:4000/team/new \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "team_alias": "research",
    "object_permission": {"search_tools": ["tavily-search"]}
  }'
```

默认情况下，`search_tools` 为空或缺失时表示允许所有搜索工具。要让每个搜索工具都需要显式授权，请开启 `search_tool_deny_by_default`：

```yaml showLineNumbers title="config.yaml"
general_settings:
  search_tool_deny_by_default: true
```

该设置默认为 `false`。开启后，请求所指向的搜索工具必须出现在请求最终解析到的每个身份的 `object_permission.search_tools` 中

| 调用方 | 所需授权 |
|---|---|
| 不属于任何团队的虚拟密钥 | 该密钥 |
| 属于某个团队的虚拟密钥 | 该密钥及其团队 |
| 不带虚拟密钥的团队成员（JWT 或 `lite login` 会话） | 请求解析到的那个团队 |
| 既无虚拟密钥也无团队的用户 | 该用户 |

缺失的权限记录、`null` 列表与空列表都不授予任何权限。用户的个人授权只在请求既无虚拟密钥也无团队时才生效，因此它既不会放大也不会收窄密钥或团队请求。如果密钥指定了一个无法加载的团队，请求会被拒绝，而不是被当作"不带团队的密钥"。被拒绝的请求会在调用任何搜索提供商之前返回 `403`，并附带 `key_search_tool_access_denied`、`team_search_tool_access_denied` 或 `user_search_tool_access_denied`；`/search_tools/list` 也只返回调用方有权调用的工具

对于团队密钥，请在两个对象上都授予该工具：

```bash showLineNumbers title="Team and key both grant the search tool"
curl -X POST 'http://localhost:4000/team/new' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"team_alias": "research", "object_permission": {"search_tools": ["tavily-search"]}}'

curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"team_id": "<team_id from above>", "object_permission": {"search_tools": ["tavily-search"]}}'
```

主密钥与仪表板登录会话不受此限制。代理管理员用其自己的虚拟密钥调用时，与其他密钥一样受限制。没有注册任何搜索工具的网页搜索拦截，对每个受限调用方都不再回退到默认提供商，因为不存在任何可供授权清单列出的工具名称。已有列表为空的密钥与团队，在该设置开启后会立即失去搜索权限

把该开关改回 `false` 即可恢复原有行为，也就是空列表或未设置列表表示不限制。非空的 `search_tools` 列表若未包含请求所指向的工具，仍然会被拒绝

## **请求/响应格式** {#response-format}

:::info

LiteLLM 遵循 **Perplexity Search API 规范**。

完整细节见 [Perplexity 官方搜索文档](https://docs.perplexity.ai/api-reference/search-post)。

:::

### 请求示例

```json showLineNumbers title="Search Request"
{
  "query": "latest AI developments 2024",
  "max_results": 10,
  "search_domain_filter": ["arxiv.org", "nature.com"],
  "country": "US",
  "max_tokens_per_page": 1024
}
```

### 请求参数

| 参数 | 类型 | 是否必填 | 描述 |
|-----------|------|----------|-------------|
| `query` | string or array | 是 | 搜索查询。可以是单个字符串，也可以是字符串数组 |
| `search_provider` | string | 是（SDK） | 要使用的搜索提供商：`"perplexity"`、`"tavily"`、`"parallel_ai"`、`"exa_ai"`、`"brave"`、`"google_pse"`、`"dataforseo"`、`"firecrawl"`、`"searxng"`、`"linkup"`、`"duckduckgo"`、`"searchapi"`、`"serper"`、`"you_com"`、`"apiserpent"`、`"agentcore"`、`"bing_grounding"`、`"deepseek"` 或 `"seltz"` |
| `search_tool_name` | string | 是（代理） | 在 `config.yaml` 中配置的搜索工具名称 |
| `max_results` | integer | 否 | 返回结果的最大数量（1-20）。默认：10 |
| `search_domain_filter` | array | 否 | 用于过滤结果的域名列表（最多 20 个域名） |
| `max_tokens_per_page` | integer | 否 | 每页可处理的最大 Token 数。默认：1024 |
| `country` | string | 否 | 国家/地区代码过滤（例如 `"US"`、`"GB"`、`"DE"`） |

**查询格式示例：**

```python
# Single query
query = "AI developments"

# Multiple queries
query = ["AI developments", "machine learning trends"]
```

### 响应格式

响应遵循 Perplexity 的搜索格式，结构如下：

```json showLineNumbers title="Search Response"
{
  "object": "search",
  "results": [
    {
      "title": "Latest Advances in Artificial Intelligence",
      "url": "https://arxiv.org/paper/example",
      "snippet": "This paper discusses recent developments in AI...",
      "date": "2024-01-15"
    },
    {
      "title": "Machine Learning Breakthroughs",
      "url": "https://nature.com/articles/ml-breakthrough",
      "snippet": "Researchers have achieved new milestones...",
      "date": "2024-01-10"
    }
  ]
}
```

#### 响应字段

| 字段 | 类型 | 描述 |
|-------|------|-------------|
| `object` | string | 搜索响应中固定为 `"search"` |
| `results` | array | 搜索结果列表 |
| `results[].title` | string | 搜索结果的标题 |
| `results[].url` | string | 搜索结果的 URL |
| `results[].snippet` | string | 结果中的文本摘要 |
| `results[].date` | string | 可选的发布日期或最后更新日期 |
| `results[].raw_content` | string or null | 可选。来自 Tavily 等提供商的完整页面内容 |
| `results[].score` | number | 可选。提供商给出的相关性评分 |
| `results[].favicon` | string or null | 可选。提供商的 favicon URL |
| `provider_metadata` | object | 可选。提供商特有的响应字段，例如 Tavily 的答案、图片与请求 ID |

提供商特有字段取决于上游返回了什么。完整页面内容与响应元数据信封见 [Tavily 的响应示例](./tavily.md#response)。

## **支持的提供商**

| 提供商 | 环境变量 | `search_provider` 取值 |
|----------|---------------------|------------------------|
| Perplexity AI | `PERPLEXITYAI_API_KEY` | `perplexity` |
| Tavily | `TAVILY_API_KEY` | `tavily` |
| Exa AI | `EXA_API_KEY` | `exa_ai` |
| Brave Search | `BRAVE_API_KEY` | `brave` |
| Parallel AI | `PARALLEL_AI_API_KEY` | `parallel_ai` |
| Google PSE | `GOOGLE_PSE_API_KEY`、`GOOGLE_PSE_ENGINE_ID` | `google_pse` |
| DataForSEO | `DATAFORSEO_LOGIN`、`DATAFORSEO_PASSWORD` | `dataforseo` |
| Firecrawl | `FIRECRAWL_API_KEY` | `firecrawl` |
| SearXNG | `SEARXNG_API_BASE`（必填） | `searxng` |
| Linkup | `LINKUP_API_KEY` | `linkup` |
| Serper | `SERPER_API_KEY` | `serper` |
| DuckDuckGo | `DUCKDUCKGO_API_BASE` | `duckduckgo` |
| SearchAPI.io | `SEARCHAPI_API_KEY` | `searchapi` |
| You.com | `YOUCOM_API_KEY` *（可选——不填则使用免密钥的免费层）* | `you_com` |
| APISerpent | `APISERPENT_API_KEY` | `apiserpent` |
| Bedrock AgentCore | `AGENTCORE_GATEWAY_URL`（必填）、AWS 凭证或 `AGENTCORE_GATEWAY_TOKEN` | `agentcore` |
| Nimble | `NIMBLE_API_KEY` | `nimble` |
| Grounding with Bing（Microsoft Foundry） | `BING_GROUNDING_PROJECT_ENDPOINT`、`BING_GROUNDING_MODEL`（必填）、`api_key` 或 `BING_GROUNDING_TOKEN` 或 azure-identity | `bing_grounding` |
| Seltz | `SELTZ_API_KEY` | `seltz` |

详细的配置步骤与各提供商特有的参数，见各提供商的专属文档。
