---
description: "使用带模型回退（failover）的 completion()，让出问题的提供商自动切换到备用模型，保证响应可靠。"
keywords: [fallbacks, failover, provider failover, model failover, reliability, backup model, completion]
---

# 使用带回退（failover）的 completion() 提升可靠性

本教程演示如何让 `completion()` 函数配合模型回退（model fallbacks，也称为 failover）来提升可靠性。LLM API 可能不稳定；带回退的 `completion()` 会在主模型失败时按顺序尝试备用模型，只有在所有模型都试过之后才抛出异常

## 为虚拟密钥设置回退

<iframe width="840" height="500" src="https://www.loom.com/embed/35539129dd104313aff40eb1cd255778" frameBorder="0" allowFullScreen></iframe>

## 用法
要在 `completion()` 中使用回退模型，请在 `fallbacks` 参数中指定一个模型列表。

`fallbacks` 列表存放按顺序尝试的备用模型，当以 `model` 传入的主模型无法给出响应时会用到它们。主模型会自动第一个被尝试，因此无需在列表中重复。

```python
response = completion(model="bad-model", fallbacks=["{{openai_small}}", "command-nightly"], messages=messages)
```

`fallbacks` 中的条目也可以是一个 dict，用于覆盖该次尝试的 litellm 参数，例如 `{"model": "{{openai_small}}", "api_key": "sk-..."}`。

## `completion_with_fallbacks()` 是如何工作的

设置了 `fallbacks`（或配置了 `litellm.model_fallbacks`）时，`completion()` 会把调用交给 `completion_with_fallbacks()`，后者运行 `async_completion_with_fallbacks()`。它对 `[model] + fallbacks` 做一次按顺序的遍历，每个模型只调用一次。返回第一个非 `None` 的响应，并设置 `x-litellm-attempted-fallbacks` 请求头，其值为在成功模型之前尝试过的回退次数（主模型成功时为 0）。如果所有尝试都失败，则抛出包含最近一次错误和 `All fallback attempts failed` 信息的异常。这里没有时间窗口、没有重试循环，也没有按模型的冷却；每个模型恰好尝试一次。

### 调用输出
```
Completion with 'bad-model': got exception Unable to map your input to a model. Check your input - {'model': 'bad-model'



completion call {{openai_small}}
{
  "id": "chatcmpl-7qTmVRuO3m3gIBg4aTmAumV1TmQhB",
  "object": "chat.completion",
  "created": 1692741891,
  "model": "{{openai_small}}",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "I apologize, but as an AI, I do not have the capability to provide real-time weather updates. However, you can easily check the current weather in San Francisco by using a search engine or checking a weather website or app."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 16,
    "completion_tokens": 46,
    "total_tokens": 62
  }
}

```

### 实现核心
```python
fallbacks = [original_model] + nested_kwargs.pop("fallbacks", [])

for attempted_fallbacks, fallback in enumerate(fallbacks):
    try:
        completion_kwargs = safe_deep_copy(base_kwargs)
        if isinstance(fallback, dict):
            fallback_config = safe_deep_copy(dict(fallback))
            model = fallback_config.pop("model", original_model)
            completion_kwargs.update(fallback_config)
        else:
            model = fallback

        response = await litellm.acompletion(**completion_kwargs, model=model)
        if response is not None:
            return add_fallback_headers_to_response(
                response=response, attempted_fallbacks=attempted_fallbacks
            )
    except Exception as e:
        most_recent_exception_str = str(e)
        continue

raise Exception(f"{most_recent_exception_str}. All fallback attempts failed. ...")
```

完整实现见 `litellm/litellm_core_utils/fallback_utils.py`。
