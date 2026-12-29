---
title: "用 PTU 溢出与多区域路由解决 Azure OpenAI 429 RateLimitError"
description: "在 LiteLLM 中处理 Azure OpenAI HTTP 429 RateLimitError：按优先级从 PTU 溢出到按量付费、多区域负载均衡与自动冷却。"
sidebar_label: "429 RateLimitError"
slug: /errors/azure/rate-limit-error
keywords:
  [
    azure openai 429 rate limit,
    azure ptu spillover,
    litellm azure load balancing,
    azure openai throttling,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Azure OpenAI `429 RateLimitError`

当某个部署超出其分配的每分钟 Token 数（TPM）或每分钟请求数（RPM）配额，或预置吞吐量单位（PTU）部署达到 100% 利用率时，Azure OpenAI 会返回 HTTP `429`。

## 错误负载

```json
{
  "error": {
    "message": "litellm.RateLimitError: AzureException - Requests to the ChatCompletions_Create Operation under Azure OpenAI API have exceeded token rate limit of your current OpenAI S0 pricing tier.",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 Azure OpenAI 的 `429` 响应映射为 `litellm.RateLimitError`（`status_code=429`、`llm_provider="azure"`）。在包含多个部署的模型组上，LiteLLM Router 会自动冷却被限流的部署，并把后续请求路由到同组的健康部署或下一个优先级 `order`。

## 修复：PTU 到 PayGo 的优先级溢出与多区域池化

在预置吞吐量（PTU）部署上设置 `order: 1`，在其他 Azure 区域的按量付费（PayGo）部署上设置 `order: 2`，这样 LiteLLM 会优先用满你预付费的 PTU 容量，并在 Azure 返回 `429` 时自动把溢出流量转投 PayGo。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: azure-prod
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://your-ptu-eastus.openai.azure.com/
      api_key: os.environ/AZURE_PTU_API_KEY
      api_version: "2024-10-21"
      order: 1
  - model_name: azure-prod
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://your-paygo-westus.openai.azure.com/
      api_key: os.environ/AZURE_PAYGO_API_KEY
      api_version: "2024-10-21"
      order: 2

router_settings:
  enable_pre_call_checks: true
  num_retries: 2
  cooldown_time: 30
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
            "model_name": "azure-prod",
            "litellm_params": {
                "model": "azure/{{openai_large}}",
                "api_base": "https://your-ptu-eastus.openai.azure.com/",
                "api_key": os.environ["AZURE_PTU_API_KEY"],
                "api_version": "2024-10-21",
                "order": 1,
            },
        },
        {
            "model_name": "azure-prod",
            "litellm_params": {
                "model": "azure/{{openai_large}}",
                "api_base": "https://your-paygo-westus.openai.azure.com/",
                "api_key": os.environ["AZURE_PAYGO_API_KEY"],
                "api_version": "2024-10-21",
                "order": 2,
            },
        },
    ],
    enable_pre_call_checks=True,
    num_retries=2,
    cooldown_time=30,
)

try:
    response = router.completion(
        model="azure-prod",
        messages=[{"role": "user", "content": "Generate a quarterly summary."}],
    )
except litellm.RateLimitError as e:
    print(f"Both PTU and PayGo Azure deployments were throttled: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Azure OpenAI 提供商文档](/docs/providers/azure/)
- [负载均衡与优先级排序](/docs/proxy/load_balancing)
- [错误参考：这是哪种 429？](/docs/proxy/error_reference#which-429-is-this)
