# 错误参考

经由 LiteLLM AI 网关失败的每个请求，都会返回一个 JSON 错误体和一个 HTTP 状态码。OpenAI 形态的路由返回兼容 OpenAI 的响应体；Anthropic Messages 路由返回 Anthropic 的错误体，见[Anthropic Messages 路由上的错误](#anthropic-messages-路由上的错误)，流式场景的例外情况见[流式错误](#流式错误)。本页是解读这些错误的参考：负载里有哪些字段、哪些错误来自网关、哪些来自上游提供商、每个状态码和错误类型是什么含义，以及回退链（fallback chain）无目标可用时网关会返回什么。

如果只想快速掌握区分提供商与网关的判断规则，请参阅[错误诊断](/docs/proxy/error_diagnosis)。各提供商的错误码和可直接照抄的故障转移修复方法（AWS Bedrock、OpenAI、Anthropic、Azure OpenAI 与 Vertex AI）见[提供商错误指南](https://docs.litellm.ai/docs/errors)。Python SDK 的异常类和各提供商的映射表见[异常映射](/docs/exception_mapping)。

## 错误负载

请求 LLM API 路由（`/chat/completions`、`/completions`、`/embeddings`、`/responses` 以及其他 OpenAI 形态的端点）失败时，返回一个顶层的 `error` 对象：

```json
{
  "error": {
    "message": "litellm.RateLimitError: RateLimitError: OpenAIException - Rate limit reached for {{openai_small}} in organization org-abc on requests per min (RPM): Limit 3, Used 3.",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `error.message` | string | 人类可读的描述。提供商故障时，这里是完整的 LiteLLM 异常字符串，同时内嵌了 LiteLLM 异常名和提供商异常名。要判断错误归属，解析的就是这个字段 |
| `error.type` | string or null | 粗粒度的分类。源自网关的错误携带 LiteLLM 特有的值，如 `budget_exceeded`、`key_model_access_denied`；源自提供商的错误携带 OpenAI 风格的值，如 `throttling_error`、`invalid_request_error`，且经常为 `null`。把它当作提示即可，别当作首要判断依据 |
| `error.param` | string or null | 出错的请求参数（网关能识别时）。缺少必填字段时为 `messages`，模型访问被拒时为 `model`，虚拟密钥（virtual key）问题时为 `key` |
| `error.code` | string | 几乎总是字符串形式的 HTTP 状态码（`"429"` 而非 `429`）。对某些提供商错误来说，这里是提供商自己的错误码字符串，例如 `"invalid_api_key"` 或 `"context_length_exceeded"` |
| `error.provider_specific_fields` | object | 可选。仅在提供商返回了值得保留的结构化细节时出现，最典型的是 Azure OpenAI 的 `innererror` 内容过滤明细。参见[异常映射](/docs/exception_mapping#%E8%AE%BF%E9%97%AE%E6%8F%90%E4%BE%9B%E5%95%86%E7%89%B9%E5%AE%9A%E7%9A%84%E9%94%99%E8%AF%AF%E8%AF%A6%E6%83%85) |

有三种形态与上面不同，值得了解。

网关内部出现未处理异常时，返回刻意精简的响应体，不带 `param` 和 `code`，避免内部细节泄露给调用方：

```json
{"error": {"message": "Internal server error", "type": "internal_server_error"}}
```

请求不存在的路由时，Web 框架会在 LiteLLM 接手之前直接拒绝，返回框架自己的格式而非 `error` 信封。收到这种响应通常说明路径或 base URL 写错了，不是网关的错：

```json
{"detail": "Not Found"}
```

`/v1/management/*` 端点是另一套 API 面，返回 [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457)，content type 为 `application/problem+json`，成员为 `type`、`title`、`status` 和 `detail`，而不是 `error` 信封。本页记述的 LLM API 路由不受影响。

相比之下，格式错误的请求体会被归一化成标准信封。无法解析的 JSON 返回 400，`error.param` 为 `request_body`；结构合法但字段类型不对的请求体返回 400，`type` 为 `invalid_request_error`。

:::note

`error.code` 是字符串而不是整数。这与 [OpenAI Python 库的错误对象](https://github.com/openai/openai-python/blob/main/src/openai/types/shared/error_object.py)保持一致，因此针对 OpenAI SDK 编写的客户端无需改动就能反序列化 LiteLLM 的错误。比较时请用 `"429"`，或直接读 HTTP 状态行。

:::

## Anthropic Messages 路由上的错误

<SinceVersion v="1.110.0" />

服务 Anthropic Messages API 的路由会用 [Anthropic 的错误格式](https://docs.claude.com/en/api/errors)返回网关自身的错误，因此 Anthropic SDK 和 Claude Code 读这些错误的方式与读 Anthropic 返回的错误完全一致。这些路由是 `/v1/messages`、`/v1/messages/count_tokens`、`/claude_code_gateway` 下的同两个路由，以及 `/anthropic/` 下的所有路由。模型列表路由（`/v1/models`、`/models` 和 `/claude_code_gateway/v1/models`）只在请求携带 `anthropic-version` 头时才使用这种格式，否则保持 OpenAI 响应体。自 v1.117.0 起，同一个头也会让这些根下的单次模型查询（例如 `/v1/models/{model_id}`）以及 `/v1/skills` 及其子路由采用这种格式，这样 Anthropic SDK 的 `models.retrieve()` 和 skills 调用也能读到错误类型。此时这些路由上的请求校验错误是一个 422 `invalid_request_error`，message 拼接了无效字段，取代 FastAPI 的 `detail` 列表。`/v1/models` 下的 Gemini 路由（`generateContent`、`streamGenerateContent` 和 `countTokens`）以及 `/v1/skills/{skill_id}/archive` 下载，无论是否带这个头都保持各自的响应体。其余所有路由都保持上文所述的 OpenAI 响应体。[流式错误](#流式错误)讲述了这些路由上的流式请求如何失败。

一个预算为零的密钥带上 `x-request-id: req-docs-check-1` 头调用 `/v1/messages` 时，会得到如下响应体，状态码与它在 `/v1/chat/completions` 上拿到的 422 相同：

```json
{
  "type": "error",
  "error": {
    "type": "invalid_request_error",
    "message": "Budget has been exceeded! Key=zero-budget (sk-...PO3g) Current cost: 0.0, Max budget: 0.0",
    "litellm_error_type": "budget_exceeded"
  },
  "request_id": "req-docs-check-1"
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `type` | string | 恒为 `"error"` |
| `error.type` | string | 该 HTTP 状态对应的 Anthropic 错误类型，见下表 |
| `error.message` | string | 与 OpenAI 形态路由为同一错误返回的 message 相同 |
| `error.litellm_error_type` | string | 可选。在 Messages 处理器之前抛出的错误以及所有模型访问拒绝上设置，取值为 OpenAI 形态路由放进 `error.type` 的那个 LiteLLM 错误类型（如 `budget_exceeded`、`team_model_access_denied`、`token_not_found_in_db`）。若取值只会重复 `error.type` 或该状态的默认类型，则省略 |
| `request_id` | string | 可选。请求 `x-request-id` 头的值，仅在客户端发送了该头时存在。网关已调用提供商之后才失败的流式请求没有这个字段。`/anthropic/` 路由上的提供商错误会改为携带 Anthropic 自己的 `request_id`，见下文 |
| `error.provider_specific_fields` | object | 可选。与 OpenAI 形态响应体携带的提供商细节相同 |
| `error.litellm_call_id` | string | 可选。`general_settings.include_call_id_in_error_body` 开启时设置。参见[报告问题](#报告问题) |
| `error.details` | object | 可选，自 v1.111.0 起。[消息会话线程](/docs/anthropic_unified#%E8%AF%B7%E6%B1%82%E6%A0%BC%E5%BC%8F)错误的机器可读码，例如 `{"error_code": "thread_not_found"}` |

这些路由上没有 `error.code` 和 `error.param`，请从 HTTP 状态行读取状态。

:::tip

代码里如果靠 `error.type` 匹配 `budget_exceeded` 这类网关错误类型，在这些路由上必须改读 `error.litellm_error_type`，因为 `error.type` 存的是该状态对应的 Anthropic 类型。[网关错误类型](#网关错误类型)表列出了这些取值。

有一类预算拒绝没有 `error.litellm_error_type`：防护栏（guardrails）加到请求上的标签所挂的预算，是在 Messages 处理器内部检查的，因此返回 422、`error.type` 为 `api_error`，message 以 `Budget has been exceeded! Tag=` 开头。

:::

网关在请求到达 Messages 处理器之前抛出的错误（认证、模型访问、预算、请求体格式错误、请求大小限制，以及[准入控制](/docs/proxy/server_tuning#%E4%BB%8E-s3-%E6%88%96-gcs-%E5%8A%A0%E8%BD%BD-configyaml)）会按下面的方式把状态码映射到 `error.type`：

| 状态码 | `error.type` |
|---|---|
| 400 | `invalid_request_error` |
| 401 | `authentication_error` |
| 402 | `billing_error` |
| 403 | `permission_error` |
| 404 | `not_found_error` |
| 409 | `conflict_error` |
| 413 | `request_too_large` |
| 429 | `rate_limit_error` |
| 500 | `api_error` |
| 503（准入控制） | `overloaded_error` |
| 504 | `timeout_error` |
| 529 | `overloaded_error` |
| 408 及其他 5xx | `api_error` |
| 其他 4xx（例如预算拒绝的 422） | `invalid_request_error` |

模型访问拒绝在这些路由上返回 404 `not_found_error` <SinceVersion v="1.117.0" />（Anthropic 自己的 API 对不提供服务的模型名返回的也是这个状态码）。适用于无权使用所请求模型的密钥、团队、用户、客户、组织、项目或智能体（agent），以及 teams、角色或 scopes 不允许该模型的 JWT。`error.litellm_error_type` 仍会标明网关类型（如 `team_model_access_denied` 或 `customer_model_access_denied`）。自 1.117.0 起，teams 不允许该模型的 JWT 在所有路由上都得到 `team_model_access_denied`，角色或 scopes 不允许的得到 `key_model_access_denied`（旧版本返回 `auth_error`）。Claude Code（在 2.1.337 和 2.1.341 上验证过）会把 `apiKeyHelper` 密钥收到的 403 当作过期凭证，并连续几分钟重新运行该 helper；收到 404 时只显示一次自己的提示（让用户用 `/model` 换一个模型），之后不再重试。旧版本返回的是 403（1.85.0 之前，密钥、团队、用户、组织和项目的拒绝返回 401），因此凡是捕获 Anthropic SDK `PermissionDeniedError` 来处理模型拒绝的代码，从 1.117.0 起还必须捕获 `NotFoundError`；只要还有代理运行旧版本，就应该两者都捕获。OpenAI 形态的路由对代理自身拒绝的模型仍返回 403。skills 路由和单次模型查询在模型拒绝时也保持不带 `anthropic-version` 头时的状态码，这个头只改变响应体。经 Anthropic 路由把请求转发给另一个 LiteLLM 代理时，转发方会在所有路由上原样返回那个代理的 404。

`/anthropic/` 路由没有 Messages 处理器，因此网关在这些路由上的自身错误（包括限流）都按上表映射，并携带 `error.litellm_error_type`。

在 `/v1/messages`、count_tokens 和 `/claude_code_gateway` 路由上，处理器服务请求期间抛出的错误（例如网关限流、提供商拒绝、超时或未知模型名）在 400、401、403、404、413、429、500 和 529 上取 Anthropic 对应的类型，其余状态（包括 402、409 和 504）取 `api_error`。它们没有 `error.litellm_error_type`，上文所述的模型访问拒绝除外。提供商错误仍会像在 OpenAI 形态路由上那样在 `error.message` 里点名提供商；例外是提供商超时或断开连接的流式请求，见[流式错误](#流式错误)：

```json
{
  "type": "error",
  "error": {
    "type": "invalid_request_error",
    "message": "litellm.BadRequestError: AnthropicException - {\"type\":\"error\",\"error\":{\"type\":\"invalid_request_error\",\"message\":\"max_tokens: 100000000 > 128000, which is the maximum allowed number of output tokens for claude-haiku-5-5\"},\"request_id\":\"req_...\"} ..."
  }
}
```

`/anthropic/` 路由是透传，因此那里的提供商错误就是 Anthropic 自己的响应，原样返回。网关在这些路由上的自身错误没有 `request-id` 响应头。提供商错误的 `error.message` 不点名提供商，其 `request_id` 是 Anthropic 的，与 `request-id` 响应头同值，即使客户端发送了 `x-request-id` 也是如此：

```json
{"type":"error","error":{"type":"invalid_request_error","message":"max_tokens: 100000000 > 128000, which is the maximum allowed number of output tokens for claude-haiku-5-5"},"request_id":"req_011Ch9u1XnKBcB7mazDjbXH1"}
```

因此网关限流返回 429、`error.type` 为 `rate_limit_error`。在 `/v1/messages` 和 `/claude_code_gateway` 路由上，它没有 `error.litellm_error_type`，message 以 `Rate limit exceeded for` 开头。在 `/anthropic/` 路由上，它的 `error.litellm_error_type` 为 `throttling_error`，message 以 `litellm.RateLimitError:` 开头。[响应头](#响应头)和[是网关还是提供商的问题？](#是网关还是提供商的问题)中的 429 响应头规则在这里不适用，请按本节的方式对任何错误区分二者。提供商的 429 会在 `error.message` 里点名提供商，或在 `/anthropic/` 路由上附带 `request-id` 头；网关的 429 两者皆无。

在 Messages 处理器之外抛出的意外异常，在这些路由上返回 500 和 `{"type": "error", "error": {"type": "api_error", "message": "Internal server error"}}`，客户端发送过 `x-request-id` 时还带 `request_id`。在 `/v1/messages`、count_tokens 和 `/claude_code_gateway` 路由上，处理器内部抛出的异常则携带自己的 message，如上文所述。无法解析的 JSON 返回 400、`error.type` 为 `invalid_request_error`、没有 `error.litellm_error_type`。

## 响应头

失败响应的响应头携带 JSON 体所没有的诊断上下文。

| 响应头 | 出现时机 | 说明 |
|---|---|---|
| `x-litellm-call-id` | 认证成功后的任何失败 | 请求的关联 id。提工单、查日志都应引用这个值；它把 HTTP 响应与网关日志行、花费日志记录以及 OpenTelemetry 追踪记录关联起来。认证失败时没有这个头，因为在分配调用 id 之前请求就被拒绝了 |
| `retry-after` | 网关限流和路由器冷却 | 需要等待的秒数。它的出现意味着什么，见下方说明 |
| `rate_limit_type` | 网关限流 | 超出的是哪个维度：`requests`、`tokens` 或 `concurrent_requests` |
| `rate_limited_by` | 网关限流 | 超出的是哪个限制，按限流器的命名：`api_key`、`team`、`end_user`、`model_per_key`、`model_per_team`、`model_per_end_user`、`model_per_project` 等。与 `rate_limit_type` 搭配阅读：`model_per_end_user` 加 `tokens` 就是客户的 `model_tpm_limit` |
| `reset_at` | 网关限流 | 被超出的窗口重置的 UTC 时间戳 |
| `x-litellm-key-rpm-limit`、`x-litellm-key-max-budget`、`x-litellm-key-spend` | 认证后的大多数失败 | 调用所用密钥的配置上限与当前花费，可据此确认瓶颈是否在密钥本身 |
| `x-litellm-timeout` | 请求已到达某个部署（deployment）后的失败 | 该调用生效的超时值，单位为秒 |
| `x-should-retry` | 提供商可能已创建成功的 file、batch、video、character 或 container 创建请求 | 恒为 `false`。OpenAI SDK 看到它会跳过自动重试。见[可能已存在的创建请求](#可能已存在的创建请求) |

有三类响应头只出现在成功响应上，不要把失败处理逻辑建立在它们之上：`llm_provider-*`（上游自己的响应头，加前缀后原样转发）、`x-ratelimit-*`（上游的速率限制计数），以及 `x-litellm-attempted-retries` / `x-litellm-attempted-fallbacks`（成功前经历了多少次重试和回退跳转）。

:::tip

`retry-after` 是区分错误来源的有力信号。网关只在自己的速率限制和冷却时设置它，并且在 OpenAI 形态路由上不会把提供商的 `retry-after` 转发到错误响应。所以在这类路由上，带 `retry-after` 的 429 来自网关的限制，不带的来自提供商。`/anthropic/` 路由确实会把提供商的 `retry-after` 传回来，因此在 Anthropic Messages 路由上，请改用[Anthropic Messages 路由上的错误](#anthropic-messages-路由上的错误)中的判断方法。

:::

## 是网关还是提供商的问题？

网关会包装每一次上游失败，并在 `error.message` 中同时标出两层。从外往里读：

```
litellm.RateLimitError: RateLimitError: OpenAIException - Rate limit reached ...
^^^^^^^^^^^^^^^^^^^^^^                  ^^^^^^^^^^^^^^^
LiteLLM's normalized class              the provider that actually failed
```

出现 `<Provider>Exception` 字样，说明请求已离开网关、到达提供商并被提供商拒绝。没有这个字样，说明网关在调用提供商之前（或根本没有调用提供商）就拒绝了请求。

| 响应中的信号 | 来源 |
|---|---|
| `message` 包含 `OpenAIException`、`AnthropicException`、`AzureException`、`BedrockException`、`VertexAIException` 或其他任何 `<Provider>Exception` | 上游提供商 |
| `message` 不含提供商名，且 `type`（在 Anthropic Messages 路由上是 `litellm_error_type`）是 LiteLLM 的值，如 `budget_exceeded`、`expired_key`、`token_not_found_in_db`、`key_model_access_denied` | LiteLLM 网关 |
| `message` 以 `No deployments available for selected model` 或 `There are no healthy deployments for this model` 开头 | LiteLLM 网关（路由） |
| 429 且带 `retry-after`、`rate_limit_type`、`rate_limited_by` 或 `reset_at` 响应头（OpenAI 形态路由） | LiteLLM 网关（限流） |
| 429 且不带这些响应头（OpenAI 形态路由） | 上游提供商 |

完整示例（网关来源）。虚拟密钥的上限低于已累计的花费，请求在触达任何提供商之前就被 HTTP 422 拒绝：

```json
{
  "error": {
    "message": "Budget has been exceeded! Key=analytics-team (sk-...W8TA) Current cost: 0.06, Max budget: 0.05",
    "type": "budget_exceeded",
    "param": null,
    "code": "422"
  }
}
```

完整示例（提供商来源）。同样是 429 状态码，但 message 点名了提供商，负载里也没有任何网关的限流响应头：

```json
{
  "error": {
    "message": "litellm.RateLimitError: RateLimitError: OpenAIException - Rate limit reached for {{openai_small}} in organization org-abc on requests per min (RPM): Limit 3, Used 3.",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

## HTTP 状态码

网关返回底层故障对应的状态码，而不是一律折叠成 500。提供商故障时用的是提供商自己的状态码；网关故障时用的是网关选定的状态码。

| 状态码 | 常见来源 | 含义 | 是否重试 |
|---|---|---|---|
| 400 | 两者 | 请求格式错误、模型名未知、上下文窗口超限或内容政策违规。网关侧的 400 会在 `error.param` 中指明缺失的参数 | 否，先修正请求 |
| 401 | 两者 | 网关：虚拟密钥不存在或已过期。提供商：部署所配置的凭证被拒绝 | 否 |
| 403 | 网关 | 某项访问限制会阻止调用方使用所请求的模型或工具，具体是哪项限制见[网关错误类型](#网关错误类型)。自 1.117.0 起，[Anthropic Messages 路由](#anthropic-messages-路由上的错误)上的模型拒绝返回 404 | 否 |
| 404 | 两者 | 所请求的模型或路由不存在。自 1.117.0 起，调用方无权使用该模型时，Anthropic Messages 路由同样返回 404 | 否 |
| 408 | 两者 | 调用超过了生效的超时时间，message 中会同时给出配置的超时值和实际耗时 | 是，带退避 |
| 422 | 两者 | 网关：密钥、团队、用户或标签的花费上限已达（`budget_exceeded`）。提供商：提供商接受了请求的结构，但无法处理其内容 | 否 |
| 429 | 两者 | 超出了速率限制。参见下方的[这个 429 是哪种？](#这个-429-是哪种) | 是，遵守 `retry-after` |
| 499 | 客户端 | 客户端断开连接，上游调用被取消 | 不适用 |
| 500 | 两者 | 网关：未处理的内部错误。提供商：提供商侧错误，包括连不上提供商的网络故障，表现为 `InternalServerError ... Connection error.` | 是，带退避 |
| 503 | 提供商 | 提供商报告自身不可用或过载 | 是，带退避 |

关于 500 与 503 的区别：从未到达提供商的连接（DNS 失败、连接被拒、`api_base` 写错）会以 500 报告，message 中带 `Connection error.`，而不是 502 或 503。503 意味着提供商有响应，并告知自己不可用。

## 网关错误类型

这些 `error.type` 值由网关自身产生。看到其中之一，说明这次失败与提供商无关。在 [Anthropic Messages 路由](#anthropic-messages-路由上的错误)上，Messages 处理器之前抛出的错误会在 `error.litellm_error_type` 中携带相同的值；但如果该值只是其状态码的默认类型（如 4xx 上的 `invalid_request_error`），则不会携带。

| `error.type` | 状态码 | 原因 | 处理方式 |
|---|---|---|---|
| `token_not_found_in_db` | 401 | 虚拟密钥不存在 | 用 `/key/generate` 签发一个密钥 |
| `expired_key` | 401 | 密钥的 `expires` 时间戳已过 | 签发新密钥，或用 `/key/update` 延长当前密钥 |
| `auth_error` | 401 或 403 | 一般性认证失败，包括 JWT 校验失败和 JWT 拒绝（如 token 没有任何 teams） | 检查凭证；JWT 认证还需检查签发方（issuer）配置 |
| `auth_provider_unavailable` | 503 | 校验请求所需的身份提供方（例如其 JWKS 端点）不可达 | 检查到身份提供方的网络连通性 |
| `key_model_access_denied` | 403；自 1.117.0 起，[Anthropic Messages 路由](#anthropic-messages-路由上的错误)上为 404 | 密钥的 `models` 列表不包含所请求的模型，或 JWT 的角色或 scopes 不允许 | 把模型加入密钥，或调用 `/v1/models` 查看该密钥可用哪些模型 |
| `team_model_access_denied`、`user_model_access_denied`、`customer_model_access_denied`、`org_model_access_denied`、`project_model_access_denied`、`agent_model_access_denied` | 403；自 1.117.0 起，Anthropic Messages 路由上为 404 | 同样的限制，作用在团队（包括 JWT 的 teams）、用户、客户、组织、项目或智能体层面 | 在 `type` 所指的对象上授权 |
| `tool_access_denied` | 403 | 所请求的工具不在密钥或团队的允许工具列表中 | 把工具加入允许列表 |
| `key_vector_store_access_denied`、`team_vector_store_access_denied`、`user_vector_store_access_denied`、`org_vector_store_access_denied` | 401 | 调用方无权使用所请求的向量存储 | 把该存储加入 `type` 所指对象的 `object_permission.vector_stores` |
| `team_member_permission_error` | 401 | 调用方缺少执行该管理操作所需的团队成员权限 | 请团队管理员代为执行，或授予相应权限 |
| `key_search_tool_access_denied`、`team_search_tool_access_denied`、`user_search_tool_access_denied` | 403 | `search_tool_deny_by_default` 已开启，而 `type` 所指的密钥、团队或用户未授予所请求的搜索工具 | 把该工具加入 `type` 所指对象的 `object_permission.search_tools` |
| `budget_exceeded` | 422 | 达到了密钥、团队、用户或其他对象的花费上限，message 中报告当前花费和预算上限。设置 `litellm_settings.budget_exceeded_status_code: 429` 可改为返回 429。智能体会话上限（`max_budget_per_session`）返回 429 `throttling_error` | 提高预算，或等预算窗口重置 |
| `throttling_error` | 429 | 超出了 RPM、TPM 或最大并行请求数上限。提供商的 429 也用这个值，要靠响应头区分 | 按 `retry-after` 退避 |
| `invalid_request_error` | 400 | 必填参数缺失或格式错误，`error.param` 会指明是哪个 | 修正请求体 |
| `bad_request_error` | 400 | 网关侧的一般性请求拒绝 | 阅读 message |
| `not_found_error` | 404 | 引用的对象不存在 | 检查 id |
| `no_db_connection` | 400 或 503 | 该端点需要数据库。未配置数据库且调用方未使用主密钥时为 400；已配置的数据库不可达时为 503 | 设置 `DATABASE_URL`，或检查数据库健康状况 |
| `internal_server_error` | 500 | 网关未处理的异常 | 在网关日志中查找对应的 `x-litellm-call-id` |

路由失败目前没有专属的 `error.type`，要通过 message 前缀来识别。

| message 前缀 | 状态码 | 原因 |
|---|---|---|
| `No deployments available for selected model` | 429 | 模型组（model group）中的每个部署都因反复失败而进入冷却，message 中列出了冷却中的部署 id 和剩余秒数。失败日志会在 [`error_information.error_cooldown_deployments`](/docs/proxy/logging_spec#standardloggingpayloaderrorinformation) 中列出这个请求本可使用的部署及其 `api_base` |
| `There are no healthy deployments for this model` | 400 | 模型组中没有部署能承接这个请求 |
| `Not allowed to access model due to tags configuration` | 401 | 基于标签的路由把该调用方的所有部署都排除了 |
| `No deployments available - crossed budget` | 429 | 基于提供商预算的路由已耗尽每个候选部署的预算 |

## 这个 429 是哪种？

429 是网关和提供商都大量使用的状态码，值得单独做一遍排查。在 OpenAI 形态路由上，按下面的顺序检查响应；在 Anthropic Messages 路由上，请改用[Anthropic Messages 路由上的错误](#anthropic-messages-路由上的错误)中的判断方法。

网关限流会设置 `retry-after`、`rate_limit_type`、`rate_limited_by` 和 `reset_at`。`rate_limited_by` 点明了触发的是哪个限制（下例为 `api_key`），不用解析 message，message 里也会用文字重复一遍：

```json
{
  "error": {
    "message": "Rate limit exceeded for api_key: b2f139a7... Limit type: requests. Current limit: 1, Remaining: 0. Limit resets at: 2026-08-27 00:15:18 UTC",
    "type": "throttling_error",
    "param": null,
    "code": "429"
  }
}
```

网关的预算上限默认不是 429：它返回 422、`type` 为 `budget_exceeded`，除非把 `litellm_settings.budget_exceeded_status_code` 设为 429。路由冷却会设置 `retry-after`，message 以 `No deployments available for selected model` 开头。其余 message 中带 `<Provider>Exception` 的都是提供商自身的限流，且网关在返回之前已经用尽了配置的重试和回退。

在 Python SDK 中，无需解析字符串即可拿到这个分类。每个 `litellm.RateLimitError` 都带有 `category` 属性（取值来自 `RateLimitErrorCategory`）和 `rate_limit_type` 属性（取值来自 `RateLimitType`）：

```python showLineNumbers
import litellm
from litellm.exceptions import RateLimitErrorCategory

try:
    response = litellm.completion(model="{{openai_small}}", messages=[{"role": "user", "content": "hi"}])
except litellm.RateLimitError as e:
    if e.category == RateLimitErrorCategory.LITELLM_RATE_LIMIT:
        print(f"LiteLLM's own limiter: {e.rate_limit_type}")
    elif e.category == RateLimitErrorCategory.VENDOR_RATE_LIMIT:
        print("the upstream provider throttled us")
```

`category` 的取值为 `litellm_rate_limit`、`vendor_rate_limit`、`litellm_batch_rate_limit` 或 `vendor_batch_rate_limit`；`rate_limit_type` 的取值为 `requests`、`tokens`、`concurrent_requests`、`budget` 或 `max_iterations`。两者也会写入 `StandardLoggingPayload.error_information`，自定义回调与指标管线因此无需解析自由文本就能按成因拆分 429。

## 重试与回退

在返回错误之前，网关会先执行为模型组配置的重试与回退策略。重试是再次尝试同一个模型组；回退是切换到另一个模型组。配置方法见[回退机制（提供商故障转移）](/docs/proxy/reliability)。

**整条链都失败时，网关会重新抛出最初的异常**。你收到的状态码、`error.type` 和 `error.code` 来自*第一个*模型组的失败，而不是最后一个回退的。主模型组因 500 失败、回退组因 503 失败的请求，最终返回 500。

随后 message 会附上回退尝试的历史。读下面的示例：主模型组 `mock-500` 因 `InternalServerError` 失败，`Available Model Group Fallbacks` 列出了尝试过的链路，`Error doing the fallback` 报告了最后一跳的返回结果。

```json
{
  "error": {
    "message": "litellm.InternalServerError: InternalServerError: OpenAIException - The server had an error while processing your request. Sorry about that!. Received Model Group=mock-500\nAvailable Model Group Fallbacks=['mock-503']\nError doing the fallback: litellm.ServiceUnavailableError: ServiceUnavailableError: OpenAIException - The engine is currently overloaded, please try again later.No fallback model group found for original model_group=mock-503. Fallbacks=[{'mock-500': ['mock-503']}]",
    "type": null,
    "param": null,
    "code": "500"
  }
}
```

由这一设计可以推出三个细节。

`No fallback model group found for original model_group=<name>` 表示该模型组没有配置回退，因此主错误原样返回。这本身不是失败，而是网关在解释自己为什么没有转移故障。

回退细节由 `litellm.expose_router_debug_in_errors` 附加，默认开启。将其设为 `False` 即可从返回给调用方的 message 中剥离路由细节，包括已配置的回退目标名。重试次数会单独附加，形如 `LiteLLM Retried: 2 times, LiteLLM Max Retries: 2`。

*成功*的回退在响应体中不可见，响应就是普通的 200。可以从 `x-litellm-attempted-fallbacks` 响应头检测到它；`x-litellm-model-group` 则标明实际承接请求的模型组。这两个响应头只在成功时存在，失败的链路只能靠 `error.message` 或网关日志还原。

### 可能已存在的创建请求

<SinceVersion v="1.113.0" />

提供商可能已经创建成功的请求不会被重试，也不会回退。这包括：等待提供商应答时超时的创建请求、发出之后断开连接的创建请求，以及没带 `x-should-retry: true` 却收到 504、或带 `x-should-retry: false` 却收到 408 或 5xx 的创建请求。还包括：上传到某个模型组、但该组里另一个部署已经创建过的文件；LiteLLM 无法读取应答的 video/character/container 创建请求（返回 502）；以及提供商已创建、而 LiteLLM 既无法记录也无法取消的托管批处理 <SinceVersion v="1.117.0" />。哪些失败仍会重试，见[超时的创建请求只发送一次](/docs/proxy/reliability#creates-that-time-out-are-sent-once)。网关会按错误本应具有的状态码返回。对超时而言，该状态码在向 OpenAI 或 Azure 创建文件或批处理时是 500，在其他提供商（Mistral 等）以及 video 和 container 创建上是 408，因此请依据 `x-should-retry: false` 响应头而非状态码来判断。网关会加上这个头，并在 `error.message` 末尾附上一条说明。在 `enable_loadbalancing_on_batch_endpoints` 下各行指明某个模型组的文件上传，以及发送到模型组的 video 或 container 创建，还会在该说明之前多出 `LiteLLM: model group '<name>' failed with the error above. No fallback was attempted.`。批处理创建和用 `model` 字段指明所属组的上传则不会。下面是在无数据库代理上向 OpenAI 上传文件超时的例子：

```json
{
  "error": {
    "message": "Request timed out.\n\nThe provider may already have created this file, so check your newest files before you send it again",
    "type": "internal_server_error",
    "param": null,
    "code": "500"
  }
}
```

在无数据库的代理上，请先在发送目标提供商处列出最近的文件或批处理，确认实际想创建的那一个，再重新发送。直接调用 `GET /v1/files` 或 `GET /v1/batches` 列出的是 OpenAI 账户。要列出 Azure 上传，可用 `GET /azure/v1/files` 或 `GET /v1/files?custom_llm_provider=azure`。这些列表路由不会读取 `files_settings`：它们列出的是调用方团队或密钥可用的该提供商某个部署的账户，否则使用该提供商的环境变量（如 `AZURE_API_KEY` 和 `OPENAI_API_KEY`）。因此两个密钥可能列出不同的账户。如果 `files_settings` 或模型组上传把创建请求发到了另一个账户，就需要通过该提供商自己的 API 去那个账户查看。如果 `enable_loadbalancing_on_batch_endpoints` 依据文件各行把上传路由到某个模型组，那么文件到达提供商时名为 `modified_file.jsonl`，所以要按这个文件名和上传时间查找。

在有数据库的代理上，调用方的文件和批处理列表展示的是 LiteLLM 已记录的内容，超时的创建请求不会有记录。因此文件或批处理的说明文字会因调用者身份而异 <SinceVersion v="1.117.0" />。旧版本在所有代理上都使用无数据库版本的说明。代理管理员（`proxy_admin` 或 `proxy_admin_viewer`）会被提示去提供商自己的文件或批处理列表里查看。其他调用方则被告知该文件不会出现在自己的列表里，可以重新发送以获得可用的文件 id；如果是批处理，则应让 LiteLLM 管理员去提供商处查找（因为第二次发送可能把批处理跑两次）。只有 `proxy_admin` 能在 `GET /v1/containers` 中看到超时创建请求留下的容器，因此收到容器说明的其他调用方应让 LiteLLM 管理员去查找。

video、character 和 container 创建请求在所有代理上都会附加各自的说明 <SinceVersion v="1.116.0" />（最早出现在 `v1.116.0-rc.1`）。下面就是这些说明，便于在日志里按其匹配：

```text
# file, no database
The provider may already have created this file, so check your newest files before you send it again
# batch, no database
The provider may already have created this batch, so check your newest batches before you send it again
# file, database, not an admin
The provider may already have created this file, but LiteLLM has no record of it, so it will not show in your file list. Send it again to get a file id you can use
# batch, database, not an admin
The provider may already have created this batch, but LiteLLM has no record of it, so it will not show in your batch list and you cannot cancel it here. Ask your LiteLLM admin to look for it at the provider before you send it again, since a second send may run it twice
# file, database, admin
The provider may already have created this file, but LiteLLM has no record of it, so your file list here may not show it. Check the provider's own file list before you send it again
# batch, database, admin
The provider may already have created this batch, but LiteLLM has no record of it, so it will not show in your batch list. Look for it at the provider before you send it again, since a second send may run it twice
# video
The provider may already have created this video, so check with the provider before you send it again
# character
The provider may already have created this character, so check with the provider before you send it again
# container
The provider may already have created this container, so check your newest containers before you send it again
```

## 流式错误

流式请求有两种失败方式，取决于故障发生的时机，客户端必须两者都处理。

在首个分块之前失败与普通非流式失败没有区别：响应是 HTTP 错误状态码加常规的 JSON `error` 体，流尚未开启：

```
HTTP/1.1 500 Internal Server Error
content-type: application/json

{"error":{"message":"litellm.InternalServerError: InternalServerError: OpenAIException - ...","type":null,"param":null,"code":"500"}}
```

流已开始后再失败，状态码已无法更改，因为它已经是 200。网关会把错误作为最后一个 SSE 事件发出，其中携带同样的 `error` 对象：

```
HTTP/1.1 200 OK
content-type: text/event-stream

data: {"id":"chatcmpl-...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant","content":"Hel"}}]}

data: {"id":"chatcmpl-...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":"lo"}}]}

data: {"error": {"message": "litellm.APIConnectionError: APIConnectionError: OpenAIException - The server had an error while processing your request. Sorry about that!", "type": null, "param": null, "code": "500"}}
```

在 `/v1/messages`、count_tokens 和 `/claude_code_gateway` 路由上，响应尚未开启就失败的流式请求会得到 HTTP 错误状态码和 [Anthropic 错误体](#anthropic-messages-路由上的错误)，但其状态码和 message 不一定与非流式的同一请求相同。当提供商在首个分块之前超时或断开连接时，状态码是 500、`error.type` 为 `api_error`，message 不点名提供商；同一请求若不走流式，则得到 408 和一个点名 `AnthropicException` 的 message：

```
HTTP/1.1 500 Internal Server Error
content-type: application/json

{"type":"error","error":{"type":"api_error","message":"Timeout on reading data from socket"}}
```

响应一旦开启，状态码就已是 200，错误以 SSE 帧的形式到达。[保活心跳](/docs/proxy/timeout#%E4%B8%8A%E6%B8%B8%E5%AE%8C%E5%85%A8%E6%9C%AA%E5%93%8D%E5%BA%94%E5%89%8D%E7%9A%84%E9%9D%99%E9%BB%98%E6%9C%9F)会在首个分块之前就把响应打开，因为提供商安静时网关会发送 `: ping` 注释。调用提供商失败时（例如连不上提供商），流会以一个 Anthropic `error` 事件结束且没有 `data: [DONE]`，Anthropic SDK 会将其作为错误抛出：

```
HTTP/1.1 200 OK
content-type: text/event-stream; charset=utf-8

: ping

: ping

event: error
data: {"type": "error", "error": {"type": "api_error", "message": "litellm.Timeout: AnthropicException - litellm.Timeout: Connection timed out. Timeout passed=4.0, time taken=4.003 seconds\n\nLiteLLM: model group 'claude-unreachable' failed with the error above. No fallback was attempted."}}
```

提供商开启了自己的流、却在首个事件之前失败时，同样的错误体会以不带 `event:` 名的 `data:` 行到达，后面跟着 `data: [DONE]`。Anthropic SDK 只读取带事件名的帧，因此它会正常结束流，不报错、也没有任何事件：

```
HTTP/1.1 200 OK
content-type: text/event-stream; charset=utf-8

: ping

: ping

data: {"type":"error","error":{"type":"api_error","message":"Timeout on reading data from socket"}}

data: [DONE]
```

`post_call` 防护栏拦截流式响应时，在这些路由上同样发送 OpenAI 风格的 `data: {"error": ...}` 帧和 `data: [DONE]`。状态码为 400；若保活心跳已把响应打开，则为 200。

在 `/anthropic/` 路由上，流开始后的失败不会发送任何错误事件：网关直接关闭连接，流提前中断，curl 会报告 `transfer closed with outstanding read data remaining`。

不点名的 500、不带事件名的 `data:` 行，以及防护栏拦截时的 OpenAI 帧，都是网关已知的缺口，后续版本可能改变。请基于下面的检查方法构建逻辑（无论现在还是修复之后都成立），不要依赖具体的帧格式。

每个 SSE 负载都要先检查有没有 `error` 键，再当作分块处理，这样能同时捕捉 OpenAI 帧、Anthropic `error` 事件和不带事件名的 `data:` 行。在 Anthropic Messages 路由上，还要把没有以 `message_stop` 事件结尾的流视为失败。只看 HTTP 状态码的客户端会把流中途的失败记成一次成功，且补全（completion）内容被截断。

## 异常参考

Python SDK 抛出的类型化异常继承自对应的 OpenAI 异常类，因此现有的 OpenAI 错误处理代码无需改动即可工作。完整表格（包括每个提供商可能抛出哪些异常）见[异常映射](/docs/exception_mapping)。摘要如下：

| 状态码 | 异常 | 说明 |
|---|---|---|
| 400 | `BadRequestError` | |
| 400 | `ContextWindowExceededError` | `BadRequestError` 的子类；支持上下文窗口回退 |
| 400 | `ContentPolicyViolationError` | `BadRequestError` 的子类；支持内容政策回退 |
| 400 | `UnsupportedParamsError` | `BadRequestError` 的子类 |
| 401 | `AuthenticationError` | |
| 403 | `PermissionDeniedError` | |
| 404 | `NotFoundError` | 模型名未知时抛出 |
| 408 | `Timeout` | |
| 422 | `UnprocessableEntityError` | |
| 422 | `BudgetExceededError` | 代理的预算上限；携带 `current_cost` 和 `max_budget`。状态码取自 `litellm.budget_exceeded_status_code`（默认 422） |
| 429 | `RateLimitError` | 携带 `category` 和 `rate_limit_type` |
| 500 | `APIConnectionError` | 任何未映射错误的兜底 |
| 500 | `APIError` | |
| 503 | `ServiceUnavailableError` | |
| >=500 | `InternalServerError` | 任何未映射的 500 类提供商响应 |

每个 LiteLLM 异常都带有 `status_code`、`message` 和 `llm_provider`，提供商返回了结构化细节时还有 `provider_specific_fields`。

## 复现这些错误

测试错误处理不需要真的有提供商出故障。把一个部署指向本地某个返回你想要的状态码的 HTTP 服务器，再通过网关调用它即可。

```yaml title="config.yaml" showLineNumbers
model_list:
  - model_name: always-429
    litellm_params:
      model: openai/fail-429
      api_base: http://127.0.0.1:8199/v1
      api_key: sk-mock
  - model_name: unreachable
    litellm_params:
      model: openai/anything
      api_base: http://127.0.0.1:9/v1
      api_key: sk-mock
```

上面的 `unreachable` 部署根本不需要 mock 服务器；端口 9 会拒绝连接，直接复现 500 的 `Connection error.` 路径。要触发网关侧错误，就生成一个带相应约束的密钥，再用它发起调用：

```bash showLineNumbers
# 403 key_model_access_denied
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"key_alias": "restricted", "models": ["{{openai_small}}"]}'

# 429 throttling_error, on the second call within the same minute
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"key_alias": "capped", "rpm_limit": 1}'

# 422 budget_exceeded, once accrued spend passes the cap
curl -X POST 'http://localhost:4000/key/generate' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"key_alias": "tiny-budget", "max_budget": 0.05}'
```

要演练回退耗尽，配置一条从一个必然失败的模型组指向另一个的回退，然后调用主模型组。参见[回退机制（提供商故障转移）](/docs/proxy/reliability)。

## 报告问题

附上失败响应中的 `x-litellm-call-id`。它是串联网关日志、花费日志记录、请求的 OpenTelemetry 追踪和管理界面（Admin UI）Logs 页面的关联键，也是最快获得答复的方式。

同时附上完整的 `error` 对象、HTTP 状态码、响应头和你请求的 `model`。如果 message 中含有 `<Provider>Exception`，先查提供商自己的状态页；网关只是报告了这次失败，并不是它造成的。

只打印 `str(e)`（形如 `Error code: 400 - {...}`）的客户端拿不到响应头，因此也可以把 id 写进错误体。设置 `general_settings.include_call_id_in_error_body: true` 后，网关写出的每个 JSON 错误都会带上与响应头相同的值。该选项默认关闭，开启前错误体与现在保持逐字节一致。

```yaml
general_settings:
  include_call_id_in_error_body: true
```

在 OpenAI 形态的路由（`/v1/chat/completions`、`/v1/responses`，包括流式首分块错误）以及 `/v1/messages` 上，id 位于 `error` 对象内，也就是 OpenAI SDK 保留为 `e.body` 的那部分：

```json
{"error": {"message": "Invalid model name passed in model=gpt-nope", "type": "invalid_request_error", "param": "model", "code": "400", "litellm_call_id": "019b2c4d-e5f6-7890-abcd-ef1234567890"}}
```

```json
{"type": "error", "error": {"type": "invalid_request_error", "message": "Invalid model name passed in model=gpt-nope", "litellm_call_id": "019b2c4d-e5f6-7890-abcd-ef1234567890"}}
```

透传（passthrough）路由转发的是提供商自己的错误体，因此 id 加在顶层，提供商的 `error` 对象保持原样：

```json
{"type": "error", "error": {"type": "not_found_error", "message": "model: claude-nope"}, "litellm_call_id": "019b2c4d-e5f6-7890-abcd-ef1234567890"}
```

该设置只在网关已为 JSON 体设置 `x-litellm-call-id` 响应头的场景下附加 id，因此 422 请求校验错误、在 id 生成前就被拒绝的认证失败、流中途到达的错误以及非 JSON 的透传体都不受影响。

要查看网关发往上游的确切请求，用 `--detailed_debug` 重启或设置 `LITELLM_LOG=DEBUG`，也可以在单个请求体中加 `"litellm_request_debug": true`。参见[调试](/docs/proxy/debugging)。
