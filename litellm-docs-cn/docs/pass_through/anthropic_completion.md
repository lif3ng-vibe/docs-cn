import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Anthropic 透传

面向 Anthropic 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ✅ | 支持 `/messages`、`/v1/messages/batches` 端点上的所有模型 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ✅ | Prometheus 的 `end_user` 标签默认关闭；通过 `litellm.enable_end_user_cost_tracking_prometheus_only` 开启|
| 流式 | ✅ | |

只需把 `https://api.anthropic.com` 替换为 `LITELLM_PROXY_BASE_URL/anthropic`

#### **用法示例**


<Tabs>
<TabItem value="curl" label="curl">

```bash
curl --request POST \
  --url http://0.0.0.0:4000/anthropic/v1/messages \
  --header 'accept: application/json' \
  --header 'content-type: application/json' \
  --header "Authorization: bearer sk-anything" \
  --data '{
        "model": "{{anthropic}}",
        "max_tokens": 1024,
        "messages": [
            {"role": "user", "content": "Hello, world"}
        ]
    }'
```

</TabItem>
<TabItem value="python" label="Anthropic Python SDK">

```python
from anthropic import Anthropic

# Initialize client with proxy base URL
client = Anthropic(
    base_url="http://0.0.0.0:4000/anthropic", # <proxy-base-url>/anthropic
    api_key="sk-anything" # proxy virtual key
)

# Make a completion request
response = client.messages.create(
    model="{{anthropic}}",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Hello, world"}
    ]
)

print(response)
```

</TabItem>
</Tabs>

支持**全部** Anthropic 端点（包括流式）。

[**查看所有 Anthropic 端点**](https://docs.anthropic.com/en/api/messages)

## 快速上手

我们来调用 Anthropic 的 [`/messages` 端点](https://docs.anthropic.com/en/api/messages)

1. 把 Anthropic API 密钥加入你的环境 

```bash
export ANTHROPIC_API_KEY=""
```

2. 启动 LiteLLM 代理 

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

我们来调用 Anthropic 的 /messages 端点

```bash
curl http://0.0.0.0:4000/anthropic/v1/messages \
     --header "x-api-key: $LITELLM_API_KEY" \
     --header "anthropic-version: 2023-06-01" \
     --header "content-type: application/json" \
     --data \
    '{
        "model": "{{anthropic}}",
        "max_tokens": 1024,
        "messages": [
            {"role": "user", "content": "Hello, world"}
        ]
    }'
```


## 示例

`http://0.0.0.0:4000/anthropic` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

关键改动： 

| **原始端点**                                           | **替换为**                        |
|------------------------------------------------------|-----------------------------------|
| `https://api.anthropic.com`          | `http://0.0.0.0:4000/anthropic`（LITELLM_PROXY_BASE_URL="`http://0.0.0.0:4000`"）      |
| `bearer $ANTHROPIC_API_KEY`                                 | `bearer anything`（若代理上已配置虚拟密钥，请使用 `bearer LITELLM_VIRTUAL_KEY`）                    |
    

### **示例 1：messages 端点**

#### LiteLLM 代理调用 

```bash
curl --request POST \
  --url http://0.0.0.0:4000/anthropic/v1/messages \
  --header "x-api-key: $LITELLM_API_KEY" \
    --header "anthropic-version: 2023-06-01" \
    --header "content-type: application/json" \
  --data '{
    "model": "{{anthropic}}",
    "max_tokens": 1024,
    "messages": [
        {"role": "user", "content": "Hello, world"}
    ]
  }'
```

#### 直接调用 Anthropic API 

```bash
curl https://api.anthropic.com/v1/messages \
     --header "x-api-key: $ANTHROPIC_API_KEY" \
     --header "anthropic-version: 2023-06-01" \
     --header "content-type: application/json" \
     --data \
    '{
        "model": "{{anthropic}}",
        "max_tokens": 1024,
        "messages": [
            {"role": "user", "content": "Hello, world"}
        ]
    }'
```

### **示例 2：Token 计数 API** {#example-2-token-counting-api}

#### LiteLLM 代理调用 

```bash
curl --request POST \
    --url http://0.0.0.0:4000/anthropic/v1/messages/count_tokens \
    --header "x-api-key: $LITELLM_API_KEY" \
    --header "anthropic-version: 2023-06-01" \
    --header "anthropic-beta: token-counting-2024-11-01" \
    --header "content-type: application/json" \
    --data \
    '{
        "model": "{{anthropic}}",
        "messages": [
            {"role": "user", "content": "Hello, world"}
        ]
    }'
```

#### 直接调用 Anthropic API 

```bash
curl https://api.anthropic.com/v1/messages/count_tokens \
     --header "x-api-key: $ANTHROPIC_API_KEY" \
     --header "anthropic-version: 2023-06-01" \
     --header "anthropic-beta: token-counting-2024-11-01" \
     --header "content-type: application/json" \
     --data \
'{
    "model": "{{anthropic}}",
    "messages": [
        {"role": "user", "content": "Hello, world"}
    ]
}'
```

### **示例 3：批量消息**


#### LiteLLM 代理调用 

```bash
curl --request POST \
    --url http://0.0.0.0:4000/anthropic/v1/messages/batches \
    --header "x-api-key: $LITELLM_API_KEY" \
    --header "anthropic-version: 2023-06-01" \
    --header "anthropic-beta: message-batches-2024-09-24" \
    --header "content-type: application/json" \
    --data \
'{
    "requests": [
        {
            "custom_id": "my-first-request",
            "params": {
                "model": "{{anthropic}}",
                "max_tokens": 1024,
                "messages": [
                    {"role": "user", "content": "Hello, world"}
                ]
            }
        },
        {
            "custom_id": "my-second-request",
            "params": {
                "model": "{{anthropic}}",
                "max_tokens": 1024,
                "messages": [
                    {"role": "user", "content": "Hi again, friend"}
                ]
            }
        }
    ]
}'
```

#### 直接调用 Anthropic API 

```bash
curl https://api.anthropic.com/v1/messages/batches \
     --header "x-api-key: $ANTHROPIC_API_KEY" \
     --header "anthropic-version: 2023-06-01" \
     --header "anthropic-beta: message-batches-2024-09-24" \
     --header "content-type: application/json" \
     --data \
'{
    "requests": [
        {
            "custom_id": "my-first-request",
            "params": {
                "model": "{{anthropic}}",
                "max_tokens": 1024,
                "messages": [
                    {"role": "user", "content": "Hello, world"}
                ]
            }
        },
        {
            "custom_id": "my-second-request",
            "params": {
                "model": "{{anthropic}}",
                "max_tokens": 1024,
                "messages": [
                    {"role": "user", "content": "Hi again, friend"}
                ]
            }
        }
    ]
}'
```

:::note[批量成本追踪所需配置]
要让批量透传的成本追踪正常工作，你需要在 `proxy_config.yaml` 中定义 Anthropic 模型：

```yaml
model_list:
  - model_name: {{anthropic}}  # or any alias
    litellm_params:
      model: anthropic/{{anthropic}}
      api_key: os.environ/ANTHROPIC_API_KEY
```

这样轮询机制才能正确识别提供商并取回批处理状态，用于成本计算。
:::

## 高级用法

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把原始的 Anthropic API 密钥交给开发者，同时仍然让他们能用 Anthropic 端点。

### 配合虚拟密钥使用 

1. 配置环境

```bash
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""
export COHERE_API_KEY=""
```

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

2. 生成虚拟密钥 

```bash
curl -X POST 'http://0.0.0.0:4000/key/generate' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{}'
```

预期响应 

```bash
{
    ...
    "key": "sk-<virtual-key>"
}
```

3. 测试一下！ 


```bash
curl --request POST \
  --url http://0.0.0.0:4000/anthropic/v1/messages \
  --header 'accept: application/json' \
  --header 'content-type: application/json' \
  --header "Authorization: bearer $LITELLM_API_KEY" \
  --data '{
    "model": "{{anthropic}}",
    "max_tokens": 1024,
    "messages": [
        {"role": "user", "content": "Hello, world"}
    ]
  }'
```


### 发送 `litellm_metadata`（标签、终端用户成本追踪）

<Tabs>
<TabItem value="curl" label="curl">

```bash
curl --request POST \
  --url http://0.0.0.0:4000/anthropic/v1/messages \
  --header 'accept: application/json' \
  --header 'content-type: application/json' \
  --header "Authorization: bearer sk-anything" \
  --data '{
    "model": "{{anthropic}}",
    "max_tokens": 1024,
    "messages": [
        {"role": "user", "content": "Hello, world"}
    ],
    "litellm_metadata": {
        "tags": ["test-tag-1", "test-tag-2"], 
        "user": "test-user" # track end-user/customer cost
    }
  }'
```

</TabItem>
<TabItem value="python" label="Anthropic Python SDK">

```python
from anthropic import Anthropic

client = Anthropic(
    base_url="http://0.0.0.0:4000/anthropic",
    api_key="sk-anything"
)

response = client.messages.create(
    model="{{anthropic}}",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Hello, world"}
    ],
    extra_body={
        "litellm_metadata": {
            "tags": ["test-tag-1", "test-tag-2"], 
            "user": "test-user" # track end-user/customer cost
        }
    }, 
    ## OR## 
    metadata={ # anthropic native param - https://docs.anthropic.com/en/api/messages
        "user_id": "test-user" # track end-user/customer cost
    }

)

print(response)
```

</TabItem>
</Tabs>
