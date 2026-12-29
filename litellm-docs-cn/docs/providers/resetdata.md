---
title: "ResetData API 搭配 LiteLLM：Python SDK 与网关"
sidebar_label: "ResetData"
description: "在 LiteLLM Python SDK 或 AI 网关中调用 ResetData 的 GLM、Qwen、Gemma、DeepSeek 与 Whisper 模型，支持流式输出与美元计费的花费追踪。"
---

# ResetData

[ResetData](https://docs.resetdata.ai) 是一个澳大利亚主权 AI 推理平台，提供 OpenAI 兼容的对话补全和语音转写 API。ResetData 的模型 ID 是 `provider/model` 形式，所以完整的 LiteLLM 模型 ID 有三段，例如 `resetdata/zai/glm-5.3`。LiteLLM 在把模型值发给 ResetData 之前只去掉 `resetdata/` 这一段前缀。

<SinceVersion v="1.112.0" />

提供商支持由 [PR #50819](https://github.com/BerriAI/litellm/pull/50819) 引入。请使用该版本或包含该提供商的更新构建。

## 概览

| 属性 | 说明 |
|----------|---------|
| 提供商前缀 | `resetdata/` |
| API 密钥环境变量 | `RESETDATA_API_KEY` |
| 默认 API 基地址 | `https://api.resetdata.ai/api/v1` |
| 可选的 API 基地址覆盖 | `RESETDATA_API_BASE` 或 `api_base` 参数 |
| 上游端点 | `/chat/completions`、`/audio/transcriptions` |
| 提供商文档 | [ResetData 文档](https://docs.resetdata.ai) |

## 配置

在 ResetData 平台创建 API 密钥，并在启动 SDK 或网关之前导出：

```bash
export RESETDATA_API_KEY="your-resetdata-api-key"
```

从 ResetData 目录中选一个模型，加上 `resetdata/` 前缀，例如 `resetdata/zai/glm-5.3`。

## LiteLLM Python SDK

```python
from litellm import completion

response = completion(
    model="resetdata/zai/glm-5.3",
    messages=[{"role": "user", "content": "Say hello in five words"}],
    max_tokens=2000,
)

print(response.choices[0].message.content)
```

流式输出时传入 `stream=True`，然后遍历响应分块：

```python
from litellm import completion

response = completion(
    model="resetdata/zai/glm-5.3",
    messages=[{"role": "user", "content": "Say hello in five words"}],
    max_tokens=2000,
    stream=True,
)

for chunk in response:
    print(chunk.choices[0].delta.content or "", end="")
```

ResetData 有多个模型支持推理，推理 token 会计入 `max_tokens`。请给两者都留出足够空间，否则响应可能在可见文本输出之前就结束。

LiteLLM 只对下表中的推理模型接受 `reasoning_effort`。对其他任何 ResetData 模型——包括 ResetData 标注支持推理但不在表内的模型——LiteLLM 都会在调用 ResetData 之前以 `UnsupportedParamsError` 拒绝 `reasoning_effort`。在调用上设置 `drop_params=True`，或在网关的 `litellm_settings` 下设置 `drop_params: true`，即可丢弃该参数并发送请求的其余部分。如果仍要把 `reasoning_effort` 发给 ResetData，可以在调用上传入 `allowed_openai_params=["reasoning_effort"]`，或在该部署的 `litellm_params` 里设置 `allowed_openai_params: ["reasoning_effort"]`。模型不支持时 ResetData 会返回 400。

## LiteLLM 网关

用 `pip install 'litellm[proxy]'` 安装代理。在网关进程上设置 `RESETDATA_API_KEY`，并把 `LITELLM_MASTER_KEY` 设成一个强密钥供网关客户端使用。ResetData 密钥用于上游请求认证，主密钥用于向 LiteLLM 认证你的客户端。

```bash
export RESETDATA_API_KEY="your-resetdata-api-key"
export LITELLM_MASTER_KEY="sk-your-strong-master-key"
```

把下面这段配置保存为 `config.yaml`：

```yaml
model_list:
  - model_name: resetdata-glm-5.3
    litellm_params:
      model: resetdata/zai/glm-5.3
      api_key: os.environ/RESETDATA_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动代理：

```bash
litellm --config config.yaml --port 4000
```

在另一个已设置 `LITELLM_MASTER_KEY` 的终端里，用配置好的模型别名发送请求：

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "resetdata-glm-5.3",
    "messages": [{"role": "user", "content": "Say hello in five words"}],
    "max_tokens": 2000
  }'
```

代理返回 OpenAI 格式的对话补全，usage 块会把推理 token 单列出来：

```json
{
  "choices": [{"message": {"role": "assistant", "content": "Hello there, my dear friend!"}}],
  "usage": {
    "completion_tokens": 15,
    "prompt_tokens": 17,
    "total_tokens": 32,
    "completion_tokens_details": {"reasoning_tokens": 7, "text_tokens": 8}
  }
}
```

LiteLLM 还能通过转换层为 ResetData 模型接收 [Anthropic Messages](/docs/anthropic_unified) 和 [Responses API](/docs/response_api) 请求。这些请求走的是 ResetData 的对话补全端点，而不是 ResetData 原生的 Messages 或 Responses 端点。

## 语音转写

ResetData 在其 OpenAI 兼容的 `/audio/transcriptions` 端点上提供 `openai/whisper-large-v3-turbo`。把它加进网关配置：

```yaml
model_list:
  - model_name: resetdata-whisper
    litellm_params:
      model: resetdata/openai/whisper-large-v3-turbo
      api_key: os.environ/RESETDATA_API_KEY
```

然后向网关发送音频文件：

```bash
curl http://localhost:4000/v1/audio/transcriptions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -F model=resetdata-whisper \
  -F file=@speech.wav
```

网关返回带转写文本的 `{"text": "..."}`。SDK 侧调用 `litellm.transcription(model="resetdata/openai/whisper-large-v3-turbo", file=open("speech.wav", "rb"))`。

## 支持的模型

以下 ResetData 模型已收录进 LiteLLM 目录，附带上下文窗口、输出上限和价格，LiteLLM 因此能以美元追踪它们的花费。ResetData 以澳元计价，不含消费税（GST）。目录价格为 ResetData 的澳元价按 1 AUD = 0.67566 USD 换算的结果，该汇率取自欧洲央行 2026 年 11 月 16 日的欧元参考汇率。因此澳元波动时，追踪到的花费会与你的 ResetData 账单产生偏差，而且不含账单上加收的 GST。

| 模型 | 上下文窗口 | 最大输出 token | 推理 | 视觉 |
|-------|----------------|-------------------|-----------|--------|
| `resetdata/zai/glm-5.3` | 524,288 | 32,768 | 是 | 否 |
| `resetdata/qwen/qwen3.8-27b` | 262,144 | 32,768 | 是 | 是 |
| `resetdata/qwen/qwen3-coder-30b-a3b-instruct` | 262,144 | 65,536 | 否 | 否 |
| `resetdata/google/gemma-4-26b-a4b-it` | 262,144 | 8,192 | 否 | 是 |
| `resetdata/deepseek/deepseek-v4-flash` | 1,048,576 | 65,536 | 是 | 否 |

`resetdata/openai/whisper-large-v3-turbo` 也在目录中。ResetData 按输入音频的分钟数计价，LiteLLM 按秒数以同一换算费率追踪。

`resetdata/qwen/qwen3.8-27b` 接受 base64 data URL 形式的图像。给该模型传图像 URL，ResetData 大约两分钟后会返回 500 错误；`resetdata/google/gemma-4-26b-a4b-it` 则两者都接受。

如果想按你自己的 ResetData 费率计费，可以在部署上以美元设置每 token 成本。对支持提示词缓存的模型——如 `resetdata/zai/glm-5.3` 和 `resetdata/deepseek/deepseek-v4-flash`——还要设置 `cache_read_input_token_cost`，否则 LiteLLM 会按目录费率对缓存命中的 token 计费。给该部署单独一个 `model_name`，因为共享同名 `model_name` 的部署会被 LiteLLM 负载均衡。下面的数值只是示例，不是 ResetData 的价格：

```yaml
model_list:
  - model_name: resetdata-glm-5.3-own-rates
    litellm_params:
      model: resetdata/zai/glm-5.3
      api_key: os.environ/RESETDATA_API_KEY
      input_cost_per_token: 0.0000006
      output_cost_per_token: 0.0000022
      cache_read_input_token_cost: 0.0000001
```
