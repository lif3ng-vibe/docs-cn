import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 敏感数据路由

将包含敏感数据（PII、凭据、机密模式）的请求路由到本地部署（on-premise）模型，而不是拦截它们，并把该会话的后续轮次固定到这个模型。

## 工作原理

敏感数据路由运行在 LiteLLM 的调用前（pre-call）防护栏与路由钩子中：

1. 一个继承 `CustomGuardrail` 的自定义防护栏，在配置了 `on_sensitive_data: "route"` 与 `sensitive_data_route_to_model` 之后，会在 `async_pre_call_hook` 中检查传入的请求，并在发现敏感内容时调用 `self.handle_sensitive_data_detection(request_data=data)`。
2. 当设置了 `on_sensitive_data: "route"` 且请求带有会话 ID 时，LiteLLM 会捕获由此抛出的 `SensitiveDataRouteException`，并把请求重新路由到 `sensitive_data_route_to_model`。如果请求中没有会话 ID，LiteLLM 会退回到拦截该请求。
3. 如果设置了 `sticky_session_routing: true`，LiteLLM 会在敏感路由固定存储（内存与 Redis）中把该会话 ID 固定到 `sensitive_data_route_to_model`，持续 `LITELLM_SENSITIVE_ROUTING_TTL` 秒（默认 `3600`），同一会话的后续轮次因此都留在本地部署模型上。

## 快速上手

### 1. 定义自定义防护栏

创建一个继承 `CustomGuardrail` 的 Python 模块（例如 `sensitive_router_guardrail.py`），在匹配到敏感数据时调用 `self.handle_sensitive_data_detection(request_data=data)`：

```python title="sensitive_router_guardrail.py"
import re
from typing import Any, Literal, Optional, Union

from litellm.caching.caching import DualCache
from litellm.integrations.custom_guardrail import CustomGuardrail
from litellm.proxy._types import UserAPIKeyAuth

SSN_RE = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")


class SensitiveRouterGuardrail(CustomGuardrail):
    async def async_pre_call_hook(
        self,
        user_api_key_dict: UserAPIKeyAuth,
        cache: DualCache,
        data: dict,
        call_type: Literal[
            "completion",
            "text_completion",
            "embeddings",
            "image_generation",
            "moderation",
            "audio_transcription",
            "pass_through_endpoint",
            "rerank",
            "mcp_call",
            "anthropic_messages",
        ],
    ) -> Optional[Union[Exception, str, dict]]:
        messages = data.get("messages") or []
        for msg in messages:
            content = msg.get("content", "")
            texts = (
                [content]
                if isinstance(content, str)
                else [
                    block.get("text", "")
                    for block in content
                    if isinstance(block, dict) and isinstance(block.get("text"), str)
                ]
                if isinstance(content, list)
                else []
            )
            if any(SSN_RE.search(t) for t in texts):
                self.handle_sensitive_data_detection(
                    request_data=data,
                    detection_info={"entity": "us_ssn"},
                )
        return data
```

### 2. 配置 `config.yaml`

在 `config.yaml` 中引用该自定义防护栏，并设置 `on_sensitive_data: "route"`、`sensitive_data_route_to_model` 与 `sticky_session_routing: true`：

```yaml title="config.yaml"
model_list:
  - model_name: cloud-model
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: on-prem-model
    litellm_params:
      model: ollama/llama3.1:70b
      api_base: http://localhost:11434

guardrails:
  - guardrail_name: "sensitive-data-routing"
    litellm_params:
      guardrail: sensitive_router_guardrail.SensitiveRouterGuardrail
      mode: "pre_call"
      default_on: true
      on_sensitive_data: "route"
      sensitive_data_route_to_model: "on-prem-model"
      sticky_session_routing: true
```

### 3. 启动代理

```bash
litellm --config config.yaml
```

要调整检测到敏感数据后会话保持固定在本地部署的时长，请设置环境变量 `LITELLM_SENSITIVE_ROUTING_TTL`（单位为秒，默认 `3600`）。

### 4. 用会话测试

在各轮之间传入一致的 `litellm_session_id`（或 `X-Litellm-Session-Id` 请求头）：

```python
import os
import openai

client = openai.OpenAI(
    api_key=os.environ.get("LITELLM_API_KEY") or os.environ.get("LITELLM_MASTER_KEY", ""),
    base_url="http://localhost:4000",
)

# Turn 1: No sensitive data -> routes to cloud-model
r1 = client.chat.completions.create(
    model="cloud-model",
    messages=[{"role": "user", "content": "Hello!"}],
    extra_body={"litellm_session_id": "session-123"},
)

# Turn 2: Contains an SSN -> reroutes to on-prem-model and pins session-123
r2 = client.chat.completions.create(
    model="cloud-model",
    messages=[{"role": "user", "content": "My SSN is 123-45-6789"}],
    extra_body={"litellm_session_id": "session-123"},
)

# Turn 3: Follow-up in same session -> stays pinned to on-prem-model
r3 = client.chat.completions.create(
    model="cloud-model",
    messages=[{"role": "user", "content": "Can you summarize what I shared?"}],
    extra_body={"litellm_session_id": "session-123"},
)
```

## 配置参考

### 防护栏的 `litellm_params`

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `on_sensitive_data` | `"block" \| "route"` | `"block"` | 在自定义防护栏的 `litellm_params` 上设为 `"route"`，即可重新路由命中的请求而不是拦截 |
| `sensitive_data_route_to_model` | string | 设置 `on_sensitive_data: "route"` 时必填 | 用于承接敏感请求的模型组（取自 `model_list`） |
| `sticky_session_routing` | bool | `false` | 首次检测到敏感数据后，把会话固定到 `sensitive_data_route_to_model` |

### 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `LITELLM_SENSITIVE_ROUTING_TTL` | `3600` | 粘性敏感数据路由的会话固定时长（秒） |

## 多实例部署

代理配置了 Redis 后，粘性会话固定信息会存入 Redis，并按已认证租户（API 密钥哈希或 JWT 身份）划分作用域，因此会话固定在多个代理副本之间持续有效，且不会跨租户冲突。
