---
title: "LiteLLM 接入 DeepSeek 搜索 API：配置指南"
sidebar_label: "DeepSeek 搜索"
description: "使用 DEEPSEEK_API_KEY 为 LiteLLM 添加 DeepSeek 网页搜索：在 Python SDK 中调用 search()，或在 AI 网关上调用 /v1/search，返回完整页面内容。"
---
# DeepSeek 搜索

**获取 API 密钥：** [https://platform.deepseek.com](https://platform.deepseek.com)

DeepSeek 的搜索 API（`POST https://api.deepseek.com/v1/tools/search`）与 DeepSeek 对话模型使用同一个 `DEEPSEEK_API_KEY`。定价与限制见 [DeepSeek 搜索文档](https://api-docs.deepseek.com/guides/search/)。

## LiteLLM Python SDK

```python showLineNumbers title="DeepSeek Search"
import os
from litellm import search

os.environ["DEEPSEEK_API_KEY"] = "sk-..."

response = search(
    query="latest AI developments",
    search_provider="deepseek",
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
  - search_tool_name: deepseek-search
    litellm_params:
      search_provider: deepseek
      api_key: os.environ/DEEPSEEK_API_KEY
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/deepseek-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 5
  }'
```

## 参数映射

`max_results` 映射到 DeepSeek 的 `count`，并被限制在其 1 到 50 的取值范围内。`search_domain_filter` 会以 `site:` 运算符的形式附加到查询中（`site:github.com OR site:huggingface.co`）。`country` 和 `max_tokens_per_page` 在 DeepSeek 中没有对应参数，会被丢弃。

每条结果都带有标准的 `title`、`url`、`snippet` 和 `date`，并按返回情况附带 DeepSeek 的 `summary`、`content`、`rerank_score`、`site_name`、`site_icon` 和 `authority` 字段。

## 提供商特有参数

```python showLineNumbers title="DeepSeek Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["DEEPSEEK_API_KEY"] = "sk-..."

response = search(
    query="DeepSeek V4 release",
    search_provider="deepseek",
    max_results=5,
    # DeepSeek-specific parameters
    need_content=True,                       # Fill result.content with the page text
    ori_question="When was DeepSeek V4 released?",  # Original user question, used for reranking
    localization="en-US"                     # Preferred result language and region
)
```
