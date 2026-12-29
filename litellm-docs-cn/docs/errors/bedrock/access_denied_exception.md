---
title: "解决 AWS Bedrock AccessDeniedException（403）"
description: "通过修复 IAM 调用权限、模型访问授权与跨区域推理配置文件 ARN，解决 LiteLLM 中 AWS Bedrock 的 AccessDeniedException（HTTP 403）。"
sidebar_label: "AccessDeniedException（403）"
slug: /errors/bedrock/access-denied-exception
keywords:
  [
    aws bedrock accessdeniedexception,
    bedrock 403 error,
    bedrock iam permissions,
    litellm bedrock permission denied,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# AWS Bedrock `AccessDeniedException`（403）

当 IAM 主体对目标模型 ARN 缺少 `bedrock:InvokeModel` 或 `bedrock:InvokeModelWithResponseStream` 权限、目标 AWS 区域尚未启用该模型，或者 AWS Organizations 的 SCP 或 VPC 端点策略拦截了这次调用时，AWS Bedrock 会返回 `AccessDeniedException`（HTTP `403`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.PermissionDeniedError: BedrockException PermissionDeniedError - {\"message\":\"You don't have access to the model with the specified model ID.\"}",
    "type": "permission_denied",
    "param": null,
    "code": "403"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会匹配 Bedrock 响应中的 `AccessDeniedException`，并抛出 `litellm.PermissionDeniedError`（HTTP `403`，继承自 `openai.PermissionDeniedError`）。如果 AWS 凭证缺失或已过期（报错为 `Unable to locate credentials` 或 `The security token included in the request is invalid`），LiteLLM 会改抛 `litellm.AuthenticationError`（HTTP `401`）。

由于 `403` 属于配置或 IAM 权限错误，LiteLLM 默认不会在同一个部署上重试。

## 修复：核查 IAM 角色、区域与跨区域配置文件的权限

在 AWS 侧排查三个常见原因。第一，确认 IAM 策略同时授予了推理配置文件 ARN 和底层基础模型 ARN 的 `bedrock:InvokeModel` 与 `bedrock:InvokeModelWithResponseStream` 权限；如果使用 `us.` 或 `eu.` 开头的跨区域推理配置文件，则每个目标区域都要覆盖。第二，确认该模型已在 Bedrock Model Access 中对 LiteLLM 配置的那个 `aws_region_name` 启用。第三，如果你是代入（assume）跨账号角色，请显式传入 `aws_role_name`，让 LiteLLM 代入拥有 Bedrock 访问权限的那个角色，而不是宿主机的默认实例角色。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-claude
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
      aws_role_name: arn:aws:iam::123456789012:role/BedrockInvokeRole
      aws_session_name: litellm-gateway
  - model_name: claude-backup
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  fallbacks:
    - bedrock-claude:
        - claude-backup
```

</TabItem>
<TabItem value="sdk" label="Python SDK">

```python showLineNumbers
import litellm

try:
    response = litellm.completion(
        model="bedrock/us.anthropic.{{anthropic}}",
        messages=[{"role": "user", "content": "Hello from Bedrock."}],
        aws_region_name="us-east-1",
        aws_role_name="arn:aws:iam::123456789012:role/BedrockInvokeRole",
    )
except litellm.PermissionDeniedError as e:
    print(f"Check IAM policy and Bedrock model access in region: {e.message}")
except litellm.AuthenticationError as e:
    print(f"Check AWS credentials or STS session token: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [AWS Bedrock 提供商文档](/docs/providers/bedrock)
- [错误诊断：提供商还是网关](/docs/proxy/error_diagnosis)
- [AWS Bedrock ThrottlingException（429）](/docs/errors/bedrock/throttling-exception)
