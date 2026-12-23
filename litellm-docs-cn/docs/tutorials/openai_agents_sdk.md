import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 搭配 LiteLLM 使用 OpenAI Agents SDK

通过 LiteLLM 代理，用 OpenAI 的 Agents SDK 调用任何 LLM 提供商。

本教程演示如何用 OpenAI Agents SDK 构建 AI 智能体，并通过 LiteLLM 支持多个 LLM 提供商。

## 概览

OpenAI Agents SDK 为构建 AI 智能体提供了高层接口。接入 LiteLLM 后，你可以：

- 用同一份智能体代码使用多个 LLM 提供商（Bedrock、Azure、Vertex AI 等）
- 在不同提供商的模型之间轻松切换
- 接入 LiteLLM 代理，实现集中的模型管理

:::tip[内置的 LiteLLM 扩展]

OpenAI Agents SDK 自带一个官方 LiteLLM 扩展（`LitellmModel`），无需代理即可使用。如果你不需要集中式代理能力（成本追踪、速率限制、负载均衡），可以直接用它：

```python
from agents import Agent, Runner
from agents.extensions.models.litellm_model import LitellmModel


agent = Agent(
    name="Assistant",
    instructions="You are a helpful assistant.",
    model=LitellmModel(model="anthropic/{{anthropic}}"),
)

result = Runner.run_sync(agent, "Hello!")
print(result.final_output)
```

更多细节见[官方文档](https://openai.github.io/openai-agents-python/models/litellm/)。本教程其余部分聚焦于需要集中式模型管理的团队所用的**代理方式**。

:::

## 前置要求

- 已就绪的 Python 环境
- 各 LLM 提供商的 API 密钥
- 对 LLM 与智能体概念的基本了解

## 安装

```bash showLineNumbers title="Install dependencies"
uv add openai-agents litellm
```

## 1. 启动 LiteLLM 代理

配置并启动 LiteLLM 代理，加入你想使用的模型：

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: bedrock-claude-sonnet-5
    litellm_params:
      model: "bedrock/us.anthropic.{{anthropic}}"
      aws_region_name: "us-east-1"

  - model_name: {{openai_large}}
    litellm_params:
      model: "openai/{{openai_large}}"

  - model_name: {{anthropic}}
    litellm_params:
      model: "anthropic/{{anthropic}}"

  - model_name: bedrock-claude-opus
    litellm_params:
      model: "bedrock/us.anthropic.{{anthropic_large}}"
      aws_region_name: "us-east-1"

  - model_name: bedrock-nova-premier
    litellm_params:
      model: "bedrock/amazon.nova-premier-v1:0"
      aws_region_name: "us-east-1"
```

```bash
litellm --config config.yaml
```

所需的环境变量：

| 变量 | 值 | 说明 |
|----------|-------|-------------|
| `LITELLM_BASE_URL` | `http://localhost:4000` | LiteLLM 代理 URL |
| `LITELLM_API_KEY` | `sk-<your-litellm-api-key>` | 你的 LiteLLM API 密钥（不是提供商的密钥） |

## 2. 配置环境

导入所需的库，并配置你的 LiteLLM 代理连接：

```python showLineNumbers title="Setup environment"
from __future__ import annotations

import asyncio
import os

from openai import AsyncOpenAI

from agents import (
    Agent,
    Model,
    ModelProvider,
    OpenAIChatCompletionsModel,
    RunConfig,
    Runner,
    function_tool,
    set_tracing_disabled,
)

# Point to LiteLLM proxy
BASE_URL = os.getenv("LITELLM_BASE_URL") or "http://localhost:4000"
API_KEY = os.getenv("LITELLM_API_KEY") or "sk-<your-litellm-api-key>"

# Define model constants for cleaner code
MODEL_BEDROCK_SONNET = "bedrock-claude-sonnet-5"
MODEL_BEDROCK_OPUS = "bedrock-claude-opus"
MODEL_GPT = "{{openai_large}}"

# Create the OpenAI client pointed at LiteLLM
client = AsyncOpenAI(base_url=BASE_URL, api_key=API_KEY)

# Disable tracing since we're not using OpenAI's platform directly
set_tracing_disabled(disabled=True)
```

## 3. 创建自定义 Model Provider

Agents SDK 使用 `ModelProvider` 来解析模型名。创建一个自定义 provider，把所有请求都路由到 LiteLLM：

```python showLineNumbers title="Custom LiteLLM model provider"
class LiteLLMModelProvider(ModelProvider):
    def get_model(self, model_name: str | None) -> Model:
        return OpenAIChatCompletionsModel(
            model=model_name or MODEL_BEDROCK_SONNET,
            openai_client=client,
        )


LITELLM_MODEL_PROVIDER = LiteLLMModelProvider()
```

## 4. 定义一个简单的工具

创建一个你的智能体可以使用的工具：

```python showLineNumbers title="Weather tool implementation"
@function_tool
def get_weather(city: str) -> str:
    """Retrieves the current weather report for a specified city.

    Args:
        city: The name of the city (e.g., "New York", "London", "Tokyo").

    Returns:
        A string containing the weather information for the city.
    """
    print(f"[debug] getting weather for {city}")

    mock_weather_db = {
        "new york": "The weather in New York is sunny with a temperature of 25°C.",
        "london": "It's cloudy in London with a temperature of 15°C.",
        "tokyo": "Tokyo is experiencing light rain and a temperature of 18°C.",
    }

    city_normalized = city.lower()

    if city_normalized in mock_weather_db:
        return mock_weather_db[city_normalized]
    else:
        return f"Sorry, I don't have weather information for '{city}'."
```

## 5. 让智能体使用不同的模型

### 5.1 使用 Bedrock 模型

```python showLineNumbers title="Bedrock model via LiteLLM proxy"
async def test_bedrock_agent():
    print("\n--- Testing Bedrock Claude Agent ---")

    agent = Agent(
        name="weather_agent_bedrock",
        instructions="You are a helpful weather assistant powered by Claude. "
                     "Use the 'get_weather' tool for city weather requests. "
                     "Present information clearly.",
        tools=[get_weather],
    )

    result = await Runner.run(
        agent,
        "What's the weather in Tokyo?",
        run_config=RunConfig(
            model_provider=LITELLM_MODEL_PROVIDER,
            model="bedrock-claude-sonnet-5",  # Uses the model name from your LiteLLM config
        ),
    )
    print(f"<<< Agent Response: {result.final_output}")


asyncio.run(test_bedrock_agent())
```

### 5.2 使用 OpenAI 模型

```python showLineNumbers title="OpenAI model via LiteLLM proxy"
async def test_openai_agent():
    print("\n--- Testing OpenAI GPT Agent ---")

    agent = Agent(
        name="weather_agent_gpt",
        instructions="You are a helpful weather assistant powered by {{openai_large}}. "
                     "Use the 'get_weather' tool for city weather requests. "
                     "Present information clearly.",
        tools=[get_weather],
    )

    result = await Runner.run(
        agent,
        "What's the weather in London?",
        run_config=RunConfig(
            model_provider=LITELLM_MODEL_PROVIDER,
            model="{{openai_large}}",  # Uses the model name from your LiteLLM config
        ),
    )
    print(f"<<< Agent Response: {result.final_output}")


asyncio.run(test_openai_agent())
```

### 5.3 使用 Anthropic 模型

```python showLineNumbers title="Anthropic model via LiteLLM proxy"
async def test_anthropic_agent():
    print("\n--- Testing Anthropic Claude Agent ---")

    agent = Agent(
        name="weather_agent_claude",
        instructions="You are a helpful weather assistant powered by Claude. "
                     "Use the 'get_weather' tool for city weather requests. "
                     "Present information clearly.",
        tools=[get_weather],
    )

    result = await Runner.run(
        agent,
        "What's the weather in New York?",
        run_config=RunConfig(
            model_provider=LITELLM_MODEL_PROVIDER,
            model="{{anthropic}}",  # Uses the model name from your LiteLLM config
        ),
    )
    print(f"<<< Agent Response: {result.final_output}")


asyncio.run(test_anthropic_agent())
```

## 6. 完整可运行示例

下面是一份可以复制后直接运行的端到端脚本：

```python showLineNumbers title="complete_agent.py"
from __future__ import annotations

import asyncio
import os

from openai import AsyncOpenAI

from agents import (
    Agent,
    Model,
    ModelProvider,
    OpenAIChatCompletionsModel,
    RunConfig,
    Runner,
    function_tool,
    set_tracing_disabled,
)

# Point to LiteLLM proxy
BASE_URL = os.getenv("LITELLM_BASE_URL") or "http://localhost:4000"
API_KEY = os.getenv("LITELLM_API_KEY") or "sk-<your-litellm-api-key>"
MODEL_NAME = os.getenv("MODEL_NAME") or "bedrock-claude-sonnet-5"

client = AsyncOpenAI(base_url=BASE_URL, api_key=API_KEY)
set_tracing_disabled(disabled=True)


class LiteLLMModelProvider(ModelProvider):
    def get_model(self, model_name: str | None) -> Model:
        return OpenAIChatCompletionsModel(
            model=model_name or MODEL_NAME,
            openai_client=client,
        )


LITELLM_MODEL_PROVIDER = LiteLLMModelProvider()


@function_tool
def get_weather(city: str) -> str:
    """Retrieves the current weather report for a specified city."""
    print(f"[debug] getting weather for {city}")

    mock_weather_db = {
        "new york": "The weather in New York is sunny with a temperature of 25°C.",
        "london": "It's cloudy in London with a temperature of 15°C.",
        "tokyo": "Tokyo is experiencing light rain and a temperature of 18°C.",
    }

    city_normalized = city.lower()
    if city_normalized in mock_weather_db:
        return mock_weather_db[city_normalized]
    else:
        return f"Sorry, I don't have weather information for '{city}'."


async def main():
    agent = Agent(
        name="Assistant",
        instructions="You are a helpful weather assistant. "
                     "Use the 'get_weather' tool for city weather requests. "
                     "Present information clearly and concisely.",
        tools=[get_weather],
    )

    # Run with the default model (bedrock-claude-sonnet-5)
    result = await Runner.run(
        agent,
        "What's the weather in Tokyo?",
        run_config=RunConfig(model_provider=LITELLM_MODEL_PROVIDER),
    )
    print(result.final_output)

    # Switch to a different model by passing model in RunConfig
    result = await Runner.run(
        agent,
        "What's the weather in London?",
        run_config=RunConfig(
            model_provider=LITELLM_MODEL_PROVIDER,
            model="{{openai_large}}",
        ),
    )
    print(result.final_output)


if __name__ == "__main__":
    asyncio.run(main())
```

## 为什么在 Agents SDK 中使用 LiteLLM？

| 功能 | 收益 |
|---------|---------|
| **多提供商** | 用同一份智能体代码使用 OpenAI、Bedrock、Azure、Vertex AI 等 |
| **成本追踪** | 追踪所有智能体对话的花费 |
| **速率限制** | 为智能体用量设置预算与上限 |
| **负载均衡** | 把请求分布到多个 API 密钥或地区 |
| **回退机制** | 某个模型故障时自动换用其他模型重试 |

## 相关资源

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/)
- [LiteLLM 代理快速上手](../proxy/quick_start)
