---
title: "解决 AWS Bedrock ServiceUnavailableException（503）与超时"
description: "借助 LiteLLM 的超时、重试与故障转移，从 AWS Bedrock 的 ServiceUnavailableException（503）、InternalServerException（500）与 ModelTimeoutException（408）中恢复。"
sidebar_label: "ServiceUnavailable 与超时"
slug: /errors/bedrock/service-unavailable-timeout
keywords:
  [
    aws bedrock serviceunavailableexception,
    bedrock modeltimeoutexception,
    bedrock 503 error,
    litellm bedrock timeout,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# AWS Bedrock `ServiceUnavailableException`（503）与超时

当出现区域性的临时容量问题，或者长推理、大上下文提示词的耗时超过你配置的请求超时时间时，AWS Bedrock 会返回 `ServiceUnavailableException`（HTTP `503`）、`InternalServerException`（HTTP `500`）或 `ModelTimeoutException` / 读取超时（HTTP `408`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.Timeout: BedrockException: Timeout Error - Read timeout on endpoint URL",
    "type": "timeout_error",
    "param": null,
    "code": "408"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会把 Bedrock 的连接与读取超时（`Connect timeout on endpoint URL` 或 `timed out`）映射为 `litellm.Timeout`（HTTP `408`，继承自 `openai.APITimeoutError`）。Bedrock 的 HTTP `500`（`InternalServerException`）与 `503`（`ServiceUnavailableException`）失败都映射为 `litellm.ServiceUnavailableError`；只有当 HTTP `500` 响应的报错信息包含 `"Could not process image"` 时才会抛出 `litellm.InternalServerError`。这些错误都可以由 LiteLLM Router 重试，并可进入部署冷却与回退路由流程。

## 修复：调整超时、重试与故障转移部署

为每个部署设置一个切合实际的 `timeout`（流式调用另设 `stream_timeout`），避免缓慢的补全无限期占用工作线程，同时把 `num_retries` 与备用 Bedrock 区域或提供商回退搭配使用。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
      timeout: 60
      stream_timeout: 30
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-west-2
      timeout: 60
      stream_timeout: 30
  - model_name: anthropic-backup
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
      timeout: 60

router_settings:
  num_retries: 2
  allowed_fails: 3
  cooldown_time: 30
  fallbacks:
    - bedrock-claude:
        - anthropic-backup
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
            "model_name": "bedrock-claude",
            "litellm_params": {
                "model": "bedrock/us.anthropic.{{anthropic}}",
                "aws_region_name": "us-east-1",
                "timeout": 60,
            },
        },
        {
            "model_name": "anthropic-backup",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
                "timeout": 60,
            },
        },
    ],
    num_retries=2,
    allowed_fails=3,
    cooldown_time=30,
    fallbacks=[{"bedrock-claude": ["anthropic-backup"]}],
)

try:
    response = router.completion(
        model="bedrock-claude",
        messages=[{"role": "user", "content": "Generate a release checklist."}],
    )
except (litellm.Timeout, litellm.ServiceUnavailableError) as e:
    print(f"Bedrock and fallback unavailable: {e.status_code} {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [AWS Bedrock 提供商文档](/docs/providers/bedrock)
- [LiteLLM 代理的超时设置](/docs/proxy/timeout)
- [回退机制（提供商故障转移）](/docs/proxy/reliability)
