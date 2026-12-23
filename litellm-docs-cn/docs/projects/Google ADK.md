
# Google ADK（Agent Development Kit）

[Google ADK](https://github.com/google/adk-python) 是一个开源、代码优先的 Python 框架，用于构建、评估和部署复杂的 AI 智能体。ADK 虽然针对 Gemini 做了优化，但并不绑定特定模型，并支持通过 LiteLLM 接入 100 多家提供商。

```python
from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

root_agent = Agent(
    model=LiteLlm(model="openai/{{openai_large}}"),  # Or any LiteLLM-supported model
    name="my_agent",
    description="An agent using LiteLLM",
    instruction="You are a helpful assistant.",
    tools=[your_tools],
)
```

- [GitHub](https://github.com/google/adk-python)
- [文档](https://google.github.io/adk-docs)
- [LiteLLM 示例](https://github.com/google/adk-python/tree/main/contributing/samples/hello_world_litellm)
