# 使用微调后的 gpt-3.5-turbo
LiteLLM 允许你用 `completion` 调用你微调过的 gpt-3.5-turbo 模型。
如果你想创建自己的微调版 gpt-3.5-turbo 模型，可以跟随这篇教程操作：https://platform.openai.com/docs/guides/fine-tuning/preparing-your-dataset

微调模型创建完成后，就可以用 `litellm.completion()` 调用它

## 用法
```python
import os
from litellm import completion

# LiteLLM reads from your .env
os.environ["OPENAI_API_KEY"] = "your-api-key"

response = completion(
  model="ft:gpt-3.5-turbo:my-org:custom_suffix:id",
  messages=[
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ]
)

print(response.choices[0].message)
```

## 用法 - 设置 OpenAI 组织 ID
LiteLLM 允许你在调用 OpenAI LLM 时指定 OpenAI 组织。更多细节见：
[设置组织 ID](https://docs.litellm.ai/docs/providers/openai#setting-organization-id-for-completion-calls)
可以通过以下任一方式设置：
- 环境变量 `OPENAI_ORGANIZATION`
- 传参给 `litellm.completion(model=model, organization="your-organization-id")`
- 设置 `litellm.organization="your-organization-id"`
```python
import os
from litellm import completion

# LiteLLM reads from your .env
os.environ["OPENAI_API_KEY"] = "your-api-key"
os.environ["OPENAI_ORGANIZATION"] = "your-org-id" # Optional

response = completion(
  model="ft:gpt-3.5-turbo:my-org:custom_suffix:id",
  messages=[
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ]
)

print(response.choices[0].message)
```
