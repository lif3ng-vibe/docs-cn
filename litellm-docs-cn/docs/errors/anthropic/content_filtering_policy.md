---
title: "解决 Anthropic 内容过滤策略错误（400）"
description: "在 LiteLLM 中处理 Anthropic 内容过滤策略拦截（HTTP 400）：使用 ContentPolicyViolationError 与 content_policy_fallbacks。"
sidebar_label: "内容过滤策略（400）"
slug: /errors/anthropic/content-filtering-policy
keywords:
  [
    anthropic content filtering policy,
    claude output blocked by content filtering policy,
    litellm ContentPolicyViolationError,
    litellm content_policy_fallbacks,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Anthropic 内容过滤策略错误（400）

当 Anthropic 的安全分类器拦截了提示词或生成的输出时，Anthropic 会返回 HTTP `400` 与 `Output blocked by content filtering policy`。通过 Google Vertex AI 调用 Claude 时也会出现同样的报错信息。

## 错误负载

```json
{
  "error": {
    "message": "litellm.ContentPolicyViolationError: AnthropicError - {\"type\":\"error\",\"error\":{\"type\":\"invalid_request_error\",\"message\":\"Output blocked by content filtering policy\"}}",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会匹配 Anthropic 响应中的 `content filtering policy`（以及 Vertex AI Claude 响应中的 `Output blocked by content filtering policy`），并抛出 `litellm.ContentPolicyViolationError`（HTTP `400`，`litellm.BadRequestError` 的子类）。

## 解决办法：捕获 `ContentPolicyViolationError` 或配置 `content_policy_fallbacks`

捕获 `ContentPolicyViolationError`，可以在不触发不必要重试的情况下，向用户返回一条清晰的拒答说明。如果你的工作流希望在过滤误伤时有意回退到另一个经过审核的模型，请在 LiteLLM Router 上配置 `content_policy_fallbacks`（内容策略回退）。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: claude-primary
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: fallback-model
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

router_settings:
  content_policy_fallbacks:
    - claude-primary:
        - fallback-model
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
            "model_name": "claude-primary",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
            },
        },
        {
            "model_name": "fallback-model",
            "litellm_params": {
                "model": "openai/{{openai_large}}",
                "api_key": os.environ["OPENAI_API_KEY"],
            },
        },
    ],
    content_policy_fallbacks=[{"claude-primary": ["fallback-model"]}],
)

try:
    response = router.completion(
        model="claude-primary",
        messages=[{"role": "user", "content": "Summarize this security advisory."}],
    )
except litellm.ContentPolicyViolationError as e:
    print(f"Blocked by Anthropic content filter: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [回退机制：内容策略回退](/docs/proxy/reliability)
- [Azure OpenAI 内容过滤器错误](/docs/errors/azure/content-filter)
- [异常映射](/docs/exception_mapping)
