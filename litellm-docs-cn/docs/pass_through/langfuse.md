# Langfuse SDK

面向 Langfuse 的透传端点——用 LiteLLM 虚拟密钥调用 langfuse 端点。

只需把 `https://us.cloud.langfuse.com` 替换为 `LITELLM_PROXY_BASE_URL/langfuse` 🚀

#### **用法示例**
```python
from langfuse import Langfuse

langfuse = Langfuse(
    host="http://localhost:4000/langfuse", # your litellm proxy endpoint
    public_key="anything",        # no key required since this is a pass through
    secret_key="LITELLM_VIRTUAL_KEY",        # no key required since this is a pass through
)

print("sending langfuse trace request")
span = langfuse.start_observation(name="test-trace-litellm-proxy-passthrough")
span.end()  # the root observation's name/input/output become the trace's
print("flushing langfuse request")
langfuse.flush()

print("flushed langfuse request")
```

支持**全部** Langfuse 端点。

[**查看所有 Langfuse 端点**](https://api.reference.langfuse.com/)

## 快速上手

我们来向 Langfuse 记录一条追踪。

1. 把 Langfuse 的公钥/私钥加入环境

```bash
export LANGFUSE_PUBLIC_KEY=""
export LANGFUSE_SECRET_KEY=""
```

2. 启动 LiteLLM 代理 

```bash
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 测试一下！ 

我们来向 Langfuse 记录一条追踪！ 

```python
from langfuse import Langfuse

langfuse = Langfuse(
    host="http://localhost:4000/langfuse", # your litellm proxy endpoint
    public_key="anything",        # no key required since this is a pass through
    secret_key="anything",        # no key required since this is a pass through
)

print("sending langfuse trace request")
span = langfuse.start_observation(name="test-trace-litellm-proxy-passthrough")
span.end()  # the root observation's name/input/output become the trace's
print("flushing langfuse request")
langfuse.flush()

print("flushed langfuse request")
```


## 高级——配合虚拟密钥使用 

前置条件
- [带数据库部署代理](../proxy/virtual_keys.md#设置)

使用它可以避免把原始的 Google AI Studio 密钥交给开发者，同时仍然让他们能用 Google AI Studio 端点。

### 用法

1. 配置环境

```bash
export DATABASE_URL=""
export LITELLM_MASTER_KEY=""
export LANGFUSE_PUBLIC_KEY=""
export LANGFUSE_SECRET_KEY=""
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


```python
from langfuse import Langfuse

langfuse = Langfuse(
    host="http://localhost:4000/langfuse", # your litellm proxy endpoint
    public_key="anything",        # no key required since this is a pass through
    secret_key="sk-<your-litellm-api-key>",        # no key required since this is a pass through
)

print("sending langfuse trace request")
span = langfuse.start_observation(name="test-trace-litellm-proxy-passthrough")
span.end()  # the root observation's name/input/output become the trace's
print("flushing langfuse request")
langfuse.flush()

print("flushed langfuse request")
```

## [高级——按密钥/团队分别记录到不同的 langfuse 项目](../proxy/team_logging.md)
