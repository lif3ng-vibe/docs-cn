---
title: 服务器调优
description: LiteLLM 代理服务器容器的进阶可选调优；替代 ASGI 服务器、worker 回收、无感重启、TLS、keepalive 以及从对象存储加载配置。
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 服务器调优

只有在默认配置不够用时才需要翻到这一页。大多数部署应当每个 pod 运行一个 Uvicorn worker 并横向扩容，如[生产环境检查清单](./prod.md#%E5%AE%B9%E9%87%8F%E8%A7%84%E5%88%92%E4%B8%8E-worker)所述。下文这些选项适用于：把多个 worker 塞进一个容器、在代理层终结 TLS、提供 HTTP/2，或者无法在宿主机上挂载配置文件的场景。所有标志见 [CLI 参考](./cli.md)。

## Uvicorn 与 Gunicorn

LiteLLM 代理服务器默认运行在 [Uvicorn](https://uvicorn.dev/) 上。改为传入 `--run_gunicorn` 则会启动 [Gunicorn](https://gunicorn.org/) 作为进程管理器，由它监管 [Uvicorn worker 进程](https://uvicorn.dev/deployment/#gunicorn)（`uvicorn.workers.UvicornWorker`）。两种情况下，你的应用代码都仍然运行在 Uvicorn 上；区别只在于是哪个进程负责管理并回收 worker。

| | Uvicorn（默认） | Gunicorn（`--run_gunicorn`） |
|---|---|---|
| **何时使用** | 几乎所有部署都推荐使用，尤其是 Kubernetes 上每个 pod 一个 worker 的场景。 | 适用于在**单个容器内运行多个 worker**、并希望由 Gunicorn 监管的场景。Gunicorn 会忽略 `--keepalive_timeout`，因此要避免把它放在复用连接的负载均衡器后面（见 [Keepalive 超时](https://docs.litellm.ai/docs/proxy/server_tuning#keepalive-timeout)）。 |
| **Worker 回收** | Uvicorn 的 [`limit_max_requests`](https://uvicorn.dev/settings/#resource-limits)。 | Gunicorn 的 [`max_requests`](https://gunicorn.org/reference/settings/#max_requests)。目前两者在每次回收时都会丢弃请求（见[回收 worker](https://docs.litellm.ai/docs/proxy/server_tuning#recycle-workers)）。 |
| **进程监管** | Uvicorn 内置的多进程管理器。 | Gunicorn 的 [arbiter](https://gunicorn.org/design/#arbiter)，会在 worker 退出时逐个重启它们。 |

:::tip[推荐做法]

在 Kubernetes 上，请运行**每个 pod 一个 Uvicorn worker**，并通过**横向扩容**（更多 pod）而非纵向扩容（每个 pod 更多 worker）来提升容量。每个 pod 一个进程可以让负载下的延迟保持可预测，让 Horizontal Pod Autoscaler 更准确地使用[生产环境检查清单中的阈值](./prod.md#%E8%87%AA%E5%8A%A8%E6%89%A9%E7%BC%A9%E5%AE%B9)，也让滚动重启无感进行，因为 Kubernetes 会逐个排空 pod。只有当你必须把多个 worker 塞进一个容器时才使用 Gunicorn。

:::

### 回收 worker

如果在持续负载下观察到内存逐渐增长，可以让每个 worker 处理固定数量的请求后回收一次，以此限制内存使用。请把这当作提高内存上限或增加副本数之后的最后手段，因为目前每次回收都会丢弃请求（见下文警告）。`--max_requests_before_restart` 映射到 Uvicorn 的 [`limit_max_requests`](https://uvicorn.dev/settings/#resource-limits)（默认服务器），以及在 `--run_gunicorn` 下映射到 Gunicorn 的 [`max_requests`](https://gunicorn.org/reference/settings/#max_requests)。可通过 CLI 标志或环境变量配置：

```shell
# CLI
CMD ["--port", "4000", "--config", "./proxy_server_config.yaml", "--num_workers", "2", "--max_requests_before_restart", "10000", "--max_requests_before_restart_jitter", "1000"]

# or ENV (for deployment manifests / containers)
export MAX_REQUESTS_BEFORE_RESTART=10000
```

:::danger[回收会丢弃请求]

在两种服务器上，回收都不是无感的。当 worker 达到上限时，它会立刻关闭自己所有的空闲 keep-alive 连接。复用到 LiteLLM 连接的反向代理或负载均衡器（Traefik、配置了 upstream `keepalive` 的 nginx、Cloud Run、大多数云负载均衡器）可能恰好在那一刻往其中一条连接上发送请求，客户端则会收到 `502`。在稳定负载下，worker 持有的几乎所有连接都会各丢一个请求，因此每次回收在代理侧表现为一波 5xx，而同样的负载不开回收则一次都不会出现。切换到 `--run_gunicorn` 也无济于事，因为 Gunicorn 的回收以同样的方式失败。

从 v1.108.0 起，回收启动时如果还有请求在运行，这些请求会在 `GRACEFUL_SHUTDOWN_TIMEOUT` 秒（默认 30 秒）后被取消。以这种方式被切断的非流式调用会得到 `500`；流式调用则在中途停止，既没有 `[DONE]` 也没有报错，客户端可能把一个被切断的回答误认为完整回答。LLM 调用经常超过 30 秒。

如果你仍然需要回收，请把上限设得很高让回收尽量少发生，加上抖动，并把 `GRACEFUL_SHUTDOWN_TIMEOUT` 提高到超过你最长的请求（`request_timeout`），让长调用有机会完成。同一个变量也限制 `SIGTERM` 时的排空时长，因此要把 `terminationGracePeriodSeconds` 保持在其之上。这些设置都无法阻止 keep-alive 连接关闭带来的 `502`。

:::

:::warning

`--max_requests_before_restart` 只应在两个及以上 worker 时使用。在 `--num_workers 1` 时没有其他 worker 继续服务，一旦达到上限，整个 pod 都会下线：Uvicorn 以退出码 0 结束进程并重启容器，而 Gunicorn 在替代 worker 启动完成前不接受任何连接。当该标志与单 worker 一起设置时，代理会在启动时打印警告。每个 HTTP 请求都计入上限，健康探针也不例外，因此每 15 秒两次的探针一天就要消耗 11,520 个请求。每个 pod 一个 worker 时，请依赖 Kubernetes 替换 pod，而不是自建回收。

:::

当多个 worker 同时启动并承接相近的流量时，它们几乎会同时达到请求阈值并同步回收，一次性损失一大块容量。加上 `--max_requests_before_restart_jitter`，可以让每个 worker 的阈值在 `[0, jitter]` 内随机偏移，重启因此错开而不是同步进行。它映射到 Uvicorn 的 [`limit_max_requests_jitter`](https://uvicorn.dev/settings/#resource-limits)（需要 `uvicorn>=0.41.0`）和 Gunicorn 的 [`max_requests_jitter`](https://gunicorn.org/reference/settings/#max_requests_jitter)，并且没有 `--max_requests_before_restart` 时不起作用。

```shell
# Stagger recycling so workers don't all restart at once
CMD ["--port", "4000", "--config", "./proxy_server_config.yaml", "--num_workers", "4", "--max_requests_before_restart", "10000", "--max_requests_before_restart_jitter", "1000"]
```

### 让重启无感进行

当进行中的请求能在进程退出前完成、没有任何客户端遇到连接被丢弃时，重启就是"无感的"。生产环境中有两种情况需要关注：

**Worker 回收**（由 `--max_requests_before_restart` 触发）：目前无论多少个 worker，回收都不是无感的。被回收的 worker 会停止接受新连接并排空正在处理的请求，但它会立刻关闭自己的空闲 keep-alive 连接，因此前面复用 keep-alive 连接的代理对这些连接上发出的请求会返回 `502`；而且从 v1.108.0 起，`GRACEFUL_SHUTDOWN_TIMEOUT`（默认 30 秒）之后仍在运行的请求会被取消。见[回收 worker](https://docs.litellm.ai/docs/proxy/server_tuning#recycle-workers)。在每 pod 一个 worker 的部署里，回收会让整个 pod 下线而不是降低其容量，所以那种场景下千万不要用 `--max_requests_before_restart`。

**滚动部署与 pod 重启**（Kubernetes）：在编排层实现无感重启，而不是只依赖服务器本身：

- 使用 [`RollingUpdate`](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment) 策略（Deployment 的默认值），让新 pod 在旧 pod 被终止前先变为 Ready。
- 在 `/health/readiness` 上保留[就绪探针](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)，这样 Kubernetes 只会把流量发给能服务的 pod，并在终止开始时立即停止向其路由。
- 将 [`terminationGracePeriodSeconds`](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination) 设置得明显高于你最长的预期请求（LiteLLM 的请求超时默认为 600 秒；见[推荐配置](./prod.md#%E8%AE%BE%E7%BD%AE%E8%AF%B7%E6%B1%82%E8%B6%85%E6%97%B6)）。终止时 Kubernetes 发送 `SIGTERM`，Uvicorn 和 Gunicorn 都会[优雅地](https://uvicorn.dev/deployment/)先排空进行中的请求再退出。从 v1.108.0 起，该排空最多等待 `GRACEFUL_SHUTDOWN_TIMEOUT`（默认 30 秒），然后取消仍在运行的部分，因此请把它调高到覆盖你最长的请求，并让 `terminationGracePeriodSeconds` 保持在其之上。
- 也可以加一个小的 [`preStop` 钩子](https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/#container-hooks)（例如 `sleep 5`），给负载均衡器留出在服务器开始关闭之前把 pod 注销的时间，消除流量仍可能到达正在终止的 pod 的短暂窗口。

```yaml title="Kubernetes Deployment snippet for hitless rolling restarts"
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0   # never drop below desired replica count
      maxSurge: 1         # add one new pod at a time
  template:
    spec:
      terminationGracePeriodSeconds: 620   # > your longest request (request_timeout: 600)
      containers:
        - name: litellm
          env:
            - name: GRACEFUL_SHUTDOWN_TIMEOUT
              value: "600"    # drain long requests on SIGTERM; keep below terminationGracePeriodSeconds
          readinessProbe:
            httpGet:
              path: /health/readiness
              port: 4000
          lifecycle:
            preStop:
              exec:
                command: ["sh", "-c", "sleep 5"]
```

## 事件循环

<SinceVersion v="1.109.0" />

在 Linux 与 macOS 上，代理在 [uvloop](https://github.com/MagicStack/uvloop) 上运行 Uvicorn。如果 worker 在事件循环内崩溃，例如原生回溯中出现 uvloop 的段错误（退出码 139），可设置 `LITELLM_EVENT_LOOP=asyncio` 改在 asyncio 上运行，看看崩溃是否停止。

```shell
docker run -e LITELLM_EVENT_LOOP=asyncio docker.litellm.ai/berriai/litellm:latest \
    --config /app/config.yaml \
    --port 4000
```

该变量只作用于默认的 Uvicorn 服务器；`UVICORN_LOOP` 不起作用，因为代理是直接把循环传给 Uvicorn 的。`--run_hypercorn` 本来就运行在 asyncio 上。`--run_gunicorn` 启动的 Uvicorn worker 只要装了 uvloop 就会选用它，`--run_granian` 则使用自己的循环选择逻辑，因此二者都会忽略 `LITELLM_EVENT_LOOP`。该变量最早出现在 v1.109.0，v1.108.x 版本始终使用 uvloop。

## 在代理层终结 TLS

对于由代理自身终结的 TLS（而不是由负载均衡器终结），传入密钥与证书路径：

```shell
docker run docker.litellm.ai/berriai/litellm:latest \
    --ssl_keyfile_path ssl_test/keyfile.key \
    --ssl_certfile_path ssl_test/certfile.crt
```

## 用 Hypercorn 提供 HTTP/2

要提供 HTTP/2，构建一个安装了 hypercorn 的镜像并传入 `--run_hypercorn`：

```shell
FROM docker.litellm.ai/berriai/litellm:latest
WORKDIR /app
COPY config.yaml .
RUN chmod +x ./docker/entrypoint.sh
EXPOSE 4000/tcp
RUN uv add hypercorn
CMD ["--port", "4000", "--config", "config.yaml"]
```

```shell
docker run \
    -v $(pwd)/proxy_config.yaml:/app/config.yaml \
    -p 4000:4000 \
    -e DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<dbname> \
    -e LITELLM_MASTER_KEY="sk-<paste-a-long-random-key>" \
    your_custom_docker_image \
    --config /app/config.yaml \
    --run_hypercorn
```

## 到提供商的出站 HTTP/2

<SinceVersion v="1.103.0" />

上述服务器标志只影响客户端到 LiteLLM 这一跳。LiteLLM 调用 LLM 提供商默认使用 HTTP/1.1，因为默认的 aiohttp 传输层没有 HTTP/2 客户端。唯一的例外是 [Vertex AI Search 向量存储搜索](https://docs.litellm.ai/docs/proxy/server_tuning#vertex-ai-search-vector-stores)。这里覆盖的是经过 LiteLLM 自身 HTTP 客户端的调用。LiteLLM 通过提供商 SDK 发起的调用——例如走 gRPC 的 `google-cloud-aiplatform` 与 Vertex AI 语音客户端，或 Bedrock 实时接口使用的 AWS CRT 客户端——使用该 SDK 自己选择的协议，`http2` 不会改变它。在 `litellm_settings` 下设置 `http2: true`（或环境变量 `LITELLM_HTTP2`），LiteLLM 就会在 TLS 上与提供商协商 HTTP/2；不通过 ALPN 提供 `h2` 的上游会自动回退到 HTTP/1.1，纯 `http://` 上游则保持 HTTP/1.1。

```yaml
litellm_settings:
  http2: true
```

启用后，提供商流量会改走 httpx 而不是 aiohttp——后者之所以被选为默认，是因为它有更高的 HTTP/1.1 吞吐量。在全量启用之前，请先开着该标志做压测。你自己通过 `litellm.client_session` 或 `litellm.aclient_session` 传入的客户端会按原样使用，不会被切换到 HTTP/2。使用 `aiohttp_openai/` 提供商的部署始终使用 aiohttp 并保持 HTTP/1.1；若该标志对这类请求开启，LiteLLM 会记录一条警告。`http2` 为 true 时，经 LiteLLM HTTP 客户端、在多个线程中同时运行的同步调用会共享一条 HTTP/2 连接并可能失败，因此并发调用请使用异步方法。

### Vertex AI Search 向量存储

<SinceVersion v="1.109.0" />

`vertex_ai/search_api` 向量存储上的搜索默认协商 HTTP/2，无论是经代理还是经 SDK 中的 `litellm.vector_stores.asearch`，因此一波搜索在每个 worker 上共享少量 Google 连接，而不是每次搜索都开一条连接。同步的 `litellm.vector_stores.search` 在 `http2` 不为 true 时保持 HTTP/1.1。`http2` 为 true 时，从多个线程同时发出的同步搜索同样可能失败，因此并发搜索请使用 `asearch`。

在默认设置下（不设 `http2` 且使用 aiohttp 传输层），这些搜索走 httpx，但沿用部分 aiohttp 连接池设置。LiteLLM 每有 100 个进行中的搜索就多开一条连接，最多开到每 100 个 `AIOHTTP_CONNECTOR_LIMIT` 一条连接（向上取整），在默认值 1000 下即 10 条连接；`AIOHTTP_CONNECTOR_LIMIT=0` 则取消上限。每条连接同时最多运行 100 个搜索，超过该上限后，新搜索会在 LiteLLM 内部等待已打开连接上的空闲槽位。该等待没有超时，搜索自身的 `timeout` 也不计入它。所以这里的限制约束的是连接数而不是进行中的搜索数，`AIOHTTP_CONNECTOR_LIMIT` 设为 50 时仍可在一条连接上同时运行最多 100 个搜索。`AIOHTTP_KEEPALIVE_TIMEOUT` 与 `DISABLE_AIOHTTP_TRUST_ENV` 同样适用，而 `AIOHTTP_CONNECTOR_LIMIT_PER_HOST`、`AIOHTTP_TTL_DNS_CACHE` 以及 `AIOHTTP_SO_KEEPALIVE` 相关设置则不适用。

`http2` 为 true 或设置了 `DISABLE_AIOHTTP_TRANSPORT=True` 时，这些搜索使用 httpx 的默认连接池上限，与其他走 httpx 的提供商一样：所有 `AIOHTTP_*` 设置都不再适用，worker 内的搜索共享一条连接，进行中的搜索超过 100 个后，其余的会在 LiteLLM 内部等待空闲槽位，该等待同样没有超时。

如果 Google 在某个搜索仍在连接上执行时用 HTTP/2 GOAWAY 关闭了这条连接，LiteLLM 会重试该搜索一次，并记录 `Vector store search connection was closed by an HTTP/2 GOAWAY, retrying once`。Google 可能已经执行了第一次尝试，因此该搜索可能被计为两次查询。

要让这些搜索保持 HTTP/1.1，可以在 `litellm_settings` 下设置 `http2: false`、设置 `LITELLM_HTTP2=False`（`0`、`no`、`off` 也可以），或在 SDK 中设置 `litellm.http2 = False`。这会关闭所有经 LiteLLM HTTP 客户端的提供商调用（包括 Vertex AI Search）的 HTTP/2。设置与环境变量中，取值为 true 的一方优先于另一方取值为 false，因此在设置 `http2: false` 前请先移除 `LITELLM_HTTP2=True`。

```yaml
litellm_settings:
  http2: false
```

在 SDK 中，当 `http2` 未设置时，把自己的 `ssl.SSLContext` 作为 `ssl_verify` 传入的搜索保持 HTTP/1.1，LiteLLM 不会改动该上下文上的 ALPN 协议。`http2` 为 true 时，LiteLLM 会把该上下文设置为提供 `h2`。

## Granian ASGI 服务器 [Beta]

:::info[Beta 功能]
`--run_granian` 处于 **beta** 阶段。Uvicorn 仍是默认服务器。当你需要更高的网关吞吐量，或在使用 uvicorn 时遇到负载下的不稳定，可以试试 Granian；问题请上报到 [GitHub](https://github.com/BerriAI/litellm/issues)。
:::

[Granian](https://github.com/emmett-framework/granian) 是一个 Rust 实现的 ASGI 服务器。在 LiteLLM 的基准测试中，相同 worker 数量下它比 uvicorn 有 10 到 20 RPS 的提升，持续负载下延迟更平稳，错误率更低（见 [PR #26027](https://github.com/BerriAI/litellm/pull/26027)）。可用 `--num_workers` 扩展吞吐量。

```shell
docker run docker.litellm.ai/berriai/litellm:latest \
    --config /app/config.yaml \
    --port 4000 \
    --run_granian \
    --num_workers 4
```

使用 Granian 启用 TLS 时，`--ssl_certfile_path` 与 `--ssl_keyfile_path` 都是必需的。Granian 不支持：`--max_requests_before_restart` 和 `--ciphers`（仅 Hypercorn 支持）。见 [CLI 服务器后端选项](/docs/proxy/cli#%E6%9C%8D%E5%8A%A1%E5%99%A8%E5%90%8E%E7%AB%AF%E9%80%89%E9%A1%B9)。

## 单 worker 准入控制

事件循环已饱和的 worker 仍会继续接受连接，因此在负载尖峰时调用方要等上几秒却得不到任何过载信号，而（跑在同一个循环上的）存活探针也会慢到让 Kubernetes 重启 pod，把负载推给其余副本。准入控制对每个 worker 进程承接的工作量设置硬上限，把超出的部分转成一个明确、快速的 `503`，客户端可以据此重试。

```yaml
general_settings:
  max_in_flight_requests_per_worker: 64   # requests being processed at once, per worker process
  max_queued_requests_per_worker: 64      # requests waiting for a slot; defaults to the in-flight cap
  admission_queue_timeout_seconds: 1.0    # a queued request is rejected after waiting this long
```

在设置 `max_in_flight_requests_per_worker` 之前，该功能是关闭的。请求到达时，如果 worker 有空闲槽位就立即执行；否则进入队列等待，直到有槽位释放或超时。如果队列已满，或者等待超时，客户端会收到：

```
HTTP/1.1 503 Service Unavailable
retry-after: 1

{"error":{"message":"Worker at capacity: 64 in-flight, 64 queued requests. Retry later.","type":"overloaded_error","code":"503"}}
```

在 `/v1/messages` 以及 [Anthropic Messages 路由上的报错](/docs/proxy/error_reference#anthropic-messages-%E8%B7%AF%E7%94%B1%E4%B8%8A%E7%9A%84%E9%94%99%E8%AF%AF)中列出的其他路由上，同样的拒绝会保持相同的状态码与 `retry-after` 头，并改用 Anthropic 的错误体。 <SinceVersion v="1.110.0" />

```
HTTP/1.1 503 Service Unavailable
retry-after: 1

{"type":"error","error":{"type":"overloaded_error","message":"Worker at capacity: 64 in-flight, 64 queued requests. Retry later."}}
```

槽位会占用整个响应周期，因此一次流式补全在最后一个分片发出之前都算一个进行中的请求；客户端断开（无论在排队还是在处理中）会立即释放槽位。探针与指标路径（`/health/liveliness`、`/health/liveness`、`/health/readiness`、`/health/readiness/details`、`/health/backlog`、`/health/drain`、`/metrics`）绕过该闸门，因此过载的 worker 仍能快速响应存活探针，而真正卡死的进程则不会。拒绝发生在认证之前，因此不会记到某个密钥名下的花费日志里。这些限制在第一个请求时读取，修改后需要重启。

上限按 worker 进程计，在 uvicorn 与 Granian 上行为一致。以 `--num_workers 4` 启动并设置 `max_in_flight_requests_per_worker: 64` 的 pod 最多接纳 256 个并发请求，N 个副本的部署则接纳 N 倍，因此请按你实测的单 worker 吞吐量来定值，而不是按部署总量。它与 HPA 配合得很好：已饱和的副本用 `503` 甩掉负载，而不是在新增副本启动期间不断累积延迟。它还与 `global_max_parallel_requests` 互补——后者是通过 Redis 协调的部署级限制：用全局限制约束提供商上的总负载，用单 worker 限制保证任何一个事件循环都不会被淹没，同时不必依赖 Redis。

可以用 `/health/backlog`（字段 `in_flight_requests`、`admitted_requests`、`queued_requests`、`rejected_requests`）或 Prometheus 指标 `litellm_admission_admitted_requests`、`litellm_admission_queued_requests`、`litellm_admission_rejected_requests_total{reason="queue_full"|"queue_timeout"}` 来监控；见 [Pod 健康指标](/docs/proxy/prometheus#pod-%E5%81%A5%E5%BA%B7%E6%8C%87%E6%A0%87)。持续的 `queue_timeout` 拒绝说明 worker 已达容量，需要更多副本；`queue_full` 拒绝说明负载尖峰到来得比队列消化的速度更快，请调大队列或增加容量。

## 请求头缓冲区大小

当 Uvicorn 选择 h11 时，默认服务器和 `--run_gunicorn` 会用 16 KiB 缓冲区存放不完整的 HTTP 请求头。以字节为单位设置 [`--max_request_header_size`](./cli#--max_request_header_size) 或 `MAX_REQUEST_HEADER_SIZE`，即可容纳上游网关添加的更大请求头。

```shell
litellm --config config.yaml --max_request_header_size 131072
```

这允许在请求头块尚不完整时最多累积 128 KiB。设置该值会保留 Uvicorn 的自动解析器选择。Uvicorn 通常在装了 httptools 时选择它，而 httptools 会忽略这个设置；配置的缓冲区只在选中 h11 时生效。该设置不适用于 Hypercorn 或 Granian。使用 h11 的默认缓冲区时，取决于请求头在多次读取之间如何被切分，过大的请求头可能间歇性地返回 `400 Invalid HTTP request received.`。见 [Uvicorn 的 incomplete-event 缓冲区设置及其 16384 字节默认值](https://uvicorn.dev/settings/#implementation)。

## Keepalive 超时

默认为 5 秒；在两次请求之间，连接必须在该时限内收到新数据，否则会被断开。

在复用到 LiteLLM 的空闲连接的反向代理或负载均衡器后面，要把 LiteLLM 的 keep-alive 设得比该代理对上游连接的空闲超时更长。否则 LiteLLM 会关闭一个上游代理仍认为打开的连接，代理往其上发送请求，客户端就会收到 `502`。Traefik 默认把空闲后端连接保留 90 秒（`idleConnTimeout`），nginx 使用 upstream 的 `keepalive_timeout`（默认 60 秒），因此 `--keepalive_timeout 95` 可以覆盖两者的默认值。如果你改过这些值，或你的负载均衡器使用更长的空闲超时，请再调高。

`--run_gunicorn` 会忽略 `--keepalive_timeout` 与 `KEEPALIVE_TIMEOUT`，其 worker 保持 Gunicorn 的 2 秒 keep-alive，因此在复用连接的负载均衡器后面，请改用默认的 Uvicorn 服务器。

```shell
docker run docker.litellm.ai/berriai/litellm:latest \
    --keepalive_timeout 95
```

或设置环境变量 `KEEPALIVE_TIMEOUT=95`。

`--keepalive_timeout` 与 `KEEPALIVE_TIMEOUT` 作用于从客户端和负载均衡器到 LiteLLM 的入站连接。对于从 LiteLLM 到上游 LLM 提供商的出站空闲连接，请全局设置 `AIOHTTP_KEEPALIVE_TIMEOUT`，或在 `litellm_params` 下按部署设置 `keepalive_timeout`；见 [上游连接 Keep-Alive 超时](./timeout#%E4%B8%8A%E6%B8%B8%E8%BF%9E%E6%8E%A5-keep-alive-%E8%B6%85%E6%97%B6)。

## 管道化请求

要在记录警告的同时放行管道化请求（pipelined requests），启用 [`--log_pipelined_requests`](./cli#--log_pipelined_requests)。要在请求在同一连接上重叠时重置连接，启用 [`--reset_pipelined_requests`](./cli#--reset_pipelined_requests)。两者默认都关闭。如果两者都启用，代理会重置连接。

两个选项都适用于 Uvicorn（h11 或 httptools）与 `--run_gunicorn`，包括与 `--max_requests_before_restart` 一起使用。在 `--run_hypercorn` 或 `--run_granian` 下，代理会直接忽略这两个选项，并且如果开启了其中任何一个，启动时会发出警告。

## 从 S3 或 GCS 加载 config.yaml

如果你的部署服务上无法挂载配置文件（AWS Fargate、Railway 等），可以使用这种方式。LiteLLM 在启动时从存储桶读取 `config.yaml`。

<Tabs>
<TabItem value="gcs" label="GCS Bucket">

```shell
docker run --name litellm-proxy \
   -e DATABASE_URL=<database_url> \
   -e LITELLM_CONFIG_BUCKET_TYPE="gcs" \
   -e LITELLM_CONFIG_BUCKET_NAME="litellm-proxy" \
   -e LITELLM_CONFIG_BUCKET_OBJECT_KEY="proxy_config.yaml" \
   -p 4000:4000 \
   docker.litellm.ai/berriai/litellm:latest
```

</TabItem>
<TabItem value="s3" label="s3">

```shell
docker run --name litellm-proxy \
   -e DATABASE_URL=<database_url> \
   -e LITELLM_CONFIG_BUCKET_NAME="litellm-proxy" \
   -e LITELLM_CONFIG_BUCKET_OBJECT_KEY="litellm_proxy_config.yaml" \
   -p 4000:4000 \
   docker.litellm.ai/berriai/litellm:latest
```

</TabItem>
</Tabs>

## 停用在线拉取模型价格

设置 `LITELLM_LOCAL_MODEL_COST_MAP="True"`，使用内置的[模型价格文件](https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json)而不是在启动时拉取，适用于冷启动过长或有网络出站限制的情况。
