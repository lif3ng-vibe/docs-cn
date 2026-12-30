# OpenAI 兼容提供商的原生 /v1/responses 透传

`litellm_params.model` 前缀为 `openai/` 的部署本来就会把 `/v1/responses` 原生发送到 `{api_base}/responses`。而提供商自身没有 Responses API 配置的部署——`custom_openai/`、`openai_like/`、`baseten/` 以及其他大多数 OpenAI 兼容提供商都是如此——默认会把 `/v1/responses` 经由 `/v1/chat/completions` 桥接：输入被转换为 messages，对话补全再被转换回 Responses 对象，Responses 独有的请求字段则被近似或丢弃。当服务端自己提供 `/responses` 时，把 `/v1/responses` 加入 `model_info.supported_endpoints` 即可原样转发请求、不做翻译。该开关按部署读取，不依赖提供商前缀，因此对 `baseten/` 这类具名提供商与对 `custom_openai/` 效果相同。<SinceVersion v="1.101.0" />

```yaml
model_list:
  - model_name: my-open-model
    litellm_params:
      model: custom_openai/some-open-model
      api_base: https://inference.example.com/v1
      api_key: os.environ/EXAMPLE_API_KEY
    model_info:
      supported_endpoints: ["/v1/chat/completions", "/v1/responses"]
```

在具名的 OpenAI 兼容提供商上写同一行，仍会沿用该提供商的 API 基地址、API 密钥与成本映射价格，因此无需把部署改成 `custom_llm_provider: openai` 也能获得原生 Responses：

```yaml
model_list:
  - model_name: glm-5.2
    litellm_params:
      model: baseten/zai-org/GLM-5.2
      api_key: os.environ/BASETEN_API_KEY
    model_info:
      supported_endpoints: ["/v1/chat/completions", "/v1/responses"]
```

开启该选项后，发往代理 `/v1/responses` 的请求会以 `Authorization: Bearer <api_key>` POST 到 `{api_base}/responses`（此处即 `https://inference.example.com/v1/responses`），流式与非流式请求都一样。`model_info` 中带 `mode: responses` 的部署行为相同。不开启时部署继续经由 `/v1/chat/completions` 桥接，而无论是否开启，发往该部署的 `/v1/chat/completions` 调用都不受影响。`/v1/messages` 与 `/v1/responses` 两个开关相互独立：服务端两者都支持时请同时列出，参见 [/v1/messages 原生透传](./anthropic_unified/native_passthrough.md)

```bash
curl http://0.0.0.0:4000/v1/responses \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H "content-type: application/json" \
  -d '{"model": "my-open-model", "input": "Say hi in three words"}'
```

## `previous_response_id` 在无状态后端上

原生路径会按原样把 `previous_response_id` 转发给后端，由后端负责解析。不存储响应的 OpenAI 兼容服务端会拒绝它（通常返回 400），该错误会原样返回给调用方。面对这类后端，要么每回合都在 `input` 中带上完整的对话历史，要么不开启该选项、改用桥接路径并设置 `store_prompts_in_spend_logs: true`，让 LiteLLM 从自己的花费日志中解析 `previous_response_id`

| 部署 `model` | 开启选项后的 `/v1/responses` | 未开启时的 `/v1/responses` |
|---|---|---|
| `openai/<model>` | 原生 | 原生 |
| `custom_openai/<model>` | 原生透传 | 经由 `/v1/chat/completions` 桥接 |
| `baseten/<model>` 及其他没有自身 Responses API 配置的 OpenAI 兼容提供商 | 原生透传 | 经由 `/v1/chat/completions` 桥接 |

部分具名的 OpenAI 兼容提供商（例如 `hosted_vllm/`）自带 Responses API 支持，无需该选项也会原生发送 `/v1/responses`。具体情况请查看对应提供商页面
