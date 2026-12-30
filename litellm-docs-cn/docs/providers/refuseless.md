---
title: "通过 LiteLLM AI 网关使用 Refuseless API"
sidebar_label: "Refuseless"
description: "通过 LiteLLM 使用 Refuseless 的 abliterated（去拒答）GLM 与 DeepSeek 模型，涵盖推理力度、工具调用、结构化输出、提示词缓存与 Responses API。"
---

# Refuseless

通过 LiteLLM 使用 [Refuseless](https://refuseless.com)，模型加 `refuseless/` 前缀。LiteLLM 读取 `REFUSELESS_API_KEY`，并把请求发往 `https://api.refuseless.com/v1`。

## 入门

在你的 [Refuseless 账户](https://refuseless.com)里创建 API 密钥，并把 `REFUSELESS_API_KEY` 设到环境变量或密钥管理器中。Python SDK 安装 `litellm`，网关安装 `litellm[proxy]`。

```bash
export REFUSELESS_API_KEY="YOUR_REFUSELESS_API_KEY"
pip install litellm
```

```python
from litellm import completion

response = completion(
    model="refuseless/glm-5.3-abliterated",
    messages=[{"role": "user", "content": "Reply with hello."}],
    reasoning_effort="low",
)
print(response.choices[0].message.content)
```

请求成功会返回助手回复和 token 用量。无需设置 `api_base`。

## 模型与价格

下表价格为每百万 token 的美元价，于 2026 年 10 月 26 日对照[公开定价](https://refuseless.com/pricing)和线上模型目录核验。上下文是输入与输出共享的预算，只有当提示词装进剩余上下文时，才能用满输出上限。在 LiteLLM 中给每个模型 ID 加 `refuseless/` 前缀。

| 模型 ID | 上下文 | 最大输出 | 输入 | 缓存输入 | 输出 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `glm-5.3-abliterated` | 1,048,576 | 131,072 | $1.25 | $0.25 | $2.25 |
| `glm-5.3-flash-abliterated` | 1,048,576 | 131,072 | $0.25 | $0.15 | $0.8 |
| `deepseek-v4.1-flash-abliterated` | 1,048,576 | 130,000 | $0.22 | $0.045 | $0.75 |
| `deepseek-v4.1-flash-fast` | 1,048,576 | 262,144 | $0.05 | $0.003 | $0.15 |
| `minimax-m3.1-flash` | 1,048,576 | 512,000 | $0.05 | $0.002 | $0.25 |

前三个模型使用 abliterated（去拒答）权重，后两个使用未修改的原始权重。

Refuseless 还列出了 `deepseek-v4.1-flash-free`，但核验时实际推理返回 `404 model_not_found`。在该模型可推理之前，LiteLLM 不会把它收录进模型目录和上方的支持模型表。请改为从这五个已核验的模型中选择。

## 网关配置

用 `pip install 'litellm[proxy]'` 安装代理。在网关进程上设置 `REFUSELESS_API_KEY`，并为网关客户端把 `LITELLM_MASTER_KEY` 设成一个强密钥。提供商密钥用于向上游认证请求，网关密钥用于向 LiteLLM 认证你的客户端。

把这份部署加进现有配置，或者存为 `config.yaml` 供新网关使用。

```yaml
model_list:
  - model_name: refuseless-chat
    litellm_params:
      model: refuseless/glm-5.3-abliterated
      api_key: os.environ/REFUSELESS_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash
litellm --config config.yaml --port 4000
```

另开一个终端，设好 `LITELLM_MASTER_KEY` 后发送请求。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "refuseless-chat",
    "messages": [{"role": "user", "content": "Reply with hello."}],
    "reasoning_effort": "low"
  }'
```

预期返回 HTTP 200，`choices[0].message.content` 中是助手消息，`usage` 中是 token 计数。

## 流式与提示词缓存

设置 `stream=True`，并让用量信息随最后一个分块返回。

```python
from litellm import completion

stream = completion(
    model="refuseless/glm-5.3-abliterated",
    messages=[{"role": "user", "content": "Reply with hello."}],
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

LiteLLM 用 `usage.prompt_tokens_details.cached_tokens` 把复用的输入按缓存输入费率计费，未命中的输入按标准输入费率计费。重复的提示词不保证命中缓存。

## 工具、结构化输出与推理

对话补全支持 `tools`、`tool_choice` 和 `response_format`。工具结果的续传见 [LiteLLM 函数调用](../completion/function_call.md)，JSON Schema 示例见[结构化输出](../completion/json_mode.md)。

使用 `reasoning_effort="low"`、`"high"` 或 `"max"`。线上目录会公布每个模型支持的推理力度档位，默认为 `low`。Refuseless 还宣称其付费 DeepSeek 变体支持 `off`。不要想当然认为提供商接受 OpenAI 的档位名（如 `medium`、`xhigh`）。LiteLLM 依据所声明的档位判断请求是否受支持。返回推理文本时，可从 `message.reasoning_content` 读取。详见 [Refuseless 推理文档](https://docs.refuseless.com/guides/reasoning)。

## Responses API

LiteLLM 把 `responses()` 路由到提供商原生的 `/v1/responses` 端点。对话历史放在 `input` 中传入。这些 API 是无状态的，不要依赖 `previous_response_id` 保存历史。

```python
from litellm import responses

response = responses(
    model="refuseless/glm-5.3-abliterated",
    input="Reply with hello.",
    reasoning={"effort": "low"},
    store=False,
)
print(response.output)
```

网关客户端可以把同样的请求发到 `/v1/responses`，模型名用配置的部署名。

## 故障排查

遇到 `401`，检查网关进程环境中的密钥；`402` 检查提供商余额；`404` 把去掉前缀的模型 ID 与 `GET https://api.refuseless.com/v1/models` 的返回对照；`429` 遵循提供商的重试建议。模型目录可正常拉取，并不保证其中每个模型当前都可推理。
