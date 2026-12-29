---
title: "通过 LiteLLM 进行 Bedrock 图像生成"
sidebar_label: "AWS Bedrock - 图像生成"
description: "通过 LiteLLM SDK 或 AI 网关，在 AWS Bedrock 上使用 Stability AI 模型生成图像。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# AWS Bedrock - 图像生成

通过 Bedrock 使用 Stability AI 模型生成图像。示例使用 `us-west-2` 中的 Stable Image Core 1.0。AWS 已将该模型列为[旧版（legacy）](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle-legacy.html)，使用前请确认你的账户拥有访问权限。

<SinceVersion v="1.115.0" /> LiteLLM 不再为已停用的 Amazon Nova Canvas 模型转换图像生成与编辑请求。请把生成请求切换到下文支持的模型，把编辑请求切换到受支持的 Stability AI 编辑模型。

## 支持的模型

| 模型名称              | 调用方式                               | 成本追踪 |
|-------------------------|---------------------------------------------|---------------|
| Stable Image Core 1.0 | `image_generation(model="bedrock/stability.stable-image-core-v1:1", prompt=prompt, aws_region_name="us-west-2")` | ✅ |

## 用法

<Tabs>
<TabItem value="sdk" label="SDK">

### 基本用法

```python
import os
from litellm import image_generation

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = "us-west-2"

response = image_generation(
    prompt="A cute baby sea otter",
    model="bedrock/stability.stable-image-core-v1:1",
)
print(f"response: {response}")
```

### 设置可选参数

```python
import os
from litellm import image_generation

os.environ["AWS_ACCESS_KEY_ID"] = ""
os.environ["AWS_SECRET_ACCESS_KEY"] = ""
os.environ["AWS_REGION_NAME"] = "us-west-2"

response = image_generation(
    prompt="A cute baby sea otter",
    model="bedrock/stability.stable-image-core-v1:1",
    aspect_ratio="16:9",
    seed=30,
)
print(f"response: {response}")
```

</TabItem>
<TabItem value="proxy" label="代理">

### 1. 设置 config.yaml

```yaml
model_list:
  - model_name: bedrock-image-generator
    litellm_params:
      model: bedrock/stability.stable-image-core-v1:1
      aws_region_name: "us-west-2"
      aws_access_key_id: my-id # OPTIONAL - all boto3 auth params supported
      aws_secret_access_key: my-key # OPTIONAL - all boto3 auth params supported
```

### 2. 启动代理

```bash
litellm --config /path/to/config.yaml
```

### 3. 测试

**文生图**：

```bash
curl -L -X POST 'http://0.0.0.0:4000/v1/images/generations' \
-H 'Content-Type: application/json' \
-H 'Authorization: Bearer $LITELLM_VIRTUAL_KEY' \
-d '{
    "model": "bedrock-image-generator",
    "prompt": "A cute baby sea otter"
}'
```

</TabItem>
</Tabs>

## 在图像生成中使用 Inference Profiles

对于用于图像生成的 AWS Bedrock Application Inference Profiles（应用推理配置文件），请把 `model_id` 设为你的推理配置文件 ARN。配合本文示例，请在 `us-west-2` 为 Stable Image Core 1.0 使用配置文件：

<Tabs>
<TabItem value="sdk" label="SDK">

```python
from litellm import image_generation

response = image_generation(
    model="bedrock/stability.stable-image-core-v1:1",
    model_id="<application-inference-profile-arn>",
    aws_region_name="us-west-2",
    prompt="A cute baby sea otter"
)
print(f"response: {response}")
```

</TabItem>
<TabItem value="proxy" label="代理">

```yaml
model_list:
  - model_name: bedrock-image-inference-profile
    litellm_params:
      model: bedrock/stability.stable-image-core-v1:1
      model_id: <application-inference-profile-arn>
      aws_region_name: "us-west-2"
```

</TabItem>
</Tabs>

## 身份验证

图像生成支持所有标准的 Bedrock 身份验证方式，详见 [Bedrock 身份验证](./bedrock#boto3-认证)。
