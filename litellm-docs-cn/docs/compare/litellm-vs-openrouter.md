---
title: "LiteLLM 与 OpenRouter 对比"
sidebar_label: "LiteLLM 与 OpenRouter"
description: "对比 LiteLLM（自托管开源 AI 网关）与 OpenRouter（托管模型聚合服务）：架构、计费、VPC 数据驻留、延迟，以及两者并用。"
---

# LiteLLM 与 OpenRouter 对比

{/* keep-version-note */}

[LiteLLM](https://github.com/BerriAI/litellm) 与 OpenRouter 都让应用通过一个 OpenAI 兼容 API 访问数十家 LLM 提供商，但它们解决的是不同的运营问题。OpenRouter 是托管的聚合服务，流量经 `openrouter.ai` 代理并集中计费。LiteLLM 则是自托管的开源 AI 网关，跑在你自己的基础设施里，直接调用你自己的提供商账户（OpenAI、Anthropic、AWS Bedrock、Azure OpenAI、Google Vertex AI，或自托管的 vLLM/SGLang），请求路径上没有任何第三方代理。

你也不必二选一：LiteLLM 同样支持[把 OpenRouter 当作提供商](/docs/providers/openrouter)，这样长尾模型可以走 OpenRouter，同时仍以 LiteLLM 作为中央网关，统一管理预算、虚拟密钥与直连云端点。

## 架构与功能对比

| 维度 | LiteLLM 网关 | OpenRouter |
|---|---|---|
| 部署模式 | 自托管在你的 VPC / Kubernetes / Docker 中 | 托管 SaaS（`openrouter.ai/api/v1`） |
| 数据路径 | 客户端 -> 你的 LiteLLM 网关 -> 提供商 | 客户端 -> OpenRouter 服务器 -> 提供商 |
| 提供商计费 | 直接对接提供商（可用 AWS EDP、Azure MACC、GCP CUD） | OpenRouter 预充值点数或 BYOK |
| 按 token / 点数加价 | 无（开源网关） | 点数手续费；BYOK 在按量付费下每月有 $25,000 免费额度（企业版可定制），超出后收 5% 手续费 |
| 私有与自托管端点 | 内置（PrivateLink、VPC 内 vLLM/SGLang、本地 Ollama） | 企业版套餐 + 私有端点附加项 |
| 多租户治理 | 虚拟密钥、用户、团队、组织、预算、RPM/TPM | 账户/密钥点数上限 |
| 可观测性与防护栏 | PostgreSQL 消费日志、S3、Prometheus、OpenTelemetry、内联内容/PII 防护栏 | 仪表板、活动日志、Broadcast 追踪导出（OTel、Datadog、S3、Langfuse 等），以及消费/访问/ZDR 防护栏（无内联内容/PII 过滤） |
| 协议覆盖 | `/v1/chat/completions`、`/v1/messages`、`/v1/responses`、[MCP](/docs/mcp)、[A2A](/docs/a2a) | `/api/v1/chat/completions`、`/api/v1/messages`、`/api/v1/responses`（无 MCP 或 A2A 网关） |
| 运维负担 | 代理由你自行运行与扩缩（Docker、Helm、Terraform） | 无需管理任何基础设施 |

## 延迟开销

OpenRouter 是托管服务，每个请求都要多走一跳公网才能到达上游模型提供商。自托管的 LiteLLM 则与你的应用运行在同一个 VPC 或集群里。

在 2026 年 11 月的 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks) 报告中，另有一项从 Azure `eastus` 发起、8 RPS（500 token 提示词、50% 流式）的 20 分钟延迟测试，把 OpenRouter 与位于 `eastus` 的模拟上游做了对比。OpenRouter 额外引入 **61.8 ms p50** 开销（已扣除对同一模拟端的直连）与 **935 ms p99** 开销。50 RPS 的集群内自托管网关测试是另跑的一轮，见 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks)。

:::note 方法论说明
OpenRouter 无法跑进私有 AWS Kubernetes 集群，因为非企业版 OpenRouter 账户不能配置私有模拟端点。Azure `eastus` 测试用的是 OpenRouter 旧版 Azure BYOK 配置，经公网访问公开模拟端点；935 ms p99 这个数字是 OpenRouter 自身的 p99 开销，未扣除直连模拟端的基线。如 [Better Benchmarks](https://docs.litellm.ai/blog/better-benchmarks) 中所述，公网网络拓扑会引入额外方差，因此这些数字只作方向性参考，不能与 50 RPS 集群内测试直接等同比较。
:::

## 何时选 LiteLLM 还是 OpenRouter

当合规或数据驻留规则不允许把提示词路由经第三方 SaaS 代理时；当你想消耗掉已有的 AWS/Azure/GCP 云承诺额度而不想给聚合商付加价时；当你要调用私有或自托管端点（经 PrivateLink 的 Bedrock、内部 vLLM 集群）时；或者当你需要全组织范围的[虚拟密钥（virtual key）](/docs/proxy/virtual_keys)、[预算](/docs/proxy/budgets)、[防护栏（guardrails）](/docs/proxy/guardrails/quick_start)与 [OpenTelemetry](/docs/observability/opentelemetry_v2) 日志时——选 **LiteLLM**。

如果你想要零基础设施搭建，用一个预充值账户就能在数百个第三方模型上做原型，而不必逐家创建提供商账户，那就选 **OpenRouter**。

## 在 LiteLLM 中使用 OpenRouter

许多团队把直连提供商账户（OpenAI、Anthropic、Bedrock、Vertex）用于高并发生产流量，同时在 LiteLLM 里保留 OpenRouter 配置，作为回退（fallback）容量或长尾开放权重模型。

```yaml
model_list:
  - model_name: prod-chat
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: openrouter-fallback
    litellm_params:
      model: openrouter/openai/{{openai_small}}
      api_key: os.environ/OPENROUTER_API_KEY

router_settings:
  fallbacks:
    - prod-chat:
        - openrouter-fallback
```

完整提供商参数见 [OpenRouter 提供商指南](/docs/providers/openrouter)；要开始自托管，参见 [Docker 快速上手](/docs/proxy/docker_quick_start)。
