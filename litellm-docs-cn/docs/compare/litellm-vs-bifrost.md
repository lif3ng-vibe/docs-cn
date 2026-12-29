---
title: "LiteLLM 与 Bifrost 对比"
sidebar_label: "LiteLLM 与 Bifrost"
description: "LiteLLM 与 Bifrost 两大 AI 网关的技术对比：2026 年 11 月 Better Benchmarks 50 RPS 实测、多副本状态、限流、预算与提供商生态。"
---

# LiteLLM 与 Bifrost 对比

{/* keep-version-note */}

[LiteLLM](https://github.com/BerriAI/litellm) 与 Bifrost（`maximhq/bifrost`）都是开源、可自托管的 AI 网关，在多个模型提供商之前暴露 OpenAI 与 Anthropic 兼容端点。Bifrost 用 Go 编写，以单一二进制文件发布，代理开销极低。LiteLLM 起源于 Python，拥有广泛的提供商与企业治理生态，如今还提供 [Rust 快速路径](https://docs.litellm.ai/rust-migration)：在全量生产功能开启的情况下，p50 延迟、p99 延迟、CPU 与峰值内存均优于 Bifrost。

## 基准测试对比（50 RPS，全功能开启）

在 2026 年 11 月的 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks) 测试中，每个网关以单 Pod 跑在 AWS `m7i.4xlarge`（4 个独占核心、16 GiB 内存）上，承载 50 RPS、10k 到 50k token 的请求（50% `/v1/chat/completions`、50% `/v1/messages`、50% 流式），覆盖 20 个模型组下的 80 个部署，并配置 1,000 个虚拟密钥（virtual key）、100 个用户和 10 个团队。

| 网关 | 中位开销（p50） | 尾部开销（p99） | 平均 CPU | 峰值内存 |
|---|---:|---:|---:|---:|
| LiteLLM Rust | 0.9 ms | 1.8 ms | 0.15 核 | 357 MiB |
| Bifrost v2.3.0 | 1.2 ms | 4.2 ms | 0.41 核 | 2,809 MiB |
| LiteLLM Python（4 个 worker） | 79.3 ms | 1,587.8 ms | 2.92 核 | 9,553 MiB |

测试方法上有两点需要说明：Bifrost v2.3.0 走 TLS 访问 Bedrock 模拟端点，而 LiteLLM 走纯 HTTP；Bifrost 运行时各副本之间没有共享状态。完整的 Kubernetes 清单、配置与原始数据见 [BerriAI/ai-gateway-bench](https://github.com/BerriAI/ai-gateway-bench)。

## 功能与架构对比

下表涵盖 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks) 测试框架中验证过的生产级网关功能，以及更广泛的平台能力。

| 能力 | LiteLLM 网关 | Bifrost（实测 v2.3.0） |
|---|---|---|
| 多副本共享状态 | 支持（Redis） | 开源版不支持（企业版提供 P2P 集群） |
| 虚拟密钥（1000+ 个密钥） | 支持 | 支持 |
| 预算：密钥、用户、团队、团队成员 | 开源版四者齐备 | 密钥、团队、客户（用户/成员仅企业版） |
| RPM/TPM 限制：密钥、用户、团队、成员 | 开源版四者齐备 | 密钥、团队、客户（用户/成员仅企业版） |
| 每个密钥的 `max_parallel_requests` | 支持 | 不支持 |
| 动态限流器 | 支持 | 不支持 |
| 部署冷却（如 3 次失败、30 秒） | 支持 | 开源版不支持（企业版提供基于请求头的熔断器） |
| 消费日志与消费统计表 | PostgreSQL 消费日志 + S3/GCS 导出 | 内置日志存储与预算 |
| Prometheus 指标与 S3 请求日志 | 支持 | 支持 |
| 请求头转发、剥离与团队请求头 | 支持 | 支持转发/剥离；不支持上游团队请求头 |
| 提供商覆盖 | 100+ LLM 提供商 + Bedrock、Vertex、Azure | 核心提供商 |
| MCP 与 A2A 网关 | 支持（[MCP](/docs/mcp)、[A2A](/docs/a2a)） | MCP 与 A2A（Agent Gateway） |
| Python SDK（可嵌入，无需代理） | 支持（`litellm.completion`） | 网关优先（Go） |

## 何时选 LiteLLM 还是 Bifrost

当你在负载均衡后运行多个网关副本、需要基于 Redis 的共享限流与预算时；当你需要按用户、按团队成员的消费控制而不想被企业版门槛拦住时；当你的路由依赖自动部署冷却与动态限流时；或者当你想把 100+ 提供商、[防护栏（guardrails）](/docs/proxy/guardrails/quick_start)、[MCP](/docs/mcp) 与 [A2A](/docs/a2a) 收进同一个控制面时——选 **LiteLLM**。如果延迟与内存占用是你的首要约束，就部署 [LiteLLM Rust 快速路径](https://docs.litellm.ai/rust-migration)：同样 50 RPS 下峰值内存 357 MiB，而 Bifrost 为 2,809 MiB。

如果你的团队更偏好 Go 代码库与单副本部署，且不需要按用户预算、`max_parallel_requests`、部署冷却和跨副本共享状态，那就选 **Bifrost 开源版**。

## LiteLLM 快速上手

用 Docker 在本地启动 LiteLLM 网关，并把任何 OpenAI 或 Anthropic SDK 指向 `http://localhost:4000`：

```bash
docker run \
  -e OPENAI_API_KEY="$OPENAI_API_KEY" \
  -e LITELLM_MASTER_KEY="$LITELLM_MASTER_KEY" \
  -p 4000:4000 \
  docker.litellm.ai/berriai/litellm:main-stable \
  --model openai/{{openai_small}}
```

生产环境的容量规划与配置参见 [Docker 快速上手](/docs/proxy/docker_quick_start)、[Helm 部署指南](/docs/proxy/deploy/helm)与[基准测试](/docs/benchmarks)。
