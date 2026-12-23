# 模拟补全响应（Mock Completion）—— 节省测试成本

想测试 LLM 补全调用，但又不想真的调用 LLM API？
把 `mock_response` 传给 `litellm.completion`，litellm 就会直接返回响应，无需调用 LLM API、不产生任何费用

## 在 `completion()` 中使用 `mock_response`

```python
from litellm import completion 

model = "{{openai_small}}"
messages = [{"role":"user", "content":"Why is LiteLLM amazing?"}]

completion(model=model, messages=messages, mock_response="It's simple to use and easy to get started")
```

## 用 `completion` 构建一个 pytest 测试函数

```python
from litellm import completion
import pytest

def test_completion_openai():
    try:
        response = completion(
            model="{{openai_small}}",
            messages=[{"role":"user", "content":"Why is LiteLLM amazing?"}],
            mock_response="LiteLLM is awesome"
        )
        # Add any assertions here to check the response
        print(response)
        print(response['choices'][0]['finish_reason'])
    except Exception as e:
        pytest.fail(f"Error occurred: {e}")
```

