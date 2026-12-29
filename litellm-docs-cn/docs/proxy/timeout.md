import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 超时

在路由器（Router）中设置的超时作用于整个调用的全程，同时也会向下传递到 completion() 调用这一层。

### 全局超时

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router 

model_list = [{...}]

router = Router(model_list=model_list, 
                timeout=30) # raise timeout error if call takes > 30s 

print(response)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
router_settings:
    timeout: 30 # sets a 30s timeout for the entire call
```

**启动代理**

```shell
$ litellm --config /path/to/config.yaml
```

</TabItem>
</Tabs>

在既没有路由器超时也没有部署超时的情况下，`litellm_settings.request_timeout`（或环境变量 `REQUEST_TIMEOUT`）会作为代理级默认值。它同样适用于原生 `/v1/responses` 和 `/v1/messages` 流，在那里限制每一次等待下一个分块的时间。因此，停滞的上游会让流以错误结束，而不是一直挂起。完整的优先级顺序参见[透传路由上的请求超时](./pass_through#%E8%AF%B7%E6%B1%82%E8%B6%85%E6%97%B6)。

### 按模型自定义超时与流式超时

对每个模型，可以在 `litellm_params` 下设置 `timeout` 和 `stream_timeout`：

- **`timeout`** → *完整响应*的最长等待时间。  
  用它来限制长时间运行的补全。

- **`stream_timeout`** 是等待流式响应每个分块的最长时间（包括第一个分块）。要限制到首个模型输出的时间，参见[流式的首个输出时间](https://docs.litellm.ai/docs/proxy/timeout#time-to-first-output-on-streams)。  
  用它来中止"挂起"的提供商（例如 Bedrock 启动缓慢），并换用另一个模型重试。

有些请求根本无法由提供商流式返回（例如在缺乏原生结构化输出（structured output）的 Bedrock 模型上使用 `json_schema` 响应格式）。此时 LiteLLM 会发起一次非流式调用，等响应完成后分块发回（因此在完整响应写好之前不会返回任何分块）。这类请求取 `timeout` 和 `stream_timeout` 中较长的一个，因此较短的 `stream_timeout`（它只用于流停滞的场景）不会终止缓慢的结构化响应。

如果通过 SDK 直接调用 `litellm.completion()`、`litellm.acompletion()` 或 `litellm.aresponses()` 而不经过路由器，同样的规则也适用。在 `timeout` 旁边传入 `stream_timeout` 后，真正的流受 `stream_timeout` 约束，非流式调用受 `timeout` 约束，伪流则取两者中较长的一个。早期版本的 SDK 会在直接调用时忽略 `stream_timeout`，因此现在你在那里设置的较短值，会把发送一个分块耗时超过它的真实流直接掐断。

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router 
import asyncio

model_list = [{
    "model_name": "{{openai_small}}",
    "litellm_params": {
        "model": "azure/chatgpt-v-2",
        "api_key": os.getenv("AZURE_API_KEY"),
        "api_version": os.getenv("AZURE_API_VERSION"),
        "api_base": os.getenv("AZURE_API_BASE"),
        "timeout": 300, # sets a 5 minute timeout
        "stream_timeout": 30, # sets a 30s timeout for streaming calls
    }
}]

# init router
router = Router(model_list=model_list, routing_strategy="least-busy")
async def router_acompletion():
    response = await router.acompletion(
        model="{{openai_small}}", 
        messages=[{"role": "user", "content": "Hey, how's it going?"}]
    )
    print(response)
    return response

asyncio.run(router_acompletion())
```

</TabItem>
<TabItem value="proxy" label="PROXY">

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: azure/gpt-turbo-small-eu
      api_base: https://my-endpoint-europe-berri-992.openai.azure.com/
      api_key: <your-key>
      timeout: 0.1                      # timeout in (seconds)
      stream_timeout: 0.01              # timeout for stream requests (seconds)
      max_retries: 5
  - model_name: {{openai_small}}
    litellm_params:
      model: azure/gpt-turbo-small-ca
      api_base: https://my-endpoint-canada-berri992.openai.azure.com/
      api_key: 
      timeout: 0.1                      # timeout in (seconds)
      stream_timeout: 0.01              # timeout for stream requests (seconds)
      max_retries: 5

```


**启动代理**

```shell
$ litellm --config /path/to/config.yaml
```


</TabItem>
</Tabs>

:::note

等待提供商应答而超时的创建请求在任何情况下都不会被重发（无论 LiteLLM 的 `num_retries` 或 `max_retries` 怎么设置），因为提供商可能已经收到它。这适用于文件上传和批处理创建 <SinceVersion v="1.113.0" />，以及视频和容器创建 <SinceVersion v="1.116.0" />（最早出现在 `v1.116.0-rc.1`）。连接超时仍会重试，因为请求实际上从未到达提供商。当然，如果你自己的客户端超时比代理的更短，它仍然可以重发创建请求。参见[超时的创建请求只发送一次](./reliability.md#超时的创建请求只发送一次)。

:::

### 按服务层级的超时

一份部署可以针对请求特定 `service_tier` 的调用单独设置超时。OpenAI 的 `flex` 层级比默认层级慢，按常规流量设定大小的 `timeout` 会过早掐断 flex 请求。在 `litellm_params` 下以层级名称为键设置 `timeout_by_service_tier` 和 `stream_timeout_by_service_tier`：

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/gpt-5.1
      api_key: os.environ/OPENAI_API_KEY
      timeout: 610
      stream_timeout: 610
      timeout_by_service_tier:
        flex: 900
      stream_timeout_by_service_tier:
        flex: 900
```

请求体里带有 `"service_tier": "flex"` 的请求，在 `/v1/chat/completions`、`/v1/responses` 以及所有接受 `service_tier` 的路由上最多可以等待 900 秒。不带 `service_tier` 的请求（或层级在映射表中没有条目的请求）仍使用部署的 `timeout` 和 `stream_timeout`，因此添加这些映射对现有流量没有任何影响。

每次尝试时，LiteLLM 会取第一个已设置的值：随请求发送的超时（`timeout` 参数或 `x-litellm-timeout` 头），然后是该请求层级对应的 `timeout_by_service_tier`，再是部署的 `timeout`，最后是上文所述的路由器和全局默认值。流式请求按同样的顺序使用 `stream_timeout_by_service_tier` 和 `stream_timeout`；只出现在 `timeout_by_service_tier` 中的层级，其流式请求仍使用部署的 `stream_timeout`。取值必须是秒数（提供其他内容时代理甚至无法启动）。层级名称不会对照提供商做校验，因此拼错的键只是不匹配而已。

### 流式的首个输出时间

<SinceVersion v="1.114.0" />

`stream_timeout` 限制的是流中每一片的等待时间，因此持续发送保活心跳（keepalive ping）或空事件的提供商即使始终不给答案，也不会触发它。一个隐藏推理内容的推理模型可以就这样让流保持打开数分钟，回退永远不会被调用。改在部署上设置 `stream_ttft_timeout`，来限制首个模型输出的时间：

```yaml
model_list:
  - model_name: claude-thinker
    litellm_params:
      model: anthropic/claude-sonnet-5-5
      api_key: os.environ/ANTHROPIC_API_KEY
      stream_ttft_timeout: 10 # seconds until the first text, tool call or visible thinking
  - model_name: claude-quick
    litellm_params:
      model: anthropic/claude-haiku-5-5
      api_key: os.environ/ANTHROPIC_API_KEY

router_settings:
  fallbacks:
    - claude-thinker: ["claude-quick"]
```

```shell
curl -N http://localhost:4000/v1/messages \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "claude-thinker", "max_tokens": 32000, "stream": true, "messages": [{"role": "user", "content": "Plan a three-day trip to Rome"}]}'
```

如果 `claude-thinker` 在 10 秒内既没有输出文本、工具调用，也没有可见思考，LiteLLM 会直接中止该次尝试，改从 `claude-quick` 流式获取响应。

计时器随尝试一同启动，因此也包含 LiteLLM 自身的准备时间（例如获取 Vertex 或 Bedrock 凭证），外加提供商返回响应头所需的时间。计时在首个模型输出处停止（所以不会在流中途掐断长回答）。由提供商自行执行的工具调用（例如 Anthropic 网页搜索）视为输出，因此缓慢的搜索不会触发它。心跳、保活帧、开头的空分块、空的 `/v1/responses` 条目通告以及任何隐藏的推理条目都不算输出。未命中会抛出 `litellm.Timeout`（408），走正常的重试和回退流程，且每次重试都会启动自己的计时器。在 `num_retries: 2` 下，一个停滞的部署因此最多可能消耗截止时限的 3 倍时间才触发回退。对那种 LiteLLM 通过一次普通调用再回放响应来实现流式的部署（例如设置了 `fake_stream: true` 的部署），在完整响应就绪之前不会输出任何内容，因此其截止时限会覆盖整个回答。该设置适用于经路由器和代理的异步流，作用于 `/v1/chat/completions`、`/v1/messages` 和 `/v1/responses`，并且 LiteLLM 永远不会把它发送给提供商。

请求可以在请求体中自带 `"stream_ttft_timeout": <seconds>`。只有正数才能替换部署的值。如果部署的值不是正的秒数（例如 `"10s"`），其流将没有截止时限，且 LiteLLM 会就此记录一次警告。在代理上，部署自身值的未命中会计入该部署的冷却（如同其 `timeout` 未命中一样），而请求所设值的未命中不会。每一次未命中也会触发代理对该次尝试的失败日志记录，因此会出现在你的日志回调里，也会以 `litellm_deployment_failure_responses` 出现在 Prometheus 中。

### 为空闲流式连接发送保活心跳

`timeout` 和 `stream_timeout` 限制的是请求允许运行多久。还有另一个问题：代理前面的负载均衡器和反向代理常常会关闭看起来空闲的连接，即使客户端实际上仍在等待响应。对于首个 token 之前有很长静默间隙的模型（例如扩展思考或自适应思考模型）以及其他慢速提供商，流式请求很容易在任何内容返回之前就撞上这些空闲连接超时。

在部署的 `litellm_params` 下设置 `keepalive_seconds`，让连接在这些间隙中保持存活。如果流静默超过 `keepalive_seconds`，代理会通过该连接下发一个 SSE 注释帧（`: ping`），并每隔 `keepalive_seconds` 重复一次，直到流真正恢复。注释帧是 SSE 规范的一部分，客户端和中间代理都应直接忽略它们，因此完全不会影响你的应用看到的内容。但它们确实会影响失败的呈现方式。一旦发出过心跳，响应就已以 200 状态开始，此时发生的错误会以 SSE 帧而非 HTTP 错误状态码出现。每条路由发送的帧参见[流式错误](/docs/proxy/error_reference#%E6%B5%81%E5%BC%8F%E9%94%99%E8%AF%AF)。

```yaml
model_list:
  - model_name: claude-opus
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY
      keepalive_seconds: 15
```

```shell
curl http://0.0.0.0:4000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "claude-opus",
    "messages": [{"role": "user", "content": "Think step by step about..."}],
    "stream": true
  }'
```

`keepalive_seconds` 默认仅限运维人员设置。客户端在请求级设置的 `keepalive_seconds` 不生效，除非部署同时设置 `allow_client_keepalive_override: true`；否则任何客户端都能随意启用心跳，让看起来空闲的流无限期地越过负载均衡器的超时继续存活，从而把一个 `max_parallel_requests` 槽位占用得比应有的时间更久。

```yaml
model_list:
  - model_name: claude-opus
    litellm_params:
      model: anthropic/{{anthropic_large}}
      api_key: os.environ/ANTHROPIC_API_KEY
      keepalive_seconds: 15
      allow_client_keepalive_override: true
```

允许覆盖后，请求可以修改部署的默认值，包括用显式 `0` 将其关闭：

```shell
curl http://0.0.0.0:4000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "claude-opus",
    "messages": [{"role": "user", "content": "Think step by step about..."}],
    "stream": true,
    "keepalive_seconds": 1
  }'
```

如果未设置 `allow_client_keepalive_override`，同一个请求体会被静默忽略，改用部署自身配置的值。部署级 `keepalive_seconds: 0` 是硬关闭，优先于一切，包括授予的覆盖权限（无论怎样，请求都无法重新启用它）。实际生效值会被钳制在 1-300 秒范围内。

对设置自定义请求头比添加请求体字段更容易的客户端，`keepalive_seconds` 也可以通过 `x-litellm-keepalive-seconds` 头来设置，而不必使用请求体字段：

```shell
curl http://0.0.0.0:4000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'x-litellm-keepalive-seconds: 1' \
  -d '{
    "model": "claude-opus",
    "messages": [{"role": "user", "content": "Think step by step about..."}],
    "stream": true
  }'
```

该请求头与请求体字段走同一个 `allow_client_keepalive_override` 门控，因此对两者都未启用的部署没有任何影响。

#### 代理级默认值

`keepalive_seconds` 是按部署设置的。要把同一个间隔应用到所有部署和所有透传路由，请在 `litellm_settings` 下设置 `sse_keepalive_ping_interval_seconds`：

```yaml
litellm_settings:
  sse_keepalive_ping_interval_seconds: 15
```

部署自身的 `keepalive_seconds` 在该部署上仍然优先，部署级 `0` 也仍然是硬关闭。全局值只在没有更具体取值的地方生效。

有一个上游尚未回复阶段的注意事项（此时还没有任何部署实际处理请求）：只有当该模型名下的每份部署取值都相同时，才会使用按部署的值。如果取值不同，则先用全局值，直到确定实际服务的部署，此后在流的剩余部分改用该部署自己的值。

#### 上游完全未响应前的静默期

有些提供商要到第一个 token 出现才发送响应头，因此在这些场景下，模型的整个思考时间过去之后，代理才有东西可以发回。`sse_keepalive_ping_interval_seconds` 同样覆盖这个窗口：如果一个间隔内上游调用还没有返回，代理就会打开 SSE 响应并开始发送 `: ping` 注释；等真实响应到来时，再在同一连接上回放它。

这么早打开响应会带来两件事，二者都是该功能在你设置间隔之前保持关闭的原因：

- 状态行会在结果未知时就被提交。首个心跳之后失败的请求会以 `200` 之下的 SSE 错误帧到达，而不是 HTTP 错误状态码。你的回调的错误转换逻辑仍会应用到该帧上。
- LiteLLM 的 `x-litellm-*` 响应头此时还未知，因此发送过心跳的流上没有这些头


### 上游连接 keep-alive 超时

`AIOHTTP_KEEPALIVE_TIMEOUT`（默认 `15` 秒）是 LiteLLM 在整个代理范围内，与上游 LLM 提供商之间保持空闲池化 TCP 连接打开的时长。如果某个提供商或自托管网关比其他提供商更激进地关闭空闲连接，调低该全局变量会让其他所有提供商付出过多 TCP 和 TLS 握手的代价，而调高它又可能在更激进的上游那里造成陈旧连接错误。

<SinceVersion v="1.115.0" /> 在部署的 `litellm_params` 下设置 `keepalive_timeout`，仅为该部署覆盖上游空闲 keep-alive 超时。没有 `keepalive_timeout` 的部署继续使用 `AIOHTTP_KEEPALIVE_TIMEOUT`。该设置管理的是到上游提供商的出站连接池，与 `keepalive_seconds` 不同——后者是在流式静默间隙向客户端下发 SSE `: ping` 注释。

```yaml
model_list:
  - model_name: self-hosted-vllm
    litellm_params:
      model: hosted_vllm/meta-llama/Llama-3.3-70B-Instruct
      api_base: http://vllm-gateway.internal:8000/v1
      api_key: os.environ/VLLM_API_KEY
      keepalive_timeout: 5
  - model_name: openai-default
    litellm_params:
      model: openai/{{openai_large}}
      api_key: os.environ/OPENAI_API_KEY
```

`keepalive_timeout` 接受任何非负秒数（例如 `5`，或用 `0` 为该部署禁用空闲连接复用）。它仅限运维人员设置；API 调用方在请求级发送的 `keepalive_timeout` 值会被剥离并忽略。在代理上，LiteLLM 会按生效的超时值维护各自独立的共享 `aiohttp` 连接池；当 `DISABLE_AIOHTTP_TRANSPORT=True` 或启用 `http2` 时，也会把 `keepalive_expiry` 传递给原生 `httpx` 客户端（包括 OpenAI 和 Azure 的异步客户端）。

也可以在管理界面（Admin UI）中设置或清除 `keepalive_timeout`：进入 **Models + Endpoints**，选中模型，点击 **Edit Settings**，更新 **Keep-Alive Timeout (seconds)**。清空该字段会移除覆盖，部署回退到 `AIOHTTP_KEEPALIVE_TIMEOUT`。

### 按请求动态设置超时

LiteLLM 支持按请求设置 `timeout`

**示例用法**
<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import Router 

model_list = [{...}]
router = Router(model_list=model_list)

response = router.completion(
    model="{{openai_small}}", 
    messages=[{"role": "user", "content": "what color is red"}],
    timeout=1
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

<Tabs>
<TabItem value="Curl" label="Curl Request">

```shell
curl --location 'http://0.0.0.0:4000/chat/completions' \
     --header 'Content-Type: application/json' \
     --data-raw '{
        "model": "{{openai_small}}",
        "messages": [
            {"role": "user", "content": "what color is red"}
        ],
        "timeout": 1
     }'
```
</TabItem>
<TabItem value="openai" label="OpenAI v1.0.0+">

```python
import openai


client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

response = client.chat.completions.create(
    model="{{openai_small}}",
    messages=[
        {"role": "user", "content": "what color is red"}
    ],
    extra_body={"timeout": 1} # KEY CHANGE
)

print(response)
```
</TabItem>
</Tabs>

</TabItem>
</Tabs>


## 测试超时处理

要测试你的重试/回退逻辑能否处理超时，可以在测试时设置 `mock_timeout=True`。

目前仅在 `/chat/completions` 和 `/completions` 端点上受支持。如果需要用于其他端点，请[告诉我们](https://github.com/BerriAI/litellm/issues)。

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
    -H 'Content-Type: application/json' \
    -H "Authorization: Bearer $LITELLM_API_KEY" \
    --data-raw '{
        "model": "gemini/{{gemini_flash}}",
        "messages": [
        {"role": "user", "content": "hi my email is bob@example.com"}
        ],
        "mock_timeout": true # KEY CHANGE
    }'
```
