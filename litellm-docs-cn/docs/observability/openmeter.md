---
title: "OpenMeter 用量计费接入 LiteLLM"
sidebar_label: "OpenMeter"
description: "通过 openmeter 回调与两个环境变量，把 LiteLLM 的成本与用量从 Python SDK 或 AI 网关发送到 OpenMeter 做基于用量的计费。"
---

import Image from '@theme/IdealImage';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# OpenMeter

[OpenMeter](https://openmeter.io/) 是一个面向 AI/云应用的开源基于用量计费方案。它与 Stripe 集成，便于完成计费。

<Image img={require('../../img/openmeter.png')} />

:::info
我们希望知道如何把回调做得更好！欢迎与 LiteLLM [创始人](https://calendly.com/d/4mp-gd3-k5k/berriai-1-1-onboarding-litellm-hosted-version)约聊，或加入我们的 [discord](https://discord.gg/wuPM9dRgDw)
::: 


## 快速开始
只需 2 行代码，即可用 OpenMeter 立刻把你的响应记录到**所有提供商**

从 https://openmeter.cloud/meters 获取你的 OpenMeter API 密钥

```python
litellm.callbacks = ["openmeter"] # logs cost + usage of successful calls to openmeter
```


<Tabs>
<TabItem value="sdk" label="SDK">

```python
# uv add openmeter 
import litellm
import os

# from https://openmeter.cloud
os.environ["OPENMETER_API_ENDPOINT"] = ""
os.environ["OPENMETER_API_KEY"] = ""

# LLM API Keys
os.environ['OPENAI_API_KEY']=""

# set openmeter as a callback, litellm will send the data to openmeter
litellm.callbacks = ["openmeter"] 
 
# openai call
response = litellm.completion(
  model="{{openai_small}}",
  messages=[
    {"role": "user", "content": "Hi 👋 - i'm openai"}
  ]
)
```

</TabItem>
<TabItem value="proxy" label="PROXY">

1. 添加到 Config.yaml
```yaml
model_list:
- litellm_params:
    api_base: https://openai-function-calling-workers.tasslexyz.workers.dev/
    api_key: my-fake-key
    model: openai/my-fake-model
  model_name: fake-openai-endpoint

litellm_settings:
  callbacks: ["openmeter"] # 👈 KEY CHANGE
```

2. 启动代理

```
litellm --config /path/to/config.yaml
```

3. 测试一下！ 

```bash
curl --location 'http://0.0.0.0:4000/chat/completions' \
--header 'Content-Type: application/json' \
--data ' {
      "model": "fake-openai-endpoint",
      "messages": [
        {
          "role": "user",
          "content": "what llm are you"
        }
      ],
    }
'
```

</TabItem>
</Tabs>


<Image img={require('../../img/openmeter_img_2.png')} />
