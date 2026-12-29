# 模型成本表

LiteLLM 依据模型成本表（model cost map）为每个请求计价，成本表即 [`model_prices_and_context_window.json`](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)。每个条目把一个模型映射到它的费率、上下文上限与能力。原始 JSON 文件太大，GitHub 无法渲染，因此可以在 [models.litellm.ai](https://models.litellm.ai/) 浏览同一份数据：它列出每个模型的价格、上下文窗口与支持的特性，并支持按模型名称或提供商搜索。代理在启动时会从 GitHub 拉取最新的成本表，因此无需升级 LiteLLM 就能获得新模型与价格变更。要为自己的部署修改价格，见[自定义 LLM 定价](./custom_pricing)与[托管你自己的成本表](https://docs.litellm.ai/docs/proxy/keep_prices_up_to_date#serve-your-own-cost-map)。要在 Slack 或 RSS 阅读器中获取新模型、价格变更与弃用通知，见[订阅模型与价格更新](https://docs.litellm.ai/docs/proxy/model_updates_feed)。

有关条目可携带的每个非价格字段（例如能力标志、上下文上限、推理力度级别），见[模型成本表字段参考](https://docs.litellm.ai/docs/proxy/model_cost_map_fields)。

成本表还包含针对新 ID 的[回退泛化规则](https://docs.litellm.ai/docs/fallback_generalizations)。当找不到精确条目时，这些规则会推断提供商与能力默认值。内置规则不含价格，因此在依赖成本追踪处理未映射模型之前，请先补充经过验证的费率。

## 所有价格均为美元，按计费单位计价

表中所有价格都以美元计，对应提供商计费的一个单位。对按 Token 计价的模型，这个单位就是一个 Token，因此 `"input_cost_per_token": 1e-05` 表示每个输入 Token $0.00001，即每 100 万输入 Token $10。`1e-05` 只是 Python 打印 `0.00001` 的写法。

| 键 | 单位 | 示例 |
|---|---|---|
| `input_cost_per_token`、`output_cost_per_token` | 每个 Token 的美元价格 | `3e-06` 即每 100 万 Token $3 |
| `cache_read_input_token_cost`、`cache_creation_input_token_cost` | 每读取或写入一个缓存 Token 的美元价格 | `3e-07` 即每 100 万 Token $0.30 |
| `output_cost_per_image` | 每张生成图片的美元价格 | `0.04` 即每张图片 $0.04 |
| `input_cost_per_second`、`output_cost_per_second` | 每秒音频或视频的美元价格 | `0.1` 即每秒 $0.10 |
| `input_cost_per_query` | 每次搜索或工具查询的美元价格 | `0.005` 即每 1000 次查询 $5 |
| `input_cost_per_character` | 每个输入字符的美元价格 | `1.5e-05` 即每 100 万字符 $15 |

费率的变体沿用同一单位，只是追加后缀。`_batches`、`_priority` 和 `_flex` 是批处理与服务档位费率；`_above_200k_tokens` 和 `_above_272k_tokens` 是长上下文费率，提示词一旦超过对应规模即适用；`cache_creation_input_token_cost_above_1hr` 是 1 小时提示词缓存写入费率（Anthropic），没有该费率的模型会按其输入费率的 2 倍与 `cache_creation_input_token_cost` 的 1.6 倍中较高者计费，当该写入费率为 0 时则按 0 计；`cache_creation_input_token_cost_above_12hr` 是 12 小时提示词缓存写入费率（OpenAI GPT-5.6 及更新版本，位于 `/responses`）。

要把厂商“每 100 万 Token $X”的报价换算成成本表数值，除以 1,000,000 即可。例如每 100 万 Token $2.50 就是 `2.5e-06`。

```yaml
model_list:
  - model_name: my-model
    litellm_params:
      model: openai/{{openai_large}}
    model_info:
      input_cost_per_token: 2.5e-06   # $2.50 per 1M input tokens
      output_cost_per_token: 1.5e-05  # $15 per 1M output tokens
```

## 一次请求是如何计价的

响应返回后，LiteLLM 会读取提供商的用量块，把它拆分成计费方式不同的各类 Token，再把每一类的数量乘以对应费率。以一个包含 `input_cost_per_token: 1e-05`、`cache_read_input_token_cost: 2.5e-07` 和 `output_cost_per_token: 5e-05` 的条目为例，某请求有 112,000 个提示词 Token（其中 100,000 个为缓存读取）和 800 个输出 Token，其花费为：

```text
 12,000 uncached input tokens x 1e-05    = $0.12
100,000 cache read tokens     x 2.5e-07  = $0.025
    800 output tokens         x 5e-05    = $0.04
                                  total  = $0.185
```

其余情形都遵循同样的模式：提示词超过长上下文阈值时使用 `_above_..._tokens` 费率；以 `service_tier: priority` 或 `flex` 发送的请求使用对应后缀费率；音频、图片、视频与推理 Token 在条目中有专属费率时用自己的费率，没有时则用文本费率。带有区域加价（如数据驻留区域）的条目，会把总额乘以条目上记录的 `regional_processing_uplift_multiplier_<region>`。

有些提供商会自行返回请求成本，LiteLLM 会直接采用该数值。xAI 上报的是 `cost_in_usd_ticks`，一个 tick 等于 1e-10 美元。由于 xAI 只上报一个总额，LiteLLM 会按自身 Token 计算得出的比例把它分摊到输入与输出。

## 货币

花费始终以美元追踪。LiteLLM 在请求时不会做任何货币换算。当厂商只用其他货币公布价格时，成本表条目会按固定汇率一次性换算成美元，该汇率记录在条目的 `metadata.comment` 中。

每个请求的结果会以美元浮点数写入 `LiteLLM_SpendLogs.spend`，并汇总到密钥、用户与团队花费中用于预算。由于是浮点数，日志中可能出现 `0.14500000000000002` 这样的值。这个尾差远小于一美分，即使累计数十亿次请求也是如此。

## 请求何时计为 $0

当请求所用的模型或某项费率在成本表中缺失时，该请求会计为 $0，但仍会以 `spend = 0` 记录日志。若模型条目上明明有非零费率，请求却仍计为 $0，代理还会把它计入 `litellm_zero_cost_requests_total` Prometheus 指标。如何解读该警告并补齐缺失费率，见[计为 $0 的请求](./cost_tracking#%E8%AE%A1%E4%BB%B7%E4%B8%BA-0-%E7%9A%84%E8%AF%B7%E6%B1%82)。
