---
title: "Morph API 搭配 LiteLLM：对话补全与 Fast Apply"
sidebar_label: "Morph"
description: "通过 LiteLLM 运行 Morph 的开放权重模型 Kimi K3、GLM-5.3 与 DeepSeek V4.1 Flash，支持工具调用、推理力度与前缀缓存，也可用 Fast Apply 应用代码修改。"
---

# Morph

通过 LiteLLM 使用 [Morph](https://www.morphllm.com/)，可以使用其开放权重对话模型与 Fast Apply 代码修改。设置 `MORPH_API_KEY`，并在模型 ID 前加 `morph/` 前缀。LiteLLM 默认使用 `https://api.morphllm.com/v1`。

## 快速上手

在 [Morph 仪表板](https://www.morphllm.com/dashboard/api-keys)创建密钥，然后在环境中设置。

```bash
pip install -U 'litellm[proxy]'
export MORPH_API_KEY="<your-morph-api-key>"
```

```python
from litellm import completion

response = completion(
    model="morph/morph-dsv41flash",
    messages=[{"role": "user", "content": "Write a Python function that adds two numbers."}],
)
print(response.choices[0].message.content)
```

## 开放权重模型

Morph 为以下模型标注了 1M token 的上下文窗口。在 SDK 调用或代理配置中请使用精确的 LiteLLM 模型字符串。

| 模型 | LiteLLM 模型字符串 |
| --- | --- |
| Kimi K3 | `morph/morph-kimik3` |
| Kimi K3 Fast | `morph/morph-kimik3-fast` |
| GLM-5.3 | `morph/morph-glm53-744b` |
| GLM-5.3-Flash | `morph/morph-glm53flash` |
| DeepSeek V4.1 Flash | `morph/morph-dsv41flash` |
| DeepSeek V4.1 Flash 1017 | `morph/morph-dsv41flash-1017` |
| DeepSeek V4.1 Flash Abliterated | `morph/morph-dsv41flash-abliterated` |
| DeepSeek V4 Flash 0731 | `morph/morph-dsv4flash` |

abliterated 模型需要[获得 Morph 的批准](https://docs.morphllm.com/sdk/components/fast-models#deepseek-uncensored)。模型可用性还取决于你的账户配额与提供商的可用容量。

开放权重模型支持工具调用、`response_format` 与 `reasoning_effort`。DeepSeek V4.1 Flash 默认开启推理；使用 `reasoning_effort="none"` 可将其关闭，省略该参数则采用 Morph 的默认行为。

## 使用 AI 网关

把这份部署加进 `config.yaml`。

```yaml
model_list:
  - model_name: morph-deepseek
    litellm_params:
      model: morph/morph-dsv41flash
      api_key: os.environ/MORPH_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

生成一个网关密钥，然后在同一环境中导出两个密钥并启动网关。Morph 密钥用于对上游请求做认证；LiteLLM 密钥用于让你的应用通过网关认证。

```bash
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
litellm --config config.yaml --port 4000
```

向本地网关发送请求。响应中的 `choices[0].message.content` 是模型回答，`usage` 是 token 统计。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "morph-deepseek",
    "messages": [{"role": "user", "content": "Reply with exactly OK."}],
    "reasoning_effort": "none"
  }'
```

对于共享部署，请给应用发放[虚拟密钥（virtual key）](../proxy/virtual_keys.md)，而不是网关的主密钥。

## 流式与前缀缓存

Morph 会自动缓存匹配的提示词前缀。请在多轮之间保持系统提示词、工具定义与既有消息不变，并为每段对话发送一个唯一的 `x-session-id` 以提升 worker 亲和性。

```python
from uuid import uuid4
from litellm import completion

session_id = str(uuid4())

response = completion(
    model="morph/morph-dsv41flash",
    messages=[{"role": "user", "content": "Explain Python generators."}],
    extra_headers={"x-session-id": session_id},
    stream=True,
    stream_options={"include_usage": True},
)

for chunk in response:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="")
    if chunk.usage:
        print(chunk.usage)
```

同一对话的后续轮次请复用该 `session_id`，不要在不相关的对话之间共用一个值。`prompt_cache_key` 同样受支持，但 Morph 把它标注为区域放置提示，而 `x-session-id` 才是选择 worker 的依据。

`usage.prompt_tokens` 同时包含缓存与未缓存的输入。`usage.prompt_tokens_details.cached_tokens` 统计被复用的 token。LiteLLM 按模型目录费率计算成本：

```text
uncached input = prompt_tokens - cached_tokens
cost = uncached input * input rate
     + cached_tokens * cache-read rate
     + completion_tokens * output rate
```

Morph 对新前缀按普通输入费率计费，不收缓存写入附加费。在我们测试的 Chat Completions 响应中，Morph 并不单独上报缓存创建的 token 数。LiteLLM 也不会假定每个未缓存 token 都被写入了缓存。推理 token 计入计费输出。

另见 Morph 的[定价页](https://www.morphllm.com/pricing)与[缓存指南](https://docs.morphllm.com/sdk/components/caching)。LiteLLM 目录采用定价页与缓存指南的数据。Morph 的[机器可读目录](https://www.morphllm.com/api/models/json)目前对若干模型列出了不同费率。在 Morph 统一这些数据源之前，请把 LiteLLM 算出的成本视为估算值，并以你的 Morph 账户账单为准。

## 工具与结构化输出

`tools` 与 `tool_choice` 使用 OpenAI 的工具格式。若要求严格的响应结构，请传入 JSON schema。

```python
from litellm import completion

response = completion(
    model="morph/morph-dsv41flash",
    messages=[{"role": "user", "content": "Return JSON with status equal to ok."}],
    response_format={
        "type": "json_schema",
        "json_schema": {
            "name": "status",
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {"status": {"type": "string", "enum": ["ok"]}},
                "required": ["status"],
                "additionalProperties": False,
            },
        },
    },
)
print(response.choices[0].message.content)
```

## Fast Apply

`morph/morph-v3-fast` 与 `morph/morph-v3-large` 用于把修改应用到既有代码。给它们一条指令、原始代码和拟议更新即可。它们使用的提示词与对话模型不同，也不支持上文那些仅限对话模型的选项。

```python
from litellm import completion

response = completion(
    model="morph/morph-v3-fast",
    messages=[{
        "role": "user",
        "content": """<instruction>Change the greeting to Hello, world!</instruction>
<code>print("Hello")</code>
<update>print("Hello, world!")</update>""",
    }],
)
print(response.choices[0].message.content)
```

使用 `stream=True` 可以流式返回修改结果。提示词要求详见 [Morph 的 Fast Apply 指南](https://docs.morphllm.com/sdk/components/fast-apply)。

## 端点与错误处理

用 `api_base` 或 `MORPH_API_BASE` 覆盖 API 地址。不使用环境变量时，可用 `api_key` 显式传入密钥。

`401` 表示认证问题。`402` 且信息为 `Monthly quota exceeded` 时需要购买更多 Morph 配额。`429` 可能是速率限制，也可能是模型容量不可用；请遵循提供商的重试建议。
