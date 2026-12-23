import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenAI Agents SDK

通过 LiteLLM 代理，将 OpenAI Agents SDK 与任意 LLM 提供商搭配使用。

[OpenAI Agents SDK](https://github.com/openai/openai-agents-python) 是一个用于构建多智能体工作流的轻量级框架。它提供了官方的 LiteLLM 扩展，让你可以使用 100 多家受支持的提供商中的任意一家。

## 快速上手

### 1. 安装依赖

```bash
uv add "openai-agents[litellm]"
```

### 2. 在配置中添加模型

```yaml title="config.yaml"
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: "openai/{{openai_large}}"
      api_key: "os.environ/OPENAI_API_KEY"

  - model_name: claude-sonnet
    litellm_params:
      model: "anthropic/{{anthropic}}"
      api_key: "os.environ/ANTHROPIC_API_KEY"

  - model_name: {{gemini_pro}}
    litellm_params:
      model: "gemini/{{gemini_pro}}"
      api_key: "os.environ/GEMINI_API_KEY"
```

### 3. 启动 LiteLLM 代理

```bash
litellm --config config.yaml
```

### 4. 通过代理使用

<Tabs>
<TabItem value="proxy" label="走代理">

```python
from agents import Agent, Runner
from agents.extensions.models.litellm_model import LitellmModel

# Point to LiteLLM proxy
agent = Agent(
    name="Assistant",
    instructions="You are a helpful assistant.",
    model=LitellmModel(
        model="claude-sonnet",  # Model from config.yaml
        api_key="sk-<your-litellm-api-key>",      # LiteLLM API key
        base_url="http://localhost:4000"
    )
)

result = await Runner.run(agent, "What is LiteLLM?")
print(result.final_output)
```

</TabItem>
<TabItem value="direct" label="直连（不走代理）">

```python
from agents import Agent, Runner
from agents.extensions.models.litellm_model import LitellmModel

# Use any provider directly
agent = Agent(
    name="Assistant",
    instructions="You are a helpful assistant.",
    model=LitellmModel(
        model="anthropic/{{anthropic}}",
        api_key="your-anthropic-key"
    )
)

result = await Runner.run(agent, "What is LiteLLM?")
print(result.final_output)
```

</TabItem>
</Tabs>

## 追踪用量

启用用量统计（usage tracking）即可监控 token 消耗：

```python
from agents import Agent, ModelSettings
from agents.extensions.models.litellm_model import LitellmModel

agent = Agent(
    name="Assistant",
    model=LitellmModel(model="claude-sonnet", api_key="sk-<your-litellm-api-key>"),
    model_settings=ModelSettings(include_usage=True)
)

result = await Runner.run(agent, "Hello")
print(result.context_wrapper.usage)  # Token counts
```

## 环境变量

| 变量 | 取值 | 说明 |
|----------|-------|-------------|
| `LITELLM_BASE_URL` | `http://localhost:4000` | LiteLLM 代理 URL |
| `LITELLM_API_KEY` | `sk-<your-litellm-api-key>` | 你的 LiteLLM API 密钥 |

## 相关资源

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/)
- [LiteLLM 扩展文档](https://openai.github.io/openai-agents-python/models/litellm/)
- [LiteLLM 代理快速上手](../proxy/quick_start)
