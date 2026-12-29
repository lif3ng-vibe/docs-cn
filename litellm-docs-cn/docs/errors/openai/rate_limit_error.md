---
title: "解决 OpenAI 429 RateLimitError 与 insufficient_quota 错误"
description: "在 LiteLLM 中借助多密钥负载均衡、冷却以及 Azure 或 Anthropic 回退，诊断并修复 OpenAI HTTP 429 RateLimitError（RPM/TPM 限制与 insufficient_quota）。"
sidebar_label: "429 RateLimitError"
slug: /errors/openai/rate-limit-error
keywords:
  [
    openai 429 ratelimiterror,
    openai insufficient_quota,
    openai rate limit exceeded,
    litellm openai fallback,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# OpenAI `429 RateLimitError` 与 `insufficient_quota`

OpenAI 会在两种不同情况下返回 HTTP `429`：一是当你的组织触及每分钟请求数（RPM）或每分钟 Token 数（TPM）上限时的瞬时速率限制节流，二是余额或月度消费上限已用尽时的计费耗尽（`insufficient_quota`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.RateLimitError: RateLimitError: OpenAIException - Rate limit reached for {{openai_small}} in organization org-example on requests per min (RPM): Limit 500, Used 500.",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 OpenAI 的 `429` 响应映射为 `litellm.RateLimitError`（继承自 `openai.RateLimitError`），并带上 `llm_provider="openai"` 与 `status_code=429`。

要判断一个 `429` 究竟来自 OpenAI，还是来自 LiteLLM AI 网关自身的虚拟密钥限流器，可以查看响应头和 `error.message`。message 里含 `OpenAIException` 且不带 `rate_limited_by` 响应头的响应来自 OpenAI；带 `rate_limited_by`、`rate_limit_type` 和 `retry-after` 的则来自 LiteLLM 的限流器。在 Python SDK 中，比较 `e.category == RateLimitErrorCategory.VENDOR_RATE_LIMIT` 与 `LITELLM_RATE_LIMIT` 即可区分。参见[这个 429 是哪种？](/docs/proxy/error_reference#which-429-is-this)。

## 修复：跨部署负载均衡，并跨提供商回退

当一个模型组包含多份部署（例如 OpenAI 加 Azure OpenAI，或多个 OpenAI 组织密钥）时，LiteLLM Router 会自动把被 `429` 节流的部署置入冷却，并把流量转给健康的同组部署。再加一个 `fallbacks` 目标，就能在主组整体耗尽或遇到 `insufficient_quota` 时兜底。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: openai-prod
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
      rpm: 500
      tpm: 200000
  - model_name: openai-prod
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://your-resource.openai.azure.com/
      api_key: os.environ/AZURE_API_KEY
      api_version: "2024-10-21"
      rpm: 500
  - model_name: claude-fallback
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  routing_strategy: usage-based-routing-v2
  num_retries: 2
  cooldown_time: 30
  fallbacks:
    - openai-prod:
        - claude-fallback
```

</TabItem>
<TabItem value="sdk" label="Python SDK（Router）">

```python showLineNumbers
import os
import litellm
from litellm import Router
from litellm.exceptions import RateLimitErrorCategory

router = Router(
    model_list=[
        {
            "model_name": "openai-prod",
            "litellm_params": {
                "model": "openai/{{openai_large}}",
                "api_key": os.environ["OPENAI_API_KEY"],
                "rpm": 500,
            },
        },
        {
            "model_name": "claude-fallback",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
            },
        },
    ],
    num_retries=2,
    cooldown_time=30,
    fallbacks=[{"openai-prod": ["claude-fallback"]}],
)

try:
    response = router.completion(
        model="openai-prod",
        messages=[{"role": "user", "content": "Draft a changelog entry."}],
    )
except litellm.RateLimitError as e:
    if e.category == RateLimitErrorCategory.VENDOR_RATE_LIMIT:
        print(f"Upstream OpenAI rate limit or quota error: {e.message}")
    else:
        print(f"LiteLLM rate limit ({e.rate_limit_type}): {e.message}")
```

</TabItem>
</Tabs>

如果 `error.message` 里出现 `You exceeded your current quota`，那么在你充值或调高 OpenAI 仪表板中组织的月度预算之前，重试只会继续失败；此时应依靠 `fallbacks` 切到其他提供商，保证生产请求在此期间照常成功。

## 相关指南

- [OpenAI 提供商文档](/docs/providers/openai)
- [错误参考：这个 429 是哪种？](/docs/proxy/error_reference#which-429-is-this)
- [回退（提供商故障转移）](/docs/proxy/reliability)
