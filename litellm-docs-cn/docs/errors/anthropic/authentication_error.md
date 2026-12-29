---
title: "解决 Anthropic 401 authentication_error 与 403 permission_error"
description: "通过检查 x-api-key 凭证、工作区权限与网关虚拟密钥（virtual key），解决 LiteLLM 中 Anthropic HTTP 401 authentication_error 与 403 permission_error。"
sidebar_label: "401 与 403 认证错误"
slug: /errors/anthropic/authentication-error
keywords:
  [
    anthropic 401 authentication_error,
    anthropic 403 permission_error,
    anthropic invalid x-api-key,
    litellm anthropic auth error,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Anthropic `401 authentication_error` 与 `403 permission_error`

当 `x-api-key` 凭证缺失、被吊销或格式错误时，Anthropic 返回 HTTP `401`（`authentication_error`）；当密钥有效但缺少调用目标模型或工作区资源的权限时，返回 HTTP `403`（`permission_error`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.AuthenticationError: AnthropicException - {\"type\":\"error\",\"error\":{\"type\":\"authentication_error\",\"message\":\"invalid x-api-key\"}}",
    "type": "authentication_error",
    "param": null,
    "code": "401"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 Anthropic `401`（以及包含 `Invalid API Key` 的报错信息）映射为 `litellm.AuthenticationError`，把 Anthropic `403` 映射为 `litellm.PermissionDeniedError`。两者都不会在同一部署上重试。

如果你是在 `/v1/messages` 或 `/claude_code_gateway/v1/messages` 上调用 LiteLLM AI 网关，请先确认错误来自 Anthropic 还是网关：网关的认证拒绝会包含 `litellm_error_type`（例如 `token_not_found_in_db`、`expired_key` 或 `key_model_access_denied`），而上游 Anthropic 的拒绝会在 `error.message` 中标明 `AnthropicException`。参见 [Anthropic Messages 路由上的错误](/docs/proxy/error_reference#errors-on-the-anthropic-messages-routes)。

## 修复：校验 `ANTHROPIC_API_KEY` 并配置回退部署

在 `config.yaml` 中引用 `os.environ/ANTHROPIC_API_KEY`，确认密钥在 Anthropic Console 中处于启用状态且有权访问目标工作区，还可以视需要添加 Bedrock 或 Vertex AI 回退，避免凭证轮换问题中断调用方。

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

router_settings:
  fallbacks:
    - claude-prod:
        - claude-bedrock-backup
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import os
import litellm

try:
    response = litellm.completion(
        model="anthropic/{{anthropic}}",
        api_key=os.environ["ANTHROPIC_API_KEY"].strip(),
        messages=[{"role": "user", "content": "Health check."}],
    )
except litellm.AuthenticationError as e:
    print(f"Anthropic rejected the API key: {e.message}")
except litellm.PermissionDeniedError as e:
    print(f"API key lacks permission for this model or workspace: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [错误诊断：提供商还是网关](/docs/proxy/error_diagnosis)
- [Anthropic 提供商文档](/docs/providers/anthropic)
- [错误参考：Anthropic Messages 路由](/docs/proxy/error_reference#errors-on-the-anthropic-messages-routes)
