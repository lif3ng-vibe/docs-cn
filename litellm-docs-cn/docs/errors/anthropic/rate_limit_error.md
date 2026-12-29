---
title: "通过重试与故障转移解决 Anthropic 429 rate_limit_error"
description: "使用多密钥负载均衡、冷却与跨提供商 Claude 回退，解决 LiteLLM 中 Anthropic HTTP 429 rate_limit_error（RPM、ITPM 与 OTPM 限制）。"
sidebar_label: "429 速率限制错误"
slug: /errors/anthropic/rate-limit-error
keywords:
  [
    anthropic 429 rate_limit_error,
    claude api rate limit,
    anthropic itpm otpm limit,
    litellm anthropic fallback,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Anthropic `429 rate_limit_error`

当组织超出其每分钟请求数（RPM）、每分钟输入 Token 数（ITPM）或每分钟输出 Token 数（OTPM）的等级上限时，Anthropic 会返回 HTTP `429` 与 `rate_limit_error`。大型智能体循环和长上下文编码会话最先触发的往往是 ITPM 上限，即使 RPM 很低也不例外。

## 错误负载

```json
{
  "error": {
    "message": "litellm.RateLimitError: AnthropicException - {\"type\":\"error\",\"error\":{\"type\":\"rate_limit_error\",\"message\":\"This request would exceed your organization's rate limit of 40,000 input tokens per minute.\"}}",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会把 Anthropic 的 `429` 响应映射为 `litellm.RateLimitError`（继承自 `openai.RateLimitError`），并带上 `llm_provider="anthropic"` 与 `status_code=429`。

在 `/v1/messages` 与 `/claude_code_gateway` 路由上，网关侧限流的 `error.message` 会以 `Rate limit exceeded for` 开头；而上游 Anthropic 的 `429` 会在 `error.message` 中标明 `AnthropicException`（或在 `/anthropic/` 透传路由上携带 Anthropic 的 `request-id` 响应头）。参见 [Anthropic Messages 路由上的错误](/docs/proxy/error_reference#errors-on-the-anthropic-messages-routes)。

## 修复：在多个密钥间分摊流量，或溢出到 Bedrock / Vertex AI

在同一个 `model_name` 下对多个 Anthropic 组织密钥做负载均衡（同一 Anthropic 组织内的密钥共享同一个 RPM/ITPM/OTPM 上限），或者配置自动回退到 AWS Bedrock 或 Vertex AI 上的 Claude。注意，月度等级消费上限同样会返回 HTTP `429` `rate_limit_error`（`enforced_spend_limit_reached`，且没有 `retry-after` 响应头）；在上限调高之前，同一组织上的重试都会失败，因此必须配置跨提供商的 `fallbacks`。启用 Anthropic 提示词缓存也能降低实际 ITPM 消耗，因为在受支持的等级上，缓存命中的输入 Token 不计入 Anthropic 的标准 ITPM 上限。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: claude-prod
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
      tpm: 40000
      rpm: 50
  - model_name: claude-vertex-backup
    litellm_params:
      model: vertex_ai/{{anthropic}}
      vertex_project: my-gcp-project
      vertex_location: us-east5

router_settings:
  routing_strategy: usage-based-routing-v2
  num_retries: 2
  cooldown_time: 30
  fallbacks:
    - claude-prod:
        - claude-vertex-backup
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
            "model_name": "claude-prod",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
                "tpm": 40000,
                "rpm": 50,
            },
        },
        {
            "model_name": "claude-vertex-backup",
            "litellm_params": {
                "model": "vertex_ai/{{anthropic}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "us-east5",
            },
        },
    ],
    num_retries=2,
    cooldown_time=30,
    fallbacks=[{"claude-prod": ["claude-vertex-backup"]}],
)

try:
    response = router.completion(
        model="claude-prod",
        messages=[{"role": "user", "content": "Refactor this module."}],
    )
except litellm.RateLimitError as e:
    print(f"Anthropic and Vertex AI Claude fallback both rate-limited: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Anthropic 529 overloaded_error](/docs/errors/anthropic/overloaded-error)
- [Anthropic 提供商文档](/docs/providers/anthropic)
- [回退机制（提供商故障转移）](/docs/proxy/reliability)
