# 以文本补全（Text Completion）格式使用 Completion()

如果你更喜欢使用 OpenAI 文本补全（Text Completion）格式的接口，本教程介绍如何以这种格式使用 LiteLLM
```python
response = openai.Completion.create(
    model="text-davinci-003",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```

## 以文本补全格式使用 LiteLLM
### 使用 gpt-3.5-turbo
```python
from litellm import text_completion
response = text_completion(
    model="gpt-3.5-turbo",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```

### 使用 text-davinci-003
```python
response = text_completion(
    model="text-davinci-003",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```

### 使用 llama2
```python
response = text_completion(
    model="together_ai/togethercomputer/llama-2-70b-chat",
    prompt='Write a tagline for a traditional bavarian tavern',
    temperature=0,
    max_tokens=100)
```
