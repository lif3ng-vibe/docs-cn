import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# [Beta] 基于请求元数据的路由

基于请求元数据创建路由规则。

## 设置

在 litellm 代理的 config yaml 文件中加入以下内容。

```yaml showLineNumbers title="litellm proxy config.yaml"
router_settings:
  enable_tag_filtering: True # 👈 Key Change
```

## 1. 创建标签

在 LiteLLM UI 中，依次进入 Experimental > Tag Management > Create Tag。

创建一个名为 `private-data` 的标签，并只为携带该标签的请求选择允许的模型。创建完成后，你会在 Tag Management 页面看到这个标签。

<Image img={require('../../img/tag_create.png')}  style={{ width: '800px', height: 'auto' }} />


## 2. 测试标签路由

现在我们来测试基于标签的路由规则。

### 2.1 无效模型

这个请求会失败，因为我们发送了 `tags=["private-data"]`，但模型 `{{openai_large}}` 不在 `private-data` 标签允许的模型列表中。

<Image img={require('../../img/tag_invalid.png')}  style={{ width: '800px', height: 'auto' }} />

<br />

下面是使用 OpenAI Python SDK 发送同样请求的示例。
<Tabs>
<TabItem value="python" label="OpenAI Python SDK">

```python showLineNumbers
from openai import OpenAI

client = OpenAI(
    api_key="sk-<your-litellm-api-key>",
    base_url="http://0.0.0.0:4000/v1/"
)

response = client.chat.completions.create(
    model="{{openai_large}}",
    messages=[
        {"role": "user", "content": "Hello, how are you?"}
    ],
    extra_body={
        "tags": ["private-data"]
    }
)
```

</TabItem>
<TabItem value="curl" label="cURL">

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "{{openai_large}}",
  "messages": [
    {
      "role": "user",
      "content": "Hello, how are you?"
    }
  ],
  "tags": ["private-data"]
}'
```

</TabItem>
</Tabs>

<br />

### 2.2 有效模型

这个请求会成功，因为我们发送了 `tags=["private-data"]`，而模型 `us.anthropic.{{anthropic}}` 在 `private-data` 标签允许的模型列表中。

<Image img={require('../../img/tag_valid.png')}  style={{ width: '800px', height: 'auto' }} />

下面是使用 OpenAI Python SDK 发送同样请求的示例。

<Tabs>
<TabItem value="python" label="OpenAI Python SDK">

```python showLineNumbers
from openai import OpenAI

client = OpenAI(
    api_key="sk-<your-litellm-api-key>",
    base_url="http://0.0.0.0:4000/v1/"
)

response = client.chat.completions.create(
    model="us.anthropic.{{anthropic}}",
    messages=[
        {"role": "user", "content": "Hello, how are you?"}
    ],
    extra_body={
        "tags": ["private-data"]
    }
)
```

</TabItem>
<TabItem value="curl" label="cURL">

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
  "model": "us.anthropic.{{anthropic}}",
  "messages": [
    {
      "role": "user",
      "content": "Hello, how are you?"
    }
  ],
  "tags": ["private-data"]
}'
```

</TabItem>
</Tabs>



## 更多标签功能
- [在请求头中传递标签](https://docs.litellm.ai/docs/proxy/tag_routing#calling-via-request-header)
- [基于标签的路由](https://docs.litellm.ai/docs/proxy/tag_routing)
- [按标签追踪花费](/docs/proxy/cost_tracking#自定义标签)
- [为虚拟密钥、团队设置预算](https://docs.litellm.ai/docs/proxy/budgets)


