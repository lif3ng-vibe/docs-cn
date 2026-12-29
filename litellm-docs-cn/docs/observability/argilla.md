---
title: "Argilla 记录 LiteLLM 日志：构建 LLM 数据集"
sidebar_label: "Argilla"
description: "把 LiteLLM 调用从 Python SDK 或 AI 网关记录到 Argilla 数据集以构建标注数据，含字段映射与记录调用的采样率。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Argilla

Argilla 是一款面向 AI 工程师与领域专家的协作式标注工具，帮助他们为项目构建高质量数据集。


## 入门

要把日志数据写入 Argilla，首先需要部署 Argilla 服务器。如果尚未部署，请按照[这里](https://docs.argilla.io/latest/getting_started/quickstart/)的说明操作。

接下来，你需要配置并创建 Argilla 数据集。

```python
import argilla as rg

client = rg.Argilla(api_url="<api_url>", api_key="<api_key>")

settings = rg.Settings(
    guidelines="These are some guidelines.",
    fields=[
        rg.ChatField(
            name="user_input",
        ),
        rg.TextField(
            name="llm_output",
        ),
    ],
    questions=[
        rg.RatingQuestion(
            name="rating",
            values=[1, 2, 3, 4, 5, 6, 7],
        ),
    ],
)

dataset = rg.Dataset(
    name="my_first_dataset",
    settings=settings,
)

dataset.create()
```

更多配置方式请参考 [Argilla 文档](https://docs.argilla.io/latest/how_to_guides/dataset/)。


## 用法

<Tabs>
<TabItem value="sdk" label="SDK">

```python
import os
import litellm
from litellm import completion

# add env vars
os.environ["ARGILLA_API_KEY"]="argilla.apikey"
os.environ["ARGILLA_BASE_URL"]="http://localhost:6900"
os.environ["ARGILLA_DATASET_NAME"]="my_first_dataset"   
os.environ["OPENAI_API_KEY"]="sk-proj-..."

litellm.callbacks = ["argilla"]

# add argilla transformation object
litellm.argilla_transformation_object = {
    "user_input": "messages", # 👈 key= argilla field, value = either message (argilla.ChatField) | response (argilla.TextField)
    "llm_output": "response"
}

## LLM CALL ## 
response = completion(
    model="{{openai_small}}",
    messages=[{"role": "user", "content": "Hello, how are you?"}],
)
```

</TabItem>

<TabItem value="proxy" label="PROXY">

```yaml
litellm_settings:
  callbacks: ["argilla"]
  argilla_transformation_object:
    user_input: "messages" # 👈 key= argilla field, value = either message (argilla.ChatField) | response (argilla.TextField)
    llm_output: "response"
```

</TabItem>
</Tabs>

## 输出示例

<Image img={require('../../img/argilla.png')} />

## 为 Argilla 调用添加采样率

如果只想记录一部分调用到 Argilla，可以在环境变量中加入 `ARGILLA_SAMPLING_RATE`。

```bash
ARGILLA_SAMPLING_RATE=0.1 # log 10% of calls to argilla
```
