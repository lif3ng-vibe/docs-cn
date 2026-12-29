---
title: "LiteLLM 上的 Nace Drex 决策模型"
sidebar_label: "Nace Drex"
description: "通过 LiteLLM Python SDK 或 AI 网关的 /v1/decisions 与 /v1/systemone 路由，向 Nace Drex 模型提出带类型的文本与图像决策问题。"
---

# Nace Drex

<SinceVersion v="1.109.0-rc.1" />

[Nace](https://nace.ai) 通过托管在 `console.nace.ai` 的 API 提供 Drex 决策模型。Drex 模型不生成文本，而是针对输入回答带类型的问题——例如是非题、从固定选项中挑选，或在量表上给出等级——并为每个答案给出校准过的概率。Drex Max 系列模型还能读取图像。LiteLLM 在[决策路由](../decisions.md)上提供 Drex 模型：`/v1/decisions` 对应 OpenAI Decisions 格式，`/v1/systemone` 对应 System One 格式。

| 属性 | 详情 |
|----------|---------|
| LiteLLM 上的提供商路由 | `nace/` |
| 模型 | `nace/drex-max-v1.2`（推荐）、`nace/drex-max-finance`、`nace/drex-latest`（指向 `drex-max-v1.2`）。已停用的 ID `nace/drex-max-v1.1`、`nace/drex-max`、`nace/drex-v2.0`、`nace/drex-v1.5`、`nace/drex-v1.1` 和 `nace/drex-v1.0` 仍然可用，Nace 会以 `drex-max-v1.2` 应答 |
| LiteLLM 端点 | `/v1/decisions`、`/v1/systemone` |
| 问题类型 | `predicate` 或 `noul`、`choice`、`score` |
| 图像输入 | 除 `drex-v2.0` 外的所有模型 ID，每次请求最多 8 张 PNG、JPEG 或 WebP 图像 |
| 价格 | Nace 对 `drex-max-v1.2` 及已停用 ID 按每百万输入 token 收 0.04 美元，对 `drex-max-finance` 收 0.03 美元；输出 token 不计费。LiteLLM 的成本映射见[成本追踪](#成本追踪) |

该提供商最早随 [v1.109.0-dev.1](https://github.com/BerriAI/litellm/releases/tag/v1.109.0-dev.1) 通过 [PR #46523](https://github.com/BerriAI/litellm/pull/46523) 发布。图像输入最早随 v1.111.0-dev.2 通过 [PR #48426](https://github.com/BerriAI/litellm/pull/48426) 发布，并包含在 <SinceVersion v="1.111.0-rc.1" /> 中。Nace 在 2026-09-28 至 2026-11-25 之间停用了更早的 ID，并把它们转发到 `drex-max-v1.2`，因此无需升级 LiteLLM。Nace 在 [Drex Max 指南](https://console.nace.ai/docs/drex/guides/drex-max)和[模型参考](https://console.nace.ai/docs/drex/reference/models)中说明了模型、价格与限制。

## 环境变量

| 变量 | 是否必需 | 取值 |
|----------|----------|-------|
| `NACE_API_KEY` | 是 | 来自 [Nace 控制台](https://console.nace.ai)的 API 密钥 |
| `NACE_API_BASE` | 否 | 默认 `https://console.nace.ai`。`NACE_BASE_URL` 也会被读取 |

LiteLLM 会去掉 base 末尾的 `/` 或 `/v1` 并拼接 `/v1/systemone`，因此 `https://console.nace.ai/v1` 与默认地址到达同一路由。从 v1.111.0-dev.2 起的版本会在每个 Drex 请求上附带 `X-Nace-Client: litellm/<version>` 请求头。若要覆盖环境变量，可在部署上传入 `api_key` 和 `api_base`。

## 代理配置

把模型加入 `config.yaml`。由于 LiteLLM 成本映射中还没有 `drex-max-v1.2` 条目，这里用 `input_cost_per_token` 设定 Nace 价格以追踪花费。

```yaml showLineNumbers
model_list:
  - model_name: drex-max-v1.2
    litellm_params:
      model: nace/drex-max-v1.2
      api_key: os.environ/NACE_API_KEY
      input_cost_per_token: 0.00000004
    model_info:
      mode: evaluation
```

启动代理。

```bash showLineNumbers
export NACE_API_KEY="your-nace-key"
litellm --config config.yaml
```

## /v1/decisions

用 OpenAI Decisions 格式各提一种类型的问题。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "drex-max-v1.2",
  "input": "Help! My payouts have been failing for 3 days!",
  "questions": [
    {"type": "predicate", "name": "is_urgent", "instructions": "Does this convey urgency?"},
    {
      "type": "choice",
      "name": "team",
      "instructions": "Which team should handle this?",
      "choices": [
        {"value": "billing", "description": "payments, payouts and invoices"},
        {"value": "sales", "description": "new plans and upgrades"},
        {"value": "retail", "description": "in-store orders"}
      ]
    },
    {
      "type": "score",
      "name": "frustration",
      "instructions": "How frustrated is the writer?",
      "levels": [{"label": "calm"}, {"label": "frustrated"}, {"label": "angry"}]
    }
  ]
}'
```

响应如下（概率已四舍五入）。

```json
{
  "model": "drex-max-v1.2",
  "answers": [
    {"type": "predicate", "name": "is_urgent", "probability": 0.9644},
    {
      "type": "choice",
      "name": "team",
      "choice": "billing",
      "probabilities": [
        {"value": "billing", "probability": 0.9943},
        {"value": "sales", "probability": 0.0037},
        {"value": "retail", "probability": 0.0019}
      ],
      "confidence": 0.9915
    },
    {
      "type": "score",
      "name": "frustration",
      "score": 1.1415,
      "probabilities": [
        {"value": 0, "label": "calm", "probability": 0.0356},
        {"value": 1, "label": "frustrated", "probability": 0.7873},
        {"value": 2, "label": "angry", "probability": 0.1771}
      ],
      "confidence": 0.681
    }
  ],
  "usage": {
    "input_tokens": 166,
    "input_tokens_details": {"cached_tokens": 0, "cache_write_tokens": 0},
    "output_tokens": 307,
    "output_tokens_details": {"reasoning_tokens": 0},
    "total_tokens": 473
  }
}
```

## /v1/systemone

用 System One 格式提问。Nace 接受 `noul`、`choice` 和 `score` 问题。LiteLLM 会在调用 Nace 之前对 `box` 问题返回 400；若配置了 `drop_params` 且请求中还有其他问题，则直接丢弃该问题。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "drex-max-v1.2",
  "state": "A customer writes: my parcel arrived crushed and the mug inside is in pieces.",
  "questions": {
    "damaged": {"type": "noul", "instructions": "Does the customer report damaged goods?"},
    "urgency": {"type": "score", "instructions": "How urgent is this?", "criteria": ["low", "medium", "high"]}
  }
}'
```

响应如下（概率已四舍五入）。

```json
{
  "model": "drex-max-v1.2",
  "answers": {
    "damaged": {"type": "noul", "noul": 0.995, "confidence": 0.995},
    "urgency": {
      "type": "score",
      "score": 1.3417,
      "confidence": 0.341,
      "legend": {"0": "low", "1": "medium", "2": "high"},
      "probabilities": {"0": 0.0488, "1": 0.5607, "2": 0.3905}
    }
  },
  "usage": {"input_tokens": 127, "output_tokens": 187},
  "evaluation_time_ms": 224.8,
  "request_id": "req_dc634820e96312f1aa4404507cdbb0b4"
}
```

Nace 以数组形式返回评分的 `legend`，LiteLLM 会把它规范化成其他提供商返回的映射形式。`evaluation_time_ms` 和 `request_id` 来自 Nace，并在 `/v1/systemone` 上原样透传。

## 图像输入

<SinceVersion v="1.111.0-rc.1" />

除 `drex-v2.0` 外，每个模型 ID 每次请求最多读取 8 张图像。图像放在 System One 请求的 `images` 数组里，或作为 `/v1/decisions` 消息中的 `input_image` 部分发送，并在文本中按数组顺序以 `Image 1`、`Image 2` 等引用。LiteLLM 会把所有图像以 data URL 形式内联发送，并把 `{"content_type": ..., "base64": ...}` 条目转换成该形式。远程 `http(s)` 图像 URL 会在调用 Nace 之前被拒绝并报 `Nace requires inline base64 images or data URLs, not remote image URLs`，因为 LiteLLM 不会去抓取它。内联图像计入 Nace 4 MiB 的请求体上限。尽管 Nace 现在会用 `drex-max-v1.2` 应答 `drex-v2.0`，LiteLLM 仍会拒绝带图像的 `drex-v2.0` 请求；配置 `drop_params` 时会去掉图像后发送，但如果图像是唯一输入则仍返回 400。要发送图像请使用 `drex-max-v1.2`。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "drex-max-v1.2",
  "state": "Image 1 is a small colour swatch.",
  "questions": {
    "red": {"type": "noul", "instructions": "Is Image 1 mostly red?"},
    "colour": {"type": "choice", "instructions": "Which colour dominates Image 1?", "criteria": {"red": null, "green": null, "blue": null}}
  },
  "images": ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGO4IycHRwzEcQDTIxGBFNCZswAAAABJRU5ErkJggg=="]
}'
```

上例那张 4×4 红色 PNG 的响应如下（概率已四舍五入）。

```json
{
  "model": "drex-max-v1.2",
  "answers": {
    "red": {"type": "noul", "noul": 0.9945, "confidence": 0.9945},
    "colour": {
      "type": "choice",
      "choice": "red",
      "confidence": 0.9977,
      "probabilities": {"red": 0.9984, "green": 0.001, "blue": 0.0006}
    }
  },
  "usage": {"input_tokens": 189, "output_tokens": 151, "image_tokens": 64},
  "evaluation_time_ms": 237.1,
  "request_id": "req_75ce3d0510cd6c9db481f0f3f8356291"
}
```

图像 token 计入 `input_tokens`，并按输入价格计费。

## SDK

在 Python 中通过 `litellm.decisions`（OpenAI Decisions 格式）或 `litellm.systemone`（System One 格式）调用 Nace。[SDK 用法](../decisions.md#sdk-用法)介绍了异步版本与其他参数。

```python showLineNumbers title="OpenAI Decisions format"
import os
import litellm

os.environ["NACE_API_KEY"] = "<your-key>"

response = litellm.decisions(
    model="nace/drex-max-v1.2",
    input="Help! My payouts have been failing for 3 days!",
    questions=[
        {"type": "predicate", "name": "is_urgent", "instructions": "Does this convey urgency?"},
    ],
)
print(response.answers[0].probability)
```

```python showLineNumbers title="System One format with an image"
import os
import litellm

os.environ["NACE_API_KEY"] = "<your-key>"

response = litellm.systemone(
    model="nace/drex-max-v1.2",
    state="Image 1 is a small colour swatch.",
    questions={
        "red": {"type": "noul", "instructions": "Is Image 1 mostly red?"},
    },
    images=["data:image/png;base64,<base64-png-bytes>"],
)
print(response.answers["red"].noul)
```

## 成本追踪

LiteLLM 成本映射把 `nace/drex-max`、`nace/drex-max-v1.1`、`nace/drex-latest`、`nace/drex-v1.0`、`nace/drex-v1.5` 和 `nace/drex-v2.0` 定价为每百万输入 token 0.03 美元，且没有输出价格。LiteLLM 启动时会下载最新成本映射，因此旧版本也会用到这些价格。当设置了 `LITELLM_LOCAL_MODEL_COST_MAP=True` 或 `LITELLM_OFFLINE_MODE=true`，或下载失败时，会改用随版本捆绑的[那份副本](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#air-gapped-and-egress-restricted-deployments)；`LITELLM_MODEL_COST_MAP_URL` 则可从其他 URL 加载映射。截至 v1.111.0-dev.1 的版本捆绑的价格为：`nace/drex-v1.0` 0.04 美元、`nace/drex-v1.5` 0.05 美元、`nace/drex-v2.0` 与 `nace/drex-latest` 0.06 美元。若成本映射中存在 Nace 在响应里报告的那个模型，LiteLLM 按该模型计价，否则按请求的模型计价。成本映射中没有 `drex-max-v1.2`、`drex-max-finance` 和 `drex-v1.1` 条目，因此调用 `drex-latest` 或除 `drex-v1.1` 外的已停用 ID 会按 0.03 美元入账，而 Nace 实际收 0.04 美元；调用 `nace/drex-max-v1.2`、`nace/drex-max-finance` 或 `nace/drex-v1.1` 则入账成本为零。要记录 Nace 的真实价格，请像[代理配置](#代理配置)那样在部署的 `litellm_params` 里设置 `input_cost_per_token`：`drex-max-v1.2`、`drex-latest` 与已停用 ID 设 `0.00000004`，`drex-max-finance` 设 `0.00000003`。LiteLLM 有价格时，代理会在 `x-litellm-response-cost` 响应头中返回成本并写入花费日志；没有价格时则省略该响应头。

## 用作 Auto Router 分类器

在 LiteLLM Auto Router 中，Drex 可以为每个请求挑选模型层级。把上面的部署加入 `model_list`，并把路由器 `opensource_classifier_config` 中的 `deployment_name` 设为它的 `model_name`，做法见[使用已部署的决策模型](https://docs.litellm.ai/docs/auto_router/decision_classifiers#use-a-deployed-decision-model)。分类器调用会经由该部署发出，并使用它的凭据和价格。
