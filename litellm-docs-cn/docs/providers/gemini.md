---
title: "LiteLLM 上的 Gemini API：Google AI Studio 配置"
sidebar_label: "Google AI Studio"
description: "在 Python SDK 或 AI 网关上调用 Google AI Studio 的 Gemini 模型，支持思考档位、TTS、语音转写、Google 搜索、代码执行与上下文缓存。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Gemini - Google AI Studio

Google AI Studio 是 Google 用于构建 Gemini 应用的托管平台；LiteLLM 用 `gemini/` 前缀和一个 `GEMINI_API_KEY` 调用这些模型，可从 Python SDK 或 AI 网关发起，无需 GCP 项目。

| 属性 | 详情 |
|-------|-------|
| 描述 | Google AI Studio 是一个全托管的 AI 开发平台，用于构建和使用生成式 AI。 |
| LiteLLM 提供商路由 | `gemini/` |
| 提供商文档 | [Google AI Studio ↗](https://aistudio.google.com/) |
| 提供商 API 端点 | https://generativelanguage.googleapis.com |
| 支持的 OpenAI 端点 | `/chat/completions`, [`/embeddings`](https://docs.litellm.ai/docs/embedding/supported_embedding#gemini-ai-嵌入模型), `/completions`, [`/videos`](./gemini/videos.md), [`/images/edits`](../image_edits.md) |
| Lyria（音乐） | [成本映射与说明](./gemini/music.md) |
| 透传端点 | [已支持](../pass_through/google_ai_studio.md) |

<br />

:::tip[Gemini API 与 Vertex AI]
| 模型格式 | 提供商 | 所需认证 |
|-------------|----------|---------------|
| `gemini/gemini-2.0-flash` | Gemini API | `GEMINI_API_KEY`（简单的 API 密钥） |
| `vertex_ai/gemini-2.0-flash` | Vertex AI | GCP 凭据 + 项目 |
| `gemini-2.0-flash`（无前缀） | Vertex AI | GCP 凭据 + 项目 |

**如果你只想像 OpenAI 那样用一个 API 密钥**，请使用 `gemini/` 前缀。

不带前缀的模型默认走 Vertex AI，需要完整的 GCP 认证。
:::

## API 密钥

```python
import os
os.environ["GEMINI_API_KEY"] = "your-api-key"
```

## 使用示例
```python
from litellm import completion
import os

os.environ['GEMINI_API_KEY'] = ""
response = completion(
    model="gemini/{{gemini_flash}}", 
    messages=[{"role": "user", "content": "write code for saying hi from LiteLLM"}]
)
```

## Decisions {#decisions}

Gemini Decision 2 与 Gemini Decision 1 可通过 LiteLLM 的 [`/v1/decisions` 与 `/v1/systemone`](../decisions.md) 路由回答是非题、选择题和量表评分题 <SinceVersion v="1.111.0" />（最早见于 `v1.111.0-rc.1`，1.108.x LTS 线上为 `v1.108.16`）。两者价格均为每百万输入 token 0.10 美元、输出免费，因为它们以概率而非文本作答。

Google 于 2026 年 12 月 15 日发布 Gemini Decision 2，LiteLLM 成本映射当天稍后即收录了它的价格。它与 Gemini Decision 1 适用相同的版本要求，无需升级：LiteLLM 只是原样把模型名传给 Google，并从代理启动时拉取的成本映射中读取价格。在价格收录之前就已加载成本映射的代理会把所有 Gemini Decision 2 调用记为 0 美元，对其音频或视频片段返回 400，并在 `/health` 上把它报告为不健康，直到重新加载映射为止。重新加载发生在重启时，或管理员通过 `POST /reload/model_cost_map` 或[定时重载](../proxy/keep_prices_up_to_date.md)触发（两者都要求代理已连接数据库）。

在代理环境中设置 `GEMINI_API_KEY`，并把该部署加入 `config.yaml`。

```yaml showLineNumbers
model_list:
  - model_name: gemini/gemini-decision-2
    litellm_params:
      model: gemini/gemini-decision-2
      api_key: os.environ/GEMINI_API_KEY
```

用 OpenAI Decisions 请求体调用代理

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "gemini/gemini-decision-2",
  "input": "The mug arrived cracked.",
  "questions": [
    {"type": "predicate", "name": "damaged", "instructions": "Is the mug damaged?"},
    {
      "type": "choice",
      "name": "action",
      "instructions": "Choose the next action",
      "choices": [{"value": "replace", "description": "Broken item"}, {"value": "keep", "description": "Undamaged item"}]
    },
    {
      "type": "score",
      "name": "severity",
      "instructions": "Rate the damage",
      "levels": [{"label": "None"}, {"label": "Severe"}]
    }
  ]
}'
```

LiteLLM 以 `x-goog-api-key` 认证把请求发往 Google 的 [Decisions API](https://aistudio.google.com/docs/decisions-api) 的 `/v1beta/decisions`。两条 LiteLLM 路由使用同一个部署，答案按你调用的路由格式返回。用量中报告输入 token、输出 token 为零，用于成本追踪。

代理在下列情况下使用随版本捆绑的成本映射：设置了 `LITELLM_LOCAL_MODEL_COST_MAP=True` 时；在 `v1.111.0` 及之后版本设置了 `LITELLM_OFFLINE_MODE=true` 时；以及启动时下载失败时（此时仅记录一条警告）。`v1.116.0-rc.1` 之前的版本，其捆绑映射中没有 Gemini Decision 2，因此对它的调用不计成本、对它的音频和视频片段返回 400（或开启 `drop_params` 后丢弃并作答），并在 `/health` 上把它报告为不健康。从 `LITELLM_MODEL_COST_MAP_URL` 加载的映射，在其副本收录 Gemini Decision 2 之前也存在同样的缺口。在升级之前，你需要在该部署上设置价格、模式和片段支持，升级后再移除这些设置，以便后续成本映射的变动能够作用到该部署。

```yaml showLineNumbers
model_list:
  - model_name: gemini/gemini-decision-2
    litellm_params:
      model: gemini/gemini-decision-2
      api_key: os.environ/GEMINI_API_KEY
      input_cost_per_token: 0.0000001
      output_cost_per_token: 0
    model_info:
      mode: decisions
      supports_audio_input: true
      supports_video_input: true
```

支持文本、图像和内联音频/视频。每个请求最多接受 16 张图像、解码后图像数据总计 20 MiB，包括由 LiteLLM 下载的远程图像。消息输入会保持文本与图像的顺序。box 问题返回 400。PDF 与远程音频/视频 URL 不在 LiteLLM 的 Decisions 输入 schema 映射范围内。

按请求覆盖 `api_base` 或 `base_url` 时，必须在同一请求中显式提供 `api_key`，否则返回 400，即使部署本身已配置密钥。为自定义部署 URL 配置专属密钥，避免把共享的 Google 凭据发往其他主机。

### 从 Gemini Decision 1 迁移到 Gemini Decision 2

成本映射已是最新版的代理只需把模型改成 `gemini/gemini-decision-2`；仍在使用捆绑映射的代理还需要上面那些部署设置。Google 的[迁移说明](https://aistudio.google.com/docs/decisions-api#calibration-migration)列出了两个返回方式有变化的答案，并建议在切换版本时重新校准所有阈值。因此请重新检查你的代码施加在 `noul`、概率或 `confidence` 上的任何 cutoff，以及[决策模型防护栏](../proxy/guardrails/decision_model.md)每次检查所用的 `threshold`。

是非题答案使用完整的 0 到 1 区间。Gemini Decision 1 返回的值域是 0.01 到 0.99。这影响 `/v1/systemone` 上的 `noul` 和 `/v1/decisions` 上 predicate 的 `probability`，请移除任何假设旧边界的客户端检查。`/v1/systemone` 上是非题的 `confidence` 是 `noul` 与（1 减 `noul`）中的较大者，因此仍不会低于 0.5，但现在可以达到 1.0，而不是封顶在 0.99。

`score` 答案的 `confidence` 现在反映各等级概率围绕 `score` 的聚集程度（Gemini Decision 1 返回的是最高等级的概率）。基于 Gemini Decision 1 置信度调好的门控，需要用你自己标注的流量样本重新推导 cutoff。如果想沿用旧的度量，直接读取答案 `probabilities` 中最高的等级概率而不是 `confidence` 即可：在 `/v1/decisions` 上是各条目中最大的 `probability`，在 `/v1/systemone` 上是最大的值。

## 支持的 OpenAI 参数
- temperature
- top_p
- max_tokens
- max_completion_tokens
- stream
- tools
- tool_choice
- include_server_side_tool_invocations
- functions
- response_format
- n
- stop
- logprobs
- frequency_penalty
- modalities
- reasoning_content
- audio（仅 TTS 模型）
- service_tier

**Anthropic 参数**
- thinking（用于为 anthropic/gemini 模型设置最大思考预算）

[**查看最新列表**](https://github.com/BerriAI/litellm/blob/main/litellm/llms/gemini/chat/transformation.py#L70)

## 用法 - 思考 / `reasoning_content`

LiteLLM 把 OpenAI 的 `reasoning_effort` 转换为 Gemini 的 `thinking` 参数。[代码](https://github.com/BerriAI/litellm/blob/620664921902d7a9bfb29897a7b27c1a7ef4ddfb/litellm/llms/vertex_ai/gemini/vertex_and_google_ai_studio_gemini.py#L362)

**成本优化：**使用 `reasoning_effort="none"`（OpenAI 标准）可大幅节省成本，最多便宜 96%。[Google 文档](https://ai.google.dev/gemini-api/docs/openai)

:::info
注意：Gemini 2.5 Pro 模型无法关闭推理。
:::

:::tip[Gemini 3 模型]
对 **Gemini 3+ 模型**（如 `{{gemini_pro}}`），当你设置 `reasoning_effort` 时，LiteLLM 会把它映射到 `thinking_level` 字段而不是 `thinking_budget`。支持的档位取决于模型：Flash 系列还支持 `medium`，3.6 Flash 及之前支持 `minimal`。3.7 与 3.8 Flash 拒绝 `minimal`，因此对这些模型，`minimal`、`none` 和 `disable` 都会被 LiteLLM 转成 `low`，这由其成本映射条目上的 `supports_minimal_reasoning_effort: false` 驱动。若省略 `reasoning_effort`，LiteLLM **不会**发送默认 `thinking_level`，请求将使用 **Gemini API 默认值**（API 上 Gemini 3 Flash 默认为 `high`）。
:::

:::warning[图像模型]
**Gemini 图像模型**（如 `gemini-3-pro-image-preview`、`gemini-2.0-flash-exp-image-generation`）**不支持** `thinking_level` 参数。为避免 API 报错，LiteLLM 会自动把图像模型排除在思考配置之外。
:::

**Gemini 2.5 及更早模型的映射**

| reasoning_effort | thinking | 说明 |
| ---------------- | -------- | ----- |
| "none"           | "budget_tokens": 0, "includeThoughts": false | **推荐用于成本优化**——兼容 OpenAI，恒为 0 |
| "disable"        | "budget_tokens": DEFAULT (0), "includeThoughts": false | LiteLLM 特有，可通过环境变量配置 |
| "low"            | "budget_tokens": 1024 | |
| "medium"         | "budget_tokens": 2048 | |
| "high"           | "budget_tokens": 4096 | |

**Gemini 3+ 模型的映射**

| reasoning_effort | thinking_level | 说明 |
| ---------------- | -------------- | ----- |
| "minimal"        | `"minimal"`（3.6 Flash 及之前 / 部分 3.1）或 `"low"` | Flash 系列 ID 使用 `minimal`，除非其成本映射条目设置了 `supports_minimal_reasoning_effort: false`（3.7 与 3.8 Flash），此时映射为 `low` |
| "low"            | "low" | 最适合简单的指令遵循或对话 |
| "medium"         | `"medium"` 或 `"high"` | API 支持时用 `"medium"`，否则用 `"high"` |
| "high"           | "high" | 最大化推理深度 |
| "disable"        | `"minimal"`（3.6 Flash 及之前）或 `"low"` | Gemini 3 无法完全关闭思考；3.7 与 3.8 Flash 拒绝 `minimal`，因此得到 `low` |
| "none"           | `"minimal"`（3.6 Flash 及之前）或 `"low"` | Gemini 3 无法完全关闭思考；3.7 与 3.8 Flash 拒绝 `minimal`，因此得到 `low` |

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# Cost-optimized: Use reasoning_effort="none" for best pricing
resp = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the capital of France?"}],
    reasoning_effort="none",  # Up to 96% cheaper!
)

# Or use other levels: "low", "medium", "high"
resp = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the capital of France?"}],
    reasoning_effort="low",
)

```

</TabItem>

<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
- model_name: {{gemini_flash}}
  litellm_params:
    model: gemini/{{gemini_flash}}
    api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "reasoning_effort": "low"
  }'
```

</TabItem>
</Tabs>

### Gemini 3+ 模型 - `thinking_level` 参数

对 Gemini 3+ 模型（如 `{{gemini_pro}}`），可以直接使用新的 `thinking_level` 参数：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

# Use thinking_level for Gemini 3 models
resp = completion(
    model="gemini/{{gemini_pro}}",
    messages=[{"role": "user", "content": "Solve this complex math problem step by step."}],
    reasoning_effort="high",  # Options: "low" or "high"
)

# Low thinking level for faster, simpler tasks
resp = completion(
    model="gemini/{{gemini_pro}}",
    messages=[{"role": "user", "content": "What is the weather today?"}],
    reasoning_effort="low",  # Minimizes latency and cost
)
```

</TabItem>

<TabItem value="proxy" label="PROXY">

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_pro}}",
    "messages": [{"role": "user", "content": "Solve this complex problem."}],
    "reasoning_effort": "high"
  }'
```

</TabItem>
</Tabs>

:::warning
**Gemini 3 模型的 temperature 建议**

Gemini 3 模型请保持 `temperature` 不设置。LiteLLM 只转发你显式设置的采样参数，因此省略 `temperature` 会让 Google 应用其默认值 `1.0`。把 `temperature` 设为小于 1.0 可能导致：
- 无限循环
- 推理性能下降
- 复杂任务失败

显式给出的 `temperature`（包括固定在 `litellm_params` 里的 `1.0`）仍会按原样转发。想让 LiteLLM 停止发送该参数，请把它移除。
:::

**预期响应**

```python
ModelResponse(
    id='chatcmpl-c542d76d-f675-4e87-8e5f-05855f5d0f5e',
    created=1740470510,
    model='{{gemini_flash}}',
    object='chat.completion',
    system_fingerprint=None,
    choices=[
        Choices(
            finish_reason='stop',
            index=0,
            message=Message(
                content="The capital of France is Paris.",
                role='assistant',
                tool_calls=None,
                function_call=None,
                reasoning_content='The capital of France is Paris. This is a very straightforward factual question.'
            ),
        )
    ],
    usage=Usage(
        completion_tokens=68,
        prompt_tokens=42,
        total_tokens=110,
        completion_tokens_details=None,
        prompt_tokens_details=PromptTokensDetailsWrapper(
            audio_tokens=None,
            cached_tokens=0,
            text_tokens=None,
            image_tokens=None
        ),
        cache_creation_input_tokens=0,
        cache_read_input_tokens=0
    )
)
```

### 向 Gemini 模型传递 `thinking`

也可以直接向 Gemini 模型传 `thinking` 参数。

它会被转换为 Gemini 的 [`thinkingConfig` 参数](https://ai.google.dev/gemini-api/docs/thinking#set-budget)。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
response = litellm.completion(
  model="gemini/{{gemini_flash}}",
  messages=[{"role": "user", "content": "What is the capital of France?"}],
  thinking={"type": "enabled", "budget_tokens": 1024},
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_KEY" \
  -d '{
    "model": "gemini/{{gemini_flash}}",
    "messages": [{"role": "user", "content": "What is the capital of France?"}],
    "thinking": {"type": "enabled", "budget_tokens": 1024}
  }'
```

</TabItem>
</Tabs>

对 **Gemini 3+ 模型**，LiteLLM 现在默认遵循提供商默认值：传入 Anthropic 风格的 `thinking={"type":"enabled","budget_tokens":...}` 时也**不会**强制 `thinkingLevel`。

如果想沿用旧的 LiteLLM 行为（对 Pro 强制 `thinkingLevel="low"`、对 Flash 强制 `thinkingLevel="minimal"`），请启用：

```python
import litellm

litellm.enable_gemini_default_thinking_level_low = True
```

### 不带思维摘要的思考

<SinceVersion v="1.107.0" />

只要开启思考，Gemini 就会在 `reasoning_content` 中返回思维摘要。如果想在所有 Gemini 请求上保留思考但去掉摘要文本，请关闭摘要。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import litellm

litellm.gemini_include_thoughts_default = False
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
litellm_settings:
  gemini_include_thoughts_default: false
```

</TabItem>
</Tabs>

模型仍会思考，`usage.completion_tokens_details.reasoning_tokens` 照常计费，只是响应中不再带思维文本。显式要求摘要的请求仍会得到摘要：

- `/v1/chat/completions`：`reasoning_effort={"effort": "medium", "summary": "auto"}`、紧跟 `reasoning_effort` 的 AI SDK `reasoning_summary`（或 `reasoningSummary`），或带 `summary` 字符串、`display` 不为 `"omitted"` 的 `thinking`。
- `/v1/messages`：带 `summary` 字符串、`display` 不为 `"omitted"`（如 `"summarized"`）的 `thinking`。
- `/v1/responses`：`reasoning={"effort": "medium", "summary": "auto"}`。

`"display": "omitted"` 不算请求摘要，因此由该设置决定。在 `/v1/messages` 上，该设置也优先于 `reasoning_auto_summary`，因为那个摘要是网关附加的，不是请求要求的。形如 `"false"` 的文本值会按 `false` 读取；两者都不像的值则保持摘要开启。

## 用法 - `service_tier`

LiteLLM 把 OpenAI 的 `service_tier` 参数映射到 Gemini API（`gemini/`）和 Vertex AI（`vertex_ai/`）。Gemini API 以 `serviceTier` 请求体字段接收档位；Vertex AI 对该字段返回 `400`，因此 LiteLLM 改用 `X-Vertex-AI-LLM-Shared-Request-Type` 请求头把 Vertex 档位发过去 <SinceVersion v="1.112.0" />。

| OpenAI `service_tier` | `gemini/` 发送 | `vertex_ai/` 发送 |
| --------------------- | --------------- | ------------------ |
| `"auto"` | `serviceTier: "priority"` | 无档位，Vertex 使用其标准路由 |
| `"priority"` | `serviceTier: "priority"` | `X-Vertex-AI-LLM-Shared-Request-Type: priority` |
| `"flex"` | `serviceTier: "flex"` | `X-Vertex-AI-LLM-Shared-Request-Type: flex` |
| `"standard"` 或 `"standard_only"` | `serviceTier: "standard"` | 无档位 |
| `"default"` | `serviceTier: "standard"` | 无档位 |
| `"unspecified"` | 无档位 | 无档位 |
| 其他任何值，如 `"scale"` | `400`，或在 [`drop_params`](../completion/drop_params) 下被丢弃 | `400`，或在 `drop_params` 下被丢弃 |

取值不区分大小写，且可带 Google 的 `SERVICE_TIER_` 前缀，因此 `"SERVICE_TIER_PRIORITY"` 与 `"priority"` 等效。

在 Vertex AI 上，仅靠共享请求类型请求头时会先消耗 Provisioned Throughput 配额，再回退到 Priority 或 Flex PayGo。要跳过 Provisioned Throughput，请在 `extra_headers` 中同时发送 `X-Vertex-AI-LLM-Request-Type: shared`。你自己发送的请求头优先于 LiteLLM 根据 `service_tier` 构造的那个。参见 [Vertex AI PayGo 与 Priority](../tutorials/vertex_ai_pay_go.md)。

```python
import litellm

response = litellm.completion(
    model="vertex_ai/{{gemini_flash}}",
    messages=[{"role": "user", "content": "Hello"}],
    service_tier="priority",
)

print(response.service_tier)  # "priority" when Vertex served the request at Priority PayGo
```

响应会在 `service_tier` 中报告实际服务该请求的档位。Gemini API 从 `x-gemini-service-tier` 响应头读取，并把 `"standard"` 映射为 `"default"`；Vertex AI 从 `usageMetadata.trafficType` 读取，其中 `ON_DEMAND_PRIORITY` 对应 `"priority"`，`ON_DEMAND_FLEX`、`FLEX` 和 `BATCH` 对应 `"flex"`，其他值（如 `ON_DEMAND` 或 `PROVISIONED_THROUGHPUT`）对应 `"default"`，这也是 LiteLLM 计费所用的档位。

Vertex AI 批处理作业运行在 batch 档位上，因此 Vertex 批处理请求中传 `"priority"` 或 `"flex"` 会返回 `400`，或在 `drop_params` 下被丢弃。`"standard"`、`"default"` 和 `"auto"` 会在不带档位的情况下上传。


## 长输出

在会以 `continuationToken` 结束请求的模型（如 Gemini 4 Argon）上，LiteLLM 会带着该 token 重发请求，直到答案完成或 `max_tokens` 用尽，因此 `max_tokens` 可以超过 Google 的单次请求上限。[长输出](https://docs.litellm.ai/blog/gemini-4-argon#long-outputs)介绍了它的工作方式、报告的用量以及所需的超时设置。

不带输出上限的请求只发送一次，并停在 Google 自身的单次请求上限上。从 v1.108.0 起，可把环境变量 `LITELLM_GEMINI_DEFAULT_MAX_OUTPUT_TOKENS` 设为一个整数，为这类请求提供输出预算。它作用于经代理或 Python SDK 发起的对话补全、文本补全与 Responses API 请求，从不作用于 `/v1/messages`（后者要求显式 `max_tokens`）。LiteLLM 会把该预算钳制在成本映射中该模型的 `max_output_tokens` 之内，且请求本身携带的输出上限优先。以下情况不适用：成本映射未列为对话模型的模型（如图像模型）；成本映射 `supported_output_modalities` 不含 text 的模型（如 Lyria 音乐模型）；`modalities` 要求 text 以外内容的请求；用 `continuation_token` 续接的请求；以及原生 `:generateContent` 路由。取值过大会让非流式请求运行与答案等长的时间，因此长答案请用流式，或调高客户端超时。[环境变量参考](/docs/proxy/config_settings#环境变量参考)列出了每一种情况。

成本映射中的 `supports_continuation: true` 标记一个能以 `continuationToken` 结束请求的模型 <SinceVersion v="1.110.0" />。`gemini/gemini-4-argon`、`vertex_ai/gemini-4-argon` 和 `vertex_ai/gemini-4-argon-cyber-permissive` 已设置该标记。发送请求前可用 `litellm.supports_continuation("gemini/gemini-4-argon")` 或 `litellm.get_model_info("gemini/gemini-4-argon")["supports_continuation"]` 读取，也可通过代理在 `GET /model/info` 和 `GET /v1/model/info` 上读取（每个部署的 `model_info` 都带该字段）；在 `GET /model_group/info` 上，只要模型组内任一部署支持，组就会报告 `true`。对成本映射未标记的模型，`get_model_info` 和 `/model/info` 返回 `None`（`null`），因此请判断是否为 `true` 而不是 `false`。部署在 `config.yaml` 或管理界面（Admin UI）中自带的 `model_info` 只覆盖该部署的成本映射值，成本映射尚未标记的模型可在那里设置 `supports_continuation: true`。该标记只说明模型的能力，不会开启或关闭续接。无论标记如何，LiteLLM 只在有输出上限（来自 `max_tokens` 或 `LITELLM_GEMINI_DEFAULT_MAX_OUTPUT_TOKENS`）且只要一个选项（`n` 为 1）时才重发请求。某次答案是否被截断仍以响应为准：在 `/chat/completions` 上，该答案以 `finish_reason: "length"` 结束并携带 `provider_specific_fields.continuation_token`，[长输出](https://docs.litellm.ai/blog/gemini-4-argon#long-outputs)展示了如何把它传回以继续生成。

## Interactions API 与 Deep Research

`gemini` 部署在 `/v1beta/interactions` 上原生提供 Google 的 Interactions API，包括 `deep-research-preview-04-2026`、`deep-research-max-preview-04-2026` 等代理、后台任务，以及按 ID 的 GET、取消和删除。参见 [/interactions](../interactions.md) 和 [Managed Agents](../managed_agents.md)。

## 文本转语音（TTS）音频输出

:::info

LiteLLM 支持 Gemini TTS 模型，可使用 OpenAI 兼容的 `audio` 参数格式生成音频响应。

:::

### 支持的模型

LiteLLM 支持具备音频能力的 Gemini TTS 模型（如 `gemini-2.5-flash-preview-tts` 与 `gemini-2.5-pro-preview-tts`）。完整的 TTS 模型与音色列表见 [Gemini TTS 官方文档](https://ai.google.dev/gemini-api/docs/speech-generation)。

### 限制

:::warning

**重要限制**：
- Gemini TTS 模型只支持 `pcm16` 音频格式
- TTS 模型**尚未支持流式**
- TTS 请求必须把 `modalities` 参数设为 `['audio']`

:::

### 音色名称

`audio.voice` 接受任何 Gemini 预置音色名（`Kore`、`Puck`、`Zephyr` 等）并原样发送。OpenAI 音色名会映射到最接近的 Gemini 预置音色，因此 OpenAI 形态的客户端和代理默认的 `audio_speech` 健康检查（`alloy`）无需改动配置即可工作。查找不区分大小写；其他任何名称都会原样发送，因此拼错的音色仍会在 Google 处以 `No matching speaker voice found` 错误失败。

该映射自 <SinceVersion v="1.107.0" /> 起可用，最早见于 `v1.107.0-rc.1`。更早的版本会把 OpenAI 音色名原样发给 Google 并被拒绝，因此在那些版本上请设置 `Kore` 这类 Gemini 音色名。

| OpenAI 音色 | Gemini 音色 |
|--------------|--------------|
| `alloy` | `Kore` |
| `ash` | `Iapetus` |
| `ballad` | `Algieba` |
| `cedar` | `Achird` |
| `coral` | `Sulafat` |
| `echo` | `Charon` |
| `fable` | `Umbriel` |
| `marin` | `Despina` |
| `onyx` | `Orus` |
| `sage` | `Vindemiatrix` |
| `shimmer` | `Achernar` |
| `verse` | `Puck` |

Gemini 音色名称及其特征来自 [Gemini 语音生成文档](https://ai.google.dev/gemini-api/docs/speech-generation)（读取于 2026-10-07）。

`nova` 不在表中：Gemini 3.x TTS 模型接受它作为自己的音色名（2026-10-08 实测），因此会原样发送。`gemini-2.5-flash-preview-tts` 拒绝 `nova`，请在该模型上使用 Gemini 音色名。

### 快速上手

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import os

os.environ['GEMINI_API_KEY'] = "your-api-key"

response = completion(
    model="gemini/gemini-2.5-flash-preview-tts",
    messages=[{"role": "user", "content": "Say hello in a friendly voice"}],
    modalities=["audio"],  # Required for TTS models
    audio={
        "voice": "Kore",
        "format": "pcm16"  # Required: must be "pcm16"
    }
)

print(response)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: gemini-tts-flash
    litellm_params:
      model: gemini/gemini-2.5-flash-preview-tts
      api_key: os.environ/GEMINI_API_KEY
  - model_name: gemini-tts-pro
    litellm_params:
      model: gemini/gemini-2.5-pro-preview-tts
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 发起 TTS 请求

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "gemini-tts-flash",
    "messages": [{"role": "user", "content": "Say hello in a friendly voice"}],
    "modalities": ["audio"],
    "audio": {
      "voice": "Kore",
      "format": "pcm16"
    }
  }'
```

</TabItem>
</Tabs>

### 高级用法

可以把 TTS 与其他 Gemini 特性组合使用：

```python
response = completion(
    model="gemini/gemini-2.5-pro-preview-tts",
    messages=[
        {"role": "system", "content": "You are a helpful assistant that speaks clearly."},
        {"role": "user", "content": "Explain quantum computing in simple terms"}
    ],
    modalities=["audio"],
    audio={
        "voice": "Charon",
        "format": "pcm16"
    },
    temperature=0.7,
    max_tokens=150
)
```

关于 Gemini TTS 能力与可用音色的更多信息，参见 [Gemini TTS 官方文档](https://ai.google.dev/gemini-api/docs/speech-generation)。

## 语音转写（Speech-to-Text）

:::info

LiteLLM 在 `/v1/audio/transcriptions` 上支持 `gemini-3.5-transcribe`，在 `/v1/realtime` 上支持 `gemini-3.5-transcribe-live`。想用 Vertex AI 而不是 API 密钥？参见 [Vertex AI 语音转写](./vertex_transcription.md)。

:::

### 快速上手

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import transcription
import os

os.environ["GEMINI_API_KEY"] = "your-api-key"

audio_file = open("speech.wav", "rb")
response = transcription(
    model="gemini/gemini-3.5-transcribe",
    file=audio_file,
    response_format="verbose_json",
    timestamp_granularities=["word"],
)
print(response.text)
print(response.words)  # word-level timestamps
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入配置

```yaml
model_list:
  - model_name: gemini-3.5-transcribe
    litellm_params:
      model: gemini/gemini-3.5-transcribe
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config config.yaml
```

3. 测试

```bash
curl http://0.0.0.0:4000/v1/audio/transcriptions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -F file=@speech.wav \
  -F model=gemini-3.5-transcribe \
  -F response_format=verbose_json \
  -F "timestamp_granularities[]=word"
```

</TabItem>
</Tabs>

### 支持的参数

支持 `language`、`response_format` 和 `timestamp_granularities`。请求词级时间戳时，底层的 Interactions API 调用也会启用说话人分离（speaker diarization）。`srt` 与 `vtt` 响应格式由 LiteLLM 根据 Gemini 的词级时间戳合成，`text` 中是字幕文档；当 Gemini 没有返回时间戳时，`text` 回退为纯转写文本。

### 通过 `/v1/realtime` 实时转写

`gemini-3.5-transcribe-live` 运行在 Realtime WebSocket 上。用 `input_audio_buffer.append` 流式发送 `pcm16` 音频，并从 `conversation.item.input_audio_transcription.completed` 事件读取转写结果。Gemini Live API 不为转写会话报告 token 用量，因此 LiteLLM 使用 Google 公布的估算费率，根据流式音频时长估算用量（和花费）。

```python
import asyncio
import json
import websockets

async def main():
    async with websockets.connect(
        "ws://0.0.0.0:4000/v1/realtime?model=gemini-3.5-transcribe-live",
        additional_headers={"Authorization": "Bearer sk-<your-litellm-api-key>"},
    ) as ws:
        await ws.send(json.dumps({"type": "input_audio_buffer.append", "audio": "<base64 pcm16 audio>"}))
        async for message in ws:
            event = json.loads(message)
            if event.get("type") == "conversation.item.input_audio_transcription.completed":
                print(event["transcript"], event.get("usage"))

asyncio.run(main())
```

## 传递 Gemini 特有参数
### 响应 schema
LiteLLM 支持为 Google AI Studio 上的 Gemini 模型（如 `{{gemini_pro}}`）传入 `response_schema` 参数。

**响应 Schema**
<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 
import json 
import os 

os.environ['GEMINI_API_KEY'] = ""

messages = [
    {
        "role": "user",
        "content": "List 5 popular cookie recipes."
    }
]

response_schema = {
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }


completion(
    model="gemini/{{gemini_pro}}", 
    messages=messages, 
    response_format={"type": "json_object", "response_schema": response_schema} # KEY CHANGE
    )

print(json.loads(completion.choices[0].message.content))
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发送请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "response_format": {"type": "json_object", "response_schema": { 
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }}
}
'
```

</TabItem>
</Tabs>

**校验 Schema**

要校验 response_schema，请设置 `enforce_validation: true`。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion, JSONSchemaValidationError
try: 
	completion(
    model="gemini/{{gemini_pro}}", 
    messages=messages, 
    response_format={
        "type": "json_object", 
        "response_schema": response_schema,
        "enforce_validation": true # KEY CHANGE
    }
	)
except JSONSchemaValidationError as e: 
	print("Raw Response: {}".format(e.raw_response))
	raise e
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发送请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "response_format": {"type": "json_object", "response_schema": { 
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }, 
    "enforce_validation": true
    }
}
'
```

</TabItem>
</Tabs>

LiteLLM 会对照 schema 校验响应，若响应不匹配 schema 则抛出 `JSONSchemaValidationError`。

`JSONSchemaValidationError` 继承自 `openai.APIError`。

可通过 `e.raw_response` 访问原始响应。



### GenerationConfig 参数

要传递其他 GenerationConfig 参数（如 `topK`），只需在调用的请求体中传入，LiteLLM 会把它作为键值对原样放进请求体。

[**查看 Gemini GenerationConfigParams**](https://ai.google.dev/api/generate-content#v1beta.GenerationConfig)

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 
import json 
import os 

os.environ['GEMINI_API_KEY'] = ""

messages = [
    {
        "role": "user",
        "content": "List 5 popular cookie recipes."
    }
]

completion(
    model="gemini/{{gemini_pro}}", 
    messages=messages, 
    topK=1 # KEY CHANGE
)

print(json.loads(completion.choices[0].message.content))
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发送请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "topK": 1 # KEY CHANGE
}
'
```

</TabItem>
</Tabs>

**校验 Schema**

要校验 response_schema，请设置 `enforce_validation: true`。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion, JSONSchemaValidationError
try: 
	completion(
    model="gemini/{{gemini_pro}}", 
    messages=messages, 
    response_format={
        "type": "json_object", 
        "response_schema": response_schema,
        "enforce_validation": true # KEY CHANGE
    }
	)
except JSONSchemaValidationError as e: 
	print("Raw Response: {}".format(e.raw_response))
	raise e
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发送请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "response_format": {"type": "json_object", "response_schema": { 
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "recipe_name": {
                    "type": "string",
                },
            },
            "required": ["recipe_name"],
        },
    }, 
    "enforce_validation": true
    }
}
'
```

</TabItem>
</Tabs>

## 指定安全设置 
某些场景下，你可能需要在调用模型时传入不同于默认值的[安全设置](https://ai.google.dev/docs/safety_setting_gemini)。做法很简单：给 `completion` 或 `acompletion` 传 `safety_settings` 参数即可。例如：

```python
response = completion(
    model="gemini/{{gemini_flash}}", 
    messages=[{"role": "user", "content": "write code for saying hi from LiteLLM"}],
    safety_settings=[
        {
            "category": "HARM_CATEGORY_HARASSMENT",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_HATE_SPEECH",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            "threshold": "BLOCK_NONE",
        },
        {
            "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
            "threshold": "BLOCK_NONE",
        },
    ]
)
```

## 工具调用 

```python
from litellm import completion
import os
# set env
os.environ["GEMINI_API_KEY"] = ".."

tools = [
    {
        "type": "function",
        "function": {
            "name": "get_current_weather",
            "description": "Get the current weather in a given location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {
                        "type": "string",
                        "description": "The city and state, e.g. San Francisco, CA",
                    },
                    "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]},
                },
                "required": ["location"],
            },
        },
    }
]
messages = [{"role": "user", "content": "What's the weather like in Boston today?"}]

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=messages,
    tools=tools,
)
# Add any assertions, here to check response args
print(response)
assert isinstance(response.choices[0].message.tool_calls[0].function.name, str)
assert isinstance(
    response.choices[0].message.tool_calls[0].function.arguments, str
)


```


### Google 搜索工具

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import os

os.environ["GEMINI_API_KEY"] = ".."

tools = [{"googleSearch": {}}] # ADD GOOGLE SEARCH

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the weather in San Francisco?"}],
    tools=tools,
)

print(response)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml
```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理
```bash
$ litellm --config /path/to/config.yaml
```

3. 发送请求！
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_flash}}",
  "messages": [{"role": "user", "content": "What is the weather in San Francisco?"}],
  "tools": [{"googleSearch": {}}]
}
'
```

</TabItem>
</Tabs>

### 上下文回传（服务端工具组合）

上下文回传让 Gemini 3+ 模型能在同一请求中把**内置工具**（如 Google 搜索）与**你的自定义函数**组合使用。没有它，同时使用两者时 Gemini 会返回错误。

启用后，Gemini 可以在服务端执行 Google 搜索，用搜索结果决定是否调用你的自定义函数，并返回完整的推理链。

**工作方式：**
1. 你传入 `include_server_side_tool_invocations=True`，同时带上 Google 搜索和你的函数工具
2. Gemini 在内部执行服务端工具，并在 `functionCall` 部分之外返回 `toolCall`/`toolResponse` 部分
3. LiteLLM 把服务端调用提取到 `provider_specific_fields["server_side_tool_invocations"]`
4. 后续轮次把完整的助手消息放进对话历史即可；LiteLLM 会自动重新注入服务端部分

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What's the weather in Buenos Aires? If it's raining, schedule a meeting."}],
    tools=[
        {"type": "web_search_preview"},  # Google Search (server-side)
        {
            "type": "function",
            "function": {
                "name": "schedule_meeting",
                "description": "Schedule a meeting",
                "parameters": {
                    "type": "object",
                    "properties": {"reason": {"type": "string"}},
                    "required": ["reason"],
                },
            },
        },
    ],
    include_server_side_tool_invocations=True,
)

msg = response.choices[0].message

# Server-side tool results are in provider_specific_fields
psf = msg.provider_specific_fields or {}
for invocation in psf.get("server_side_tool_invocations", []):
    print(invocation["tool_type"])  # e.g. "GOOGLE_SEARCH_WEB"
    print(invocation["id"])
    print(invocation["args"])       # e.g. {"queries": ["weather Buenos Aires"]}
    print(invocation["response"])   # Search results from Google

# For multi-turn: just append the full message to history
messages.append(msg)
messages.append({"role": "user", "content": "Thanks!"})
# LiteLLM automatically re-injects the server-side parts + thought signatures
response2 = completion(
    model="gemini/{{gemini_flash}}",
    messages=messages,
    tools=tools,
    include_server_side_tool_invocations=True,
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml
```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理
```bash
$ litellm --config /path/to/config.yaml
```

3. 发送请求
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_flash}}",
  "messages": [{"role": "user", "content": "What is the weather in Buenos Aires?"}],
  "tools": [
    {"type": "web_search_preview"},
    {"type": "function", "function": {"name": "schedule_meeting", "description": "Schedule a meeting", "parameters": {"type": "object", "properties": {"reason": {"type": "string"}}}}}
  ],
  "include_server_side_tool_invocations": true
}'
```

</TabItem>
</Tabs>

:::info

- 上下文回传要求 **Gemini 3+** 模型
- 服务端工具调用（`toolCall`/`toolResponse`）**不会**出现在 `tool_calls` 中，而是位于 `provider_specific_fields["server_side_tool_invocations"]`，因为它们已由 Google 执行，而非你的代码
- 为保证多轮连贯性，`thought_signatures` 会与服务端调用一起自动保留

:::

### URL 上下文

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import os

os.environ["GEMINI_API_KEY"] = ".."

# ADD URL CONTEXT
tools = [{"urlContext": {}}]

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "Summarize this document: https://ai.google.dev/gemini-api/docs/models"}],
    tools=tools,
)

print(response)

# Access URL context metadata
url_context_metadata = response.model_extra['vertex_ai_url_context_metadata']
urlMetadata = url_context_metadata[0]['urlMetadata'][0]
print(f"Retrieved URL: {urlMetadata['retrievedUrl']}")
print(f"Retrieval Status: {urlMetadata['urlRetrievalStatus']}")
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml
```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理
```bash
$ litellm --config /path/to/config.yaml
```

3. 发送请求！
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [{"role": "user", "content": "Summarize this document: https://ai.google.dev/gemini-api/docs/models"}],
    "tools": [{"urlContext": {}}]
  }'
```
</TabItem>
</Tabs>

### Google 搜索检索


<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import os

os.environ["GEMINI_API_KEY"] = ".."

tools = [{"googleSearch": {}}] # ADD GOOGLE SEARCH

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the weather in San Francisco?"}],
    tools=tools,
)

print(response)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml
```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理
```bash
$ litellm --config /path/to/config.yaml
```

3. 发送请求！
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_flash}}",
  "messages": [{"role": "user", "content": "What is the weather in San Francisco?"}],
  "tools": [{"googleSearch": {}}]
}
'
```

</TabItem>
</Tabs>


### 代码执行工具


<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion
import os

os.environ["GEMINI_API_KEY"] = ".."

tools = [{"codeExecution": {}}] # ADD GOOGLE SEARCH

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What is the weather in San Francisco?"}],
    tools=tools,
)

print(response)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml
```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理
```bash
$ litellm --config /path/to/config.yaml
```

3. 发送请求！
```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_flash}}",
  "messages": [{"role": "user", "content": "What is the weather in San Francisco?"}],
  "tools": [{"codeExecution": {}}]
}
'
```

</TabItem>
</Tabs>


### Computer Use 工具

<Tabs>
<TabItem value="sdk" label="LiteLLM Python SDK">

```python
from litellm import completion
import os

os.environ["GEMINI_API_KEY"] = "your-api-key"

# Computer Use tool with browser environment
tools = [
    {
        "type": "computer_use",
        "environment": "browser",  # optional: "browser" or "unspecified"
        "excluded_predefined_functions": ["drag_and_drop"]  # optional
    }
]

messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": "Navigate to google.com and search for 'LiteLLM'"
            },
            {
                "type": "image_url",
                "image_url": {
                    "url": "data:image/png;base64,..."  # screenshot of current browser state
                }
            }
        ]
    }
]

response = completion(
    model="gemini/gemini-2.5-computer-use-preview-10-2025",
    messages=messages,
    tools=tools,
)

print(response)

# Handling tool responses with screenshots
# When the model makes a tool call, send the response back with a screenshot:
if response.choices[0].message.tool_calls:
    tool_call = response.choices[0].message.tool_calls[0]
    
    # Add assistant message with tool call
    messages.append(response.choices[0].message.model_dump())
    
    # Add tool response with screenshot
    messages.append({
        "role": "tool",
        "tool_call_id": tool_call.id,
        "content": [
            {
                "type": "text",
                "text": '{"url": "https://example.com", "status": "completed"}'
            },
            {
                "type": "input_image",
                "image_url": "data:image/png;base64,..."  # New screenshot after action (Can send an image url as well, litellm handles the conversion)
            }
        ]
    })
    
    # Continue conversation with updated screenshot
    response = completion(
        model="gemini/gemini-2.5-computer-use-preview-10-2025",
        messages=messages,
        tools=tools,
    )
```

</TabItem>
<TabItem value="proxy" label="LiteLLM Proxy Server">

1. 把模型加入 config.yaml

```yaml
model_list:
  - model_name: gemini-computer-use
    litellm_params:
      model: gemini/gemini-2.5-computer-use-preview-10-2025
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 发送请求

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "gemini-computer-use",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": "Click on the search button"
          },
          {
            "type": "image_url",
            "image_url": {
              "url": "data:image/png;base64,..."
            }
          }
        ]
      }
    ],
    "tools": [
      {
        "type": "computer_use",
        "environment": "browser"
      }
    ]
  }'
```

**工具响应格式：**

响应 Computer Use 工具调用时，要带上 URL 和截图：

```json
{
  "role": "tool",
  "tool_call_id": "call_abc123",
  "content": [
    {
      "type": "text",
      "text": "{\"url\": \"https://example.com\", \"status\": \"completed\"}"
    },
    {
      "type": "input_image",
      "image_url": "data:image/png;base64,..."
    }
  ]
}
```

</TabItem>
</Tabs>

### 环境映射

| LiteLLM 输入 | Gemini API 取值 |
|--------------|------------------|
| `"browser"` | `ENVIRONMENT_BROWSER` |
| `"unspecified"` | `ENVIRONMENT_UNSPECIFIED` |
| `ENVIRONMENT_BROWSER` | `ENVIRONMENT_BROWSER`（原样透传） |
| `ENVIRONMENT_UNSPECIFIED` | `ENVIRONMENT_UNSPECIFIED`（原样透传） |





## 思维签名

思维签名（thought signature）是模型在对话某一轮中内部推理过程的加密表示。在后续请求中把思维签名传回给模型，等于为它提供先前思考的上下文，让它能在已有推理之上继续，并保持连贯的追问线索。

思维签名在多轮函数调用场景中尤为重要——模型需要跨多次工具调用保持上下文。

### 思维签名的工作原理

- **带签名的函数调用**：Gemini 返回函数调用时，会在响应中附带 `thought_signature`
- **保存**：LiteLLM 自动提取思维签名，存进工具调用的 `provider_specific_fields`
- **随对话历史返回**：后续请求中包含带工具调用的助手消息时，LiteLLM 会自动保留思维签名并回传给 Gemini
- **并行函数调用**：并行集合中只有第一个函数调用带思维签名
- **串行函数调用**：多步骤序列中的每个函数调用都有自己的签名

### 启用思维签名

要启用思维签名，需要先开启思考/推理：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What's the weather in Tokyo?"}],
    tools=[...],
    reasoning_effort="low",  # Enable thinking to get thought signatures
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [{"role": "user", "content": "What'\''s the weather in Tokyo?"}],
    "tools": [...],
    "reasoning_effort": "low"
  }'
```

</TabItem>
</Tabs>

### 结合思维签名的多轮函数调用

构建多轮函数调用的对话历史时，必须带上此前响应中的思维签名。只要把完整的助手消息追加进对话历史，LiteLLM 就会自动处理。

<Tabs>
<TabItem value="sdk" label="OpenAI Client">

```python
from openai import OpenAI
import json

client = OpenAI(api_key="sk-<your-litellm-api-key>", base_url="http://localhost:4000")

def get_current_temperature(location: str) -> dict:
    """Gets the current weather temperature for a given location."""
    return {"temperature": 30, "unit": "celsius"}

def set_thermostat_temperature(temperature: int) -> dict:
    """Sets the thermostat to a desired temperature."""
    return {"status": "success"}

get_weather_declaration = {
    "name": "get_current_temperature",
    "description": "Gets the current weather temperature for a given location.",
    "parameters": {
        "type": "object",
        "properties": {"location": {"type": "string"}},
        "required": ["location"],
    },
}

set_thermostat_declaration = {
    "name": "set_thermostat_temperature",
    "description": "Sets the thermostat to a desired temperature.",
    "parameters": {
        "type": "object",
        "properties": {"temperature": {"type": "integer"}},
        "required": ["temperature"],
    },
}

# Initial request
messages = [
    {"role": "user", "content": "If it's too hot or too cold in London, set the thermostat to a comfortable level."}
]

response = client.chat.completions.create(
    model="{{gemini_flash}}",
    messages=messages,
    tools=[get_weather_declaration, set_thermostat_declaration],
    reasoning_effort="low"
)

# Append the assistant's message (includes thought signatures automatically)
messages.append(response.choices[0].message)

# Execute tool calls and append results
for tool_call in response.choices[0].message.tool_calls:
    if tool_call.function.name == "get_current_temperature":
        result = get_current_temperature(**json.loads(tool_call.function.arguments))
        messages.append({
            "role": "tool",
            "content": json.dumps(result),
            "tool_call_id": tool_call.id
        })

# Second request - thought signatures are automatically preserved
response2 = client.chat.completions.create(
    model="{{gemini_flash}}",
    messages=messages,
    tools=[get_weather_declaration, set_thermostat_declaration],
    reasoning_effort="low"
)

print(response2.choices[0].message.content)
```

</TabItem>
<TabItem value="curl" label="cURL">

```bash
# Step 1: Initial request
curl --location 'http://localhost:4000/v1/chat/completions' \
  --header 'Content-Type: application/json' \
  --header "Authorization: Bearer $LITELLM_API_KEY" \
  --data '{
    "model": "{{gemini_flash}}",
    "messages": [
      {
        "role": "user",
        "content": "If it'\''s too hot or too cold in London, set the thermostat to a comfortable level."
      }
    ],
    "tools": [
      {
        "type": "function",
        "function": {
          "name": "get_current_temperature",
          "description": "Gets the current weather temperature for a given location.",
          "parameters": {
            "type": "object",
            "properties": {
              "location": {"type": "string"}
            },
            "required": ["location"]
          }
        }
      },
      {
        "type": "function",
        "function": {
          "name": "set_thermostat_temperature",
          "description": "Sets the thermostat to a desired temperature.",
          "parameters": {
            "type": "object",
            "properties": {
              "temperature": {"type": "integer"}
            },
            "required": ["temperature"]
          }
        }
      }
    ],
    "tool_choice": "auto",
    "reasoning_effort": "low"
  }'
```

响应中的工具调用会在 `provider_specific_fields` 里带思维签名：

```json
{
  "choices": [{
    "message": {
      "role": "assistant",
      "tool_calls": [{
        "id": "call_abc123",
        "type": "function",
        "function": {
          "name": "get_current_temperature",
          "arguments": "{\"location\": \"London\"}"
        },
        "index": 0,
        "provider_specific_fields": {
          "thought_signature": "CpcHAdHtim9+q4rstcbvQC0ic4x1/vqQlCJWgE+UZ6dTLYGHMMBkF/AxqL5UmP6SY46uYC8t4BTFiXG5zkw6EMJ...=="
        }
      }]
    }
  }]
}
```

```bash
# Step 2: Follow-up request with tool response
# Include the assistant message from Step 1 (with thought signatures in provider_specific_fields)
curl --location 'http://localhost:4000/v1/chat/completions' \
  --header 'Content-Type: application/json' \
  --header "Authorization: Bearer $LITELLM_API_KEY" \
  --data '{
    "model": "{{gemini_flash}}",
    "messages": [
      {
        "role": "user",
        "content": "If it'\''s too hot or too cold in London, set the thermostat to a comfortable level."
      },
      {
        "role": "assistant",
        "content": null,
        "tool_calls": [
          {
            "id": "call_c130b9f8c2c042e9b65e39a88245",
            "type": "function",
            "function": {
              "name": "get_current_temperature",
              "arguments": "{\"location\": \"London\"}"
            },
            "index": 0,
            "provider_specific_fields": {
              "thought_signature": "CpcHAdHtim9+q4rstcbvQC0ic4x1/vqQlCJWgE+UZ6dTLYGHMMBkF/AxqL5UmP6SY46uYC8t4BTFiXG5zkw6EMJ...=="
            }
          }
        ]
      },
      {
        "role": "tool",
        "content": "{\"temperature\": 30, \"unit\": \"celsius\"}",
        "tool_call_id": "call_c130b9f8c2c042e9b65e39a88245"
      }
    ],
    "tools": [
      {
        "type": "function",
        "function": {
          "name": "get_current_temperature",
          "description": "Gets the current weather temperature for a given location.",
          "parameters": {
            "type": "object",
            "properties": {
              "location": {"type": "string"}
            },
            "required": ["location"]
          }
        }
      },
      {
        "type": "function",
        "function": {
          "name": "set_thermostat_temperature",
          "description": "Sets the thermostat to a desired temperature.",
          "parameters": {
            "type": "object",
            "properties": {
              "temperature": {"type": "integer"}
            },
            "required": ["temperature"]
          }
        }
      }
    ],
    "tool_choice": "auto",
    "reasoning_effort": "low"
  }'
```

</TabItem>
</Tabs>

### 重要说明

1. **自动处理**：LiteLLM 自动从 Gemini 响应中提取思维签名，并在你把助手消息纳入对话历史时保留它们，无需手动提取或管理。

2. **并行函数调用**：模型并行发起多个函数调用时，只有第一个带思维签名，后续并行调用不带。

3. **串行函数调用**：在多步函数调用场景中，每一步的第一个函数调用都有自己的思维签名，必须保留。

4. **上下文必需**：在带函数调用的多轮对话中，思维签名对保持推理上下文至关重要；缺少它们，模型可能丢失先前推理的上下文。

5. **格式**：思维签名存放在响应中工具调用的 `provider_specific_fields.thought_signature` 里；把助手消息追加进对话历史时会自动带上。

6. **对话补全客户端**：对于无法控制上一条助手消息是否原样保留的对话补全客户端（如 LangChain 的 ChatOpenAI），LiteLLM 还会把思维签名追加到工具调用 id 中（`call_123__thought__<thought-signature>`）保存，并在向 Gemini 发出外发请求前再提取出来。对限制 id 长度的客户端，参见[缩短工具调用 id](#缩短工具调用-id)。

### 缩短工具调用 id

默认情况下，工具调用带思维签名时，LiteLLM 返回的工具调用 id 会包含整个签名，形如 `call_123__thought__<thought-signature>`。Gemini 只对并行批次中的第一个调用签名，因此其余 id 本来就短。签名通常长达数百个字符，限制 id 长度的客户端会拒绝该工具调用。例如 AWS Bedrock AgentCore 最多允许 128 个字符。

设置 `thought_signature_in_tool_call_id: false` <SinceVersion v="1.109.0" /> 即可得到 `call_436686` 这样的短 id。此时 LiteLLM 只在携带签名的工具调用的 `provider_specific_fields.thought_signature` 中返回签名。该设置适用于通过 `gemini/` 和 `vertex_ai/` 在 `/chat/completions` 和 `/responses` 上调用的 Gemini 模型，流式与非流式均生效。不设置时，id 仍如前文那样包含签名。

可在 `config.yaml` 的某个部署上设置：

```yaml
model_list:
  - model_name: {{gemini_flash}}
    litellm_params:
      model: gemini/{{gemini_flash}}
      api_key: os.environ/GEMINI_API_KEY
      thought_signature_in_tool_call_id: false
```

也可按请求设置，请求中的取值优先于部署上的取值。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion

tools = [
    {
        "type": "function",
        "function": {
            "name": "get_current_temperature",
            "description": "Gets the current weather temperature for a given location.",
            "parameters": {
                "type": "object",
                "properties": {"location": {"type": "string"}},
                "required": ["location"],
            },
        },
    }
]

response = completion(
    model="gemini/{{gemini_flash}}",
    messages=[{"role": "user", "content": "What's the temperature in London?"}],
    tools=tools,
    reasoning_effort="low",
    thought_signature_in_tool_call_id=False,
)
print(response.choices[0].message.tool_calls[0].id)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```bash
curl http://localhost:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "{{gemini_flash}}",
    "messages": [{"role": "user", "content": "What'\''s the temperature in London?"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "get_current_temperature",
        "description": "Gets the current weather temperature for a given location.",
        "parameters": {
          "type": "object",
          "properties": {"location": {"type": "string"}},
          "required": ["location"]
        }
      }
    }],
    "reasoning_effort": "low",
    "thought_signature_in_tool_call_id": false
  }'
```

</TabItem>
</Tabs>

该值是布尔值；能转换为布尔的值（如 `"false"` 或 `0`）也可接受。其他任何值（如 `"maybe"`）会得到 HTTP 400 错误，并在错误信息中点名 `thought_signature_in_tool_call_id`。设置 `drop_params: true` 时，LiteLLM 会丢弃坏值，改用部署上的值；部署未设置时使用默认值。

下一轮请把助手消息连同其工具调用按原样传回，包括 `provider_specific_fields`。LiteLLM 从 `provider_specific_fields` 读取签名，并随工具调用一并发给 Gemini。使用 OpenAI 客户端时，`messages.append(response.choices[0].message)` 就是这么做的，如上文[多轮示例](#结合思维签名的多轮函数调用)所示。在 `/responses` 上，每个 `function_call` 输出条目都带同样的 `provider_specific_fields`，下次在 `input` 中原样传回即可。LiteLLM 只有在该请求同样把此设置设为 `false` 时才从输入条目读取这些字段，因此如果按请求设置，每一轮都要设置，或者改为在部署上设置。

如果客户端只传回短 id 而丢弃 `provider_specific_fields`，LiteLLM 就没有签名可发。对 Gemini 3 及更新的模型，它会在每条助手消息的第一个工具调用上放一个占位签名，请求仍会成功，但模型会丢失真实签名所承载的推理。因此，如果你的客户端能接受长 id 但会丢弃 `provider_specific_fields`，请保持默认值。

## JSON 模式

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 
import json 
import os 

os.environ['GEMINI_API_KEY'] = ""

messages = [
    {
        "role": "user",
        "content": "List 5 popular cookie recipes."
    }
]



completion(
    model="gemini/{{gemini_pro}}", 
    messages=messages, 
    response_format={"type": "json_object"} # KEY CHANGE
)

print(json.loads(completion.choices[0].message.content))
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 把模型加入 config.yaml
```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```
$ litellm --config /path/to/config.yaml
```

3. 发送请求！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{gemini_pro}}",
  "messages": [
        {"role": "user", "content": "List 5 popular cookie recipes."}
    ],
  "response_format": {"type": "json_object"}
}
'
```

</TabItem>
</Tabs>
## Gemini-Pro-Vision
LiteLLM 支持在 `url` 中传入以下类型的图像
- 直接链接的图像——https://storage.googleapis.com/github-repo/img/gemini/intro/landmark3.jpg
- 本地存储中的图像——./localimage.jpeg

## 图像与视频的媒体分辨率控制

LiteLLM 支持 OpenAI 的 `detail` 参数，用于指定 Gemini 模型的图像分辨率。不同 Gemini 版本的行为不同：

| Gemini 版本 | 分辨率控制 | 行为 |
|----------------|-------------------|----------|
| Gemini 3+ | 按部分 | 每张图像/视频可有自己的 `detail` 设置 |
| Gemini 2.x（2.0、2.5） | 全局 | 所有图像中最高的 `detail` 会通过 `generationConfig` 的 `mediaResolution` 全局生效 |

**支持的 `detail` 取值：**
- `"low"`——映射到 `MEDIA_RESOLUTION_LOW`（图像 280 token，视频每帧 70 token）
- `"medium"`——映射到 `MEDIA_RESOLUTION_MEDIUM`
- `"high"`——映射到 `MEDIA_RESOLUTION_HIGH`（图像 1120 token）
- `"ultra_high"`——映射到 `MEDIA_RESOLUTION_ULTRA_HIGH`
- `"auto"` 或 `None`——由模型决定最佳分辨率（不设置 `media_resolution`）

**用法示例：**

<Tabs>
<TabItem value="images" label="图像">

```python
from litellm import completion

messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "image_url",
                "image_url": {
                    "url": "https://example.com/chart.png",
                    "detail": "high"  # High resolution for detailed chart analysis
                }
            },
            {
                "type": "text",
                "text": "Analyze this chart"
            },
            {
                "type": "image_url",
                "image_url": {
                    "url": "https://example.com/icon.png",
                    "detail": "low"  # Low resolution for simple icon
                }
            }
        ]
    }
]

# Works with both Gemini 2.x and 3+
response = completion(
    model="gemini/{{gemini_flash}}",  # or {{gemini_pro}}
    messages=messages,
)
```

</TabItem>
<TabItem value="videos" label="视频（file 形式）">

```python
from litellm import completion

messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": "Analyze this video"
            },
            {
                "type": "file",
                "file": {
                    "file_id": "gs://my-bucket/video.mp4",
                    "format": "video/mp4",
                    "detail": "high"  # High resolution for detailed video analysis
                }
            }
        ]
    }
]

response = completion(
    model="gemini/{{gemini_pro}}",
    messages=messages,
)
```

</TabItem>
</Tabs>

:::info
**Gemini 3+ 按部分分辨率：**每张图像或每段视频都可以有自己的 `detail` 设置，因此可以在一个请求中混用不同分辨率（例如高清图表搭配低清图标）。`image_url` 与 `file` 两种内容类型都支持。

**Gemini 2.x 全局分辨率：**多张图像的 `detail` 不同时，LiteLLM 取其中最高的分辨率，并通过 `generationConfig` 的 `mediaResolution` 全局应用（例如一张图像为 `"low"`、另一张为 `"high"`，则所有图像都按 `"high"` 处理）。
:::

## 视频元数据控制

LiteLLM 通过 `video_metadata` 字段为所有 Gemini 模型（2.x 与 3+）提供细粒度的视频处理控制，可用于指定视频分析的抽帧速率和时间范围。只有通过 `detail` 设置的按部分 `media_resolution` 才限于 Gemini 3+

**支持的 `video_metadata` 参数：**

| 参数 | 类型 | 说明 | 示例 |
|-----------|------|-------------|---------|
| `fps` | 数字 | 抽帧速率（每秒帧数） | `5` |
| `start_offset` | 字符串 | 视频片段处理的起始时间 | `"10s"` |
| `end_offset` | 字符串 | 视频片段处理的结束时间 | `"60s"` |

:::note
**字段名转换：**LiteLLM 会自动为 Gemini API 把 snake_case 字段名转换为 camelCase：
- `start_offset` → `startOffset`
- `end_offset` → `endOffset`
- `fps` 保持不变
:::

:::warning
- **建议用于视频文件：**`video_metadata` 为视频文件设计，其他媒体类型的错误处理交由 Vertex AI API 负责
- **支持的文件格式：**支持 `gs://`、`https://` 与 base64 编码的视频文件
:::

**用法示例：**

<Tabs>
<TabItem value="basic" label="基础视频元数据">

```python
from litellm import completion

response = completion(
    model="gemini/{{gemini_pro}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Analyze this video clip"},
                {
                    "type": "file",
                    "file": {
                        "file_id": "gs://my-bucket/video.mp4",
                        "format": "video/mp4",
                        "video_metadata": {
                            "fps": 5,               # Extract 5 frames per second
                            "start_offset": "10s",  # Start from 10 seconds
                            "end_offset": "60s"     # End at 60 seconds
                        }
                    }
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="combined" label="与 detail 组合使用">

```python
from litellm import completion

response = completion(
    model="gemini/{{gemini_pro}}",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Provide detailed analysis of this video segment"},
                {
                    "type": "file",
                    "file": {
                        "file_id": "https://example.com/presentation.mp4",
                        "format": "video/mp4",
                        "detail": "high",  # High resolution for detailed analysis
                        "video_metadata": {
                            "fps": 10,              # Extract 10 frames per second
                            "start_offset": "30s",  # Start from 30 seconds
                            "end_offset": "90s"     # End at 90 seconds
                        }
                    }
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: {{gemini_pro}}
    litellm_params:
      model: gemini/{{gemini_pro}}
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 发送请求

```bash
curl http://0.0.0.0:4000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR-LITELLM-KEY>" \
  -d '{
    "model": "{{gemini_pro}}",
    "messages": [
      {
        "role": "user",
        "content": [
          {"type": "text", "text": "Analyze this video clip"},
          {
            "type": "file",
            "file": {
              "file_id": "gs://my-bucket/video.mp4",
              "format": "video/mp4",
              "detail": "high",
              "video_metadata": {
                "fps": 5,
                "start_offset": "10s",
                "end_offset": "60s"
              }
            }
          }
        ]
      }
    ]
  }'
```

</TabItem>
</Tabs>

## 使用示例
```python
import os
import litellm
from dotenv import load_dotenv

# Load the environment variables from .env file
load_dotenv()
os.environ["GEMINI_API_KEY"] = os.getenv('GEMINI_API_KEY')

prompt = 'Describe the image in a few sentences.'
# Note: You can pass here the URL or Path of image directly.
image_url = 'https://storage.googleapis.com/github-repo/img/gemini/intro/landmark3.jpg'

# Create the messages payload according to the documentation
messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": prompt
            },
            {
                "type": "image_url",
                "image_url": {"url": image_url}
            }
        ]
    }
]

# Make the API call to Gemini model
response = litellm.completion(
    model="gemini/{{gemini_pro}}",
    messages=messages,
)

# Extract the response content
content = response.get('choices', [{}])[0].get('message', {}).get('content')

# Print the result
print(content)
```

## gemini-robotics-er-1.5-preview 用法

```python
from litellm import api_base
from openai import OpenAI
import os
import base64

client = OpenAI(base_url="http://0.0.0.0:4000", api_key="sk-<your-litellm-api-key>")
base64_image = base64.b64encode(open("closeup-object-on-table-many-260nw-1216144471.webp", "rb").read()).decode()

import json
import re
tools = [{"codeExecution": {}}] 
response = client.chat.completions.create(
    model="gemini/gemini-robotics-er-1.5-preview",
    messages=[
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "Point to no more than 10 items in the image. The label returned should be an identifying name for the object detected. The answer should follow the json format: [{\"point\": [y, x], \"label\": <label1>}, ...]. The points are in [y, x] format normalized to 0-1000."
                },
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}
                }
            ]
        }
    ],
    tools=tools
)

# Extract JSON from markdown code block if present
content = response.choices[0].message.content
# Look for triple-backtick JSON block
match = re.search(r'```json\s*(.*?)\s*```', content, re.DOTALL)
if match:
    json_str = match.group(1)
else:
    json_str = content

try:
    data = json.loads(json_str)
    print(json.dumps(data, indent=2))
except Exception as e:
    print("Error parsing response as JSON:", e)
    print("Response content:", content)
```

## 用法：PDF、视频等文件

### 内联数据（如音频流）

LiteLLM 遵循 OpenAI 格式，接受以 base64 编码字符串发送内联数据。

格式如下

```text
data:<mime_type>;base64,<encoded_data>
```

** LITELLM 调用 **

```python
import litellm
from pathlib import Path
import base64
import os

os.environ["GEMINI_API_KEY"] = "" 

litellm.set_verbose = True # See Raw call

audio_bytes = Path("speech_vertex.mp3").read_bytes()
encoded_data = base64.b64encode(audio_bytes).decode("utf-8")
print("Audio Bytes = {}".format(audio_bytes))
model = "gemini/{{gemini_flash}}"
response = litellm.completion(
    model=model,
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Please summarize the audio."},
                {
                    "type": "file",
                    "file": {
                        "file_data": "data:audio/mp3;base64,{}".format(encoded_data), # SET MIME_TYPE + DATA
                    }
                },
            ],
        }
    ],
)
```

** 等价的 GOOGLE API 调用 **

```python
# Initialize a Gemini model appropriate for your use case.
model = genai.GenerativeModel('models/{{gemini_flash}}')

# Create the prompt.
prompt = "Please summarize the audio."

# Load the samplesmall.mp3 file into a Python Blob object containing the audio
# file's bytes and then pass the prompt and the audio to Gemini.
response = model.generate_content([
    prompt,
    {
        "mime_type": "audio/mp3",
        "data": pathlib.Path('samplesmall.mp3').read_bytes()
    }
])

# Output Gemini's response to the prompt and the inline audio.
print(response.text)
```

### https:// 文件

```python
import litellm
import os

os.environ["GEMINI_API_KEY"] = "" 

litellm.set_verbose = True # See Raw call

model = "gemini/{{gemini_flash}}"
response = litellm.completion(
    model=model,
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Please summarize the file."},
                {
                    "type": "file",
                    "file": {
                        "file_id": "https://storage...", # SET THE IMG URL
                        "format": "application/pdf" # OPTIONAL
                    }
                },
            ],
        }
    ],
)
```

### gs:// 文件

```python
import litellm
import os

os.environ["GEMINI_API_KEY"] = "" 

litellm.set_verbose = True # See Raw call

model = "gemini/{{gemini_flash}}"
response = litellm.completion(
    model=model,
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Please summarize the file."},
                {
                    "type": "file",
                    "file": {
                        "file_id": "gs://storage...", # SET THE IMG URL
                        "format": "application/pdf" # OPTIONAL
                    }
                },
            ],
        }
    ],
)
```


## 对话模型
:::tip

**我们支持全部 Gemini 模型，只需在发送 litellm 请求时把 `model` 设为 `gemini/<gemini 上的任意模型>` 即可**

:::
| 模型名 | 函数调用 | 所需系统变量 |
|-----------------------|--------------------------------------------------------|--------------------------------|
| gemini-pro            | `completion(model='gemini/gemini-pro', messages)`            | `os.environ['GEMINI_API_KEY']` |
| gemini-1.5-pro-latest | `completion(model='gemini/gemini-1.5-pro-latest', messages)` | `os.environ['GEMINI_API_KEY']` |
| gemini-2.0-flash     | `completion(model='gemini/gemini-2.0-flash', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-2.0-flash-exp     | `completion(model='gemini/gemini-2.0-flash-exp', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-2.0-flash-lite-preview-02-05	     | `completion(model='gemini/gemini-2.0-flash-lite-preview-02-05', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-2.5-flash-preview-09-2025     | `completion(model='gemini/gemini-2.5-flash-preview-09-2025', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-2.5-flash-lite-preview-09-2025     | `completion(model='gemini/gemini-2.5-flash-lite-preview-09-2025', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-3.1-flash-lite-preview     | `completion(model='gemini/gemini-3.1-flash-lite-preview', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-flash-latest     | `completion(model='gemini/gemini-flash-latest', messages)`     | `os.environ['GEMINI_API_KEY']` |
| gemini-flash-lite-latest     | `completion(model='gemini/gemini-flash-lite-latest', messages)`     | `os.environ['GEMINI_API_KEY']` |



## 上下文缓存

Google AI Studio 的上下文缓存通过在下面这个位置加 `cache_control` 来使用：

```bash
{
    {
        "role": "system",
        "content": ...,
        "cache_control": {"type": "ephemeral"} # KEY CHANGE
    },
    ...
}
```

把它放进你的消息内容块即可。

### 自定义 TTL 支持

现在可以用 `ttl` 参数为缓存内容指定自定义存活时间（TTL）：

```bash
{
    {
        "role": "system",
        "content": ...,
        "cache_control": {
            "type": "ephemeral",
            "ttl": "3600s"  # Cache for 1 hour
        }
    },
    ...
}
```

**TTL 格式要求：**
- 必须是以表示秒的 's' 结尾的字符串
- 必须包含正数（可以是小数）
- 示例：`"3600s"`（1 小时）、`"7200s"`（2 小时）、`"1800s"`（30 分钟）、`"1.5s"`（1.5 秒）

**TTL 行为：**
- 多条缓存消息的 TTL 不同时，取遇到的第一个有效 TTL
- 无效的 TTL 格式会被忽略，缓存将使用 Google 的默认过期时间
- 未指定 TTL 时，适用 Google 的默认缓存过期时间（约 1 小时）

### 架构图

<Image img={require('../../img/gemini_context_caching.png')} />

**说明：**

- [相关代码](https://github.com/BerriAI/litellm/blob/main/litellm/llms/vertex_ai/context_caching/vertex_ai_context_caching.py#L255)

- Gemini 上下文缓存只允许缓存一段连续消息。

- 若多个不连续的块都含 `cache_control`，将使用第一个连续块。（以 [Gemini 格式](https://ai.google.dev/api/caching#cache_create-SHELL)发送到 `/cachedContent`）

- 发往 Gemini `/generateContent` 端点的原始请求如下：

```bash
curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/{{gemini_flash}}:generateContent?key=$GOOGLE_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
      "contents": [
        {
          "parts":[{
            "text": "Please summarize this transcript"
          }],
          "role": "user"
        },
      ],
      "cachedContent": "'$CACHE_NAME'"
    }'

```

### 用法示例

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 

for _ in range(2): 
    resp = completion(
        model="gemini/{{gemini_pro}}",
        messages=[
        # System Message
            {
                "role": "system",
                "content": [
                    {
                        "type": "text",
                        "text": "Here is the full text of a complex legal agreement" * 4000,
                        "cache_control": {"type": "ephemeral"}, # KEY CHANGE
                    }
                ],
            },
            # marked for caching with the cache_control parameter, so that this checkpoint can read from the previous cache.
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "What are the key terms and conditions in this agreement?",
                        "cache_control": {"type": "ephemeral"},
                    }
                ],
            }]
    )

    print(resp.usage) # 2nd usage block will be less, since cached tokens used
```

</TabItem>
<TabItem value="sdk-ttl" label="带自定义 TTL 的 SDK">

```python
from litellm import completion 

# Cache for 2 hours (7200 seconds)
resp = completion(
    model="gemini/{{gemini_pro}}",
    messages=[
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "Here is the full text of a complex legal agreement" * 4000,
                    "cache_control": {
                        "type": "ephemeral", 
                        "ttl": "7200s"  # Cache for 2 hours
                    },
                }
            ],
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What are the key terms and conditions in this agreement?",
                    "cache_control": {
                        "type": "ephemeral",
                        "ttl": "3600s"  # This TTL will be ignored (first one is used)
                    },
                }
            ],
        }
    ]
)

print(resp.usage)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
    - model_name: {{gemini_pro}}
      litellm_params:
        model: gemini/{{gemini_pro}}
        api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

[**查看 Langchain、OpenAI JS、Llamaindex 等示例**](../proxy/user_keys.md#请求格式)

<Tabs>
<TabItem value="curl" label="Curl">

```bash
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "{{gemini_pro}}",
    "messages": [
        # System Message
            {
                "role": "system",
                "content": [
                    {
                        "type": "text",
                        "text": "Here is the full text of a complex legal agreement" * 4000,
                        "cache_control": {"type": "ephemeral"}, # KEY CHANGE
                    }
                ],
            },
            # marked for caching with the cache_control parameter, so that this checkpoint can read from the previous cache.
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "What are the key terms and conditions in this agreement?",
                        "cache_control": {"type": "ephemeral"},
                    }
                ],
            }],
}'
```
</TabItem>
<TabItem value="curl-ttl" label="带自定义 TTL 的 Curl">

```bash
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "{{gemini_pro}}",
    "messages": [
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "Here is the full text of a complex legal agreement" * 4000,
                    "cache_control": {
                        "type": "ephemeral",
                        "ttl": "7200s"
                    }
                }
            ]
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "What are the key terms and conditions in this agreement?",
                    "cache_control": {
                        "type": "ephemeral",
                        "ttl": "3600s"
                    }
                }
            ]
        }
    ]
}'
```
</TabItem>
<TabItem value="openai-python" label="OpenAI Python SDK">

```python 
import openai
client = openai.AsyncOpenAI(
    api_key="anything",            # litellm proxy api key
    base_url="http://0.0.0.0:4000" # litellm proxy base url
)


response = await client.chat.completions.create(
    model="{{gemini_pro}}",
    messages=[
        {
            "role": "system",
            "content": [
                    {
                        "type": "text",
                        "text": "Here is the full text of a complex legal agreement" * 4000,
                        "cache_control": {"type": "ephemeral"}, # KEY CHANGE
                    }
            ],
        },
        {
            "role": "user",
            "content": "what are the key terms and conditions in this agreement?",
        },
    ]
)

```

</TabItem>
<TabItem value="openai-python-ttl" label="带 TTL 的 OpenAI Python SDK">

```python 
import openai
client = openai.AsyncOpenAI(
    api_key="anything",            # litellm proxy api key
    base_url="http://0.0.0.0:4000" # litellm proxy base url
)

response = await client.chat.completions.create(
    model="{{gemini_pro}}",
    messages=[
        {
            "role": "system",
            "content": [
                {
                    "type": "text",
                    "text": "Here is the full text of a complex legal agreement" * 4000,
                    "cache_control": {
                        "type": "ephemeral",
                        "ttl": "7200s"  # Cache for 2 hours
                    }
                }
            ],
        },
        {
            "role": "user",
            "content": "what are the key terms and conditions in this agreement?",
        },
    ]
)
```

</TabItem>
</Tabs>

</TabItem>
</Tabs>

## 图像生成

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import completion 

response = completion(
    model="gemini/gemini-2.0-flash-exp-image-generation",
    messages=[{"role": "user", "content": "Generate an image of a cat"}],
    modalities=["image", "text"],
)
assert response.choices[0].message.content is not None # "data:image/png;base64,e4rr.."
```
</TabItem>
<TabItem value="proxy" label="PROXY">

1. 配置 config.yaml

```yaml
model_list:
  - model_name: gemini-2.0-flash-exp-image-generation
    litellm_params:
      model: gemini/gemini-2.0-flash-exp-image-generation
      api_key: os.environ/GEMINI_API_KEY
```

2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

3. 测试！

```bash
curl -L -X POST 'http://localhost:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "gemini-2.0-flash-exp-image-generation",
    "messages": [{"role": "user", "content": "Generate an image of a cat"}],
    "modalities": ["image", "text"]
}'
```

</TabItem>
</Tabs>

### 图像生成定价

Gemini 图像生成模型（如 `gemini-3-pro-image-preview`）会在响应用量中返回 `image_tokens`。这类 token 的定价与文本 token 不同：

| Token 类型 | 每百万 token 价格 | 每 token 价格 |
|------------|---------------------|-----------------|
| 文本输出 | $12 | $0.000012 |
| 图像输出 | $120 | $0.00012 |

图像 token 的数量取决于输出分辨率：

| 分辨率 | 每张图像 token 数 | 每张图像成本 |
|------------|------------------|----------------|
| 1K-2K（1024x1024 至 2048x2048） | 1,120 | $0.134 |
| 4K (4096x4096) | 2,000 | $0.24 |

LiteLLM 会使用模型价格配置中的 `output_cost_per_image_token` 自动计算成本。

**响应用量示例：**
```json
{
    "completion_tokens_details": {
        "reasoning_tokens": 225,
        "text_tokens": 0,
        "image_tokens": 1120
    }
}
```

更多细节参见 [Google 的 Gemini 定价文档](https://ai.google.dev/gemini-api/docs/pricing)。
