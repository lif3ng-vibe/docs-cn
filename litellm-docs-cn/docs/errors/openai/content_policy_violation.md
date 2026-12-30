---
title: "解决 OpenAI 400 content_policy_violation 错误"
description: "在 LiteLLM 中处理 OpenAI content_policy_violation（HTTP 400）：使用 ContentPolicyViolationError、content_policy_fallbacks 与调用前护栏。"
sidebar_label: "content_policy_violation (400)"
slug: /errors/openai/content-policy-violation
keywords:
  [
    openai content_policy_violation,
    litellm ContentPolicyViolationError,
    litellm content_policy_fallbacks,
    openai safety rejection,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# OpenAI `content_policy_violation` (400)

当提示词、图像或网络安全检查命中 OpenAI 的使用政策、API 拒绝生成响应时，OpenAI 会返回带 `content_policy_violation` 的 HTTP `400`。

## 错误负载

```json
{
  "error": {
    "message": "litellm.ContentPolicyViolationError: OpenAIException - Your request was rejected as a result of our safety system.",
    "type": "invalid_request_error",
    "param": null,
    "code": "content_policy_violation"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 OpenAI 的内容政策与网络安全政策拒绝映射为 `litellm.ContentPolicyViolationError`（`litellm.BadRequestError` 与 `openai.BadRequestError` 的子类），`status_code=400`。

由于 `ContentPolicyViolationError` 与笼统的 `BadRequestError` 分属不同类型，你可以把安全拒绝与畸形 JSON 错误分开处理：要么向调用方返回一次受控的拒绝答复，要么通过 `content_policy_fallbacks` 把误报路由到备用模型组。

## 修复：捕获 `ContentPolicyViolationError` 或配置 `content_policy_fallbacks`

只有当你的应用有意回退到另一个经过审核的模型时才使用 `content_policy_fallbacks`（例如安全研究或红队提示词在更严格的过滤器上被误报时）。否则请捕获 `ContentPolicyViolationError`，返回一条对用户友好的提示，不要重试同一个部署。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: openai-primary
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: fallback-model
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  content_policy_fallbacks:
    - openai-primary:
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
            "model_name": "openai-primary",
            "litellm_params": {
                "model": "openai/{{openai_large}}",
                "api_key": os.environ["OPENAI_API_KEY"],
            },
        },
        {
            "model_name": "fallback-model",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
            },
        },
    ],
    content_policy_fallbacks=[{"openai-primary": ["fallback-model"]}],
)

try:
    response = router.completion(
        model="openai-primary",
        messages=[{"role": "user", "content": "Explain how SQL injection scanners work."}],
    )
except litellm.ContentPolicyViolationError as e:
    print(f"Request blocked by provider safety policy: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [回退：内容政策回退](/docs/proxy/reliability)
- [Azure OpenAI 内容过滤器错误](/docs/errors/azure/content-filter)
- [异常映射](/docs/exception_mapping)
