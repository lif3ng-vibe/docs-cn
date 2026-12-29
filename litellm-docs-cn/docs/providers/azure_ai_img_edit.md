---
title: "通过 LiteLLM 进行 Azure AI 图像编辑"
sidebar_label: "Azure AI 图像编辑"
description: "在 Python SDK 或 AI 网关上，用 FLUX.1 Kontext Pro、FLUX 2 Pro、FLUX 2 Flex 或 gpt-image 部署，通过文字提示词在 Azure AI 上编辑图像。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Azure AI 图像编辑

Azure AI 借助 Black Forest Labs 的 FLUX 模型与 OpenAI 的 gpt-image 模型提供强大的图像编辑能力，可以用文字修改现有图像。

## 概览

| 属性 | 说明 |
|----------|---------|
| 描述 | Azure AI 图像编辑使用 FLUX 与 gpt-image 模型，根据文本提示词编辑图像。 |
| LiteLLM 提供商路由 | `azure_ai/` |
| 提供商文档 | [Azure AI FLUX 模型 ↗](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/black-forest-labs-flux-1-kontext-pro-and-flux1-1-pro-now-available-in-azure-ai-f/4434659) |
| 支持的操作 | [`/images/edits`](#图像编辑) |

## 设置

### API 密钥与 Base URL 和 API 版本

```python showLineNumbers
# Set your Azure AI API credentials
import os
os.environ["AZURE_AI_API_KEY"] = "your-api-key-here"
os.environ["AZURE_AI_API_BASE"] = "your-azure-ai-endpoint"  # e.g., https://your-endpoint.eastus2.inference.ai.azure.com/
os.environ["AZURE_AI_API_VERSION"] = "2025-04-01-preview"  # Example API version
```

在 [Azure AI Studio](https://ai.azure.com/) 获取 API 密钥和端点。

## 支持的模型

| 模型名称 | 说明 | 单张图片成本 |
|------------|-------------|----------------|
| `azure_ai/FLUX.1-Kontext-pro` | FLUX 1 Kontext Pro 模型，上下文理解能力更强，适合编辑场景 | $0.04 |
| `azure_ai/flux.2-pro` | FLUX 2 Pro，每次编辑最多 8 张参考图 | $0.04 |
| `azure_ai/FLUX.2-flex` | FLUX 2 Flex，每次编辑最多 10 张参考图，`guidance` 与 `steps` 可调 | $0.05/百万像素（1024x1024 下为 $0.052） |
| `azure_ai/gpt-image-2.5-flare` | 部署到你 Foundry 资源上的 OpenAI gpt-image 2.5 Flare | 按输入与输出 token 计费 |
| `azure_ai/<your deployment name>` | 任何其他 Foundry 部署（例如你自己命名的 gpt-image 部署） | 请设置 `model_info.base_model`，参见 [gpt-image 模型](#gpt-image-模型) |

FLUX 2 编辑请求走的是与 FLUX 2 生成相同的模型专属 Black Forest Labs 路由（`/providers/blackforestlabs/v1/flux-2-pro` 或 `/providers/blackforestlabs/v1/flux-2-flex`），参考图以 base64 形式放在 JSON 请求体里，而不是 multipart 表单数据。把多个文件组成列表传给 `image`，即可同时参照多张参考图进行编辑。模型名匹配不区分大小写，所以 `azure_ai/flux.2-flex` 也能用。

### gpt-image 模型

<SinceVersion v="1.111.0" />

GPT 图像编辑请求会发往你 Foundry 资源的 `/openai/deployments/<deployment>/images/edits` 路由（与 Azure OpenAI 使用的路由相同）。LiteLLM 会把所有既非 FLUX 也非 MAI 的 `azure_ai/` 模型路由到该路由，因此 `azure_ai/` 后面跟你的部署名即可，无论你把部署命名成什么。请把 `api_base` 设为你的 Foundry 资源（例如 `https://<your-resource>.services.ai.azure.com`）。

不设置 `api_version` 时，LiteLLM 会发送 `2025-04-01-preview`，因为 Foundry 对 `2025-02-01-preview` 与 `2025-03-01-preview` 上的编辑请求返回 404。如果设置了版本，就会原样发送；LiteLLM 依次从模型的 `api_version`、`AZURE_AI_API_VERSION`、`litellm.api_version` 读取。可以设置 `api_version: v1`，让编辑请求改走 Foundry 的 `/openai/v1/images/edits` 路由。

你自己命名的部署不会出现在 LiteLLM 的成本映射里，因此在把 `model_info.base_model` 设置为该部署服务的模型（例如 `azure/gpt-image-2.5-flare`）之前，LiteLLM 不会为它记录成本。详见[自定义定价](../proxy/custom_pricing.md)。

LiteLLM 的认证顺序是：先模型的 `api_key`，再 `litellm.api_key`，再 `AZURE_AI_API_KEY`，最后才是模型的 Entra ID 凭证。设置了 `AZURE_AI_API_KEY` 时它优先于模型的 Entra ID 凭证，所以如果模型应当用 Entra ID 登录，请把它留空。

## 图像编辑

### 用法 - LiteLLM Python SDK

<Tabs>
<TabItem value="basic-edit" label="基础用法">

```python showLineNumbers title="Basic Image Editing"
import os
import base64
from pathlib import Path

import litellm

# Set your API credentials
os.environ["AZURE_AI_API_KEY"] = "your-api-key-here"
os.environ["AZURE_AI_API_BASE"] = "your-azure-ai-endpoint"
os.environ["AZURE_AI_API_VERSION"] = "2025-04-01-preview"

# Edit an image with a prompt
response = litellm.image_edit(
    model="azure_ai/FLUX.1-Kontext-pro",
    image=open("path/to/your/image.png", "rb"),
    prompt="Add a winter theme with snow and cold colors",
    api_base=os.environ["AZURE_AI_API_BASE"],
    api_key=os.environ["AZURE_AI_API_KEY"],
    api_version=os.environ["AZURE_AI_API_VERSION"]
)

img_base64 = response.data[0].get("b64_json")
img_bytes = base64.b64decode(img_base64)
path = Path("edited_image.png")
path.write_bytes(img_bytes)
```

</TabItem>

<TabItem value="async-edit" label="异步用法">

```python showLineNumbers title="Async Image Editing"
import os
import base64
from pathlib import Path

import litellm
import asyncio

# Set your API credentials
os.environ["AZURE_AI_API_KEY"] = "your-api-key-here"
os.environ["AZURE_AI_API_BASE"] = "your-azure-ai-endpoint"
os.environ["AZURE_AI_API_VERSION"] = "2025-04-01-preview"

async def edit_image():
    # Edit image asynchronously
    response = await litellm.aimage_edit(
        model="azure_ai/FLUX.1-Kontext-pro",
        image=open("path/to/your/image.png", "rb"),
        prompt="Make this image look like a watercolor painting",
        api_base=os.environ["AZURE_AI_API_BASE"],
        api_key=os.environ["AZURE_AI_API_KEY"],
        api_version=os.environ["AZURE_AI_API_VERSION"]
    )
    img_base64 = response.data[0].get("b64_json")
    img_bytes = base64.b64decode(img_base64)
    path = Path("async_edited_image.png")
    path.write_bytes(img_bytes)

# Run the async function
asyncio.run(edit_image())
```

</TabItem>

<TabItem value="advanced-edit" label="高级参数">

```python showLineNumbers title="Advanced Image Editing with Parameters"
import os
import base64
from pathlib import Path

import litellm

# Set your API credentials
os.environ["AZURE_AI_API_KEY"] = "your-api-key-here"
os.environ["AZURE_AI_API_BASE"] = "your-azure-ai-endpoint"
os.environ["AZURE_AI_API_VERSION"] = "2025-04-01-preview"

# Edit image with additional parameters
response = litellm.image_edit(
    model="azure_ai/FLUX.1-Kontext-pro",
    image=open("path/to/your/image.png", "rb"),
    prompt="Add magical elements like floating crystals and mystical lighting",
    api_base=os.environ["AZURE_AI_API_BASE"],
    api_key=os.environ["AZURE_AI_API_KEY"],
    api_version=os.environ["AZURE_AI_API_VERSION"],
    n=1
)
img_base64 = response.data[0].get("b64_json")
img_bytes = base64.b64decode(img_base64)
path = Path("advanced_edited_image.png")
path.write_bytes(img_bytes)
```

</TabItem>

<TabItem value="flux2-multi-edit" label="FLUX 2 多参考图">

```python showLineNumbers title="FLUX 2 Flex Edit with Several Reference Images"
import os
import base64
from pathlib import Path

import litellm

os.environ["AZURE_AI_API_KEY"] = "your-api-key-here"
os.environ["AZURE_AI_API_BASE"] = "your-azure-ai-endpoint"  # e.g., https://your-resource.services.ai.azure.com

# FLUX 2 Flex accepts up to 10 reference images, FLUX 2 Pro up to 8
response = litellm.image_edit(
    model="azure_ai/FLUX.2-flex",
    image=[open("subject.png", "rb"), open("style.png", "rb")],
    prompt="Render the subject from the first image in the style of the second",
    api_base=os.environ["AZURE_AI_API_BASE"],
    api_key=os.environ["AZURE_AI_API_KEY"],
    api_version="preview",
    size="1024x1024",
    guidance=4.5,
    steps=32,
)
img_bytes = base64.b64decode(response.data[0].get("b64_json"))
Path("flux2_edited_image.png").write_bytes(img_bytes)
```

</TabItem>

<TabItem value="gpt-image-edit" label="gpt-image">

```python showLineNumbers title="gpt-image Edit on Azure AI Foundry"
import os
import base64
from pathlib import Path

import litellm

os.environ["AZURE_AI_API_KEY"] = "your-api-key-here"
os.environ["AZURE_AI_API_BASE"] = "your-azure-ai-endpoint"  # e.g., https://your-resource.services.ai.azure.com

response = litellm.image_edit(
    model="azure_ai/gpt-image-2.5-flare",
    image=open("path/to/your/image.png", "rb"),
    prompt="Make the background green",
    size="1024x1024",
    quality="low",
)
img_bytes = base64.b64decode(response.data[0].get("b64_json"))
Path("gpt_image_edited.png").write_bytes(img_bytes)
```

</TabItem>
</Tabs>

### 用法 - LiteLLM 代理服务器

#### 1. 配置 config.yaml

```yaml showLineNumbers title="Azure AI Image Editing Configuration"
model_list:
  - model_name: azure-flux-kontext-edit
    litellm_params:
      model: azure_ai/FLUX.1-Kontext-pro
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE
      api_version: os.environ/AZURE_AI_API_VERSION
    model_info:
      mode: image_edit

  - model_name: azure-flux-2-flex-edit
    litellm_params:
      model: azure_ai/FLUX.2-flex
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE
      api_version: preview
    model_info:
      mode: image_edit

  - model_name: azure-gpt-image-edit
    litellm_params:
      model: azure_ai/gpt-image-2.5-flare
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE
    model_info:
      mode: image_edit

  - model_name: azure-gpt-image-custom-edit
    litellm_params:
      model: azure_ai/my-image-editor  # a gpt-image-2.5-flare deployment under your own name
      api_key: os.environ/AZURE_AI_API_KEY
      api_base: os.environ/AZURE_AI_API_BASE
    model_info:
      mode: image_edit
      base_model: azure/gpt-image-2.5-flare

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

#### 2. 启动 LiteLLM 代理服务器

```bash showLineNumbers title="Start LiteLLM Proxy Server"
litellm --config /path/to/config.yaml

# RUNNING on http://0.0.0.0:4000
```

#### 3. 使用 OpenAI Python SDK 发起图像编辑请求

<Tabs>
<TabItem value="openai-edit-sdk" label="OpenAI SDK">

```python showLineNumbers title="Azure AI Image Editing via Proxy - OpenAI SDK"
from openai import OpenAI

# Initialize client with your proxy URL
client = OpenAI(
    base_url="http://localhost:4000",  # Your proxy URL
    api_key="sk-<your-litellm-api-key>"                  # Your proxy API key
)

# Edit image with FLUX Kontext Pro
response = client.images.edit(
    model="azure-flux-kontext-edit",
    image=open("path/to/your/image.png", "rb"),
    prompt="Transform this image into a beautiful oil painting style",
)

img_base64 = response.data[0].b64_json
img_bytes = base64.b64decode(img_base64)
path = Path("proxy_edited_image.png")
path.write_bytes(img_bytes)
```

</TabItem>

<TabItem value="litellm-edit-sdk" label="LiteLLM SDK">

```python showLineNumbers title="Azure AI Image Editing via Proxy - LiteLLM SDK"
import litellm

# Edit image through proxy
response = litellm.image_edit(
    model="litellm_proxy/azure-flux-kontext-edit",
    image=open("path/to/your/image.png", "rb"),
    prompt="Add a mystical forest background with magical creatures",
    api_base="http://localhost:4000",
    api_key="sk-<your-litellm-api-key>"
)

img_base64 = response.data[0].b64_json
img_bytes = base64.b64decode(img_base64)
path = Path("proxy_edited_image.png")
path.write_bytes(img_bytes)
```

</TabItem>

<TabItem value="curl-edit" label="cURL">

```bash showLineNumbers title="Azure AI Image Editing via Proxy - cURL"
curl --location 'http://localhost:4000/v1/images/edits' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--form 'model="azure-flux-kontext-edit"' \
--form 'prompt="Convert this image to a vintage sepia tone with old-fashioned effects"' \
--form 'image=@"path/to/your/image.png"'
```

</TabItem>
</Tabs>

## 支持的参数

Azure AI 图像编辑支持以下 OpenAI 兼容参数：

| 参数 | 类型 | 说明 | 默认值 | 示例 |
|-----------|------|-------------|---------|---------|
| `image` | file | 要编辑的图片文件 | Required | File object or binary data |
| `prompt` | string | 描述期望改动的文字 | Required | `"Add snow and winter elements"` |
| `model` | string | 用于编辑的 FLUX 或 gpt-image 模型 | Required | `"azure_ai/FLUX.1-Kontext-pro"` |
| `n` | integer | 生成的图像（编辑结果）数量。仅支持 `1` | `1` | `1` |
| `api_base` | string | 你的 Azure AI 端点 URL | Required | `"https://your-endpoint.eastus2.inference.ai.azure.com/"` |
| `api_key` | string | 你的 Azure AI API 密钥 | Required | Environment variable or direct value |
| `api_version` | string | Azure AI 的 API 版本 | FLUX 必填；gpt-image 为 `2025-04-01-preview` | `"2025-04-01-preview"` |

FLUX 2 Pro 和 FLUX 2 Flex 的编辑请求接受与 [FLUX 2 生成](./azure_ai_img#flux-2-参数)相同的参数：`size`（或 `width` 与 `height`）、`output_format`、`seed`、`safety_tolerance`、`aspect_ratio`，Flex 还支持 `guidance` 和 `steps`。OpenAI 独有的 `user`、`quality`、`background`、`moderation`、`output_compression` 字段会被接受但直接丢弃，设置了这些字段的 OpenAI SDK 客户端仍能正常工作。

GPT 图像编辑接受与 OpenAI 图像编辑相同的参数。

## 入门

1. 在 [Azure AI Studio](https://ai.azure.com/) 注册账号
2. 在 Azure AI Studio 工作区部署一个 FLUX 或 gpt-image 模型
3. 从部署详情中获取 API 密钥和端点
4. 设置 `AZURE_AI_API_KEY`、`AZURE_AI_API_BASE` 和 `AZURE_AI_API_VERSION` 环境变量
5. 准备好原始图片
6. 使用 `litellm.image_edit()` 通过文字指令修改图片

## 更多资源

- [Azure AI Studio 文档](https://docs.microsoft.com/en-us/azure/ai-services/)
- [FLUX 模型发布公告](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/black-forest-labs-flux-1-kontext-pro-and-flux1-1-pro-now-available-in-azure-ai-f/4434659)
