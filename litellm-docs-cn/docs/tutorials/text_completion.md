# 以文本补全（Text Completion）格式使用 Completion()

如果你更喜欢使用 OpenAI 文本补全（Text Completion）格式的接口，本教程介绍如何以这种格式使用 LiteLLM
```python keep-model-ids
from openai import OpenAI

client = OpenAI()
response = client.completions.create(
    model="gpt-5.4-mini",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```

## 以文本补全格式使用 LiteLLM
### 使用 gpt-5.4-mini
```python keep-model-ids
from litellm import text_completion
response = text_completion(
    model="gpt-5.4-mini",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```

### 使用 OpenAI completions 端点
这会把提示词按原样发送到 OpenAI 的旧版 `/v1/completions` 端点。哪些模型仍会在那里应答，见 [OpenAI（文本补全）](../providers/text_completion_openai.md)。

```python keep-model-ids
response = text_completion(
    model="text-completion-openai/gpt-5.4-mini",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```

### 使用 Together AI 上的开放模型
```python
response = text_completion(
    model="together_ai/openai/gpt-oss-120b",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```
