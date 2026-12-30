---
title: "配合 LiteLLM 使用 DataForSEO SERP API：配置指南"
sidebar_label: "DataForSEO 搜索"
description: "把 DataForSEO 结果接入 LiteLLM：在 Python SDK 中调用 search() 或在 AI 网关上调用 /v1/search，支持国家、语言、设备与深度选项。"
---

# DataForSEO 搜索

[DataForSEO](https://dataforseo.com/) 提供 SERP API，把搜索引擎结果页以结构化数据的形式返回；LiteLLM 通过 Python SDK 中的一个 `search()` 调用和 AI 网关上的 `/v1/search` 端点把它暴露出来。

**获取 API 访问权限：** [DataForSEO](https://dataforseo.com/)

## 配置

1. 前往 [DataForSEO](https://dataforseo.com/) 并创建一个账号
2. 进入你的账号仪表板
3. 生成 API 凭证：
   - 你会拿到一个 **login**（用户名）
   - 你会拿到一个 **password**（密码）
4. 设置你的环境变量：
   - `DATAFORSEO_LOGIN` - 你的 DataForSEO 登录名/用户名
   - `DATAFORSEO_PASSWORD` - 你的 DataForSEO 密码

## LiteLLM Python SDK

```python showLineNumbers title="DataForSEO Search"
import os
from litellm import search

os.environ["DATAFORSEO_LOGIN"] = "your-login"
os.environ["DATAFORSEO_PASSWORD"] = "your-password"

response = search(
    query="latest AI developments",
    search_provider="dataforseo",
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
  - search_tool_name: dataforseo-search
    litellm_params:
      search_provider: dataforseo
```

代理会从自身环境读取 `DATAFORSEO_LOGIN` 与 `DATAFORSEO_PASSWORD`，因此不需要 `api_key`。若要显式传入凭证，请把 `api_key` 设为单个 `login:password` 形式的字符串——可以直接写死，也可以取自一个环境变量，例如 `api_key: os.environ/DATAFORSEO_API_KEY`，其中 `DATAFORSEO_API_KEY=your-login:your-password`。用 `:` 连接的两个 `os.environ/` 引用不会被解析

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

### 3. 测试搜索端点

```bash showLineNumbers title="Test Request"
curl http://0.0.0.0:4000/v1/search/dataforseo-search \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "latest AI developments",
    "max_results": 10
  }'
```

## 提供商特有参数

```python showLineNumbers title="DataForSEO Search with Provider-specific Parameters"
import os
from litellm import search

os.environ["DATAFORSEO_LOGIN"] = "your-login"
os.environ["DATAFORSEO_PASSWORD"] = "your-password"

response = search(
    query="AI developments",
    search_provider="dataforseo",
    max_results=10,
    # DataForSEO-specific parameters
    country="United States",       # Country name for location_name
    language_code="en",            # Language code
    depth=20,                      # Number of results (max 700)
    device="desktop",              # Device type ('desktop', 'mobile', 'tablet')
    os="windows"                   # Operating system
)
```
