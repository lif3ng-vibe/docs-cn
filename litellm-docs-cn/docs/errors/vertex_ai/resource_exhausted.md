---
title: "通过多区域故障转移解决 Vertex AI 429 RESOURCE_EXHAUSTED"
description: "在 LiteLLM 中借助多区域 Vertex 路由、自动冷却与跨提供商回退，处理 Google Vertex AI 与 Gemini 的 HTTP 429 RESOURCE_EXHAUSTED 错误。"
sidebar_label: "429 RESOURCE_EXHAUSTED"
slug: /errors/vertex-ai/resource-exhausted
keywords:
  [
    vertex ai 429 resource_exhausted,
    gemini quota exceeded 429,
    vertex ai dynamic shared quota,
    litellm vertex ai fallback,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Google Vertex AI `429 RESOURCE_EXHAUSTED`

当你的项目超出其单区域配额，或 Vertex AI 在单个区域中的动态共享配额（Dynamic Shared Quota，DSQ）资源池暂时没有余量时，Google Vertex AI 会返回 HTTP `429`（`RESOURCE_EXHAUSTED`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.RateLimitError: litellm.RateLimitError: vertex_aiException - {\"error\":{\"code\":429,\"message\":\"Resource exhausted. Please try again later.\",\"status\":\"RESOURCE_EXHAUSTED\"}}",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会匹配来自 Vertex AI 的 `429 Quota exceeded`、`Quota exceeded for`、`Resource exhausted`、`Unable to submit request because the service is temporarily out of capacity`，以及包装 `"code": 429` 的上游 5xx 响应，并抛出 `litellm.RateLimitError`（`status_code=429`，`llm_provider="vertex_ai"`）。在包含多个部署的模型组上，LiteLLM Router 会自动冷却被限流的区域，并把后续调用路由到健康的部署。

## 解决办法：合并多个 GCP 区域（或 `global`）并添加回退

在同一个 `model_name` 下配置多个 Vertex AI 区域（对于支持全球端点的 Gemini 模型，也可以使用 `vertex_location: global`），并在所有 Vertex 区域都打满时，添加一个回退到其他提供商或 Gemini 层级的配置。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: gemini-prod
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: us-central1
  - model_name: gemini-prod
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: europe-west4
  - model_name: gemini-fallback
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY

router_settings:
  routing_strategy: simple-shuffle
  num_retries: 2
  cooldown_time: 30
  fallbacks:
    - gemini-prod:
        - gemini-fallback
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
            "model_name": "gemini-prod",
            "litellm_params": {
                "model": "vertex_ai/{{gemini_pro}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "us-central1",
            },
        },
        {
            "model_name": "gemini-prod",
            "litellm_params": {
                "model": "vertex_ai/{{gemini_pro}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "europe-west4",
            },
        },
        {
            "model_name": "gemini-fallback",
            "litellm_params": {
                "model": "gemini/{{gemini_pro}}",
                "api_key": os.environ["GEMINI_API_KEY"],
            },
        },
    ],
    num_retries=2,
    cooldown_time=30,
    fallbacks=[{"gemini-prod": ["gemini-fallback"]}],
)

try:
    response = router.completion(
        model="gemini-prod",
        messages=[{"role": "user", "content": "Summarize this architecture doc."}],
    )
except litellm.RateLimitError as e:
    print(f"All Vertex AI regions and fallbacks throttled: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Vertex AI 提供商文档](/docs/providers/vertex)
- [回退机制（提供商故障转移）](/docs/proxy/reliability)
- [错误参考：这是哪种 429？](/docs/proxy/error_reference#which-429-is-this)
