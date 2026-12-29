---
title: "解决 AWS Bedrock ValidationException（400）"
description: "解决 LiteLLM 中 AWS Bedrock ValidationException（HTTP 400），包括上下文窗口超限报错、不支持的参数以及格式错误的 thinking 或工具块。"
sidebar_label: "ValidationException (400)"
slug: /errors/bedrock/validation-exception
keywords:
  [
    aws bedrock validationexception,
    bedrock 400 error,
    bedrock context window exceeded,
    litellm bedrock drop_params,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# AWS Bedrock `ValidationException`（400）

当请求超出模型的上下文窗口、包含目标 Bedrock 模型不支持的参数、使用了在所选区域无效的模型标识符、调用了账户的数据保留模式不允许的模型，或违反了严格的消息顺序规则（例如 Claude `thinking` 块、`tool_use` / `tool_result` 配对）时，AWS Bedrock 会返回 `ValidationException`（HTTP `400`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.BadRequestError: BedrockException - {\"message\":\"Input is too long for requested model.\"}",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 在选择异常类之前会先检查 Bedrock 的错误字符串。当报错信息匹配已知的上下文长度模式（例如 `Input is too long for requested model` 或 `prompt is too long`）时，LiteLLM 抛出 `litellm.ContextWindowExceededError`，进而触发 `context_window_fallbacks`。当 Bedrock Converse 对默认 Converse 模型返回 `"The provided model identifier is invalid"` 时，LiteLLM 抛出 `litellm.NotFoundError`（HTTP `404`）。其余所有 `ValidationException` HTTP `400` 响应都映射为 `litellm.BadRequestError`。

## 修复：丢弃不支持的参数并配置上下文窗口回退

在多提供商环境下，两项设置能解决大多数 Bedrock `ValidationException` 失败。启用 `drop_params: true`，让 Bedrock 不接受的 OpenAI 特有请求参数在上游调用前被剥离；再配置 `context_window_fallbacks`，让超长提示词自动路由到更大上下文的部署。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-primary
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
      aws_region_name: us-east-1
  - model_name: large-context-fallback
    litellm_params:
      model: vertex_ai/{{gemini_pro}}
      vertex_project: my-gcp-project
      vertex_location: us-central1

litellm_settings:
  drop_params: true

router_settings:
  context_window_fallbacks:
    - bedrock-primary:
        - large-context-fallback
```

</TabItem>
<TabItem value="sdk" label="Python SDK（Router）">

```python showLineNumbers
import litellm
from litellm import Router

litellm.drop_params = True

router = Router(
    model_list=[
        {
            "model_name": "bedrock-primary",
            "litellm_params": {
                "model": "bedrock/us.anthropic.{{anthropic}}",
                "aws_region_name": "us-east-1",
            },
        },
        {
            "model_name": "large-context-fallback",
            "litellm_params": {
                "model": "vertex_ai/{{gemini_pro}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "us-central1",
            },
        },
    ],
    context_window_fallbacks=[{"bedrock-primary": ["large-context-fallback"]}],
)

try:
    response = router.completion(
        model="bedrock-primary",
        messages=[{"role": "user", "content": "Analyze this full transcript."}],
    )
except litellm.ContextWindowExceededError as e:
    print(f"Prompt exceeded all configured context windows: {e.message}")
except litellm.BadRequestError as e:
    print(f"Bedrock rejected request shape: {e.message}")
```

</TabItem>
</Tabs>

## 修复：data retention mode 'default' is not available for this model

如果报错信息为 `data retention mode 'default' is not available for this model`，说明该模型需要一种你的账户尚未设置的 AWS 数据保留模式。AWS 将 Claude Fable 5、Fable 5.1、Fable 5.2 与 Opus 5.6 列为需要该设置的模型。请在 LiteLLM 调用的每个区域里把模式设置为 `aws_review`；没有任何 LiteLLM 设置能代替这一步。具体命令及其对你数据的影响，参见[新版 Claude 模型的数据保留模式](/docs/providers/bedrock#data-retention-mode-for-newer-claude-models)。

```bash
aws bedrock put-account-data-retention --mode aws_review --region us-east-1
```

## 修复：不支持按需吞吐量

如果报错提到较新的 Bedrock 模型 `on-demand throughput isn't supported`，请改用跨区域推理配置文件 ID（`bedrock/us.anthropic.<model>` 或 `bedrock/eu.anthropic.<model>`），而不要使用裸的区域基础模型 ID。

## 相关指南

- [AWS Bedrock 提供商文档](/docs/providers/bedrock)
- [回退机制（提供商故障转移）](/docs/proxy/reliability)
- [异常映射](/docs/exception_mapping)
