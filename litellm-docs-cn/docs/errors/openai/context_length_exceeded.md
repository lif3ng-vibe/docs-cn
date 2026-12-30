---
title: "解决 OpenAI 400 context_length_exceeded 错误"
description: "在 LiteLLM 中用 context_window_fallbacks 回退到更大上下文模型以及自动截断提示词，处理 OpenAI context_length_exceeded（HTTP 400）。"
sidebar_label: "context_length_exceeded (400)"
slug: /errors/openai/context-length-exceeded
keywords:
  [
    openai context_length_exceeded,
    maximum context length error,
    litellm context_window_fallbacks,
    litellm ContextWindowExceededError,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# OpenAI `context_length_exceeded` (400)

当提示词 token、工具定义与请求的 `max_tokens`（或 `max_completion_tokens`）加总超出模型的最大上下文窗口时，OpenAI 会返回 HTTP `400` 与 `context_length_exceeded`。

## 错误负载

```json
{
  "error": {
    "message": "litellm.ContextWindowExceededError: ContextWindowExceededError: OpenAIException - This model's maximum context length is 128000 tokens. However, your messages resulted in 142310 tokens.",
    "type": "invalid_request_error",
    "param": "messages",
    "code": "context_length_exceeded"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会识别 OpenAI 返回的上下文窗口错误字符串，并抛出 `litellm.ContextWindowExceededError`（`litellm.BadRequestError` 与 `openai.BadRequestError` 的子类）。

由于它是一个专门的异常类，LiteLLM 路由器会先让 `ContextWindowExceededError` 走 `context_window_fallbacks`，再走通用的 `fallbacks`，因此超长请求会直接故障转移到上下文窗口更大的模型，而不会在同一个过小的模型上反复重试。

## 修复：用 `context_window_fallbacks` 路由超长提示词

配置 `context_window_fallbacks`，把超长提示词送到上下文更大的部署（例如 Gemini，或上下文更大的 OpenAI/Anthropic 模型）。同时设置 `enable_pre_call_checks: true`，路由器还能在发起上游调用之前，跳过那些配置的 `max_input_tokens` 小于本次提示词的部署。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: openai-default
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: long-context-model
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: us-central1

router_settings:
  enable_pre_call_checks: true
  context_window_fallbacks:
    - openai-default:
        - long-context-model
```

</TabItem>
<TabItem value="sdk" label="Python SDK（Router）">

```python showLineNumbers
import os
import litellm
from litellm import Router

router = Router(
    model_list=[
        {
            "model_name": "openai-default",
            "litellm_params": {
                "model": "openai/{{openai_small}}",
                "api_key": os.environ["OPENAI_API_KEY"],
            },
        },
        {
            "model_name": "long-context-model",
            "litellm_params": {
                "model": "vertex_ai/{{gemini_pro}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "us-central1",
            },
        },
    ],
    enable_pre_call_checks=True,
    context_window_fallbacks=[{"openai-default": ["long-context-model"]}],
)

try:
    response = router.completion(
        model="openai-default",
        messages=[{"role": "user", "content": "Review this large repository dump."}],
    )
except litellm.ContextWindowExceededError as e:
    print(f"Prompt exceeded both primary and fallback context windows: {e.message}")
```

</TabItem>
</Tabs>

你也可以在调用模型之前，用 `litellm.token_counter(model="{{openai_small}}", messages=messages)` 检查提示词 token 数，从而在客户端裁剪对话历史，或把较早的消息做成摘要。

## 相关指南

- [回退机制：上下文窗口回退](/docs/proxy/reliability)
- [OpenAI 提供商文档](/docs/providers/openai)
- [异常映射](/docs/exception_mapping)
