# 使用微调后的 gpt-3.5-turbo
LiteLLM 允许你用 `completion` 调用你微调过的 gpt-3.5-turbo 模型。
OpenAI 已在 2026 年 10 月 23 日前下线所有 `gpt-3.5-turbo` 模型（包括微调版），因此下面的示例已无法运行。由 OpenAI 仍在提供服务的基础模型微调而来的模型，会以 `ft:` 名称继续可用，直到那个基础模型本身下线。OpenAI 已于 2026 年 12 月 15 日起不再接受新的微调任务（[OpenAI 弃用公告](https://developers.openai.com/api/docs/deprecations)）。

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
