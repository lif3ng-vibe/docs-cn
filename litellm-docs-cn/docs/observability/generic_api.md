---
title: "LiteLLM 的 Generic API 日志记录：任意 HTTP 端点"
sidebar_label: "Generic API"
description: "通过 generic_api 回调把 LiteLLM 日志发送到任意 HTTP 端点，支持自定义请求头、事件过滤、批量发送以及 JSON 数组或 NDJSON 格式。"
---

# Generic API

把 LiteLLM 日志发送到任意 HTTP 端点。

## 快速开始

```yaml
model_list:
  - model_name: {{openai_small}}
    litellm_params:
      model: openai/{{openai_small}}
      api_key: os.environ/OPENAI_API_KEY

litellm_settings:
  callbacks: ["custom_api_name"]

callback_settings:
  custom_api_name:
    callback_type: generic_api
    endpoint: https://your-endpoint.com/logs
    headers:
      Authorization: Bearer $LITELLM_API_KEY
```

## 配置

### 基础配置

```yaml
callback_settings:
  <callback_name>:
    callback_type: generic_api
    endpoint: https://your-endpoint.com  # required
    headers:                              # required, use {} if the endpoint needs none
      Authorization: Bearer <token>
      Custom-Header: value
    event_types:                          # optional, defaults to all events
      - llm_api_success
      - llm_api_failure
```

### 参数

| 参数 | 类型 | 是否必填 | 说明 |
|-----------|------|----------|-------------|
| `callback_type` | string | 是 | 必须为 `generic_api` |
| `endpoint` | string | 是 | 接收日志的 HTTP 端点 |
| `headers` | dict | 是 | 请求所用的请求头。若端点不需要，请设为 `headers: {}`。 |
| `event_types` | list | 否 | 事件过滤：`llm_api_success`、`llm_api_failure`。默认发送全部事件。 |
| `log_format` | string | 否 | 输出格式：`json_array`（默认）、`ndjson` 或 `single`。控制日志如何分批与发送。 |

`endpoint` 与 `headers` 都必须在该配置块中设置。`GENERIC_LOGGER_ENDPOINT` 与 `GENERIC_LOGGER_HEADERS` 环境变量不会自动补齐它们。缺少 `headers` 的配置块会被跳过并给出 `missing endpoint or headers` 警告。如果该回调列在 `callbacks` 下，代理随后会因 `ValueError: Empty module name` 而启动失败；如果列在 `success_callback` 或 `failure_callback` 下，代理可以启动但不会发送任何日志。

## 预置回调

直接使用 `generic_api_compatible_callbacks.json` 中的内置配置：

```yaml
litellm_settings:
  callbacks: ["rubrik"]  # loads pre-configured settings

callback_settings:
  rubrik:
    callback_type: generic_api
    endpoint: https://your-endpoint.com  # override defaults
    headers:
      Authorization: Bearer ${RUBRIK_API_KEY}
```

## 负载格式

日志以 `StandardLoggingPayload` [对象](https://docs.litellm.ai/docs/proxy/logging_spec)的形式按 JSON 格式发送：

```json
[
  {
    "id": "chatcmpl-123",
    "call_type": "litellm.completion",
    "model": "{{openai_small}}",
    "messages": [...],
    "response": {...},
    "usage": {...},
    "cost": 0.0001,
    "startTime": "2024-01-01T00:00:00",
    "endTime": "2024-01-01T00:00:01",
    "metadata": {...}
  }
]
```

## 环境变量

也可以不写配置，改用环境变量设置：

```bash
export GENERIC_LOGGER_ENDPOINT=https://your-endpoint.com
export GENERIC_LOGGER_HEADERS="Authorization=Bearer token,Custom-Header=value"
```

## 批量设置

日志会先在内存中排队，当队列达到批量大小或刷新间隔到期时发送，以先到者为准。`batch_size` 与 `flush_interval` 不会从 `callback_settings` 中读取，请在代理服务器上通过环境变量设置：

```bash
export DEFAULT_BATCH_SIZE=512                # default: 512
export DEFAULT_FLUSH_INTERVAL_SECONDS=5      # default: 5
```

这些变量是全局的，会作用于代理上所有做批量发送的日志器，而不仅是 `generic_api` 回调

## 日志格式选项

控制日志以何种格式整理并发送到你的端点。

### JSON 数组（默认）

```yaml
callback_settings:
  my_api:
    callback_type: generic_api
    endpoint: https://your-endpoint.com
    headers: {}
    log_format: json_array  # default if not specified
```

把同一批日志合并为一个 JSON 数组 `[{log1}, {log2}, ...]` 一次性发送。这是默认行为，以保持向后兼容。

**适用场景**：大多数期望接收成批 JSON 数据的 HTTP 端点。

### NDJSON（换行分隔的 JSON）

```yaml
callback_settings:
  my_api:
    callback_type: generic_api
    endpoint: https://your-endpoint.com
    headers: {}
    log_format: ndjson
```

以换行分隔的 JSON 形式发送日志（每行一条记录）：
```
{log1}
{log2}
{log3}
```

**适用场景**：支持对单条记录做字段提取的日志聚合服务，如 Sumo Logic、Splunk 或 Datadog。

**优势**：
- 每条日志作为独立消息被摄取
- 字段提取规则可在摄取时生效
- 解析与查询性能更好

### Single（单条发送）

```yaml
callback_settings:
  my_api:
    callback_type: generic_api
    endpoint: https://your-endpoint.com
    headers: {}
    log_format: single
```

在批次刷新时，把每条日志作为独立的 HTTP 请求并行发送。

**适用场景**：只接受单条记录的端点，或者你需要最大程度兼容的场景。

**注意**：此模式每批会发出 N 个 HTTP 请求（开销更大）。如果你的端点支持，建议改用 `ndjson`。
