---
title: "通过自动回退解决 Anthropic 529 overloaded_error"
description: "在 LiteLLM 中处理 Anthropic HTTP 529 overloaded_error：借助自动重试与冷却机制，故障转移到 AWS Bedrock 或 Vertex AI 上的 Claude 部署。"
sidebar_label: "529 overloaded_error"
slug: /errors/anthropic/overloaded-error
keywords:
  [
    anthropic 529 overloaded_error,
    claude api overloaded,
    anthropic 529 fallback,
    litellm anthropic overloaded,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Anthropic `529 overloaded_error`

当 Anthropic 直连 API 遇到临时的流量高峰或区域性容量紧张时，会返回 HTTP `529` 与 `overloaded_error`。由于该错误源于上游负载而非你的请求，采用指数退避重试，或故障转移到托管在 AWS Bedrock、Google Vertex AI 上的 Claude，都能干净地恢复。

## 错误负载

在 OpenAI 形态的路由（`/v1/chat/completions`）上，LiteLLM 会把该错误包装为 `InternalServerError`：

```json
{
  "error": {
    "message": "litellm.InternalServerError: AnthropicError - {\"type\":\"error\",\"error\":{\"type\":\"overloaded_error\",\"message\":\"Overloaded\"}}",
    "type": "internal_server_error",
    "param": null,
    "code": "500"
  }
}
```

在 Anthropic Messages 路由（`/v1/messages`、`/claude_code_gateway/v1/messages` 与 `/anthropic/`）上，LiteLLM 会保留 HTTP `529` 与 Anthropic 的 `overloaded_error` 类型，让 Anthropic SDK 和 Claude Code 按原生方式处理。参见 [Anthropic Messages 路由上的错误](/docs/proxy/error_reference#errors-on-the-anthropic-messages-routes)。

## LiteLLM 如何映射该错误

LiteLLM 会匹配 Anthropic 响应中的 `overloaded_error` 与 `Overloaded`，并抛出 `litellm.InternalServerError`，同时带上 `llm_provider="anthropic"` 和 `provider_status_code=529`。LiteLLM Router 把 `InternalServerError` 视为可重试错误，可进入冷却流程，也适用于 `fallbacks`（回退）。

## 解决办法：故障转移到 AWS Bedrock 或 Vertex AI 上的 Claude

AWS Bedrock 和 Google Vertex AI 在独立容量池上托管同一 Claude 模型系列，因此在回退链里把 Anthropic 直连与 Bedrock 或 Vertex AI 搭配使用，可以在保持同一 Claude 模型系列的同时，缩短 `529 overloaded_error` 造成的停机时间。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: claude-prod
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: claude-bedrock-backup
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
      aws_access_key_id: os.environ/AWS_ACCESS_KEY_ID
      aws_secret_access_key: os.environ/AWS_SECRET_ACCESS_KEY

router_settings:
  num_retries: 2
  allowed_fails: 3
  cooldown_time: 30
  fallbacks:
    - claude-prod:
        - claude-bedrock-backup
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
            },
        },
        {
            "model_name": "claude-bedrock-backup",
            "litellm_params": {
                "model": "bedrock/us.anthropic.{{anthropic}}",
                "aws_region_name": "us-east-1",
                "aws_access_key_id": os.environ["AWS_ACCESS_KEY_ID"],
                "aws_secret_access_key": os.environ["AWS_SECRET_ACCESS_KEY"],
            },
        },
    ],
    num_retries=2,
    allowed_fails=3,
    cooldown_time=30,
    fallbacks=[{"claude-prod": ["claude-bedrock-backup"]}],
)

try:
    response = router.completion(
        model="claude-prod",
        messages=[{"role": "user", "content": "Review this pull request diff."}],
    )
except litellm.InternalServerError as e:
    print(f"Anthropic and Bedrock backup both failed: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Anthropic 提供商文档](/docs/providers/anthropic)
- [AWS Bedrock ThrottlingException（429）](/docs/errors/bedrock/throttling-exception)
- [错误参考：Anthropic Messages 路由](/docs/proxy/error_reference#errors-on-the-anthropic-messages-routes)
