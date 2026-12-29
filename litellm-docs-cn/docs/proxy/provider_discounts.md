# 提供商折扣

可以针对特定提供商或模型按百分比打折（适用于与提供商谈定企业协议价的场景）。

## 在 LiteLLM 代理服务器中使用

**第 1 步：在 config.yaml 中添加折扣配置**

```yaml
# Apply 5% discount to all Vertex AI and Gemini costs
litellm_settings:
  cost_discount_config:
    vertex_ai: 0.05  # 5% discount
    gemini: 0.05     # 5% discount
    openrouter: 0.05 # 5% discount
    # openai: 0.10   # 10% discount (example)
```

**第 2 步：启动代理**

```bash
litellm /path/to/config.yaml
```

折扣会自动应用到已配置提供商的所有成本计算中，批处理作业与实时（realtime）会话除外（见[为单个模型打折](#为单个模型打折)）。


## 折扣的计算方式

- 折扣在其他所有成本计算（token、缓存、工具等）**之后**才应用
- 折扣按百分比表示（0.05 = 5%，0.10 = 10%，以此类推）
- 折扣只对已配置的提供商和模型生效
- 原始成本、折扣金额和最终成本都会记录在成本明细日志中
- 折扣信息会通过响应头返回：
  - `x-litellm-response-cost` - 折扣后的最终成本
  - `x-litellm-response-cost-original` - 折扣前的成本
  - `x-litellm-response-cost-discount-amount` - 折扣金额（美元）

<SinceVersion v="1.113.2" /> 返回 `usage.cost` 的 Fireworks AI 路由器调用（如 [FireRouter](../providers/fireworks_ai.md#%E6%88%90%E6%9C%AC%E8%BF%BD%E8%B8%AA)）会按 Fireworks 上报的成本原样记录，并跳过 `cost_discount_config`，因此这类响应没有 `x-litellm-response-cost-discount-amount` 头。直接调用 Fireworks 模型仍会应用已配置的折扣。

## 为单个模型打折

<SinceVersion v="1.108.0" /> 密钥还可以用 `<provider>/<model>` 的形式指定单个模型，或用 `vertex_ai/claude-*` 这类 glob 指定一组模型（最早出现在 `v1.107.0-dev.1`）。这里的模型指部署 `litellm_params.model` 中的那个，因此对 `model: openai/gpt-6.2-astra` 来说，键就是 `openai/gpt-6.2-astra`，与它公开的 `model_name` 无关。用公开名称写的键匹配不到任何东西。LiteLLM 会先用精确的模型键，其次用字面字符最多的匹配 glob，最后才用裸提供商键。也就是说，模型键会取代该模型的提供商折扣，而不是与之叠加。

```yaml
litellm_settings:
  cost_discount_config:
    openai: 0.05               # 5% off every other OpenAI model
    openai/gpt-6.2-astra: 0.5  # 50% off gpt-6.2-astra
```

LiteLLM 为批处理作业和实时会话计价时不使用 `cost_discount_config`，因此在这两种场景下任何键都不会改变 LiteLLM 中的成本。

### 有截止日期的账户促销

提供商偶尔会给部分账户某个模型为期几周的折扣。OpenAI 在 2026 年末推出的 `gpt-6.2-astra` 五折优惠（2027 年 1 月 15 日太平洋时间 10:00 结束）就是一例。仅凭模型键就能让 LiteLLM 的花费日志和预算在促销期间与你的账单保持一致。

```yaml
litellm_settings:
  cost_discount_config:
    openai/gpt-6.2-astra: 0.5
```

添加之前，请把该模型一天的 LiteLLM 花费与提供商的用量仪表板或发票核对一遍。LiteLLM 按每个响应的 `usage` 计价，所以提供商已经从 `usage` 里扣掉的折扣会被重复计算。2026 年 12 月，使用 OpenAI `gpt-6.2-astra` 优惠的账户在响应中上报的 `usage` 仍是完整 token 数，而 OpenAI 只按其中一半计费，因此在这种情形下这个键是必需的。

这个键覆盖经由该提供商对该模型的每一次调用，无论 `service_tier` 是什么。OpenAI 的优惠只覆盖标准档请求，所以在这个键生效期间，priority 和 ultrafast 请求会被记录为 OpenAI 实际费用的一半。这个键还会把 LiteLLM 加在 token 之上的费用（例如 web search 费）一并减半，而优惠条款完全没有提到这些费用。这个键只按提供商和模型区分，不匹配部署或 API 密钥。因此如果同一个模型名在多个 OpenAI 账户之间做负载均衡，落到没有优惠的账户上的调用同样会被记录为一半。这个键没有过期时间。促销结束后请把它移除，否则 LiteLLM 会继续按实际成本的一半记录。

## 支持的提供商

所有 LiteLLM 支持的提供商都可以设置折扣。常见示例：

- `vertex_ai` - Google Vertex AI
- `gemini` - Google Gemini
- `openai` - OpenAI
- `anthropic` - Anthropic
- `azure` - Azure OpenAI
- `bedrock` - AWS Bedrock
- `cohere` - Cohere
- `openrouter` - OpenRouter

完整提供商列表参见 [LlmProviders](https://github.com/BerriAI/litellm/blob/main/litellm/types/utils.py) 枚举。
