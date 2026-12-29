import SinceVersion from '@site/src/components/SinceVersion';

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

<SinceVersion v="1.72.0" />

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


## 向以 `--api-key` 启动的 vLLM 服务器认证

<SinceVersion v="1.110.0" />

以 `vllm serve <model> --api-key <key>` 启动的 vLLM 服务器只接受 `Authorization: Bearer <key>`。把同一个密钥交给 LiteLLM，它就会在 `/vllm` 调用中向上游发送该请求头。

对 `model_list` 中的模型，直接在模型上设置 `api_key`。LiteLLM 会把它作为 `Authorization: Bearer <key>` 发送，与该模型在 `/chat/completions` 上发送的请求头相同。没有 `api_key` 的模型在设置了 `HOSTED_VLLM_API_KEY` 时会发送它，行为与 `/chat/completions` 一致。没有 `api_base` 的模型在设置了 `HOSTED_VLLM_API_BASE` 时发往它，否则发往 `VLLM_API_BASE`。既没有密钥、又被发往 `VLLM_API_BASE` 服务器的模型会发送 `VLLM_API_KEY`。其余情况下一概不发送认证请求头。

```yaml
model_list:
  - model_name: "my-vllm-model"
    litellm_params:
      model: hosted_vllm/vllm-1.72
      api_base: https://my-vllm-server.com
      api_key: os.environ/MY_VLLM_SERVER_KEY
```

对转发到 `VLLM_API_BASE` 的请求，请设置 `VLLM_API_KEY`。LiteLLM 会把它同时作为 `Authorization: Bearer <key>` 和 `x-api-key` 发送。

```bash
export VLLM_API_BASE="https://my-vllm-server.com"
export VLLM_API_KEY="<key your vLLM server was started with>"
```

服务器前面如果有校验 JWT 的网格（例如 Istio 的 `RequestAuthentication`），会拒绝不是 JWT 的 bearer。如果你的网关在这种网格后面检查 `x-api-key`，请把网格 `jwtRules` 的 `fromHeaders` 指向另一个请求头，让它不再读取 `Authorization`。

模型的 `api_base` 与 `VLLM_API_BASE` 既可以是服务器根地址，也可以以 `/v1` 结尾。当 base 以 `/v1` 结尾时，`/vllm/v1/chat/completions` 和 `/vllm/chat/completions` 都会到达服务器的 `/v1/chat/completions`。`/v1` 之外的路径（例如 `/tokenize` 或 `/metrics`）则需要把 base 设为服务器根地址。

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

凡是 `model` 不在你的 `model_list` 中的请求，都会被转发到 `VLLM_API_BASE` 所设置的服务器。如果该变量缺失，代理会抛出 `VLLM_API_BASE is not set`。`HOSTED_VLLM_API_BASE` 不会改变这些请求的去向；它只为 `model_list` 中没有 `api_base` 的 `hosted_vllm/...` 模型设置服务器。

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
