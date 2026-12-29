---
title: 可观测性
sidebar_label: 概览
slug: observability_integrations
---

用可观测性平台追踪、调试与分析 LLM 调用。

import NavigationCards from '@site/src/components/NavigationCards';

export const Logo = ({ src }) => (
  <img src={src} alt="" />
);

## 推荐的可观测性方案

<NavigationCards
columns={1}
items={[
  {
    icon: <Logo src="/img/brand/litellm-monogram-blue.svg" />,
    title: "LiteLLM Lens（原生）",
    description: "追踪 AI 会话、排查失败，并按用户与团队跟踪花费。",
    to: "/docs/proxy/lens",
  },
]}
/>

## 其他可观测性选项 {#observability-integrations}

<NavigationCards
columns={3}
items={[
  { icon: <Logo src="/img/hex/hex-logo-blue.svg" />, title: "Hex", description: "在 Hex 中分析团队每日成本，再到 LiteLLM 设置预算与路由。", to: "https://docs.litellm.ai/blog/hex-litellm-roi" },
  { icon: <Logo src="/img/integrations/langfuse.png" />, title: "Langfuse", description: "LLM 可观测性与分析。", to: "/docs/observability/langfuse_integration" },
  { icon: <Logo src="/img/integrations/datadog.png" />, title: "Datadog", description: "指标、追踪与仪表盘。", to: "/docs/observability/datadog" },
  { icon: <Logo src="/img/integrations/grafana.png" />, title: "Grafana Cloud", description: "LLM 追踪、GenAI 指标与仪表盘。", to: "/docs/observability/grafana_cloud" },
  { icon: <Logo src="/img/integrations/opentelemetry.png" />, title: "OpenTelemetry", description: "厂商中立的追踪。", to: "/docs/observability/opentelemetry_integration" },
  { icon: <Logo src="/img/integrations/langsmith.png" />, title: "LangSmith", description: "LLM 调试与评估。", to: "/docs/observability/langsmith_integration" },
  { icon: <Logo src="/img/integrations/arize.png" />, title: "Arize AX", description: "托管式 LLM 可观测性与评估。", to: "/docs/observability/arize_integration" },
  { icon: <Logo src="/img/integrations/arize.png" />, title: "Arize Phoenix", description: "开源追踪与评估。", to: "/docs/observability/phoenix_integration" },
  { icon: <Logo src="/img/integrations/helicone.png" />, title: "Helicone", description: "LLM 请求日志与分析。", to: "/docs/observability/helicone_integration" },
  { icon: <Logo src="/img/integrations/mlflow.png" />, title: "MLflow", description: "实验追踪。", to: "/docs/observability/mlflow" },
  { icon: <Logo src="/img/integrations/wandb.png" />, title: "Weights & Biases", description: "ML 实验追踪。", to: "/docs/observability/wandb_integration" },
  { icon: <Logo src="/img/integrations/posthog.png" />, title: "PostHog", description: "产品分析。", to: "/docs/observability/posthog_integration" },
  { icon: <Logo src="/img/integrations/splunk.png" />, title: "Splunk Observability Cloud", description: "向 Splunk 发送 OTLP 追踪。", to: "/docs/observability/splunk_observability_cloud" },
  { icon: <Logo src="/img/integrations/signoz.png" />, title: "SigNoz", description: "支持按团队摄入密钥的 OTLP 追踪。", to: "/docs/observability/signoz" },
  { icon: <Logo src="/img/integrations/mixpanel.svg" />, title: "Mixpanel", description: "带用户归因的 OTLP 追踪。", to: "/docs/observability/mixpanel" },
]}
/>

[查看全部可观测性集成 →](/docs/observability/callbacks)
