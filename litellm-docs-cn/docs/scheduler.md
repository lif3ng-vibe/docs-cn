import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# [BETA] 请求优先级

:::info 

Beta 功能，仅供测试使用。

[帮我们改进此功能](https://github.com/BerriAI/litellm/issues)
:::

在高流量场景下为 LLM API 请求排定优先级。

- 将请求加入优先级队列
- 轮询队列，检查请求能否发出。返回 'True' 的情况：
    * 存在健康的部署（deployment）
    * 或请求已位于队首
- Priority：数字越小，优先级越高：
    * 例如 `priority=0` 优于 `priority=2000`

支持的 Router 端点：
- `acompletion`（Proxy 上对应 `/v1/chat/completions`）
- `atext_completion`（Proxy 上对应 `/v1/completions`）


## 快速上手

```python
from litellm import Router

router = Router(
    model_list=[
        {
            "model_name": "{{openai_small}}",
            "litellm_params": {
                "model": "{{openai_small}}",
                "mock_response": "Hello world this is Macintosh!", # fakes the LLM API call
                "rpm": 1,
            },
        },
    ],
    timeout=2, # timeout request if takes > 2s
    routing_strategy="simple-shuffle", # recommended for best performance
    polling_interval=0.03 # poll queue every 3ms if no healthy deployments
)

try:
    _response = await router.acompletion( # 👈 ADDS TO QUEUE + POLLS + MAKES CALL
        model="{{openai_small}}",
        messages=[{"role": "user", "content": "Hey!"}],
        priority=0, # 👈 LOWER IS BETTER
    )
except Exception as e:
    print("didn't make request")
```

## LiteLLM Proxy

要在 LiteLLM Proxy 上为请求排定优先级，在请求中加上 `priority` 参数即可。

<Tabs>
<TabItem value="curl" label="curl">

```curl 
curl -X POST 'http://localhost:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "{{openai_small}}-fake-model",
    "messages": [
        {
        "role": "user",
        "content": "what is the meaning of the universe? 1234"
        }],
    "priority": 0 👈 SET VALUE HERE
}'
```

</TabItem>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.chat.completions.create(
    model="{{openai_small}}",
    messages = [
        {
            "role": "user",
            "content": "this is a test request, write a short poem"
        }
    ],
    extra_body={ 
        "priority": 0 # 👈 SET VALUE HERE
    }
)

print(response)
```

</TabItem>
</Tabs>

### Priority 请求头

把 `x-litellm-priority` 请求头设为一个整数，即可设置调度器请求队列的优先级，适合那些加请求头比加请求体字段更方便的客户端。数值越小，优先级越高。该请求头会覆盖请求体中的 `priority`；如果它的值不是整数，会得到与请求体 `priority` 非法时相同的 400 错误。空请求头视同未设置。开启 `drop_params` 时，非整数的请求头值会被忽略，改用请求体 `priority` 或 `default_priority`。 <SinceVersion v="1.109.0" />

代理在 chat completions 与 text completions 路由上读取该请求头，例如 `/v1/chat/completions`、`/v1/completions` 以及 Azure 风格的 `/openai/deployments/{model}/chat/completions`，前提是请求由 router 处理。它也会在 `/queue/chat/completions` 上读取。其他路由——如 `/v1/responses`、`/v1/messages`、`/v1/embeddings` 与 `/cursor/chat/completions`——会忽略该请求头；以 `litellm --model` 启动且不带配置文件的代理同样忽略。

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl -X POST 'http://localhost:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'x-litellm-priority: 0' \
-d '{
    "model": "{{openai_small}}",
    "messages": [
        {
        "role": "user",
        "content": "what is the meaning of the universe?"
        }],
    "priority": 5
}'
```

</TabItem>
<TabItem value="openai-sdk" label="OpenAI SDK">

```python
import openai

client = openai.OpenAI(
    api_key="anything",
    base_url="http://localhost:4000/v1"
)

response = client.chat.completions.create(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Write a short poem"}],
    extra_headers={"x-litellm-priority": "0"},
)

print(response)
```

</TabItem>
</Tabs>

响应中也可以携带名为 `x-litellm-priority` 的请求头。在 `/queue/chat/completions` 上，它承载请求入队时使用的优先级。开启动态限流器后，每个非流式响应（包括 429）都会携带该密钥的优先级档位，例如 `premium` 或 `default`。该档位来自密钥元数据中的 `priority`，与这里的调度器队列优先级是两回事，不要把它当作请求头发回来。

## 进阶：Redis 缓存

借助 Redis 缓存，可以让请求优先级机制在多个 LiteLLM 实例之间生效。

### SDK 
```python
from litellm import Router

router = Router(
    model_list=[
        {
            "model_name": "{{openai_small}}",
            "litellm_params": {
                "model": "{{openai_small}}",
                "mock_response": "Hello world this is Macintosh!", # fakes the LLM API call
                "rpm": 1,
            },
        },
    ],
    ### REDIS PARAMS ###
    redis_host=os.environ["REDIS_HOST"], 
    redis_password=os.environ["REDIS_PASSWORD"], 
    redis_port=os.environ["REDIS_PORT"], 
)

try:
    _response = await router.acompletion( # 👈 ADDS TO QUEUE + POLLS + MAKES CALL
        model="{{openai_small}}",
        messages=[{"role": "user", "content": "Hey!"}],
        priority=0, # 👈 LOWER IS BETTER
    )
except Exception as e:
    print("didn't make request")
```

### PROXY 

```yaml
model_list:
    - model_name: {{openai_small}}-fake-model
      litellm_params:
        model: {{openai_small}}
        mock_response: "hello world!" 
        api_key: my-good-key

litellm_settings:
    request_timeout: 600 # 👈 Will keep retrying until timeout occurs

router_settings:
    redis_host: os.environ/REDIS_HOST
    redis_password: os.environ/REDIS_PASSWORD
    redis_port: os.environ/REDIS_PORT
```

```bash
$ litellm --config /path/to/config.yaml 

# RUNNING on http://0.0.0.0:4000s
```

```bash
curl -X POST 'http://localhost:4000/queue/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-D '{
    "model": "{{openai_small}}-fake-model",
    "messages": [
        {
        "role": "user",
        "content": "what is the meaning of the universe? 1234"
        }],
    "priority": 0 👈 SET VALUE HERE
}'
```
