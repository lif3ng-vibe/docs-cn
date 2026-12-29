---
title: "解决 Vertex AI 400 INVALID_ARGUMENT 错误"
description: "在 LiteLLM 中解决 Google Vertex AI 与 Gemini 的 HTTP 400 INVALID_ARGUMENT 错误，涵盖负载大小限制、工具 Schema 校验以及不支持的 OpenAI 参数。"
sidebar_label: "400 INVALID_ARGUMENT"
slug: /errors/vertex-ai/invalid-argument
keywords:
  [
    vertex ai 400 invalid_argument,
    gemini invalid_argument error,
    vertex ai request payload size exceeds,
    litellm vertex ai drop_params,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# Google Vertex AI `400 INVALID_ARGUMENT`

当请求超出负载或 Token 限制、发送了 Gemini 不支持的 OpenAI 参数、在函数调用工具定义里使用了 Vertex AI 拒绝的 JSON Schema 关键字（例如 `additionalProperties` 或不支持的 `$ref` 结构），或者传入了无效的多模态附件 URI 时，Google Vertex AI 会返回 HTTP `400`（`INVALID_ARGUMENT`）。

## 错误负载

```json
{
  "error": {
    "message": "litellm.BadRequestError: Vertex_aiException - {\"error\":{\"code\":400,\"message\":\"Request contains an invalid argument.\",\"status\":\"INVALID_ARGUMENT\"}}",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 会先检查 Vertex AI 错误字符串的内容：
- `400 Request payload size exceeds` 与已知上下文窗口超限消息会抛出 `litellm.ContextWindowExceededError`，进而触发 `context_window_fallbacks`。
- `The response was blocked.` 与 `Output blocked by content filtering policy` 会抛出 `litellm.ContentPolicyViolationError`，进而触发 `content_policy_fallbacks`。
- 其余 HTTP `400` `INVALID_ARGUMENT` 响应均抛出 `litellm.BadRequestError`。

## 修复：启用 `drop_params` 并处理负载与政策拒绝

启用 `drop_params: true`，让既有 OpenAI SDK 客户端发送的 OpenAI 专属参数在 LiteLLM 调用 Vertex AI 之前被自动移除。对超大的 Vertex AI 请求（`400 Request payload size exceeds`，或超出 Gemini 的 1,048,576 Token 输入上限），请裁剪提示词，或改用 `gs://` Cloud Storage URI 引用大体积媒体文件而不是内联 base64；如果 Vertex AI 拦截了响应（`ContentPolicyViolationError`），则配置 `content_policy_fallbacks`。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: gemini-default
    litellm_params:
      model: vertex_ai/{{gemini_flash}}
      vertex_project: my-gcp-project
      vertex_location: us-central1
  - model_name: claude-fallback
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

litellm_settings:
  drop_params: true

router_settings:
  content_policy_fallbacks:
    - gemini-default:
        - claude-fallback
```

</TabItem>
<TabItem value="sdk" label="Python SDK（Router）">

```python showLineNumbers
import os
import litellm
from litellm import Router

litellm.drop_params = True

router = Router(
    model_list=[
        {
            "model_name": "gemini-default",
            "litellm_params": {
                "model": "vertex_ai/{{gemini_flash}}",
                "vertex_project": "my-gcp-project",
                "vertex_location": "us-central1",
            },
        },
        {
            "model_name": "claude-fallback",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
            },
        },
    ],
    content_policy_fallbacks=[{"gemini-default": ["claude-fallback"]}],
)

try:
    response = router.completion(
        model="gemini-default",
        messages=[{"role": "user", "content": "Extract structured fields from this document."}],
    )
except litellm.ContextWindowExceededError as e:
    print(f"Request exceeded payload or context window limit; trim input or use gs:// URIs: {e.message}")
except litellm.BadRequestError as e:
    print(f"Vertex AI rejected request parameters or tool schema: {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [Vertex AI 提供商文档](/docs/providers/vertex)
- [异常映射](/docs/exception_mapping)
- [回退（提供商故障转移）](/docs/proxy/reliability)
