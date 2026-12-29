---
title: "LiteLLM 代理的 ClickHouse 消费日志与指标"
sidebar_label: "ClickHouse"
description: "通过 clickhouse 回调，把 LiteLLM 的每个请求各写一行消费日志到你自建的 ClickHouse，并将代理的 litellm_ 指标经 OTLP 推送到同一处。"
---

# ClickHouse

`clickhouse` 回调会把代理的每个请求各写一行到你自行运行的 ClickHouse 服务器的 `spend_logs` 表中 <SinceVersion v="1.108.0" />。它同时记录成功与失败，消费金额、Token 数、密钥、团队和模型信息与 Postgres 消费日志一致，因此你可以在 ClickHouse 中查询大规模请求量，同时由 Postgres 继续承载密钥、团队和预算。代理的 `litellm_` 指标也可以经 OpenTelemetry Collector 落到同一个 ClickHouse，详见[指标](#metrics)。

该回调与 [LiteLLM Lens](../proxy/lens/index.md) 相互独立，后者运行自己的 ClickHouse。

## 消费日志

### 1. 创建表

代理不会创建数据库或表；在它们存在之前，每次插入都会以 HTTP 404 失败，行会被丢弃。在 ClickHouse 中执行一次下面的语句；如果你使用其他数据库名，请把 `litellm` 改掉

```sql title="spend_logs.sql"
CREATE DATABASE IF NOT EXISTS litellm;

CREATE TABLE IF NOT EXISTS litellm.spend_logs
(
    request_id            String,
    response_id           String,
    provider_request_id   String DEFAULT '',
    litellm_call_id       String DEFAULT '',
    call_type             LowCardinality(String),
    api_key               String,
    key_alias             String,
    team_id               LowCardinality(String),
    team_alias            String,
    organization_id       String,
    user                  String,
    end_user              String,
    model                 LowCardinality(String),
    model_group           LowCardinality(String),
    model_id              String,
    custom_llm_provider   LowCardinality(String),
    api_base              String,
    spend                 Nullable(Float64) DEFAULT NULL,
    prompt_tokens         UInt32,
    completion_tokens     UInt32,
    total_tokens          UInt32,
    cache_read_tokens     UInt32,
    cache_write_tokens    UInt32,
    start_time            DateTime64(3),
    end_time              DateTime64(3),
    completion_start_time Nullable(DateTime64(3)),
    status                LowCardinality(String),
    error_str             String,
    cache_hit             Bool,
    session_id            String,
    trace_id              String,
    span_id               String,
    request_tags          Array(String),
    metadata              String CODEC(ZSTD(3)),
    messages              String CODEC(ZSTD(3)),
    response              String CODEC(ZSTD(3)),
    EngineReceivedMs      UInt64 DEFAULT 0,
    INDEX idx_response_id         response_id         TYPE bloom_filter(0.001) GRANULARITY 1,
    INDEX idx_trace_id            trace_id            TYPE bloom_filter(0.001) GRANULARITY 1,
    INDEX idx_litellm_call_id     litellm_call_id     TYPE bloom_filter(0.001) GRANULARITY 1,
    INDEX idx_request_id          request_id          TYPE bloom_filter(0.001) GRANULARITY 1,
    INDEX idx_provider_request_id provider_request_id TYPE bloom_filter(0.001) GRANULARITY 1
)
ENGINE = ReplacingMergeTree(end_time)
PARTITION BY toYYYYMM(start_time)
ORDER BY (team_id, start_time, request_id);
```

表中的行会一直保留，直到你手动删除。要过期清理旧行，可以加一条 TTL，例如 `ALTER TABLE litellm.spend_logs MODIFY TTL toDateTime(start_time) + INTERVAL 365 DAY`。表缺少代理要写入的列时插入会被拒绝，因此建表时要包含上面的所有列。

### 2. 启用回调

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["clickhouse"]
```

```shell title=".env"
CLICKHOUSE_URL="https://<user>:<password>@<host>:8443"
CLICKHOUSE_DATABASE="litellm"
```

`callbacks` 会记录成功与失败；`success_callback: ["clickhouse"]` 只记录成功。代理通过 ClickHouse 的 HTTP 接口与之通信，因此 `CLICKHOUSE_URL` 是一个 `http` 或 `https` URL，并把用户名和密码写在其中。行会按 worker 缓存，再批量插入

| 变量 | 默认值 | 含义 |
|---|---|---|
| `CLICKHOUSE_URL` | 无，必填 | ClickHouse HTTP 端点，例如 `https://<user>:<password>@<host>:8443` |
| `CLICKHOUSE_DATABASE` | `litellm` | 存放 `spend_logs` 的数据库。只能用字母、数字和 `_` |
| `CLICKHOUSE_BATCH_SIZE` | `10000` | 每次插入的行数。批次满员时会在刷新间隔到来前先行发送 |
| `CLICKHOUSE_FLUSH_INTERVAL_SECONDS` | `1.0` | 刷新缓存行的时间间隔（秒） |
| `CLICKHOUSE_MAX_RETRIES` | `3` | 正在重试的批次在被丢弃前允许的连续失败插入次数 |

连续 `CLICKHOUSE_MAX_RETRIES` 次插入失败后，正在重试的批次会被丢弃，并记录日志 `ClickHouse: dropped <n> rows for spend_logs after <attempts> attempts: <error>`。请留意代理日志中的这行输出——这种丢弃不会计入 `litellm_callback_logging_failures_metric`。ClickHouse 出错永远不会导致请求失败。

### 每行包含的内容

`request_id`、`call_type`、`model_group`、`status`、`spend` 和各 Token 计数与同一请求在 Postgres 消费日志中的行一致；`key_alias`、`team_id` 和 `team_alias` 标明发起请求的密钥与团队。成功调用但成本未知时 `spend` 为 `NULL`。`error_str` 存放失败调用的错误信息；应答来自代理缓存时 `cache_hit` 为 `true`；`request_tags` 存放该请求的标签；`metadata` 是该请求日志元数据（metadata）的 JSON 字符串。

`messages` 和 `response` 以 JSON 字符串存放请求消息与模型应答——Postgres 消费日志除非开启 `store_prompts_in_spend_logs`，否则这两列为空，而这里不是。不想把提示词和应答写进 ClickHouse，可设置 `litellm_settings.turn_off_message_logging: true`，这样两列都会留空，同时保留消费金额与 Token 计数。

### 不把消费日志写入 Postgres

要让消费日志不再写入 Postgres、只保留在 ClickHouse 中，可设置 `disable_spend_logs`

```yaml title="config.yaml"
general_settings:
  disable_spend_logs: true

litellm_settings:
  callbacks: ["clickhouse"]
```

ClickHouse 的行照常写入，密钥消费、预算以及 Usage 页面背后的每日消费表也照常更新。管理界面（Admin UI）的 Logs 页面读取的是 Postgres 消费日志，因此不会显示新请求。

## 指标

设置 `prometheus_metrics_export_mode: otlp` <SinceVersion v="1.116.0" /> 后，每个代理 worker 改为通过 OTLP 推送 `litellm_` 指标，而不是提供 `/metrics` 端点；配备 [`clickhouse` exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/clickhouseexporter) 的 OpenTelemetry Collector 会把这些指标写入 ClickHouse。指标与标签名称与 [Prometheus 页面](../proxy/prometheus)所列一致，[通过 OTLP 推送指标](../proxy/prometheus#push-metrics-over-otlp-instead-of-scraping)对该模式有完整说明

```yaml title="config.yaml"
litellm_settings:
  callbacks: ["clickhouse", "prometheus"]
  prometheus_metrics_export_mode: otlp
```

```shell title=".env"
OTEL_EXPORTER_OTLP_ENDPOINT="http://otel-collector:4318"
```

Collector 需要使用 contrib 发行版，其中才带有 `clickhouse` exporter。下面这份配置接收代理的推送，并在 `litellm_metrics` 数据库中建表，通过 ClickHouse 原生协议的 `9000` 端口连接

```yaml title="otel-collector.yaml"
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

exporters:
  clickhouse:
    endpoint: tcp://<clickhouse-host>:9000
    database: litellm_metrics
    username: <user>
    password: ${env:CLICKHOUSE_PASSWORD}
    create_schema: true

service:
  pipelines:
    metrics:
      receivers: [otlp]
      exporters: [clickhouse]
```

`litellm_spend_metric`、`litellm_total_tokens_metric` 等计数器落在 `otel_metrics_sum`，延迟落在 `otel_metrics_histogram`，`litellm_remaining_team_budget_metric` 等仪表（gauge）类指标落在 `otel_metrics_gauge`。标签存放在 `Attributes` 映射中，每个 worker 的 `service.instance.id` 在 `ResourceAttributes` 中。计数器与直方图以增量（delta）形式到达，因此对一个时间范围做 `sum(Value)` 即得该范围的总计。仪表值会被每个见过的 worker 上报，所以要用 `max` 或每个实例的最新值来读取。

## 查询示例

按团队按天统计消费与请求数，来自消费日志

```sql
SELECT toDate(start_time) AS day, team_alias, round(sum(spend), 4) AS spend, count() AS requests
FROM litellm.spend_logs FINAL
GROUP BY day, team_alias
ORDER BY day, spend DESC;
```

最近一天按模型统计消费，来自指标

```sql
SELECT Attributes['model'] AS model, round(sum(Value), 4) AS spend
FROM litellm_metrics.otel_metrics_sum
WHERE MetricName = 'litellm_spend_metric' AND TimeUnix > now() - INTERVAL 1 DAY
GROUP BY model
ORDER BY spend DESC;
```

即使 ClickHouse 尚未在后台合并那些团队、开始时间与请求 id 相同的行——这是 `ReplacingMergeTree` 平时才会做的事——`FINAL` 也能保证每个请求只被统计一次。
