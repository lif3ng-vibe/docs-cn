---
title: "LiteLLM 中的自定义 LLM 服务器处理器"
sidebar_label: "自定义 API 服务器（自定义格式）"
description: "通过自定义处理器类，用 LiteLLM 调用你自己的模型 API：对话补全、流式、图像生成、视频与 /v1/messages，全部在 config.yaml 中接线。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Image from '@theme/IdealImage';

# 自定义 API 服务器（自定义格式）

通过 LiteLLM 调用你的自定义 torch-serve 或内部 LLM API

:::info

- 如需调用 OpenAI 兼容端点，[见这里](./openai_compatible.md)
- 如需在代理上修改传入/传出的调用，[见这里](../proxy/call_hooks.md)
:::

支持的路由：
- `/v1/chat/completions` -> `litellm.acompletion`
- `/v1/completions` -> `litellm.atext_completion`
- `/v1/embeddings` -> `litellm.aembedding`
- `/v1/images/generations` -> `litellm.aimage_generation`
- `/v1/images/edits` -> `litellm.aimage_edit`
- `/v1beta/models/{model}:generateContent` -> `litellm.agenerate_content`

- `/v1/messages` -> `litellm.acompletion`

## 快速上手

```python showLineNumbers
import litellm
from litellm import CustomLLM, completion, get_llm_provider


class MyCustomLLM(CustomLLM):
    def completion(self, *args, **kwargs) -> litellm.ModelResponse:
        return litellm.completion(
            model="{{openai_small}}",
            messages=[{"role": "user", "content": "Hello world"}],
            mock_response="Hi!",
        )  # type: ignore

my_custom_llm = MyCustomLLM()

litellm.custom_provider_map = [ # KEY STEP - REGISTER HANDLER
        {"provider": "my-custom-llm", "custom_handler": my_custom_llm}
    ]

resp = completion(
        model="my-custom-llm/my-fake-model",
        messages=[{"role": "user", "content": "Hello world!"}],
    )

assert resp.choices[0].message.content == "Hi!"
```

## OpenAI 代理用法

1. 准备你的 `custom_handler.py` 文件

```python
import litellm
from litellm import CustomLLM, completion, get_llm_provider


class MyCustomLLM(CustomLLM):
    def completion(self, *args, **kwargs) -> litellm.ModelResponse:
        return litellm.completion(
            model="{{openai_small}}",
            messages=[{"role": "user", "content": "Hello world"}],
            mock_response="Hi!",
        )  # type: ignore

    async def acompletion(self, *args, **kwargs) -> litellm.ModelResponse:
        return litellm.completion(
            model="{{openai_small}}",
            messages=[{"role": "user", "content": "Hello world"}],
            mock_response="Hi!",
        )  # type: ignore


my_custom_llm = MyCustomLLM()
```

2. 添加到 `config.yaml`

在下面的配置中，我们传入了

python_filename: `custom_handler.py`
custom_handler_instance_name: `my_custom_llm`。它在步骤 1 中定义

custom_handler: `custom_handler.my_custom_llm`

```yaml
model_list:
  - model_name: "test-model"             
    litellm_params:
      model: "openai/text-embedding-ada-002"
  - model_name: "my-custom-model"
    litellm_params:
      model: "my-custom-llm/my-model"

litellm_settings:
  custom_provider_map:
  - {"provider": "my-custom-llm", "custom_handler": custom_handler.my_custom_llm}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "my-custom-model",
    "messages": [{"role": "user", "content": "Say \"this is a test\" in JSON!"}],
}'
```

预期响应

```
{
    "id": "chatcmpl-06f1b9cd-08bc-43f7-9814-a69173921216",
    "choices": [
        {
            "finish_reason": "stop",
            "index": 0,
            "message": {
                "content": "Hi!",
                "role": "assistant",
                "tool_calls": null,
                "function_call": null
            }
        }
    ],
    "created": 1721955063,
    "model": "{{openai_small}}",
    "object": "chat.completion",
    "system_fingerprint": null,
    "usage": {
        "prompt_tokens": 10,
        "completion_tokens": 20,
        "total_tokens": 30
    }
}
```

## 添加流式支持

下面这个简单示例在补全与流式两种场景下都返回 Unix 纪元秒数。

感谢 [@Eloy Lafuente](https://github.com/stronk7) 提供此代码示例。

```python
import time
from typing import Iterator, AsyncIterator
from litellm.types.utils import GenericStreamingChunk, ModelResponse
from litellm import CustomLLM, completion, acompletion

class UnixTimeLLM(CustomLLM):
    def completion(self, *args, **kwargs) -> ModelResponse:
        return completion(
            model="test/unixtime",
            mock_response=str(int(time.time())),
        )  # type: ignore

    async def acompletion(self, *args, **kwargs) -> ModelResponse:
        return await acompletion(
            model="test/unixtime",
            mock_response=str(int(time.time())),
        )  # type: ignore

    def streaming(self, *args, **kwargs) -> Iterator[GenericStreamingChunk]:
        generic_streaming_chunk: GenericStreamingChunk = {
            "finish_reason": "stop",
            "index": 0,
            "is_finished": True,
            "text": str(int(time.time())),
            "tool_use": None,
            "usage": {"completion_tokens": 0, "prompt_tokens": 0, "total_tokens": 0},
        }
        return generic_streaming_chunk # type: ignore

    async def astreaming(self, *args, **kwargs) -> AsyncIterator[GenericStreamingChunk]:
        generic_streaming_chunk: GenericStreamingChunk = {
            "finish_reason": "stop",
            "index": 0,
            "is_finished": True,
            "text": str(int(time.time())),
            "tool_use": None,
            "usage": {"completion_tokens": 0, "prompt_tokens": 0, "total_tokens": 0},
        }
        yield generic_streaming_chunk # type: ignore

unixtime = UnixTimeLLM()
```

## 图像生成

1. 准备你的 `custom_handler.py` 文件
```python
import litellm
from litellm import CustomLLM
from litellm.types.utils import ImageResponse, ImageObject


class MyCustomLLM(CustomLLM):
    async def aimage_generation(self, model: str, prompt: str, model_response: ImageResponse, api_key: Optional[str], api_base: Optional[str], optional_params: dict, logging_obj: Any, timeout: Optional[Union[float, httpx.Timeout]] = None, client: Optional[AsyncHTTPHandler] = None,) -> ImageResponse:
        return ImageResponse(
            created=int(time.time()),
            data=[ImageObject(url="https://example.com/image.png")],
        )

my_custom_llm = MyCustomLLM()
```


2. 添加到 `config.yaml`

在下面的配置中，我们传入了

python_filename: `custom_handler.py`
custom_handler_instance_name: `my_custom_llm`。它在步骤 1 中定义

custom_handler: `custom_handler.my_custom_llm`

```yaml
model_list:
  - model_name: "test-model"             
    litellm_params:
      model: "openai/text-embedding-ada-002"
  - model_name: "my-custom-model"
    litellm_params:
      model: "my-custom-llm/my-model"

litellm_settings:
  custom_provider_map:
  - {"provider": "my-custom-llm", "custom_handler": custom_handler.my_custom_llm}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/v1/images/generations' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "my-custom-model",
    "prompt": "A cute baby sea otter",
}'
```

预期响应

```
{
    "created": 1721955063,
    "data": [{"url": "https://example.com/image.png"}],
}
```

## 图像编辑

1. 准备你的 `custom_handler.py` 文件
```python
import litellm
from litellm import CustomLLM
from litellm.types.utils import ImageResponse, ImageObject
import time

class MyCustomLLM(CustomLLM):
    async def aimage_edit(
        self,
        model: str,
        image: Any,
        prompt: str,
        model_response: ImageResponse,
        api_key: Optional[str],
        api_base: Optional[str],
        optional_params: dict,
        logging_obj: Any,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
        client: Optional[AsyncHTTPHandler] = None,
    ) -> ImageResponse:
        # Your custom image edit logic here
        # e.g., call Stability AI, Black Forest Labs, etc.
        return ImageResponse(
            created=int(time.time()),
            data=[ImageObject(url="https://example.com/edited-image.png")],
        )

my_custom_llm = MyCustomLLM()
```


2. 添加到 `config.yaml`

在下面的配置中，我们传入了

python_filename: `custom_handler.py`
custom_handler_instance_name: `my_custom_llm`。它在步骤 1 中定义

custom_handler: `custom_handler.my_custom_llm`

```yaml
model_list:
  - model_name: "my-custom-image-edit-model"
    litellm_params:
      model: "my-custom-llm/my-model"

litellm_settings:
  custom_provider_map:
  - {"provider": "my-custom-llm", "custom_handler": custom_handler.my_custom_llm}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/v1/images/edits' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-F 'model=my-custom-image-edit-model' \
-F 'image=@/path/to/image.png' \
-F 'prompt=Make the sky blue'
```

预期响应

```
{
    "created": 1721955063,
    "data": [{"url": "https://example.com/edited-image.png"}],
}
```

## 视频生成

视频任务是异步的，因此自定义视频提供商不是一个 `CustomLLM` 处理器，而是一个 `BaseVideoConfig` 子类，由它描述对你的后端发起的 HTTP 请求与应答，并经 LiteLLM 的共享 HTTP 客户端发送。调用方从 `POST /v1/videos` 立即拿到一个任务 id，然后轮询 `GET /v1/videos/{id}` 直到任务完成，因此视频渲染期间不会占用任何连接。

1. 准备你的 `custom_video.py` 文件

create、status 与 content 路由会调用顶部列出的方法。底部的 list、remix 与 delete 方法在 `BaseVideoConfig` 上同样是抽象的，因此必须存在；当你的后端没有对应调用时，可以抛出 `NotImplementedError`。

```python
import httpx
from litellm.llms.base_llm.videos.transformation import BaseVideoConfig
from litellm.types.videos.main import VideoObject
from litellm.types.videos.utils import encode_video_id_with_provider, extract_original_video_id


class MyVideoConfig(BaseVideoConfig):
    def get_supported_openai_params(self, model):
        return ["seconds"]

    def map_openai_params(self, video_create_optional_params, model, drop_params):
        return {k: v for k, v in video_create_optional_params.items() if k == "seconds"}

    def validate_environment(self, headers, model, api_key=None, litellm_params=None):
        key = (litellm_params.api_key if litellm_params is not None else None) or api_key or ""
        return {**headers, "X-Api-Key": key}

    def get_complete_url(self, model, api_base, litellm_params):
        return f"{api_base.rstrip('/')}/jobs"

    def transform_video_create_request(self, model, prompt, api_base, video_create_optional_request_params, litellm_params, headers):
        body = {"model": model, "prompt": prompt, "seconds": video_create_optional_request_params.get("seconds")}
        return body, [], api_base  # (json body, files, url)

    def transform_video_create_response(self, model, raw_response, logging_obj, custom_llm_provider=None, request_data=None):
        job = raw_response.json()
        video_id = encode_video_id_with_provider(job["job_id"], custom_llm_provider, model)
        return VideoObject(id=video_id, object="video", status="queued", created_at=0, model=model)

    def transform_video_status_retrieve_request(self, video_id, api_base, litellm_params, headers):
        return f"{api_base}/{extract_original_video_id(video_id)}", {}  # empty body means GET

    def transform_video_status_retrieve_response(self, raw_response, logging_obj, custom_llm_provider=None, client=None):
        job = raw_response.json()
        status = "completed" if job["state"] == "done" else "in_progress"
        return VideoObject(id=encode_video_id_with_provider(job["job_id"], custom_llm_provider), object="video", status=status, created_at=0)

    def transform_video_content_request(self, video_id, api_base, litellm_params, headers, variant=None):
        return f"{api_base}/{extract_original_video_id(video_id)}/file", {}

    def transform_video_content_response(self, raw_response, logging_obj, client=None):
        return raw_response.content

    # The list, remix and delete methods are abstract too. Raise when your backend has no such call.
    def transform_video_list_request(self, api_base, litellm_params, headers, after=None, limit=None, order=None, extra_query=None):
        return api_base, {}

    def transform_video_list_response(self, raw_response, logging_obj, custom_llm_provider=None):
        return raw_response.json()

    def transform_video_remix_request(self, video_id, prompt, api_base, litellm_params, headers, extra_body=None):
        raise NotImplementedError("remix is not supported")

    def transform_video_remix_response(self, raw_response, logging_obj, custom_llm_provider=None):
        raise NotImplementedError("remix is not supported")

    def transform_video_delete_request(self, video_id, api_base, litellm_params, headers):
        raise NotImplementedError("delete is not supported")

    def transform_video_delete_response(self, raw_response, logging_obj):
        raise NotImplementedError("delete is not supported")


my_video_config = MyVideoConfig()
```

2. 添加到 `config.yaml`

`model` 中 `/` 之前的提供商名称，就是你在 `custom_provider_map` 里注册的那个名称。部署上的 `api_base` 与 `api_key` 会通过 `get_complete_url` 与 `validate_environment` 传进你的配置。

```yaml
model_list:
  - model_name: "my-video-model"
    litellm_params:
      model: "my-video-provider/seedance-1"
      api_base: "https://video.internal.example.com"
      api_key: os.environ/MY_VIDEO_API_KEY

litellm_settings:
  custom_provider_map:
  - {"provider": "my-video-provider", "custom_handler": custom_video.my_video_config}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/v1/videos' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{"model": "my-video-model", "prompt": "A cute baby sea otter", "seconds": "8"}'
```

预期响应

```
{"id": "video_bGl0ZWxs...", "object": "video", "status": "queued", "model": "seedance-1", ...}
```

id 中带有你的提供商名称，因此 status 与 content 路由无需调用方指明提供商，就能找到你的配置。

```bash
curl 'http://0.0.0.0:4000/v1/videos/video_bGl0ZWxs...' -H "Authorization: Bearer $LITELLM_API_KEY"
curl 'http://0.0.0.0:4000/v1/videos/video_bGl0ZWxs.../content' -H "Authorization: Bearer $LITELLM_API_KEY" --output video.mp4
```

以 `CustomLLM` 处理器注册的提供商没有视频方法，因此向它发起视频请求会返回 `400 video generation is not supported for <provider>`。

## Anthropic `/v1/messages`

- 为 .acompletion 编写集成
- litellm 会把它转换成 /v1/messages

1. 准备你的 `custom_handler.py` 文件

```python
import litellm
from litellm import CustomLLM, completion, get_llm_provider


class MyCustomLLM(CustomLLM):
    async def acompletion(self, *args, **kwargs) -> litellm.ModelResponse:
        return litellm.completion(
            model="{{openai_small}}",
            messages=[{"role": "user", "content": "Hello world"}],
            mock_response="Hi!",
        )  # type: ignore


my_custom_llm = MyCustomLLM()
```

2. 添加到 `config.yaml`

在下面的配置中，我们传入了

python_filename: `custom_handler.py`
custom_handler_instance_name: `my_custom_llm`。它在步骤 1 中定义

custom_handler: `custom_handler.my_custom_llm`

```yaml
model_list:
  - model_name: "test-model"             
    litellm_params:
      model: "openai/text-embedding-ada-002"
  - model_name: "my-custom-model"
    litellm_params:
      model: "my-custom-llm/my-model"

litellm_settings:
  custom_provider_map:
  - {"provider": "my-custom-llm", "custom_handler": custom_handler.my_custom_llm}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/messages' \
-H 'anthropic-version: 2023-06-01' \
-H 'content-type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
   "model": "my-custom-model",
     "max_tokens": 1024,
     "messages": [{
         "role": "user",
         "content": [
         {
             "type": "text",
             "text": "What are the key findings in this document 12?"
         }]
     }]
}'
```

预期响应

```json
{
    "id": "chatcmpl-Bm4qEp4h4vCe7Zi4Gud1MAxTWgibO",
    "type": "message",
    "role": "assistant",
    "model": "{{openai_small}}",
    "stop_sequence": null,
    "usage": {
        "input_tokens": 18,
        "output_tokens": 44
    },
    "content": [
        {
            "type": "text",
            "text": "Without the specific document being provided, it is not possible to determine the key findings within it. If you can provide the content or a summary of document 12, I would be happy to help identify the key findings."
        }
    ],
    "stop_reason": "end_turn"
}
```


## Google GenAI `generateContent`

<SinceVersion v="1.111.0" />

自定义提供商可以用以下两种方式之一来服务 `/v1beta/models/{model}:generateContent`。

当处理器重写了 `agenerate_content`（同步 SDK 调用则是 `generate_content`）时，LiteLLM 会把原生请求交给它。该钩子会拿到 `contents`、作为 `config` 传入的整个 `generationConfig`，以及调用方原样发来的 `tools`，其余请求字段（如 `systemInstruction`）则放在 `optional_params` 中。它返回一个 Gemini 的 `GenerateContentResponse`，可以是 dict，也可以是 google-genai SDK 对象；调用方收到的则是 Gemini 的 camelCase JSON，花费由其中的 `usageMetadata` 计算。图像模型以及任何需要 `imageConfig`、`responseModalities` 等原生设置的场景，都应使用这种方式。

当处理器只有对话钩子时，LiteLLM 会把请求翻译成对话补全，再把回复翻译回来。这条路径支持文本、图像、工具、`temperature`、`maxOutputTokens`、`topP`、`stopSequences` 与 JSON 响应模式。其他任何 `generationConfig` 键都会返回 `400`，除非部署设置了 `drop_params: true`。例外是 `responseModalities: ["TEXT"]` 与 `candidateCount: 1`，对话回复本身就能满足它们。

流式（`:streamGenerateContent`）总是走对话钩子，因此需要 `streaming` 或 `astreaming`。缺少它们的处理器在调用任何东西之前就会返回 `500`，而该部署的其他请求不受影响。

1. 准备你的 `custom_handler.py` 文件

```python
import os

import httpx
from litellm import CustomLLM

GEMINI = "https://generativelanguage.googleapis.com/v1beta"


class MyImageLLM(CustomLLM):
    async def agenerate_content(self, model, contents, config, tools, optional_params, **kwargs):
        async with httpx.AsyncClient(timeout=180) as client:
            response = await client.post(
                f"{GEMINI}/models/{model}:generateContent",
                headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                json={"contents": contents, "generationConfig": config or {}},
            )
        response.raise_for_status()
        return response.json()


my_image_llm = MyImageLLM()
```

2. 添加到 `config.yaml`

在部署上设置价格以追踪花费，因为 LiteLLM 没有自定义提供商模型的价格。

```yaml
model_list:
  - model_name: my-image-model
    litellm_params:
      model: my-image-llm/gemini-3.1-flash-image
      input_cost_per_token: 0.0000005
      output_cost_per_token: 0.00003

litellm_settings:
  custom_provider_map:
  - {"provider": "my-image-llm", "custom_handler": custom_handler.my_image_llm}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/v1beta/models/my-image-model:generateContent' \
-H 'content-type: application/json' \
-H "x-goog-api-key: $LITELLM_API_KEY" \
-d '{
    "contents": [{"role": "user", "parts": [{"text": "A red apple on a white table"}]}],
    "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": "1:1"}}
}'
```

预期响应（图像字节已截短）

```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "inlineData": {
              "mimeType": "image/jpeg",
              "data": "/9j/4AAQSkZJRgAB..."
            },
            "thoughtSignature": "ErjWMgq01jIBaRR9..."
          }
        ],
        "role": "model"
      },
      "finishReason": "STOP",
      "index": 0
    }
  ],
  "usageMetadata": {
    "promptTokenCount": 8,
    "candidatesTokenCount": 1536,
    "totalTokenCount": 1544,
    "candidatesTokensDetails": [{"modality": "IMAGE", "tokenCount": 1120}]
  },
  "modelVersion": "gemini-3.1-flash-image"
}
```

## 额外参数

额外参数会通过 `completion` 或 `image_generation` 函数中的 `optional_params` 键传入。

设置方法如下：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import litellm
from litellm import CustomLLM, completion, get_llm_provider


class MyCustomLLM(CustomLLM):
    def completion(self, *args, **kwargs) -> litellm.ModelResponse:
        assert kwargs["optional_params"] == {"my_custom_param": "my-custom-param"} # CHECK HERE
        return litellm.completion(
            model="{{openai_small}}",
            messages=[{"role": "user", "content": "Hello world"}],
            mock_response="Hi!",
        )  # type: ignore

my_custom_llm = MyCustomLLM()

litellm.custom_provider_map = [ # KEY STEP - REGISTER HANDLER
        {"provider": "my-custom-llm", "custom_handler": my_custom_llm}
    ]

resp = completion(model="my-custom-llm/my-model", my_custom_param="my-custom-param")
```

</TabItem>
<TabItem value="proxy" label="代理">


1. 准备你的 `custom_handler.py` 文件
```python
import litellm
from litellm import CustomLLM
from litellm.types.utils import ImageResponse, ImageObject


class MyCustomLLM(CustomLLM):
    async def aimage_generation(self, model: str, prompt: str, model_response: ImageResponse, api_key: Optional[str], api_base: Optional[str], optional_params: dict, logging_obj: Any, timeout: Optional[Union[float, httpx.Timeout]] = None, client: Optional[AsyncHTTPHandler] = None,) -> ImageResponse:
        assert optional_params == {"my_custom_param": "my-custom-param"} # CHECK HERE
        return ImageResponse(
            created=int(time.time()),
            data=[ImageObject(url="https://example.com/image.png")],
        )

my_custom_llm = MyCustomLLM()
```


2. 添加到 `config.yaml`

在下面的配置中，我们传入了

python_filename: `custom_handler.py`
custom_handler_instance_name: `my_custom_llm`。它在步骤 1 中定义

custom_handler: `custom_handler.my_custom_llm`

```yaml
model_list:
  - model_name: "test-model"             
    litellm_params:
      model: "openai/text-embedding-ada-002"
  - model_name: "my-custom-model"
    litellm_params:
      model: "my-custom-llm/my-model"
      my_custom_param: "my-custom-param" # CUSTOM PARAM

litellm_settings:
  custom_provider_map:
  - {"provider": "my-custom-llm", "custom_handler": custom_handler.my_custom_llm}
```

```bash
litellm --config /path/to/config.yaml
```

3. 测试一下！

```bash
curl -X POST 'http://0.0.0.0:4000/v1/images/generations' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{
    "model": "my-custom-model",
    "prompt": "A cute baby sea otter",
}'
```

</TabItem>
</Tabs>



## 自定义处理器规范

```python
from litellm.types.utils import GenericStreamingChunk, ModelResponse, ImageResponse
from typing import Iterator, AsyncIterator, Any, Mapping, Optional, Union

from litellm.types.google_genai.main import GenerateContentResponse
from litellm.types.router import GenericLiteLLMParams
from litellm.llms.base import BaseLLM

class CustomLLMError(Exception):  # use this for all your exceptions
    def __init__(
        self,
        status_code,
        message,
    ):
        self.status_code = status_code
        self.message = message
        super().__init__(
            self.message
        )  # Call the base class constructor with the parameters it needs

class CustomLLM(BaseLLM):
    def __init__(self) -> None:
        super().__init__()

    def completion(self, *args, **kwargs) -> ModelResponse:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    def streaming(self, *args, **kwargs) -> Iterator[GenericStreamingChunk]:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    async def acompletion(self, *args, **kwargs) -> ModelResponse:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    async def astreaming(self, *args, **kwargs) -> AsyncIterator[GenericStreamingChunk]:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    def image_generation(
        self,
        model: str,
        prompt: str,
        api_key: Optional[str],
        api_base: Optional[str],
        model_response: ImageResponse,
        optional_params: dict,
        logging_obj: Any,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
        client: Optional[HTTPHandler] = None,
    ) -> ImageResponse:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    async def aimage_generation(
        self,
        model: str,
        prompt: str,
        model_response: ImageResponse,
        api_key: Optional[str],
        api_base: Optional[str],
        optional_params: dict,
        logging_obj: Any,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
        client: Optional[AsyncHTTPHandler] = None,
    ) -> ImageResponse:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    def image_edit(
        self,
        model: str,
        image: Any,
        prompt: str,
        model_response: ImageResponse,
        api_key: Optional[str],
        api_base: Optional[str],
        optional_params: dict,
        logging_obj: Any,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
        client: Optional[HTTPHandler] = None,
    ) -> ImageResponse:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    async def aimage_edit(
        self,
        model: str,
        image: Any,
        prompt: str,
        model_response: ImageResponse,
        api_key: Optional[str],
        api_base: Optional[str],
        optional_params: dict,
        logging_obj: Any,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
        client: Optional[AsyncHTTPHandler] = None,
    ) -> ImageResponse:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    def generate_content(
        self,
        model: str,
        contents: object,
        config: Optional[Mapping[str, object]],
        tools: Optional[object],
        litellm_params: GenericLiteLLMParams,
        logging_obj: Any,
        optional_params: Mapping[str, object],
        api_key: Optional[str] = None,
        api_base: Optional[str] = None,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
    ) -> Union[GenerateContentResponse, Mapping[str, object]]:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")

    async def agenerate_content(
        self,
        model: str,
        contents: object,
        config: Optional[Mapping[str, object]],
        tools: Optional[object],
        litellm_params: GenericLiteLLMParams,
        logging_obj: Any,
        optional_params: Mapping[str, object],
        api_key: Optional[str] = None,
        api_base: Optional[str] = None,
        timeout: Optional[Union[float, httpx.Timeout]] = None,
    ) -> Union[GenerateContentResponse, Mapping[str, object]]:
        raise CustomLLMError(status_code=500, message="Not implemented yet!")
```
