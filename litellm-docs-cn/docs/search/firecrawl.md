---
title: "LiteLLM 的 Firecrawl 搜索 API：搜索 + 抓取"
sidebar_label: "Firecrawl Search"
description: "把 Firecrawl 搜索接入 LiteLLM：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持网页、新闻与图片来源，并抓取页面内容。"
---

# Firecrawl 搜索

[Firecrawl](https://firecrawl.dev) 是一个网页搜索与抓取 API，可以返回每条结果的页面内容；LiteLLM 通过 Python SDK 中的一个 `search()` 调用与 AI 网关上的 `/v1/search` 端点将其暴露出来。

**获取 API 密钥：** [https://firecrawl.dev](https://firecrawl.dev)

## LiteLLM Python SDK

```python showLineNumbers title="Firecrawl Search"
import os
from litellm import search

os.environ["FIRECRAWL_API_KEY"] = "fc-..."

response = search(
    query="latest AI developments",
    search_provider="firecrawl",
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
  - search_tool_name: firecrawl-search
    litellm_params:
      search_provider: firecrawl
      api_key: os.environ/FIRECRAWL_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/firecrawl-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 提供商特有参数

```python showLineNumbers title="Firecrawl Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["FIRECRAWL_API_KEY"] = "fc-..."

response = search(
    query="machine learning research",
    search_provider="firecrawl",
    max_results=10,
    country="US",
    # Firecrawl-specific parameters
    sources=["web", "news"],         # Search multiple sources
    categories=[{"type": "github"}, {"type": "research"}],  # Filter by categories
    tbs="qdr:m",                     # Time-based search (past month)
    location="San Francisco,California,United States",  # Geo-targeting
    ignoreInvalidURLs=True,          # Exclude invalid URLs
    scrapeOptions={                  # Scraping options for results
        "formats": ["markdown"],
        "onlyMainContent": True,
        "removeBase64Images": True
    }
)
```

## 功能特性

Firecrawl 把网页搜索与强大的抓取能力结合在一起：

### 多来源
可以同时在多种来源中搜索：
- `web` - 网页搜索结果（默认）
- `images` - 图片搜索结果
- `news` - 带日期的新闻搜索结果

### 类别过滤
按特定类别过滤结果：
- `github` - 在 GitHub 仓库、代码、issue 与文档中搜索
- `research` - 搜索学术与研究网站（arXiv、Nature、IEEE、PubMed 等）
- `pdf` - 搜索 PDF 文件

### 按时间搜索
使用 `tbs` 参数按时间段过滤：
- `qdr:h` - 过去一小时
- `qdr:d` - 过去一天
- `qdr:w` - 过去一周
- `qdr:m` - 过去一个月
- `qdr:y` - 过去一年

### 内容抓取
当指定 `scrapeOptions` 时，Firecrawl 会自动抓取搜索结果的完整页面内容。默认情况下，LiteLLM 请求 markdown 格式且仅取主要内容。

### 地理定位
组合使用 `location` 与 `country` 参数可获得按地区定向的结果：
```python
response = search(
    query="restaurants",
    search_provider="firecrawl",
    country="DE",
    location="Berlin,Germany"
)
```

## 支持的查询运算符

Firecrawl 支持高级搜索运算符：

| 运算符     | 功能                                                      | 示例                            |
| ----------- | --------------------------------------------------------- | ------------------------------- |
| ""          | 非模糊匹配一段文本                                        | "Firecrawl"                     |
| \-          | 排除某些关键词                                            | \-bad, \-site:example.com       |
| site:       | 只返回来自指定网站的结果                                  | site:firecrawl.dev              |
| inurl:      | 只返回 URL 中包含某个词的结果                             | inurl:firecrawl                 |
| allinurl:   | 只返回 URL 中包含多个词的结果                             | allinurl:git firecrawl          |
| intitle:    | 只返回标题中包含某个词的结果                              | intitle:Firecrawl               |
| allintitle: | 只返回标题中包含多个词的结果                              | allintitle:firecrawl playground |
| related:    | 只返回与特定域名相关的结果                                | related:firecrawl.dev           |
