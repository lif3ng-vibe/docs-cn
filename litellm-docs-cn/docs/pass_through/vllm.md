# VLLM

面向 VLLM 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ❌ | 不支持 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ✅ | |

只需把 `https://my-vllm-server.com` 替换为 `LITELLM_PROXY_BASE_URL/vllm` 🚀

#### **用法示例**

```bash
curl -L -X GET 'http://0.0.0.0:4000/vllm/metrics' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
```

支持**全部** VLLM 端点（包括流式）。

## 快速上手

我们来调用 VLLM 的 [`/score` 端点](https://vllm.readthedocs.io/en/latest/api_reference/api_reference.html)

1. 把一个 VLLM 托管的模型加入你的 LiteLLM 代理 

:::info

需要 LiteLLM v1.72.0 及以上版本。 

:::

```yaml
model_list:
  - model_name: "my-vllm-model"
    litellm_params:
      model: hosted_vllm/vllm-1.72
      api_base: https://my-vllm-server.com
```

2. 启动 LiteLLM 代理 

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

我们来调用 VLLM 的 `/score` 端点

```bash
curl -X 'POST' \
  'http://0.0.0.0:4000/vllm/score' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "model": "my-vllm-model",
  "encoding_format": "float",
  "text_1": "What is the capital of France?",
  "text_2": "The capital of France is Paris."
}'
```


## 示例

`http://0.0.0.0:4000/vllm` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

关键改动： 

| **原始端点**                                           | **替换为**                        |
|------------------------------------------------------|-----------------------------------|
| `https://my-vllm-server.com`          | `http://0.0.0.0:4000/vllm`（LITELLM_PROXY_BASE_URL="`http://0.0.0.0:4000`"）      |
| `bearer $VLLM_API_KEY`                                 | `bearer anything`（若代理上已配置虚拟密钥，请使用 `bearer LITELLM_VIRTUAL_KEY`）                    |


### **示例 1：Metrics 端点**

#### LiteLLM 代理调用 

```bash
curl -L -X GET 'http://0.0.0.0:4000/vllm/metrics' \
-H 'Content-Type: application/json' \
-H 'Authorization: Bearer $LITELLM_VIRTUAL_KEY' \
```


#### 直接调用 VLLM API 

```bash
curl -L -X GET 'https://my-vllm-server.com/metrics' \
-H 'Content-Type: application/json' \
```

### **示例 2：Chat API**

#### LiteLLM 代理调用 

```bash
curl -L -X POST 'http://0.0.0.0:4000/vllm/chat/completions' \
-H 'Content-Type: application/json' \
-H 'Authorization: Bearer $LITELLM_VIRTUAL_KEY' \
-d '{
    "messages": [
        {
            "role": "user",
            "content": "I am going to Paris, what should I see?"
        }
    ],
    "max_tokens": 2048,
    "temperature": 0.8,
    "top_p": 0.1,
    "model": "qwen2.5-7b-instruct",
}'
```

#### 直接调用 VLLM API 

```bash
curl -L -X POST 'https://my-vllm-server.com/chat/completions' \
-H 'Content-Type: application/json' \
-d '{
    "messages": [
        {
            "role": "user",
            "content": "I am going to Paris, what should I see?"
        }
    ],
    "max_tokens": 2048,
    "temperature": 0.8,
    "top_p": 0.1,
    "model": "qwen2.5-7b-instruct",
}'
```


## 高级——配合虚拟密钥使用 

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把你的 VLLM 服务器直接暴露给开发者，同时仍然让他们能用 VLLM 端点。

凡是 `model` 不在你的 `model_list` 中的请求，都会被转发到 `VLLM_API_BASE` 所设置的服务器。如果该变量缺失，代理会抛出 `VLLM_API_BASE is not set`。`HOSTED_VLLM_API_BASE` 只会被翻译路由（例如 `/chat/completions`）上的 `hosted_vllm/...` 提供商读取，因此对 `/vllm` 透传调用没有影响。

### 用法

1. 配置环境

```bash
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""
export VLLM_API_BASE=""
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
curl -L -X POST 'http://0.0.0.0:4000/vllm/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
  --data '{
    "messages": [
        {
            "role": "user",
            "content": "I am going to Paris, what should I see?"
        }
    ],
    "max_tokens": 2048,
    "temperature": 0.8,
    "top_p": 0.1,
    "model": "qwen2.5-7b-instruct",
}'
```
