---
title: "LiteLLM 上的 ScaleDown API：分类、压缩"
sidebar_label: "ScaleDown"
description: "通过 LiteLLM 使用 ScaleDown 对文本按标注规则分类、按 JSON schema 提取字段、生成摘要、回答 Decisions 问题并压缩提示词。"
---

# ScaleDown

使用 [ScaleDown](https://scaledown.ai) 可以对文本分类、提取字段、为以文本形式提供的文档生成摘要，或压缩提示词。LiteLLM 调用 ScaleDown 的原生 API，并通过 `/chat/completions` 返回结果。

该集成只支持文本输入。图像与文件输入会被拒绝，因为其计费未被下文的文本费率覆盖。

## 设置 API 密钥

从 [ScaleDown 仪表板](https://scaledown.ai/dashboard)获取密钥，然后在运行 LiteLLM 的 shell 中设置它：

```bash
export SCALEDOWN_API_KEY="your-scaledown-api-key"
pip install litellm
```

LiteLLM 通过 `x-api-key` 请求头把密钥发往 `https://api.scaledown.xyz`。你也可以在 `completion` 中直接传 `api_key`。如需自定义主机，请设置 `SCALEDOWN_API_BASE`。按次传入 `api_base` 时必须同时显式给出 `api_key`，以免适配器把环境变量里的密钥发给无关主机。base URL 末尾带 `/v1` 也可以接受。

## 支持的模型

| 模型 | 必需输入 | 原生端点 |
|-------|----------------|-----------------|
| `scaledown/classify` | 用户文本和 `labels` | `/classify` |
| `scaledown/extract` | 用户文本和一个非 strict 的 `response_format` schema | `/extract` |
| `scaledown/summarize` | 用户文本 | `/summarization/abstractive` |
| `scaledown/decisions` | 用户文本和 `questions` | `/v1/scaledown` |
| `scaledown/compress` | 用户提示词与更早的上下文消息 | `/compress/raw/` |

每个模型都会在 `choices[0].message.content` 里返回一个 JSON 字符串，用 `json.loads` 解析即可。分类、摘要与压缩返回其原生响应对象；提取返回请求的字段；Decisions 返回 `answers` 对象。Python SDK 还会把完整的上游负载保留在 `response._hidden_params["scaledown_response"]` 中。

## 文本分类

传入一组标签，每个标签带 `name` 和 `rubric`。适配器会把最后一条用户消息作为待分类文本发送。

```python
import json
from litellm import completion

response = completion(
    model="scaledown/classify",
    messages=[{"role": "user", "content": "My server has been down for three hours."}],
    labels=[
        {"name": "urgent", "rubric": "Service is unavailable."},
        {"name": "routine", "rubric": "A question or cosmetic issue."},
    ],
)

result = json.loads(response.choices[0].message.content)
print(result["top_label"])
print(result["scores"])
```

这个例子的最高标签应是 `urgent`。如果你需要下文介绍的基于问题的独立 API，请使用 `scaledown/decisions`。

## 字段提取

用 JSON schema 描述要提取的字段。属性名会变成实体名，描述会变成提取提示。支持嵌套对象、对象数组以及本地 `$ref` 定义。

可空字段可以用 `anyOf` 或 `oneOf`，其中一个分支为 schema、另一个为 `null`。每个字段的类型、属性和 items 要放在非 null 分支或被引用的定义里。对兄弟级 schema 定义、`allOf` 以及含多个非 null 分支的联合类型，LiteLLM 会返回 HTTP 400。

```python
import json
from litellm import completion

response = completion(
    model="scaledown/extract",
    messages=[{"role": "user", "content": "Invoice from Northwind. Total: $500."}],
    response_format={
        "type": "json_schema",
        "json_schema": {
            "name": "invoice",
            "strict": False,
            "schema": {
                "type": "object",
                "properties": {
                    "vendor": {"type": "string", "description": "company name"},
                    "amount": {"type": "string", "description": "total invoice amount"},
                },
            },
        },
    },
)

fields = json.loads(response.choices[0].message.content)
print(fields)
```

返回内容包含 `vendor`、`amount` 等字段。对有多个匹配结果的标量字段，LiteLLM 采用 ScaleDown 的第一个匹配，该结果按置信度排序。没有匹配的字段可能缺失。适配器会移除提供商添加的跨度锚点和取值包装器，完整负载中仍保留匹配、置信度和跨度信息。

**schema 只描述要提取什么，并不保证通过 JSON Schema 校验。**ScaleDown 可能为声明为字符串的字段返回数字、漏掉必填字段，或返回枚举之外的值。请在你的应用里校验结果。LiteLLM 会在发起上游调用前拒绝 `strict: true`，包括由 Pydantic 模型生成的 strict schema。

还可以额外传入 `threshold` 和 `top_n`。提取指令应写在属性描述里。提取不支持系统消息。

## 摘要

最后一条用户消息是源文本，系统消息可提供摘要指令。用 `max_tokens` 或 `max_completion_tokens` 限制摘要长度。

```python
import json
from litellm import completion

response = completion(
    model="scaledown/summarize",
    messages=[
        {"role": "system", "content": "Summarize in one sentence."},
        {
            "role": "user",
            "content": "The team shipped the billing fix on Monday. Error rates fell. A follow-up review is scheduled for Friday.",
        },
    ],
    max_tokens=64,
)

print(json.loads(response.choices[0].message.content)["summary"])
```

## 使用 LiteLLM 代理

安装代理依赖，并把下面内容保存为 `config.yaml`：

```bash
pip install 'litellm[proxy]'
```

```yaml
model_list:
  - model_name: scaledown-classify
    litellm_params:
      model: scaledown/classify
      api_key: os.environ/SCALEDOWN_API_KEY
  - model_name: scaledown-extract
    litellm_params:
      model: scaledown/extract
      api_key: os.environ/SCALEDOWN_API_KEY
  - model_name: scaledown-summarize
    litellm_params:
      model: scaledown/summarize
      api_key: os.environ/SCALEDOWN_API_KEY
```

在已设置 `SCALEDOWN_API_KEY` 的 shell 中启动代理：

```bash
export LITELLM_MASTER_KEY="sk-$(openssl rand -hex 32)"
printf 'Local proxy key: %s\n' "$LITELLM_MASTER_KEY"
litellm --config config.yaml --host 127.0.0.1 --port 4000
```

在另一个终端里，把 `LITELLM_API_KEY` 设为上面生成的密钥，并发送一个分类请求：

```bash
curl http://127.0.0.1:4000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -d '{
    "model": "scaledown-classify",
    "messages": [{"role": "user", "content": "My server has been down for three hours."}],
    "labels": [
      {"name": "urgent", "rubric": "Service is unavailable."},
      {"name": "routine", "rubric": "A question or cosmetic issue."}
    ]
  }'
```

预期返回 HTTP 200，且 `choices[0].message.content` 里是包含 `top_label` 和 `scores` 的 JSON 字符串。对已有代理，请使用有权限访问该模型的 LiteLLM 密钥；ScaleDown 密钥应配置在代理上。

使用 OpenAI Python 客户端时，通过 `extra_body={"labels": [...]}` 传入 `labels`。`questions`、`threshold`、`top_n` 和 `compression_rate` 同理。文本应放在 `messages` 里，原生的 `text`、`state` 和文档覆盖参数会被拒绝。

## Decisions

`scaledown/decisions` 调用 ScaleDown 的 Decisions API，上游模型为 `classify-1`。文本放在最后一条用户消息里，并提供一个 `questions` 映射。`choice` 问题从 criteria 映射中选出一个键；`noul` 问题返回一个是非概率；`score` 问题使用 2 到 10 个按从低到高排列的 criteria 列表。

```python
import json
from litellm import completion

response = completion(
    model="scaledown/decisions",
    messages=[{"role": "user", "content": "I was charged twice for my subscription this month."}],
    questions={
        "category": {
            "type": "choice",
            "criteria": {"billing": "A charge or refund.", "technical": "A bug."},
        }
    },
)

print(json.loads(response.choices[0].message.content)["category"]["choice"])
```

这个例子的结果应是 `billing`。问题指令应写在 `questions` 里；分类与 Decisions 不支持系统消息。Decisions 报告的输入用量按请求内所有问题合计。

## 压缩

`scaledown/compress` 把更早的消息作为 `context` 发送，把最后一条用户消息作为 `prompt`。`compression_rate` 可传 `"auto"` 或 0 到 1 之间的数字。

```python
import json
from litellm import completion

response = completion(
    model="scaledown/compress",
    messages=[
        {"role": "system", "content": "The team shipped a billing fix. Error rates fell after the release."},
        {"role": "user", "content": "What changed after the release?"},
    ],
    compression_rate="auto",
)

print(json.loads(response.choices[0].message.content)["results"]["compressed_prompt"])
```

## 成本与支持的功能

已登记的文本费率是**每百万输入 token 0.05 美元**，输出不计费。LiteLLM 根据上报的输入用量和自己的模型价格表计算成本，不会把 Decisions API 的 `usage.cost` 用作计费覆盖。按此费率，一个含 232 个输入 token 的请求成本为 0.0000116 美元。

分类、提取、摘要与压缩只上报输入 token 数，没有输出 token 数。由于输出用量未被测量，LiteLLM 对这些操作返回 `completion_tokens: 0`。Decisions 会报告输出 token 数，LiteLLM 会原样保留。

| 功能 | 支持 |
|---------|---------|
| 同步与异步调用 | 是 |
| 成本追踪与日志 | 是 |
| 文本内容数组 | 是 |
| 流式 | 在上游响应完成后模拟 |
| 图像与文件 | 否 |
| Strict JSON schema | 否 |
| 函数调用 | 否 |

使用流式时，请发送 `stream_options={"include_usage": True}`。适配器会拒绝不支持的采样参数（如 `temperature`）；如果你的调用方需要 LiteLLM 丢弃这些参数，可设置 `drop_params=True`。缺少 labels、questions 或提取字段定义时，适配器会在联系 ScaleDown 之前返回请求错误。
