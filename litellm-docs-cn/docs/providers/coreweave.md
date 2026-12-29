---
title: LiteLLM 上的 CoreWeave Serverless 推理
sidebar_label: CoreWeave
description: 使用 Forge API 密钥，通过 LiteLLM Python SDK 或代理向 CoreWeave Serverless Inference 发送对话补全请求。
---

# CoreWeave Serverless 推理

<SinceVersion v="1.116.0" />

先在 [CoreWeave Forge 设置页](https://forge.coreweave.com/settings)创建 API 密钥，并设置 `FORGE_API_KEY` 环境变量。LiteLLM 默认使用 `https://api.inference.wandb.ai/v1`。

在 [CoreWeave 模型 ID](https://docs.coreweave.com/products/inference/serverless/models) 前加上 `coreweave/` 前缀。例如使用 Qwen 4 时，设置 `model="coreweave/Qwen/Qwen4-35B-A3B"`，LiteLLM 会把 `Qwen/Qwen4-35B-A3B` 发给 CoreWeave。

## 列出可用模型

设置 `check_provider_endpoint=True` 即可查询 [CoreWeave 的模型端点](https://docs.coreweave.com/products/inference/serverless/api-reference)，LiteLLM 会缓存查询结果。不设该选项时，LiteLLM 使用自带的模型目录。

```python
from litellm import get_valid_models

models = get_valid_models(custom_llm_provider="coreweave", check_provider_endpoint=True)
print(*models, sep="\n")
```

返回的每个 ID 都带 `coreweave/` 前缀，可直接传给 `completion`。

## Python SDK

```python
from litellm import completion

response = completion(
    model="coreweave/Qwen/Qwen4-35B-A3B",
    messages=[{"role": "user", "content": "Explain a solar eclipse in one sentence."}],
)
print(response.choices[0].message.content)
```

SDK 的密钥取值顺序为：显式传入的 `api_key` 参数优先，其次 `FORGE_API_KEY`，再次 `COREWEAVE_API_KEY`。如果你用的是 `WANDB_API_KEY`，请参阅 [以 `wandb/` 前缀使用 CoreWeave](./wandb_inference.md)。

## LoRA 适配器

要使用 [CoreWeave LoRA 适配器](https://docs.coreweave.com/products/inference/serverless/lora)，在完整的 artifact URI 前加 `coreweave/` 前缀。例如设置 `model="coreweave/wandb-artifact:///team/project/adapter:v0"`，并把 `team/project/adapter:v0` 替换成你的 artifact 路径和版本；注意保留 `wandb-artifact:` 后面的全部三个斜杠。

如果该适配器支持工具调用，就像基础模型那样传入 `tools` 和 `tool_choice` 即可。即使适配器不在 LiteLLM 的模型列表里，这两个参数也会被原样转发。

## LiteLLM 代理

### 通过代理发现模型

要让 `GET /v1/models` 列出当前目录，可使用[通配部署](../proxy/model_discovery.md)，并在该部署上设置 `check_provider_endpoint`。通配部署还能把请求路由到新上线的模型。如果只想开放特定模型，请改用下文的单独别名。

```yaml
model_list:
  - model_name: coreweave/*
    litellm_params:
      model: coreweave/*
      api_key: os.environ/FORGE_API_KEY
      check_provider_endpoint: true
```

### 配置单个模型

把下面内容保存为 `config.yaml`。代理会从自身环境读取 Forge 密钥，客户端则可以用 `qwen4-35b-a3b` 或 `glm-5.3-flash` 作为模型名。

```yaml
model_list:
  - model_name: qwen4-35b-a3b
    litellm_params:
      model: coreweave/Qwen/Qwen4-35B-A3B
      api_key: os.environ/FORGE_API_KEY
  - model_name: glm-5.3-flash
    litellm_params:
      model: coreweave/zai-org/GLM-5.3-Flash
      api_key: os.environ/FORGE_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

把 `LITELLM_MASTER_KEY` 设成另一个以 `sk-` 开头的独立密钥，然后启动代理。

```bash
litellm --config config.yaml --host 127.0.0.1
```

另开一个终端，为本次本地测试把 `LITELLM_API_KEY` 设成同一个主密钥，再用模型别名向代理发起流式请求。

```bash
curl -N http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen4-35b-a3b",
    "messages": [{"role": "user", "content": "Explain a solar eclipse in one sentence."}],
    "stream": true
  }'
```

## 成本估算

对已收录的模型，LiteLLM 会按未缓存输入、缓存输入与输出 token 估算花费。要查看费率，可在 [CoreWeave 目录](https://trace.wandb.ai/inference/modelsdev/models)的 `coreweave.models` 下找到去掉 `coreweave/` 前缀的模型 ID，其中 `cost` 字段的 `input`、`cache_read` 与 `output` 单位都是美元每百万 token。

对于未收录的适配器，请在[代理上配置价格](../proxy/custom_pricing.md)以追踪其成本。
