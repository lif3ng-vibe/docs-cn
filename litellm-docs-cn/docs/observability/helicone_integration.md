---
title: "Helicone 记录 LiteLLM AI 网关日志"
sidebar_label: "Helicone"
description: "以提供商或回调的方式，把 LiteLLM 请求从 Python SDK 或 AI 网关记录到 Helicone，支持会话追踪以及重试与回退选项。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Helicone

:::tip

本页面由社区维护。如果你遇到 bug，请提一个 issue：
https://github.com/BerriAI/litellm

:::

[Helicone](https://helicone.ai/) 是一个开源可观测性平台，为你提供对用量、花费、延迟等关键指标的洞察。

## 快速开始

<Tabs>
<TabItem value="sdk" label="Python SDK">

只需 1 行代码，即可通过 Helicone 立即记录**横跨所有提供商**的响应：

```python
import os
from litellm import completion

## Set env variables
os.environ["HELICONE_API_KEY"] = "your-helicone-key"

# OpenAI call
response = completion(
    model="helicone/{{openai_small}}",
    messages=[{"role": "user", "content": "Hi 👋 - I'm OpenAI"}],
)

print(response)
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy">

在 LiteLLM 代理配置中添加 Helicone：

```yaml title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

# Add Helicone callback
litellm_settings:
  success_callback: ["helicone"]

# Set Helicone API key
environment_variables:
  HELICONE_API_KEY: "your-helicone-key"
```

启动代理：
```bash
litellm --config config.yaml
```

</TabItem>
</Tabs>

## 集成方式

把 Helicone 与 LiteLLM 集成主要有两种方式：

1. **作为提供商**：用 Helicone 记录[所有受支持模型](../providers/helicone)的请求
2. **回调方式**：在使用任意提供商的同时把日志记录到 Helicone

### 受支持的 LLM 提供商

Helicone 可以记录横跨[所有主流 LLM 提供商](https://helicone.ai/models)的请求，包括：

- OpenAI
- Azure
- Anthropic
- Gemini
- Groq
- Cohere
- Replicate
- 以及更多

## 方式 1：将 Helicone 用作提供商

Helicone 的 AI 网关提供[高级功能](https://docs.helicone.ai)，例如缓存、速率限制、LLM 安全等。

<Tabs>
  <TabItem value="sdk" label="Python SDK">

  将 Helicone 设为你的 base URL，并传入认证请求头：

  ```python
  import os
  import litellm
  from litellm import completion

  os.environ["HELICONE_API_KEY"] = ""  # your Helicone API key

  messages = [{"content": "What is the capital of France?", "role": "user"}]

  # Helicone call - routes through Helicone gateway to any model
  response = completion(
      model="helicone/{{openai_small}}", # or any 100+ models
      messages=messages
  )

  print(response)
  ```

  ### 高级用法

  你可以使用 Helicone 请求头为请求附加自定义元数据与属性。以下是一些示例：

  ```python
  litellm.metadata = {
      "Helicone-User-Id": "user-abc",  # Specify the user making the request
      "Helicone-Property-App": "web",  # Custom property to add additional information
      "Helicone-Property-Custom": "any-value",  # Add any custom property
      "Helicone-Prompt-Id": "prompt-supreme-court",  # Assign an ID to associate this prompt with future versions
      "Helicone-Cache-Enabled": "true",  # Enable caching of responses
      "Cache-Control": "max-age=3600",  # Set cache limit to 1 hour
      "Helicone-RateLimit-Policy": "10;w=60;s=user",  # Set rate limit policy
      "Helicone-Retry-Enabled": "true",  # Enable retry mechanism
      "helicone-retry-num": "3",  # Set number of retries
      "helicone-retry-factor": "2",  # Set exponential backoff factor
      "Helicone-Model-Override": "{{openai_small}}",  # Override the model used for cost calculation
      "Helicone-Session-Id": "session-abc-123",  # Set session ID for tracking
      "Helicone-Session-Path": "parent-trace/child-trace",  # Set session path for hierarchical tracking
      "Helicone-Omit-Response": "false",  # Include response in logging (default behavior)
      "Helicone-Omit-Request": "false",  # Include request in logging (default behavior)
      "Helicone-LLM-Security-Enabled": "true",  # Enable LLM security features
      "Helicone-Moderations-Enabled": "true",  # Enable content moderation
  }
  ```

  ### 缓存与速率限制

  启用缓存并配置速率限制策略：

  ```python
  litellm.metadata = {
      "Helicone-Cache-Enabled": "true",  # Enable caching of responses
      "Cache-Control": "max-age=3600",  # Set cache limit to 1 hour
      "Helicone-RateLimit-Policy": "100;w=3600;s=user",  # Set rate limit policy
  }
  ```

  </TabItem>
</Tabs>

## 方式 2：使用回调

在使用任意 LLM 提供商的同时，直接把请求记录到 Helicone。

<Tabs>
  <TabItem value="sdk" label="Python SDK">

  ```python
  import os
  import litellm
  from litellm import completion

  ## Set env variables
  os.environ["HELICONE_API_KEY"] = "your-helicone-key"
  os.environ["OPENAI_API_KEY"] = "your-openai-key"
  # os.environ["HELICONE_API_BASE"] = "" # [OPTIONAL] defaults to `https://api.helicone.ai`

  # Set callbacks
  litellm.success_callback = ["helicone"]

  # OpenAI call
  response = completion(
      model="{{openai_large}}",
      messages=[{"role": "user", "content": "Hi 👋 - I'm OpenAI"}],
  )

  print(response)
  ```

  </TabItem>
  <TabItem value="proxy" label="LiteLLM Proxy">

  ```yaml title="config.yaml"
  model_list:
    - model_name: {{openai_large}}
      litellm_params:
        model: {{openai_large}}
        api_key: os.environ/OPENAI_API_KEY
    - model_name: {{anthropic}}
      litellm_params:
        model: anthropic/{{anthropic}}
        api_key: os.environ/ANTHROPIC_API_KEY

  # Add Helicone logging
  litellm_settings:
    success_callback: ["helicone"]

  # Environment variables
  environment_variables:
    HELICONE_API_KEY: "your-helicone-key"
    OPENAI_API_KEY: "your-openai-key"
    ANTHROPIC_API_KEY: "your-anthropic-key"
  ```

  启动代理：
  ```bash
  litellm --config config.yaml
  ```

  向你的代理发起请求：
  ```python
  import openai

  client = openai.OpenAI(
      api_key="anything",  # proxy doesn't require real API key
      base_url="http://localhost:4000"
  )

  response = client.chat.completions.create(
      model="{{openai_large}}",  # This gets logged to Helicone
      messages=[{"role": "user", "content": "Hello!"}]
  )
  ```

  </TabItem>
</Tabs>

## 会话追踪与追踪链路

使用会话 ID 与路径追踪多步骤、智能体式的 LLM 交互：

<Tabs>
  <TabItem value="sdk" label="Python SDK">

  ```python
  import os
  import litellm
  from litellm import completion

  os.environ["HELICONE_API_KEY"] = ""  # your Helicone API key

  messages = [{"content": "What is the capital of France?", "role": "user"}]

  response = completion(
      model="helicone/{{openai_large}}",
      messages=messages,
      metadata={
          "Helicone-Session-Id": "session-abc-123",
          "Helicone-Session-Path": "parent-trace/child-trace",
      }
  )

  print(response)
  ```

  </TabItem>
  <TabItem value="proxy" label="LiteLLM Proxy">

  ```python
  import openai

  client = openai.OpenAI(
      api_key="anything",
      base_url="http://localhost:4000"
  )

  # First request in session
  response1 = client.chat.completions.create(
      model="{{openai_large}}",
      messages=[{"role": "user", "content": "Hello"}],
      extra_headers={
          "Helicone-Session-Id": "session-abc-123",
          "Helicone-Session-Path": "conversation/greeting"
      }
  )

  # Follow-up request in same session
  response2 = client.chat.completions.create(
      model="{{openai_large}}",
      messages=[{"role": "user", "content": "Tell me more"}],
      extra_headers={
          "Helicone-Session-Id": "session-abc-123",
          "Helicone-Session-Path": "conversation/follow-up"
      }
  )
  ```

  </TabItem>
</Tabs>

- `Helicone-Session-Id`：会话的唯一标识符，用于把相关请求归为一组
- `Helicone-Session-Path`：表示父子追踪层级的层级路径（例如 "parent/child"）

## 重试与回退机制

<Tabs>
  <TabItem value="sdk" label="Python SDK">

  ```python
  import litellm

  litellm.api_base = "https://ai-gateway.helicone.ai/"
  litellm.metadata = {
      "Helicone-Retry-Enabled": "true",
      "helicone-retry-num": "3",
      "helicone-retry-factor": "2",
  }

  response = litellm.completion(
      model="helicone/{{openai_small}}/openai,{{anthropic}}/anthropic", # Try OpenAI first, then fallback to Anthropic, then continue with other models
      messages=[{"role": "user", "content": "Hello"}]
  )
  ```

  </TabItem>
  <TabItem value="proxy" label="LiteLLM Proxy">

  ```yaml title="config.yaml"
  model_list:
    - model_name: {{openai_large}}
      litellm_params:
        model: {{openai_large}}
        api_key: os.environ/OPENAI_API_KEY
        api_base: "https://oai.hconeai.com/v1"

  default_litellm_params:
    headers:
      Helicone-Auth: "Bearer ${HELICONE_API_KEY}"
      Helicone-Retry-Enabled: "true"
      helicone-retry-num: "3"
      helicone-retry-factor: "2"
      Helicone-Fallbacks: '["{{openai_small}}", "{{openai_large}}"]'

  environment_variables:
    HELICONE_API_KEY: "your-helicone-key"
    OPENAI_API_KEY: "your-openai-key"
  ```

  </TabItem>
</Tabs>

> **受支持的请求头** - 关于 Helicone 受支持请求头及其说明的完整列表，请参阅 [Helicone 文档](https://docs.helicone.ai/features/advanced-usage/custom-properties)。
> 借助这些请求头与元数据选项，你可以更细致地查看 LLM 用量、优化性能，并借助 Helicone 与 LiteLLM 更好地管理你的 AI 工作流。
