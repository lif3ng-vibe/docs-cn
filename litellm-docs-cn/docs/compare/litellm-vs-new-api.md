---
title: "LiteLLM 与 New API 对比"
sidebar_label: "LiteLLM 与 New API"
description: "LiteLLM 与 QuantumNous/new-api 的技术对比：Rust 快速路径、企业级防护栏、MCP 与 A2A 网关、Python SDK、国产亚太提供商与部署形态。"
---

import GitHubSourceCard from '@site/src/components/GitHubSourceCard';

# LiteLLM 与 New API 对比

{/* keep-version-note */}

[LiteLLM](https://github.com/BerriAI/litellm) 与 [New API](https://github.com/QuantumNous/new-api) 都是开源、可自托管的 AI 网关，在多个模型提供商之前暴露 OpenAI 与 Anthropic 兼容端点。New API（Go 编写，源自 `one-api`）凭借单容器部署、配额与订阅管理以及多语言 Web 控制台，在中国开发者社区中被广泛采用。LiteLLM 则把可嵌入的 Python SDK 与生产级 AI 网关结合在一起：网关运行 [Rust 快速路径](https://docs.litellm.ai/rust-migration)，集成 100+ 提供商，内置 [MCP](/docs/mcp) 与 [A2A](/docs/a2a) 网关，并提供企业级防护栏（guardrails）与可观测性。

## 架构与能力对比

下表反映 LiteLLM 与当前 `QuantumNous/new-api` 源码树各自已文档化的能力。

| 能力 | LiteLLM | New API（`QuantumNous/new-api`） |
|---|---|---|
| 核心运行时 | Python + [Rust 快速路径](https://docs.litellm.ai/rust-migration)（50 RPS 下 0.9 ms p50、1.8 ms p99、357 MiB） | Go 单一二进制 |
| 可嵌入 SDK（无需代理） | 支持（Python 的 `litellm.completion`；OpenHands、CrewAI、Aider、OpenAI Agents SDK、Google ADK 均在使用） | 仅网关 |
| 文本协议 | OpenAI Chat Completions 与 Responses、Anthropic `/v1/messages`、Gemini、Bedrock、Vertex、Azure | OpenAI Chat Completions 与 Responses、Anthropic `/v1/messages`、Gemini、Realtime WebSocket |
| 提供商覆盖 | 100+ 提供商，包括 AWS Bedrock、Vertex AI、Azure、Anthropic、OpenAI、DeepSeek、DashScope（Qwen）、Moonshot（Kimi）、Z.AI（GLM）、Volcengine、MiniMax | OpenAI、Anthropic、Gemini、Azure、Bedrock、Vertex AI、DeepSeek、Qwen 及兼容渠道 |
| MCP 与 A2A 网关 | 原生 [MCP 网关](/docs/mcp)与 [A2A 网关](/docs/a2a)，带工具认证与按密钥权限 | 提供 JavaScript 任务插件，用于异步图像与视频工作流 |
| 防护栏与内容安全 | 内置[防护栏](/docs/proxy/guardrails/quick_start)框架（PII 掩码、提示注入、Lakera、Bedrock、Presidio、自定义钩子） | 上游与渠道级控制 |
| 多租户预算与限流 | 密钥、用户、团队、团队成员四级预算，RPM/TPM 限制、`max_parallel_requests`、动态限流器与部署冷却 | 用户、分组、配额、订阅、表达式计价与按密钥限制 |
| 多副本共享状态 | 路由、预算与限流使用 PostgreSQL + Redis 共享状态 | SQLite（单节点）、MySQL 或 PostgreSQL，可选 Redis 共享限流 |
| 可观测性与日志 | OpenTelemetry、Prometheus、Langfuse、Datadog、S3/GCS 冷存储与 PostgreSQL 消费日志 | 内置用量与审计日志；可选独立日志数据库（`LOG_SQL_DSN` / ClickHouse） |
| Web 控制台与本地化 | 管理界面（Admin UI）管理虚拟密钥、团队、模型、防护栏、MCP 服务器与消费分析 | Web 控制台带 playground、模型广场与 7 种界面语言（EN、zh-CN、zh-TW、FR、JA、RU、VI） |

## Rust 快速路径的性能

Go 网关与 LiteLLM 的历史对比，往往测的是 LiteLLM 旧的 Python 代理路径。在 2026 年 11 月的 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks) 测试中（AWS `m7i.4xlarge`，4 个独占核心、16 GiB 内存，50 RPS、10k 到 50k token 请求，覆盖 80 个部署、1,000 个虚拟密钥、100 个用户和 10 个团队），LiteLLM 的 Rust 快速路径开销为 **0.9 ms p50** 与 **1.8 ms p99**，占用 **0.15 CPU 核**、峰值内存 **357 MiB**；而 4 worker 的 Python 路径为 **79.3 ms p50** 与 **9,553 MiB**。完整的 Kubernetes 清单与原始数据发布在 [BerriAI/ai-gateway-bench](https://github.com/BerriAI/ai-gateway-bench)。

## 何时选 LiteLLM 还是 New API

当你需要覆盖 100+ 提供商的企业级 AI 网关或统一 Python SDK、原生 [MCP](/docs/mcp) 与 [A2A](/docs/a2a) 工具治理、可插拔的[防护栏](/docs/proxy/guardrails/quick_start)、OpenTelemetry 与 Langfuse 可观测性，或多级团队与组织预算加上基于 Redis 的多副本路由时，选 **LiteLLM**。团队若已统一在 Python 智能体框架（OpenHands、CrewAI、Aider、Google ADK、OpenAI Agents SDK）上，或者要让 Claude Code 同时路由到全球云提供商（Bedrock、Vertex、Azure、Anthropic）与国产亚太模型（DeepSeek、Qwen、Kimi、GLM、Volcengine、MiniMax），LiteLLM 同样合适。

如果你想要一个开箱即用 SQLite 的轻量单容器 Go 中转、内置多语言 Web 控制台（含简体与繁体中文）来管理用户配额与订阅，或者需要表达式计价的渠道定价与 JavaScript 异步任务插件，那就选 **New API**。

## 在 LiteLLM 上快速接入亚太提供商

创建一个 `config.yaml`，指向 DeepSeek、Qwen（DashScope）、Kimi（Moonshot）、GLM（Z.AI）等国产或全球提供商：

```yaml
model_list:
  - model_name: deepseek-v4-pro
    litellm_params:
      model: deepseek/deepseek-v4-pro
      api_key: os.environ/DEEPSEEK_API_KEY

  - model_name: qwen-plus
    litellm_params:
      model: dashscope/qwen-plus
      api_key: os.environ/DASHSCOPE_API_KEY
      # 为你的密钥所属区域设置 api_base（或使用 DASHSCOPE_API_BASE）：
      # 中国/北京：https://dashscope.aliyuncs.com/compatible-mode/v1
      # 国际站：https://dashscope-intl.aliyuncs.com/compatible-mode/v1
      api_base: os.environ/DASHSCOPE_API_BASE

  - model_name: kimi-k3
    litellm_params:
      model: moonshot/kimi-k3
      api_key: os.environ/MOONSHOT_API_KEY
      # 中国：https://api.moonshot.cn/v1 | 国际站：https://api.moonshot.ai/v1
      api_base: os.environ/MOONSHOT_API_BASE

  - model_name: glm-4.7
    litellm_params:
      model: zai/glm-4.7
      api_key: os.environ/ZAI_API_KEY
```

导出你的提供商密钥，并把 `DASHSCOPE_API_BASE` 与 `MOONSHOT_API_BASE` 设成与密钥区域匹配的值（中国大陆密钥用 `https://dashscope.aliyuncs.com/compatible-mode/v1` 与 `https://api.moonshot.cn/v1`，国际密钥用 `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` 与 `https://api.moonshot.ai/v1`），然后用 Docker 在本地启动 LiteLLM 网关：

```bash
docker run \
  -v "$(pwd)/config.yaml:/app/config.yaml" \
  -e LITELLM_MASTER_KEY="$LITELLM_MASTER_KEY" \
  -e DEEPSEEK_API_KEY="$DEEPSEEK_API_KEY" \
  -e DASHSCOPE_API_KEY="$DASHSCOPE_API_KEY" \
  -e DASHSCOPE_API_BASE="$DASHSCOPE_API_BASE" \
  -e MOONSHOT_API_KEY="$MOONSHOT_API_KEY" \
  -e MOONSHOT_API_BASE="$MOONSHOT_API_BASE" \
  -e ZAI_API_KEY="$ZAI_API_KEY" \
  -p 127.0.0.1:4000:4000 \
  docker.litellm.ai/berriai/litellm:main-stable \
  --config /app/config.yaml
```

接入 Claude Code 时，把 `ANTHROPIC_MODEL` 与 `ANTHROPIC_SMALL_FAST_MODEL`（或传入 `--model`）设为 `config.yaml` 里的某个 `model_name`，让对话请求与后台请求都经由网关解析：

```bash
export ANTHROPIC_BASE_URL="http://localhost:4000"
export ANTHROPIC_AUTH_TOKEN="$LITELLM_MASTER_KEY"
export ANTHROPIC_MODEL="deepseek-v4-pro"
export ANTHROPIC_SMALL_FAST_MODEL="deepseek-v4-pro"
claude --model deepseek-v4-pro
```

<GitHubSourceCard
  items={[
    {
      title: 'LiteLLM GitHub 仓库',
      path: 'BerriAI/litellm',
      description: '浏览 AI 网关源码、Rust 快速路径与 100+ 提供商集成。',
      href: 'https://github.com/BerriAI/litellm',
    },
    {
      title: 'AI 网关基准测试',
      path: 'BerriAI/ai-gateway-bench',
      description: '用 Kubernetes 清单与原始数据复现 50 RPS Rust 快速路径基准测试。',
      href: 'https://github.com/BerriAI/ai-gateway-bench',
    },
  ]}
/>

生产部署与容量规划参见 [Docker 快速上手](/docs/proxy/docker_quick_start)、[DeepSeek 提供商指南](/docs/providers/deepseek)、[DashScope（Qwen）指南](/docs/providers/dashscope)与[基准测试](/docs/benchmarks)。
