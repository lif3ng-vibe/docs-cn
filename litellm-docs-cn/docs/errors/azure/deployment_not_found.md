---
title: "解决 Azure OpenAI 404 DeploymentNotFound 错误"
description: "让 Azure 部署名称、api_base URL 与 api_version 三者保持一致，解决 LiteLLM 中 Azure OpenAI 的 404 DeploymentNotFound（NotFoundError）。"
sidebar_label: "404 DeploymentNotFound"
slug: /errors/azure/deployment-not-found
keywords:
  [
    azure openai DeploymentNotFound,
    azure 404 resource not found,
    litellm azure NotFoundError,
    azure api_version mismatch,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Azure OpenAI `404 DeploymentNotFound`

当 `azure/` 后面传入的部署名称在目标 Azure OpenAI 资源中不存在、`api_base` 指向了错误的资源或包含了 LiteLLM 本就会自动追加的 `/openai/deployments/...` 路径段，或 `api_version` 不支持所调用的端点时，Azure OpenAI 会返回 HTTP `404` 与 `DeploymentNotFound`。

## 错误负载

```json
{
  "error": {
    "message": "litellm.NotFoundError: AzureException NotFoundError - The API deployment for this resource does not exist.",
    "type": "invalid_request_error",
    "param": null,
    "code": "404"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会匹配 `DeploymentNotFound`（以及来自 Azure 的 HTTP `404` 响应），并抛出 `litellm.NotFoundError`（继承自 `openai.NotFoundError`），带上 `llm_provider="azure"` 和 `status_code=404`。

## 修复：让部署名称、基础 URL 与 API 版本保持一致

请检查部署配置中的三个字段。第一，`model` 必须写成 `azure/<your-azure-deployment-name>`，其中 `<your-azure-deployment-name>` 是你在 Azure AI Foundry 中创建的部署名称，不一定是底层基础模型的名称。第二，把 `api_base` 设置为资源根地址（`https://<your-resource>.openai.azure.com/`）。第三，使用支持所调用端点的 `api_version`（例如结构化输出和较新的模型需要 `2024-10-21` 或更新版本）。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: openai-prod
    litellm_params:
      model: azure/my-prod-deployment
      api_base: https://your-resource.openai.azure.com/
      api_key: os.environ/AZURE_API_KEY
      api_version: "2024-10-21"
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import os
import litellm

try:
    response = litellm.completion(
        model="azure/my-prod-deployment",
        api_base="https://your-resource.openai.azure.com/",
        api_key=os.environ["AZURE_API_KEY"],
        api_version="2024-10-21",
        messages=[{"role": "user", "content": "Hello from Azure OpenAI."}],
    )
except litellm.NotFoundError as e:
    print(f"Verify Azure deployment name, api_base, and api_version: {e.message}")
```

</TabItem>
</Tabs>

注意：新建的 Azure OpenAI 部署在 Azure 完成预配置之前，可能在最长 5 分钟内持续返回 `DeploymentNotFound`。

## 相关指南

- [Azure OpenAI 提供商文档](/docs/providers/azure/)
- [Azure OpenAI 401 与 403 认证错误](/docs/errors/azure/authentication-error)
- [错误参考](/docs/proxy/error_reference)
