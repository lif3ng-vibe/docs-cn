# eu/jev

<SinceVersion v="1.109.0" />

面向 [eu/jev](https://eu-jev.com/docs) 决策 API 的透传端点。eu/jev 托管在欧盟，System One 推理运行在它位于德国的服务器上：提示词与响应在那里处理且不作存储，你发送的数据不出德国。它返回带类型的决策（一个选项、一个分数，或一个是/否概率）而非文本，请求体与 [TypeSafe](../decisions.md#v1systemone) 同为 System One 格式。

| 功能 | 支持情况 | 说明 |
|-------|-------|-------|
| 成本追踪 | ✅ | 按响应中的 `usage` 字段与模型注册表计价 |
| 日志 | ✅ | 适用于所有集成 |
| 终端用户追踪 | ❌ | [需要的话请告诉我们](https://github.com/BerriAI/litellm/issues/new) |
| 流式 | ❌ | eu/jev API 不提供 |

只需把 `https://eu-jev.com` 替换为 `LITELLM_PROXY_BASE_URL/eu_jev`。只有 `POST /eu_jev/v1/systemone` 会被转发，其余 eu/jev 路径一律返回 404。

LiteLLM 会从代理环境注入 eu/jev API 密钥，客户端只需要一个 LiteLLM 虚拟密钥（virtual key）。未配置 eu/jev 密钥时，该路由返回 503。透传的 `custom_body` 字段会被 400 拒绝，因此 eu/jev 收到的负载始终是虚拟密钥校验时所依据的那份。

## 快速上手

1. 在代理环境中设置 eu/jev API 密钥。

```bash showLineNumbers
export EU_JEV_API_KEY=""
# 可选，默认为 https://eu-jev.com
export EU_JEV_API_BASE="https://eu-jev.com"
```

2. 启动代理。

```bash showLineNumbers
litellm

# RUNNING on http://0.0.0.0:4000
```

3. 通过代理向 eu/jev 提问。

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/eu_jev/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "eu-jeff-latest",
  "state": "I was charged twice. Can I get a refund?",
  "questions": {
    "team": {
      "type": "choice",
      "instructions": "Which team should handle this?",
      "criteria": {
        "billing": "Payments, invoices, and refunds",
        "support": "Technical issues and bugs"
      }
    }
  }
}'
```

响应即 eu/jev 的原始返回，未作改动：

```json
{
  "model": "eu-jeff-1.0.0",
  "answers": {
    "team": {
      "type": "choice",
      "choice": "billing",
      "confidence": 0.9,
      "probabilities": {"billing": 0.95, "support": 0.05}
    }
  },
  "usage": {"input_tokens": 64, "output_tokens": 0},
  "meta": {
    "request_id": "8febf2e9-1643-4446-a7cf-7fc3bcf2b391",
    "mode": "live",
    "latency_ms": 180,
    "cost_eur": "0.000002368"
  }
}
```

请求携带一个 `state`（最长 100,000 字符的字符串，或 JSON 对象/数组），以及一到八个具名的 `questions`。每个问题可以是：在 2 到 64 个选项间做选择的 `choice`；返回答案为"是"的概率的 `noul`；或在 2 到 10 级有序刻度上打分的 `score`。`eu-jeff-latest` 跟随当前发布版本，`eu-jeff-1.0.0` 则固定到该版本。参见 [eu/jev API 参考](https://eu-jev.com/docs)。

## 虚拟密钥与速率限制

虚拟密钥需要有 `eu_jev/<model>` 的访问权，例如 `eu_jev/eu-jeff-latest` 或 `eu_jev/*`。不带 `model` 的请求，以及旧名称 `jeff-latest` 和 `jeff-1.0.0`，都按 `eu_jev/eu-jeff-latest` 计。密钥上的 `model_rpm_limit` 也作用于同一个名称。

如果密钥只列了 `eu-jev` 这样的代理模型名，或所属访问组不包含 `eu_jev/eu-jeff-latest`，在 `/eu_jev/v1/systemone` 上会得到 403。请同时给它配上 `eu_jev/eu-jeff-latest`，或按下文所示通过 `/v1/systemone` 调用代理模型。

## 配置与管理界面（Admin UI）中的模型

eu/jev 也是一个[决策（decisions）](../decisions.md)提供商，因此来自配置文件或管理界面（Admin UI）"Add Model" 标签页的模型，可在 `POST /v1/systemone` 上应答，也可在 `POST /v1/decisions` 上以 OpenAI 格式应答。

```yaml showLineNumbers
model_list:
  - model_name: eu-jev
    litellm_params:
      model: eu_jev/eu-jeff-latest
      api_key: os.environ/EU_JEV_API_KEY
```

```bash showLineNumbers
curl -X POST 'http://0.0.0.0:4000/v1/systemone' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "eu-jev",
  "state": "I was charged twice. Can I get a refund?",
  "questions": {
    "team": {
      "type": "choice",
      "instructions": "Which team should handle this?",
      "criteria": {
        "billing": "Payments, invoices, and refunds",
        "support": "Technical issues and bugs"
      }
    }
  }
}'
```

当代理级模型（即没有为某个团队单独添加的模型）同时设置了 `use_in_pass_through: true` 时，`/eu_jev/v1/systemone` 会改用它的 `api_key`（若设置了 `api_base` 也一并使用），而不是 `EU_JEV_API_KEY` 和 `EU_JEV_API_BASE`。团队级模型永远不会提供这两者。

## 成本追踪

花费按响应中的 `usage.input_tokens` 与 `usage.output_tokens`，以及 LiteLLM 模型注册表中 `eu_jev/<model>` 条目（`eu-jeff-1.0.0`、`eu-jeff-latest`）计算。eu/jev 只对输入 token 计费，输出 token 免费。请求会按 eu/jev 上报的带版本模型入账记录，例如 `eu_jev/eu-jeff-1.0.0`，即使请求用的是 `eu-jeff-latest` 别名。

LiteLLM 按注册表价格记账。响应中的 `meta.cost_eur` 是 eu/jev 自己以欧元计的收费，透传时保持不变。
