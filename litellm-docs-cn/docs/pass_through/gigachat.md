# GigaChat

面向 GigaChat 的透传端点——以原生格式调用提供商特有的端点（不做任何转换）。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 支持 `/chat/completions` 与 `/embeddings` |
| 日志 | ✅ | 适用于所有集成 |
| 流式 | ✅ | |

只需把 `https://gigachat.devices.sberbank.ru/api/v1` 替换为 `LITELLM_PROXY_BASE_URL/gigachat`

## 快速上手

1. 把你的 GigaChat 凭证加入环境

```bash
export GIGACHAT_CREDENTIALS="your-authorization-key"

# Optional: defaults to GIGACHAT_API_PERS
export GIGACHAT_SCOPE="GIGACHAT_API_PERS"
```

除了凭证之外，也可以用 `GIGACHAT_ACCESS_TOKEN` 直接提供一个预先签发的令牌。

:::info

GigaChat API 使用来自 Russian Trusted Root CA 的证书，而大多数系统默认并不信任它。请[安装该证书链](https://developers.sber.ru/docs/ru/gigachat/certificates)，或者以 `ssl_verify: false` 启动代理。

:::

2. 启动 LiteLLM 代理

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！

```bash
curl -L -X POST 'http://0.0.0.0:4000/gigachat/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "GigaChat-2",
    "messages": [{"role": "user", "content": "Hello!"}]
}'
```

## 示例

`http://0.0.0.0:4000/gigachat` 之后的内容都会被当作提供商特有的路由，并按相应方式处理。

关键改动：

| **原始端点**                                           | **替换为**                        |
|------------------------------------------------------|-----------------------------------|
| `https://gigachat.devices.sberbank.ru/api/v1`          | `http://0.0.0.0:4000/gigachat`（LITELLM_PROXY_BASE_URL="`http://0.0.0.0:4000`"）      |
| `bearer $GIGACHAT_ACCESS_TOKEN`                                 | `bearer anything`（若代理上已配置虚拟密钥，请使用 `bearer LITELLM_VIRTUAL_KEY`）                    |

### **示例 1：对话补全（流式）**

```bash
curl -L -X POST 'http://0.0.0.0:4000/gigachat/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "GigaChat-2",
    "messages": [{"role": "user", "content": "Hello!"}],
    "stream": true
}'
```

### **示例 2：嵌入**

```bash
curl -L -X POST 'http://0.0.0.0:4000/gigachat/embeddings' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "EmbeddingsGigaR",
    "input": ["Hello!"]
}'
```

### **示例 3：列出模型**

```bash
curl -L -X GET 'http://0.0.0.0:4000/gigachat/models' \
-H "Authorization: Bearer $LITELLM_API_KEY"
```
