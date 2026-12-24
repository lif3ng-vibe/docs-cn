---
title: "速率限制"
description: "了解 n8n 公共 API 的速率限制，以及如何处理 429 响应。"
---


了解 n8n 公共 API 的速率限制，以及如何处理 429 响应。

n8n 可以限制每个 API 密钥发出的公共 API 请求数量。超过限制的请求会收到 `429 Too Many Requests` 响应。阅读速率限制响应头，在达到限制前放慢速度；重试之前先等待 `Retry-After` 中指定的时间。

:::note
**功能可用性**

以下环境支持 n8n API 的速率限制：

* **n8n Cloud**：所有套餐
* **自托管**：所有版本（edition）

n8n API 的速率限制自 n8n 2.47.0 起可用，默认关闭。由实例所有者或管理员开启。
:::

## n8n 如何统计请求

n8n 按 API 密钥统计请求。同一用户的两个 API 密钥分别计数。

n8n 只统计在 `/api/v1` 上使用 API 密钥的请求。来自 n8n 编辑器的请求不计入。

n8n 将每个请求归入两种类型之一：

| 类型 | 方法                               |
| ---- | -------------------------------- |
| 读   | `GET`                            |
| 写   | `POST`、`PUT`、`PATCH`、`DELETE` |

读和写有各自独立的限制。写请求不计入读限制。

## 两个限制

每个请求同时计入两个限制：

* **所有端点**：该 API 密钥在所有端点上共用一个计数。
* **每个端点**：该 API 密钥在每个端点上有单独的计数。一个端点指一种方法和一个路径。例如，`GET /api/v1/workflows/{workflowId}` 对所有工作流 ID 来说是同一个端点。

当接受某个请求会超出任一限制时，n8n 会拒绝该请求。每个限制都有一个以秒为单位的窗口，窗口结束后重新开始计数。

| 限制                   | 默认值  | 窗口       |
| -------------------- | ---- | -------- |
| 读，所有端点             | 1,200 | 60 秒     |
| 写，所有端点             | 600   | 60 秒     |
| 读，每个端点             | 1,000 | 60 秒     |
| 写，每个端点             | 500   | 60 秒     |

要开启这些限制或修改数值，参阅[开启速率限制](#开启速率限制)。

## 速率限制响应头

成功的响应包含以下请求头：

| 请求头                    | 含义                                                     |
| ----------------------- | ------------------------------------------------------ |
| `X-RateLimit-Limit`     | 该限制在一个窗口内允许的请求数。                             |
| `X-RateLimit-Remaining` | 当前窗口内剩余的请求数。                                 |
| `X-RateLimit-Reset`     | 窗口结束的时间，以秒为单位的 Unix 时间戳。                    |

每个请求同时计入两个限制。响应头显示剩余请求数更少的那个限制。

当速率限制关闭、或请求未使用 API 密钥时，这些响应头不会出现。

## 达到限制时

超过限制的请求会收到类似这样的响应：

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 18
X-RateLimit-Limit: 600
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1793122230

{
	"message": "Too many requests"
}
```

`Retry-After` 是需要等待的秒数。如果请求同时超出两个限制，`Retry-After` 会等待其中更晚结束的那个。

被拒绝的请求不计入任何限制。n8n 不会运行它。

## 处理 429 响应

要让请求保持在限制之内并在达到限制后恢复：

1. **等待 `Retry-After`**。在这段秒数过去之前不要再次发送请求。过早重试会再次收到 `429`。
2. **加入少量随机延迟**。如果多个客户端在同一时间等待，它们会同时重试。为每次重试加入最多 5 秒的随机延迟。
3. **关注 `X-RateLimit-Remaining`**。当它接近 0 时，放缓速度，直到 `X-RateLimit-Reset` 所示的时间。
4. **分散大型任务**。不要在同一时刻发送大量请求，而是在窗口内以稳定速率发送。

### 从 n8n 工作流中调用

n8n 工作流可以调用自己实例的 n8n API，例如使用 **n8n** 节点或 **HTTP Request** 节点。节点会为每个条目运行一次，因此 1,000 个条目的列表会一次性发送约 1,000 个请求。这些节点不会等待 `Retry-After`，收到 `429` 时节点会失败。

要让请求保持在限制之内，请为节点添加 **Batching**（批处理）。在 **n8n** 节点中，它位于 **Request Options** 下；在 **HTTP Request** 节点中，它位于 **Options** 下。然后设置 **Items per Batch** 和 **Batch Interval (ms)**。例如，每秒 5 个条目每分钟发送 300 个请求，低于所有默认限制。

**Retry On Fail** 解决不了 `429`：它在两次尝试之间最多等待 5 秒，往往还在同一个窗口内，而且它会为每个条目重新运行节点。

如果第一个请求已经成功，重试的 POST 可能创建重复资源。发送 `Idempotency-Key` 请求头可以让重试变得安全。参阅 [API 幂等性](/connect/n8n-api/idempotency/)。

## 开启速率限制

实例所有者或管理员可以通过三种方式开启和修改限制：

* 在 n8n 设置中
* 通过 n8n 公共 API
* 在自托管实例上使用环境变量

在设置或通过 API 所做的更改会立即生效，无需重启 n8n。

在设置或通过 API 开启、关闭速率限制，或修改某个限制或窗口时，n8n 会向订阅了它的每个日志流目标发送一条审计事件。参阅[公共 API 速率限制事件](/administer/observe-and-log/stream-logs-to-external-systems/#public-api-rate-limit-events)。

### 在 n8n 设置中

1. 前往 **实例设置** > **策略**。
2. 在 **公共 API 限制** 下，开启 **启用 API 密钥速率限制**。
3. 为 **所有端点** 和 **单个端点** 设置限制和窗口。每个字段初始为默认值。
4. 选择 **启用限制**。

之后要修改数值，选择 **启用 API 密钥速率限制** 旁的编辑图标，修改字段后选择 **保存更改**。在对话框中：

* 清空某个限制字段即可移除该限制，字段会显示 **无限制**。
* 选择某一行旁边的 **重置为默认值** 可以恢复该行的默认值。选择 **全部重置** 可重置所有行。

至少要有一个限制设了值，才能开启速率限制。

要关闭速率限制，关闭 **启用 API 密钥速率限制** 即可。

### 通过 n8n 公共 API

使用以下端点。API 密钥需要 `securitySettings:manage` 权限范围。

| 端点                                | 作用                                  |
| --------------------------------- | ----------------------------------- |
| `GET /api/v1/settings/rate-limits` | 返回当前设置。                            |
| `PUT /api/v1/settings/rate-limits` | 替换设置。发送所有字段。                       |

例如，用默认值开启限制：

```shell
curl -X PUT 'https://<your-instance>/api/v1/settings/rate-limits' \
  -H "X-N8N-API-KEY: <your-api-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "enabled": true,
    "globalReadLimit": 1200,
    "globalReadWindowSeconds": 60,
    "globalWriteLimit": 600,
    "globalWriteWindowSeconds": 60,
    "endpointReadLimit": 1000,
    "endpointReadWindowSeconds": 60,
    "endpointWriteLimit": 500,
    "endpointWriteWindowSeconds": 60
  }'
```

将某个限制设为 `0` 表示不限制。当 `enabled` 为 `true` 时，至少一个限制必须大于 `0`。你可以把 `GET` 响应原样作为 `PUT` 请求体发回。

这些请求使用 API 密钥，因此同样会计入限制。完整 schema 参阅[端点参考](/connect/n8n-api/api-reference/)。

### 通过环境变量

在自托管实例上，你可以用环境变量设置这些值。将 `N8N_PUBLIC_API_RATE_LIMIT_ENABLED` 设为 `true`，然后重启 n8n。

要修改某个限制或其窗口，设置对应的环境变量：

| 限制                   | 限制变量                                             | 窗口变量                                                      |
| -------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| 读，所有端点               | `N8N_PUBLIC_API_RATE_LIMIT_GLOBAL_READ_LIMIT`    | `N8N_PUBLIC_API_RATE_LIMIT_GLOBAL_READ_WINDOW_SECONDS`    |
| 写，所有端点               | `N8N_PUBLIC_API_RATE_LIMIT_GLOBAL_WRITE_LIMIT`   | `N8N_PUBLIC_API_RATE_LIMIT_GLOBAL_WRITE_WINDOW_SECONDS`   |
| 读，每个端点               | `N8N_PUBLIC_API_RATE_LIMIT_ENDPOINT_READ_LIMIT`  | `N8N_PUBLIC_API_RATE_LIMIT_ENDPOINT_READ_WINDOW_SECONDS`  |
| 写，每个端点               | `N8N_PUBLIC_API_RATE_LIMIT_ENDPOINT_WRITE_LIMIT` | `N8N_PUBLIC_API_RATE_LIMIT_ENDPOINT_WRITE_WINDOW_SECONDS` |

将某个限制设为 `0` 可关闭该限制。窗口必须不小于 1 秒。

例如，允许所有端点每分钟共 300 次写入：

```shell
N8N_PUBLIC_API_RATE_LIMIT_ENABLED=true
N8N_PUBLIC_API_RATE_LIMIT_GLOBAL_WRITE_LIMIT=300
```

环境变量会覆盖设置中的值。你无法在设置页面或通过 API 修改该字段：

* 设置页面会将该字段显示为锁定状态。
* `GET` 响应会在 `envManagedFields` 中列出该字段。
* 修改该字段的 `PUT` 会收到 `409 Conflict` 响应；发送当前值的 `PUT` 则会成功。

要修改被锁定的字段，请修改环境变量并重启 n8n。

完整列表参阅[部署环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/)。

### 多主实例（multi-main）部署

在多主实例部署中，所有主实例通过 Redis 共享每个 API 密钥的同一个计数。某个 API 密钥在一台主实例上达到限制后，在窗口结束前会从所有主实例收到 `429`。在设置或通过 API 所做的更改会应用于每台主实例。

## 相关资源

* [n8n API](/connect/n8n-api/)
* [身份验证](/connect/n8n-api/authentication/)
* [分页](/connect/n8n-api/pagination/)
* [幂等性](/connect/n8n-api/idempotency/)
* [执行限制与用量](/connect/n8n-api/execution-limits/)
* [使用 API 演练场](/connect/n8n-api/use-an-api-playground/)
* [端点参考](/connect/n8n-api/api-reference/)
