---
title: "将日志流式输出到外部系统"
description: "把 n8n 的事件流式发送到你的日志工具。"
---


把 n8n 的事件流式发送到你的日志工具。

:::note
**功能可用性**

日志流（Log Streaming）可用于：

* **n8n Cloud**：企业版
* **自托管**：企业版
  :::

日志流允许你把 n8n 的事件发送到你自己的日志工具，从而在你自己的告警与日志流程中管理 n8n 的监控。

## 设置日志流 <a id="set-up-log-streaming"></a>

要使用日志流，你需要添加一个流式输出目的地（destination）。

1. 前往 **Instance settings**（实例设置）> **Log streaming**（日志流）。
2. 选择 **Add new destination**。
3. 选择你的目的地类型。n8n 会打开 **New Event Destination** 弹窗。
4. 在 **New Event Destination** 弹窗中，填写你事件目的地的配置信息。具体内容取决于你使用的目的地类型。
5. 选择 **Events** 来挑选要流式输出的事件。
6. 选择 **Save**。

:::note
**自托管用户**

如果你自托管 n8n，可以使用[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/#log-streaming)配置额外的日志流行为。你还可以用环境变量管理目的地，参见 [使用环境变量配置日志流目的地](#configure-using-environment-variables)。
:::

## 每进程事件日志文件 <a id="per-process-event-log-files"></a>

n8n 在把每个事件转发给流式目的地之前，会先把它持久化到本地日志文件。该文件在重启后仍然存在，让 n8n 能够重新发出尚未成功送达的事件。

默认情况下，n8n 会把事件日志写到 `<n8n-user-folder>/n8nEventLog.log`，worker 和 webhook 处理进程会带 `-worker` 或 `-webhook-processor` 后缀。当单个 n8n 进程独占该文件时，这个默认行为符合预期。

:::caution
**共享的可写文件系统**

如果多个 n8n 进程共享同一个可写卷，例如[队列模式](/deploy/host-n8n/configure-n8n/scaling/enable-queue-mode/)的 worker 使用 NFS 或 EFS 上的共享持久卷，它们就绝不能写同一个事件日志文件。多个进程并发追加可能导致文件交错或损坏，进而造成恢复失败和事件丢失。
:::

为避免这种情况，请在每个进程上把 [`N8N_EVENTBUS_LOGWRITER_LOGFULLPATH`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/#log-streaming) 设置为一个以 `.log` 结尾的、独一无二的绝对路径。n8n 会原样使用你配置的路径，不再追加进程类型后缀，因此跨进程的唯一性由你的编排系统负责。

配套变量 [`N8N_EVENTBUS_LOGWRITER_MAXTOTALMESSAGESPERFILE`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/#log-streaming) 限制了恢复时 n8n 从单个事件日志文件解析的行数上限，防止损坏的文件耗尽进程内存。

注意事项：

* 未设置 `N8N_EVENTBUS_LOGWRITER_LOGFULLPATH` 时，默认行为不变。
* 设置该变量后，n8n 不会自动给路径加后缀。每个进程必须获得自己的值。
* 如果上一次部署留下了共享的 `n8nEventLog-worker.log` 文件，请在启用此选项前手动把它隔离。n8n 不会自动删除遗留文件。

## 事件 <a id="events"></a>

以下是可用的事件。你可以在 **Instance settings** > **Log streaming** > **Events** 中选择要流式输出的事件。

* Workflow
  * Started
  * Success
  * Failed
  * Cancelled
* Node executions
  * Started
  * Finished
* Audit
  * User login success
  * User login failed
  * User login email conflict
  * User signed up
  * User updated
  * User deleted
  * User invited
  * User invitation accepted
  * User re-invited
  * User email failed
  * User reset requested
  * User reset
  * User credentials created
  * User credentials shared
  * User credentials updated
  * User credentials deleted
  * User API created
  * User API deleted
  * User MFA enabled
  * User MFA disabled
  * User execution deleted
  * Execution data revealed
  * Execution data reveal failed
  * Package installed
  * Package updated
  * Package deleted
  * n8n package import success
  * n8n package export success
  * n8n package export failed
  * n8n package import failed
  * Workflow created
  * Workflow deleted
  * Workflow updated
  * Workflow archived
  * Workflow unarchived
  * Workflow activated
  * Workflow deactivated
  * Workflow version updated
  * Workflow executed
  * Workflow waiting
  * Workflow resumed
  * Variable created
  * Variable updated
  * Variable deleted
  * External secrets provider settings saved
  * External secrets provider reloaded
  * External secrets connection created
  * External secrets connection updated
  * External secrets connection deleted
  * External secrets connection tested
  * External secrets connection reloaded
  * Environments provider created
  * Environments provider updated
  * Environments provider deleted
  * Environment created
  * Environment updated
  * Environment deleted
  * Personal publishing restricted enabled
  * Personal publishing restricted disabled
  * Personal sharing restricted enabled
  * Personal sharing restricted disabled
  * 2FA enforcement enabled
  * 2FA enforcement disabled
  * **Public API rate limit enabled**
  * **Public API rate limit disabled**
  * **Public API rate limit updated**
  * **Policy decision blocked**
  * Token exchange succeeded
  * Token exchange failed
  * Token exchange embed login
  * Token exchange embed login failed
  * Token exchange identity linked
  * Token exchange user provisioned
  * Token exchange role updated
  * Role mapping roles resolved
  * Role mapping rule created
  * Role mapping rule updated
  * Role mapping rule deleted
  * Role mapping rules bulk deleted
  * MCP OAuth completed
  * MCP tool called
  * MCP access updated
* Worker
  * Started
  * Stopped
* AI node logs
  * Memory get messages
  * Memory added message
  * Output parser parsed
  * Retriever get relevant documents
  * Embeddings embedded document
  * Embeddings embedded query
  * Document processed
  * Text splitter split
  * Tool called
  * Vector store searched
  * LLM generated
  * LLM error
  * Vector store populated
  * Vector store updated
* Runner
  * Task requested
  * Response received
* Queue
  * Job enqueued
  * Job dequeued
  * Job completed
  * Job failed
  * Job stalled

有两组审计事件都提到了包（package），但它们互不相关。**Package installed**、**Package updated** 和 **Package deleted** 指的是实例上安装的[社区节点](/integrations/community-nodes/installation-and-management/)。**n8n package** 系列事件指的是 [n8n 包](/build/manage-workflows/n8n-packages/)，也就是用于在工作流跨实例迁移时使用的可移植归档。

### 工作流事件

四个 **Workflow** 事件覆盖单次工作流执行的生命周期。

| 事件名称                 | 触发时机                                         |
| ------------------------ | ------------------------------------------------- |
| `n8n.workflow.started`   | 一次工作流执行开始。                      |
| `n8n.workflow.success`   | 一次工作流执行无错误地结束。   |
| `n8n.workflow.failed`    | 一次工作流执行以错误告终。      |
| `n8n.workflow.cancelled` | 有人或某种机制取消了正在运行的执行。 |

要流式输出全部四个事件，把你的目的地订阅到 `n8n.workflow`。在 **Instance settings** > **Log streaming** > **Events** 中，它们出现在 **Workflow** 分组里。

每个事件都携带 `executionId`、`workflowId` 和 `workflowName`。

`n8n.workflow.started`、`n8n.workflow.success` 和 `n8n.workflow.failed` 还携带：

| 字段                       | 说明                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `userId`                   | 拥有该执行的用户。当 n8n 自己启动执行（例如来自定时触发器）时不存在。 |
| `mode`                     | 执行模式，例如 `trigger`、`manual`、`webhook` 或 `retry`。                                             |
| `isManual`                 | 当有人从编辑器手动启动执行时为 `true`。                                                      |
| `projectId`, `projectName` | 工作流所属的项目（如果它属于某个项目）。                                                            |

`n8n.workflow.success` 和 `n8n.workflow.failed` 还携带一个 `success` 布尔值：成功事件为 `true`，失败事件为 `false`。

`n8n.workflow.failed` 额外携带：

| 字段               | 说明                                                      |
| ------------------ | ---------------------------------------------------------------- |
| `lastNodeExecuted` | 执行失败时正在运行的节点的名称。 |
| `errorNodeType`    | 该节点的类型，例如 `n8n-nodes-base.httpRequest`。      |
| `errorMessage`     | 错误信息，字符串形式。                                  |

`n8n.workflow.cancelled` 额外携带 `reason`，一个说明执行为何被取消的字符串。

### 提供方与环境事件

这六个审计事件记录 [Environments](/administer/environments/)（环境）功能中提供方（provider）与环境层面的成功变更。提供方存储 n8n 连接 Git 托管平台所用的凭据。环境使用提供方和仓库来定义 n8n 把工作流发送到哪里、从哪里获取工作流。

| 事件名称                                   | 触发时机                      |
| ------------------------------------------ | ------------------------------ |
| `n8n.audit.promotions.provider.created`    | 用户创建提供方。     |
| `n8n.audit.promotions.provider.updated`    | 用户更新提供方。     |
| `n8n.audit.promotions.provider.deleted`    | 用户删除提供方。     |
| `n8n.audit.promotions.environment.created` | 用户创建环境。 |
| `n8n.audit.promotions.environment.updated` | 用户更新环境。 |
| `n8n.audit.promotions.environment.deleted` | 用户删除环境。 |

要流式输出全部六个事件，把你的目的地订阅到 `n8n.audit.promotions`。在 **Instance settings** > **Log streaming** > **Events** 中，它们出现在 **Audit** 分组里。

### Public API 速率限制事件

:::note
**功能可用性**

enabled 和 disabled 事件自 n8n 2.47.0 起可用。updated 事件自 n8n 2.49.0 起可用。
:::

这些审计事件记录实例所有者或管理员开启或关闭 [API 速率限制](/connect/n8n-api/rate-limits/)，或更改限制值或时间窗口的时刻。这些更改可以来自 **Instance settings** > **Policies**，也可以来自 n8n public API。

| 事件名称                                   | 触发时机                                                                                                                                             |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `n8n.audit.public-api-rate-limit.enabled`  | 实例所有者或管理员开启速率限制。携带操作用户。                                                                           |
| `n8n.audit.public-api-rate-limit.disabled` | 实例所有者或管理员关闭速率限制。携带操作用户。                                                                          |
| `n8n.audit.public-api-rate-limit.updated`  | 实例所有者或管理员至少更改了一个限制值或时间窗口。携带操作用户，以及只包含变更项的 `before` 和 `after`。 |

例如，把所有端点的读取限制从 1,200 改为 100，会携带 `"before": { "globalReadLimit": 1200 }` 和 `"after": { "globalReadLimit": 100 }`。一次既开启速率限制又更改了某个限制值的保存会发送两个事件：`enabled` 和 `updated`。

以下情况 n8n 不会发送事件：

* 由环境变量开启速率限制或设置了某个值。
* 保存时没有任何变化。
* n8n 以 `429` 响应拒绝了某个请求。

要流式输出全部三个事件，把你的目的地订阅到 `n8n.audit.public-api-rate-limit`。在 **Instance settings** > **Log streaming** > **Events** 中，它们出现在 **Audit** 分组里。

### 策略事件

`n8n.audit.policy.decision.blocked` 事件记录策略阻止了某个操作、或策略检查未能给出答复的时刻。它覆盖由策略强制的功能，例如[节点类型策略](/administer/policies-and-limits/control-node-availability/)和[工作流执行限制](/administer/policies-and-limits/limit-workflow-executions/)。

要流式输出此事件，把你的目的地订阅到 `n8n.audit.policy.decision.blocked`（或 `n8n.audit`）。在 **Instance settings** > **Log streaming** > **Events** 中，它以 **Policy decision blocked** 出现在 **Audit** 分组里。

`n8n.audit.policy.decision.blocked` 携带以下字段：

| 字段                             | 说明                                                                                                                                                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `point`                          | n8n 评估策略的强制点（enforcement point），例如 `executionAdmission`、`workflowSave`、`workflowPublish`、`workflowStart`、`workflowTransfer`、`credentialSave`、`credentialTransfer`、`credentialDecrypt` 或 `contentImport`。                         |
| `outcome`                        | 策略拒绝该操作时为 `violation`；检查未能给出答复时为 `checkFailure`。                                                                                                                                                                           |
| `actorType`                      | 由已认证用户触发该操作时为 `user`；自动化或后台操作为 `system`。                                                                                                                                                                 |
| `userId`                         | 当 `actorType` 为 `user` 时是操作用户的 ID；当 `actorType` 为 `system` 时为 `null`。                                                                                                                                                                                 |
| `systemReason`                   | 当 `actorType` 为 `system` 时存在。说明触发来源，例如 `execution`、`activation`、`publication`、`cli-import` 或 `integration`。                                                                                                                               |
| `workflowId`, `workflowName`     | 受该决定影响的工作流（如适用）。如果 n8n 阻止了新建工作流，`workflowId` 为 `null`。                                                                                                                                                   |
| `credentialId`, `credentialType` | 受该决定影响的凭据（如适用）。如果 n8n 阻止了新建凭据，`credentialId` 为 `null`。                                                                                                                                             |
| `projectId`, `projectType`       | 与被阻止操作关联的项目（如适用）。                                                                                                                                                                                                         |
| `executionId`                    | 当 n8n 阻止一个已有执行 ID 的执行时存在。在 `executionAdmission` 拒绝中不存在，因为它发生在 n8n 创建执行记录之前。                                                                                                     |
| `violations`                     | 策略违规数组。每个条目携带 `checkId`、`kind`、`subject`、`subjectType`、`scope` 和 `matchedRuleId`，未用到的字段为 `null`。例如，一次执行限制拒绝的 `kind` 为 `"executionLimit"`，`scope` 为 `"project"` 或 `"instance"`。 |
| `checkIds`                       | 在此强制点征询过的策略检查列表。                                                                                                                                                                                                               |
| `durationMs`                     | 策略评估总耗时（毫秒）。                                                                                                                                                                                                                            |
| `policyVersions`                 | 被评估策略的版本（如适用）。                                                                                                                                                                                                                     |
| `correlationIds`                 | 当 `outcome` 为 `checkFailure` 时存在，用于把该事件关联到服务器错误日志。                                                                                                                                                                                         |

当策略阻止解密某个日志流目的地自身的凭据时，n8n 不会发送此事件，以避免递归式的投递失败。n8n 仍会把这类阻止记录到服务器日志中。

在目的地上设置 `anonymizeAuditMessages` 会遮蔽操作用户的邮箱和姓名。`userId` 和各策略字段保持原样，因此你仍然可以对被阻止的决定进行过滤和告警。

### MCP 事件

:::note
**功能可用性**

MCP 审计事件自 n8n 2.34.0 起可用。
:::

三个 **MCP** 审计事件针对实例级 MCP 服务器，你在 **Instance settings** > **Instance-level MCP** 中开启它。它们不覆盖使用 **MCP Server Trigger** 节点的工作流。两者的区别参见 [连接 n8n MCP 服务器](/connect/connect-to-n8n-mcp-server/)。

| 事件名称                        | 触发时机                                                                                                |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `n8n.audit.mcp.oauth.completed` | 用户通过 OAuth 完成对某个 MCP 客户端的授权。携带 `userId`、`clientId` 和 `clientName`。 |
| `n8n.audit.mcp.tool.called`     | MCP 客户端调用了一个工具。字段见下表。                                                        |
| `n8n.audit.mcp.access.updated`  | 有人开启或关闭实例 MCP 访问。携带操作用户和新的 `enabled` 值。        |

要流式输出全部三个事件，把你的目的地订阅到 `n8n.audit.mcp`。在 **Instance settings** > **Log streaming** > **Events** 中，它们出现在 **Audit** 分组里。

`n8n.audit.mcp.tool.called` 携带以下字段：

| 字段                                              | 说明                                                                                                                                                |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `userId`                                          | 客户端以谁的凭据完成认证。                                                                                                  |
| `_email`, `_firstName`, `_lastName`, `globalRole` | 该用户的详细信息。                                                                                                                                       |
| `toolName`                                        | 被调用的工具，例如 `execute_workflow`。                                                                                                  |
| `workflowId`                                      | 工具操作的工作流（如果它操作了某个工作流）。                                                                                                       |
| `status`                                          | `success` 或 `error`。                                                                                                                                      |
| `errorMessage`                                    | 调用失败的原因。仅在 `status` 为 `error` 时存在。                                                                                                |
| `authType`                                        | `oauth` 或 `api_key`。`api_key` 涵盖所有非 OAuth access token 的持有者令牌。`authType` 自 n8n 2.34.0 起可用。                       |
| `clientId`                                        | 该调用认证所用的 OAuth 客户端，即在实例中注册的那个。当 `authType` 为 `oauth` 时存在。`clientId` 自 n8n 2.34.0 起可用。 |
| `clientName`                                      | 客户端自我上报的名称。                                                                                                                    |

要统计每个客户端的使用量，请按 `clientId` 分组。它标识一个客户端注册，因此在该客户端的每一次调用中都保持不变，包括其令牌刷新之后。同一产品的两处安装会分别注册并获得不同的值，所以 `clientId` 统计的是注册数而不是产品数。`clientName` 未经校验也不唯一，不要把它当作键。

在目的地上设置 `anonymizeAuditMessages` 会遮蔽用户的邮箱和姓名。它不会遮蔽 `userId`、`authType` 或 `clientId`，因此你仍然可以用它们分组和计数。

## 目的地 <a id="destinations"></a>

n8n 支持三种目的地类型：

* syslog 服务器
* 通用 webhook
* Sentry 客户端

## 使用环境变量配置 <a id="configure-using-environment-variables"></a>

如果你自托管 n8n，可以用环境变量而不是 UI 来管理日志流目的地。该能力自 n8n 2.19.0 起可用。把 `N8N_LOG_STREAMING_MANAGED_BY_ENV` 设为 `true`，并在 `N8N_LOG_STREAMING_DESTINATIONS` 中以 JSON 数组提供你的目的地。n8n 会在每次启动时重新应用这些配置，并把 **Log Streaming** UI 锁定为只读。完整的模式参见 [使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)。

| 变量                               | 类型        | 默认值  | 说明                                                                                                                                                                 |
| ---------------------------------- | ----------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_LOG_STREAMING_MANAGED_BY_ENV` | Boolean     | `false` | 设为 `true` 即可用环境变量管理日志流。为 `true` 时，n8n 会在每次启动时应用日志流变量，并锁定对应的 UI 控件。 |
| `N8N_LOG_STREAMING_DESTINATIONS`   | JSON string | -       | 日志流目的地的 JSON 数组。每个目的地是一个对象，`type` 为 `webhook`、`syslog` 或 `sentry`，外加该类型对应的配置。            |

### 通用字段 <a id="common-fields"></a>

无论 `type` 是什么，每个目的地都接受这些字段。

| 字段                     | 类型                                    | 是否必填 | 说明                                                                         |
| ------------------------ | --------------------------------------- | -------- | ----------------------------------------------------------------------------------- |
| `type`                   | `"webhook"` \| `"syslog"` \| `"sentry"` | 是      | 目的地类型。决定哪些类型专属字段生效。                      |
| `label`                  | string                                  | 否       | 在 UI 中显示的名称。                                                       |
| `enabled`                | boolean                                 | 否       | 该目的地是否转发事件。                                            |
| `subscribedEvents`       | string\[]                               | 否       | 要转发的事件名称或分组前缀（例如 `n8n.audit`、`n8n.workflow`）。 |
| `anonymizeAuditMessages` | boolean                                 | 否       | 从 `n8n.audit.*` 事件中剥离敏感负载数据。                             |
| `circuitBreaker`         | object                                  | 否       | 故障保护设置。参见 [熔断器](#circuit-breaker)。               |

### Webhook <a id="webhook"></a>

| 字段               | 类型                                | 是否必填 | 默认值      | 说明                                                                   |
| ------------------ | ----------------------------------- | -------- | ----------- | ----------------------------------------------------------------------------- |
| `url`              | string (URL)                        | 是      | -           | 接收事件负载的端点。                                     |
| `method`           | `"GET"` \| `"POST"` \| `"PUT"`      | 否       | `"POST"`    | 投递所用的 HTTP 方法。                                                |
| `sendQuery`        | boolean                             | 否       | `false`     | 是否发送查询参数。                                             |
| `specifyQuery`     | `"keypair"` \| `"json"`             | 否       | `"keypair"` | 当 `sendQuery` 为 `true` 时查询参数的格式。                       |
| `queryParameters`  | `{ parameters: [{ name, value }] }` | 否       | -           | 以键/值对表示的查询参数。当 `specifyQuery` 为 `"keypair"` 时使用。 |
| `jsonQuery`        | string                              | 否       | `""`        | 以 JSON 字符串表示的查询参数。当 `specifyQuery` 为 `"json"` 时使用。      |
| `sendHeaders`      | boolean                             | 否       | `false`     | 是否发送请求头。                                                      |
| `specifyHeaders`   | `"keypair"` \| `"json"`             | 否       | `"keypair"` | 当 `sendHeaders` 为 `true` 时请求头的格式。                              |
| `headerParameters` | `{ parameters: [{ name, value }] }` | 否       | -           | 以键/值对表示的请求头。当 `specifyHeaders` 为 `"keypair"` 时使用。        |
| `jsonHeaders`      | string                              | 否       | `""`        | 以 JSON 字符串表示的请求头。当 `specifyHeaders` 为 `"json"` 时使用。             |
| `options`          | object                              | 否       | `{}`        | 连接级选项。参见 [Webhook 选项](#webhook-options)。            |

#### Webhook 选项 <a id="webhook-options"></a>

| 字段                     | 类型                                              | 是否必填 | 默认值                                                   | 说明                                                                                                         |
| ------------------------ | ------------------------------------------------- | -------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `allowUnauthorizedCerts` | boolean                                           | 否       | `false`                                                  | 忽略 SSL 证书校验。                                                                                  |
| `queryParameterArrays`   | `"repeat"` \| `"brackets"` \| `"indices"`         | 否       | `"brackets"`                                             | 查询参数中数组使用的格式。当 `sendQuery` 为 `true` 时使用。                                             |
| `redirect`               | `{ redirect: { followRedirects, maxRedirects } }` | 否       | `{ redirect: {} }`                                       | 跟随 HTTP 重定向。`followRedirects` 默认为 `false`；`maxRedirects` 默认为 `21`。                      |
| `proxy`                  | `{ proxy: { protocol, host, port } }`             | 否       | `{ proxy: {} }`                                          | HTTP/HTTPS 代理。`protocol` 为 `"https"` 或 `"http"`；`host` 默认为 `"127.0.0.1"`；`port` 默认为 `9000`。 |
| `timeout`                | integer ≥ 1 (ms)                                  | 否       | `5000`                                                   | 中止前等待服务器开始响应的时间。                                                  |
| `socket`                 | `{ keepAlive, maxSockets, maxFreeSockets }`       | 否       | `{ keepAlive: true, maxSockets: 50, maxFreeSockets: 5 }` | socket 池配置。`maxSockets` 和 `maxFreeSockets` 为 ≥ 1 的整数。                                      |

```json
[
  {
    "type": "webhook",
    "label": "Audit",
    "subscribedEvents": ["n8n.audit", "n8n.workflow"],
    "anonymizeAuditMessages": true,
    "url": "https://hooks.example.com/n8n",
    "method": "POST",
    "sendHeaders": true,
    "specifyHeaders": "keypair",
    "headerParameters": {
      "parameters": [
        { "name": "Authorization", "value": "Bearer s3cret" }
      ]
    },
    "options": {
      "timeout": 5000,
      "redirect": { "redirect": { "followRedirects": true, "maxRedirects": 5 } }
    }
  }
]
```

### Syslog <a id="syslog"></a>

| 字段       | 类型                          | 是否必填                   | 默认值  | 说明                                                                                                                                |
| ---------- | ----------------------------- | -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `host`     | string                        | 是                        | -       | Syslog 服务器的主机名或 IP。                                                                                                              |
| `port`     | number                        | 否                         | `514`   | Syslog 服务器端口。                                                                                                                        |
| `protocol` | `"udp"` \| `"tcp"` \| `"tls"` | 否                         | `"udp"` | 传输协议。                                                                                                                        |
| `tlsCa`    | string                        | 当 `protocol` 为 `"tls"`时 | `""`    | 用于 TLS 连接的 PEM 格式 CA 证书。                                                                                  |
| `facility` | number                        | 否                         | `16`    | Syslog facility 代码。允许的取值：`0`（Kernel）、`1`（User）、`3`（System）、`13`（Audit）、`14`（Alert）、`16` 到 `23`（Local0 到 Local7）。 |
| `app_name` | string                        | 否                         | `"n8n"` | 用作 syslog `APP-NAME` 的值。                                                                                                       |

```json
[
  {
    "type": "syslog",
    "label": "SIEM",
    "subscribedEvents": ["n8n.audit", "n8n.workflow"],
    "host": "syslog.example.com",
    "port": 514,
    "protocol": "tls",
    "tlsCa": "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
    "facility": 16,
    "app_name": "n8n"
  }
]
```

### Sentry <a id="sentry"></a>

| 字段  | 类型         | 是否必填 | 默认值  | 说明            |
| ----- | ------------ | -------- | ------- | ---------------------- |
| `dsn` | string (URL) | 是      | -       | Sentry DSN 客户端密钥。 |

```json
[
  {
    "type": "sentry",
    "label": "Sentry prod",
    "subscribedEvents": ["n8n.workflow"],
    "dsn": "https://public@sentry.example.com/1"
  }
]
```

### 熔断器 <a id="circuit-breaker"></a>

熔断器在反复失败后临时停止向某个目的地投递，避免给已经不堪重负的下游服务增加负载。所有目的地类型均可用。

| 字段            | 类型               | 是否必填 | 默认值  | 说明                                                                                           |
| --------------- | ------------------ | -------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `maxFailures`   | integer ≥ 1        | 否       | `5`     | 一旦 `failureWindow` 内的失败次数达到该数字，n8n 就停止向该目的地发送请求。 |
| `failureWindow` | integer ≥ 100 (ms) | 否       | `60000` | 用于统计失败的滑动窗口。较早的失败会过期。                                          |

```json
{ "circuitBreaker": { "maxFailures": 3, "failureWindow": 30000 } }
```

### 完整示例 <a id="complete-example"></a>

```bash
N8N_LOG_STREAMING_MANAGED_BY_ENV=true
N8N_LOG_STREAMING_DESTINATIONS='[
  {
    "type": "webhook",
    "label": "Ops webhook",
    "enabled": true,
    "subscribedEvents": ["n8n.workflow", "n8n.audit"],
    "anonymizeAuditMessages": true,
    "url": "https://hooks.example.com/n8n",
    "method": "POST",
    "sendHeaders": true,
    "specifyHeaders": "keypair",
    "headerParameters": {
      "parameters": [
        { "name": "Authorization", "value": "Bearer s3cret" }
      ]
    },
    "circuitBreaker": { "maxFailures": 5, "failureWindow": 60000 }
  },
  {
    "type": "sentry",
    "label": "Sentry prod",
    "subscribedEvents": ["n8n.workflow"],
    "dsn": "https://public@sentry.example.com/1"
  }
]'
```

如果你使用 [terraform-aws-n8n](https://github.com/n8n-io/terraform-aws-n8n) 模块在 AWS 上部署 n8n，模块专属的设置参见 [在 AWS 上配置企业版功能](/deploy/host-n8n/install-options/use-a-cloud-provider/deploy-to-aws-with-terraform/use-enterprise-features-on-aws/#日志流)。

## 相关资源

* [观测与日志](/administer/observe-and-log/)
* [用洞察跟踪使用情况](/administer/observe-and-log/track-usage-with-insights/)
