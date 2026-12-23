# Llama2 - Hugging Face 教程
[Hugging Face](https://huggingface.co/) 是一个用于部署机器学习模型的开源平台。

## 使用 Hugging Face 推理端点调用 Llama2
LiteLLM 让调用公开、私有或默认的 Hugging Face 端点变得非常简单。

本例中，我们来尝试调用 3 个模型：

| 模型                                    | 端点类型 |
| --------------------------------------- | ---------------- |
| meta-llama/Llama-3.1-8B-Instruct        | [默认 Hugging Face 端点](#case-1-call-default-huggingface-endpoint) |
| meta-llama/Llama-2-7b-hf                | [公开端点](#case-2-call-llama2-public-huggingface-endpoint)              |
| meta-llama/Llama-2-7b-chat-hf           | [私有端点](#case-3-call-llama2-private-huggingface-endpoint)             |

### 场景 1：调用默认 Hugging Face 端点 {#case-1-call-default-huggingface-endpoint}

完整示例：

```python
from litellm import completion 

model = "meta-llama/Llama-3.1-8B-Instruct"
messages = [{"role": "user", "content": "Hey, how's it going?"}] # LiteLLM follows the OpenAI format 

### CALLING ENDPOINT
completion(model=model, messages=messages, custom_llm_provider="huggingface")
```

这里发生了什么？
- model：这是部署在 Hugging Face 上的模型名
- messages：这是输入，采用 OpenAI 对话格式。LiteLLM 会把 messages 数组原样发送到 `https://router.huggingface.co/v1/chat/completions` 的 OpenAI 兼容对话补全端点（传入 `api_base` 时则是 `<api_base>/v1/chat/completions`），因此模型必须是 Hugging Face Inference Providers 提供的对话模型；该路径不支持问答模型这类非对话模型。[相关代码](https://github.com/BerriAI/litellm/blob/main/litellm/llms/huggingface/chat/transformation.py)
- custom_llm_provider：可选参数。这是一个可选标志，仅在 Azure、Replicate、Hugging Face 和 Together-ai（需要自行部署模型的平台）上才需要。它能让 LiteLLM 把你的模型路由到正确的提供商。

### 场景 2：调用 Llama2 公开的 Hugging Face 端点 {#case-2-call-llama2-public-huggingface-endpoint}

我们把 `meta-llama/Llama-2-7b-hf` 部署在一个公开端点后面——`https://ag3dkq4zui5nu8g3.us-east-1.aws.endpoints.huggingface.cloud`。

来试一下：
```python
from litellm import completion 

model = "meta-llama/Llama-2-7b-hf"
messages = [{"role": "user", "content": "Hey, how's it going?"}] # LiteLLM follows the OpenAI format 
api_base = "https://ag3dkq4zui5nu8g3.us-east-1.aws.endpoints.huggingface.cloud"

### CALLING ENDPOINT
completion(model=model, messages=messages, custom_llm_provider="huggingface", api_base=api_base)
```

这里发生了什么？
- api_base：可选参数。由于这里用的是已部署的端点（不是默认的 `https://router.huggingface.co` 端点），我们把它传给 LiteLLM，LiteLLM 会在其后拼接 `/v1/chat/completions`

### 场景 3：调用 Llama2 私有的 Hugging Face 端点 {#case-3-call-llama2-private-huggingface-endpoint}

它与公开端点的唯一区别是：需要提供 `api_key`。

在 LiteLLM 中传入 api_key 有 3 种方式。

可以通过环境变量、设置为包级变量，或在调用 `completion()` 时传入。

**通过环境变量设置**
需要添加的一行代码如下
```python
os.environ["HF_TOKEN"] = "..."
```

完整代码：
```python
from litellm import completion 

os.environ["HF_TOKEN"] = "..."

model = "meta-llama/Llama-2-7b-hf"
messages = [{"role": "user", "content": "Hey, how's it going?"}] # LiteLLM follows the OpenAI format 
api_base = "https://ag3dkq4zui5nu8g3.us-east-1.aws.endpoints.huggingface.cloud"

### CALLING ENDPOINT
completion(model=model, messages=messages, custom_llm_provider="huggingface", api_base=api_base)
```

**设置为包级变量**
需要添加的一行代码如下
```python
litellm.huggingface_key = "..."
```

完整代码：
```python
import litellm
from litellm import completion 

litellm.huggingface_key = "..."

model = "meta-llama/Llama-2-7b-hf"
messages = [{"role": "user", "content": "Hey, how's it going?"}] # LiteLLM follows the OpenAI format 
api_base = "https://ag3dkq4zui5nu8g3.us-east-1.aws.endpoints.huggingface.cloud"

### CALLING ENDPOINT
completion(model=model, messages=messages, custom_llm_provider="huggingface", api_base=api_base)
```

**在调用 completion 时传入**
```python
completion(..., api_key="...")
```

完整代码：

```python
from litellm import completion 

model = "meta-llama/Llama-2-7b-hf"
messages = [{"role": "user", "content": "Hey, how's it going?"}] # LiteLLM follows the OpenAI format 
api_base = "https://ag3dkq4zui5nu8g3.us-east-1.aws.endpoints.huggingface.cloud"

### CALLING ENDPOINT
completion(model=model, messages=messages, custom_llm_provider="huggingface", api_base=api_base, api_key="...")
```
