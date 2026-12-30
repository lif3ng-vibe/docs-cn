---
title: "LiteLLM 搭配火山引擎（Volcengine）API"
sidebar_label: "Volcano Engine (Volcengine)"
description: "通过 LiteLLM 调用火山引擎（Volcengine）对话端点，用豆包嵌入模型生成文本嵌入，并把豆包 Seedance 视频作为异步任务生成。"
---

# 火山引擎（Volcengine）
https://www.volcengine.com/docs/82379/1263482

:::tip

**我们支持全部 Volcengine 模型，包括对话与嵌入模型；发送 litellm 请求时，只需为模型名加上 `model=volcengine/<any-model-on-volcengine>` 前缀**

:::

## API 密钥
```python
# env variable
os.environ['VOLCENGINE_API_KEY']
# or
os.environ['ARK_API_KEY']
```

## 使用示例
```python
from litellm import completion
import os

os.environ['VOLCENGINE_API_KEY'] = ""
response = completion(
    model="volcengine/<OUR_ENDPOINT_ID>",
    messages=[
        {
            "role": "user",
            "content": "What's the weather like in Boston today in Fahrenheit?",
        }
    ],
    temperature=0.2,        # optional
    top_p=0.9,              # optional
    frequency_penalty=0.1,  # optional
    presence_penalty=0.1,   # optional
    max_tokens=10,          # optional
    stop=["\n\n"],          # optional
)
print(response)
```

## 使用示例：流式
```python
from litellm import completion
import os

os.environ['VOLCENGINE_API_KEY'] = ""
response = completion(
    model="volcengine/<OUR_ENDPOINT_ID>",
    messages=[
        {
            "role": "user",
            "content": "What's the weather like in Boston today in Fahrenheit?",
        }
    ],
    stream=True,
    temperature=0.2,        # optional
    top_p=0.9,              # optional
    frequency_penalty=0.1,  # optional
    presence_penalty=0.1,   # optional
    max_tokens=10,          # optional
    stop=["\n\n"],          # optional
)

for chunk in response:
    print(chunk)
```

## 使用示例：嵌入
```python
from litellm import embedding
import os

os.environ['VOLCENGINE_API_KEY'] = ""
response = embedding(
    model="volcengine/doubao-embedding-text-240715",
    input=["hello world", "good morning"]
)
print(response)
```

### 支持的嵌入模型
- `doubao-embedding-large`（2048 维）
- `doubao-embedding-large-text-250515`（2048 维）
- `doubao-embedding-large-text-240915`（4096 维）
- `doubao-embedding`（2560 维）
- `doubao-embedding-text-240715`（2560 维）

### 嵌入参数
```python
from litellm import embedding

response = embedding(
    model="volcengine/doubao-embedding-text-240715",
    input=["sample text"],
    encoding_format="float",  # optional: "float" (default), "base64"
    user="user-123",          # optional: user identifier for tracking
)
```

## 支持的模型：💥 全部 Volcengine 模型都支持
对话补全与嵌入场景下，我们支持全部 `volcengine` 模型：
- **对话模型**：发送补全请求时，以 `volcengine/<OUR_ENDPOINT_ID>` 作为前缀
- **嵌入模型**：使用上文列出的具体模型名（如 `volcengine/doubao-embedding-text-240715`）

## 使用示例：LiteLLM 代理

### Config.yaml 配置

```yaml
model_list:
  # Chat model
  - model_name: volcengine-model
    litellm_params:
      model: volcengine/<OUR_ENDPOINT_ID>
      api_key: os.environ/VOLCENGINE_API_KEY
  # Embedding model
  - model_name: volcengine-embedding
    litellm_params:
      model: volcengine/doubao-embedding-text-240715
      api_key: os.environ/VOLCENGINE_API_KEY
```

### 发送请求

#### 对话补全
```shell
curl --location 'http://localhost:4000/chat/completions' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "volcengine-model",
    "messages": [
        {
        "role": "user",
        "content": "here is my api key. openai_api_key=sk-<your-api-key>"
        }
    ]
}'
```

#### 嵌入
```shell
curl --location 'http://localhost:4000/embeddings' \
    --header "Authorization: Bearer $LITELLM_API_KEY" \
    --header 'Content-Type: application/json' \
    --data '{
    "model": "volcengine-embedding",
    "input": ["hello world", "good morning"]
}'
```

## 视频生成

<SinceVersion v="1.108.0" />

Doubao-Seedance 模型以异步任务方式运行在 Ark 的内容生成 API 上。`video_generation` 会立即返回一个排队中的视频 id，`video_status` 报告 `queued`、`in_progress`、`completed`、`failed` 或 `cancelled`，`video_content` 则在任务成功后从 Ark 返回的签名 URL 下载 mp4。在此之前下载会得到 400。

```python showLineNumbers title="Volcengine Video Generation"
import os
import time
from litellm import video_content, video_generation, video_status

os.environ["ARK_API_KEY"] = "your-api-key"

video = video_generation(
    model="volcengine/doubao-seedance-2-5-260628",
    prompt="A red fox running through fresh snow",
    seconds="4",
    size="854x480",
)

while video.status not in ("completed", "failed", "cancelled"):
    time.sleep(20)
    video = video_status(video_id=video.id)

if video.status == "completed":
    with open("video.mp4", "wb") as f:
        f.write(video_content(video_id=video.id))
```

以下四个模型按分辨率档位定价：

| 模型 | 分辨率档位 |
|------|------------|
| `volcengine/doubao-seedance-2-5-260628` | 480p、720p、1080p |
| `volcengine/doubao-seedance-2-0-260128` | 480p、720p、1080p、4k |
| `volcengine/doubao-seedance-2-0-fast-260128` | 480p、720p |
| `volcengine/doubao-seedance-2-0-mini-260615` | 480p、720p |

Ark 会按分辨率档位与宽高比渲染固定的一帧，而不是你请求的像素数。因此 `size` 会挑选 16:9 帧像素数最接近的档位——960x960 与 1280x720 都算 720p——以及 `16:9`、`9:16`、`4:3`、`3:4`、`1:1`、`21:9` 中最接近的宽高比——854x480 属于 16:9。已定价的模型在既不传 `size` 也不传 `resolution` 时按 720p 运行；传了模型没有对应价格的 `resolution`（例如 fast 档上的 1080p）会得到 400，除非开启了 `drop_params`。轮询会报告 Ark 将为所请求档位渲染的帧。

Ark 在任务完成时计费，而 LiteLLM 在任务创建时就把视频记账，因此每次创建都带有时长和档位，成本事先可知。`seconds` 设置时长；省略 `seconds` 时会按 OpenAI 的默认值 4 秒发送，而不是 Ark 自己的"由 Ark 替你选择时长"的默认行为；Ark 的这种自动时长对应 `seconds="-1"`，会返回 400。花费在创建时按该模型在所发送档位上的每秒费率记入日志。

`input_reference` 接受把首帧作为 URL 传入，也可以是 `Path`、打开的文件、字节或 `(filename, file, content_type)` 元组（LiteLLM 会读取并以 base64 data URL 内联），还可以是 OpenAI 的 `{"image_url": "..."}` 对象。普通字符串一律作为 URL 发给 Ark 由其自行抓取，即使它看起来像本地路径。要让 Ark 在整段剪辑中保留的参考素材放进 `content`，每个素材一项并注明它在 Ark 侧扮演的角色；调用方提供的 `content` 数组优先于 `input_reference`。`ep-` 端点 id 自身没有价格，因此会保留你发送的 `resolution`；当部署设置了 `model_info.base_model` 时，它会采用对应模型的档位。

以下请求会返回 400，而不会到达 Ark：

- `content` 中的文本项，因为 `prompt` 是输入防护栏（guardrail）扫描的唯一文本。把文本移进 `prompt`，或传 `drop_params` 按原样发送
- 视频输入，包括编辑（edit）、续写（extension）、remix，以及 `content` 中的 `reference_video` 项，因为 Ark 对带视频输入的任务按更低的每 token 费率计费，而该费率在创建时未知
- `frames`，因为 Ark 按时长推算帧数
- `characters`、`image`，以及 LiteLLM 不会发给 Ark 的任何其他字段，除非开启了 `drop_params`

`user` 会作为 Ark 的 `safety_identifier` 发送。视频调用会读取 `VOLCENGINE_API_BASE` 或 `ARK_API_BASE`，并剥去其他接口面的路径部分，因此同一个基础地址即可同时服务对话、嵌入与视频。把 `api_base` 指向 `https://ark.ap-southeast.bytepluses.com/api/v3`，即可在 BytePlus ModelArk 上运行 `dreamina-*` 模型 id。这些 id 在成本映射中没有价格，因此在部署设置自己的价格或 `model_info` 中的 `base_model` 之前，它们按 0 美元记账且不参与预算。

要在代理上提供这些模型，添加一个部署并调用 `/v1/videos`：

```yaml showLineNumbers title="config.yaml"
model_list:
  - model_name: seedance
    litellm_params:
      model: volcengine/doubao-seedance-2-5-260628
      api_key: os.environ/ARK_API_KEY
```

```bash showLineNumbers title="Video generation via Proxy - cURL"
curl http://localhost:4000/v1/videos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "seedance",
    "prompt": "A red fox running through fresh snow",
    "seconds": "4",
    "size": "854x480"
  }'

curl http://localhost:4000/v1/videos/$VIDEO_ID \
  -H "Authorization: Bearer $LITELLM_API_KEY"

curl http://localhost:4000/v1/videos/$VIDEO_ID/content \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -o video.mp4
```

成本映射把这些模型标记为 `video_generation`，因此对部署的代理健康检查会真实生成一段 4 秒的视频，Ark 会对它计费。开启 `background_health_checks` 时，请在该部署的 `model_info` 中设置 `disable_background_health_check: true`。

要列出账号下的任务，调用 `litellm.video_list(custom_llm_provider="volcengine")`。Ark 按页码而不是游标分页，因此后续页面要通过 `extra_query={"page_num": N}` 获取，且 `has_more` 恒为 `false`。列表覆盖 Ark 账号上的所有任务；在代理上，`GET /v1/videos?custom_llm_provider=volcengine` 只返回第一页。
