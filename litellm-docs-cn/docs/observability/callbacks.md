---
title: "LiteLLM 日志与可观测性回调"
sidebar_label: "回调"
description: "使用 LiteLLM 的 input、success 与 failure 回调，把 Python SDK 调用数据发送到 Langfuse、LangSmith、Helicone、PostHog、Sentry 等工具。"
---

# 回调（Callbacks）

## 使用回调将输出数据发送到 PostHog、Sentry 等平台

LiteLLM 提供 `input_callbacks`、`success_callbacks` 与 `failure_callbacks`，让你可以根据响应的状态轻松把数据发送给特定的提供商。

:::tip
**刚开始接触 LiteLLM 回调？**

- 代理服务器日志与可观测性相关内容，参见[代理日志指南](https://docs.litellm.ai/docs/proxy/logging)。
- 想编写自己的回调逻辑，参见[自定义回调指南](https://docs.litellm.ai/docs/observability/custom_callback)。
:::


### 支持的回调集成

- [Lunary](https://lunary.ai/docs)
- [Langfuse](https://langfuse.com/docs)
- [LangSmith](https://www.langchain.com/langsmith)
- [Helicone](https://docs.helicone.ai/introduction)
- [Traceloop](https://traceloop.com/docs)
- [Athina](https://docs.athina.ai/)
- [Sentry](https://docs.sentry.io/platforms/python/)
- [PostHog](https://posthog.com/docs/libraries/python)
- [Slack](https://slack.dev/bolt-python/concepts)
- [Arize](https://docs.arize.com/)
- [PromptLayer](https://docs.promptlayer.com/)

这份列表**并不**完整。请查看下拉菜单以获取全部日志集成。

### 相关 Cookbook
欢迎试用我们的 cookbook，获取代码片段与交互式演示：

- [Langfuse 回调示例（Colab）](https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/logging_observability/LiteLLM_Langfuse.ipynb)
- [Lunary 回调示例（Colab）](https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/logging_observability/LiteLLM_Lunary.ipynb)
- [Arize 回调示例（Colab）](https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/logging_observability/LiteLLM_Arize.ipynb)
- [代理 + Langfuse 回调示例（Colab）](https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/logging_observability/LiteLLM_Proxy_Langfuse.ipynb)
- [PromptLayer 回调示例（Colab）](https://colab.research.google.com/github/BerriAI/litellm/blob/89a6b5fbb26b632ef0faf633b0d3cf317d73deaa/cookbook/LiteLLM_PromptLayer.ipynb)

### 快速开始

```python
from litellm import completion

# set callbacks
litellm.input_callback=["sentry"] # for sentry breadcrumbing - logs the input being sent to the api
litellm.success_callback=["posthog", "helicone", "langfuse", "lunary", "athina"]
litellm.failure_callback=["sentry", "lunary", "langfuse"]

## set env variables
os.environ['LUNARY_PUBLIC_KEY'] = ""
os.environ['SENTRY_DSN'], os.environ['SENTRY_API_TRACE_RATE']= ""
os.environ['POSTHOG_API_KEY'], os.environ['POSTHOG_API_URL'] = "api-key", "api-url"
os.environ["HELICONE_API_KEY"] = ""
os.environ["TRACELOOP_API_KEY"] = ""
os.environ["LUNARY_PUBLIC_KEY"] = ""
os.environ["ATHINA_API_KEY"] = ""
os.environ["LANGFUSE_PUBLIC_KEY"] = ""
os.environ["LANGFUSE_SECRET_KEY"] = ""
os.environ["LANGFUSE_HOST"] = ""

response = completion(model="{{openai_small}}", messages=messages)
```
