---
title: 统一分词
sidebar_label: /tokenize
description: 在 /tokenize 请求中选择一个模型，通过同一个 API 获得 vLLM 与 IBM watsonx.ai 的 token 计数、ID 与文本。
---

# /tokenize

传入一个模型名和一段文本给 `/tokenize`，即可获得 token 计数，以及提供商有返回时的 token ID 与文本。通过同一个端点与 JSON 字段，可以选择 vLLM 上的 Llama 或 IBM watsonx.ai 上的 Granite。

## /tokenize 还是 token 计数

用 `/tokenize` 检查某个模型的分词器如何切分文本。对于检查上下文上限或估算输入成本的应用，请用 token 计数 API 携带你计划发送的请求，包括适用时的 messages 与 tools。当 LiteLLM 使用本地分词器或回退方案时，计数可能是估算值。

| API                                                                                                                                | 输入                                                                   | 结果                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------- |
| `/tokenize`、`litellm.tokenize()`、`litellm.atokenize()`                                                                           | 一段文本 | Token 计数，以及提供商有返回时的 token ID 或文本 |
| `/utils/token_counter`                                                                                                             | prompt、messages 或 contents；适用时含 tools 与 system 输入 | `total_tokens` 与元数据。默认使用本地分词器；`?call_endpoint=true` 会在已配置时请求提供商计数 |
| [提供商 token 计数](./count_tokens.md)：`litellm.acount_tokens()`、`/v1/messages/count_tokens`、`/v1/responses/input_tokens` | 采用该 API 格式的消息或输入；适用时含 tools | Token 计数；提供商支持与回退行为见对应指南 |

Python 中的本地计数可用 [`litellm.token_counter()`](./completion/token_usage.md#3-token_counter)，返回整数。`/tokenize` 只接受单个 `prompt` 字符串，不接受带 `messages` 与 `tools` 的完整对话请求。分词调用只返回 token，不生成回答。

### Token 与 token ID

Token 是文本的一个片段：一个词、词的一部分、一个空格或一个标点。分词器维护一张把片段映射到数字 ID 的词表。看这个人造词表节选：

| 文本片段 | Token ID |
| ---------- | -------- |
| `"Hello"`  | `101`    |
| `" world"` | `102`    |

在这个例子里编码 `Hello world` 时，分词器选中 `"Hello"` 与 `" world"`，查出各自的行，并按同样顺序返回 `[101, 102]`。第二个片段包含前导空格。`count` 为 `2`，因为列表有两个条目；`101` 与 `102` 的取值不影响计数。

推理时，模型用每个 ID 查出一个学到的向量：一组代表该 token 的数字。模型处理这些向量来预测下一个 token。`/tokenize` 只暴露 token，不执行推理。使用 ID 时请配合其对应的分词器词表：另一个模型可能采用不同的切分与编号。本表与[响应示例](#响应)使用的都是示意性 ID。

### 使用场景

**查看很大的 token 计数。** 一个很长的标识符或 URL 可能消耗很多 token。读取 `tokens` 看切分结果，再对比提示词两个版本的计数与 token 字符串。

**排查 vLLM 的多余 token。** 分词器可能在文本开头或结尾附加 token。对同一段 prompt 分别用 `add_special_tokens: true` 与 `false` 调用 `/tokenize`，对比计数与 ID，即可看出模型分词器附加了哪些 token。

**检查 vLLM 部署。** 在部署前后用相同的 `add_special_tokens` 设置记录同一 prompt 的 ID。如果 ID 变了，请检查分词器版本与配置。

**替换自建提供商翻译层。** 应用开发者通过 `/tokenize` 选择模型。LiteLLM 负责翻译 vLLM 与 watsonx.ai 的请求和响应，服务团队只需维护提供商凭据与模型设置。

:::info 安装说明

`/tokenize` 需要包含 [LiteLLM PR #48079](https://github.com/BerriAI/litellm/pull/48079) 的构建版本以及已编译的 LiteLLM Rust 扩展。LiteLLM 用 Rust 运行提供商集成，由提供商的分词器计算 token。

:::

## 网关快速上手

本例使用 `meta-llama/Llama-3.1-8B-Instruct`。你的 vLLM 服务器必须以这个名字提供该模型；必要时替换成你服务器的模型名。把 `HOSTED_VLLM_API_BASE` 设为服务器 URL，`HOSTED_VLLM_API_KEY` 设为其 API key，`LITELLM_MASTER_KEY` 设为你的网关密钥。服务器不需要认证时省略 `api_key`。

保存为 `config.yaml`：

```yaml
model_list:
  - model_name: llama-3.1-8b
    litellm_params:
      model: hosted_vllm/meta-llama/Llama-3.1-8B-Instruct
      api_base: os.environ/HOSTED_VLLM_API_BASE
      api_key: os.environ/HOSTED_VLLM_API_KEY

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

启动网关：

```bash
litellm --config config.yaml --port 4000
```

在请求中传 `llama-3.1-8b` 来选择该模型：

```bash
curl --fail-with-body http://localhost:4000/tokenize \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama-3.1-8b",
    "prompt": "Hello world"
  }'
```

你也可以用相同请求体调用 `/v1/tokenize`。对应用而言，请使用有权限访问 `llama-3.1-8b` 的 [LiteLLM 虚拟密钥](./proxy/virtual_keys.md)。

### 每次请求选择模型

请求的 `model` 字段从网关配置中选择一个 `model_name`；它的 `litellm_params.model` 选择提供商与上游模型。本例中 `llama-3.1-8b` 选中 vLLM 上的 `meta-llama/Llama-3.1-8B-Instruct`，`granite-3.3-8b` 选中 watsonx.ai 上的 `ibm/granite-3-3-8b-instruct`。

要同时提供两个模型，用以下配置。为你的 watsonx.ai 实例设置 `WATSONX_API_BASE`、`WATSONX_APIKEY` 与 `WATSONX_PROJECT_ID`。Granite 模型必须在你的项目中可用；换用其他模型时替换其上游名称。

```yaml
model_list:
  - model_name: llama-3.1-8b
    litellm_params:
      model: hosted_vllm/meta-llama/Llama-3.1-8B-Instruct
      api_base: os.environ/HOSTED_VLLM_API_BASE
      api_key: os.environ/HOSTED_VLLM_API_KEY
  - model_name: granite-3.3-8b
    litellm_params:
      model: watsonx/ibm/granite-3-3-8b-instruct
      api_base: os.environ/WATSONX_API_BASE
      api_key: os.environ/WATSONX_APIKEY
      project_id: os.environ/WATSONX_PROJECT_ID

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
```

重启网关，然后传 `granite-3.3-8b` 选择 Granite。你的 API key 必须有权访问该模型名。

```bash
curl --fail-with-body http://localhost:4000/tokenize \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "granite-3.3-8b",
    "prompt": "Hello world"
  }'
```

端点与 JSON 字段保持不变；`model` 取值决定使用哪个分词器。LiteLLM 会把 `prompt` 翻译成 watsonx.ai 的 `input`，附上已配置的项目，并返回共享的响应字段。

想要客户端请求保持稳定，可以选一个共享的网关名（例如 `text-tokenizer`），并在网关配置中更新该名字背后的模型。切换提供商时客户端继续发 `"model": "text-tokenizer"` 即可。上游分词器决定 token 的取值与数量，因此更换模型可能改变结果。

## Python SDK

同步调用用 `litellm.tokenize()`，异步调用用 `litellm.atokenize()`。以下示例经 LiteLLM SDK 调用提供商；`api_base` 是提供商的 URL。

### 同步调用 vLLM

```python
import os
import litellm

response = litellm.tokenize(
    model="hosted_vllm/meta-llama/Llama-3.1-8B-Instruct",
    prompt="Hello world",
    api_base=os.environ["HOSTED_VLLM_API_BASE"],
    api_key=os.environ.get("HOSTED_VLLM_API_KEY"),
)

print(response.count)
print(response.token_ids)
print(response.tokens)
```

### 异步调用 watsonx.ai

```python
import asyncio
import os
import litellm


async def main():
    response = await litellm.atokenize(
        model="watsonx/ibm/granite-3-3-8b-instruct",
        prompt="Hello world",
        api_base=os.environ["WATSONX_API_BASE"],
        api_key=os.environ["WATSONX_APIKEY"],
        project_id=os.environ["WATSONX_PROJECT_ID"],
    )
    print(response.model_dump())


asyncio.run(main())
```

在 `model_list` 中配置了 [LiteLLM Router](./routing.md) 模型别名时，可用 `router.tokenize()` 与 `router.atokenize()`。

## 支持的提供商

| 提供商         | 模型前缀                   | `token_ids`        | `tokens`                                                     |
| -------------- | ------------------------- | ----------------- | ------------------------------------------------------------ |
| vLLM           | `hosted_vllm/` 或 `vllm/` | 数字 token ID | 服务器有返回时为 token 字符串；没有则为 `null` |
| IBM watsonx.ai | `watsonx/`                | `null`            | Token 字符串                                                |

要统计包括 Gemini 在内的其他提供商的 token，请使用 [token 计数 API](./count_tokens.md)。

## 请求

两个网关路径都接受含以下必填字段的 JSON 对象：

| 字段      | 类型   | 说明                                                                                       |
| -------- | ------ | -------------------------------------------------------------------------------------------------- |
| `model`  | string | 配置好的网关模型名（如 `llama-3.1-8b`），SDK 中也可用带提供商前缀的模型名。 |
| `prompt` | string | 要分词的文本。LiteLLM 接受空字符串；提供商自行做校验。      |

提供商选项可以作为额外的顶层字段放进 JSON 请求体，或作为 SDK 关键字参数传入。为了让客户端在提供商之间可移植，建议把提供商专有选项配置在网关的 `litellm_params` 里，客户端只发 `model` 与 `prompt`。

显式的调用方选项会覆盖配置的默认值。分词时，LiteLLM 会忽略模型部署上无关的默认值（如 `temperature` 与 `max_tokens`），并拒绝调用方传入的不受支持的提供商选项。

### vLLM 选项

| 选项                 | 类型    | 默认值  | 说明                                                          |
| -------------------- | ------- | ------- | -------------------------------------------------------------------- |
| `add_special_tokens` | boolean | `true`  | 包含分词器的特殊 token。设为 `false` 可省略它们。 |

设置 `api_base` 或 `HOSTED_VLLM_API_BASE`。以 `/v1` 结尾的 base 也可以：LiteLLM 会调用同级的 `/tokenize` 端点，并保留反向代理的路径前缀。

认证使用 `api_key` 或 `HOSTED_VLLM_API_KEY`（存在时）。LiteLLM 会随 ID 一并请求 token 字符串；不返回 token 字符串的服务器会产出 `tokens: null`。

### watsonx.ai 选项

| 选项          | 类型   | 默认值                                              | 说明                                                      |
| ------------- | ------ | --------------------------------------------------- | ---------------------------------------------------------------- |
| `project_id`  | string | `WATSONX_PROJECT_ID`                                | 模型所在项目。`watsonx_project` 是别名。     |
| `space_id`    | string | `WATSONX_DEPLOYMENT_SPACE_ID` 或 `WATSONX_SPACE_ID` | 解析不到项目时使用的部署空间。                |
| `api_version` | string | `2024-03-13`                                        | watsonx.ai 分词 API 的版本。                     |
| `token`       | string | `WATSONX_TOKEN`                                     | 现成的 bearer token。                                           |
| `zen_api_key` | string | `WATSONX_ZENAPIKEY`                                 | 采用该认证方式的部署所用的 Zen API key。 |

请提供项目或空间二者之一；解析成功时项目优先于空间。设置 `api_base` 或 `WATSONX_API_BASE`；LiteLLM 也接受 `WATSONX_URL` 作为替代。

IBM Cloud 认证时，设置 `api_key` 或 `WATSONX_APIKEY`，LiteLLM 会获取 IAM token。认证优先级为：显式 `Authorization` 头 > bearer `token` > `zen_api_key` > 用于 IAM 的 API key。网关凭据请放在部署配置或环境变量中。

### SDK 连接选项

| 选项                  | 类型                      | 说明                                                                              |
| --------------------- | ------------------------- | ---------------------------------------------------------------------------------------- |
| `api_base`            | string                    | 提供商 base URL。缺省回退到上述提供商环境变量。             |
| `api_key`             | string                    | 提供商 API key。缺省回退到上述提供商环境变量。              |
| `timeout`             | number 或 `httpx.Timeout` | 提供商请求超时秒数，或 HTTPX 超时对象。默认 60 秒。 |
| `extra_headers`       | mapping                   | 额外的提供商 HTTP 头。                                                        |
| `custom_llm_provider` | string                    | 传入不带提供商前缀的模型名时显式指定提供商。                   |

## 响应

网关返回 JSON。SDK 返回带相同字段与 `.model_dump()` 方法的 `TokenizeResponse`。

| 字段        | 类型                                    | 说明                                                                                                          |
| ----------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `model`     | string                                  | 解析后的上游模型名，不含 LiteLLM 提供商前缀。可能与请求的网关别名不同。 |
| `count`     | 非负整数                     | 提供商返回的 token 数量。                                                                               |
| `token_ids` | 非负整数数组或 `null` | 提供商暴露时的数字 token ID。                                                                   |
| `tokens`    | 字符串数组或 `null`              | 提供商暴露时的 token 字符串。                                                                       |

以下示例使用配置的模型名与人造 token 数据。实际的 ID、字符串与数量由你的模型与特殊 token 设置决定。

`llama-3.1-8b` 请求的示意响应：

```json
{
  "model": "meta-llama/Llama-3.1-8B-Instruct",
  "count": 2,
  "token_ids": [101, 102],
  "tokens": ["Hello", " world"]
}
```

`granite-3.3-8b` 请求的示意响应：

```json
{
  "model": "ibm/granite-3-3-8b-instruct",
  "count": 2,
  "token_ids": null,
  "tokens": ["Hello", " world"]
}
```

`null` 表示提供商在响应中不暴露该表示形式；空数组表示提供商返回了零个 token。LiteLLM 保留这一区别，不会为 watsonx.ai 编造 token ID。
