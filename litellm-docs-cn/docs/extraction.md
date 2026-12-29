# /v1/extraction

提取（extraction）模型读取一段文本（可选地连同图像），并填入你指定的带类型字段：一段文本、一个日期、一个带单位的数字、一个列表，或一个带百分位的估计值。答案附带置信度分数或百分位；当输入无法决定答案时，其 `value` 为 null。LiteLLM 通过 `POST /v1/extraction` 提供该能力，`/extraction` 是其别名。

<SinceVersion v="1.108.0" />

| 功能 | 是否支持 | 说明 |
|---------|-----------|-------|
| 成本追踪 | 是 | 通过 `x-litellm-response-cost` 响应头返回，并写入花费日志 |
| 日志 | 是 | 代理以调用类型 `aextraction` 记录该调用 |
| 虚拟密钥 | 是 | 正常的代理密钥认证、模型访问、密钥花费以及 RPM 与 TPM 限制。TPM 限制按每次调用的输入 Token 计算 |
| 负载均衡、回退机制 | 是 | 与 `/v1/decisions` 一样经过路由器 |
| 防护栏 | 是 | 统一的 `apply_guardrail` 防护栏，参见[防护栏](#guardrails) |
| 图像输入 | 是 | 最多 4 张图像，参见[图像](#images) |
| 流式 | 否 | `stream: true` 会返回 400，或在 `drop_params` 下被丢弃 |

## 支持的提供商

| 提供商 | 模型 | 凭据 | 图像 |
|----------|-------|-------------|--------|
| [Cloudflare Clairic](https://developers.cloudflare.com/workers-ai/models/clairic/) | `cloudflare/@cf/cloudflare/clairic` 或 `cloudflare/clairic` | `CLOUDFLARE_API_KEY` 与 `CLOUDFLARE_ACCOUNT_ID`，或 `api_base` | 是 |

两个模型名调用的都是 Cloudflare 上的 `@cf/cloudflare/clairic` 运行 URL。密钥来自 `api_key` 或 `CLOUDFLARE_API_KEY`。API 基地址依次取自 `api_base`、`CLOUDFLARE_API_BASE`，最后是 `https://api.cloudflare.com/client/v4/accounts/<CLOUDFLARE_ACCOUNT_ID>/ai/run`。`api_base` 可以是账户 URL `https://api.cloudflare.com/client/v4/accounts/<account_id>`，结尾带不带 `/ai/run` 或 `/ai/v1` 都可以。缺少密钥，或既没有账户 ID 也没有 `api_base` 时，LiteLLM 会在调用 Cloudflare 之前返回 400。

## 代理配置

1. 在 `config.yaml` 中添加 Clairic。

```yaml showLineNumbers
model_list:
  - model_name: clairic
    litellm_params:
      model: cloudflare/@cf/cloudflare/clairic
      api_key: os.environ/CLOUDFLARE_API_KEY
```

在代理环境中设置 `CLOUDFLARE_ACCOUNT_ID`，或在 `litellm_params` 中添加 `api_base`。`model: cloudflare/clairic` 是简写形式，调用的是同一个模型。

2. 启动代理。

```bash showLineNumbers
litellm --config config.yaml

# RUNNING on http://0.0.0.0:4000
```

## 请求

从一张发票中提取五个带类型字段。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/extraction' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "clairic",
  "state": "Invoice #4471 from Example Hardware Co., dated March 3 2026. 12 hammers at $14.50 each, total $174.00. Payment due in 30 days.",
  "fields": {
    "vendor": {"type": "text", "instructions": "Who sent the invoice?"},
    "invoice_date": {"type": "date"},
    "total": {"type": "number", "decimals": 2, "unit": "USD"},
    "items": {"type": "list", "items": "text", "instructions": "What was bought?"},
    "days_to_pay": {"type": "estimate", "min": 0, "max": 90, "step": 1}
  }
}'
```

响应（附带头部 `x-litellm-response-cost: 4.34e-05`）

```json
{
  "model": "clairic",
  "answers": {
    "vendor": {
      "type": "text",
      "value": "Example Hardware Co.",
      "guess": "Example Hardware Co.",
      "p_null": 0.0023696497082710266,
      "confidence": 0.9999986886978149,
      "span": [19, 39]
    },
    "invoice_date": {
      "type": "date",
      "value": "2026-03-03",
      "guess": "2026-03-03",
      "p_null": 5.612911877506122e-7,
      "confidence": 0.999993443524893
    },
    "total": {
      "type": "number",
      "value": 174,
      "guess": 174,
      "p_null": 1.6802375739644049e-6,
      "confidence": 0.9999543443624127
    },
    "items": {
      "type": "list",
      "value": ["12", "hammers"],
      "confidence": 0.35724303594103385,
      "spans": [[61, 63], [64, 71]]
    },
    "days_to_pay": {
      "type": "estimate",
      "value": 31,
      "mean": 30.776606032245052,
      "median": 30,
      "p10": 30,
      "p90": 34,
      "p_below": 1.2175848951301305e-6,
      "p_above": 1.0790414535222226e-6
    }
  },
  "truncated": false,
  "usage": {
    "input_tokens": 434,
    "output_tokens": 0,
    "state_tokens": 52,
    "image_tokens": 0,
    "schema_tokens": 330,
    "passes": 2
  }
}
```

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `model` | string | 代理模型名；在 SDK 中为 `<provider>/<model>` |
| `state` | string | 要读取的文本。文本答案是它上面的片段（span）。只有在发送图像时才可以为空 |
| `fields` | object | 至少一个命名字段。每个键都会成为 `answers` 中的一个键 |
| `images` | array，可选 | 最多 4 张图像，参见[图像](#images) |
| `reference_date` | string，可选 | 一个 ISO 日期，用于锚定未写年份的日期 |
| `options` | object，可选 | `include_quantiles: true` 会为估计值附加 99 个百分位。`return_state_text: true` 会返回片段所索引的文本 |

字段名由 1 到 64 个字母、数字、`_`、`.` 或 `-` 组成，并以字母或 `_` 开头。每个字段都有一个 `type`，可选的 `instructions` 说明该字段应包含什么内容；`null_threshold` 设置 null 概率阈值，超过它 `value` 即为 null。

| `type` | 设置 | 答案字段 |
|--------|----------|---------------|
| `text` | `unit` | `value`、`guess`、`p_null`、`confidence`、`span` |
| `date` | 无 | `value` 与 `guess` 为 ISO 日期，`p_null`，`confidence` |
| `number` | `decimals` 取 0 到 6，`unit`，`integer` | `value`、`guess`、`p_null`、`confidence` |
| `list` | `items` 必填，取 `text`、`number` 或 `date` | `value` 为列表，`confidence`，文本条目带 `spans`、日期条目带 `confidences` |
| `estimate` | `min` 与 `max` 必填，可选 `step` 与 `scale`（`linear` 或 `log`） | `value`、`mean`、`median`、`p10`、`p90`、`p_below`、`p_above`，以及开启 `include_quantiles` 时的 `quantiles` |

日期类型的估计值的 `min` 与 `max` 取 ISO 日期，其 `step` 是天数、`"month"` 或 `"year"`。

`span` 是答案在 `state` 中的起止字符偏移量，`spans` 为每个文本列表条目保存一个。当 `p_null` 超过 `null_threshold`（默认 0.5）时，`value` 为 null，而 `guess` 仍保留模型的答案。LiteLLM 还接受 `time`、`datetime`、`duration` 与 `forecast` 类型，并原样发送给 Cloudflare。它们的设置与答案字段（例如 forecast 答案携带的 `steps`）请参阅 [Clairic 参考](https://developers.cloudflare.com/workers-ai/models/clairic/)。

## 响应

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `model` | string | 你调用的模型名。发生回退后，以及每次通过 SDK 的 `Router` 调用时，它是实际应答部署的模型字符串，例如 `cloudflare/@cf/cloudflare/clairic` |
| `answers` | object | 每个字段一个答案，以字段名为键，包含上述答案字段 |
| `truncated` | boolean | Clairic 的截断标志 |
| `state_text` | string，可选 | 片段所索引的文本，设置 `return_state_text` 时返回 |
| `usage` | object | `input_tokens` 与 `output_tokens`，外加 Clairic 的 `state_tokens`、`image_tokens`、`schema_tokens` 与 `passes` |

## 图像

`images` 接受最多 4 张图像，每张可以是一个 data URL，或一个 `{"content_type": "image/png", "base64": "<BASE64_PNG>"}` 对象。Clairic 不接受远程 URL，因此图像 URL 不是 data URL 时 LiteLLM 会返回 400。Clairic 可读取 PNG、JPEG 与 WebP 图像，单张不超过 4 MiB、总共不超过 8 MiB，Cloudflare 会自行校验这些限制。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/extraction' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "clairic",
  "state": "See the attached receipt photo.",
  "images": ["data:image/png;base64,<BASE64_PNG>"],
  "fields": {
    "merchant": {"type": "text"},
    "total_due": {"type": "number", "unit": "USD"}
  }
}'
```

从图像中读出的答案其 `source` 为 `"image"` 且没有 `span`；从图像中读出的文本答案还带有 `spell_confidence`。`usage.image_tokens` 统计图像 Token。

## 错误

在调用 Cloudflare 之前，LiteLLM 会先检查它认识的那些请求体字段。

| 请求 | 状态码 | 来源 |
|---------|--------|------|
| 未知的字段 `type` | 400 | LiteLLM |
| 违反命名规则的字段名 | 400 | LiteLLM |
| 缺少 `items` 的 `list` 字段 | 400 | LiteLLM |
| 没有 `fields`，或 `fields` 为空 | 400 | LiteLLM |
| 字段设置的 JSON 类型错误或取值未知，例如 `"decimals": "2"` 或 `"scale": "cubic"` | 400 | LiteLLM |
| 远程图像 URL | 400 | LiteLLM |
| 图像超过 4 张 | 400 | LiteLLM |
| Clairic 未定义的顶层键，例如 `stream`、`user` 或 `temperature`，除非被丢弃 | 400 | LiteLLM |
| 缺少密钥或账户 ID | 400 | LiteLLM |
| Clairic 未定义的字段设置，例如 `"foo": 1` | Cloudflare 的状态码 | Cloudflare |
| 缺少 `min` 或 `max` 的估计值 | Cloudflare 的状态码 | Cloudflare |
| `min` 大于 `max` 的估计值 | Cloudflare 的状态码 | Cloudflare |
| `state` 为空且没有图像 | Cloudflare 的状态码 | Cloudflare |

名为 `line_items` 的 `list` 字段未设置 `items` 时会得到

```json
{
  "error": {
    "message": "litellm.BadRequestError: Invalid Extraction request: 1 validation error for ExtractionRequestBody\nfields.line_items\n  Value error, list fields need items set to text, number or date [type=value_error, input_value={'type': 'list'}, input_type=dict]\n    For further information visit https://errors.pydantic.dev/2.13/v/value_error",
    "type": "invalid_request_error",
    "param": null,
    "code": "400"
  }
}
```

LiteLLM 只把上述请求字段发送给 Cloudflare，并将 `model` 设为 `clairic`。它会读取自己的参数（如 `metadata`、`guardrails` 与 `drop_params`），不会发送它们。`fields` 与 `options` 内的设置会按你发送的原样传给 Cloudflare，因此只有 Cloudflare 认识的规则会以 Cloudflare 的状态码和消息返回。一个 `min` 为 90、`max` 为 0 的估计值会得到

```json
{
  "error": {
    "message": "litellm.BadRequestError: CloudflareException - {\"errors\":[{\"message\":\"AiError: AiError: estimate days_to_pay needs finite min < max, got 90 and 0 (dda314d7-9961-487a-b138-0049bc36deae)\",\"code\":3030}],\"success\":false,\"result\":{},\"messages\":[]}\n\nLiteLLM: model group 'clairic' failed with the error above. No fallback was attempted.",
    "type": "invalid_request_error",
    "param": null,
    "code": "422"
  }
}
```

Clairic 不支持流式，也不接受 OpenAI 生成参数，因此 `stream: true`、`user`、`temperature`、`seed`、`response_format` 之类的参数，或任何不在上述请求字段中的其他顶层键，都会返回 400 并附上 LiteLLM 拒绝的参数名。若想让它们被丢弃而不是报错，可以在请求中、部署上或 `litellm_settings` 里设置 `drop_params: true`，或在请求或部署的 `additional_drop_params` 中列出这些名字。此后该调用会像其他调用一样记录与计费。代理的 `--temperature` 与 `--max_tokens` 标志对提取调用不生效。

## 防护栏

经由 LiteLLM 统一 `apply_guardrail` 接口运行的[防护栏](./proxy/guardrails/quick_start.md)在 `/v1/extraction` 上有效，配置方式与 `/chat/completions` 相同。包括 Presidio、`pre_call` 或 `post_call` 模式的 Bedrock Guardrails、`litellm_content_filter`、以 `guardrail: openai_moderation` 配置的 OpenAI Moderation、Generic Guardrail API，以及定义了 `apply_guardrail` 的自定义代码防护栏。在请求进入时，它们看到 `state`、每个字段的 `instructions` 与 `unit`，以及所有 `images`（以 data URL 形式提供）。在响应输出时，它们看到每个答案的 `value` 与 `guess`、估计值的 `mean`、`median`、`p10`、`p90` 与 `quantiles`、forecast 的每个 `steps` 中的相同键（当其中是文本、数字或二者组成的列表时），以及 `state_text`。它们看到的 `mean`、`median`、`p10`、`p90` 与每个 `quantiles` 都四舍五入为整数，因此 `mean` 30.78 会被看作 `31`，而 14.5 这样的数字答案则被看作 `14.5`。文本答案会以防护栏改写后的文本返回，例如被掩码的邮箱地址。防护栏改动的其他类型答案（例如日期、数字、估计值，或日期/数字列表）返回时 `value` 为 null，且不再带有 `guess`、`mean`、`median`、`p10`、`p90`、`quantiles` 或 `steps`，因为掩码后的文本已不符合其类型。当防护栏在进入时改动了 `state`，Clairic 读取的是改写后的文本，因此每个答案返回时都不带 `span` 与 `spans`（它们与你发送的 `state` 已不再对应）。设置 `return_state_text: true` 可以保留它们，此时 `state_text` 保存它们所索引的文本。当防护栏在输出时改动了 `state_text`，每个答案返回时也不带 `span` 与 `spans`，因为偏移量已与文本不再对应。

并非构建在 `apply_guardrail` 之上、或运行自己钩子的防护栏不会扫描提取请求。包括 Lakera、Aporia、Aim、Lasso、Pangea、Pillar、Cato Networks、Cisco AI Defense、Microsoft Purview DLP、Guardrails AI、DynamoAI、IBM Guardrails、Javelin、RepelloAI Argus、`semantic_guard`、Model Armor、Azure Prompt Shield、Azure Text Moderation、LLM Shield Proxy 以及机密检测防护栏 `hide-secrets`，还有较旧的 `openai_moderations`、`banned_keywords`、`google_text_moderation` 与 Azure Content Safety 回调。LiteLLM 会不带它们把请求发给 Cloudflare 且不返回错误；对其中某些（如 `hide-secrets`），`x-litellm-applied-guardrails` 响应头仍会列出该防护栏。`during_call` 模式的 Bedrock Guardrails 也以同样方式跳过提取请求。`logging_only` 模式的 Presidio 不会在日志中掩码提取请求或答案。当它在提取调用上运行时（因为请求点名了它，或它是 `default_on`），它会掩码调用者拿到的答案中的 PII，而 Cloudflare 读到的仍是原始文本。在你依赖某个防护栏把 PII 或机密挡在 Cloudflare 之外之前，请向该路由发送一个它本应拦截的请求，并确认调用确实失败。

## 定价

Clairic 的价格为每 100 万输入 Token 0.10 美元，输出不计费。LiteLLM 按 `usage.input_tokens` 计费，因此上面的发票请求读取了 434 个输入 Token，花费 0.0000434 美元。花费日志把 `prompt_tokens` 记为输入 Token，`completion_tokens` 记为 `output_tokens`（Clairic 上报为 0）。

## SDK 用法

```python showLineNumbers
import os
import litellm

os.environ["CLOUDFLARE_API_KEY"] = ""
os.environ["CLOUDFLARE_ACCOUNT_ID"] = ""

response = litellm.extraction(
    model="cloudflare/@cf/cloudflare/clairic",
    state="Invoice #4471 from Example Hardware Co., dated March 3 2026. Total $174.00. Payment due in 30 days.",
    fields={"vendor": {"type": "text"}, "total": {"type": "number", "unit": "USD"}},
)
print("vendor:", response.answers["vendor"].value)
print("total:", response.answers["total"].value)
print("input_tokens:", response.usage.input_tokens)
print("response_cost:", response._hidden_params["response_cost"])
```

输出

```
vendor: Example Hardware Co.
total: 174
input_tokens: 300
response_cost: 2.9999999999999997e-05
```

异步版本是 `litellm.aextraction`，参数相同。

```python showLineNumbers
import asyncio
import os
import litellm

os.environ["CLOUDFLARE_API_KEY"] = ""
os.environ["CLOUDFLARE_ACCOUNT_ID"] = ""

async def main():
    response = await litellm.aextraction(
        model="cloudflare/clairic",
        state="Invoice #4471 from Example Hardware Co., dated March 3 2026. Total $174.00. Payment due in 30 days.",
        fields={"vendor": {"type": "text"}, "total": {"type": "number", "unit": "USD"}},
    )
    print(response.answers["vendor"].value)

asyncio.run(main())
```

两个函数都接受 `model`、`fields`、`state`、`images`、`reference_date`、`options`、`api_key`、`api_base`、`timeout`、`custom_llm_provider` 与 `extra_headers`，以及 `metadata` 等 LiteLLM 自身参数。任何其他关键字参数（包括 `user` 与 `temperature` 等 OpenAI 对话参数）都会抛出 `litellm.UnsupportedParamsError`，除非你传入 `drop_params=True` 或在 `additional_drop_params` 中列出它们。`base_url`、`default_headers` 与 `deployment_id` 不会影响调用，请用 `api_base` 设置端点。提供商不支持提取的模型会抛出列出受支持提供商的 `BadRequestError`。通过 Router 使用时，调用 `router.extraction` 与 `router.aextraction`。
