---
title: "LiteLLM 自定义回调：记录任意 LLM 事件"
sidebar_label: "Custom Callbacks"
description: "编写 LiteLLM 自定义回调类或回调函数，从 Python SDK 记录成功、失败与调用前事件，并追踪每次调用的 API 成本。"
---

# 自定义回调（Custom Callbacks）

:::info
**针对代理服务器** [点此查看](../proxy/logging.md#自定义回调类-async)
::: 

## 回调类
你可以创建自定义回调类，精确记录 litellm 中发生的事件。 

```python
import litellm
from litellm.integrations.custom_logger import CustomLogger
from litellm import completion, acompletion

class MyCustomHandler(CustomLogger):
    def log_pre_api_call(self, model, messages, kwargs): 
        print(f"Pre-API Call")
    
    def log_post_api_call(self, kwargs, response_obj, start_time, end_time): 
        print(f"Post-API Call")
    

    def log_success_event(self, kwargs, response_obj, start_time, end_time): 
        print(f"On Success")

    def log_failure_event(self, kwargs, response_obj, start_time, end_time): 
        print(f"On Failure")
    
    #### ASYNC #### - for acompletion/aembeddings

    async def async_log_success_event(self, kwargs, response_obj, start_time, end_time):
        print(f"On Async Success")

    async def async_log_failure_event(self, kwargs, response_obj, start_time, end_time):
        print(f"On Async Failure")

customHandler = MyCustomHandler()

litellm.callbacks = [customHandler]

## sync 
response = completion(model="{{openai_small}}", messages=[{ "role": "user", "content": "Hi 👋 - i'm openai"}],
                              stream=True)
for chunk in response: 
    continue


## async
import asyncio 

async def completion():
    response = await acompletion(model="{{openai_small}}", messages=[{ "role": "user", "content": "Hi 👋 - i'm openai"}],
                              stream=True)
    async for chunk in response: 
        continue
asyncio.run(completion())
```

## 常用钩子

- `async_log_success_event` - 记录成功的 API 调用
- `async_log_failure_event` - 记录失败的 API 调用  
- `log_pre_api_call` - 在 API 调用前记录
- `log_post_api_call` - 在 API 调用后记录

**仅代理可用的钩子**（只在 LiteLLM 代理上生效）：
- `async_post_call_success_hook` - 访问用户数据并修改响应
- `async_pre_call_hook` - 在发送前修改请求

代理钩子会把调用方信息放进 `user_api_key_dict`。对于通过 Claude Code 网关或 `lite login` 登录的开发者，[在自定义回调中识别开发者](../tutorials/claude_code_gateway_reference.md#identify-the-developer-in-a-custom-callback)列出了标识其身份的各个字段。

### 按尝试部署钩子

`async_log_success_event` 与 `async_log_failure_event` 是请求级钩子：每个逻辑上的客户端请求各触发一次。下面的按尝试部署钩子则完全是另一套约定：每一次真实的部署调用都保证各触发一次，包括原始尝试、每一次重试与每一次回退步骤，中间没有任何去重逻辑。当你需要的是"每次部署尝试"而非"每个逻辑请求"的信号时，就该用它们而不是请求级钩子；Prometheus 风格的按部署计数器，或以单次尝试失败为键的熔断器，正是为此而生。

这些钩子在 SDK 与代理中都可用：

- `async_pre_call_deployment_hook(kwargs, call_type)` - 在每次部署调用前运行，可以修改请求
- `async_post_call_success_deployment_hook(request_data, response, call_type)` - 在每次成功的部署调用后运行
- `async_post_call_failure_deployment_hook(request_data, exception, call_type, fallback_depth=None)` - 在每次失败的部署调用后运行

一条回退链中前两个部署失败、第三个成功时，会依次调用失败钩子两次、成功钩子一次。`request_data` 是该次尝试自己的请求 kwargs，而不是从先前尝试继承的共享状态。`fallback_depth` 是失败钩子上的尽力而为字段：原始尝试为 `None`，第一次回退为 `1`，第二次回退为 `2`，依此类推。

```python
from litellm.integrations.custom_logger import CustomLogger

class DeploymentFailureCounter(CustomLogger):
    def __init__(self):
        super().__init__()
        self.failures_by_model = {}

    async def async_post_call_failure_deployment_hook(self, request_data, exception, call_type, fallback_depth=None):
        model = request_data.get("model", "unknown")
        self.failures_by_model[model] = self.failures_by_model.get(model, 0) + 1
        print(f"deployment failure: model={model} exception={type(exception).__name__} fallback_depth={fallback_depth} total={self.failures_by_model[model]}")

counter = DeploymentFailureCounter()
litellm.callbacks = [counter]
```

### 示例：在 async_post_call_success_hook 中修改响应

你可以用 `async_post_call_success_hook` 在响应返回给客户端之前为其添加自定义响应头或元数据。例如：

```python
async def async_post_call_success_hook(data, user_api_key_dict, response):
    # Add a custom header to the response
    additional_headers = getattr(response, "_hidden_params", {}).get("additional_headers", {}) or {}
    additional_headers["x-litellm-custom-header"] = "my-value"
    if not hasattr(response, "_hidden_params"):
        response._hidden_params = {}
    response._hidden_params["additional_headers"] = additional_headers
    return response
```

这样你就可以把自定义元数据或响应头注入响应，供下游消费者使用。可以用这一模式向客户端、代理或可观测性工具传递信息。

## 回调函数
如果你只想在特定事件（如输入时）记录日志，可以使用回调函数。 

你可以让自定义回调在以下时机触发：
- `litellm.input_callback`   - 在发起 LLM API 调用前追踪输入/转换后的输入
- `litellm.success_callback` - 在发起 LLM API 调用后追踪输入/输出
- `litellm.failure_callback` - 为 litellm 调用追踪输入/输出 + 异常

## 定义自定义回调函数
创建一个接收特定参数的自定义回调函数：

```python
def custom_callback(
    kwargs,                 # kwargs to completion
    completion_response,    # response from completion
    start_time, end_time    # start/end time
):
    # Your custom code here
    print("LITELLM: in custom callback function")
    print("kwargs", kwargs)
    print("completion_response", completion_response)
    print("start_time", start_time)
    print("end_time", end_time)
```

### 设置自定义回调函数
```python
import litellm
litellm.success_callback = [custom_callback]
```

## 使用你的自定义回调函数

```python
import litellm
from litellm import completion

# Assign the custom callback function
litellm.success_callback = [custom_callback]

response = completion(
    model="{{openai_small}}",
    messages=[
        {
            "role": "user",
            "content": "Hi 👋 - i'm openai"
        }
    ]
)

print(response)

```

## 异步回调函数 

异步场景我们推荐使用 Custom Logger 类。

```python
from litellm.integrations.custom_logger import CustomLogger
from litellm import acompletion 

class MyCustomHandler(CustomLogger):
    #### ASYNC #### 
    


    async def async_log_success_event(self, kwargs, response_obj, start_time, end_time):
        print(f"On Async Success")

    async def async_log_failure_event(self, kwargs, response_obj, start_time, end_time):
        print(f"On Async Failure")

import asyncio 
customHandler = MyCustomHandler()

litellm.callbacks = [customHandler]

async def completion():
    response = await acompletion(model="{{openai_small}}", messages=[{ "role": "user", "content": "Hi 👋 - i'm openai"}],
                              stream=True)
    async for chunk in response: 
        continue
asyncio.run(completion())
```

**函数**

如果你只想传入一个异步函数来记录日志。 

LiteLLM 目前对异步 completion/嵌入调用仅支持异步成功回调函数。 

```python
import asyncio, litellm 

async def async_test_logging_fn(kwargs, completion_obj, start_time, end_time):
    print(f"On Async Success!")

async def test_chat_openai():
    try:
        # litellm.set_verbose = True
        litellm.success_callback = [async_test_logging_fn]
        response = await litellm.acompletion(model="{{openai_small}}",
                              messages=[{
                                  "role": "user",
                                  "content": "Hi 👋 - i'm openai"
                              }],
                              stream=True)
        async for chunk in response: 
            continue
    except Exception as e:
        print(e)
        pytest.fail(f"An error occurred - {str(e)}")

asyncio.run(test_chat_openai())
```

## kwargs 里有什么？

kwargs 字典包含你这次 API 调用的全部细节。

:::info
完整的日志负载规格见 [Standard Logging Payload 规范](https://docs.litellm.ai/docs/proxy/logging_spec)。
:::

```python
def custom_callback(kwargs, completion_response, start_time, end_time):
    # Access common data
    model = kwargs.get("model")
    messages = kwargs.get("messages", [])
    cost = kwargs.get("response_cost", 0)
    cache_hit = kwargs.get("cache_hit", False)
    
    # Access metadata you passed in
    metadata = kwargs.get("litellm_params", {}).get("metadata", {})
```

**kwargs 中的关键字段：**
- `model` - 模型名称
- `messages` - 输入消息  
- `response_cost` - 计算出的成本
- `cache_hit` - 响应是否来自缓存
- `litellm_params.metadata` - 你传入的自定义元数据

### 读取提供商上报的模型

在 Python SDK 对话补全的成功钩子里，即使在流式调用中提供商返回的是另一个名称，`response_obj.model` 与 `kwargs["standard_logging_object"]["response"]["model"]` 仍可能包含所请求的模型名；而在非流式调用中，这些字段可能包含提供商返回的名称。

要在 `log_success_event` 或 `async_log_success_event` 中读取提供商侧的模型，两种调用模式都用同一个查询即可。当回调元数据里没有提供商模型时，它返回 `None`。

```python
def provider_response_model(kwargs):
    params = kwargs.get("litellm_params") or {}
    metadata = params.get("metadata") or {}
    hidden = metadata.get("hidden_params") or {}
    return hidden.get("provider_response_model")
```

## 实用示例

### 追踪 API 成本
```python
def track_cost_callback(kwargs, completion_response, start_time, end_time):
    cost = kwargs["response_cost"] # litellm calculates this for you
    print(f"Request cost: ${cost}")

litellm.success_callback = [track_cost_callback]

response = completion(model="{{openai_small}}", messages=[{"role": "user", "content": "Hello"}])
```

### 记录发给 LLM 的输入
```python
def get_transformed_inputs(kwargs):
    params_to_model = kwargs["additional_args"]["complete_input_dict"]
    print("params to model", params_to_model)

litellm.input_callback = [get_transformed_inputs]

response = completion(model="{{anthropic}}", messages=[{"role": "user", "content": "Hello"}])
```

### 发送到外部服务
```python
import requests

def send_to_analytics(kwargs, completion_response, start_time, end_time):
    data = {
        "model": kwargs.get("model"),
        "cost": kwargs.get("response_cost", 0),
        "duration": (end_time - start_time).total_seconds()
    }
    requests.post("https://your-analytics.com/api", json=data)

litellm.success_callback = [send_to_analytics]
```

## 常见问题

### 回调没有被调用
请确认：
1. 正确注册了回调：`litellm.callbacks = [MyHandler()]`
2. 使用了正确的钩子名称（检查拼写）
3. 没有在库模式下使用仅代理可用的钩子

### 性能问题  
- I/O 操作请使用异步钩子
- 不要在回调函数中阻塞
- 正确处理异常：

```python
class SafeHandler(CustomLogger):
    async def async_log_success_event(self, kwargs, response_obj, start_time, end_time):
        try:
            await external_service(response_obj)
        except Exception as e:
            print(f"Callback error: {e}")  # Log but don't break the flow
```

