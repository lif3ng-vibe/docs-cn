---
title: "LiteLLM 上的 Strands Decider 模型"
sidebar_label: "Strands Decider"
description: "在 LiteLLM 的 /v1/decisions 与 /v1/systemone 路由后运行 Strands Decider 模型：代理配置、SDK 调用、成本追踪与 Auto Router 用法。"
---

# Strands Decider

[Strands Decider](https://huggingface.co/StrandsAgents/strands-decider-2B-hobson-v19) 是一个跑在你自己服务器上的小型决策模型。它不生成文本，而是对输入回答结构化的问题——例如一个是非题、从固定选项中挑一个，或在量表上给一个等级——并为每个答案给出校准过的概率。LiteLLM 把它放在[决策路由](../decisions.md)上提供：`/v1/decisions` 对应 OpenAI Decisions 格式，`/v1/systemone` 对应 System One 格式。

| 属性 | 说明 |
|----------|---------|
| LiteLLM 上的提供商路由 | `strands_decider/` |
| 模型 | `strands_decider/strands-decider-2B-hobson-v19` |
| LiteLLM 端点 | `/v1/decisions`、`/v1/systemone` |
| 问题类型 | `predicate` 或 `noul`、`choice`、`score` |
| 图像输入 | 不支持 |
| LiteLLM 中的价格 | 每 token $0 |

`1.104.x` 系列的 `v1.104.2` 及之后版本、以及 `v1.105.0-rc.3` 及之后版本可用。`v1.106.0-dev.1` 没有 `/v1/systemone` 路由，而是在 `/v1/decisions` 上接收 System One 格式，所以在该构建上请把 [/v1/systemone](#v1systemone) 的请求体发到 `/v1/decisions`，并调用 `litellm.decisions` 时用 `state` 代替 `input`。

## 部署模型

安装 `strands-decider` 包并启动它的 HTTP 服务器。首次启动会从 Hugging Face 下载权重。

```bash
pip install strands-decider
strands-decider serve StrandsAgents/strands-decider-2B-hobson-v19 --port 8000
```

不传 `--device` 时，服务器会依次尝试 CUDA、MPS、CPU。传 `--device cuda`、`--device mps` 或 `--device cpu` 可指定其一。在 Apple 芯片上，`pip install 'strands-decider[mlx]'` 之后可用 `--device mlx` 让模型跑在 MLX 上。

`strands-decider-2B-hobson-v21` 检查点的用法相同。改用它时，把下文示例中的 `model` 设为 `strands_decider/strands-decider-2B-hobson-v21`。

服务器绑定在 `127.0.0.1` 且没有鉴权，它的模型卡也说明仅供本地实验使用。请尽量让 LiteLLM 跑在同一台机器上。当 LiteLLM 跑在容器里或另一台机器上时，把服务器留在 `127.0.0.1` 并置于校验 bearer token 的反向代理之后，同时把 `STRANDS_DECIDER_API_KEY` 设成该 token。`--host` 会改变服务器的绑定地址，但任何能访问该地址的人都可以不带 token 直接调用服务器。

确认服务器能正常响应。

```bash
curl -s localhost:8000/v1/systemone -H 'content-type: application/json' -d '{
  "state": "Help! My payouts have been failing for 3 days!",
  "questions": {"is_urgent": {"type": "noul", "instructions": "Does this convey urgency?"}}
}'
```

```json
{
  "model": "strands-decider-2B-hobson-v19",
  "answers": {"is_urgent": {"type": "noul", "noul": 0.8287}},
  "usage": {"input_tokens": 86, "output_tokens": 1},
  "latency_ms": 1651.63
}
```

## 环境变量

| 变量 | 是否必需 | 取值 |
|----------|----------|-------|
| `STRANDS_DECIDER_API_BASE` | 必需，或设置 `api_base` | 服务器基地址 |
| `STRANDS_DECIDER_API_KEY` | 可选 | Bearer token |

把 `STRANDS_DECIDER_API_BASE` 设为服务器的基地址，不带 `/v1/systemone`，例如 `http://127.0.0.1:8000`。LiteLLM 会去掉末尾的 `/` 或 `/v1` 再拼上 `/v1/systemone`，所以 `http://127.0.0.1:8000/v1` 指向同一路由。

Strands Decider 没有默认主机，所以必须设置 `STRANDS_DECIDER_API_BASE` 或传入 `api_base`。两者都没有时，LiteLLM 会返回 `400`，报 `api_base is required for Decisions provider 'strands_decider'`，且不会调用服务器。

只有设置了 `STRANDS_DECIDER_API_KEY` 或 `api_key` 时，LiteLLM 才会发送 `Authorization: Bearer <key>`，否则不发送 `Authorization` 请求头。`strands-decider serve` 本身没有鉴权，所以只有当服务器前面有组件校验该密钥时才需要设置。

## 代理配置

1. 把模型加进 `config.yaml`。

```yaml showLineNumbers
model_list:
  - model_name: strands-decider
    litellm_params:
      model: strands_decider/strands-decider-2B-hobson-v19
      api_base: os.environ/STRANDS_DECIDER_API_BASE
```

2. 启动代理。

```bash showLineNumbers
export STRANDS_DECIDER_API_BASE=http://127.0.0.1:8000
litellm --config config.yaml
```

## /v1/decisions

以 OpenAI Decisions 格式对每种类型各问一个问题。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/decisions' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "strands-decider",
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

响应

```json
{
  "model": "strands-decider-2B-hobson-v19",
  "answers": [
    {"type": "predicate", "name": "is_urgent", "probability": 0.8287},
    {
      "type": "choice",
      "name": "team",
      "choice": "billing",
      "probabilities": [
        {"value": "billing", "probability": 0.97},
        {"value": "sales", "probability": 0.0201},
        {"value": "retail", "probability": 0.0099}
      ],
      "confidence": 0.955
    },
    {
      "type": "score",
      "name": "frustration",
      "score": 1.2867,
      "probabilities": [
        {"value": 0, "label": "calm", "probability": 0.1335},
        {"value": 1, "label": "frustrated", "probability": 0.4463},
        {"value": 2, "label": "angry", "probability": 0.4202}
      ],
      "confidence": 0.4583
    }
  ],
  "usage": {
    "input_tokens": 211,
    "input_tokens_details": {"cached_tokens": 0, "cache_write_tokens": 0},
    "output_tokens": 3,
    "output_tokens_details": {"reasoning_tokens": 0},
    "total_tokens": 214
  }
}
```

## /v1/systemone

以 System One 格式提出同样的问题。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "strands-decider",
  "state": "Help! My payouts have been failing for 3 days!",
  "questions": {
    "is_urgent": {"type": "noul", "instructions": "Does this convey urgency?"},
    "team": {
      "type": "choice",
      "instructions": "Which team should handle this?",
      "criteria": {
        "billing": "payments, payouts and invoices",
        "sales": "new plans and upgrades",
        "retail": "in-store orders"
      }
    },
    "frustration": {
      "type": "score",
      "instructions": "How frustrated is the writer?",
      "criteria": ["calm", "frustrated", "angry"]
    }
  }
}'
```

响应

```json
{
  "model": "strands-decider-2B-hobson-v19",
  "answers": {
    "is_urgent": {"type": "noul", "noul": 0.8287},
    "team": {
      "type": "choice",
      "choice": "billing",
      "confidence": 0.955,
      "probabilities": {"billing": 0.97, "sales": 0.0201, "retail": 0.0099}
    },
    "frustration": {
      "type": "score",
      "score": 1.2867,
      "confidence": 0.4583,
      "legend": {"0": "calm", "1": "frustrated", "2": "angry"},
      "probabilities": {"0": 0.1335, "1": 0.4463, "2": 0.4202}
    }
  },
  "usage": {"input_tokens": 211, "output_tokens": 3},
  "latency_ms": 5118.34
}
```

`latency_ms` 由服务器返回，LiteLLM 会在 `/v1/systemone` 上透传它。

## SDK

用 Python 调用服务器时，OpenAI Decisions 格式用 `litellm.decisions`，System One 格式用 `litellm.systemone`。`litellm.systemone` 在 `1.104.x` 系列的 `v1.104.3` 及之后、`1.105.x` 系列的 `v1.105.0` 及之后、以及 `v1.106.0-rc.1` 及之后版本可用。[SDK 用法](../decisions.md#sdk-用法)介绍了异步版本和其他参数。

```python showLineNumbers title="OpenAI Decisions 格式"
import os
import litellm

os.environ["STRANDS_DECIDER_API_BASE"] = "http://127.0.0.1:8000"

response = litellm.decisions(
    model="strands_decider/strands-decider-2B-hobson-v19",
    input="Help! My payouts have been failing for 3 days!",
    questions=[
        {"type": "predicate", "name": "is_urgent", "instructions": "Does this convey urgency?"},
    ],
)
print(response.answers[0].probability)
```

```python showLineNumbers title="System One 格式"
import os
import litellm

os.environ["STRANDS_DECIDER_API_BASE"] = "http://127.0.0.1:8000"

response = litellm.systemone(
    model="strands_decider/strands-decider-2B-hobson-v19",
    state="Help! My payouts have been failing for 3 days!",
    questions={
        "is_urgent": {"type": "noul", "instructions": "Does this convey urgency?"},
    },
)
print(response.answers["is_urgent"].noul)
```

对这个输入，两段代码都会打印 `0.8287`。

## 成本追踪

LiteLLM 成本表把 `strands_decider/strands-decider-2B-hobson-v19` 的输入与输出 token 都定为 $0，因为服务器成本由你自己承担。这是成本表中唯一的 Strands Decider 模型，代理会把对其他检查点的调用记为 $0。要追踪服务器实际花费，请在部署的 `model_info` 下设置 `input_cost_per_token` 和 `output_cost_per_token`，参见[自定义定价](../proxy/custom_pricing.md#按-token-计费例如-azure)。

## 把它用作 Auto Router 的分类器

在 LiteLLM Auto Router 中，Strands Decider 可以为每个请求挑选模型档位。把上面的部署加进 `model_list`，并在路由器的 `opensource_classifier_config` 里把 `deployment_name` 设为它的 `model_name`，参见[使用已部署的决策模型](https://docs.litellm.ai/docs/auto_router/decision_classifiers#use-a-deployed-decision-model)。`1.104.x` 系列的 `v1.104.3` 及之后、`1.105.x` 系列的 `v1.105.0` 及之后、以及 `v1.106.0-rc.1` 及之后版本可用。CPU 上的服务器耗时可能远超分类器默认的 3000 ms 超时，所以请在预热后对服务器计时几次，并把 `timeout_ms` 设得高于实测值。像该示例那样配置 `classifier_fallback: default_model` 时，分类器成功作答时 `x-litellm-complexity-router-cause` 响应头为 `jev_classifier`，未能作答时为 `default_model_fallback`。
