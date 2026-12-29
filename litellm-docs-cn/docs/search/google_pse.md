---
title: "LiteLLM 接入 Google Programmable Search Engine API"
sidebar_label: "Google Programmable Search Engine（PSE）"
description: "在 LiteLLM 中加入 Google Programmable Search：在 Python SDK 调用 search()，或在 AI 网关调用 /v1/search，支持日期、语言与文件类型过滤。"
---

# Google Programmable Search Engine（PSE）

[Google Programmable Search Engine](https://programmablesearchengine.google.com/) 面向整个 Web 或仅你选定的站点返回 Google 搜索结果；LiteLLM 通过 Python SDK 里的一次 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 密钥：** [Google Cloud Console](https://console.cloud.google.com/apis/credentials)  
**创建搜索引擎：** [Programmable Search Engine](https://programmablesearchengine.google.com/)

## 配置

1. 前往 [Google Developers Programmable Search Engine](https://programmablesearchengine.google.com/)，登录或创建账号
2. 在控制面板中点击 **Add** 按钮
3. 输入搜索引擎名称并配置属性：
   - 选择要搜索的站点（整个 Web 或特定站点）
   - 设置语言与其他偏好
   - 完成人机验证
4. 点击 **Create** 按钮
5. 创建完成后，你会看到：
   - **Search engine ID (cx)** - 复制它，用作 `GOOGLE_PSE_ENGINE_ID`
   - 获取 API 密钥的说明
6. 生成 API 密钥：
   - 前往 [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
   - 新建一个 API 密钥，或使用已有的
   - 为你的项目启用 **Custom Search API**
   - 复制该 API 密钥，用作 `GOOGLE_PSE_API_KEY`

## LiteLLM Python SDK

```python showLineNumbers title="Google PSE Search"
import os
from litellm import search

os.environ["GOOGLE_PSE_API_KEY"] = "AIza..."
os.environ["GOOGLE_PSE_ENGINE_ID"] = "your-search-engine-id"

response = search(
    query="latest AI developments",
    search_provider="google_pse",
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
  - search_tool_name: google-search
    litellm_params:
      search_provider: google_pse
      api_key: os.environ/GOOGLE_PSE_API_KEY
```

搜索引擎 ID（`cx`）只会从代理进程的 `GOOGLE_PSE_ENGINE_ID` 环境变量读取，所以请在启动代理之前先导出它。搜索工具 `litellm_params` 中的 `search_engine_id` 键不会被当作 `cx` 使用

```bash
export GOOGLE_PSE_API_KEY="AIza..."
export GOOGLE_PSE_ENGINE_ID="your-search-engine-id"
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
    "max_results": 10
  }'
```

## 提供商特有参数

```python showLineNumbers title="Google PSE Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["GOOGLE_PSE_API_KEY"] = "AIza..."
os.environ["GOOGLE_PSE_ENGINE_ID"] = "your-search-engine-id"

response = search(
    query="latest AI research papers",
    search_provider="google_pse",
    max_results=10,
    search_domain_filter=["arxiv.org"],
    # Google PSE-specific parameters (use actual Google PSE API parameter names)
    dateRestrict="m6",               # 'm6' = last 6 months, 'd7' = last 7 days
    lr="lang_en",                    # Language restriction (e.g., 'lang_en', 'lang_es')
    safe="active",                   # Search safety level ('active' or 'off')
    exactTerms="machine learning",   # Phrase that all documents must contain
    fileType="pdf"                   # File type to restrict results to
)
```
