---
title: "LiteLLM 上的 BigModel（智谱 AI）API"
sidebar_label: "BigModel (Zhipu AI)"
description: "在 Python SDK 或 AI 网关上运行 BigModel（智谱 AI）的 GLM-5.3、Flash 与 FlashX，支持思考模式、推理力度以及 Responses 与 Messages API。"
---

# BigModel (Zhipu AI)

<SinceVersion v="1.109.0" />

国内 BigModel 平台使用 `bigmodel/`，国际版 Z.AI 使用 `zai/`。两个平台各自使用自己的凭据与默认 URL。

## API 密钥

在 [BigModel 账户](https://bigmodel.cn/)中创建 API 密钥，并在运行 LiteLLM 的环境中设置它。

```bash
export BIGMODEL_API_KEY="YOUR_BIGMODEL_API_KEY"
pip install litellm
```

## 使用示例

```python
from litellm import completion

response = completion(
    model="bigmodel/glm-5.3",
    messages=[{"role": "user", "content": "Hello"}],
    thinking={"type": "enabled"},
    reasoning_effort="low",
)
print(response.choices[0].message.content)
print(response.usage)
```

无需设置 `api_base`。调用成功后会返回助手回复和 token 用量。

## 使用示例 - 流式

```python
from litellm import completion

stream = completion(
    model="bigmodel/glm-5.3",
    messages=[{"role": "user", "content": "Hello"}],
    reasoning_effort="low",
    stream=True,
    stream_options={"include_usage": True},
)
for chunk in stream:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="")
    if getattr(chunk, "usage", None):
        print(chunk.usage)
```

## Responses API

```python
from litellm import responses

response = responses(
    model="bigmodel/glm-5.3",
    input="Hello",
    reasoning={"effort": "low"},
    store=True,
)
print(response.output)
print(response.usage)
```

如果需要继续对话、检索或删除，请设置 `store=True`，并使用 LiteLLM 返回的响应 ID。BigModel 的保留期为七天，且不支持取消、压缩（compact）、原生 WebSocket 以及 `file_search`。

## Anthropic Messages API

使用 Messages SDK 的异步入口。

```python
import asyncio
import litellm

async def main() -> None:
    response = await litellm.anthropic.messages.acreate(
        model="bigmodel/glm-5.3",
        max_tokens=1024,
        messages=[{"role": "user", "content": "Hello"}],
        thinking={"type": "adaptive"},
        output_config={"effort": "low"},
    )
    print(response.content)
    print(response.usage)

asyncio.run(main())
```

每种 API 都保留各自原生的响应格式和流式事件。Messages API 保留原生的 `thinking`、`output_config` 和 `reasoning_effort` 参数。

## 模型与价格

在模型 ID 前加 `bigmodel/` 前缀。目录中的这三个模型同时支持上述三种 API，并始终开启思考模式。GLM-5.3 接受 `low`、`high` 和 `max` 三档推理力度。

以下价格单位为人民币每百万 token，核对自 2026-10-27 的[官方定价页](https://docs.bigmodel.cn/cn/guide/start/pricing)。

| 模型 ID | 输入 | 缓存输入 | 输出 |
| --- | ---: | ---: | ---: |
| `glm-5.3` | 8 | 2 | 28 |
| `glm-5.3-flash` | 0.8 | 0.23 | 2.8 |
| `glm-5.3-flashx` | 2 | 0.57 | 7 |

LiteLLM 以 7.0 人民币兑 1 美元的固定汇率把价格换算成美元/token 存储，目录元数据中记录了来源和核对日期。若部署有单独的合同价，请使用现有的 `litellm_params` 成本字段设置。

## 在 LiteLLM 代理上使用

用 `pip install 'litellm[proxy]'` 安装代理。在网关环境中设置 `BIGMODEL_API_KEY` 和一个强随机的 `LITELLM_MASTER_KEY`，然后把下面内容保存为 `config.yaml`。

```yaml
model_list:
  - model_name: glm
    litellm_params:
      model: bigmodel/glm-5.3
      api_key: os.environ/BIGMODEL_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash
litellm --config config.yaml --host 127.0.0.1 --port 4000
```

在另一个已设置网关密钥的终端里发送请求。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model":"glm","messages":[{"role":"user","content":"Hello"}],"reasoning_effort":"low"}'

curl http://localhost:4000/v1/responses \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model":"glm","input":"Hello","reasoning":{"effort":"low"}}'

curl http://localhost:4000/v1/messages \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model":"glm","messages":[{"role":"user","content":"Hello"}],"max_tokens":1024,"thinking":{"type":"adaptive"},"output_config":{"effort":"low"}}'
```

同一个部署名同时服务这三条路由，每个响应都包含回复和原生 token 用量。BigModel 密钥留在网关上，客户端只使用 LiteLLM 密钥。

Codex 无需额外设置即可通过 `/v1/responses` 使用，因为 LiteLLM 会转发它发送的 `include` 和 `parallel_tool_calls` 字段。

## API Base

`api_base` 是可选项，默认为 `https://open.bigmodel.cn`。设置 `BIGMODEL_API_BASE` 可覆盖默认值，显式传入 `api_base` 则优先于环境变量。API 专属的 base 与完整的端点 URL 都会被规范化，并保留自定义代理的路径前缀。

GLM Coding Plan 密钥应使用 `https://open.bigmodel.cn/api/coding/paas/v4` 作为 `api_base`。此时对话补全走 Coding Plan 端点，Responses 与 Messages 仍使用下表中的端点。

| 代理端点 | BigModel 端点 |
| --- | --- |
| `/v1/chat/completions` | `/api/paas/v4/chat/completions` |
| `/v1/responses` | `/api/v1/responses` |
| `/v1/messages` | `/api/anthropic/v1/messages` |

在管理界面（Admin UI）中选择 BigModel (Zhipu AI)。其凭据表单要求填写 API Key，并给出了默认 API Base。

提供商 API 的更多细节请参阅官方的[对话补全](https://docs.bigmodel.cn/cn/guide/develop/openai/introduction)、[Responses](https://docs.bigmodel.cn/cn/guide/develop/responses/introduction) 和 [Messages](https://docs.bigmodel.cn/cn/guide/develop/claude/introduction) 指南。
