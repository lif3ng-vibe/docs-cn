---
title: "LiteLLM 上的 Sarvam AI API：Python SDK 与 AI 网关"
sidebar_label: "Sarvam.ai"
description: "用 `sarvam/` 前缀向 Sarvam 105B 及 Sarvam 提供的 GLM、Gemma、DeepSeek 模型发送对话请求，并通过 AI 网关服务给 OpenAI 客户端与 curl。"
---

# Sarvam.ai

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

LiteLLM 支持 Sarvam 的 OpenAI 兼容对话 API，包括 Sarvam 105B 以及由 Sarvam 基础设施提供的开放权重模型（GLM、Gemma 与 DeepSeek）。

## 支持的模型

<SinceVersion v="1.112.0" />

| 模型 | 上下文 | 最大输出 | 输入 | 每 100 万 token 输入 / 输出价格（美元） |
| --- | --- | --- | --- | --- |
| `sarvam/sarvam-105b` | 128K | 128K | 文本 | $0.11 / $0.27 |
| `sarvam/sarvam-105b-conversations` | 32K | 8K | 文本 | $0.11 / $0.27 |
| `sarvam/glm5.3` | 1M | 1M | 文本 | $1.34 / $4.15 |
| `sarvam/glm5.3-flash` | 1M | 1M | 文本、图像 | $0.14 / $0.48 |
| `sarvam/gemma4` | 256K | 256K | 文本、图像 | $0.37 / $0.96 |
| `sarvam/deepseekv4.1-flash-1017` | 1M | 1M | 文本、图像 | $0.15 / $0.59 |
| `sarvam/deepseekv4.1-flash-1017-interactive` | 1M | 1M | 文本、图像 | $0.27 / $1.12 |

除 `sarvam-105b-conversations` 外，最大输出就是整个上下文窗口，由提示词与 `max_tokens` 共享。提示词 token 加上 `max_tokens` 超出上下文的请求会被 Sarvam 拒绝。

美元数值按 ₹94 兑 1 美元从 Sarvam 的卢比费率换算。`sarvam-105b`、`sarvam-105b-conversations` 与 `deepseekv4.1-flash-1017` 展示的是 Sarvam 的 introductory 优惠费率，[有效期至 2026 年底](https://docs.sarvam.ai/api/getting-started/pricing)。当前卢比费率见 [Sarvam Token Factory 定价](https://www.sarvam.ai/token-factory/pricing)。

LiteLLM 会把 `sarvam-105b` 与 `sarvam-105b-conversations` 发送到它们此前使用的 `https://api.sarvam.ai/v1`，把其余所有模型发送到 `https://api.sarvam.ai/v2`。Sarvam 的 `/v1` API 只服务这两个模型，因此请从其他模型的配置中移除任何指向 `https://api.sarvam.ai/v1` 的 `api_base`。在 v1.112.0 之前，LiteLLM 会把所有 `sarvam/` 模型发到 `/v1`，所以旧版本上只有 `sarvam-105b` 与 `sarvam-105b-conversations` 可用。

Sarvam 已在 `/v1` 与 `/v2` 上退役旧版 `sarvam-m` 模型。如果你还在用 `sarvam/sarvam-m`，请切换到 `sarvam/sarvam-105b`。

在 `/v1` 上，`sarvam-105b-conversations` 最多返回 8,192 个输出 token，更大的 `max_tokens` 会被 Sarvam 以 400 错误拒绝。

所有模型都支持工具调用、流式输出、结构化输出（`response_format`）、系统消息、`tool_choice` 与并行工具调用。全部七个模型都支持提示词缓存（prompt caching）：`sarvam-105b`、`sarvam-105b-conversations`、`glm5.3`、`glm5.3-flash`、`gemma4`、`deepseekv4.1-flash-1017` 与 `deepseekv4.1-flash-1017-interactive`。

## 用法

```python
import os
from litellm import completion

# Set your Sarvam API key
os.environ["SARVAM_API_KEY"] = "your-api-key"

messages = [{"role": "user", "content": "Hello"}]

response = completion(
    model="sarvam/sarvam-105b",
    messages=messages,
    max_tokens=1024,
)
print(response)
```

## Responses API

```python
import os
from litellm import responses

os.environ["SARVAM_API_KEY"] = "your-api-key"

response = responses(
    model="sarvam/sarvam-105b",
    input="Hello",
    max_output_tokens=1024,
)
print(response.output_text)
```

LiteLLM 会把 Responses API 调用发送到 Sarvam 的对话补全端点，因为 Sarvam 不保存对话。要在代理上用 `previous_response_id` 延续对话，参见[会话管理](../response_api.md#会话管理)。

## 通过 LiteLLM 代理服务器使用

下面介绍如何通过 LiteLLM 代理服务器调用 Sarvam.ai 模型。

1. **修改 `config.yaml`**：

    ```yaml
    model_list:
      - model_name: sarvam-105b
        litellm_params:
          model: sarvam/sarvam-105b  # add sarvam/ prefix to route as Sarvam provider
          api_key: os.environ/SARVAM_API_KEY

    general_settings:
      master_key: os.environ/LITELLM_MASTER_KEY
    ```

2. **启动代理**：

    ```bash
    export SARVAM_API_KEY="your-api-key"
    export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
    echo "$LITELLM_MASTER_KEY"
    litellm --config /path/to/config.yaml
    ```

3. **向 LiteLLM 代理服务器发送请求**：

    代理会继续在第一个终端里运行。请新开一个终端，设置第 2 步打印出来的密钥：

    ```bash
    export LITELLM_MASTER_KEY="paste-the-key-from-step-2"
    ```

    <Tabs>

    <TabItem value="openai" label="OpenAI Python v1.0.0+">

    ```python
    import os

    import openai

    client = openai.OpenAI(
        api_key=os.environ["LITELLM_MASTER_KEY"],  # or a virtual key
        base_url="http://0.0.0.0:4000"    # litellm-proxy-base url
    )

    response = client.chat.completions.create(
        model="sarvam-105b",
        messages=[
            {
                "role": "user",
                "content": "what llm are you"
            }
        ],
        max_tokens=1024,
    )

    print(response)
    ```
    </TabItem>

    <TabItem value="curl" label="curl">

    ```shell
    curl --location 'http://0.0.0.0:4000/chat/completions' \
        --header "Authorization: Bearer $LITELLM_MASTER_KEY" \
        --header 'Content-Type: application/json' \
        --data '{
        "model": "sarvam-105b",
        "messages": [
            {
            "role": "user",
            "content": "what llm are you"
            }
        ],
        "max_tokens": 1024
    }'
    ```
    </TabItem>

    </Tabs>

## 推理用法

大多数模型会在 `reasoning_content` 中返回推理内容。推理 token 会计入 `max_tokens`，并按输出计费。`sarvam-105b-conversations` 不返回推理内容，因此除非设置 `drop_params`，LiteLLM 会拒绝在它上面使用 `reasoning_effort`。在 `gemma4` 上，推理默认关闭，只在设置了 `reasoning_effort` 时才会运行。有些模型只接受部分档位。自 v1.112.0 起，LiteLLM 会把其他档位向上取整到模型接受的下一档，或向下取整到它的最强档。`sarvam-105b` 接受 `low`、`medium` 或 `high`，因此 `minimal` 会作为 `low` 发送，`xhigh` 或 `max` 会作为 `high` 发送。`glm5.3` 与 `glm5.3-flash` 接受 `low`、`high` 或 `max`，因此 `medium` 会作为 `high` 发送。LiteLLM 从不改动 `reasoning_effort="none"`。在 `sarvam-105b`、`glm5.3` 与 `glm5.3-flash` 上，Sarvam 会以 400 错误拒绝它；设置 `drop_params` 后 LiteLLM 会改为丢弃它，因此推理保持开启。要在 `sarvam-105b` 上关闭推理，请用 `api_base` 把它指向 `https://api.sarvam.ai/v2`，并保持 `drop_params` 不设置。该端点上有些调用会卡住，请遵循“限制”一节中的超时建议。下面这次调用会让 `gemma4` 进行推理：

```python
response = completion(
    model="sarvam/gemma4",
    messages=[{"role": "user", "content": "Is 221 a prime number?"}],
    reasoning_effort="low",
    max_tokens=2048,
)
print(response.choices[0].message.reasoning_content)
```

## Token 限制

- 未设置 `max_tokens` 时，`glm5.3` 会在 2048 个输出 token 处停下，而它的推理可能把这些额度全部用完，导致 `content` 为空。在我们的测试中，`gemma4` 与 `deepseekv4.1-flash-1017` 能返回更长的答案。请在每个模型上都显式设置 `max_tokens`。
- Responses API 遵循同样的默认值，因为 LiteLLM 会把这些调用发到 Sarvam 的对话补全端点。请显式设置 `max_output_tokens`。
- 推理 token 会计入输出预算，并按输出计费。

## 限制

- 图片必须以 base64 data URI 形式发送；远程 `http(s)` URL 会被拒绝。
- Beta 模型需要 beta 访问权限，未列在上面的表格中。
- 发往 `sarvam-105b` 的部分 `/v2` 请求会卡住且不返回答案，因此 LiteLLM 把 `sarvam-105b` 与 `sarvam-105b-conversations` 保留在 `/v1` 上。如果你用 `api_base` 把其中任一模型指向 `/v2`，请同时把 `timeout` 设得略高于你预期的最长响应时间，并配合 `num_retries`，让 LiteLLM 重试卡住的调用，而不是等待它的默认超时——SDK 上为 600 秒，代理上为 6000 秒。每次卡住的尝试仍会等满整个 `timeout` 后才开始重试：

    ```yaml
    model_list:
      - model_name: sarvam-105b
        litellm_params:
          model: sarvam/sarvam-105b
          api_key: os.environ/SARVAM_API_KEY
          api_base: https://api.sarvam.ai/v2
          timeout: 120
          num_retries: 2
    ```
