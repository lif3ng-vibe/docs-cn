---
title: "解决 OpenAI 500 InternalServerError 与 503 ServiceUnavailableError"
description: "在 LiteLLM 中通过重试、部署冷却与跨提供商故障转移，从 OpenAI HTTP 500 server_error 和 503 server_is_overloaded 故障中恢复。"
sidebar_label: "500 与 503 服务器错误"
slug: /errors/openai/server-error
keywords:
  [
    openai 500 server_error,
    openai 503 service unavailable,
    openai server_is_overloaded,
    litellm InternalServerError,
  ]
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

{/* keep-version-note */}

# OpenAI `500` 与 `503` 服务器错误

当 OpenAI 的推理服务器遇到瞬时内部故障或容量突增时，会返回 HTTP `500`（`server_error`）或 HTTP `503`（`service_unavailable_error` / `server_is_overloaded`）。这类故障与你的请求负载无关，应当带退避地重试，或故障转移到其他提供商。

## 错误负载

```json
{
  "error": {
    "message": "litellm.InternalServerError: InternalServerError: OpenAIException - The server had an error while processing your request. Sorry about that!",
    "type": "server_error",
    "param": null,
    "code": "500"
  }
}
```

## LiteLLM 如何映射该错误

LiteLLM 把 OpenAI 的 `500` 错误映射为 `litellm.InternalServerError`（继承自 `openai.InternalServerError`），把 `503` 错误映射为 `litellm.ServiceUnavailableError`。注意：尚未到达 OpenAI 就发生的网络或 DNS 故障同样会以 HTTP `500` 呈现，`error.message` 里是 `Connection error.`；参见[错误参考：HTTP 状态码](/docs/proxy/error_reference#http-status-codes)。

当流式请求在 HTTP `200` 已发出之后于流中途失败时，LiteLLM 会发出一帧 SSE `data: {"error": ...}`，而不是改变 HTTP 状态码。参见[流式错误](/docs/proxy/error_reference#streaming-errors)。

## 修复：配置重试、冷却与提供商故障转移

把 `num_retries`、`allowed_fails`、`cooldown_time` 与跨提供商的 `fallbacks` 条目组合起来，OpenAI 的瞬时故障就能自动恢复，`500`/`503` 错误不会冒泡到最终用户。

<Tabs>
<TabItem value="proxy" label="AI 网关（config.yaml）">

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: chat-primary
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: chat-backup
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  num_retries: 2
  allowed_fails: 3
  cooldown_time: 30
  fallbacks:
    - chat-primary:
        - chat-backup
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
            "model_name": "chat-primary",
            "litellm_params": {
                "model": "openai/{{openai_large}}",
                "api_key": os.environ["OPENAI_API_KEY"],
            },
        },
        {
            "model_name": "chat-backup",
            "litellm_params": {
                "model": "anthropic/{{anthropic}}",
                "api_key": os.environ["ANTHROPIC_API_KEY"],
            },
        },
    ],
    num_retries=2,
    allowed_fails=3,
    cooldown_time=30,
    fallbacks=[{"chat-primary": ["chat-backup"]}],
)

try:
    response = router.completion(
        model="chat-primary",
        messages=[{"role": "user", "content": "Summarize this incident."}],
    )
except (litellm.InternalServerError, litellm.ServiceUnavailableError) as e:
    print(f"Primary and backup providers failed: {e.status_code} {e.message}")
```

</TabItem>
</Tabs>

## 相关指南

- [错误参考：重试与回退](/docs/proxy/error_reference#retries-and-fallbacks)
- [错误参考：流式错误](/docs/proxy/error_reference#streaming-errors)
- [回退（提供商故障转移）](/docs/proxy/reliability)
