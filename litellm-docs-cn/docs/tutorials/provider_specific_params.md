### 设置提供商专属参数

目标：为 OpenAI + Cohere 设置 max tokens

**1. 通过 completion 调用**

LiteLLM 会自动把 max_tokens 转换为该模型提供商所采用的命名约定。

```python
from litellm import completion
import os

## set ENV variables 
os.environ["OPENAI_API_KEY"] = "your-openai-key" 
os.environ["COHERE_API_KEY"] = "your-cohere-key" 

messages = [{ "content": "Hello, how are you?","role": "user"}]

# openai call
response = completion(model="{{openai_small}}", messages=messages, max_tokens=100)

# cohere call
response = completion(model="command-nightly", messages=messages, max_tokens=100)
print(response)
```

**2. 通过提供商专属配置**

对于 LiteLLM 支持的每一家提供商，我们都整理好了它们的专属参数（遵循各自的命名约定等）。你只需通过 `litellm.<provider_name>Config` 调出对应提供商，即可为其设置这些参数。

所有提供商配置都带类型标注和 docstring，所以在 VSCode 里会自动补全，并附有参数含义的说明。

下面是通过提供商配置设置 max tokens 的示例。

