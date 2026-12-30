---
title: "LiteLLM 的 MLflow 追踪：Python SDK 与网关"
sidebar_label: "MLflow"
description: "从 Python SDK 或 AI 网关把 LiteLLM 调用追踪到 MLflow，包括工具调用与评估，并把追踪记录导出到 OpenTelemetry 收集器。"
---

import Image from '@theme/IdealImage';

# MLflow

## 什么是 MLflow？

**MLflow** 是一个端到端的开源 MLOps 平台，覆盖[实验追踪](https://www.mlflow.org/docs/latest/tracking.html)、[模型管理](https://www.mlflow.org/docs/latest/models.html)、[评估](https://www.mlflow.org/docs/latest/llms/llm-evaluate/index.html)、[可观测性（追踪）](https://www.mlflow.org/docs/latest/llms/tracing/index.html)与[部署](https://www.mlflow.org/docs/latest/deployment/index.html)。MLflow 帮助团队共同开发并打磨 LLM 应用。

MLflow 与 LiteLLM 的集成提供兼容 OpenTelemetry 的高级可观测性。


<Image img={require('../../img/mlflow_tracing.png')} />


## 快速上手

安装 MLflow：

```shell
uv add "litellm[mlflow]"
```

为 LiteLLM 启用 MLflow 自动追踪：

```python
import mlflow

mlflow.litellm.autolog()

# Alternative, you can set the callback manually in LiteLLM
# litellm.callbacks = ["mlflow"]
```

MLflow 开源且免费，**记录追踪不需要注册，也不需要 API 密钥**！

```python
import litellm
import os

# Set your LLM provider's API key
os.environ["OPENAI_API_KEY"] = ""

# Call LiteLLM as usual
response = litellm.completion(
    model="{{openai_small}}",
    messages=[
      {"role": "user", "content": "Hi 👋 - i'm openai"}
    ]
)
```

打开 MLflow UI，进入 `Traces` 标签页即可查看已记录的追踪：

```bash
mlflow ui
```

## 追踪工具调用

MLflow 与 LiteLLM 的集成除了消息之外，还支持追踪工具调用。

```python
import mlflow

# Enable MLflow auto-tracing for LiteLLM
mlflow.litellm.autolog()

# Define the tool function.
def get_weather(location: str) -> str:
    if location == "Tokyo":
        return "sunny"
    elif location == "Paris":
        return "rainy"
    return "unknown"

# Define function spec
get_weather_tool = {
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get the current weather in a given location",
        "parameters": {
            "properties": {
                "location": {
                    "description": "The city and state, e.g., San Francisco, CA",
                    "type": "string",
                },
            },
            "required": ["location"],
            "type": "object",
        },
    },
}

# Call LiteLLM as usual
response = litellm.completion(
    model="{{openai_small}}",
    messages=[
      {"role": "user", "content": "What's the weather like in Paris today?"}
    ],
    tools=[get_weather_tool]
)
```

<Image img={require('../../img/mlflow_tool_calling_tracing.png')} />


## 评估

MLflow LiteLLM 集成让你可以对 LLM 运行定性评估，从而评估和/或监控你的 GenAI 应用。

如何用 LiteLLM 与 MLflow 运行评估套件，完整指导请见 [Evaluate LLMs Tutorial](../tutorials/eval_suites.md)。


## 把追踪导出到 OpenTelemetry 收集器

MLflow 追踪与 OpenTelemetry 兼容。你可以在环境变量中设置端点 URL，把追踪导出到任意 OpenTelemetry 收集器（例如 Jaeger、Zipkin、Datadog、New Relic）。

```
# Set the endpoint of the OpenTelemetry Collector
os.environ["OTEL_EXPORTER_OTLP_TRACES_ENDPOINT"] = "http://localhost:4317/v1/traces"
# Optionally, set the service name to group traces
os.environ["OTEL_SERVICE_NAME"] = "<your-service-name>"
```

更多细节见 [MLflow 文档](https://mlflow.org/docs/latest/llms/tracing/index.html#using-opentelemetry-collector-for-exporting-traces)。

## 把 LiteLLM 追踪与应用自身的追踪合并

LiteLLM 往往是更大的 LLM 应用（例如智能体模型）的一部分。MLflow Tracing 允许你对自定义 Python 代码进行插桩，然后与 LiteLLM 追踪合并。

```python
import litellm
import mlflow
from mlflow.entities import SpanType

# Enable MLflow auto-tracing for LiteLLM
mlflow.litellm.autolog()


class CustomAgent:
    # Use @mlflow.trace to instrument Python functions.
    @mlflow.trace(span_type=SpanType.AGENT)
    def run(self, query: str):
        # do something

        while i < self.max_turns:
            response = litellm.completion(
                model="{{openai_small}}",
                messages=messages,
            )

            action = self.get_action(response)
            ...

    @mlflow.trace
    def get_action(llm_response):
        ...
```

这种方式会生成一条统一的追踪记录，把你的自定义 Python 代码与 LiteLLM 调用合在一起。

## LiteLLM 代理服务器 

### 依赖

要在 LiteLLM 代理服务器上使用 `mlflow`，你需要在 docker 容器里安装 `mlflow` 包。

```shell
uv add "mlflow>=3.1.4"
```

### 配置

在你的 LiteLLM 代理配置文件中配置 MLflow：

```yaml
model_list:
  - model_name: openai/*
    litellm_params:
      model: openai/*

litellm_settings:
  success_callback: ["mlflow"]
  failure_callback: ["mlflow"]
```

### 环境变量

对于 Databricks 服务上的 MLflow，请设置以下必需的环境变量：

```shell
DATABRICKS_TOKEN="dapixxxxx"
DATABRICKS_HOST="https://dbc-xxxx.cloud.databricks.com"
MLFLOW_TRACKING_URI="databricks"
MLFLOW_REGISTRY_URI="databricks-uc"
MLFLOW_EXPERIMENT_ID="xxxx"
```

### 添加标签以改善追踪

你可以为请求添加自定义标签，以便在 MLflow 中更好地组织与筛选追踪。标签可以按 job ID、任务名或任意自定义元数据对追踪进行分类与搜索。

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

<Tabs>
<TabItem value="curl" label="curl">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --data '{
    "model": "{{gemini_flash}}",
    "messages": [
        {
        "role": "user",
        "content": "what llm are you"
        }
    ],
    "litellm_metadata": {
        "tags": ["jobID:214590dsff09fds", "taskName:run_page_classification"]
    }
}'
```

</TabItem>
<TabItem value="openai-python" label="OpenAI Python SDK">

```python
from openai import OpenAI

# Initialize the OpenAI client pointing to your LiteLLM proxy
client = OpenAI(
    api_key="sk-<your-litellm-api-key>",  # Your LiteLLM proxy API key
    base_url="http://0.0.0.0:4000"  # Your LiteLLM proxy URL
)

# Make a request with tags in metadata
response = client.chat.completions.create(
    model="{{gemini_flash}}",
    messages=[
        {
            "role": "user", 
            "content": "what llm are you"
        }
    ],
    extra_body={
        "litellm_metadata": {
            "tags": ["jobID:214590dsff09fds", "taskName:run_page_classification"]
        }
    }
)
```

</TabItem>
</Tabs>

## 支持

* 有关追踪的高级用法与集成，请访问 [MLflow Tracing 文档](https://mlflow.org/docs/latest/llms/tracing/index.html)。
* 如果对这个集成有任何疑问，请在我们 [Github](https://github.com/mlflow/mlflow) 仓库上[提交 issue](https://github.com/mlflow/mlflow/issues/new/choose)！
