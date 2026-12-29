---
title: "把 Langfuse 回调迁移到 OpenTelemetry v2"
sidebar_label: "把 Langfuse SDK 回调迁移到 OpenTelemetry v2"
description: "从 langfuse SDK 回调迁移到基于 OpenTelemetry v2 的 langfuse_otel。列出破坏性变更、迁移步骤、验证方法与回滚方式。"
---
# 把 Langfuse SDK 回调迁移到 OpenTelemetry v2

{/* keep-version-note */}

本指南把代理从基于 SDK 的 `langfuse` 回调迁移到基于 OpenTelemetry v2 的 `langfuse_otel` 回调。动手前请先读完破坏性变更。在默认设置下，V2 发给 Langfuse 的数据远多于 SDK 回调，且不包含提示词，因此单纯更换回调会同时改变你的 Langfuse 账单和追踪里呈现的内容。

如果你已经在不带 `LITELLM_OTEL_V2` 的情况下运行 `langfuse_otel`，请改看[通用 V2 迁移指南](./opentelemetry_v2_migration)。

## 破坏性变更

以下每一条都会在切换时立即生效，且每条都有能把行为恢复成 SDK 表现的设置。

| 变化点 | 切换后的表现 | 处理办法 |
|---|---|---|
| **追踪量**：V2 默认发送整棵请求树 | 每个请求都会增加 HTTP、鉴权、Postgres、Redis、防护栏、MCP 与消费写入的 span，`/model/info` 这类管理调用也会各自成为一条追踪。相同请求速率下，Langfuse 的摄入量可能增长一个数量级甚至更多 | 为你自己的项目设置 `LITELLM_OTEL_LANGFUSE_SPAN_SCOPE=llm_only`，为密钥与团队项目设置 `LITELLM_OTEL_LANGFUSE_DESTINATION_SPAN_SCOPE=llm_only` <SinceVersion v="1.111.0" />。在更早的版本上，为每个密钥和团队回调设置 `langfuse_span_scope: llm_only` |
| **提示词捕获**：V2 默认不捕获消息内容 | Langfuse 中输入与输出为空 | 设置 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=span_only`。这对代理上所有 V2 OTel 回调生效。密钥或团队可用 `capture_message_content` <SinceVersion v="1.108.0" /> 单独覆盖 |
| **默认主机**：不设 `LANGFUSE_HOST` 时，V2 发往美区云（`https://us.cloud.langfuse.com`），而 SDK 回调用的是欧区云（`https://cloud.langfuse.com`）；`LANGFUSE_BASE_URL` 不会被读取 | 导出发到错误区域，并以 401 失败 | 显式设置 `LANGFUSE_HOST` |
| **已存储的密钥与团队回调**：保存下来的 `langfuse` 条目不会被自动转换 | 这些密钥和团队仍通过 SDK 回调记录；一旦加上 `langfuse_otel`，则会重复记录 | 把每一条重新注册为 `langfuse_otel`，并删除旧条目（[第 3 步](#3-move-key-and-team-callbacks)） |
| **密钥字段名**：V2 只读 `langfuse_secret_key` | 用旧字段 `langfuse_secret` 保存的条目会把日志记到你的项目而不是该租户的项目，且不报错 | 重新注册时使用 `langfuse_secret_key` |
| **自定义租户主机**：密钥或团队上的 `langfuse_host` 需要加入白名单 | 该租户的追踪不会发往其主机，代理会记录一条警告 | 把主机加入 `provider_url_destination_allowed_hosts` |
| **其他 OTel 回调**：`LITELLM_OTEL_V2=true` 会把代理上所有 OTel 回调切到 V2，`logfire` 除外 | 你的 `otel`、Arize、Phoenix 等导出也会随之变化 | 设置该开关前，先对照[通用 V2 迁移指南](./opentelemetry_v2_migration)逐一检查 |
| **自托管服务器**：V2 导出到 `/api/public/otel/v1/traces` | Langfuse v2 服务器返回 HTTP 404 | 先升级服务器。SDK 回调自 v1.104.0 起就用同一端点，因此你的现有配置在那次发布及之后能正常工作的服务器没有问题 |

元数据字段的结构也会变化。在你依赖仪表板、过滤条件或脱敏逻辑之前，先阅读[字段变化](#field-changes)。

## 迁移

### 1. 准备

升级代理。本指南最低要求 <SinceVersion v="1.109.0" />，因为这是首个无需代理级 Langfuse 密钥即可使用密钥与团队项目的版本。

在 SDK 回调下，对固定的请求样本记录 Langfuse 摄入量，作为对比基线。然后保存当前的 `callbacks`、`success_callback` 与 `failure_callback` 配置，以及每一条已存储的密钥和团队 `langfuse` 条目（`GET /team/<team-id>/callback`、`GET /key/info`）。回滚时需要用到这些内容。

### 2. 切换代理回调

把 `langfuse` 替换为 `langfuse_otel`。从 `callbacks`、`success_callback` 和 `failure_callback` 中移除 `langfuse`，因为两个回调同时运行会把每个请求记录两次。

```yaml
litellm_settings:
  callbacks: ["langfuse_otel"]
```

```shell
export LITELLM_OTEL_V2=true
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_HOST="https://cloud.langfuse.com"   # 你的区域或自托管 URL
export LITELLM_OTEL_LANGFUSE_SPAN_SCOPE=llm_only
export LITELLM_OTEL_LANGFUSE_DESTINATION_SPAN_SCOPE=llm_only   # 密钥与团队项目
export OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=span_only
```

重启代理。scope 值必须原样写作 `llm_only` 或 `full`。`LITELLM_OTEL_LANGFUSE_SPAN_SCOPE` 取值无效会导致所有 V2 回调加载失败，预设会静默回退到旧的 OTel 集成。

如果你只想在密钥与团队项目中生成追踪，不需要代理级 Langfuse 项目，则省略 `LANGFUSE_PUBLIC_KEY`、`LANGFUSE_SECRET_KEY` 和 `callbacks` 这几行，保留 `LITELLM_OTEL_V2=true`。

### 3. 迁移密钥与团队回调

为每个原本配置了 `langfuse` 条目的团队注册 `langfuse_otel`，使用相同凭据，然后删除旧条目。

```shell
curl -X POST 'http://localhost:4000/team/<team-id>/callback' \
  -H "Authorization: Bearer $LITELLM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{
    "callback_name": "langfuse_otel",
    "callback_type": "success",
    "callback_vars": {
      "langfuse_public_key": "pk-lf-...",
      "langfuse_secret_key": "sk-lf-...",
      "langfuse_span_scope": "llm_only",
      "capture_message_content": "span_only"
    }
  }'

curl -X DELETE 'http://localhost:4000/team/<team-id>/callback/langfuse' \
  -H "Authorization: Bearer $LITELLM_API_KEY"
```

对密钥，通过 `/key/update` 或管理界面（Admin UI）中该密钥的日志设置，把其 `metadata.logging` 里的 `langfuse` 条目替换为同样的对象。设置了 `LITELLM_OTEL_LANGFUSE_DESTINATION_SPAN_SCOPE` 时，各条目可以省略 `langfuse_span_scope`。`callback_type` 使用 `success`。V2 在请求出结果之前就会选定目的地，因此 success 条目也会收到该租户失败的请求。

密钥或团队设置了 `langfuse_host` 时，请连同其密钥对一起传入，并把该主机加入白名单。你自己的 `LANGFUSE_HOST` 无需加入。

```yaml
litellm_settings:
  provider_url_destination_allowed_hosts: ["langfuse.example.com"]
```

该请求会改用密钥或团队项目，替代你自己的项目。想在自己的项目里也保留一份，可在 `litellm_settings` 下设置 `otel_tenant_destination_mode: additive`。完整路由规则见[按密钥与按团队凭据](./opentelemetry_v2#per-key--per-team-credentials-multi-tenant)。

### 4. 在预发环境验证

把预发环境指向一个独立的 Langfuse 项目，发送一个普通请求、一个流式请求、一个在提供商处失败的请求；如果使用了防护栏，再发送一个被防护栏拦截的请求。元数据与脱敏设置要与生产环境应用所发送的完全一致。

在 Langfuse 中打开每条追踪的观察树，统计树中的观察记录数，而不是追踪列表里的行数。在 `llm_only` 下，每次提供商调用应只有一条 generation，没有其他内容，且输入、输出、Token 用量、成本、追踪名称、用户、会话和标签都已填写。模型调用之前被防护栏拦截时，`llm_only` 下不会留下任何内容。带自有回调的密钥或团队发出的请求应落在对应项目里。把样本的摄入量与第 1 步的基线做对比。

### 5. 灰度上线

分阶段上线。在代理日志中留意 exporter 报错——404 表示服务器没有 OTLP 端点，401 表示密钥对或区域不对——同时关注 Langfuse 摄入量。参照[字段变化](#field-changes)更新仪表板与已保存的过滤条件。

## 回滚

恢复保存的回调配置以及已存储的密钥和团队 `langfuse` 条目，移除 `langfuse_otel`；如果 `LITELLM_OTEL_V2` 只为这次迁移而开，就把它取消设置，然后重启。在 `langfuse_otel` 仍处于配置状态时关掉这个开关，并不会恢复 SDK 回调，而是把 `langfuse_otel` 切回旧的 OTel 集成。在把全部流量切回之前，先确认有一条 generation 通过 SDK 回调送达。

## 字段变化

| SDK 回调字段 | V2 上的行为 |
|---|---|
| `trace_name`、`langfuse_trace_name` 请求头 | 不变。未设置名称时，`full` 追踪命名为 `litellm-{call_type}`，`llm_only` 追踪沿用 generation 的名称 |
| `generation_name` | 被忽略。generation 命名为 `{operation} {model}`，例如 `chat gpt-4o`；SDK 回调用的是 `litellm:{key_alias}` 或 `litellm-{call_type}`。请更新按名称过滤的条件 |
| `trace_user_id`、`langfuse_trace_user_id` 请求头 | 不变，但不再回退到终端用户 ID |
| `session_id`、`langfuse_session_id` 请求头 | 不变 |
| `tags` | 不变。密钥标签、团队标签以及 `x-litellm-tags` 请求头都会包含 |
| `trace_release`、`trace_version`、`LANGFUSE_TRACING_ENVIRONMENT` | 会被映射 <SinceVersion v="1.111.0" />。`LANGFUSE_RELEASE` 不会被读取 |
| `trace_id`、`langfuse_trace_id` 请求头 | 发送相同值的调用会共享同一条追踪 <SinceVersion v="1.113.0" />（见 [`langfuse_otel` 的 trace ID](./langfuse_integration#trace-id-with-langfuse_otel)）。两者同时存在时，W3C `traceparent` 请求头优先。`x-litellm-trace-id` 请求头不会用来命名追踪。 |
| `existing_trace_id`、`update_trace_keys` | 被忽略。V2 无法向已有追踪追加调用，也不能以任何方式修改它；对 `existing_trace_id` 只会记录一次警告 |
| `generation_id`、`parent_observation_id` | 被忽略。观察 ID 就是 LiteLLM 调用 ID，调用方可以通过 `x-litellm-call-id` 请求头设置 |
| `trace_metadata`、自定义 generation 元数据 | 不再透传。用 `LITELLM_OTEL_BAGGAGE_METADATA_KEYS` 把需要的键加入白名单，见[每个 span 上的请求身份](./opentelemetry_v2#request-identity-on-every-span) |
| 用量中的 `cache_read_input_tokens`、`cache_creation_input_tokens` | 改名为 `input_cached_tokens` 和 `input_cache_creation`。推理 Token 从 `output` 移入 `output_reasoning_tokens` |
| `mask_input`、`mask_output`、`langfuse_masking_function` | 被忽略。开启捕获后，原本依赖这些字段的调用方会把自己的提示词发出去。可在该目的地使用 `turn_off_message_logging` 配合 `llm_only`，或使用 `capture_message_content: no_content` |
| `redact_user_api_key_info` | 仍会从 Langfuse 元数据中剥离密钥相关字段，但不会剥离 V2 加到每个 span 上的 `litellm.metadata.user_api_key_alias`、`user_api_key_user_id`、`user_api_key_end_user_id` 和 `user_api_key_org_id` 属性 |
| Langfuse 提示词关联 | 不支持。generation 不再与 Langfuse 提示词关联 |
| `debug_langfuse` | 被忽略 |

## 改用完整追踪

如果你想在 Langfuse 中看到鉴权、数据库、缓存与防护栏 span，可把两个 scope 都设为 `full`。不设置同样等于 `full`，但显式设置可以表明有人接受过这部分额外摄入。

```shell
export LITELLM_OTEL_LANGFUSE_SPAN_SCOPE=full
export LITELLM_OTEL_LANGFUSE_DESTINATION_SPAN_SCOPE=full
```

原本按观察记录数统计的仪表板统计的就不再是 LLM 调用。用量与成本请按模型调用观察（例如 `chat gpt-4o`）过滤；延迟与失败则看完整树。消费写入与后台数据库轮询会作为独立追踪到达；在模型调用之前被拦截的请求没有 generation。

:::warning `full` 下的脱敏

开启捕获时，`turn_off_message_logging` 只会脱敏 generation，从 1.117.0 起还包括 MCP 工具参数与工具结果。请求根 span（`POST /v1/chat/completions`）仍携带原始提示词与响应，`no-log` 请求也不例外；防护栏响应则未经脱敏即发送。如果提示词不能到达 Langfuse，请用 `llm_only`。`full` 下的 `no_content` 仍会发送防护栏响应，所以同样要配合 `llm_only` 使用。

:::

所有 V2 设置见 [OpenTelemetry v2](./opentelemetry_v2)。
