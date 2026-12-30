---
title: "解决 Vertex AI 404 NOT_FOUND（找不到发布者模型）"
description: "在 LiteLLM 中解决 Google Vertex AI HTTP 404 NOT_FOUND 错误：常见原因包括区域模型可用性、vertex_location 配置错误或发布者模型 ID 不正确。"
sidebar_label: "404 NOT_FOUND"
slug: /errors/vertex-ai/not-found
keywords:
  [
    vertex ai 404 not_found,
    publisher model was not found,
    vertex_location model availability,
    litellm vertex ai NotFoundError,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Google Vertex AI `404 NOT_FOUND`

Google Vertex AI 在以下情况下会返回 HTTP `404`（`NOT_FOUND` / `Publisher Model ... was not found or your project does not have access to it`）：请求的模型未部署在你配置的 `vertex_location`；预览版模型需要 `vertex_location: global`；模型 ID 已下线或拼写有误；或 Model Garden 中的合作伙伴模型尚未启用。

## 错误负载

```json
{
  "error": {
    "message": "litellm.NotFoundError: Vertex_aiException - {\"error\":{\"code\":404,\"message\":\"Publisher Model `projects/my-gcp-project/locations/us-west1/publishers/google/models/{{gemini_pro}}` was not found or your project does not have access to it.\",\"status\":\"NOT_FOUND\"}}",
    "type": "invalid_request_error",
    "param": null,
    "code": "404"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 Vertex AI 的 HTTP `404` 响应映射为 `litellm.NotFoundError`（继承自 `openai.NotFoundError`），并带上 `llm_provider="vertex_ai"` 与 `status_code=404`。LiteLLM 不会在同一部署上重试 `404`。

## 解决办法：使用支持的 `vertex_location` 或 `global` 端点

请确认模型在你配置的 `vertex_location` 中可用（许多较新的预览版 Gemini 模型部署在 `global` 或 `us-central1`，而 Vertex AI 上的 Anthropic Claude 则部署在 `us-east5`、`europe-west1` 等区域）。你也可以配置备用区域或回退模型组，以抵御区域下线带来的影响。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: gemini-prod
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: global
  - model_name: gemini-regional-backup
    litellm_params:
      model: vertex_ai/{{gemini_flash}}
      vertex_project: my-gcp-project
      vertex_location: us-central1

router_settings:
  fallbacks:
    - gemini-prod:
        - gemini-regional-backup
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import litellm

try:
    response = litellm.completion(
        model="vertex_ai/{{gemini_pro}}",
        vertex_project="my-gcp-project",
        vertex_location="global",
        messages=[{"role": "user", "content": "Hello from Vertex AI."}],
    )
except litellm.NotFoundError as e:
    print(f"Verify model ID, Model Garden enablement, and vertex_location: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Vertex AI 提供商文档](/docs/providers/vertex)
- [Vertex AI 403 PERMISSION_DENIED 与认证错误](/docs/errors/vertex-ai/permission-denied)
- [Vertex AI 429 RESOURCE_EXHAUSTED](/docs/errors/vertex-ai/resource-exhausted)
