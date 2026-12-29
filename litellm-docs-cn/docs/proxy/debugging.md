# 调试

支持两级调试日志。

- debug（输出 info 级日志）
- detailed debug（输出 debug 级日志）

代理还支持 JSON 格式的日志。[详见此处](#json-日志)

## `debug`

**通过 CLI**

```bash showLineNumbers
$ litellm --debug
```

**通过环境变量**

```python showLineNumbers
os.environ["LITELLM_LOG"] = "INFO"
```

## `detailed debug`

**通过 CLI**

```bash showLineNumbers
$ litellm --detailed_debug
```

**通过环境变量**

```python showLineNumbers
os.environ["LITELLM_LOG"] = "DEBUG"
```

### 调试日志

使用 `--detailed_debug` 启动代理，即可查看详细的调试日志。

```shell showLineNumbers
litellm --config /path/to/config.yaml --detailed_debug
```

发起请求时，你应当能在终端输出中看到 LiteLLM 发送给 LLM 的 POST 请求。

```shell showLineNumbers
POST Request Sent from LiteLLM:
curl -X POST \
https://api.openai.com/v1/chat/completions \
-H 'content-type: application/json' -H 'Authorization: Bearer sk-qnWGUIW9****************************************' \
-d '{"model": "{{openai_small}}", "messages": [{"role": "user", "content": "this is a test request, write a short poem"}]}'
```

## 调试单个请求

在请求体中传入 `litellm_request_debug=True` 即可。

```bash showLineNumbers
curl -L -X POST 'http://0.0.0.0:4000/chat/completions' \
-H 'Content-Type: application/json' \
-H "Authorization: Bearer $LITELLM_API_KEY" \
-d '{ 
    "model":"fake-openai-endpoint",
    "messages": [{"role": "user","content": "How many r in the word strawberry?"}],
    "litellm_request_debug": true
}'
```

这样，日志中会输出 LiteLLM 发送给提供商（API Provider）的原始请求，以及从提供商收到的原始响应，且**仅限**这一条请求。


```bash showLineNumbers keep-model-ids
INFO:     Uvicorn running on http://0.0.0.0:4000 (Press CTRL+C to quit)
20:14:06 - LiteLLM:WARNING: litellm_logging.py:938 - 

POST Request Sent from LiteLLM:
curl -X POST \
https://exampleopenaiendpoint-production.up.railway.app/chat/completions \
-H 'Authorization: Be****ey' -H 'Content-Type: application/json' \
-d '{'model': 'fake', 'messages': [{'role': 'user', 'content': 'How many r in the word strawberry?'}], 'stream': False}'


20:14:06 - LiteLLM:WARNING: litellm_logging.py:1015 - RAW RESPONSE:
{"id":"chatcmpl-817fc08f0d6c451485d571dab39b26a1","object":"chat.completion","created":1677652288,"model":"gpt-3.5-turbo-0301","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"message":{"role":"assistant","content":"\n\nHello there, how may I assist you today?"},"logprobs":null,"finish_reason":"stop"}],"usage":{"prompt_tokens":9,"completion_tokens":12,"total_tokens":21}}


INFO:     127.0.0.1:56155 - "POST /chat/completions HTTP/1.1" 200 OK

```


## JSON 日志

在环境变量中设置 `JSON_LOGS="True"`：

```bash showLineNumbers
export JSON_LOGS="True"
```

**或者**

在 yaml 配置中设置 `json_logs: true`：

```yaml showLineNumbers
litellm_settings:
    json_logs: true
```

启动代理：

```bash showLineNumbers
$ litellm
```

此时代理的所有日志都会以 JSON 格式输出。

每行日志都有一个顶层 `severity` 字段，取值与 `level` 相同。Cloud Run 所使用的 Google Cloud Logging 会把 `severity` 读取为该条目的严重级别，因此按严重级别过滤与基于日志的告警都能与日志级别对齐。

```json showLineNumbers
{"message": "...", "level": "ERROR", "severity": "ERROR", "timestamp": "...", "component": "LiteLLM Proxy", "logger": "..."}
```

## 请求关联 ID

设置 `request_correlation_in_logs: true` 后，每条日志都会打上该请求的 `trace_id` 与 `session_id` 标记。这样，你就能在日志聚合系统中筛出与单个请求相关的每一行日志，或单个终端用户会话内所有请求的日志，而无需在每个调用点额外添加日志代码。纯文本日志与 JSON 日志均支持。

```yaml showLineNumbers
litellm_settings:
    request_correlation_in_logs: true
```

`trace_id` 来自请求头 `x-litellm-trace-id`（若该请求头未设置，则为每个请求自动生成）。`session_id` 来自请求体中的 `litellm_session_id`，或请求头 `x-litellm-session-id`；完整的取值优先级见[请求头](./request_headers#litellm-请求头)。只有确实提供了会话 ID，日志行中才会加上这一字段。

如果这两个显式请求头都不存在，`trace_id`/`session_id` 会分别回退到标准的 [W3C Trace Context](https://www.w3.org/TR/trace-context/) `traceparent` 请求头与 [W3C Baggage](https://www.w3.org/TR/baggage/) `baggage` 请求头：`traceparent` 中的 trace-id 成为 `trace_id`，`baggage` 中的 `session.id` 条目成为 `session_id`。这样，已经携带真实 OpenTelemetry 追踪上下文的请求，无需单独的 litellm 专用请求头，就能在现有可观测性（observability）后端中把 litellm 的日志与同一条追踪记录关联起来。显式的 litellm 请求头始终优先。

开启 `json_logs: true` 时的日志行示例：

```json showLineNumbers
{"message": "...", "level": "INFO", "severity": "INFO", "timestamp": "...", "trace_id": "2a5cbcfa-ccdf-493c-858b-eb8e9b07f32c", "session_id": "user-123-session-1"}
```

未开启 `json_logs`（纯文本）时的日志行示例：

```bash showLineNumbers
15:30:43 - LiteLLM Proxy:ERROR: common_request_processing.py:848 - some log message [trace_id=2a5cbcfa-ccdf-493c-858b-eb8e9b07f32c session_id=user-123-session-1]
```

`request_correlation_in_logs` 还会为 `StandardLoggingPayload`（发送给 S3、Langfuse 等日志集成）添加一个独立的 `session_id` 字段，取值方式相同。详见 [StandardLoggingPayload 规范](./logging_spec#standardloggingpayload)。

`trace_id` 与 `session_id` 在存储前都会经过净化：去除控制字符（包括 `\r`/`\n`），长度上限 256 个字符，因此调用方提供的 `litellm_session_id` 无法用来伪造日志行，也无法撑大日志存储。

该开关默认为 `false`，在你主动开启之前，现有日志输出不受影响。

目前，该功能适用于代理处理的请求，以及直接通过 SDK 发起的 `litellm.acompletion()` 调用。同步 SDK 调用（`litellm.completion()`）暂不支持打上 `trace_id`/`session_id` 标记；对这条路径的支持已在后续计划中。

## 控制日志输出

关闭 FastAPI 默认的 "INFO" 日志。

1. 开启 JSON 日志。

```yaml showLineNumbers
litellm_settings:
    json_logs: true
```

2. 将 `LITELLM_LOG` 设为 "ERROR"。

只有发生错误时才会输出日志。

```bash showLineNumbers
LITELLM_LOG="ERROR"
```

3. 启动代理。


```bash showLineNumbers
$ litellm
```

预期输出：

```bash showLineNumbers
# no info log lines
```

启动消息仍会打印，因为 `LITELLM_LOG` 不会过滤它们。参见[抑制启动输出](#抑制启动输出)。

## 按设施设置日志级别

<SinceVersion v="1.117.0" />

在 `config.yaml` 中通过顶层的 `logging_settings` 块，为代理的各个部分设置不同的日志级别。`level` 作用于所有没有自己级别的设施，`facilities` 则一次设置一个设施。可选级别为 `DEBUG`、`INFO`、`WARNING`、`ERROR` 或 `CRITICAL`。既没有自己的级别、也没有 `level` 可回退的设施，会保持它在不带该配置块时的级别。

```yaml showLineNumbers title="config.yaml"
litellm_settings:
  json_logs: true

logging_settings:
  level: WARNING
  facilities:
    access: INFO
    router: DEBUG
```

| 设施 | 记录的内容 |
|----------|--------------|
| `access` | 每个 HTTP 请求或 WebSocket 连接一行。除非获得自己的级别，否则关闭 |
| `database` | 数据库读写 |
| `proxy` | 代理服务器本身，例如鉴权和请求处理 |
| `router` | 路由、重试、回退与冷却 |
| `sdk` | 代理向提供商发起的 LiteLLM SDK 调用 |
| `server` | Web 服务器自己的日志器，例如 `uvicorn` 和 `uvicorn.error` |

`--debug`、`--detailed_debug` 和 `LITELLM_LOG` 只能把 `database`、`proxy`、`router` 和 `sdk` 设施调得比其配置级别更详细。它们从不会让某个设施更安静，也不会改动 `access` 和 `server` 的配置级别。

设置 `json_logs: true` 后，来自这些设施的每条记录都会带一个 `facility` 字段，日志管道可以据此过滤。

### 结构化访问日志

直接给 `access` 一个级别，或通过 `level` 间接给它，会开启 LiteLLM 自己的访问日志，并关闭 Web 服务器的访问行。每个请求只在 `INFO` 级别记录一次，并附带调用者信息：

```json
{"message": "127.0.0.1 \"POST /v1/chat/completions\" 200 583.297ms user_id=default_user_id", "level": "INFO", "severity": "INFO", "timestamp": "2026-01-15T10:00:00.000000", "duration_ms": 583.297, "client_ip": "127.0.0.1", "method": "POST", "path": "/v1/chat/completions", "route": "/v1/chat/completions", "status": 200, "user_agent": "curl/7.81.0", "user_id": "default_user_id", "call_id": "7fe9c166-a639-44ae-917c-04f8fc904aa2", "facility": "access", "component": "LiteLLM Proxy.access", "logger": "access_log_middleware.py:341"}
```

当请求带有 `key_alias`、`key_hash`、`end_user_id`、`team_id`、`team_alias`、`org_id`、`error_type` 和 `otel_trace_id` 时，记录也会携带它们。列在 `LITELLM_DISABLE_ACCESS_LOG_PATHS` 中的路径不会被记录。

## 抑制启动输出

代理在启动时会打印一些不走日志器的消息，例如横幅、反馈提示框、模型列表、`Setting Cache on Proxy` 以及 Search Tools 列表。`LITELLM_LOG` 不会过滤它们。要关闭它们，在环境变量中设置 `LITELLM_SUPPRESS_STARTUP_OUTPUT`：

```bash showLineNumbers
export LITELLM_SUPPRESS_STARTUP_OUTPUT="true"
```
**或者**

在 yaml 中设置 `suppress_startup_output: true`：

```yaml showLineNumbers
litellm_settings:
    suppress_startup_output: true
```

只有 `true` 会开启该功能。当代理从 S3 或 GCS 存储桶加载配置时，请使用环境变量，因为 CLI 在读取 yaml 之前就会打印自己的启动信息。该设置覆盖不到 Prisma 在每个 worker 中打印一次的纯文本 `query-engine` 行，即使开启了 JSON 日志也是如此。日志行仍按 `LITELLM_LOG` 设定的级别显示，纯文本或 JSON 均可。少数需要处理的启动告警（例如被忽略或已废弃的 CLI 参数）无论 `LITELLM_LOG` 设为什么都会打印，其余告警则遵循 `LITELLM_LOG`。开启 JSON 日志时，这些启动告警是 stdout 上的 `WARNING` 记录，与本设置是否开启无关。<SinceVersion v="1.109.0" />

当 stdout 不是终端（例如容器启动时未分配 TTY），或 `NO_COLOR` 被设为任意非空值时，纯文本日志行不携带 ANSI 颜色码，日志管道存储的就是纯文本。启动消息以及日志消息内的颜色码同样是纯文本。<SinceVersion v="1.109.0" />

## 常见错误

1. "No available deployments..."

```
No deployments available for selected model, Try again in 60 seconds. Passed model={{anthropic}}. pre-call-checks=False, allowed_model_region=n/a.
```

出现该错误，通常是因为所有模型都触发了速率限制（rate limit）错误，进而进入冷却（cooldown）状态。

如何控制？

- 调整冷却时间。

```yaml showLineNumbers
router_settings:
    cooldown_time: 0 # 👈 KEY CHANGE
```

- 禁用冷却机制（不推荐）。

```yaml showLineNumbers
router_settings:
    disable_cooldowns: True
```

这种做法不推荐，因为它会让请求被路由到已超出 tpm/rpm 上限的部署（deployment）上。
