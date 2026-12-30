---
title: "通过 LiteLLM 使用 Azure OpenAI 视频生成（Sora）"
sidebar_label: "Azure 视频生成"
description: "在 Python SDK 或 AI 网关上，通过 LiteLLM 在 Azure OpenAI 上用 Sora 生成视频：获取视频内容、混剪视频并追踪按秒计费的成本。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Azure 视频生成

LiteLLM 完整支持 Azure OpenAI 的视频生成模型（包括 Sora），提供端到端集成。

| 属性 | 说明 |
|-------|-------|
| 描述 | Azure OpenAI 的视频生成模型，包括 Sora-2 |
| LiteLLM 提供商路由 | `azure/` |
| 支持的模型 | `sora-2` |
| 成本追踪 | ✅ 按时长计价（每秒 $0.10） |
| 日志支持 | ✅ 完整的请求/响应日志 |
| 防护栏支持 | ✅ 内容审核与安全检查 |
| 代理服务器支持 | ✅ 完整的代理集成，支持虚拟密钥 |
| 花费管理 | ✅ 预算追踪与速率限制 |
| 提供商文档链接 | [Azure OpenAI 视频生成 ↗](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/video-generation) |

## 快速上手

### 必需的 API 密钥

```python
import os 
os.environ["AZURE_OPENAI_API_KEY"] = "your-azure-api-key"
os.environ["AZURE_API_BASE"] = "https://your-resource.openai.azure.com/"
```

### 基本用法

```python
from litellm import video_generation, video_status, video_content
import os
import time

os.environ["AZURE_OPENAI_API_KEY"] = "your-azure-api-key"
os.environ["AZURE_API_BASE"] = "https://your-resource.openai.azure.com/"

# Generate video
response = video_generation(
    model="azure/sora-2",
    prompt="A cat playing with a ball of yarn in a sunny garden",
    seconds="8",
    size="720x1280"
)

print(f"Video ID: {response.id}")
print(f"Initial Status: {response.status}")

# Check status until video is ready
while True:
    status_response = video_status(
        video_id=response.id
    )
    
    print(f"Current Status: {status_response.status}")
    
    if status_response.status == "completed":
        break
    elif status_response.status == "failed":
        print("Video generation failed")
        break
    
    time.sleep(10)  # Wait 10 seconds before checking again

# Download video content when ready
video_bytes = video_content(
    video_id=response.id
)

# Save to file
with open("generated_video.mp4", "wb") as f:
    f.write(video_bytes)
```

## 用法 - LiteLLM 代理服务器

下面演示如何通过 LiteLLM 代理服务器调用 Azure 视频生成模型

### 1. 将密钥保存到环境变量

```bash
export AZURE_OPENAI_API_KEY="your-azure-api-key"
export AZURE_API_BASE="https://your-resource.openai.azure.com/"
```

### 2. 启动代理

<Tabs>
<TabItem value="config" label="config.yaml">

```yaml
model_list:
  - model_name: azure-sora-2
    litellm_params:
      model: azure/sora-2
      api_key: os.environ/AZURE_OPENAI_API_KEY
      api_base: os.environ/AZURE_API_BASE
```

</TabItem>
<TabItem value="cli" label="CLI">

```bash
$ litellm --model azure/sora-2

# Server running on http://0.0.0.0:4000
```

</TabItem>

</Tabs>

### 3. 测试

<Tabs>
<TabItem value="Curl" label="Curl 请求">

```shell
curl --location 'http://0.0.0.0:4000/v1/videos' \
--header 'Content-Type: application/json' \
--header "Authorization: Bearer $LITELLM_API_KEY" \
--data '{
    "model": "azure-sora-2",
    "prompt": "A cat playing with a ball of yarn in a sunny garden",
    "seconds": "8",
    "size": "720x1280"
}'
```

</TabItem>
<TabItem value="openai" label="OpenAI v1.0.0+">

```python
import openai
client = openai.OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000"
)

# request sent to model set on litellm proxy, `litellm --model`
response = client.videos.create(
    model="azure-sora-2",
    prompt="A cat playing with a ball of yarn in a sunny garden",
    seconds=8,
    size="720x1280"
)

print(response)
```

</TabItem>
</Tabs>

## 支持的模型

| 模型名称 | 
|------------|
| sora-2 | 
|sora-2-pro |
|sora-2-pro-high-res|


## 日志与可观测性

### 请求/响应日志

所有视频生成请求都会被自动记录，内容包括：

- **请求详情**：提示词、模型、时长、尺寸
- **响应详情**：视频 ID、状态、创建时间
- **成本追踪**：按时长计价的费用计算
- **性能指标**：请求延迟、处理耗时

### 日志提供商

视频生成兼容所有 LiteLLM 日志提供商：

- **Datadog**：实时监控与告警
- **Helicone**：请求追踪与调试
- **LangSmith**：LangChain 集成与追踪
- **自定义 webhook**：将日志发送到你自己的端点

**示例：启用 Datadog 日志**

```yaml
general_settings:
  alerting: ["datadog"]
  datadog_api_key: os.environ/DATADOG_API_KEY
```


## 视频生成参数

- `prompt`（必填）：描述所需视频的文字
- `model`（可选）：要使用的模型，默认为 "azure/sora-2"
- `seconds`（可选）：视频时长（秒），如 "8"、"16"
- `size`（可选）：视频尺寸，如 "720x1280"、"1280x720"
- `input_reference`（可选）：用于视频编辑的参考图像
- `user`（可选）：用于追踪的用户标识符

## 获取视频内容

```python
# Download video content
video_bytes = video_content(
    video_id="video_1234567890"
)

# Save to file
with open("video.mp4", "wb") as f:
    f.write(video_bytes)
```

## 完整工作流

```python
import litellm
import time

def generate_and_download_video(prompt):
    # Step 1: Generate video
    response = litellm.video_generation(
        prompt=prompt,
        model="azure/sora-2",
        seconds="8",
        size="720x1280"
    )
    
    video_id = response.id
    print(f"Video ID: {video_id}")
    
    # Step 2: Wait for processing (in practice, poll status)
    time.sleep(30)
    
    # Step 3: Download video
    video_bytes = litellm.video_content(
        video_id=video_id
    )
    
    # Step 4: Save to file
    with open(f"video_{video_id}.mp4", "wb") as f:
        f.write(video_bytes)
    
    return f"video_{video_id}.mp4"

# Usage
video_file = generate_and_download_video(
    "A cat playing with a ball of yarn in a sunny garden"
)
```

## 视频混剪（视频编辑）

```python
# Video editing with reference image
response = litellm.video_remix(
    video_id="video_456",
    prompt="Make the cat jump higher",
    input_reference=open("path/to/image.jpg", "rb"),  # Reference image as file object
    seconds="8"
)

print(f"Video ID: {response.id}")
```

## 错误处理

```python
from litellm.exceptions import BadRequestError, AuthenticationError

try:
    response = video_generation(
        prompt="A cat playing with a ball of yarn",
        model="azure/sora-2"
    )
except AuthenticationError as e:
    print(f"Authentication failed: {e}")
except BadRequestError as e:
    print(f"Bad request: {e}")
```
