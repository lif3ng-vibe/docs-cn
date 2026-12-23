---
title: "API 参考"
description: "通过 LiteLLM 列出并读取 Agent 运行记录、读取调查的发现结果，并用 SQL 查询追踪记录。"
slug: "/proxy/lens/api"
---

# API 参考

大多数集成只需要在你的 LiteLLM 代理上发起三个调用：列出最近的运行、逐步读取某次运行、读取调查保存的发现结果。如果这些调用回答不了你的问题，Agent 还可以[用 SQL 查询追踪记录](#query-traces)。

| 任务 | 端点 |
| --- | --- |
| 列出最近的运行 | [`GET /v1/traces`](#list-runs) |
| 读取一次运行及其各步骤 | [`GET /v1/traces/{trace_id}`](#read-a-run) |
| 读取调查的发现结果 | [`GET /lens/{id}`](#read-findings) |
| 用 SQL 提出你自己的问题 | [`POST /v1/traces/query`](#query-traces) |
| 读取 OTLP 日志记录 | [`GET /lens/logs`](#logs) |

每个调用都使用你的 LiteLLM 基础 URL，并在 `Authorization: Bearer <key>` 请求头中携带代理密钥。这些端点没有配套的 Lens 命令行工具，请使用 curl、任意 HTTP 客户端，或直接调用它们的编程 Agent（coding agent）。

示例来自一个支持 Agent，它借助 `lookup_order` 工具回答订单相关问题。响应已精简，只保留大多数调用方会用到的字段。

## 列出运行 {#list-runs}

```bash
curl -H "Authorization: Bearer <key>" \
  "https://<your-litellm-proxy>/v1/traces"
```

```json
{
  "data": [
    {
      "trace_id": "4a4c840fdaa6bcb41576696dcdd08cea",
      "trace_ref": "78D3FB0BFD713A60F9AB160F59D2CE0A590884B7875C4B9F5998E3BAB5F455C5",
      "name": "support_agent",
      "service": "support-agent",
      "agent_names": ["support_agent"],
      "input_preview": "Can you check order 1003 for me?",
      "start_time": "2026-10-21T00:22:46.051000+00:00",
      "duration_ms": 1533.24,
      "status": "unset",
      "span_count": 4,
      "llm_calls": 2,
      "tool_calls": 1,
      "error_count": 0,
      "input_tokens": 349,
      "output_tokens": 71,
      "models": ["gpt-5.4-mini-2026-03-17"],
      "spend": null
    }
  ],
  "next_cursor": null
}
```

可选参数 `start_ms` 与 `end_ms` 为 Unix 毫秒时间戳，默认时间窗口为最近 24 小时。每页最多包含 50 条摘要。把 `next_cursor` 作为 `cursor` 传回即可读取下一页。当没有 LiteLLM 花费记录与该次运行的模型调用匹配时，`spend` 为 `null`。

当运行设置了 [`agent.source.url`](./first-trace.md#link-a-run-to-its-source) 时，摘要的 `source` 会包含 `type`、`url` 和 `title`，否则不含该字段。

## 读取一次运行 {#read-a-run}

读取时请携带追踪 ID 以及摘要中的 `trace_ref`。

```bash
curl -H "Authorization: Bearer <key>" \
  "https://<your-litellm-proxy>/v1/traces/<trace_id>?trace_ref=<trace_ref>"
```

响应中包含与列表相同的 `summary`、`agents` 中每个 Agent 一条的记录，以及 `spans` 中的每一个步骤：

```json
{
  "summary": {"trace_id": "4a4c840fdaa6bcb41576696dcdd08cea", "name": "support_agent", "span_count": 4},
  "agents": [
    {"name": "support_agent", "parent_agent": null, "invocations": 1, "llm_calls": 2, "tool_calls": 1, "duration_ms": 1533.24}
  ],
  "spans": [
    {"span_id": "c0d29d46119bf872", "parent_span_id": null, "name": "support_agent", "type": "agent", "duration_ms": 1533.24, "input_preview": "Can you check order 1003 for me?"},
    {"span_id": "33dc407df5b1d464", "parent_span_id": "c0d29d46119bf872", "name": "ChatCompletion", "type": "llm", "model": "gpt-5.4-mini-2026-03-17", "duration_ms": 706.65, "input_tokens": 154, "output_tokens": 19},
    {"span_id": "49d1a643afcb252b", "parent_span_id": "c0d29d46119bf872", "name": "lookup_order", "type": "tool", "duration_ms": 0.04, "input_preview": "1003"},
    {"span_id": "d429b78e2b94987a", "parent_span_id": "c0d29d46119bf872", "name": "ChatCompletion", "type": "llm", "model": "gpt-5.4-mini-2026-03-17", "duration_ms": 822.27, "input_tokens": 195, "output_tokens": 52}
  ],
  "next_cursor": null
}
```

每个 span 都带有 `type`，最常见的是 `agent`、`llm` 或 `tool`；其余取值包括 `chain`、`framework`、`retriever`、`embedding`、`reranker`、`guardrail`、`evaluator`、`prompt` 和 `decision`。`parent_span_id` 构建出树形结构。较长的追踪记录会分页返回 span：把 `next_cursor` 作为 `cursor` 传回，并通过 `page_size` 调整每页长度。

要读取某个步骤的完整输入与输出，请附上其 span ID：

```bash
curl -H "Authorization: Bearer <key>" \
  "https://<your-litellm-proxy>/v1/traces/<trace_id>/spans/<span_id>?trace_ref=<trace_ref>"
```

```json
{
  "span_id": "49d1a643afcb252b",
  "input": "1003",
  "output": "{\"error\": \"order 1003 not found\"}",
  "attributes": {"openinference.span.kind": "TOOL"}
}
```

响应中还包含 `input_ui` 与 `output_ui`，即同一内容面向展示的形态。当某个 span 的 `error_truncated` 为 `true` 时，可从 `GET /v1/traces/{trace_id}/spans/{span_id}/error` 读取完整错误文本。

## 读取发现结果 {#read-findings}

发现结果来自[调查](./investigations.md)。可以用 `GET /lens` 列出现有调查，也可以新建一项。这些调用需要代理管理员密钥。

```bash
curl -X POST "https://<your-litellm-proxy>/lens" \
  -H "Authorization: Bearer <admin-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Support agent order lookups",
    "model": "<analysis-model>",
    "agent_name": "support_agent",
    "context": "The support agent answers order status questions with the lookup_order tool. A good answer reports the status the tool returned and never invents a status, carrier, or date.",
    "lookback_hours": 24
  }'
```

`model` 指向 Lens 服务器上配置的某个[分析模型](https://github.com/BerriAI/lens/blob/main/docs/analysis.md)。响应会返回调查的 `id`，并在 `jobs` 中给出首次排队的运行。默认情况下，调查会每 15 分钟（`interval_minutes`）持续监视新追踪记录，并受每月 100 美元的限额（`monthly_budget`）约束。只运行一次时，请发送 `"enabled": false`。

持续轮询该调查，直到其最新的 job 报告 `completed`：

```bash
curl -H "Authorization: Bearer <admin-key>" \
  "https://<your-litellm-proxy>/lens/<id>"
```

```json
{
  "id": "314722c5-0a03-430d-9acd-178516decff0",
  "jobs": [
    {
      "status": "completed",
      "stage": "Complete",
      "coverage": {"eligible": 6, "screened": 6, "selected": 6, "investigated": 1, "reused": 4},
      "cost": 0.0747
    }
  ],
  "findings": [
    {
      "id": "9928ebd6-db31-4f38-80e9-36e5a908916c",
      "title": "The agent reported lookup results without inventing shipping details",
      "kind": "pattern",
      "priority": "low",
      "status": "open",
      "description": "The users wanted an arrival date for order 1001 and the status of order 9999. The agent used lookup_order for both. For order 1001, its answer matched the returned status, carrier, and date...",
      "suggestion": "Keep reporting only the details returned by the lookup, preserve estimated dates as estimates, and state clearly when an order cannot be found.",
      "evidence": [
        {
          "span_id": "0ad4fe40bdb3b9f7",
          "quote": "Input: 1001\nOutput: {\"status\": \"shipped\", \"carrier\": \"UPS\", \"eta\": \"2026-10-23\"}"
        }
      ]
    }
  ]
}
```

每条证据都引用一个步骤，并标明其 `span_id`。响应中还包含已保存的 `settings`；每个 job 的 `cost` 以美元计。

## 用 SQL 查询追踪记录 {#query-traces}

`POST /v1/traces/query` 会对你的追踪记录和 LiteLLM 花费记录执行只读的 ClickHouse SQL 查询。在 Agent 编写查询之前，先让它调用 `GET /v1/traces/query/help`。该响应列出了所有表及其列、示例查询和查询规则，因此你可以发给编程 Agent 一把 LiteLLM 密钥，让它自主回答问题。

```bash
curl -H "Authorization: Bearer <key>" \
  "https://<your-litellm-proxy>/v1/traces/query/help"
```

```bash
curl -X POST "https://<your-litellm-proxy>/v1/traces/query" \
  -H "Authorization: Bearer <key>" \
  -H "Content-Type: application/json" \
  -d "{\"sql\": \"SELECT SpanName, count() AS spans, round(avg(Duration) / 1e6, 1) AS avg_ms FROM otel_traces WHERE Timestamp >= now() - INTERVAL 1 DAY AND ServiceName = 'support-agent' GROUP BY SpanName ORDER BY spans DESC LIMIT 10\"}"
```

```json
{
  "data": [
    {"SpanName": "ChatCompletion", "spans": 12, "avg_ms": 753.5},
    {"SpanName": "lookup_order", "spans": 6, "avg_ms": 0},
    {"SpanName": "support_agent", "spans": 6, "avg_ms": 1521.1}
  ]
}
```

| 表 | 每行对应 |
| --- | --- |
| `otel_traces` | 一个 Span |
| `agent_traces_by_key` | 一条运行摘要 |
| `spend_logs` | 一次 LiteLLM 请求 |
| `otel_logs` | 一条 OTLP 日志记录 |

帮助响应列出了查询可以读取的每一张表，其中还包括 `lens_task_profiles`。

查询能看到的行与调用方读取追踪记录的范围一致。请务必约束 `Timestamp`（在 `spend_logs` 上则是 `start_time`），并加上 `LIMIT`。每个查询可用 256 MiB 内存和 10 秒时间。不要添加 `FORMAT` 子句。`Duration` 的单位是纳秒。累加成本时请以 `spend_logs FINAL` 读取。无法解析的 SQL 返回 400；被 ClickHouse 拒绝的查询（例如写入或超出限制的查询）返回 400 或 503，具体取决于 ClickHouse 的上报方式。代理必须配置主密钥（master key），否则两个查询端点都会返回 503。

`GET /v1/traces/agents` 会列出每个已记录的 Agent 名称，以及它的运行次数、失败运行、最近活动和所用框架：

```json
{
  "agents": [
    {"name": "support_agent", "runs": 6, "failed_runs": 0, "last_seen": "2026-10-21T00:22:50.437000Z", "frameworks": []}
  ]
}
```

它默认覆盖追踪记录保留窗口，并接受与 `GET /v1/traces` 相同的 `start_ms` 和 `end_ms`。

## 上传追踪记录 {#upload}

Agent 通过以下两种方式之一上传遥测数据。模型调用经由你的 LiteLLM 网关的 Agent，会把 OTLP 发送到网关的 `/v1/traces` 和 `/v1/logs`，并在 `Authorization: Bearer <key>` 中使用它本来就在用的 LiteLLM 密钥。网关会校验密钥，记录是哪个密钥、用户、团队和组织发送的数据，并把上传转发给 Lens。不使用 LiteLLM 的 Agent 则通过专用追踪密钥（tracing key）直接上传到 Lens，置于 `Authorization: Bearer <tracing-key>` 请求头中。

当网关的采集策略禁用某个导出时，网关会确认收到但不予转发。策略配置及如何让采集器经由网关路由，参见[用户采集隐私](https://docs.litellm.ai/docs/proxy/lens/rbac)。直接上传到 Lens 会绕过网关的采集策略。

以代理管理员身份在 LiteLLM 上调用 `POST /lens/admin/tracing/keys` 生成追踪密钥；或者在 Lens 的 **Developer** 视图中，打开 **Agents > Connect agent**，选择 **Standalone Lens**，再选择 **Set up manually**，然后选择 **Create tracing key**。LiteLLM 上的 `GET /lens/service` 会返回公开的接入（ingestion）基础 URL 与连接状态。

直接上传时，请使用 Lens 基础 URL（若其中带有 `/lens-ingest` 则予以保留），后接下方路径。

| 端点 | 用途 |
| --- | --- |
| `POST /v1/traces` | 以 protobuf（`application/x-protobuf`）或 JSON（`application/json`）格式接入 OTLP/HTTP 追踪记录。通过 `Content-Encoding: gzip` 支持 gzip 压缩。 |
| `POST /v1/logs` | 接入来自任意导出器（exporter）的 OTLP/HTTP 日志，包括编程 Agent 的会话事件。参见 [OTLP 日志](#logs) |
| `POST /v1/traces/receipt` | 检查使用同一追踪密钥上传的某个 `trace_id` 及可选的 `span_ids` 是否已送达。返回 `received`；不会返回追踪记录内容 |

追踪密钥只允许接入数据并查询自身的送达回执，不能读取追踪记录或调用模型。Lens 会以 401 拒绝 LiteLLM 密钥，因此 LiteLLM 密钥只能经由网关上传。

上传成功即表示 ClickHouse 已接收该数据。429 或 503 属于可重试错误，请为导出器配置有上限的重试。长时间故障期间，导出器可能会丢弃追踪记录。密钥在每个 Lens 副本上每 30 秒刷新一次，凭据快照最长有效 90 秒。

## OTLP 日志 {#logs}

`POST /v1/logs` 接受任意 OTLP/HTTP 日志导出，protobuf 或 JSON 皆可。记录不需要特定的插桩范围（instrumentation scope）、属性或追踪上下文即可被保存：Lens 会存储请求中的每一条 `LogRecord`，无论它来自编程 Agent、应用日志器还是自定义导出器，也无论它是否携带 `trace_id`。来自 Claude Code 与 Codex CLI 的记录还会被组装成[编程 Agent 会话](./coding-agents.md)，但这不改变记录本身的存储方式。

每条存储的记录都会保留其 `time_unix_nano`、`observed_time_unix_nano`、严重性编号与文本、事件名、主体（body）、属性、`dropped_attributes_count`、追踪 ID、span ID 和追踪标志，同时保留资源属性与 schema URL，以及记录到达时所用的范围名称、版本、属性和 schema URL。主体与每个属性都保留其 OTLP 类型。取值读回时形如 `{"type": ..., "value": ...}`，其中 `type` 是 `null`、`string`、`boolean`、`integer`、`double`、`bytes`、`array` 或 `map` 之一，因此整数读回仍是整数，嵌套 map 读回仍是 map。

可以通过 LiteLLM 使用代理密钥在 `GET /lens/logs` 与 `GET /lens/logs/{record_id}` 读取存储的记录。网关会把这两个请求连同调用方身份转发给 Lens，因此每个调用方只能读取其追踪访问范围覆盖的记录。在 Lens 服务器上，同样的读取也位于 `/v1/logs`，需使用 Lens 接受的凭据，例如 Lens 管理员令牌。

```bash
curl -H "Authorization: Bearer <key>" \
  "https://<your-litellm-proxy>/lens/logs?service=checkout&severity=WARN"
```

```json
{
  "data": [
    {
      "record_id": "a540aca4909350299a4660bb3927e7292ead275332561db8f3a9d27e5400e2f9",
      "timestamp_ns": "1795844656000000000",
      "observed_timestamp_ns": "1795844656000000000",
      "severity_number": 13,
      "severity_text": "WARN",
      "event_name": "app.thing",
      "semantic_event_name": null,
      "scope_name": "my.generic.logger",
      "service_name": "checkout",
      "trace_id": "",
      "span_id": "",
      "conversation_id": null
    }
  ],
  "next_cursor": null
}
```

记录按最新在前返回。`start_ms` 与 `end_ms` 为 Unix 毫秒时间戳，默认最近 24 小时，且必须落在追踪记录保留窗口之内。每个过滤条件都是精确匹配：

| 参数 | 匹配对象 |
| --- | --- |
| `service` | 资源属性 `service.name` |
| `severity` | 记录的严重性文本，例如 `WARN` |
| `event` | 记录的 `event.name` 属性，返回为 `semantic_event_name` |
| `trace_id` | 记录的追踪 ID |
| `conversation_id` | 记录所属的编程 Agent 会话 |

`page_size` 取值为 1 到 100。把 `next_cursor` 作为 `cursor` 传回即可读取下一页。`timestamp_ns` 即记录的 `time_unix_nano`；当导出器未设置该字段时，Lens 会依次使用 `event.timestamp` 属性，然后是观测时间。不隶属任何追踪的记录，其 `trace_id` 与 `span_id` 为空。

使用 `record_id` 可完整读取单条记录：

```bash
curl -H "Authorization: Bearer <key>" \
  "https://<your-litellm-proxy>/lens/logs/<record_id>"
```

```json
{
  "record_id": "a540aca4909350299a4660bb3927e7292ead275332561db8f3a9d27e5400e2f9",
  "timestamp_ns": "1795844656000000000",
  "raw_timestamp_ns": "1795844656000000000",
  "observed_timestamp_ns": "1795844656000000000",
  "severity_number": 13,
  "severity_text": "WARN",
  "event_name": "app.thing",
  "semantic_event_name": null,
  "body": {"type": "map", "value": {"k": {"type": "integer", "value": 7}}},
  "attributes": {"a": {"type": "boolean", "value": true}},
  "resource_attributes": {"service.name": {"type": "string", "value": "checkout"}},
  "resource_schema_url": "",
  "scope_name": "my.generic.logger",
  "scope_version": "1.2",
  "scope_attributes": {},
  "scope_schema_url": "",
  "trace_id": "",
  "span_id": "",
  "trace_flags": 0,
  "dropped_attributes_count": 2,
  "service_name": "checkout",
  "conversation_id": null,
  "codex": null
}
```

`raw_timestamp_ns` 是导出器发送的原始 `time_unix_nano`，未经任何回退处理。`codex` 仅为 Codex CLI 记录设置。日志读取遵循与追踪读取相同的规则：管理员可以看到所有记录，其他调用方则看到其用户或所属团队拥有的记录。

单次上传最多可包含 16,384 条日志记录和 64 MiB 解码后的内容，超出任一上限时 Lens 会整体拒绝该请求。可以在 Lens 服务器上通过 `OTLP_MAX_LOG_RECORDS` 与 `OTLP_MAX_DECODED_LOG_BYTES` 调高这些上限。

## 谁可以读取追踪记录 {#access}

这些规则来自网关。Lens 自身不引入任何用户、角色或授权，详见[沿用你已有的权限](https://docs.litellm.ai/docs/proxy/lens/rbac)。

代理管理员与代理管理员查看者（viewer）可以读取所有追踪记录。其他所有用户（包括通过 SCIM 创建的用户）可以读取自己拥有的追踪记录，以及各团队共享给自己的追踪记录，详见[共享团队的追踪记录](#trace-access)。SQL 查询遵循同样的规则。不属于任何用户的密钥（例如团队服务账号密钥）无法读取追踪记录，会收到 403。

### 共享团队的追踪记录 {#trace-access}

团队通过 `/spend/logs` 成员权限向成员共享其追踪记录。团队管理员始终能看到团队的追踪记录；普通成员只要所在团队的 `team_member_permissions` 包含 `/spend/logs`，也能看到。可以在 Admin UI（Teams 页面，打开团队，Member Permissions 标签页）中授予该权限，也可以通过 API 授予：

```bash
curl -X POST "https://<your-litellm-proxy>/team/permissions_update" \
  -H "Authorization: Bearer <admin-key>" \
  -H "Content-Type: application/json" \
  -d '{"team_id": "<team-id>", "team_member_permissions": ["/spend/logs"]}'
```

若要一次性授予所有现有团队：

```bash
curl -X POST "https://<your-litellm-proxy>/team/permissions_bulk_update" \
  -H "Authorization: Bearer <admin-key>" \
  -H "Content-Type: application/json" \
  -d '{"permissions": ["/spend/logs"], "apply_to_all_teams": true}'
```

要让每个新建团队都共享其追踪记录，包括 [SCIM](../identity_provisioning.md) 依据身份提供商中的组创建的团队，请在 [`default_team_params`](../self_serve.md#%E4%B8%BA%E6%96%B0%E5%9B%A2%E9%98%9F%E8%AE%BE%E7%BD%AE%E9%BB%98%E8%AE%A4%E5%8F%82%E6%95%B0) 中设置该权限。此后，身份提供商中的组成员关系将决定谁能看到哪些追踪记录，无需逐团队操作：

```yaml
litellm_settings:
  default_team_params:
    team_member_permissions: ["/spend/logs"]
```

此后 SCIM 对组的更新会保留团队已有的权限。同一权限也允许成员查看团队的花费日志（spend logs）。`/lens` 下的调查与发现仍然仅限代理管理员使用。

## 调查 API {#use-the-api}

你的 LiteLLM 代理上的这些端点用于管理调查。请在 `Authorization: Bearer <key>` 请求头中传入代理管理员密钥。

要更新设置、将另一次运行加入队列或取消运行，请在[后台分析](./index.md#background-analysis)中把 **Run analysis for** 设为 **Agent development only** 或 **Both experiences**；否则 Lens 会对这些请求返回 `409`。

| 端点 | 用途 |
| --- | --- |
| `GET /lens` | 列出 `lenses` 下的调查，以及 `workers` 和 `tracing_enabled`。 |
| `POST /lens` | 创建一项调查并将其首次运行加入队列。发送 `name`、`model`，以及 `context` 或 `checks`；返回调查的 `id` 和 `jobs`。 |
| `GET /lens/{id}` | 读取已保存的 `settings`、最近的 `jobs` 和 `findings`。每个 job 包含 `status`、`stage`、`coverage` 和 `cost`。 |
| `PUT /lens/admin/{id}` | 替换已保存的设置。要暂停调度，请把 `GET /lens/{id}` 返回的完整 `settings` 对象作为请求体发送，并将 `enabled` 设为 `false`。 |
| `POST /lens/admin/{id}/runs` | 将另一次运行加入队列。发送 `{}` 可复用已保存的设置，或发送 `settings` 对象进行一次性覆盖。 |
| `POST /lens/admin/{id}/cancel` | 取消排队中或运行中的 job。已启用的调度仍会在下一个周期照常运行。 |

只读代理管理员可以预览活动，并读取调查、发现结果与历史记录。团队与普通虚拟密钥（virtual key）无法使用此 API。
