---
title: "PostHog 记录 LiteLLM AI 网关日志"
sidebar_label: "PostHog"
description: "把 LiteLLM 的补全、嵌入与错误事件从 Python SDK 或 AI 网关发送到 PostHog，支持按团队记录日志与自定义实例。"
---

# PostHog

## 什么是 PostHog？

PostHog 是一个开源的产品分析平台，帮助你追踪并分析用户如何与你的产品互动。对于 LLM 应用，PostHog 提供专门的 AI 功能来追踪模型用量、性能，以及用户与你的 AI 功能之间的交互。

## 与 LiteLLM 代理（LLM 网关）搭配使用

**第 1 步**：创建一个 `config.yaml` 文件并设置 `litellm_settings`：`success_callback`

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: {{openai_small}}

litellm_settings:
  success_callback: ["posthog"]
  failure_callback: ["posthog"]
```

**第 2 步**：设置必需的环境变量

```shell
export POSTHOG_API_KEY="your-posthog-api-key"
# Optional, defaults to https://app.posthog.com
export POSTHOG_API_URL="https://app.posthog.com" # optional
```

**第 3 步**：启动代理，发一个测试请求

启动代理

```shell
litellm --config config.yaml --debug
```

测试请求

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "{{openai_small}}",
    "messages": [
        {
        "role": "user",
        "content": "what llm are you"
        }
    ],
    "metadata": {
        "user_id": "user-123",
        "custom_field": "custom_value"
    }
}'
```

### 按团队记录日志

使用团队回调设置为每个团队配置不同的 PostHog 凭据：

```bash
curl -X POST 'http://localhost:4000/team/{team_id}/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "posthog",
    "callback_type": "success",
    "callback_vars": {
      "posthog_api_key": "ph_team_specific_key",
      "posthog_api_url": "https://custom.posthog.com"
    }
  }'
```

之后，来自该团队的所有请求都会被记录到它专属的 PostHog 项目。

## 与 LiteLLM Python SDK 搭配使用

### 快速开始

只需 2 行代码，即可用 PostHog 立刻把你的响应记录到**所有提供商**：

```python
litellm.success_callback = ["posthog"]
litellm.failure_callback = ["posthog"] # logs errors to posthog
```
```python
import litellm
import os

# from PostHog
os.environ["POSTHOG_API_KEY"] = ""
# Optional, defaults to https://app.posthog.com
os.environ["POSTHOG_API_URL"] = "" # optional

# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set posthog as a callback, litellm will send the data to posthog
litellm.success_callback = ["posthog"]

# openai call
response = litellm.completion(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "Hi - i'm openai"}
    ],
    metadata = {
        "user_id": "user-123", # set posthog user ID
    }
)
```

### 进阶用法

#### 设置用户 ID 与自定义元数据

在 `metadata` 中传入 `user_id`，把事件关联到 PostHog 中的具体用户：

**使用 LiteLLM Python SDK 时**：

```python
import litellm

litellm.success_callback = ["posthog"]

response = litellm.completion(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "Hello world"}
    ],
    metadata={
        "user_id": "user-123",  # Add user ID for PostHog tracking
        "custom_field": "custom_value"  # Add custom metadata
    }
)
```

**通过 OpenAI Python SDK 使用 LiteLLM 代理时**：

```python
import openai

client = openai.OpenAI(
    api_key="sk-<your-litellm-api-key>",  # Your LiteLLM Proxy API key
    base_url="http://0.0.0.0:4000"  # Your LiteLLM Proxy URL
)

response = client.chat.completions.create(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "Hello world"}
    ],
    extra_body={
        "metadata": {
            "user_id": "user-123",  # Add user ID for PostHog tracking
            "project_name": "my-project",  # Add custom metadata
            "environment": "production"
        }
    }
)
```

#### 按请求凭据

你可以按请求覆盖 PostHog 凭据：

```python
import litellm

litellm.success_callback = ["posthog"]

# Use custom PostHog credentials for this specific request
response = litellm.completion(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "Hello world"}
    ],
    posthog_api_key="ph_custom_project_key",
    posthog_api_url="https://custom.posthog.com"
)
```

在以下场景会很有用：
- 把不同团队/项目的日志记录到不同的 PostHog 实例
- staging 与生产使用不同的 PostHog 项目
- 按客户或租户路由日志

#### 对特定调用关闭日志

使用 `no-log` 标志可以阻止记录特定调用：

```python
import litellm

litellm.success_callback = ["posthog"]

response = litellm.completion(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "This won't be logged"}
    ],
    metadata={"no-log": True}
)
```

## 会记录哪些内容到 PostHog？

LiteLLM 记录到 PostHog 时，会捕获关于你 LLM 用量的详细信息：

### 补全调用
- **模型信息**：提供商、模型名、模型参数
- **用量指标**：输入 Token、输出 Token、总成本
- **性能**：延迟、补全耗时
- **内容**：输入消息、模型响应（遵循隐私设置）
- **元数据**：自定义字段、用户 ID、追踪信息

### 嵌入调用
- **模型信息**：提供商、模型名
- **用量指标**：输入 Token、总成本
- **性能**：延迟
- **内容**：输入文本（遵循隐私设置）
- **元数据**：自定义字段、用户 ID、追踪信息

### 错误
- **错误详情**：错误类型、错误消息、堆栈追踪
- **上下文**：引发错误的模型、提供商与输入
- **时间**：错误发生时间、请求时长

## 环境变量

| 变量 | 是否必填 | 说明 |
|----------|----------|-------------|
| `POSTHOG_API_KEY` | 是 | 你的 PostHog 项目 API 密钥 |
| `POSTHOG_API_URL` | 否 | PostHog API URL（默认为 https://app.posthog.com） |

## 故障排查

### 1. 缺少 API 密钥
```
Error: POSTHOG_API_KEY is not set
```

设置你的 PostHog API 密钥：
```python
import os
os.environ["POSTHOG_API_KEY"] = "your-api-key"
```

### 2. 自定义 PostHog 实例
如果你在使用自托管的 PostHog 实例：
```python
import os
os.environ["POSTHOG_API_URL"] = "https://your-posthog-instance.com"
```

### 3. 事件没有出现
- 检查你的 API 密钥是否正确
- 确认到 PostHog 的网络连通性
- 事件可能需要几分钟才会出现在 PostHog 仪表板中
