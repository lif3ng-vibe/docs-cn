---
title: "解决 LiteLLM 中的 Anthropic 400 invalid_request_error"
description: "解决 LiteLLM 中 Anthropic HTTP 400 invalid_request_error，包括 prompt is too long 上下文窗口报错、max_tokens 上限与不支持的参数。"
sidebar_label: "400 invalid_request_error"
slug: /errors/anthropic/invalid-request-error
keywords:
  [
    anthropic 400 invalid_request_error,
    anthropic prompt is too long,
    anthropic max_tokens error,
    litellm anthropic bad request,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Anthropic `400 invalid_request_error`

当请求超出模型的上下文窗口（`prompt is too long`）、把 `max_tokens` 设置得高于模型输出上限、发送了 Anthropic 不接受的参数，或违反了消息顺序规则（例如相邻消息角色相同、`tool_use` / `tool_result` 块不配对）时，Anthropic 会返回带 `invalid_request_error` 的 HTTP `400`。

## 错误负载

```json
{
  "error": {
    "message": "litellm.ContextWindowExceededError: AnthropicError - {\"type\":\"error\",\"error\":{\"type\":\"invalid_request_error\",\"message\":\"prompt is too long: 215400 tokens > 200000 maximum\"}}",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 在抛出异常前会先检查 Anthropic 的 `400` 报错信息：
- 包含 `prompt is too long`、`prompt: length` 或其他上下文窗口特征的信息会抛出 `litellm.ContextWindowExceededError`，进而触发 `context_window_fallbacks`。
- 包含 `content filtering policy` 的信息会抛出 `litellm.ContentPolicyViolationError`。
- 其余所有 HTTP `400` 与 `413` 响应会抛出 `litellm.BadRequestError`。

## 修复：丢弃不支持的参数并配置 `context_window_fallbacks`

当客户端向 Anthropic 发送 OpenAI 特有字段（例如 `logprobs` 或 `seed`）时，启用 `drop_params: true`；同时添加 `context_window_fallbacks`，把超出 Anthropic 上下文窗口的提示词路由到更大上下文的部署。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: claude-default
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: large-context-fallback
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: us-central1

litellm_settings:
  drop_params: true

router_settings:
  context_window_fallbacks:
    - claude-default:
        - large-context-fallback
```

</TabItem>
<TabItem value="sdk" label="Python SDK（Router）">

```python showLineNumbers
import os
import litellm
from litellm import Router

litellm.drop_params = True

router = Router(
    model_list=[
        {
            "model_name": "claude-default",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
            },
        },
        {
            "model_name": "large-context-fallback",
            "litellm_params": {
                "model": "vertex_ai/{{gemini_pro}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "us-central1",
            },
        },
    ],
    context_window_fallbacks=[{"claude-default": ["large-context-fallback"]}],
)

try:
    response = router.completion(
        model="claude-default",
        messages=[{"role": "user", "content": "Analyze this log archive."}],
    )
except litellm.ContextWindowExceededError as e:
    print(f"Prompt too long for all configured models: {e.message}")
except litellm.BadRequestError as e:
    print(f"Anthropic rejected request parameters or message structure: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Anthropic 提供商文档](/docs/providers/anthropic)
- [回退机制：上下文窗口回退](/docs/proxy/reliability)
- [异常映射](/docs/exception_mapping)
