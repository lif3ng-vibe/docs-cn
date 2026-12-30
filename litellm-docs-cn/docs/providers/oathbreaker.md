---
title: "LiteLLM 上的 Oathbreaker API：Python SDK 与网关"
sidebar_label: "Oathbreaker"
description: "通过 LiteLLM Python SDK 或 AI 网关调用 Oathbreaker 的去审查版 GLM-5.3、DeepSeek V4.1 Flash、Kimi K3.1 Pro 与 Qwen4 35B-A3B 模型，支持流式与工具调用。"
---

# Oathbreaker

<SinceVersion v="1.117.0" />

在 LiteLLM 中使用 `oathbreaker/` 模型前缀即可调用 [Oathbreaker AI](https://oathbreaker.ai)。LiteLLM 读取 `OATHBREAKER_API_KEY`，并把对话补全、Responses 与 Anthropic Messages 请求发往 `https://oathbreaker.ai/v1`。

Oathbreaker 提供 Z.ai GLM-5.3、GLM-5.3 Flash、DeepSeek V4.1 Flash（1214 与 Fast 1017）、Moonshot AI Kimi K3.1 Pro 以及 Qwen4-35B-A3B 的去审查（abliterated）变体，由它负责网关和账户体验。模型来源请见 [GLM-5.3](https://oathbreaker.ai/models/glm-5-3-abliterated)、[Flash](https://oathbreaker.ai/models/glm-5-3-flash-abliterated)、[DeepSeek 1214](https://oathbreaker.ai/models/deepseek-v4-1-flash-1214-abliterated)、[DeepSeek](https://oathbreaker.ai/models/deepseek-v4-1-flash-abliterated)、[Kimi](https://oathbreaker.ai/models/kimi-k3-1-pro-abliterated) 和 [Qwen4](https://oathbreaker.ai/models/qwen4-35b-a3b-abliterated) 的详情页。

## 快速上手

在 [Oathbreaker 账户](https://oathbreaker.ai)中创建 API 密钥并充值预付额度，然后把密钥设置到环境变量或密钥管理器里。

```bash
export OATHBREAKER_API_KEY="YOUR_OATHBREAKER_API_KEY"
pip install litellm
```

```python
from litellm import completion

response = completion(
    model="oathbreaker/oathbreaker-glm-5.3",
    messages=[{"role": "user", "content": "Reply with hello."}],
    max_tokens=512,
    reasoning_effort="low",
    timeout=650,
    num_retries=0,
)
print(response.choices[0].message.content)
```

请求成功会返回助手回复和 token 用量，无需设置 `api_base`。

## 模型与价格

下表的限制与美元每百万 token 价格来自[提供商文档](https://oathbreaker.ai/docs)和[定价页](https://oathbreaker.ai/pricing)，核对于 2026 年 12 月 21 日。上下文窗口即 `GET https://oathbreaker.ai/v1/models` 报告的 `context_length`，也是 LiteLLM 记录的 `max_input_tokens`。

| 模型 ID | 上下文窗口 | 最大输出 | 输入 | 缓存输入 | 输出 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `oathbreaker-glm-5.3` | 1,048,576 | 32,768 | $3.00 | $0.30 | $4.00 |
| `oathbreaker-glm-5.3-flash` | 1,048,576 | 32,768 | $0.40 | $0.05 | $1.20 |
| `oathbreaker-deepseek-v4.1-flash-1214` | 524,288 | 32,768 | $0.40 | $0.05 | $1.20 |
| `oathbreaker-deepseek-v4.1-flash` | 524,288 | 32,768 | $0.40 | $0.05 | $1.20 |
| `oathbreaker-deepseek-v4.1-flash-fast` | 524,288 | 32,768 | $0.50 | $0.05 | $1.50 |
| `oathbreaker-kimi-k3.1-pro` | 524,288 | 24,576 | $4.50 | $0.45 | $7.00 |
| `oathbreaker-qwen4-35b-a3b` | 524,288 | 24,576 | $0.16 | $0.02 | $0.48 |

在 SDK 或网关配置中，使用带 `oathbreaker/` 前缀的模型 ID，例如 `oathbreaker/oathbreaker-deepseek-v4.1-flash-1214`。全部七个模型共用同一个 API 密钥和 base URL。`oathbreaker-deepseek-v4.1-flash-1214` 固定在 2026 年 12 月的 1214 检查点（`oathbreaker-deepseek-v4.1-flash` 的主路由同样提供 1214，而 DeepSeek V4.1 Flash Fast 仍停留在 1017 检查点）。Qwen4 35B-A3B 价格最低，适合后台与批量代理任务。请求未设置输出预算时，Kimi K3.1 Pro 和 Qwen4 35B-A3B 会使用 8,192 个输出 token。

对 DeepSeek、Kimi 和 Qwen4 模型，提供商用一个更大的预算来判定请求是否放行，该预算还要容纳框架信息和请求的输出（模型列表中的 `context_window`）：这三者的估计值都是 1,048,576 个 token。所有模型的请求体最大为 6 MiB。

输入、安全余量与请求的输出共享上下文预算。推理 token 计入输出。除 `oathbreaker-glm-5.3` 外的所有模型都接受内联 base64 data-URL 图像输入（PNG、JPEG、WebP 或 GIF，每次请求最多 64 张图像、base64 数据不超过 4 MiB；远程图像 URL 会被拒绝）。`oathbreaker-glm-5.3` 只接受文本。不支持音频与嵌入。

## 网关配置

安装 `litellm[proxy]`。在网关进程上设置 `OATHBREAKER_API_KEY`，并把 `LITELLM_MASTER_KEY` 设成一个强随机的密钥供网关客户端使用。把下面内容保存为 `config.yaml`。

```yaml
model_list:
  - model_name: oathbreaker-chat
    litellm_params:
      model: oathbreaker/oathbreaker-glm-5.3
      api_key: os.environ/OATHBREAKER_API_KEY
      max_tokens: 512
      reasoning_effort: low
      timeout: 650
      max_retries: 0

router_settings:
  num_retries: 0

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

```bash
litellm --config config.yaml --port 4000
```

在另一个已设置 `LITELLM_MASTER_KEY` 的终端里发送请求。

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "oathbreaker-chat",
    "messages": [{"role": "user", "content": "Reply with hello."}],
    "max_tokens": 512,
    "reasoning_effort": "low"
  }'
```

预期返回 HTTP 200，`choices[0].message.content` 中是助手消息，`usage` 中是 token 计数。

## 流式与缓存计费

```python
from litellm import completion

stream = completion(
    model="oathbreaker/oathbreaker-glm-5.3",
    messages=[{"role": "user", "content": "Reply with hello."}],
    max_tokens=512,
    reasoning_effort="low",
    stream=True,
    stream_options={"include_usage": True},
    timeout=650,
    num_retries=0,
)
for chunk in stream:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="")
    if getattr(chunk, "usage", None):
        print(chunk.usage)
```

该服务会在流式响应末尾附带最终用量。LiteLLM 根据 `usage.prompt_tokens_details.cached_tokens` 计算缓存输入成本。缓存 token 是提示词 token 的子集，因此不会再按普通输入费率重复计费。重复的提示词不保证命中缓存。

## 工具与推理

对话补全支持 `tools`、`tool_choice` 和 `parallel_tool_calls`。参数校验和工具执行由你的应用负责；对每个被请求的调用都要返回工具结果，并在存在 `reasoning_content` 时原样保留。参见[函数调用](../completion/function_call.md)。

`reasoning_effort` 可取 `"low"`、`"high"` 或 `"max"`。请求未指定时，GLM-5.3 与 Kimi K3.1 Pro 在无工具请求下用 `high`、在代理请求（带 tools、`tool_choice` 或工具结果）下用 `low`，其余模型使用各自的默认值。`max_tokens` 与 `max_completion_tokens` 都可接受，但每次请求只能用其中一个；推理与最终文本共享该输出预算。

端点接受用于 JSON 对象和 schema 的 `response_format`，但不保证严格执行 schema。请在你的应用里校验返回的数据。LiteLLM 将这些模型标记为接受 `json_schema` 响应格式。

## 端点支持与重试

LiteLLM 把 `/v1/chat/completions`、`/v1/responses` 和 `/v1/messages` 请求发往 Oathbreaker 的同名端点，因此 Claude Code 和 Codex 无需格式转换即可接入。对话补全请求若携带 Oathbreaker 拒绝的字段（如 `stop` 或 `prompt_cache_key`），在未开启 `drop_params` 时会返回 400。

请求有十分钟的上游时限。客户端超时并不能证明生成已经停止；在重发一个超时请求之前，请先核对账户用量与冻结额度。以上示例都关闭了自动重试。

遇到 `401` 请检查 API 密钥；遇到额度不足错误请检查预付余额；遇到 `429` 请遵循提供商的重试指引。模型别名可通过 `GET https://oathbreaker.ai/v1/models` 确认（无需密钥）。
