---
title: "LiteLLM 的 SearXNG 搜索 API：自托管"
sidebar_label: "SearXNG Search"
description: "把 SearXNG 元搜索接入 LiteLLM：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，可自托管或使用公共实例，并按类别搜索。"
---

# SearXNG 搜索

[SearXNG](https://github.com/searxng/searxng) 是一个开源元搜索引擎，你可以自托管，也可以通过公共实例使用；LiteLLM 通过 Python SDK 中的一个 `search()` 调用与 AI 网关上的 `/v1/search` 端点将其暴露出来。

**开源项目：** [https://github.com/searxng/searxng](https://github.com/searxng/searxng)

**公共实例：** [https://searx.space/](https://searx.space/)

## 概览

SearXNG 是一个免费的开源元搜索引擎，它聚合来自多个搜索引擎的结果，同时保护用户隐私。它既可以自托管，也可以通过公共实例使用。

**注意：** SearXNG 每页返回固定数量的结果（默认约 20 条），不支持通过 API 限制结果数。SearXNG 不直接支持 `max_results` 参数。

## LiteLLM Python SDK

```python showLineNumbers title="SearXNG Search"
import os
from litellm import search

# Set your SearXNG instance URL (REQUIRED)
os.environ["SEARXNG_API_BASE"] = "https://serxng-deployment-production.up.railway.app"

response = search(
    query="latest AI developments",
    search_provider="searxng",
    max_results=10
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
  - search_tool_name: searxng-search
    litellm_params:
      search_provider: searxng
      api_base: https://serxng-deployment-production.up.railway.app
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/searxng-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 10
  }'
```

## 提供商特有参数

```python showLineNumbers title="SearXNG Search with Provider-specific Parameters"
import os
from litellm import search

# REQUIRED: Set your SearXNG instance URL
os.environ["SEARXNG_API_BASE"] = "https://serxng-deployment-production.up.railway.app"

response = search(
    query="machine learning research",
    search_provider="searxng",
    max_results=10,
    # SearXNG-specific parameters
    categories="general,science",      # Comma-separated categories
    engines="google,duckduckgo,bing",  # Comma-separated engines
    language="en",                      # Language code
    pageno=1,                           # Page number
    time_range="month"                  # Time filter: day, month, year
)
```

## 功能特性

SearXNG 提供强大的元搜索能力：

### 多搜索引擎
同时聚合来自多个搜索引擎的结果：
- Google、DuckDuckGo、Bing、Brave
- Wikipedia、Startpage
- 以及更多

### 类别
在特定类别中搜索：
- `general` - 一般网页搜索
- `science` - 科学文章与论文
- `images` - 图片搜索
- `news` - 新闻文章
- `videos` - 视频内容
- `music` - 音乐与音频
- `files` - 文件搜索
- `it` - IT 与技术
- `map` - 地图与位置

### 按时间过滤
按时间区间过滤结果：
- `day` - 过去一天
- `month` - 过去一个月
- `year` - 过去一年

### 注重隐私
- 不追踪用户
- 不需要 Cookie
- 不做画像
- 没有广告

### 语言支持
通过 `language` 参数支持 60 多种语言。

## 自托管

SearXNG 可以自托管，以获得完全的控制权。

### 快速部署

使用我们预先配置好的部署仓库即可轻松上手：

**[Fork 并部署：github.com/BerriAI/serxng-deployment](https://github.com/BerriAI/serxng-deployment)**

该仓库包含：
- Docker 与 Docker Compose 配置
- 已预配置的 JSON API 格式
- 开箱即用

### 手动安装

详细的配置步骤见 [SearXNG 官方安装说明](https://docs.searxng.org/admin/installation.html)。

**重要：** 安装 SearXNG 时，默认唯一启用的输出格式是 HTML。你必须启用 JSON 格式才能使用 API。

把下面内容加入你的 `settings.yml` 文件：

```yaml
search:
  formats:
    - html
    - json
```

然后重启 SearXNG：

```bash
# Using Docker
docker run -d -p 8080:8080 \
  -v $(pwd)/settings.yml:/etc/searxng/settings.yml:ro \
  -e SEARXNG_BASE_URL=http://localhost:8080 \
  searxng/searxng

# Then configure LiteLLM to use your instance
export SEARXNG_API_BASE=http://localhost:8080
```

## 配置

### 设置 API Base URL（必填）

你**必须**通过环境变量或在搜索调用中指定一个 SearXNG 实例 URL：

```python
# Option 1: Environment variable (Recommended)
import os
os.environ["SEARXNG_API_BASE"] = "https://your-instance.com"

response = search(
    query="AI developments",
    search_provider="searxng"
)

# Option 2: Pass directly in search call
response = search(
    query="AI developments",
    search_provider="searxng",
    api_base="https://your-instance.com"
)
```

**注意：** 没有默认实例 URL。你必须选择一个[公共实例](https://searx.space/)，或者自托管你自己的实例。

### 可选认证

某些 SearXNG 实例可能要求认证：

```python
import os

# Set API key if required
os.environ["SEARXNG_API_KEY"] = "your-api-key"

response = search(
    query="AI developments",
    search_provider="searxng"
)
```

## 成本

SearXNG 完全免费：
- **开源** - 无许可费用
- **自托管** - 只有基础设施成本
- **公共实例** - 通常免费，请查看各实例的策略

## 高级用法

### 自定义引擎选择

```python
response = search(
    query="Python tutorials",
    search_provider="searxng",
    engines="stackoverflow,github,reddit",  # Only search these engines
    categories="it"
)
```

### 多类别搜索

```python
response = search(
    query="climate change",
    search_provider="searxng",
    categories="general,science,news",  # Search multiple categories
    time_range="month"
)
```

### 分页

```python
# Get page 1
page1 = search(
    query="AI research",
    search_provider="searxng",
    pageno=1
)

# Get page 2
page2 = search(
    query="AI research",
    search_provider="searxng",
    pageno=2
)
```

## 响应格式

SearXNG 返回的结果采用标准的 LiteLLM 搜索格式：

```json
{
  "object": "search",
  "results": [
    {
      "title": "Example Result",
      "url": "https://example.com",
      "snippet": "This is the content snippet from the search result...",
      "date": "2024-01-15",
      "last_updated": null
    }
  ]
}
```

## 故障排查

### 先直接测试你的实例

如果使用 searxng 搜索提供商的 LiteLLM 不工作，先用 curl 直接测试你的 SearXNG 实例：

```bash
# Test if JSON API is working
curl -s "https://your-searxng-instance.com/search?q=test&format=json" | head -50

# Example with specific instance
curl -s "https://serxng-deployment-production.up.railway.app/search?q=test&format=json" | head -50
```

**预期响应**：包含搜索结果的 JSON  
**如果返回 HTML**：说明该实例的 `settings.yml` 没有启用 JSON 格式

### 没有结果

如果你拿不到任何结果：

1. **换用其他引擎**：指定 `engines` 参数
2. **放宽类别**：使用多个类别
3. **调整语言**：设置合适的 `language` 参数

### JSON 格式未启用

如果你拿到的是 HTML 而不是 JSON：

1. **用 curl 测试**：用上面的 curl 命令验证 JSON 输出
2. **自托管你自己的实例**：使用[我们的部署仓库](https://github.com/BerriAI/serxng-deployment)，JSON 已预先配置好
3. **检查实例配置**：并非所有公共实例都启用了 JSON
4. **手动启用 JSON**：在 `settings.yml` 中加入：
   ```yaml
   search:
     formats:
       - html
       - json
   ```
