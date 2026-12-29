---
title: "回退机制（提供商故障转移）"
description: "在 LiteLLM 中配置自动提供商故障转移。若模型或提供商在 num_retries 次重试后仍失败，则回退到另一个模型组，实现高可用与可靠性。"
keywords:
  [
    fallbacks,
    failover,
    provider failover,
    model failover,
    automatic failover,
    high availability,
    reliability,
    retries,
    backup model,
    cross-provider failover,
  ]
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 回退机制（提供商故障转移）

回退机制（fallbacks）是 LiteLLM 实现自动**故障转移**（failover）的方式。某次调用在 num_retries 次重试后仍然失败时，LiteLLM 会回退到另一个模型组，让出故障的模型或提供商自动切换到健康的备用目标。如果你要找的是 "provider failover" 或 "model failover"，看这一页就够了。

- 快速上手：[负载均衡](./load_balancing.md)
- 快速上手：[客户端侧回退](#客户端侧回退)


回退通常是从一个 `model_name` 切换到另一个 `model_name`。

## 快速上手

### 1. 配置回退

关键改动：

```python
fallbacks=[{"{{openai_small}}": ["{{openai_large}}"]}]
```

<Tabs>
<TabItem value="sdk" label="SDK">

```python keep-model-ids
from litellm import Router 
router = Router(
  model_list=[
    {
      "model_name": "{{openai_small}}",
      "litellm_params": {
        "model": "azure/<your-deployment-name>",
        "api_base": "<your-azure-endpoint>",
        "api_key": "<your-azure-api-key>",
        "rpm": 6
      }
    },
    {
      "model_name": "{{openai_large}}",
      "litellm_params": {
        "model": "azure/gpt-4-ca",
        "api_base": "https://my-endpoint-canada-berri992.openai.azure.com/",
        "api_key": "<your-azure-api-key>",
        "rpm": 6
      }
    }
  ],
  fallbacks=[{"{{openai_small}}": ["{{openai_large}}"]}] # 👈 KEY CHANGE
)

```

</TabItem>
<TabItem value="proxy" label="PROXY">


```yaml keep-model-ids
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: azure/<your-deployment-name>
      api_base: <your-azure-endpoint>
      api_key: <your-azure-api-key>
      rpm: 6      # Rate limit for this deployment: in requests per minute (rpm)
  - model_name: {{openai_large}}
    litellm_params:
      model: azure/gpt-4-ca
      api_base: https://my-endpoint-canada-berri992.openai.azure.com/
      api_key: <your-azure-api-key>
      rpm: 6

router_settings:
  fallbacks: [{"{{openai_small}}": ["{{openai_large}}"]}]
```


</TabItem>
</Tabs>


### 2. 启动代理服务器

```bash
litellm --config /path/to/config.yaml
```

### 3. 测试回退

:::warning[代理请求中已弃用]
从 LiteLLM 代理 v1.85.0 起，`mock_testing_fallbacks`、`mock_testing_context_fallbacks` 和 `mock_testing_content_policy_fallbacks` 会从传入代理的请求中剥离，不再产生任何效果。这些标志仅在测试中直接调用 `litellm.Router` 时继续受支持。
:::

直接测试 `Router` 时，传入 `mock_testing_fallbacks=True` 即可触发回退。

<Tabs>
<TabItem value="sdk" label="SDK">


```python

from litellm import Router

model_list = [{...}, {...}] # defined in Step 1.

router = Router(model_list=model_list, fallbacks=[{"bad-model": ["my-good-model"]}])

response = router.completion(
  model="bad-model",
  messages=[{"role": "user", "content": "Hey, how's it going?"}],
  mock_testing_fallbacks=True,
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

这些 mock 测试标志在代理请求中已弃用。要验证代理的回退行为，请在非生产环境中触发一次真实的提供商错误，然后发送不带 `mock_testing_*` 标志的普通请求。

</TabItem>
</Tabs>




### 工作原理 {#explanation}

回退按顺序执行：例如 `["{{openai_small}}", "{{openai_large}}", "{{anthropic}}"]` 会先请求 `{{openai_small}}`，再请求 `{{openai_large}}`，依此类推。

也可以设置 [`default_fallbacks`](#默认回退)，以防某个模型组配置有误或不可用。

回退分为 3 类：
- `content_policy_fallbacks`：对应 litellm.ContentPolicyViolationError，LiteLLM 会在各提供商之间映射内容政策违规错误 [**查看代码**](https://github.com/BerriAI/litellm/blob/89a43c872a1e3084519fb9de159bf52f5447c6c4/litellm/utils.py#L8495C27-L8495C54)
- `context_window_fallbacks`：对应 litellm.ContextWindowExceededErrors，LiteLLM 会在各提供商之间映射上下文窗口超限的错误信息 [**查看代码**](https://github.com/BerriAI/litellm/blob/89a43c872a1e3084519fb9de159bf52f5447c6c4/litellm/utils.py#L8469)
- `fallbacks`：对应其余所有错误，例如 litellm.RateLimitError

回退到另一提供商或另一 API 密钥上的部署时，无法解密先前失败部署在前几轮生成的加密推理内容（即客户端通过 `include: ["reasoning.encrypted_content"]` 重放的 Responses API 推理项，或 `/v1/messages` 对话中的思考块）。回退会丢弃目标无法解密的部分，并保留每个 Responses 推理项的可读摘要（思考块则整块丢弃），因此回退目标会在该轮重新推理并给出回答，而不是因 `invalid_encrypted_content` 而失败。每一类回退都会经过这一处理：上面三种回退类型、同一模型组内部各部署之间的[基于顺序的回退](./load_balancing.md#基于-order-的回退如何工作)，以及流式传输中途断开后的回退。此行为没有按部署单独关闭的开关。对于由两个提供商组成的有序组，还应开启 [`encrypted_content_affinity`](../response_api.md#源部署无法承接该轮请求时)：它会为每个推理项标记生成它的部署，这样当 `order: 1` 处于冷却期、请求直接派发给 `order: 2` 时（未发生回退，也就不会剥离），推理内容同样会被丢弃；而回退后的那一轮会保留实际应答部署的推理内容，不必先白白消耗一次失败调用。

## 客户端侧回退

在 SDK 的 `.completion()` 调用中、以及发往代理的客户端请求中设置回退。

这次请求将发生以下过程：
1. 对 `model="zephyr-beta"` 的请求会失败
2. LiteLLM 代理会遍历 `fallbacks=["{{openai_small}}"]` 中指定的所有模型组
3. 对 `model="{{openai_small}}"` 的请求会成功，发起请求的客户端将收到来自 gpt-5.6-luna 的响应

👉 关键改动：`"fallbacks": ["{{openai_small}}"]`

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

router = Router(model_list=[...]) # defined in Step 1.

resp = router.completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hey, how's it going?"}],
    mock_testing_fallbacks=True, # 👈 trigger fallbacks
    fallbacks=[
        {
            "model": "{{anthropic}}",
            "messages": [{"role": "user", "content": "What is LiteLLM?"}],
        }
    ],
)

print(resp)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

<Tabs>
<TabItem value="openai" label="OpenAI Python v1.0.0+">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="zephyr-beta",
    messages = [
        {
            "role": "user",
            "content": "this is a test request, write a short poem"
        }
    ],
    extra_body={
        "fallbacks": ["{{openai_small}}"]
    }
)

print(response)
```
</TabItem>

<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "zephyr-beta",
    "messages": [
        {
        "role": "user",
        "content": "what llm are you"
        }
    ],
    "fallbacks": ["{{openai_small}}"]
}'
```
</TabItem>
<TabItem value="langchain" label="Langchain">

```python
from langchain.chat_models import ChatOpenAI
from langchain.prompts.chat import (
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate,
)
from langchain.schema import HumanMessage, SystemMessage
import os 

os.environ["OPENAI_API_KEY"] = "anything"

chat = ChatOpenAI(
    openai_api_base="http://0.0.0.0:4000",
    model="zephyr-beta",
    extra_body={
        "fallbacks": ["{{openai_small}}"]
    }
)

messages = [
    SystemMessage(
        content="You are a helpful assistant that im using to make a test request to."
    ),
    HumanMessage(
        content="test from litellm. tell me why it's amazing in 1 sentence"
    ),
]
response = chat(messages)

print(response)
```

</TabItem>

</Tabs>
</TabItem>

</Tabs>

### 控制回退请求的提示词

可以为回退中的每个模型单独传入 messages、temperature 等参数（同样适用于嵌入、图像生成等场景）。

关键改动：

```
fallbacks = [
  {
    "model": <model_name>,
    "messages": <model-specific-messages>
    ... # any other model-specific parameters
  }
]
```

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router

router = Router(model_list=[...]) # defined in Step 1.

resp = router.completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hey, how's it going?"}],
    mock_testing_fallbacks=True, # 👈 trigger fallbacks
    fallbacks=[
        {
            "model": "{{anthropic}}",
            "messages": [{"role": "user", "content": "What is LiteLLM?"}],
        }
    ],
)

print(resp)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

<Tabs>
<TabItem value="openai" label="OpenAI Python v1.0.0+">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="zephyr-beta",
    messages = [
        {
            "role": "user",
            "content": "this is a test request, write a short poem"
        }
    ],
    extra_body={
      "fallbacks": [{
          "model": "{{anthropic}}",
          "messages": [{"role": "user", "content": "What is LiteLLM?"}]
      }]
    }
)

print(response)
```
</TabItem>

<TabItem value="Curl" label="Curl 请求">

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "{{openai_small}}",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": "Hi, how are you ?"
          }
        ]
      }
    ],
    "fallbacks": [{
        "model": "{{anthropic}}",
        "messages": [{"role": "user", "content": "What is LiteLLM?"}]
    }]
}'
```

</TabItem>
<TabItem value="langchain" label="Langchain">

```python
from langchain.chat_models import ChatOpenAI
from langchain.prompts.chat import (
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate,
)
from langchain.schema import HumanMessage, SystemMessage
import os 

os.environ["OPENAI_API_KEY"] = "anything"

chat = ChatOpenAI(
    openai_api_base="http://0.0.0.0:4000",
    model="zephyr-beta",
    extra_body={
      "fallbacks": [{
          "model": "{{anthropic}}",
          "messages": [{"role": "user", "content": "What is LiteLLM?"}]
      }]
    }
)

messages = [
    SystemMessage(
        content="You are a helpful assistant that im using to make a test request to."
    ),
    HumanMessage(
        content="test from litellm. tell me why it's amazing in 1 sentence"
    ),
]
response = chat(messages)

print(response)
```

</TabItem>

</Tabs>

</TabItem>
</Tabs>

## 内容政策违规回退

关键改动：

```python
content_policy_fallbacks=[{"{{anthropic}}": ["my-fallback-model"]}]
```

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router 

router = Router(
  model_list=[
    {
      "model_name": "{{anthropic}}",
      "litellm_params": {
        "model": "{{anthropic}}",
        "api_key": "",
        "mock_response": Exception("content filtering policy"),
      },
    },
    {
      "model_name": "my-fallback-model",
      "litellm_params": {
        "model": "{{anthropic}}",
        "api_key": "",
        "mock_response": "This works!",
      },
    },
  ],
  content_policy_fallbacks=[{"{{anthropic}}": ["my-fallback-model"]}], # 👈 KEY CHANGE
  # fallbacks=[..], # [OPTIONAL]
  # context_window_fallbacks=[..], # [OPTIONAL]
)

response = router.completion(
  model="{{anthropic}}",
  messages=[{"role": "user", "content": "Hey, how's it going?"}],
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

在代理的 config.yaml 中加上这一行 👇

```yaml
router_settings:
  content_policy_fallbacks: [{"{{anthropic}}": ["my-fallback-model"]}]
```

启动代理服务器

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

</TabItem>
</Tabs>

## 上下文窗口超限回退

关键改动：

```python
context_window_fallbacks=[{"{{anthropic}}": ["my-fallback-model"]}]
```

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router 

router = Router(
  model_list=[
    {
      "model_name": "{{anthropic}}",
      "litellm_params": {
        "model": "{{anthropic}}",
        "api_key": "",
        "mock_response": Exception("prompt is too long"),
      },
    },
    {
      "model_name": "my-fallback-model",
      "litellm_params": {
        "model": "{{anthropic}}",
        "api_key": "",
        "mock_response": "This works!",
      },
    },
  ],
  context_window_fallbacks=[{"{{anthropic}}": ["my-fallback-model"]}], # 👈 KEY CHANGE
  # fallbacks=[..], # [OPTIONAL]
  # content_policy_fallbacks=[..], # [OPTIONAL]
)

response = router.completion(
  model="{{anthropic}}",
  messages=[{"role": "user", "content": "Hey, how's it going?"}],
)
```
</TabItem>
<TabItem value="proxy" label="PROXY">

在代理的 config.yaml 中加上这一行 👇

```yaml
router_settings:
  context_window_fallbacks: [{"{{anthropic}}": ["my-fallback-model"]}]
```

启动代理服务器

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

</TabItem>
</Tabs>

## 进阶用法

### 标准层级回退前先重试 Flex {#flex-tier-fallbacks}

OpenAI Flex 适合能够容忍延迟与容量波动的任务。当应用可以接受标准层级的成本时，可以为该层级单独配置一个回退部署。回退只改变部署，不会自动改变 `service_tier`。模型可用性与资源不可用错误参见 OpenAI 的 [Flex 处理指南](https://platform.openai.com/docs/guides/flex-processing)。

在这个独立示例中，客户端选择 `flex-workload`，每个部署各自设置自己的层级。请把模型替换为你的提供商账号中支持 Flex 的模型。超时值只是示例，用于适配你应用的截止时间：

```yaml
model_list:
  - model_name: flex-workload
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
      service_tier: flex
      timeout: 120
      stream_timeout: 120
  - model_name: standard-workload
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
      service_tier: default
      timeout: 60
      stream_timeout: 60

router_settings:
  num_retries: 0
  model_group_retry_policy:
    flex-workload:
      RateLimitErrorRetries: 2
  max_fallbacks: 1
  fallbacks:
    - flex-workload: [standard-workload]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

OpenAI Flex 容量错误以 HTTP `429` 形式返回，会被映射为 `RateLimitError`。这份独立配置允许 `flex-workload` 针对该错误最多进行两次路由器重试，然后执行一次标准层级回退。冷却机制与部署可用性都可能使重试无法到达提供商。路由器对其他错误和其他模型组的默认重试次数为零；Flex 策略的重试预算从第一次失败起就开始消耗。请求级的 `num_retries: 0` 会禁用该模型组的重试策略；把它合并进共享网关之前，请检查调用方、密钥以及已有的路由器覆盖配置。

请在应用的截止时间内配置[超时](./timeout.md)。要为每一次允许的 Flex 尝试、退避等待、连接建立、标准层级尝试以及客户端重试都留出余量。这里的值是单次尝试的预算，而不是整次请求的截止时间。如果入口或客户端超时先到期，应用就无法从回退中获益。

发送别名时不携带请求级的 `service_tier`：

```bash
curl http://localhost:4000/v1/responses \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"flex-workload","input":"Summarize this non-sensitive test sentence."}'
```

请求级的 `service_tier: flex` 优先于部署默认值，并可能一路带到回退请求上，使两次尝试都留在 Flex 上。使用这种模式时，请把层级配置留在部署上。这里使用了两个模型组；它并不是对任意传入请求的自动层级降级。回退列表处理的是一般错误，因此并不限于 Flex 容量错误。只有当标准层级服务在工作负载的失败场景、成本和数据策略上都可以接受时才使用它。同时按照[回退时强制执行密钥的模型访问权限](#回退时强制执行密钥的模型访问权限)授予调用方对两个别名的访问权限。

#### 验证层级切换

分别测试一次成功的 Flex 请求、一次 Flex 容量失败和一次 Flex 超时。在提供商支持的情况下检查其返回的层级，并检查重试次数、最终部署、延迟与记录的成本。借助[在花费日志中追踪回退](#在花费日志中追踪回退)区分起始模型组和最终模型组。然后让标准层级的目标失败，确认客户端在配置的尝试次数用尽后会收到错误，而不是陷入无限重试循环。

再用流式请求重复上述测试，同时测量首块内容到达时间与总时长。不要假设回退能在客户端已消费部分输出之后透明地重启响应。如果禁止标准层级的成本，就省略这个回退，让应用在自己的截止时间内排队或重试 Flex 任务。配合调整[告警路由](./alerting.md#route-actionable-alerts)，避免预期的 Flex 延迟淹没网关故障告警。

### 回退、重试、超时与冷却

设置回退只需：

```
litellm_settings:
  fallbacks: [{"zephyr-beta": ["{{openai_small}}"]}] 
```

**覆盖所有错误**（429、500 等），但有一个例外：提供商可能已创建成功的 file、batch、video、character 或 container 创建请求绝不重试，文件与批处理创建也绝不回退到其他模型组。见[超时的创建请求只发送一次](#超时的创建请求只发送一次)。

**通过 config 设置**
```yaml
model_list:
  - model_name: zephyr-beta
    litellm_params:
        model: huggingface/HuggingFaceH4/zephyr-7b-beta
        api_base: http://0.0.0.0:8001
  - model_name: zephyr-beta
    litellm_params:
        model: huggingface/HuggingFaceH4/zephyr-7b-beta
        api_base: http://0.0.0.0:8002
  - model_name: zephyr-beta
    litellm_params:
        model: huggingface/HuggingFaceH4/zephyr-7b-beta
        api_base: http://0.0.0.0:8003
  - model_name: {{openai_small}}
    litellm_params:
        model: {{openai_small}}
        api_key: <my-openai-key>
  - model_name: {{openai_large}}
    litellm_params:
        model: {{openai_large}}
        api_key: <my-openai-key>

litellm_settings:
  num_retries: 3 # retry call 3 times on each model_name (e.g. zephyr-beta)
  request_timeout: 10 # raise Timeout error if call takes longer than 10s. Sets litellm.request_timeout 
  fallbacks: [{"zephyr-beta": ["{{openai_small}}"]}] # fallback to {{openai_small}} if call fails num_retries 

router_settings:
  allowed_fails: 3 # cooldown a deployment once it fails more than 3 calls within cooldown_time
  cooldown_time: 30 # (in seconds) how long a deployment stays in cooldown
```

### 超时的创建请求只发送一次

<SinceVersion v="1.113.0" />

把一次对话补全发送两次，代价只是多得到一个回答。但把一个创建请求发送两次，可能在提供商那里产生两条计费记录。因此当创建请求以「提供商可能已经创建」的方式失败时，LiteLLM 只会发送一次。这覆盖 `POST /v1/files` 和 `POST /v1/batches`，以及 `POST /v1/videos` 及其 remix、edit、extension 和 character 路径上的视频创建，还有 `POST /v1/containers` <SinceVersion v="1.116.0" />（最早出现在 `v1.116.0-rc.1`）。其余所有创建请求（包括图像生成）在超时后仍会重试。对上述创建请求，LiteLLM 会跳过 `num_retries`、`retry_policy`、到下一个 `order` 的[基于顺序的回退](./load_balancing.md#how-order-based-fallback-works)，以及[加权故障转移](../routing.md#weighted-failover)。视频与容器创建还会跳过 `fallbacks`。文件与批处理创建则完全不回退到其他模型组。

在 LiteLLM 等待响应超时、请求发出后连接中断，或提供商返回不带 `x-should-retry: true` 的 504、或带 `x-should-retry: false` 的 408 或 5xx 时，提供商可能已经创建了该项。如果提供商对文件或批处理创建返回 200 但 LiteLLM 无法解析响应，它仍会不带该头、不带说明地再次发送。当失败并不暗示提供商已创建该项时（例如连接被拒、连接超时、429、500、502 或 503），LiteLLM 仍会照常重试与回退。在 OpenAI 和 Azure 上，只有当失败属于从未到达提供商的那类（例如连接被拒、连接超时），或响应包含 `x-should-retry: true`，或在没有该头时状态码为 408、409、429 或除 504 之外的 5xx，部署才会带 `max_retries` 重新发送文件或批处理创建。

开启 `enable_loadbalancing_on_batch_endpoints` 后，各行指明某个模型组的批处理文件会上传到该组最低 `order` 的每个健康部署。只要其中任何一个创建了文件，路由器就不会再向该组发送这次上传，即使另一个部署返回 429。

代理会返回错误并附带 `x-should-retry: false` 头（OpenAI SDK 将其理解为「不要重试」），然后在 `error.message` 里附加一条说明，提示提供商可能已经创建了该项。LiteLLM 没有拿到新对象的 id，因此在重新发送之前，需要先确认第一次创建是否真的成功了。[可能已存在的创建请求](./error_reference.md#creates-that-may-already-exist)列出了每条说明以及该去哪里查找。

LiteLLM 无法阻止你自己的客户端再次发送创建请求。在代理来得及响应之前，OpenAI SDK 会因自身超时到期而重发请求，也会重发那些从代理前置负载均衡器拿到不带该头的 504 的请求。所以要么给客户端设置比代理更长的超时，要么在客户端上为创建请求设置 `max_retries=0`。

在 Python SDK 中，OpenAI 和 Azure 上的 `litellm.Router`、`litellm.acreate_file` 与 `litellm.acreate_batch` 都以同样的方式只发送一次创建请求，附加该头和说明的只有代理。

### 回退到指定模型 ID

如果模型组中的所有模型都处于冷却状态（例如被限流），LiteLLM 会回退到具有指定模型 ID 的那个模型。

这条路径会跳过回退模型的一切冷却检查。

1. 在 `model_info` 中指定模型 ID
```yaml keep-model-ids
model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
    model_info:
      id: my-specific-model-id # 👈 KEY CHANGE
  - model_name: {{openai_large}}
    litellm_params:
      model: azure/chatgpt-v-2
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
  - model_name: anthropic-claude
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

**注意**：这只会回退到具有该指定模型 ID 的模型。如果你想回退到另一个模型组，可以设置 `fallbacks=[{"{{openai_large}}": ["anthropic-claude"]}]`

2. 在配置中设置回退

```yaml
litellm_settings:
  fallbacks: [{"{{openai_large}}": ["my-specific-model-id"]}]
```

3. 在主部署不可用时进行测试。

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_large}}",
  "messages": [
    {
      "role": "user",
      "content": "ping"
    }
  ]
}'
```

通过检查响应头 `x-litellm-model-id` 来验证是否生效

```bash
x-litellm-model-id: my-specific-model-id
```

### 测试回退

在非生产环境中触发相应的提供商错误，检查回退是否按预期工作。

#### **常规回退**

让主测试部署返回一个可重试的提供商错误（如限流或服务器错误），然后发送一条普通请求。


#### **内容策略回退**

使用一条会被主提供商以内容策略错误拒绝的测试请求。

#### **上下文窗口回退** {#context-window-fallbacks}

开启调用前检查（pre-call checks），并发送一条超出主模型所配上下文窗口的测试请求。


### 在花费日志中追踪回退

每条花费日志都会记录该请求是由客户端请求的模型组服务，还是由某次回退服务。代理会在 `LiteLLM_SpendLogs` 表的 `metadata` 列中写入两个键：

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `attempted_fallbacks` | int | 已执行的回退尝试次数。`0` 表示由所请求的模型组直接服务 |
| `original_model_group` | str | 客户端最初请求的模型组 |

例如，一条发往 `{{openai_small}}` 但故障转移到 `claude-fable-5` 的请求会产生一行 `model_group=claude-fable-5`、`attempted_fallbacks=1`、`original_model_group={{openai_small}}` 的记录，因此事后仍能区分由回退服务的请求与直接服务的请求：

```sql
SELECT model_group,
       metadata->>'attempted_fallbacks' AS attempted_fallbacks,
       metadata->>'original_model_group' AS original_model_group
FROM "LiteLLM_SpendLogs";
```

这两个键都由代理写入，并覆盖客户端提供的同名值。在该功能上线之前写入的行，这两个键读到的都是 `null`。

### 上下文错误的回退优先级

重试处理完成后，`ContextWindowExceededError` 会使用与所请求模型组匹配的 `context_window_fallbacks` 链。匹配到的链优先于后续的 `order` 层级和通用 `fallbacks`。同样的查找也支持通配回退键。

如果没有匹配的上下文窗口规则，路由器会尝试该模型组剩余的 `order` 层级，然后是其通用 `fallbacks`。其他模型组的上下文窗口规则不会关闭这些路径。如果匹配到的上下文窗口链已用尽，请求会直接返回错误，而不会继续走原模型组的 order 或通用回退链。请把所有需要的备用部署都写进匹配的那条上下文链。

| 所请求组的配置 | 上下文错误后的恢复方式 |
| --- | --- |
| 匹配到 `context_window_fallbacks` 规则 | 先走该链，再考虑后续 order 或通用回退 |
| 无匹配规则，但有后续 `order` 层级 | 先尝试后续 order，再尝试通用回退 |
| 既无匹配规则也无后续 order | 尝试通用回退 |
| 仅其他组配置了上下文窗口规则 | 按本组的 order 与通用回退设置执行 |

例如，两个名为 `chat` 的部署属于同一个模型组，第二个部署是按顺序排列的备用。`other` 组有自己的上下文回退，但不影响发往 `chat` 的请求。

```yaml
model_list:
  - model_name: chat
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
      order: 1
  - model_name: chat
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
      order: 2
  - model_name: other
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY
  - model_name: large-context
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
router_settings:
  context_window_fallbacks:
    - other: [large-context]
```

如果第一个 `chat` 部署返回上下文窗口错误，路由器会尝试其 `order: 2` 的部署。若改为在 `context_window_fallbacks` 下添加 `- chat: [large-context]`，该错误会在重试处理之后直接交给 `large-context`。

同层重试、按 order 切换和跨组回退是三种独立的操作。同层重试会在重试预算内，从当前组、当前 order 层级中选择另一个符合条件的部署。设置 `num_retries: 0` 会禁用这类重试，但不会禁用 order 切换或跨组故障转移。order 切换是前进到更靠后的 order。上下文窗口回退则是切换模型组。上下文窗口错误和内容政策错误仍然不适用 `enable_weighted_failover`。

这些规则适用于 LiteLLM 归类为 `ContextWindowExceededError` 的错误，包括提供商的拒绝响应。`enable_pre_call_checks` 还会在联系提供商之前检查声明的输入上限。现有的 `max_fallbacks` 上限仍然约束这条链。回退部署本身也必须能接受该提示词，并通过访问、健康等各项路由检查。

#### 回退前先在同组内重试

<SinceVersion v="1.113.0" />

开启 `enable_pre_call_checks: true` 后，提供商返回的上下文窗口错误会先在同组的另一个部署上重试。这些重试计入 `num_retries`，并且发生在后续 `order` 层级和通用 `fallbacks` 之前。当某个部署声明的 `max_input_tokens` 实际上大于提供商账号真正接受的上限时，这个功能很有用：调用前检查放行了该提示词，随后提供商却拒绝了它。

重试会跳过所有承载被拒模型的部署（因为它们都会拒绝同一个提示词）。如果该模型的某个部署自身的 `max_input_tokens` 大于被拒部署的值，则仍会尝试它。路由器会从 `model_info.base_model` 读取模型，否则从 `model` 读取，并把 Bedrock 区域前缀（例如 `us.`）按其基础模型处理。同一个模型的两个 Azure 部署必须设置相同的 `base_model`，才会被一起跳过。匹配的 `context_window_fallbacks` 规则仍然优先于这类重试；对单个部署 ID 的调用不会重试。如果所有重试都失败，请求会返回第一条上下文窗口错误。

本例中 Bedrock 部署声明了 1M 窗口，但账号实际接受的输入 Token 更少。

```yaml
model_list:
  - model_name: long-prompt
    litellm_params:
      model: bedrock/us.anthropic.{{anthropic}}
    model_info:
      max_input_tokens: 1000000
  - model_name: long-prompt
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
router_settings:
  enable_pre_call_checks: true
  num_retries: 2
```

```bash
curl -i http://0.0.0.0:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d @long_prompt.json
```

当路由器为一个超过账号上限的提示词选中 Bedrock 部署时，Bedrock 会返回 400，内容为 "prompt is too long"。路由器随后把提示词转给 OpenAI 部署，代理返回 200，并带有 `x-litellm-attempted-retries: 1`。如果没有 `enable_pre_call_checks`，这个 400 会直接返回给调用方，或者在配置了通用 `fallbacks` 时交给它们处理。

### 上下文窗口回退（调用前检查与回退）

**在发起调用之前**，通过 **`enable_pre_call_checks: true`** 检查调用是否在模型上下文窗口之内。

[**查看代码**](https://github.com/BerriAI/litellm/blob/c9e6b05cfb20dfb17272218e2555d6b496c47f6f/litellm/router.py#L2163)

:::important
要强制执行上下文窗口限制，**必须设置 `enable_pre_call_checks`**。没有它，无论输入多少 token，请求都会被直接发给提供商。请在配置的 `router_settings` 中设置 `enable_pre_call_checks: true`。
:::

#### 为每个部署自定义 max_input_tokens

在 `model_info` 中设置 `max_input_tokens`，即可覆盖某个部署的默认上下文上限。这在测试、限制过长的提示词，或要施加比提供商默认值更严格的限制时很有用。

以下两项**缺一不可**：

1. **`router_settings.enable_pre_call_checks: true`**，用于启用调用前检查
2. 该部署上的 **`model_info.max_input_tokens`**，用于覆盖该模型的限额

```yaml
router_settings:
  enable_pre_call_checks: true  # Required for enforcement

model_list:
  - model_name: {{openai_large}}
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      max_input_tokens: 10  # Override: reject prompts > 10 tokens
```

如果请求超出限额，LiteLLM 会抛出 `ContextWindowExceededError`，详情形如 `Model={{openai_large}}, Max Input Tokens=10, Got=306`。

**1. 设置配置**

对于 Azure 部署，需要设置基础模型。基础模型可从[这份列表](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)中选取，所有 Azure 模型都以 azure/ 开头。


<Tabs>
<TabItem value="same-group" label="同一模型组">

筛选出同一模型（如 gpt-5.4-mini）中上下文窗口较小的实例

本例中的模型 ID 仅为示意，保留它们是为了体现各自上下文窗口的大小。

```yaml keep-model-ids
router_settings:
  enable_pre_call_checks: true # 1. Enable pre-call checks

model_list:
  - model_name: gpt-5.4-mini
    litellm_params:
      model: azure/chatgpt-v-2
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
      api_version: "2023-07-01-preview"
    model_info:
      base_model: azure/gpt-4.1 # 2. 👈 (azure-only) SET BASE MODEL

  - model_name: gpt-5.4-mini
    litellm_params:
      model: gpt-5.4-mini
      api_key: os.environ/OPENAI_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

**2. 启动代理**

```bash
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

**3. 测试一下**

测试提示词约为 320,000 个 Token，因此 Azure 部署的每分钟 Token 配额必须高于这个数。配额较低的部署会被限流，而代理随后会报告上下文窗口错误，而不是限流错误。

在另一个终端中，把 `LITELLM_API_KEY` 设置为上面打印出的密钥，然后运行：

```python keep-model-ids
import os
import openai
client = openai.OpenAI(
    api_key=os.environ["LITELLM_API_KEY"],
    base_url="http://0.0.0.0:4000"
)

text = "What is the meaning of 42?" * 40000

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(
    model="gpt-5.4-mini",
    messages = [
      {"role": "system", "content": text},
      {"role": "user", "content": "Who was Alexander?"},
    ],
)

print(response)
```

</TabItem>

<TabItem value="different-group" label="上下文窗口回退（跨模型组）">

当前模型的上下文窗口太小、装不下请求时，回退到更大的模型。

本例中的模型 ID 仅为示意，保留它们是为了体现各自上下文窗口的大小。

```yaml keep-model-ids
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY

router_settings:
  enable_pre_call_checks: true # 1. Enable pre-call checks

model_list:
  - model_name: small-model
    litellm_params:
      model: azure/chatgpt-v-2
      api_base: os.environ/AZURE_API_BASE
      api_key: os.environ/AZURE_API_KEY
      api_version: "2023-07-01-preview"
    model_info:
      base_model: azure/gpt-4o # 2. 👈 (azure-only) SET BASE MODEL

  - model_name: large-model
    litellm_params:
      model: {{openai_large}}
      api_key: os.environ/OPENAI_API_KEY

  - model_name: claude-opus
    litellm_params:
      model: claude-opus-4-6
      api_key: os.environ/ANTHROPIC_API_KEY

litellm_settings:
  context_window_fallbacks: [{"small-model": ["large-model", "claude-opus"]}]
```

**2. 启动代理**

```bash
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

**3. 测试一下**

在另一个终端中，把 `LITELLM_API_KEY` 设置为上面打印出的密钥，然后运行：

```python keep-model-ids
import os
import openai
client = openai.OpenAI(
    api_key=os.environ["LITELLM_API_KEY"],
    base_url="http://0.0.0.0:4000"
)

text = "What is the meaning of 42?" * 25000

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(
    model="small-model",
    messages = [
      {"role": "system", "content": text},
      {"role": "user", "content": "Who was Alexander?"},
    ],
)

print(response)
```

</TabItem>
</Tabs>


### 内容策略回退

遇到内容策略违规错误时，可以跨提供商回退（例如从 Azure OpenAI 回退到 Anthropic）。

```yaml keep-model-ids
model_list:
    - model_name: small-model
      litellm_params:
        model: azure/chatgpt-v-2
        api_base: os.environ/AZURE_API_BASE
        api_key: os.environ/AZURE_API_KEY
        api_version: "2023-07-01-preview"

    - model_name: claude-opus
      litellm_params:
        model: {{anthropic_large}}
        api_key: os.environ/ANTHROPIC_API_KEY

litellm_settings:
  content_policy_fallbacks: [{"small-model": ["claude-opus"]}]
```



### 默认回退

还可以设置 default_fallbacks，以防某个模型组配置错误或不可用。


```yaml keep-model-ids
model_list:
    - model_name: small-model
      litellm_params:
        model: azure/chatgpt-v-2
        api_base: os.environ/AZURE_API_BASE
        api_key: os.environ/AZURE_API_KEY
        api_version: "2023-07-01-preview"

    - model_name: claude-opus
      litellm_params:
        model: {{anthropic_large}}
        api_key: os.environ/ANTHROPIC_API_KEY

litellm_settings:
  default_fallbacks: ["claude-opus"]
```

这样，任何模型失败时都会默认回退到 claude-opus。

模型专属的回退配置（如 `{"small-model": ["claude-opus"]}`）会覆盖默认回退。

### 欧盟区域过滤（调用前检查）

**在发起调用之前**，通过 **`enable_pre_call_checks: true`** 检查调用是否在模型上下文窗口之内。

为部署设置 'region_name'。

**注意**：LiteLLM 能根据你的 litellm 参数自动推断 Vertex AI、Bedrock 和 IBM WatsonxAI 的 region_name。Azure 则需设置 `litellm.enable_preview = True`。

**1. 设置配置**

```yaml keep-model-ids
router_settings:
  enable_pre_call_checks: true # 1. Enable pre-call checks

model_list:
- model_name: {{openai_small}}
  litellm_params:
    model: azure/chatgpt-v-2
    api_base: os.environ/AZURE_API_BASE
    api_key: os.environ/AZURE_API_KEY
    api_version: "2023-07-01-preview"
    region_name: "eu" # 👈 SET EU-REGION

- model_name: {{openai_small}}
  litellm_params:
    model: {{openai_small}}
    api_key: os.environ/OPENAI_API_KEY

- model_name: {{gemini_flash}}
  litellm_params:
    model: vertex_ai/{{gemini_flash}}
    vertex_project: adroit-crow-1234
    vertex_location: us-east1 # 👈 AUTOMATICALLY INFERS 'region_name'
```

**2. 启动代理**

```bash
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

**3. 测试一下**

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.with_raw_response.create(
    model="{{openai_small}}",
    messages = [{"role": "user", "content": "Who was Alexander?"}]
)

print(response)

print(response.headers.get('x-litellm-model-api-base'))
```

### 为通配模型设置回退

可以在配置文件中为通配模型（如 `azure/*`）设置回退。

1. 设置配置
```yaml
model_list:
  - model_name: "{{openai_large}}"
    litellm_params:
      model: "openai/{{openai_large}}"
      api_key: os.environ/OPENAI_API_KEY
  - model_name: "azure/*"
    litellm_params:
      model: "azure/*"
      api_key: os.environ/AZURE_API_KEY
      api_base: os.environ/AZURE_API_BASE

litellm_settings:
  fallbacks: [{"{{openai_large}}": ["azure/{{openai_large}}"]}]
```

2. 启动代理
```bash
litellm --config /path/to/config.yaml
```

3. 在主部署不可用时进行测试。

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "{{openai_large}}",
    "messages": [
      {
        "role": "user",
        "content": [    
          {
            "type": "text",
            "text": "what color is red"
          }
        ]
      }
    ],
    "max_tokens": 300
}'
```

#### 裸模型名的提供商前缀回退键

像 `{{anthropic}}` 这样的裸模型名请求（Claude Code 发出的就是这种形式）会由 `anthropic/*` 部署服务，回退查找时会把请求模型与按该通配写法书写的键（`anthropic/{{anthropic}}`）相匹配。LiteLLM 推断提供商的方式与路由一致，且只有当某个回退键以 `/<model name>` 结尾时才会尝试这种匹配，因此解析不出提供商的别名仍会落到 `*`。优先级为：精确键最先，其次是同义键（裸名的 `<provider>/<model>` 写法，或带前缀名的裸写法），最后是 `*`；`fallbacks`、`context_window_fallbacks` 与 `content_policy_fallbacks` 走的是同一套查找逻辑。匹配到的链是终态的：一旦选中 `anthropic/{{anthropic}}` 这条链，其目标全部失败后不会再尝试 `*`，所以如果 `*` 的目标也应执行，就把它们列在这条链的末尾。该功能在 [PR #43062](https://github.com/BerriAI/litellm/pull/43062) 中引入，即将随下一个 release candidate 发布

```yaml
model_list:
  - model_name: "anthropic/*"
    litellm_params:
      model: "anthropic/*"
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: "openai/{{openai_large}}"
    litellm_params:
      model: "openai/{{openai_large}}"
      api_key: os.environ/OPENAI_API_KEY
  - model_name: "{{openai_small}}"
    litellm_params:
      model: "openai/{{openai_small}}"
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  fallbacks:
    - {"anthropic/{{anthropic}}": ["openai/{{openai_large}}", "{{openai_small}}"]}
    - {"*": ["{{openai_small}}"]}
```

发往 `{{anthropic}}` 的请求在 `anthropic/*` 上失败后，会在 `openai/{{openai_large}}` 上重试，再尝试 `{{openai_small}}`；而其他没有专属键的裸模型名请求则直接落到 `*`

### 回退时强制执行密钥的模型访问权限

默认情况下，`router_settings` 中配置的回退会对每个请求生效，即使发起调用的密钥本无权直接调用回退模型。一个仅限 `gpt-5.6` 访问组的密钥，只要 `gpt-5.6` 失败且其回退目标是 `{{anthropic}}`，就仍能从 `{{anthropic}}` 拿到响应。

设置 `general_settings.enforce_fallback_model_access: true` 后，在尝试每个回退目标之前，都会对该目标执行与密钥、团队和项目相同的模型访问检查。调用方无权使用的目标会被跳过；如果不再有任何有权限的目标，调用方会拿到主模型自身的错误。有权调用回退模型的密钥仍照常回退，且该检查覆盖 `fallbacks`、`context_window_fallbacks`、`content_policy_fallbacks` 和 `default_fallbacks`。

```yaml keep-model-ids
model_list:
  - model_name: gpt-5.6
    litellm_params:
      model: openai/gpt-5.6
      api_key: os.environ/OPENAI_API_KEY
    model_info:
      access_groups: ["openai-only"]
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  fallbacks:
    - gpt-5.6: ["{{anthropic}}"]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  enforce_fallback_model_access: true
```

以 `"models": ["openai-only"]` 创建的密钥可以调用 `gpt-5.6`，但不能调用 `{{anthropic}}`。开启该开关后，该密钥发出的失败 `gpt-5.6` 请求会返回 OpenAI 的错误，而不是 `{{anthropic}}` 的补全，响应中也不带 `x-litellm-attempted-fallbacks` 头。以 `"models": ["openai-only", "{{anthropic}}"]` 创建的密钥则仍会回退。

不携带虚拟密钥（virtual key）的请求（例如代理自身的健康检查）不受任何限制。如果访问查询本身失败，回退会被跳过，而不是被放行。

### 回退时强制执行预算

预算只在请求通过身份验证时，针对调用方请求的那个模型检查一次，而回退目标是之后才选定的，因此这一次检查本身看不到实际计费的模型。这在主模型定价为零时影响最大：零成本模型完全不受预算检查约束，如果没有第二次检查，发往它的请求会被放行，回退到付费模型后全额计费，且不受任何上限约束。

代理会在尝试每个回退目标之前，重新核对调用密钥和用户的预算，因此这一行为无需任何配置。超出预算的目标会被跳过；如果不再有预算允许的目标，调用方会拿到主模型自身的错误。主模型尝试本身永远不会被拦截，所以零成本模型在达到上限时仍能继续使用，零成本的回退目标也总是被允许。该检查覆盖 `fallbacks`、`context_window_fallbacks`、`content_policy_fallbacks` 和 `default_fallbacks`。

这项回退检查覆盖密钥的整体 `max_budget`、覆盖该密钥的用户整体 `max_budget`，以及团队成员的按模型上限，还包括组织、项目和标签的按模型上限 <SinceVersion v="1.114.0-rc.1" />。它不会重新检查团队或团队成员的整体预算、终端用户/组织/全局预算、普通的密钥/用户/团队 `model_max_budget`，也不会检查密钥的滚动 `budget_limits`。它读取花费时并不预留额度，因此并发回退可能突破上限。不要把原始模型别名的预算当作跨所有回退组统一执行的上限；参见[别名报告与预算](./cost_tracking.md#%E8%BF%BD%E8%B8%AA%E5%85%AC%E5%BC%80%E6%A8%A1%E5%9E%8B%E5%88%AB%E5%90%8D)。

```yaml keep-model-ids
model_list:
  - model_name: free-model
    litellm_params:
      model: ollama/llama2
      api_base: http://localhost:11434
      input_cost_per_token: 0
      output_cost_per_token: 0
    model_info:
      input_cost_per_token: 0
      output_cost_per_token: 0
  - model_name: {{anthropic}}
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  fallbacks:
    - free-model: ["{{anthropic}}"]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

花费已超出 `max_budget` 的用户仍然可以调用 `free-model` 且分文不付。一旦 `free-model` 失败，该用户会拿到 `free-model` 的错误，而不是计费的 `{{anthropic}}` 补全，响应中也不带 `x-litellm-attempted-fallbacks` 头。预算未超的用户则照常回退到 `{{anthropic}}`。

要关闭这一行为、让回退无视调用方预算照常执行，请设置 `enforce_fallback_budget: false`：

```yaml
general_settings:
  enforce_fallback_budget: false
```

除非设置了 `general_settings.apply_user_budget_to_team_keys`，否则团队密钥不会继承密钥所有者的个人 `max_budget`，这与个人预算在其他场景下的执行方式一致。不携带虚拟密钥的请求（例如代理自身的健康检查）不受任何限制。如果花费查询本身失败，回退会被跳过，而不是被放行。

### 禁用回退（按请求/按密钥）


<Tabs>

<TabItem value="request" label="按请求">

在请求体中设置 `disable_fallbacks: true`，即可按请求禁用回退。

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "messages": [
        {
            "role": "user",
            "content": "List 5 important events in the XIX century"
        }
    ],
    "model": "{{openai_small}}",
    "disable_fallbacks": true
}'
```

</TabItem>

<TabItem value="key" label="按密钥">

在密钥元数据中设置 `disable_fallbacks: true`，即可按密钥禁用回退。

```bash
curl -L -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "metadata": {
        "disable_fallbacks": true
    }
}'
```

</TabItem>
</Tabs>

这两种方式都会覆盖代理本应为该请求执行的所有回退，流中回退也不例外：在 `/chat/completions`、`/v1/messages` 或 `/v1/responses` 上，若所选部署的流在首个分块之前就失败，请求会返回该部署自身的错误，而不是某个回退部署的响应
