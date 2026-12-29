# Helicone 教程
[Helicone](https://helicone.ai/) 是一个开源的可观测性平台，它代理你的 OpenAI 流量，并为你提供关于花费、延迟与用量的关键洞察。

## 使用 Helicone 记录所有 LLM 提供商（OpenAI、Azure、Anthropic、Cohere、Replicate、PaLM）的请求
liteLLM 提供 `success_callbacks` 与 `failure_callbacks`，让你可以根据响应状态轻松地把数据发送到特定服务商。

在本例中，我们要在请求成功时把请求记录到 Helicone。

### 方式 1：使用回调
只需 1 行代码，即可用 helicone **跨所有提供商**即时记录你的响应：
```
litellm.success_callback=["helicone"]
```

完整代码
```python
from litellm import completion

## set env variables
os.environ["HELICONE_API_KEY"] = "your-helicone-key"
os.environ["OPENAI_API_KEY"], os.environ["COHERE_API_KEY"] = "", ""

# set callbacks
litellm.success_callback=["helicone"]

#openai call
response = completion(model="{{openai_small}}", messages=[{"role": "user", "content": "Hi 👋 - i'm openai"}])

#cohere call
response = completion(model="command-nightly", messages=[{"role": "user", "content": "Hi 👋 - i'm cohere"}])
```

### 方式 2：[仅 OpenAI + Azure] 用 Helicone 作为代理
Helicone 提供缓存等进阶功能。目前它对 Azure 与 OpenAI 支持这种方式。

如果你想用 Helicone 代理你的 OpenAI/Azure 请求，可以：

- 通过 `litellm.api_url` 把 helicone 设为你的 base url
- 通过 `litellm.headers` 传入 helicone 请求头

完整代码
```
import litellm
from litellm import completion

litellm.api_base = "https://oai.hconeai.com/v1"
litellm.headers = {"Helicone-Auth": f"Bearer {os.getenv('HELICONE_API_KEY')}"}

response = litellm.completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "how does a court case get to the Supreme Court?"}]
)

print(response)
```
