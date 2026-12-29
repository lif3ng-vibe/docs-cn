---
title: "解决 Azure OpenAI 内容过滤器错误（ResponsibleAIPolicyViolation）"
description: "在 LiteLLM 中处理 Azure OpenAI 400 content_filter 与 ResponsibleAIPolicyViolation 错误，查看 innererror 过滤详情，并配置 content_policy_fallbacks。"
sidebar_label: "内容过滤器（400）"
slug: /errors/azure/content-filter
keywords:
  [
    azure openai content_filter,
    ResponsibleAIPolicyViolation,
    azure content policy violation,
    litellm ContentPolicyViolationError,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Azure OpenAI 内容过滤器错误（`ResponsibleAIPolicyViolation`）

当提示词或生成的补全触发了 Azure AI Foundry 的内容过滤策略（仇恨、暴力、性、自残或越狱检测）时，Azure OpenAI 会返回 HTTP `400`，并带有 `code: "content_filter"` 与 `innererror.code: "ResponsibleAIPolicyViolation"`（或 `ContentFiltered`）。

## 错误负载

LiteLLM 会把 Azure 结构化的 `innererror` 过滤明细保留在 `error.provider_specific_fields` 里：

```json
{
  "error": {
    "message": "litellm.ContentPolicyViolationError: AzureException - The response was filtered due to the prompt triggering Azure OpenAI's content management policy.",
    "type": "invalid_request_error",
    "param": null,
    "code": "content_filter",
    "provider_specific_fields": {
      "innererror": {
        "code": "ResponsibleAIPolicyViolation",
        "content_filter_result": {
          "hate": { "filtered": true, "severity": "high" },
          "jailbreak": { "filtered": false, "detected": false },
          "self_harm": { "filtered": false, "severity": "safe" },
          "sexual": { "filtered": false, "severity": "safe" },
          "violence": { "filtered": false, "severity": "safe" }
        }
      }
    }
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会把 Azure 的结构化错误码（`content_filter`、`content_policy_violation`，以及内部错误码 `ResponsibleAIPolicyViolation` / `ContentFiltered`），连同 Azure 安全系统的错误短语（`content_filter_policy` 与过滤消息），统一归一化为 `litellm.ContentPolicyViolationError`（HTTP `400`，`litellm.BadRequestError` 的子类），并会在 `e.provider_specific_fields` 里填入 `inner_error`、旧版 `innererror` 与 `azure_error`。

<SinceVersion v="1.117.0" /> 在 `azure/` 部署上发起的图像生成或图像编辑调用，若 Azure 以 `400` 与 `code: "moderation_blocked"` 拒绝，同样会抛出 `litellm.ContentPolicyViolationError`，因此 `content_policy_fallbacks` 也适用于被拦截的图像提示词。更早的版本会抛出 `litellm.BadRequestError`。

## 解决办法：检查 `provider_specific_fields` 或配置 `content_policy_fallbacks`

查看 `e.provider_specific_fields["innererror"]["content_filter_result"]`，可以记录下具体是哪个类别触发了过滤。如果 Azure 默认过滤器在特定领域的提示词（如医疗、法律或安全分析）上出现误伤，可以在 Azure AI Foundry 里调整自定义内容过滤器，或通过 `content_policy_fallbacks` 把 `ContentPolicyViolationError` 路由到备用部署。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: azure-prod
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://your-resource.openai.azure.com/
      api_key: os.environ/AZURE_API_KEY
      api_version: "2024-10-21"
  - model_name: openai-fallback
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

router_settings:
  content_policy_fallbacks:
    - azure-prod:
        - openai-fallback
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import os
import litellm
from litellm.exceptions import ContentPolicyViolationError

try:
    response = litellm.completion(
        model="azure/{{openai_large}}",
        api_base="https://your-resource.openai.azure.com/",
        api_key=os.environ["AZURE_API_KEY"],
        api_version="2024-10-21",
        messages=[{"role": "user", "content": "Analyze this incident report."}],
    )
except ContentPolicyViolationError as e:
    fields = e.provider_specific_fields or {}
    inner = fields.get("inner_error") or fields.get("innererror") or {}
    filter_result = inner.get("content_filter_result") or {}
    print(f"Azure filter code: {inner.get('code')}, results: {filter_result}")
```

</TabItem>
</Tabs>

## 相关指南

- [异常映射：Azure 内容策略内部错误](/docs/exception_mapping#accessing-provider-specific-error-details)
- [Azure OpenAI 提供商文档](/docs/providers/azure/)
- [回退机制：内容策略回退](/docs/proxy/reliability)
