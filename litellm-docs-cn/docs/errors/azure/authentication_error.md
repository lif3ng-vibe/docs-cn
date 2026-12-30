---
title: "解决 Azure OpenAI 401 与 403 认证错误"
description: "解决 LiteLLM 中 Azure OpenAI 的 401 Unauthorized 与 403 PermissionDenied 错误，覆盖 API 密钥、Microsoft Entra ID 令牌与 RBAC 角色分配。"
sidebar_label: "401 与 403 认证错误"
slug: /errors/azure/authentication-error
keywords:
  [
    azure openai 401 unauthorized,
    azure openai 403 permission denied,
    azure entra id cognitive services openai user,
    litellm azure authenticationerror,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Azure OpenAI `401` 与 `403` 认证错误

当 `api_key` 不属于 `api_base` 所指的资源、Azure 资源已禁用本地 API 密钥认证而改用 Microsoft Entra ID，或 Entra ID 主体缺少 `Cognitive Services OpenAI User` RBAC 角色时，Azure OpenAI 会返回 HTTP `401`（`Unauthorized` / `Access denied due to invalid subscription key`）。当某些端点上的 RBAC 权限校验失败、Azure 专用终结点或防火墙规则挡住了网关的出口 IP，或资源已被暂停时，则返回 HTTP `403`。

## 错误负载

```json
{
  "error": {
    "message": "litellm.AuthenticationError: AzureException AuthenticationError - Access denied due to invalid subscription key or wrong API endpoint.",
    "type": "invalid_request_error",
    "param": null,
    "code": "401"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 Azure HTTP `401` 与密钥缺失错误映射为 `litellm.AuthenticationError`（`status_code=401`、`llm_provider="azure"`）。Azure HTTP `403` 响应则落入 `litellm.APIError`，带 `status_code=403`（`llm_provider="azure"`）。两者都不会在同一部署上重试。

## 修复：让凭证与资源的认证模式保持一致（API 密钥 vs Entra ID）

确认你的 Azure OpenAI 资源是否设置了 `disableLocalAuth: true`。如果本地认证仍然启用，就通过 `os.environ/AZURE_API_KEY` 传入与资源匹配的 `AZURE_API_KEY`。如果本地认证已被禁用（企业版 Azure 订阅的标准做法），则使用 Microsoft Entra ID 认证（`azure_ad_token`，或通过 `azure_ad_token_provider` 使用 `DefaultAzureCredential`），并给该主体在这台 Azure 资源上分配 **Cognitive Services OpenAI User** 角色。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: azure-prod
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://your-resource.openai.azure.com/
      api_version: "2024-10-21"
      # Use api_key when local auth is enabled, or configure Entra ID:
      api_key: os.environ/AZURE_API_KEY
```

</TabItem>
<TabItem value="sdk" label="Python SDK（Entra ID）">

```python showLineNumbers
import litellm
from azure.identity import DefaultAzureCredential, get_bearer_token_provider

token_provider = get_bearer_token_provider(
    DefaultAzureCredential(),
    # Use "https://ai.azure.com/.default" for Azure AI Foundry resources,
    # or "https://cognitiveservices.azure.com/.default" for classic *.openai.azure.com resources.
    "https://cognitiveservices.azure.com/.default",
)

try:
    response = litellm.completion(
        model="azure/{{openai_large}}",
        api_base="https://your-resource.openai.azure.com/",
        api_version="2024-10-21",
        azure_ad_token_provider=token_provider,
        messages=[{"role": "user", "content": "Health check."}],
    )
except litellm.AuthenticationError as e:
    print(f"Azure rejected the API key or Entra ID token: {e.message}")
except litellm.APIError as e:
    if e.status_code == 403:
        print(f"Check Cognitive Services OpenAI User RBAC role and firewall rules: {e.message}")
    else:
        raise
```

</TabItem>
</Tabs>

如果你的 Azure OpenAI 部署跨多个使用不同密钥的 Azure 资源调用 Responses API，并返回 `400 invalid_encrypted_content`，请在 `router_settings.optional_pre_call_checks` 下启用 `encrypted_content_affinity`，让后续轮次固定在创建加密条目的那台资源上。

## 相关指南

- [Azure OpenAI 提供商文档](/docs/providers/azure)
- [Azure OpenAI 404 DeploymentNotFound](/docs/errors/azure/deployment-not-found)
- [错误诊断：提供商还是网关](/docs/proxy/error_diagnosis)
