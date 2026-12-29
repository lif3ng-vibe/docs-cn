---
title: "解决 Vertex AI 403 PERMISSION_DENIED 与 401 认证错误"
description: "通过修复 GCP IAM 角色、ADC 与服务账号凭据，解决 LiteLLM 中 Google Vertex AI 的 403 PERMISSION_DENIED、API 未启用以及 401 UNAUTHENTICATED 错误。"
sidebar_label: "403 PERMISSION_DENIED 与认证"
slug: /errors/vertex-ai/permission-denied
keywords:
  [
    vertex ai 403 permission_denied,
    vertex ai api has not been used in project,
    vertex ai roles/aiplatform.user,
    litellm vertex ai credentials,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Google Vertex AI `403 PERMISSION_DENIED` 与认证错误

当服务账号或 Workload Identity 主体在目标 GCP 项目上缺少 `roles/aiplatform.user` IAM 角色，或该项目未启用 Vertex AI API（`aiplatform.googleapis.com`）时，Google Vertex AI 会返回 HTTP `403`（`PERMISSION_DENIED`）。当应用默认凭据（Application Default Credentials，ADC）缺失或过期，或给 `gemini/` 模型传入了无效的 Google AI Studio 密钥时，则返回 HTTP `401`（`UNAUTHENTICATED` 或 `API key not valid`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.BadRequestError: Vertex_aiException BadRequestError - {\"error\":{\"code\":403,\"message\":\"Permission 'aiplatform.endpoints.predict' denied on resource\",\"status\":\"PERMISSION_DENIED\"}}",
    "type": "invalid_request_error",
    "param": null,
    "code": "403"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会把 `API key not valid.` 与 HTTP `401`（`UNAUTHENTICATED`）响应都映射为 `litellm.AuthenticationError`。对于错误体中包含 `403` 字样的 Vertex AI HTTP `403` 响应，LiteLLM 会抛出 HTTP 状态为 `403` 的 `litellm.BadRequestError`（`Vertex AI API has not been used in project` 则为状态 `400`）；错误体中没有字面 `403` 的 HTTP `403` 响应则归入 `litellm.PermissionDeniedError`。这几类错误都不会在同一个部署上重试。

## 解决办法：授予 `roles/aiplatform.user` 并显式传入 Vertex 凭据

在 GCP 上核对三件事：在目标项目中启用 `aiplatform.googleapis.com`（`gcloud services enable aiplatform.googleapis.com --project <project-id>`）；给服务账号授予 `roles/aiplatform.user`；干净地传入 `vertex_project`、`vertex_location` 与 `vertex_credentials`（或挂载 `GOOGLE_APPLICATION_CREDENTIALS` / Workload Identity）。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: vertex-gemini
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: us-central1
      vertex_credentials: os.environ/VERTEX_CREDENTIALS_JSON
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import os
import litellm

try:
    response = litellm.completion(
        model="vertex_ai/{{gemini_pro}}",
        vertex_project="my-gcp-project",
        vertex_location="us-central1",
        vertex_credentials=os.environ.get("VERTEX_CREDENTIALS_JSON"),
        messages=[{"role": "user", "content": "Health check."}],
    )
except litellm.AuthenticationError as e:
    print(f"Invalid API key or expired Google OAuth token: {e.message}")
except (litellm.BadRequestError, litellm.PermissionDeniedError) as e:
    print(f"Check Vertex AI API enablement and roles/aiplatform.user IAM grant: {e.message}")
```

</TabItem>
</Tabs>

在 Vertex AI 上调用合作伙伴模型（如 Vertex AI 上的 Anthropic Claude）时，还必须先在项目的 Vertex AI Model Garden 里启用该合作伙伴模型，请求才能成功。

## 相关指南

- [Vertex AI 提供商文档](/docs/providers/vertex)
- [Vertex AI 404 NOT_FOUND](/docs/errors/vertex-ai/not-found)
- [错误诊断：提供商还是网关](/docs/proxy/error_diagnosis)
