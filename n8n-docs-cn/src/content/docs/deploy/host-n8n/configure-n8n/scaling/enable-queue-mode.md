---
title: "启用队列模式"
---


队列模式让你能大规模运行 n8n：main 实例接收触发器和 Webhook，Redis 为执行排队，通过增减 worker 来扩缩容。

你可以根据需要以不同模式运行 n8n。队列模式提供最佳的可扩展性。

:::note
**二进制数据存储**

在队列模式下，除非配置了其他存储模式，n8n 默认把二进制数据存入数据库。如果你的许可证包含相应的[外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)选项，可以使用 AWS S3 或 Azure Blob Storage。如果使用文件系统存储，所有处理二进制数据的 main 实例、worker 和 webhook 处理器都必须在同一配置路径下访问同一个共享卷。详情参阅[处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)。
:::

## 工作方式 <a id="how-it-works"></a>

以队列模式运行时，你会部署多个 n8n 实例：一个 main 实例接收工作流信息（例如触发器），worker 实例负责执行。

每个 worker 都是一个独立的 Node.js 实例，以 `main` 模式运行，凭借高 IOPS（每秒输入输出操作次数）能够同时处理多个工作流执行。

通过使用 worker 实例并以队列模式运行，你可以根据负载需要扩展（增加 worker）或收缩（移除 worker）n8n。

流程如下：

1. main n8n 实例处理定时器和 Webhook 调用，生成（但不运行）一次工作流执行。
2. 它把执行 ID 交给消息代理 [Redis](#start-redis)，Redis 维护待处理执行的队列，并让下一个可用的 worker 领取执行。
3. 池中的一个 worker 从 Redis 领取消息。
4. worker 用执行 ID 从数据库获取工作流信息。
5. 完成工作流执行后，worker：
   * 把结果写入数据库。
   * 向 Redis 发消息，告知该执行已完成。
6. Redis 通知 main 实例。

![示意图：主 n8n 实例、Redis、n8n worker 与 n8n 数据库之间的数据流](/img/Zsb3cucG5n-queue-mode-flow.png)

## 配置 worker <a id="configuring-workers"></a>

worker 是实际执行工作的 n8n 实例。它们从 main n8n 进程接收需要执行的工作流信息，执行工作流，并在每次执行完成后更新状态。

:::note
**按进程划分的事件日志文件**

如果你的 worker 共享一个可写文件系统，请为每个 worker 进程指定唯一的事件日志路径。详情参阅[按进程划分的事件日志文件](/administer/observe-and-log/stream-logs-to-external-systems/#per-process-event-log-files)。
:::

### 设置加密密钥 <a id="set-encryption-key"></a>

n8n 会在首次启动时自动生成加密密钥。你也可以根据需要通过[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)提供自定义密钥。

main n8n 实例的加密密钥必须与所有 worker 和 webhook 处理器节点共享，以确保这些 worker 节点能够访问数据库中存储的凭据。

在[配置文件](/deploy/host-n8n/configure-n8n/basic-configuration/)中或通过设置相应的环境变量，为每个 worker 节点设置加密密钥：

```bash
export N8N_ENCRYPTION_KEY=<main_instance_encryption_key>
```

### 设置执行模式 <a id="set-executions-mode"></a>

:::note
**数据库注意事项** n8n 支持的 PostgreSQL 版本请参阅[支持的 PostgreSQL 版本](/deploy/host-n8n/configure-n8n/choose-n8ns-database/#supported-postgresql-versions)。

不建议在执行模式设为 `queue` 的情况下使用 SQLite 数据库运行 n8n。
:::

使用以下命令，在 main 实例和所有 worker 上把环境变量 `EXECUTIONS_MODE` 设为 `queue`。

```bash
export EXECUTIONS_MODE=queue
```

也可以在[配置文件](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)中把 `executions.mode` 设为 `queue`。

### 启动 Redis <a id="start-redis"></a>

:::note
**在单独的机器上运行 Redis**

你可以在单独的机器上运行 Redis，只需确保 n8n 实例可以访问它。
:::

要在 Docker 容器中运行 Redis，请按以下步骤操作：

运行以下命令启动一个 Redis 实例：

```
docker run --name some-redis -p 6379:6379  -d redis
```

默认情况下，Redis 在 `localhost` 的 `6379` 端口上运行且无密码。根据你的 Redis 配置，为 main n8n 进程设置以下配置，让 n8n 能够与 Redis 交互。

| 使用配置文件                       | 使用环境变量                      | 说明                                                                                      |
| --------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------- |
| `queue.bull.redis.host:localhost` | `QUEUE_BULL_REDIS_HOST=localhost` | 默认情况下，Redis 运行在 `localhost`。                                                    |
| `queue.bull.redis.port:6379`      | `QUEUE_BULL_REDIS_PORT=6379`      | 默认端口为 `6379`。如果 Redis 运行在其他端口，请配置该值。                                |

还可以设置以下可选配置：

| 使用配置文件                                | 使用环境变量                         | 说明                                                                                                                                |
| ------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `queue.bull.redis.username:USERNAME`        | `QUEUE_BULL_REDIS_USERNAME`          | 默认情况下，Redis 不需要用户名。如果使用特定用户，请配置该变量。                                                                    |
| `queue.bull.redis.password:PASSWORD`        | `QUEUE_BULL_REDIS_PASSWORD`          | 默认情况下，Redis 不需要密码。如果使用密码，请配置该变量。                                                                          |
| `queue.bull.redis.db:0`                     | `QUEUE_BULL_REDIS_DB`                | 默认值为 `0`。如果更改此值，请同步更新配置。                                                                                        |
| `queue.bull.redis.timeoutThreshold:10000ms` | `QUEUE_BULL_REDIS_TIMEOUT_THRESHOLD` | 告诉 n8n 在 Redis 不可用时等待多久再退出。默认值为 `10000`（毫秒）。                                                                |
| `queue.bull.gracefulShutdownTimeout:30`     | `N8N_GRACEFUL_SHUTDOWN_TIMEOUT`      | worker 在进程终止前完成正在执行任务的优雅关闭超时。默认值为 `30` 秒。                                                               |

现在可以启动你的 n8n 实例，它会连接到你的 Redis 实例。

### 启动 worker <a id="start-workers"></a>

需要启动 worker 进程，n8n 才能执行工作流。如果要在单独的机器上托管 worker，请在该机器上安装 n8n，并确保它连接到你的 Redis 实例和 n8n 数据库。

在根目录下运行以下命令启动 worker 进程：

```
./packages/cli/bin/n8n worker
```

如果你使用 Docker，请使用以下命令：

```
docker run --name n8n-queue -p 5679:5678 n8nio/n8n worker
```

你可以设置多个 worker 进程。确保所有 worker 进程都能访问 Redis 和 n8n 数据库。

#### worker 服务器 <a id="worker-server"></a>

每个 worker 进程都运行一个服务器，暴露以下可选端点：

* `/healthz`：如果你启用了 `QUEUE_HEALTH_CHECK_ACTIVE` 环境变量，返回 worker 是否在线
* `/healthz/readiness`：如果你启用了 `QUEUE_HEALTH_CHECK_ACTIVE` 环境变量，返回 worker 的数据库和 Redis 连接是否就绪
* [凭据覆盖端点](/administer/manage-credentials/credential-overwrites/)
* [`/metrics`](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/enable-prometheus-metrics/)

:::note
**自定义健康检查端点**

可以使用 [`N8N_ENDPOINT_HEALTH`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/endpoints/) 环境变量自定义健康检查端点路径。
:::

#### 查看运行中的 worker <a id="view-running-workers"></a>

:::note
**功能可用性**

查看运行中的 worker 在以下方案中可用：

* **自托管**：Enterprise

在 n8n Cloud 企业版上，请[联系 n8n](https://n8n-community.typeform.com/to/y9X2YuGa) 开启。
:::

在 n8n 中选择**实例设置** > **Workers**，即可查看运行中的 worker 及其性能指标。

在 n8n Cloud 上，参阅[查看队列模式实例的 worker](/deploy/use-n8n-cloud/understand-concurrency/#see-the-workers-of-a-queue-mode-instance)。

## 以队列方式运行 n8n <a id="running-n8n-with-queues"></a>

以队列方式运行 n8n 时，所有生产工作流执行都由 worker 进程处理。对 Webhook 而言，这意味着 HTTP 请求由 main/webhook 进程接收，但实际的工作流执行会交给 worker 处理，这会带来一些开销和延迟。

Redis 充当消息代理，数据库负责持久化数据，因此两者都必须可访问。不支持在此架构下基于 SQLite 运行分布式系统。

:::note
**迁移数据**

如果要把数据从一个数据库迁移到另一个数据库，可以使用导出和导入命令。使用方法请参阅 [n8n 的 CLI 命令](/deploy/host-n8n/configure-n8n/use-the-command-line/#export-workflows-and-credentials)文档。
:::

## Webhook 处理器 <a id="webhook-processors"></a>

:::note
**请注意**

Webhook 进程依赖 Redis，也需要设置 `EXECUTIONS_MODE` 环境变量。按上文的[配置 worker](#configuring-workers) 一节来设置 webhook 处理器节点。
:::

Webhook 处理器是 n8n 中另一层扩展手段。配置 webhook 处理器是可选的，可以用来扩展接入的 Webhook 请求。

这种方式让 n8n 能够处理大量并行请求。你只需相应地增加更多 webhook 进程和 worker。webhook 进程会在同一端口上监听请求（默认：`5678`）。把这些进程放在容器或单独的机器上运行，并配置负载均衡系统来相应地路由请求。

n8n 不建议把 main 进程加入负载均衡池。如果把 main 进程加入池中，它会接收请求并可能承受较大负载，导致编辑、查看和操作 n8n UI 的性能下降。

在根目录下执行以下命令即可启动 webhook 处理器：

```
./packages/cli/bin/n8n webhook
```

如果你使用 Docker，请使用以下命令：

```
docker run --name n8n-queue -p 5679:5678 -e "EXECUTIONS_MODE=queue" n8nio/n8n webhook
```

### 配置 Webhook URL <a id="configure-webhook-url"></a>

要配置 Webhook URL，请在运行 main n8n 实例的机器上执行以下命令：

```bash
export N8N_WEBHOOK_URL=https://your-webhook-url.com
```

`N8N_WEBHOOK_URL` 自 n8n 2.30.0 起可用；更早的版本请使用 `WEBHOOK_URL`。

也可以在配置文件中设置该值。

### 配置负载均衡器 <a id="configure-load-balancer"></a>

使用多个 webhook 进程时，需要负载均衡器来路由请求。如果你的 n8n 实例和 Webhook 使用同一个域名，可以按如下方式设置负载均衡器的路由：

* 把 Webhook 触发器重定向到 webhook 服务器池。需要考虑的路径：
  * `/webhook/*`：Webhook 触发器节点端点
  * `/webhook-waiting/*`：由执行"发送并等待"操作的节点（例如 Slack 节点）使用的人在回路 Webhook 端点
* 所有其他路径（n8n 内部 API、编辑器静态文件等）都应路由到 main 进程

**注意**：手动工作流执行的默认 URL 是 `/webhook-test/*`。请确保这些 URL 路由到你的 main 进程。

可以在配置文件的 `endpoints.webhook` 或通过 `N8N_ENDPOINT_WEBHOOK` 环境变量更改此路径。更改后请相应地更新负载均衡器。

### 在 main 进程中禁用 Webhook 处理（可选） <a id="disable-webhook-processing-in-the-main-process-optional"></a>

既然已有 webhook 处理器来执行工作流，你可以在 main 进程中禁用 Webhook 处理。这能确保所有 Webhook 执行都在 webhook 处理器中进行。在配置文件中把 `endpoints.disableProductionWebhooksOnMainProcess` 设为 `true`，n8n 就不会在 main 进程上处理 Webhook 请求。

也可以使用以下命令：

```bash
export N8N_DISABLE_PRODUCTION_MAIN_PROCESS=true
```

在 main 进程中禁用 Webhook 处理后，照常运行 main 进程，但不要把它加入负载均衡器的 webhook 池。

## 大型 Webhook 响应

在队列模式下，执行由 worker 运行，但发送 Webhook 请求的客户端仍连接在 main 或 webhook 实例上。**Respond to Webhook** 节点的响应会在一条队列消息中从 worker 传回该实例，因此消息传输期间 Redis 会持有整个响应。

`N8N_WEBHOOK_RESPONSE_RELAY_SIZE_MAX` 设置该消息的最大大小（MiB），默认 `64`。Redis 会为传输中的响应保存多份副本，因此每个传输中的响应请在 Redis 内存中预留约 1.5 倍于此值的空间。未启用卸载时，超过上限的响应会让节点失败。

MCP Trigger 工作流从 worker 返回的工具结果也适用同样的限制。工具结果无法卸载，超限的工具结果会以指明该上限的工具错误形式到达 MCP 客户端。

### 把大型响应体卸载到存储

:::note
**自 n8n 2.34.0 起可用**
:::

在 worker 上设置 `N8N_WEBHOOK_RESPONSE_RELAY_OFFLOAD_ENABLED=true`，超过上限的响应体会存入[二进制数据存储](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/binary-data/)而不是让节点失败。此后队列消息只携带一个引用，main 实例从存储中把响应体流式传送给客户端，n8n 在交付响应后会删除已存储的响应体。

卸载需要所有实例都能读取的存储。在队列模式下，`N8N_DEFAULT_BINARY_DATA_MODE` 默认为 `database`，可以直接使用。对于大型响应，请设为 `s3` 或 `azure`：

```bash
export N8N_WEBHOOK_RESPONSE_RELAY_SIZE_MAX=64
export N8N_WEBHOOK_RESPONSE_RELAY_OFFLOAD_ENABLED=true
export N8N_DEFAULT_BINARY_DATA_MODE=s3
```

对于大型响应，n8n 推荐 `s3` 或 `azure`。两者都以流的方式传输响应体，main 实例一次只持有一个分块。配置方法参阅[外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)。在 `database` 模式下，main 实例在发送前会把整个响应体加载进内存，且响应会经过你的主数据库。在 `filesystem` 模式下，每个实例都需要挂载同一块磁盘，n8n 不推荐这样做。`default` 模式把二进制数据保存在内存中，main 实例无从读取，超过上限的响应仍会让节点失败。

n8n 只卸载响应体。响应的其余部分（响应头和状态码）仍按同一上限计算，因此仅响应头就超过上限的响应无论如何都会失败。

### 在升级期间开启卸载

只有运行 n8n 2.34.0 或更高版本的 main 和 webhook 实例才能完整处理已卸载的响应体。较旧的实例仍能把响应体流式传送给客户端，但会发送状态码 `200` 而不是响应自身的状态码，也不会删除已存储的响应体。请先升级所有 main 和 webhook 实例，然后在 worker 上设置 `N8N_WEBHOOK_RESPONSE_RELAY_OFFLOAD_ENABLED`。未设置该变量的 worker 会内联发送所有响应，超过上限的会让节点失败。

### 排查大型 Webhook 响应

| 报错                                                                                                             | 原因                                                          | 解决办法                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The response is too large to be sent back from the worker`, naming `N8N_WEBHOOK_RESPONSE_RELAY_OFFLOAD_ENABLED` | worker 上未开启卸载。                                         | 在 worker 上设置该变量，或调高 `N8N_WEBHOOK_RESPONSE_RELAY_SIZE_MAX`。                                                                                                  |
| `The response is too large for the binary-data store to hold`                                                    | `database` 模式因自身大小限制拒绝了响应体。                   | 调高 `N8N_BINARY_DATA_DATABASE_MAX_FILE_SIZE`（上限为数据库列能容纳的 1 GB），或改用 `filesystem`、`s3` 或 `azure`，它们自身不设限制。                                  |
| `The stored webhook response body could not be read`                                                             | main 实例无法读取 worker 写入的存储。                         | 让所有实例指向同一个存储。在 `filesystem` 模式下，每个实例都需要挂载同一块磁盘，n8n 不推荐这样做。                                                                       |

## 配置 worker 并发 <a id="configure-worker-concurrency"></a>

可以使用 `concurrency` 标志定义一个 worker 可以并行运行的任务数量。默认为 `10`。修改方式：

```bash
n8n worker --concurrency=5
```

## 并发与扩缩容建议 <a id="concurrency-and-scaling-recommendations"></a>

n8n 建议 worker 实例的并发值设为 5 或更高。在大量 worker 的情况下设置过低的并发值会耗尽数据库连接池，导致处理延迟和失败。

## 多 main 部署 <a id="multi-main-setup"></a>

:::note
**功能可用性**

多 main 部署在以下方案中可用：

* **自托管**：Enterprise

n8n Cloud 不提供此功能。
:::

在队列模式下，你可以运行多个 `main` 进程以实现高可用。

在单 main 部署中，`main` 进程承担两组任务：

* **常规任务**，例如运行 API、提供 UI 服务和监听 Webhook，以及
* **至多一次任务**，例如运行非 HTTP 触发器（定时器、轮询器，以及 RabbitMQ 和 IMAP 等持久连接）以及清理执行和二进制数据。

在多 main 部署中，有两类 `main` 进程：

* **follower**，运行**常规任务**，以及
* **leader**，运行**常规任务和至多一次任务两者**。

### leader 选举 <a id="leader-designation"></a>

在多 main 部署中，所有 main 实例都以对用户透明的方式处理 leader 选举。如果当前 leader 变得不可用（例如崩溃或事件循环过于繁忙），其他 follower 可以接管。如果原 leader 恢复响应，它会重新成为 follower。

### 配置多 main 部署 <a id="configuring-multi-main-setup"></a>

以多 main 部署方式部署 n8n 时，需确保：

* 所有 `main` 进程都以队列模式运行，并连接到 Postgres 和 Redis。
* 所有 `main` 和 `worker` 进程运行相同版本的 n8n。
* 所有 `main` 进程都把环境变量 `N8N_MULTI_MAIN_SETUP_ENABLED` 设为 `true`。
* 所有 `main` 进程都运行在启用了会话保持（sticky sessions）的负载均衡器之后。

如果两个或更多 n8n 部署共享同一个 Redis，请为每个部署设置不同的 [`N8N_REDIS_KEY_PREFIX`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/queue-mode/) 值。同一部署内的每个 `main` 和 `worker` 进程使用相同的值。这样能把 leader 选举和实例间消息保持在单个部署内部。在 n8n 2.3.0 之前，前缀不适用于 pub/sub 通道，因此每个部署要使用独立的 Redis。

如有需要，可以调整 leader 键选项：

| 使用配置文件                | 使用环境变量                            | 说明                                                          |
| --------------------------- | --------------------------------------- | ------------------------------------------------------------- |
| `multiMainSetup.ttl:10`     | `N8N_MULTI_MAIN_SETUP_KEY_TTL=10`       | 多 main 部署中 leader 键的存活时间（秒）。                    |
| `multiMainSetup.interval:3` | `N8N_MULTI_MAIN_SETUP_CHECK_INTERVAL=3` | 多 main 部署中 leader 检查的间隔（秒）。                      |

AWS 上的参考多 main 部署（含 worker 自动扩缩容和 Redis 高可用）请参阅[在 AWS 上高可用地扩展与运行](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/scale-and-run-at-high-availability/)。

## 相关资源

* [扩缩容](/deploy/host-n8n/configure-n8n/scaling/)
* [测量性能](/deploy/host-n8n/configure-n8n/scaling/measure-performance/)
* [控制并发](/deploy/host-n8n/configure-n8n/scaling/control-concurrency/)
* [管理执行数据](/deploy/host-n8n/configure-n8n/scaling/manage-execution-data/)
* [处理二进制数据](/deploy/host-n8n/configure-n8n/scaling/handle-binary-data/)
* [使用外部存储](/deploy/host-n8n/configure-n8n/scaling/use-external-storage/)
* [解决内存问题](/deploy/host-n8n/configure-n8n/scaling/fix-memory-issues/)

