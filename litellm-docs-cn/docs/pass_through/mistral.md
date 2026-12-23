# Mistral

面向 Mistral 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 | 
|-------|-------|-------|
| 成本追踪 | ❌ | 不支持 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [如需此能力请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ✅ | |

只需把 `https://api.mistral.ai/v1` 替换为 `LITELLM_PROXY_BASE_URL/mistral` 🚀

#### **用法示例**

```bash
curl -L -X POST 'http://0.0.0.0:4000/mistral/v1/ocr' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "mistral-ocr-latest",
    "document": {
        "type": "image_url",
        "image_url": "https://raw.githubusercontent.com/mistralai/cookbook/refs/heads/main/mistral/ocr/receipt.png"
    }

}'
```

支持**全部** Mistral 端点（包括流式）。

## 快速上手

我们来调用 Mistral 的 [`/chat/completions` 端点](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post)

1. 把 MISTRAL_API_KEY 加入你的环境 

```bash
export MISTRAL_API_KEY="<your-mistral-api-key>"
```

2. 启动 LiteLLM 代理 

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

我们来调用 Mistral 的 `/ocr` 端点

```bash
curl -L -X POST 'http://0.0.0.0:4000/mistral/v1/ocr' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "mistral-ocr-latest",
    "document": {
        "type": "image_url",
        "image_url": "https://raw.githubusercontent.com/mistralai/cookbook/refs/heads/main/mistral/ocr/receipt.png"
    }

}'
```


## 示例

`http://0.0.0.0:4000/mistral` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

关键改动： 

| **原始端点**                                           | **替换为**                        |
|------------------------------------------------------|-----------------------------------|
| `https://api.mistral.ai/v1`          | `http://0.0.0.0:4000/mistral`（LITELLM_PROXY_BASE_URL="`http://0.0.0.0:4000`"）      |
| `bearer $MISTRAL_API_KEY`                                 | `bearer anything`（若代理上已配置虚拟密钥，请使用 `bearer LITELLM_VIRTUAL_KEY`）                    |


### **示例 1：OCR 端点**

#### LiteLLM 代理调用 

```bash
curl -L -X POST 'http://0.0.0.0:4000/mistral/v1/ocr' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "mistral-ocr-latest",
    "document": {
        "type": "image_url",
        "image_url": "https://raw.githubusercontent.com/mistralai/cookbook/refs/heads/main/mistral/ocr/receipt.png"
    }
}'
```


#### 直接调用 Mistral API 

```bash
curl https://api.mistral.ai/v1/ocr \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${MISTRAL_API_KEY}" \
  -d '{
    "model": "mistral-ocr-latest",
    "document": {
        "type": "document_url",
        "document_url": "https://arxiv.org/pdf/2201.04234"
    },
    "include_image_base64": true
  }'
```

### **示例 2：Chat API**

#### LiteLLM 代理调用 

```bash
curl -L -X POST 'http://0.0.0.0:4000/mistral/v1/chat/completions' \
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
    "model": "mistral-large-latest",
}'
```

#### 直接调用 Mistral API 

```bash
curl -L -X POST 'https://api.mistral.ai/v1/chat/completions' \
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
    "model": "mistral-large-latest",
}'
```


## 高级——配合虚拟密钥使用 

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把原始的 Mistral API 密钥交给开发者，同时仍然让他们能用 Mistral 端点。

### 用法

1. 配置环境

```bash
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""
export MISTRAL_API_BASE=""
export MISTRAL_API_KEY="<your-mistral-api-key>"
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
curl -L -X POST 'http://0.0.0.0:4000/mistral/v1/chat/completions' \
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
