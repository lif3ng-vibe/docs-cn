---
title: "从 Portkey 迁移到 LiteLLM"
sidebar_label: "从 Portkey 迁移"
description: "从 Portkey AI 网关迁移到自托管的 LiteLLM：把 x-portkey-config 请求头映射为 config.yaml，替换 SDK base URL，并加上虚拟密钥、预算与花费追踪。"
---

# 从 Portkey 迁移到 LiteLLM

{/* keep-version-note */}

使用 Portkey 开源网关（`portkeyai/gateway`）的团队，在需要自托管虚拟密钥、按团队预算、限流、消费日志或 Prometheus 指标，又不想引入专有控制面时，往往会迁移到 [LiteLLM](https://github.com/BerriAI/litellm)。LiteLLM 提供 OpenAI 兼容网关（`/v1/chat/completions`、`/v1/messages`、`/v1/responses`、`/v1/embeddings`），底层由 PostgreSQL 与 Redis 支撑，大多数应用代码只需改掉 base URL 和 API 密钥。

## 功能对比

Portkey 开源网关聚焦于无状态请求路由，通过每次请求携带的 `x-portkey-config` 请求头完成。API 密钥管理、预算、限流、消费日志与指标等能力位于 Portkey 的托管平台，而不在开源容器里。LiteLLM 则在自托管代理中就内置了这些能力。

| 能力 | Portkey 开源版（实测 v1.15.2） | LiteLLM 网关 |
|---|---|---|
| OpenAI 兼容 API | 支持 | 支持（`/v1/chat/completions`、`/v1/messages`、`/v1/responses`） |
| 重试、回退、负载均衡 | 支持（经 `x-portkey-config` 请求头） | 支持（集中在 `config.yaml` 或数据库） |
| 虚拟密钥与认证 | 不支持 | 支持（密钥、用户、团队、组织） |
| 预算与 RPM/TPM 限制 | 不支持 | 支持（按密钥、用户、团队、成员与部署） |
| 消费日志与成本追踪 | 不支持 | 支持（PostgreSQL 消费日志、S3/GCS 导出、成本表） |
| Prometheus 指标 | 不支持 | 支持（`/metrics` 端点） |
| 防护栏与 PII 掩码 | 插件 / 托管版 | 内置调用前、调用中、调用后防护栏 |
| MCP 与 A2A 网关 | 不支持 | 支持（[MCP](/docs/mcp)、[A2A](/docs/a2a)） |

## 50 RPS 下的性能

在 2026 年 11 月的 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks) 测试套件中（AWS `m7i.4xlarge` 上 50 RPS，每个网关 Pod 4 个独占核心、16 GiB 内存，10k 到 50k token 提示词，覆盖 20 个模型组下的 80 个部署），LiteLLM Rust 在全量生产功能开启的状态下运行（1,000 个虚拟密钥、预算、限流、动态限流器、消费日志、Prometheus 指标、S3 请求日志、请求头钩子与重试），而 Portkey 开源版 1.15.2 以 4 个 Node.js cluster 进程只跑路由——因为开源网关没有实现认证、密钥、限额、预算、日志或指标。

| 网关 | 开启的功能 | 中位开销（p50） | 尾部开销（p99） | 平均 CPU | 峰值内存 |
|---|---|---:|---:|---:|---:|
| LiteLLM Rust | 全量代理功能 | 0.9 ms | 1.8 ms | 0.15 核 | 357 MiB |
| Portkey 开源版 1.15.2 | 仅路由（无功能） | 2.1 ms | 5.3 ms | 0.49 核 | 609 MiB |

全部压测配置、Kubernetes 清单与原始 CSV 发布在 [BerriAI/ai-gateway-bench](https://github.com/BerriAI/ai-gateway-bench)。Rust 网关覆盖范围与发布状态见 [Rust 迁移页面](https://docs.litellm.ai/rust-migration)。

## 第 1 步：把 `x-portkey-config` 翻译成 `config.yaml`

Portkey 把路由策略、目标与重试规则放在 JSON `x-portkey-config` 请求头或托管配置 ID 里传递。在 LiteLLM 中，你只需在 `config.yaml` 里定义一次部署（或通过[管理界面与管理 API](/docs/proxy/configs)动态管理），客户端应用只需发送一个逻辑模型名。

### Portkey 配置（迁移前）

```json
{
  "strategy": {
    "mode": "fallback"
  },
  "targets": [
    {
      "provider": "openai",
      "api_key": "<OPENAI_API_KEY>",
      "override_params": {
        "model": "{{openai_small}}"
      },
      "retry": {
        "attempts": 2
      }
    },
    {
      "provider": "anthropic",
      "api_key": "<ANTHROPIC_API_KEY>",
      "override_params": {
        "model": "{{anthropic}}"
      }
    }
  ]
}
```

### LiteLLM `config.yaml`（迁移后）

```yaml
model_list:
  - model_name: primary-chat
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: fallback-chat
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  num_retries: 2
  allowed_fails: 3
  cooldown_time: 30
  fallbacks:
    - primary-chat:
        - fallback-chat
```

要做加权负载均衡（对应 Portkey 的 `mode: "loadbalance"`），把多个部署指到同一个 `model_name`，并在 `router_settings` 下设置 `routing_strategy: simple-shuffle` 或 `least-busy`。完整的路由策略见[负载均衡](/docs/proxy/load_balancing)与[可靠性、重试与回退](/docs/proxy/reliability)。

| Portkey 概念 | LiteLLM 对应物 |
|---|---|
| `strategy.mode: "loadbalance"` | 多个 `model_list` 条目共享同一个 `model_name`，并设置 `routing_strategy` |
| `strategy.mode: "fallback"` | `router_settings.fallbacks` |
| `target.weight` | `litellm_params.weight` |
| `retry.attempts` | `router_settings.num_retries` |
| `request_timeout` | `litellm_params.timeout` 或 `router_settings.timeout` |
| `x-portkey-trace-id` / `metadata` | 请求体中的 `metadata` 字段、`x-litellm-trace-id` 或 `x-litellm-spend-logs-metadata` |
| 虚拟密钥（Portkey Cloud） | [LiteLLM 虚拟密钥](/docs/proxy/virtual_keys)，由 PostgreSQL 支撑 |

## 第 2 步：启动 LiteLLM 网关

用 Docker 在本地运行代理，使用上面的 `config.yaml`：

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

带 PostgreSQL、Redis 与 Helm 的生产部署，参见 [Docker 快速上手](/docs/proxy/docker_quick_start)或 [Helm 部署指南](/docs/proxy/deploy/helm)。

## 第 3 步：更新应用客户端

移除 Portkey SDK 或自定义 `x-portkey-*` 请求头，把标准 OpenAI SDK 指向你的 LiteLLM 代理 URL。

### 迁移前（Portkey SDK）

```python
import os
from portkey_ai import Portkey

client = Portkey(
    api_key=os.environ["PORTKEY_API_KEY"],
    virtual_key=os.environ["PORTKEY_VIRTUAL_KEY"],
)

response = client.chat.completions.create(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hello"}],
)
```

### 迁移后（经 LiteLLM 使用标准 OpenAI SDK）

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:4000/v1",
    api_key=os.environ["LITELLM_MASTER_KEY"],  # 生产环境请使用虚拟密钥
)

response = client.chat.completions.create(
    model="primary-chat",
    messages=[{"role": "user", "content": "Hello"}],
)
```

Anthropic SDK 客户端可以把 `base_url` 指向 `http://localhost:4000`，直接调用 `/v1/messages`，无需转换为 OpenAI 对话补全。

## 第 4 步：开启治理与可观测性

流量切到 LiteLLM 之后，接上 PostgreSQL 与 Redis，补齐 Portkey 开源版没有的能力：签发带作用域的[虚拟密钥（virtual key）](/docs/proxy/virtual_keys)，按密钥、用户或团队执行[预算与速率限制](/docs/proxy/budgets)，导出 [OpenTelemetry 追踪](/docs/observability/opentelemetry_v2)或 [Prometheus 指标](/docs/proxy/prometheus)，并挂上[防护栏（guardrails）](/docs/proxy/guardrails/quick_start)。
