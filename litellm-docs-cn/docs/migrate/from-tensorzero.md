---
title: "从 TensorZero 迁移到 LiteLLM"
sidebar_label: "从 TensorZero 迁移"
description: "从 TensorZero 迁移到 LiteLLM 网关：把 tensorzero.toml 中的 functions、variants 和 fallbacks 映射到 config.yaml，把客户端切换到 OpenAI 兼容端点，并接好可观测性。"
---

# 从 TensorZero 迁移到 LiteLLM

{/* keep-version-note */}

TensorZero 已于 2026 年 6 月归档其开源仓库。此前依赖 TensorZero 做多提供商路由、回退、可观测性和实验的团队，可以迁移到 [LiteLLM](https://github.com/BerriAI/litellm)——一个仍在积极维护的开源 AI 网关，支持 100+ 提供商、OpenAI 与 Anthropic 兼容 API、集中式预算，以及 [Rust 快速路径迁移](https://docs.litellm.ai/rust-migration)。

## 概念映射

TensorZero 的 `tensorzero.toml` 围绕命名函数（function）、变体（variant）和模型组织配置，可选地用 ClickHouse 或 Postgres 存储推理与反馈日志。LiteLLM 的 `config.yaml`（或通过管理界面 Admin UI 与管理 API 使用 PostgreSQL）围绕逻辑模型组（`model_name`）、路由策略、虚拟密钥（virtual key）和可插拔的日志回调来组织部署。

| TensorZero 概念 | LiteLLM 对应物 |
|---|---|
| `tensorzero.toml` | `config.yaml` 或存入数据库的模型（[配置](/docs/proxy/configs)） |
| `[models.<name>]` + `[models.<name>.providers.<p>]` | 同一个 `model_name` 下的 `model_list` 部署条目 |
| `[functions.<name>]` | 逻辑 `model_name`（或 [Auto Router](/docs/proxy/auto_routing)） |
| `[functions.<name>.variants.<v>]` | 加权部署，或 `router_settings` 中的 `fallbacks` |
| `routing = ["provider_a", "provider_b"]` | `router_settings.fallbacks` 或 `routing_strategy` |
| ClickHouse / Postgres 推理日志 | PostgreSQL 花费日志 + [日志回调](/docs/proxy/logging)（S3、OpenTelemetry、Langfuse、ClickHouse） |
| 评估与数据集 | [LiteLLM Evals API](/docs/evals_api) |
| 网关 HTTP 端点（`/inference` 或 `/openai/v1`） | 标准 `/v1/chat/completions`、`/v1/messages`、`/v1/responses` |

## 第 1 步：把 `tensorzero.toml` 翻译成 `config.yaml`

TensorZero 在 TOML 中定义模型、提供商和变体权重。下面的示例把一个带回退顺序的多提供商模型，以及一个跨两个变体的加权实验，映射成 LiteLLM 的 YAML。

### TensorZero `tensorzero.toml`（迁移前）

```toml
[models.primary_gpt]
routing = ["openai"]

[models.primary_gpt.providers.openai]
type = "openai"
model_name = "{{openai_small}}"

[models.backup_claude]
routing = ["anthropic"]

[models.backup_claude.providers.anthropic]
type = "anthropic"
model_name = "{{anthropic}}"

[functions.support_reply]
type = "chat"

[functions.support_reply.variants.gpt_variant]
type = "chat_completion"
model = "primary_gpt"
weight = 0.8

[functions.support_reply.variants.claude_variant]
type = "chat_completion"
model = "backup_claude"
weight = 0.2
```

### LiteLLM `config.yaml`（迁移后）

```yaml
model_list:
  - model_name: support-reply
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
      weight: 0.8

  - model_name: support-reply
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
      weight: 0.2

  - model_name: support-reply-fallback
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  routing_strategy: simple-shuffle
  num_retries: 2
  allowed_fails: 3
  cooldown_time: 30
  fallbacks:
    - support-reply:
        - support-reply-fallback
```

如果你的 `tensorzero.toml` 在变体内部定义了系统提示词模板，请把这些提示词模板保留在应用代码里，或放进 LiteLLM 的提示词管理层，然后把渲染好的 `messages` 数组传给 `/v1/chat/completions`。

## 第 2 步：启动 LiteLLM 网关

用新的 `config.yaml` 在本地启动网关：

```bash
docker run \
  -v "$(pwd)/config.yaml:/app/config.yaml" \
  -e OPENAI_API_KEY="$OPENAI_API_KEY" \
  -e ANTHROPIC_API_KEY="$ANTHROPIC_API_KEY" \
  -e LITELLM_MASTER_KEY="$LITELLM_MASTER_KEY" \
  -p 4000:4000 \
  docker.litellm.ai/berriai/litellm:main-stable \
  --config /app/config.yaml
```

需要生产级 Kubernetes、多副本以及 PostgreSQL 和 Redis 的部署方式，参见 [Docker 快速上手](/docs/proxy/docker_quick_start)与 [Helm 部署指南](/docs/proxy/deploy/helm)。

## 第 3 步：更新应用客户端

如果你的服务此前使用的是 TensorZero 的 OpenAI 兼容端点（`/openai/v1`），就把 `base_url` 切换到你的 LiteLLM 网关，并把 `tensorzero::function_name::support_reply` 替换成 `config.yaml` 里的 `model_name`。如果服务用的是 TensorZero 原生 Python SDK，就把 `TensorZeroGateway` 换成标准 OpenAI SDK。

### 迁移前（TensorZero Python SDK）

```python
from tensorzero import TensorZeroGateway

with TensorZeroGateway.build_http(gateway_url="http://localhost:3000") as client:
    response = client.inference(
        function_name="support_reply",
        input={"messages": [{"role": "user", "content": "Where is my order?"}]},
    )
```

### 迁移后（经 LiteLLM 使用标准 OpenAI SDK）

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000/v1",
    api_key=os.environ["LITELLM_MASTER_KEY"],  # use a virtual key in production
)

response = client.chat.completions.create(
    model="support-reply",
    messages=[{"role": "user", "content": "Where is my order?"}],
)
```

## 第 4 步：替换可观测性存储并加入治理

开启可观测性时，TensorZero 会把网关的推理与反馈日志存进 ClickHouse（或 Postgres）。LiteLLM 把推理与存储解耦：启用 PostgreSQL 以获得内置的[虚拟密钥](/docs/proxy/virtual_keys)、[预算与速率限制](/docs/proxy/budgets)和花费表，再通过[日志回调](/docs/proxy/logging)接入任意外部遥测目的地（包括 [OpenTelemetry](/docs/observability/opentelemetry_v2)、[Prometheus](/docs/proxy/prometheus)、S3 或 Langfuse）。需要结构化数据集评估流程时，参见 [LiteLLM Evals API](/docs/evals_api)。
