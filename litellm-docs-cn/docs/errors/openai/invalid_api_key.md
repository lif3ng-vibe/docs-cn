---
title: "解决 OpenAI 401 invalid_api_key（AuthenticationError）"
description: "区分上游 OpenAI 密钥失效与 LiteLLM 网关虚拟密钥错误，解决 OpenAI 401 invalid_api_key 与 LiteLLM AuthenticationError。"
sidebar_label: "401 invalid_api_key"
slug: /errors/openai/invalid-api-key
keywords:
  [
    openai 401 invalid_api_key,
    openai incorrect api key provided,
    litellm authenticationerror,
    litellm openai 401,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# OpenAI `401 invalid_api_key`（`AuthenticationError`）

通过 LiteLLM 调用 OpenAI 时收到 HTTP `401`，意味着要么是部署上配置的上游 `OPENAI_API_KEY` 被 OpenAI 拒绝（已吊销、录入有误，或缺少组织/项目权限），要么是客户端向网关发送了无效的 LiteLLM 虚拟密钥（virtual key）。

## 错误负载

上游 OpenAI 密钥被拒时，`error.message` 会点名 `OpenAIException`：

```json
{
  "error": {
    "message": "litellm.AuthenticationError: OpenAIException - Incorrect API key provided: sk-your-key. You can find your API key at https://platform.openai.com/account/api-keys.",
    "type": "invalid_request_error",
    "param": null,
    "code": "invalid_api_key"
  }
}
```

如果 `error.message` 里没有 `OpenAIException`，且 `error.type` 是 `token_not_found_in_db`、`expired_key` 或 `auth_error`，说明 LiteLLM AI 网关在联系 OpenAI 之前就拒绝了客户端的虚拟密钥。参见[错误诊断](/docs/proxy/error_diagnosis)。

## LiteLLM 如何映射该错误

LiteLLM 把上游 OpenAI 的 `401` 错误映射为 `litellm.AuthenticationError`（继承自 `openai.AuthenticationError`），带上 `llm_provider="openai"` 和 `status_code=401`。LiteLLM 不会在同一部署上重试 `401`，因为用同一个凭证重复调用仍会失败。

## 修复：规范引用环境变量，避免使用过期密钥

把提供商凭证放进环境变量（`os.environ/OPENAI_API_KEY`），不要在 `config.yaml` 里硬编码字面量；并确认在 Kubernetes 或 Docker 中挂载密钥时没有混入尾随空格或换行符。如果你同时使用多个 OpenAI 项目或组织，还可以配置一个备用部署，这样某把密钥被吊销时不会拖垮整个模型组。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: openai-prod
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
      organization: os.environ/OPENAI_ORG_ID
  - model_name: openai-backup
    litellm_params:
      model: azure/{{openai_large}}
      api_base: https://your-resource.openai.azure.com/
      api_key: os.environ/AZURE_API_KEY
      api_version: "2024-10-21"

router_settings:
  fallbacks:
    - openai-prod:
        - openai-backup
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import os
import litellm

try:
    response = litellm.completion(
        model="openai/{{openai_large}}",
        api_key=os.environ["OPENAI_API_KEY"].strip(),
        messages=[{"role": "user", "content": "Health check."}],
    )
except litellm.AuthenticationError as e:
    print(f"OpenAI rejected the API key: {e.message}")
```

</TabItem>
</Tabs>

在运行中的网关上轮换 `OPENAI_API_KEY` 时，请更新环境变量或密钥管理器条目，然后重新加载该部署（如果模型存放在数据库里，也可以通过 `/model/update` 更新模型凭证）。

## 相关指南

- [错误诊断：提供商还是网关](/docs/proxy/error_diagnosis)
- [OpenAI 提供商文档](/docs/providers/openai)
- [错误参考：网关错误类型](/docs/proxy/error_reference#gateway-error-types)
