---
title: "使用 `wandb/` 前缀的 CoreWeave Serverless Inference"
sidebar_label: "CoreWeave (wandb)"
description: "沿用现有的 WANDB_API_KEY 使用 CoreWeave Serverless Inference，用 wandb 前缀列出可用模型并发送对话请求。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 使用 `wandb/` 前缀的 CoreWeave Serverless Inference

现有的 `wandb/` 模型 ID 与 `WANDB_API_KEY` 可以继续使用。新的 [CoreWeave Serverless Inference 集成](./coreweave.md)请使用 `coreweave/` 与 `FORGE_API_KEY`。

## API 密钥

在 LiteLLM 运行的环境中设置 `WANDB_API_KEY`。默认 API base 为 `https://api.inference.wandb.ai/v1`。

## 列出可用模型

<SinceVersion v="1.116.0" />

使用下面的调用向 CoreWeave 查询[可用模型](https://docs.coreweave.com/products/inference/serverless/models)。LiteLLM 会缓存结果，并在每个 ID 前带上 `wandb/` 前缀。

```python
from litellm import get_valid_models

models = get_valid_models(custom_llm_provider="wandb", check_provider_endpoint=True)
print(*models, sep="\n")
```

## 文本生成

```python
from litellm import completion

response = completion(
    model="wandb/Qwen/Qwen4-35B-A3B",
    messages=[
        {
            "role": "user",
            "content": "Name a planet in our solar system.",
        }
    ],
)
print(response)
```

## 流式

```python
from litellm import completion

response = completion(
    model="wandb/Qwen/Qwen4-35B-A3B",
    messages=[
        {
            "role": "user",
            "content": "Name a planet in our solar system.",
        }
    ],
    stream=True,
)

for chunk in response:
    print(chunk)
```

## LiteLLM 代理

要做[实时模型发现](./coreweave.md#通过代理发现模型)，请在两个 model 字段中都填 `wandb/*`，密钥用 `os.environ/WANDB_API_KEY`。要只提供单个模型，请配置别名。

1. 保存代理配置。

  ```yaml
  model_list:
    - model_name: my-model
      litellm_params:
        model: wandb/Qwen/Qwen4-35B-A3B
        api_key: os.environ/WANDB_API_KEY
  ```
2. 启动代理。
  ```bash
  litellm --config config.yaml --host 127.0.0.1
  ```

3. 把 `LITELLM_API_KEY` 设为你的代理密钥，然后发送请求。

  <Tabs>

  <TabItem value="openai" label="OpenAI Python v1.0.0+">

  ```python
  import os
  import openai
  client = openai.OpenAI(
      api_key=os.environ["LITELLM_API_KEY"],
      base_url="http://127.0.0.1:4000/v1"
  )

  response = client.chat.completions.create(
      model="my-model",
      messages = [
          {
              "role": "user",
              "content": "Name a planet in our solar system."
          }
      ],
  )

  print(response)
  ```
  </TabItem>

  <TabItem value="curl" label="curl">

  ```shell
  curl --location 'http://127.0.0.1:4000/v1/chat/completions' \
      --header "Authorization: Bearer $LITELLM_API_KEY" \
      --header 'Content-Type: application/json' \
      --data '{
      "model": "my-model",
      "messages": [
          {
          "role": "user",
          "content": "Name a planet in our solar system."
          }
      ]
  }'
  ```
  </TabItem>

  </Tabs>

## 支持的参数

参数支持情况取决于你选择的 CoreWeave 模型。

### 对话补全参数

| 参数 | 类型 | 说明 |
| --------- | ---- | ----------- |
| frequency_penalty | number | 根据 token 在文本中出现的频率对新 token 进行惩罚 |
| function_call | string/object | 控制模型调用函数的方式 |
| functions | array | 模型可为其生成 JSON 输入的函数列表 |
| logit_bias | map | 调整指定 token 出现的可能性 |
| max_tokens | integer | 生成的最大 token 数 |
| n | integer | 生成的补全数量 |
| presence_penalty | number | 根据 token 是否已出现在文本中对其进行惩罚 |
| response_format | object | 响应的格式，例如 `{"type": "json"}` |
| seed | integer | 用于确定性结果的采样种子 |
| stop | string/array | API 停止生成 token 的停止序列 |
| stream | boolean | 是否以流式返回响应 |
| temperature | number | 控制随机性（0-2） |
| top_p | number | 控制核采样（nucleus sampling） |


## 错误处理

CoreWeave 会通过 LiteLLM 返回以下错误。

| 错误码 | 报错信息 | 原因 | 解决办法 |
| ---------- | ------- | ----- | -------- |
| 401 | Authentication failed | 认证凭据有误，或 W&B 项目的实体名和/或项目名不正确。 | 请确认 API 密钥正确，且 W&B 项目名与实体名填写无误。 |
| 403 | Country, region, or territory not supported | 从不支持的地区访问 API。 | 请参阅[地域限制](https://docs.wandb.ai/guides/inference/usage-limits/#geographic-restrictions)。 |
| 429 | Concurrency limit reached for requests | 并发请求过多。 | 请减少并发请求数或提高限额。更多信息参见[用量信息与限额](https://docs.wandb.ai/guides/inference/usage-limits/)。 |
| 429 | You exceeded your current quota, please check your plan and billing details | 额度已用尽，或已达每月消费上限。 | 请获取更多额度或提高限额。更多信息参见[用量信息与限额](https://docs.wandb.ai/guides/inference/usage-limits/)。 |
| 429 | Personal account unsupported | 使用的是个人账户。 | 请按照[下方说明](#错误-429不支持个人实体)采取临时解决方法。 |
| 500 | The server had an error while processing your request | 服务器内部错误。 | 请稍候重试；若问题持续存在，请联系支持团队。 |
| 503 | The engine is currently overloaded, please try again later | 服务器流量过高。 | 请稍等片刻后重试请求。 |


### 错误 429：不支持个人实体

如果你的 W&B 密钥属于个人账户，请选择一个团队项目来做推理。

把 `openai-project` 请求头设为你的团队与项目：

```python
response = completion(
    model="wandb/Qwen/Qwen4-35B-A3B",
    extra_headers={"openai-project": "team_name/project_name"},
    # ...
)
```

更多信息参见[个人实体不受支持](https://docs.wandb.ai/guides/inference/usage-limits/#personal-entities-unsupported)。

在 LiteLLM 中使用自定义请求头的更多方式，参见 https://docs.litellm.ai/docs/proxy/request_headers。
