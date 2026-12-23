---
title: "LiteLLM Python SDK"
description: "把 LiteLLM Python SDK 的调用发送到 Lens，并把多步骤流水线归组为一次命名的 Agent 运行。"
slug: "/proxy/lens/integrations/litellm-python-sdk"
---

# LiteLLM Python SDK

<SinceVersion v="1.113.0" />

`lens` 回调和 `trace_agent` 随已发布的 LiteLLM 包一起提供。如果要在更旧的 LiteLLM 版本上追踪应用，请按照 [OpenTelemetry 指南](../imported/integrations/opentelemetry.md)操作。

检查 Agent 追踪 API 是否可用，并安装导出器：

```sh
python -c "from litellm import trace_agent"
python -m pip install opentelemetry-sdk opentelemetry-exporter-otlp-proto-http
```

设置追踪目标及其密钥。在下面两种部署方式中，回调都会通过 HTTP 以 Bearer 认证向 `/v1/traces` 发送 OTLP。

| 追踪目标 | `LENS_URL` | `LENS_TRACING_KEY` |
| --- | --- | --- |
| 独立 Lens | Lens 基础 URL，例如 `http://localhost:4318` | [专用 Lens 追踪密钥](../first-trace.md#connect-your-agent) |
| 连接了 Lens 的 LiteLLM 网关 | 网关基础 URL，例如 `http://localhost:4000` | 该网关的 LiteLLM 虚拟密钥（virtual key） |

保留已有的路径前缀，但不要带上 `/v1/traces` 后缀。例如对于独立 Lens：

```sh
export LENS_URL="http://localhost:4318"
export LENS_TRACING_KEY="YOUR_LENS_TRACING_KEY"
```

追踪配置不会改变模型调用的去向。下面的示例直接调用 OpenAI，并使用 `OPENAI_API_KEY`。

```python
import litellm

litellm.callbacks = ["lens"]

with litellm.trace_agent("support_triage"):
    category = litellm.completion(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": "Classify this ticket: I can't reset my password."}],
    ).choices[0].message.content
    litellm.completion(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": f"Suggest a next step for this ticket category: {category}"}],
    )
```

在 Lens 中打开 **Agents** 并选择 **support_triage**。该代码块的每一次执行都会显示为一次运行，其中包含两次模型调用。代码块之外的调用仍会出现在 **Traces** 中，只是没有命名的 Agent 运行。在异步代码中，使用 `async with litellm.trace_agent(...)` 配合 `await litellm.acompletion(...)`。
