---
title: "Databricks Trigger"
---


当 Databricks 作业运行（run）或管道更新（update）开始、成功或失败时，启动 n8n 工作流。可以配置轮询触发器，或改用 Webhook 方案。

用 Databricks Trigger 节点响应 [Databricks](https://www.databricks.com/) 中的事件，并把 Databricks 与其他应用集成。当 Databricks 作业的一次运行或 Databricks 管道的一次更新开始、成功或失败时，节点会启动工作流。

:::note
**凭据**

身份验证的设置指引参见 [Databricks 凭据](/integrations/builtin/credentials/databricks/)。此节点接受 **Databricks**（access token）和 **Databricks OAuth2 API** 凭据。
:::

## 设置触发器

1. 把 **Databricks Trigger** 节点添加到工作流。在节点选择器中搜索 `Databricks` 并打开 **Databricks** 条目。它会列出可作为触发器的作业事件，任选其一，然后在节点中设置 **Resource** 和 **Events**。
2. 把 **Authentication** 设为 **Access Token** 或 **OAuth2**，然后选择凭据。对于 **OAuth2** 凭据：服务主体（service principal）请把 **Grant Type** 设为 **Client Credentials (Service Principal)**，已登录用户请设为 **Authorization Code (User)**。参见[使用服务主体](#使用服务主体)。
3. 把 **Resource** 设为 **Job** 以监控作业的运行，或设为 **Pipeline** 以监控 Databricks 管道的更新。
4. 在 **Job** 中选择作业，或在 **Pipeline** 中选择管道。每个字段提供三种模式：
   * **From List**：从工作区中选择。输入文字可按名称过滤。管道列表还会匹配 ID。Databricks 只列出凭据身份具有 **CAN VIEW** 权限的作业。
   * **By ID**：输入 ID。作业 ID 是整数，例如 `281874479417551`；管道 ID 是 UUID，例如 `8199cd89-e2f5-4169-a6aa-656a24c8886d`。
   * **By URL**：粘贴 Databricks 中的页面 URL，例如 `https://<your-workspace>/jobs/<job-id>` 或 `https://<your-workspace>/pipelines/<pipeline-id>`。节点也接受这两种页面的 hash 形式，例如 `https://<your-workspace>/?o=<workspace-id>#job/<job-id>` 和 `https://<your-workspace>/?o=<workspace-id>#joblist/pipelines/<pipeline-id>`。
5. 选择启动工作流的 **Events**。参见[事件](#事件)。
6. 保持 **Simplify** 开启，即可得到[输出](#输出)中描述的输出格式。关闭它则获取原始 Databricks 对象。
7. 在 **Poll Times** 下选择轮询 **Mode**，设置触发器检查 Databricks 的频率。默认为 **Every Minute**。参见[触发器如何轮询](#触发器如何轮询)。
8. 选择 **Fetch Test Event** 检查设置。参见[测试触发器](#测试触发器)。
9. 发布工作流。

## 事件

每个运行或更新的每个事件都会让触发器启动一次工作流。一旦把某个运行或更新上报为已结束，触发器就不会再次上报它，例如作业运行修复（repair）之后的情况。

### Job 事件

**Resource** 为 **Job** 时可用。默认选中 **Run Failed** 和 **Run Succeeded**。

* **Run Failed**：一次运行以任何非完全成功的结果结束。包括已取消、已跳过和部分失败的运行（`SUCCESS_WITH_FAILURES`）。
* **Run Started**：触发器发现了作业的新运行。
* **Run Succeeded**：一次运行结束时所有任务都成功。终止代码为 `SUCCESS`。

如果你同时选中了 **Run Started** 和它的结束事件，那么在两次轮询之间开始并结束的运行会在同一次执行中产生两个条目（item）。这两个条目会带有相同的结束时间信息。

### Pipeline 事件

**Resource** 为 **Pipeline** 时可用。默认选中 **Update Completed** 和 **Update Failed**。

* **Update Completed**：一次更新已运行完毕。
* **Update Failed**：一次更新失败，或被 Databricks 取消。停止管道会取消正在进行的更新，因此停止操作会产生此事件。
* **Update Started**：触发器发现了管道的新更新。

:::note
**连续型管道**

连续型管道（continuous pipeline）会持续运行一次更新，直到你停止它，因此它永远不会出现 **Update Completed**。管道启动或重启时会出现 **Update Started**。更新失败或你停止管道时会出现 **Update Failed**。要获取完成信号，参见[通过作业监控管道](#通过作业监控管道)。
:::

## 输出

开启 **Simplify** 时，两种资源的每个条目都有相同的顶层键：`event`、被监控的对象（`job` 或 `pipeline`）、运行或更新、`result` 以及 `timing`。**Run Started** 和 **Update Started** 条目中没有 `result`。节点会丢弃没有值的键。

### Job 输出

| 字段                | 值 |
| ------------------- | --- |
| `event`             | `runStarted`、`runSucceeded` 或 `runFailed`。 |
| `job.id`            | 作业 ID。 |
| `run.id`            | 运行 ID。把它传给 Databricks 节点的 **Get Run** 或 **Get Run Output** 操作，示例参见 [示例：作业运行失败时发送通知](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/#example-notify-when-a-job-run-fails)。 |
| `run.name`          | 运行名称。 |
| `run.url`           | Databricks 中该运行的页面 URL。 |
| `run.trigger`       | 启动这次运行的方式，例如 `ONE_TIME`。 |
| `run.creator`       | 创建这次运行的用户或服务主体。 |
| `run.parameters`    | 这次运行的作业参数，以名称和值对的形式呈现。没有值的参数会显示其默认值。 |
| `result.state`      | 生命周期状态。运行已结束时为 `TERMINATED`。 |
| `result.code`       | 终止代码，例如 `SUCCESS`、`SUCCESS_WITH_FAILURES`、`USER_CANCELED` 或 `RUN_EXECUTION_ERROR`。被用户取消的运行为 `USER_CANCELED`。`CANCELED` 表示运行由 Databricks 取消，例如超出最大运行时长时。完整列表参见 [Databricks API 参考](https://docs.databricks.com/api/workspace/jobs/getrun)中的 `termination_details.code`。 |
| `result.type`       | 终止类型，例如 `SUCCESS` 或 `CLIENT_ERROR`。 |
| `result.message`    | 终止消息。Databricks 未提供时不存在。 |
| `timing.startedAt`  | 开始时间（UTC）。 |
| `timing.endedAt`    | 结束时间（UTC）。运行仍在进行时不存在。 |
| `timing.durationMs` | 运行时长（毫秒）。在 **Run Started** 条目上，是触发器轮询时该运行已经运行的时间。 |
| `timing.queuedMs`   | 运行在队列中等待的时间（毫秒）。 |

一个 **Run Failed** 条目如下所示：

```json
{
	"event": "runFailed",
	"job": { "id": 281874479417551 },
	"run": {
		"id": 41847992357943,
		"name": "nightly-etl",
		"url": "https://adb-example.cloud.databricks.com/?o=1234567890#job/281874479417551/run/41847992357943",
		"trigger": "ONE_TIME",
		"creator": "service-principal@example.com",
		"parameters": { "fail": "true" }
	},
	"result": {
		"state": "TERMINATED",
		"code": "RUN_EXECUTION_ERROR",
		"type": "CLIENT_ERROR",
		"message": "Task main failed with message: Workload failed, see run output for details."
	},
	"timing": {
		"startedAt": "2026-09-01T13:37:18.171Z",
		"endedAt": "2026-09-01T13:37:58.640Z",
		"durationMs": 40469,
		"queuedMs": 14111
	}
}
```

### Pipeline 输出

| 字段                | 值 |
| ------------------- | --- |
| `event`             | `updateStarted`、`updateCompleted` 或 `updateFailed`。 |
| `pipeline.id`       | 管道 ID。 |
| `pipeline.name`     | 管道名称。Databricks 事件未携带时不存在。 |
| `pipeline.url`      | Databricks 中该管道的页面 URL。 |
| `update.id`         | 更新 ID。 |
| `update.url`        | Databricks 中该更新的页面 URL。 |
| `result.state`      | `COMPLETED`、`FAILED` 或 `CANCELED`。 |
| `result.message`    | Databricks 事件的消息，例如 `Update 01ee1d is COMPLETED.`。 |
| `result.errors`     | 失败更新的异常信息。每个条目包含 `type`、`code`、`sqlState`、`message` 和 `stack`，其中 `stack` 为每一帧列出 `class`、`method`、`file` 和 `line`。事件没有异常时不存在。 |
| `timing.startedAt`  | 触发器看到的该更新第一个进行中事件的时间。触发器只看到最终事件时不存在，例如发布工作流时更新已经在运行的情况。 |
| `timing.runningAt`  | 更新进入 `RUNNING` 状态的时间。触发器未看到该事件时不存在。 |
| `timing.endedAt`    | 最终事件的时间。**Update Started** 条目上不存在。 |
| `timing.durationMs` | `endedAt` 减去 `runningAt`，单位毫秒。`runningAt` 不存在时此值也不存在。 |

一个 **Update Completed** 条目如下所示：

```json
{
	"event": "updateCompleted",
	"pipeline": {
		"id": "8199cd89-e2f5-4169-a6aa-656a24c8886d",
		"name": "orders-ingest",
		"url": "https://adb-example.cloud.databricks.com/pipelines/8199cd89-e2f5-4169-a6aa-656a24c8886d"
	},
	"update": {
		"id": "01ee1dae-da54-415a-aba8-0c8b0de503f1",
		"url": "https://adb-example.cloud.databricks.com/pipelines/8199cd89-e2f5-4169-a6aa-656a24c8886d/updates/01ee1dae-da54-415a-aba8-0c8b0de503f1"
	},
	"result": {
		"state": "COMPLETED",
		"message": "Update 01ee1d is COMPLETED."
	},
	"timing": {
		"startedAt": "2026-09-01T14:20:31.066Z",
		"runningAt": "2026-09-01T14:20:31.066Z",
		"endedAt": "2026-09-01T14:20:35.738Z",
		"durationMs": 4672
	}
}
```

### 原始输出

关闭 **Simplify** 时，每个条目就是 Databricks 返回的对象，外加 `event` 键。对作业而言，这是 Jobs API 列出的运行；对管道而言，这是 Pipelines API 列出的 `update_progress` 事件。可查阅 Databricks API 参考中的 [list runs](https://docs.databricks.com/api/jobs/v2/list-runs) 和 [list pipeline events](https://docs.databricks.com/api/pipelines/v2/events)。

## 触发器如何轮询

节点按 **Poll Times** 中设置的计划检查 Databricks。事件发生后，最多经过一个轮询间隔才会到达工作流。如果这样太慢，参见[用 Webhook 在数秒内获取事件](#用-webhook-在数秒内获取事件)。

* 第一次发布工作流时，触发器从那一刻开始。对作业而言，它不会上报更早开始的运行。对管道而言，发布时已经在运行的更新，其结束事件仍会被上报，但不含 `timing.startedAt`、`timing.runningAt` 或 `timing.durationMs`。
* 取消发布后再次发布时，触发器会从上次停止的地方继续，并上报工作流处于未发布状态期间发生的事情。更改作业或管道，或切换 **Resource** 后，它会从那一刻重新开始。
* 对 Databricks 延迟列出的运行或更新，触发器仍会上报，且只上报一次。无论运行耗时多久，触发器都会在运行结束时上报。
* 如果某个作业在两次轮询之间启动了超过 1,000 次运行，触发器只上报最近的 1,000 次，并向 n8n 日志写入一条警告。
* 每次轮询至少向 Databricks 发出一个请求，因此对每个触发节点来说，**Every Minute** 意味着每天至少 1,440 个请求。没有发现任何内容的轮询不会创建执行。对一天只运行几次的作业，**Every X** 设为 10 或 15 分钟就够了。管道轮询会读取其时间窗口内的每个事件，而不仅是更新事件，因此繁忙的管道每次轮询的开销比作业大。

## 测试触发器

选择 **Fetch Test Event** 可以手动运行一次触发器。对作业而言，节点读取最新的 25 次运行。每次运行产生一个条目：运行中为 **Run Started**，已结束则为其最终事件。对管道而言，节点读取最新的 100 个事件并返回其中的更新事件。一次更新可能同时返回其开始和结束。节点按从旧到新的顺序列出条目，只保留 **Events** 选中的事件。没有匹配的运行或更新时，测试不会返回任何内容，例如只选中 **Run Started** 而当前没有运行在进行的情况。测试不会影响已发布工作流之后的上报内容。

## 使用服务主体

只要工作流保持已发布状态，触发器就会无人值守地持续运行，因此请使用属于服务主体的凭据。也就是 **Grant Type** 设为 **Client Credentials (Service Principal)** 的 **OAuth2** 凭据。绑定到个人的凭据，在该人员离开或撤销授权后就会失效。设置步骤参见 [Using OAuth2 (service principal)](/integrations/builtin/credentials/databricks/#using-oauth2-service-principal)。请留意密钥（secret）的到期时间。密钥失效后触发器会停止运行。

### 授予 CAN VIEW

凭据的身份需要对你监控的每个作业或管道拥有 **CAN VIEW** 权限。这是两者的最低权限级别。要在作业上授予该权限，在 Databricks 中打开该作业，在 **Job details** 窗格中选择 **Edit permissions**。选择用户或服务主体，把权限设为 **Can View**，然后选择 **Add** 和 **Save**。对管道，则在管道的权限设置中授予。可参考 Databricks 关于 [job permissions](https://docs.databricks.com/aws/en/jobs/privileges) 和 [pipeline access control list](https://docs.databricks.com/aws/en/security/auth/access-control/#lakeflow-pipelines-acls) 的文档。[所需的 Databricks 权限](/integrations/builtin/credentials/databricks/#required-databricks-privileges)表列出了凭据所需的其他权限。

## 用 Webhook 在数秒内获取事件

触发器使用轮询，因此事件发生后最多经过一个轮询间隔才会到达工作流。如果你需要在数秒内拿到作业事件，可以让 Databricks 改为把它推送到 [Webhook](/integrations/builtin/core-nodes/n8n-nodes-base-webhook/) 节点。Databricks 的作业通知可以在运行开始、成功或失败时调用 Webhook。管道无法发送 Webhook。参见[通过作业监控管道](#通过作业监控管道)。

开始之前：

* 通知目标（notification destination）必须由 Databricks 工作区管理员创建。Databricks 不对负载（payload）签名，因此 Webhook 节点上的 Basic Auth 用户名和密码是唯一的校验手段。
* 负载只包含 ID，因此工作流需要用 Databricks 节点读取这次运行。
* Databricks 文档未说明有重试机制，因此请保留一个 Databricks Trigger 节点，作为漏收事件的回退方案。
* Databricks 不保证调用的顺序。`jobs.on_success` 调用可能先于同一次运行的 `jobs.on_start` 调用到达，而且添加目标后的第一次运行可能跳过 `jobs.on_start`。请基于 `$json.body.event_type` 分支，不要基于调用到达的顺序。
* Databricks 必须能通过 HTTPS 访问你的 n8n 实例。对防火墙后面的自托管实例，请放行[通知目标](https://docs.databricks.com/aws/en/admin/workspace-settings/notification-destinations)页面中 **Networking requirements** 下列出的 Databricks 出站 IP 段。

设置步骤：

1. 在 n8n 中添加一个 **Webhook** 节点。把 **HTTP Method** 设为 **POST**。把 **Authentication** 设为 **Basic Auth**，创建一个含 **User** 和 **Password** 的 **Basic Auth** 凭据。**Respond** 保持 **Immediately**。复制 **Production URL**。
2. 在 Webhook 节点后添加一个 **Databricks** 节点。把 **Resource** 设为 **Job**、**Operation** 设为 **Get Run**。把 **Run** 设为 **By ID**，输入表达式 `{{ $json.body.run.run_id }}`。节点会返回完整的运行信息，包含 `run_state`、`run_result` 和 `run_error_message`。参见 [Get Run](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/#get-run)。
3. 发布工作流。
4. 在 Databricks 中，由工作区管理员创建通知目标。在顶栏选择你的用户名，然后选择 **Settings**。在 **Workspace admin** 部分，打开 **Notifications** 标签页并选择 **Manage**。选择 **Add destination**，选择 **Webhook**，输入生产 URL，再输入第 1 步中的 **User** 和 **Password**。选择 **Create**。参见 [Manage notification destinations](https://docs.databricks.com/aws/en/admin/workspace-settings/notification-destinations)。
5. 在作业中，打开 **Job details** 窗格，在 **Job notifications** 下选择 **Edit notifications**。选择 **Add notification**，在 **Destination** 中选择刚创建的目标，然后勾选 **Start**、**Success** 或 **Failure**。选择 **Save**。参见 [Add notifications on a job](https://docs.databricks.com/aws/en/jobs/notifications)。

之后，Databricks 会为每个事件发送一个 POST 请求。请求体在 `$json.body` 中：

```json
{
	"event_type": "jobs.on_failure",
	"workspace_id": 1234567890,
	"run": { "run_id": 41847992357943 },
	"job": { "job_id": 281874479417551, "name": "nightly-etl" }
}
```

`event_type` 的取值为 `jobs.on_start`、`jobs.on_success`、`jobs.on_failure` 或 `jobs.on_duration_warning_threshold_exceeded`。在 Databricks 中只勾选你需要的复选框，或者用 [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 节点基于 `$json.body.event_type` 分支。每个事件类型，一个作业最多可以通知三个目标。

## 通过作业监控管道

**Pipeline** 资源会监控 Databricks 管道的每一次更新，无论它是谁启动的。以下三种情况请改为监控作业。

### 管道作为作业中的任务运行

如果你关心的是作业整体，例如管道任务之后还有其他任务，就监控作业。作业只看到它自己启动的更新。如果你需要失败更新的异常和堆栈信息（`result.errors`），就监控管道。

### 管道是连续型的

连续型管道永远不会产生 **Update Completed**。要获得完成信号，可以从一个带管道任务的触发式作业中运行它。作业把管道作为一次会完成的更新来运行，因此作业上的 **Run Succeeded** 和管道上的 **Update Completed** 都会出现。这样，管道只在作业运行时处理数据，而不是持续处理。

### 你需要在数秒内拿到事件

作业可以发送 Webhook，管道不能。带管道任务的作业可以为管道提供[用 Webhook 在数秒内获取事件](#用-webhook-在数秒内获取事件)中的方案。

更多信息参见 [Pipeline task for jobs](https://docs.databricks.com/aws/en/jobs/tasks/pipeline) 和 [Triggered vs. continuous pipeline mode](https://docs.databricks.com/aws/en/ldp/concepts/pipeline-mode)。

## 常见问题

### 触发器没有启动工作流

* 第一次发布工作流时，触发器从那一刻开始，不会重放更早的运行。启动一次新的运行或更新来测试。
* 打开 **Executions** 列表。失败的轮询会显示在那里，并带有 Databricks 错误。
* 对作业而言，缺少 **CAN VIEW** 权限不会报错。触发器照常轮询且不失败，但永远不会触发。参见[权限错误](#权限错误)。
* 检查 **Events** 选择。**Run Started** 和 **Update Started** 默认未选中。
* 连续型管道永远不会产生 **Update Completed**。参见[通过作业监控管道](#通过作业监控管道)。
* 仍在进行的运行只会产生 **Run Started**。等 Databricks 上报它结束后，最终事件才会出现。
* 凭据已过期。服务主体密钥最长有效 730 天，用户登录连接会在其刷新令牌（refresh token）过期后失效。参见 [OAuth secrets expire](/integrations/builtin/credentials/databricks/#create-a-service-principal-and-oauth-secret) 和 [Configure token lifetimes](/integrations/builtin/credentials/databricks/#configure-token-lifetimes)。

### 作业或管道不在列表中

Databricks 只列出凭据身份具有 **CAN VIEW** 权限的作业。搜索最多扫描工作区的前 1,000 个作业或管道。请改用 **By ID** 或 **By URL**，或先授予 **CAN VIEW**。

### 权限错误

凭据身份缺少 **CAN VIEW** 时，Databricks 会以 `PERMISSION_DENIED` 拒绝请求。n8n 会把 Databricks 的消息显示为错误，并在描述中附加以下提示之一：

```
Grant Can View on the job to the user or service principal of the credential, then retry.
```

```
Grant Can View on the pipeline to the user or service principal of the credential, then retry.
```

选择 **Fetch Test Event** 时，你会在节点中看到该错误。在已发布的工作流中，每次失败的轮询都会在 **Executions** 列表中显示为一次失败的执行。参见[授予 CAN VIEW](#授予-can-view)。

对作业而言，当身份缺少 **CAN VIEW** 时，Databricks 会用空结果回答运行列表请求，而不是返回 `PERMISSION_DENIED`。此时 **Fetch Test Event** 不会返回任何内容，已发布的触发器轮询也不报错、永不触发。唯一可见的迹象是 **From List** 选择器里找不到该作业。先在作业上授予 **CAN VIEW**，再重新选择 **Fetch Test Event**。触发器会在下一次轮询时上报授予前五分钟内发生的运行。

### 作业或管道 ID 无效

节点会在调用 Databricks 之前检查 ID：

* `Job ID must be a whole number`：使用 Databricks 中作业 URL 显示的数字 ID。
* `Job ID is too large to send exactly`：大于 `9007199254740991` 的 ID 在 JavaScript 中会丢失精度，因此节点无法监控这个作业。
* `Pipeline ID must be a UUID`：使用 Databricks 中管道 URL 显示的 ID，例如 `8199cd89-e2f5-4169-a6aa-656a24c8886d`。

### 意外响应

当凭据中的 **Host** 不是 Databricks 工作区 URL 时，n8n 会显示 `Databricks did not return a JSON list of job runs` 或 `Databricks did not return a JSON list of pipeline events`。请检查 **Host** 并重试。

## 相关资源

* [Databricks 节点](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)
* [Databricks 凭据](/integrations/builtin/credentials/databricks/)
* [Jobs API: list runs](https://docs.databricks.com/api/jobs/v2/list-runs)
* [Pipelines API: list pipeline events](https://docs.databricks.com/api/pipelines/v2/events)
* [Databricks access control lists](https://docs.databricks.com/aws/en/security/auth/access-control/)
