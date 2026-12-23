---
description: "使用 LiteLLM 在 OpenAI、Anthropic 和 Azure 之间实现模型回退（提供商故障转移），让出问题的提供商自动切换到备用提供商。"
keywords: [fallbacks, failover, provider failover, model failover, OpenAI, Anthropic, Azure, reliability]
---

# 使用 LiteLLM 实现模型回退（提供商故障转移）

下面介绍如何使用 LiteLLM 在 3 家 LLM 提供商（OpenAI、Anthropic、Azure）之间实现模型回退（提供商故障转移）。

## 1. 安装 LiteLLM
```bash
uv add litellm
```

## 2. 基础回退代码
```python 
import os
import traceback
import litellm
from litellm import embedding, completion

# set ENV variables
os.environ["OPENAI_API_KEY"] = ""
os.environ["ANTHROPIC_API_KEY"] = ""
os.environ["AZURE_API_KEY"] = ""
os.environ["AZURE_API_BASE"] = ""
os.environ["AZURE_API_VERSION"] = ""

model_fallback_list = ["{{anthropic}}", "{{openai_small}}", "chatgpt-test"]

user_message = "Hello, how are you?"
messages = [{ "content": user_message,"role": "user"}]

for model in model_fallback_list:
  try:
      response = completion(model=model, messages=messages)
  except Exception as e:
      print(f"error occurred: {traceback.format_exc()}")
```

## 3. 上下文窗口异常
针对上下文窗口超限错误，LiteLLM 提供了 InvalidRequestError 的一个子类（[文档](https://docs.litellm.ai/docs/exception_mapping)）。

可以基于上下文窗口异常实现模型回退。

用 `litellm.get_model_info(model)["max_input_tokens"]` 可以查出超限的上下文窗口上限。`get_max_tokens()` 返回的是模型的最大输出 token 数，而不是上下文窗口大小，所以不要拿它去和上下文窗口比较。

下面回退列表中的模型 id 仅为示意，选它们是因为各自的上下文窗口大小。

```python keep-model-ids
import os
import litellm
from litellm import completion, ContextWindowExceededError

# set ENV variables
os.environ["OPENAI_API_KEY"] = ""
os.environ["COHERE_API_KEY"] = ""
os.environ["ANTHROPIC_API_KEY"] = ""
os.environ["AZURE_API_KEY"] = ""
os.environ["AZURE_API_BASE"] = ""
os.environ["AZURE_API_VERSION"] = ""

context_window_fallback_list = [{"model":"gpt-3.5-turbo-16k", "max_input_tokens": 16385}, {"model":"gpt-4-32k", "max_input_tokens": 32768}, {"model": "claude-instant-1", "max_input_tokens":100000}]

user_message = "Hello, how are you?"
messages = [{ "content": user_message,"role": "user"}]

initial_model = "command-nightly"

def completion_with_context_window_fallbacks(messages):
    try:
        return completion(model=initial_model, messages=messages)
    except ContextWindowExceededError:
        exceeded_limit = litellm.get_model_info(initial_model)["max_input_tokens"]
        for fallback in context_window_fallback_list:
            if exceeded_limit < fallback["max_input_tokens"]:
                try:
                    return completion(model=fallback["model"], messages=messages)
                except ContextWindowExceededError:
                    exceeded_limit = fallback["max_input_tokens"]
        raise

response = completion_with_context_window_fallbacks(messages)
print(response)
```

