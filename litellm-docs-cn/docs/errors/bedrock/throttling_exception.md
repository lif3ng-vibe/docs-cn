---
title: "用自动回退解决 AWS Bedrock ThrottlingException（429）"
description: "在 LiteLLM 中用跨区域负载均衡、部署自动冷却、重试与跨提供商回退处理 AWS Bedrock ThrottlingException（HTTP 429）。"
sidebar_label: "ThrottlingException (429)"
slug: /errors/bedrock/throttling-exception
keywords:
  [
    aws bedrock throttlingexception,
    bedrock 429 error,
    bedrock too many requests,
    bedrock automatic fallback,
    litellm bedrock rate limit,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# AWS Bedrock `ThrottlingException` (429)

当你的账户在某个区域超出按需（on-demand）的每分钟 Token 数（TPM）或每分钟请求数（RPM）配额，或 Bedrock 的区域容量池已经饱和时，AWS Bedrock 会返回 `ThrottlingException`（HTTP `429`）。

## 错误负载

当 Bedrock 对经由 LiteLLM AI 网关发起的调用限流时，响应会在 `error.message` 中点名 `BedrockException`，并返回 HTTP `429`：

```json
{
  "error": {
    "message": "litellm.RateLimitError: BedrockException: Rate Limit Error - {\"message\":\"Too many requests, please wait before trying again.\"}",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会匹配 Bedrock 返回的 `ThrottlingException` 和 `throttlingException`，并抛出 `litellm.RateLimitError`（继承自 `openai.RateLimitError`），带上 `llm_provider="bedrock"` 和 `status_code=429`。

在一个模型组包含多份部署时，LiteLLM 路由器（Router）收到 `429` 后会自动把该部署置入冷却，并把后续请求路由到其余健康的部署。在 OpenAI 形态的代理路由上，Bedrock 的 `429` 会在 `error.message` 中点名 `BedrockException`，且不带网关的 `rate_limited_by` 响应头；带 `retry-after` 和 `rate_limited_by` 响应头的 `429` 则来自 LiteLLM 的虚拟密钥（virtual key）或团队限流。参见[这是哪种 429？](/docs/proxy/error_reference#which-429-is-this)。

## 修复：跨区域负载均衡与自动回退

要吸收 Bedrock `ThrottlingException` 的突发流量，最可靠的做法是把多个 AWS 区域挂到同一个 `model_name` 下，让路由器自动冷却被限流的区域，并在所有 Bedrock 区域都饱和时配置跨提供商回退（例如 Anthropic 或 Vertex AI）。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: claude-prod
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
  - model_name: claude-prod
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY
  - model_name: claude-fallback
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  routing_strategy: simple-shuffle
  num_retries: 2
  cooldown_time: 30
  fallbacks:
    - claude-prod:
        - claude-fallback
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
                "model": "bedrock/us.anthropic.{{anthropic}}",
                "aws_region_name": "us-east-1",
                "aws_access_key_id": os.environ["AWS_ACCESS_KEY_ID"],
                "aws_secret_access_key": os.environ["AWS_SECRET_ACCESS_KEY"],
            },
        },
        {
            "model_name": "claude-prod",
            "litellm_params": {
                "model": "bedrock/us.anthropic.{{anthropic}}",
                "aws_region_name": "us-west-2",
                "aws_access_key_id": os.environ["AWS_ACCESS_KEY_ID"],
                "aws_secret_access_key": os.environ["AWS_SECRET_ACCESS_KEY"],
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
    fallbacks=[{"claude-prod": ["claude-fallback"]}],
)

try:
    response = router.completion(
        model="claude-prod",
        messages=[{"role": "user", "content": "Summarize our Q4 metrics."}],
    )
except litellm.RateLimitError as e:
    print(f"All Bedrock regions and fallbacks throttled: {e.message}")
```

</TabItem>
</Tabs>

## AWS 侧的其他检查

如果你用的是单区域模型 ID（例如 `bedrock/anthropic.<model-id>`），改用 Bedrock 的跨区域推理前缀（`us.` 或 `eu.`）可以让 AWS 在返回 `ThrottlingException` 之前，把突发流量在你的 AWS 账户内路由到多个区域。对于持续高吞吐的工作负载，请在 AWS 控制台申请提升 Service Quotas，或者预置 Bedrock Provisioned Throughput，并将其配置为 `order: 1`，排在按需的 `order: 2` 溢出部署之前。

## 相关指南

- [AWS Bedrock 提供商文档](/docs/providers/bedrock)
- [回退机制（提供商故障转移）](/docs/proxy/reliability)
- [错误参考：这是哪种 429？](/docs/proxy/error_reference#which-429-is-this)
