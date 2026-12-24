---
title: "限制工作流执行"
description: "在 Instance settings 中设置实例工作流执行限制，用 n8n public API 设置项目限制，并了解 n8n 如何统计执行次数以及如何处理拒绝。"
---


在 Instance settings 中设置实例工作流执行限制，用 n8n public API 设置项目限制，并了解 n8n 如何统计执行次数以及如何处理拒绝。

工作流执行限制为一个实例或一个项目在一天、一周或一个月内可运行的生产工作流执行数量设置上限。

:::note
**预览状态**

工作流执行限制目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它们。Preview 的含义参见 [了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**功能可用性**

工作流执行限制可用于：

* **n8n Cloud**：企业版
* **自托管**：企业版

工作流执行限制自 n8n 3.7.0 起可通过 public API 使用。**Instance settings** 中的 **Instance policy** 页面自 n8n 3.8.0 起可用。
:::

实例所有者和管理员在 [**Instance settings**](#在-instance-settings-中设置实例限制)中设置实例限制，并通过 [n8n public API](/connect/n8n-api/execution-limits/) 设置项目限制、读取用量。当实例或项目达到限制时，大多数轮询触发器会跳过新事件，这些事件之后也不会重放。在为使用轮询触发器的项目设置限制之前，请先阅读 [用量达到限制时会发生什么](#用量达到限制时会发生什么)。

## 什么会计入限制

n8n 在每次生产工作流执行开始时统计一次。工作流执行限制与你套餐的[执行配额](/build/understand-workflows/understand-executions/#how-executions-count-towards-quotas)相互独立。例如，与智能体的每一轮对话会计入套餐配额，但不计入工作流执行限制。

时间周期使用 UTC 边界：一天从 UTC 00:00 开始，一周从 UTC 周一 00:00 开始，一个月为 UTC 日历月。

| 计入限制（n8n 可以拒绝它）                                              | 不计入（n8n 从不拒绝它）                                            |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 由应用触发器、轮询触发器和 **Schedule Trigger** 启动的执行     | 从编辑器发起的手动执行                                       |
| Webhook、表单和托管聊天触发器执行                                      | 错误工作流                                                                 |
| 来自 **Executions** 列表或 public API 的重试                                 | 被另一个工作流调用的子工作流                                        |
| CLI 执行（`n8n execute`）                                                         | 已经在执行中的执行，例如从 **Wait** 节点恢复的工作流 |
| 评估执行                                                                  | 智能体消息和智能体执行                                             |
| `production` 模式下、使用 **Chat Trigger** 以外触发器的 MCP `execute_workflow` | `manual` 模式下或使用 **Chat Trigger** 的 MCP `execute_workflow`                |

如果另一条策略在工作流的第一个节点运行之前就阻止了这次执行，n8n 不会把它计入你的限制。

## 实例限制与项目限制如何叠加

每次被统计的执行会同时计入其所在项目和实例各一次。只有两者都未达到限制时，执行才会运行。

你可以设置这些限制：

* 实例一个限制。
* 每个团队项目各一个限制。
* 个人项目一个限制。每个个人项目单独获得这个限制。

项目可以使用与实例不同的时间周期。例如，项目可以是周限制，而实例是月限制。如果两者使用相同的周期，或者项目使用按天周期，项目限制就不能高于实例限制。

## 在 Instance settings 中设置实例限制

:::note
**功能可用性**

**Instance policy** 页面自 n8n 3.8.0 起可用。在更早的版本中，请使用 [public API](/connect/n8n-api/execution-limits/#设置实例限制)设置实例限制。
:::

实例所有者和管理员在 **Instance settings** > **Policies** > **Workflow limits** > **Instance policy** 中设置实例限制。

选择一个 **Period**（**Daily**、**Weekly** 或 **Monthly**），输入 **Hard limit**，然后选择 **Save limits**。

要移除实例限制，选择 **Remove instance limits**。n8n 会移除最大值并保留周期。项目限制不变。

要用 API 做同样的事，参见 [设置实例限制](/connect/n8n-api/execution-limits/#设置实例限制)。

## 使用 API 设置限制

实例所有者和管理员用 n8n public API 设置项目限制、设置实例限制并读取用量。项目管理员无法更改自己项目的限制。

一条限制包含一个周期（`day`、`week` 或 `month`）和一个最大执行次数。团队项目通过以下两种方式之一获得限制：

* **命名策略（named policy）：**一条带名称的限制，你可以把它分配给多个项目。每个项目按该策略的最大值统计自己的执行。只需更改一次策略，所有使用它的项目就会得到新的限制。
* **项目自己的限制：**只适用于该项目的周期和最大值。

你还可以在有人创建新的团队项目时给它自动分配一条策略，并为所有个人项目设置一个共享限制。

端点、API key 作用域、请求示例以及如何读取用量，参见 [执行限制与用量 API](/connect/n8n-api/execution-limits/)。

## 用量达到限制时会发生什么

当实例或项目达到限制时，n8n 会在新的被统计执行开始之前拒绝它们。被拒绝的执行不会创建执行记录，因此它们不会作为失败的执行出现在 **Executions** 列表中，也不会增加用量。

:::caution
**软限制**

用量统计最多可能滞后约 10 秒。在项目或实例达到限制后的约 10 秒内，新执行仍可能启动，因此用量可能超出最大值。如果 n8n 无法读取限制或用量（例如数据库中断期间），它会放行执行。
:::

调用方看到什么取决于执行的启动方式：

* **Webhook：**n8n 返回 `429 Too Many Requests`，并带有以秒为单位的 `Retry-After` 响应头。流式 webhook 会发送一个错误事件并关闭流。
* **表单和托管聊天：**用户会看到拒绝消息。托管聊天会发送一个错误事件并关闭流。
* **MCP `execute_workflow`：**工具调用返回拒绝消息。
* **重试：**来自 **Executions** 列表或 public API 的重试会以拒绝消息失败。public API 返回 `429` 和 `Retry-After` 响应头。
* **CLI（`n8n execute`）：**n8n 打印拒绝消息并以非零状态退出。
* **定时与事件驱动触发器：**n8n 跳过该执行。限制重置后，它会运行下一个定时触发或触发器事件。
* **轮询触发器：**n8n 跳过这些事件。参见下方的警告。

拒绝消息会说明项目或实例触及的是哪条限制，以及它在何时（UTC）重置。例如，对达到周限制的项目的 webhook 调用会得到如下响应：

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 52310
```

响应体的 `message` 字段内容如下：

```
The execution limit of this project is reached (500 of 500). It resets at 2026-12-14T00:00:00.000Z.
```

如果项目和实例同时达到各自的限制，消息会以 `Blocked by policy:` 开头，并用分号把两者一起列出。

:::caution
**限制生效期间轮询触发器会跳过事件**

当实例或项目达到执行限制时，大多数轮询触发器会跳过传入的条目并丢弃它们，而不是积压起来。这些被跳过的事件在限制重置后不会重放。只有按有界批次拉取的轮询触发器（例如 **Gmail Trigger**，节点版本 1.4 及更高）会保持位置，并在重置后处理待处理的条目。
:::

## 把工作流移动到其他项目时会发生什么

当你在某个周期内[把工作流移动到其他项目](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/)时：

* 已过去的执行仍计入原来的项目。移动工作流不会转移过去的使用量。
* 从该工作流的下一次执行起，适用目标项目的限制。对于个人项目，则是共享的个人项目限制（如果你设置过）。
* [洞察](/administer/observe-and-log/track-usage-with-insights/)按工作流当前所在项目展示执行历史，而执行限制用量则把每次执行记在它运行时所在的项目上。因此，移动之后 **Insights** 的总计与执行限制用量可能不一致。

## 监控被拒绝的执行

由于被拒绝的执行不会出现在 **Executions** 列表中，请使用[日志流](/administer/observe-and-log/stream-logs-to-external-systems/#policy-events)或服务器日志来检测它们并设置告警。

* **日志流：**把你的目的地订阅到 `n8n.audit.policy.decision.blocked`（位于 **Instance settings** > **Log streaming** > **Events** 的 **Audit** 分组中）。用 `point: "executionAdmission"` 和 `violations[].kind: "executionLimit"` 过滤执行限制拒绝。检查 `violations[].scope`（`"project"` 或 `"instance"`）和 `projectId` 可以看出触发拒绝的是哪条限制。在 `executionAdmission` 拒绝中不存在 `executionId`，因为 n8n 在创建记录之前就拒绝了执行。
* **服务器日志（自托管）：**n8n 会以 `warn` 级别在 `policy` 日志作用域中记录每次拒绝。把 [`N8N_LOG_FORMAT`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/logs/) 设为 `json` 可以包含结构化字段，或把 `N8N_LOG_SCOPES` 设为 `policy` 来单独查看策略决定日志。

## 限制

* **Instance settings 中只有实例限制：**项目限制、命名策略的管理和用量读取都要通过 [n8n public API](/connect/n8n-api/execution-limits/) 完成。
* **按天保留用量数据（自托管）：**n8n 默认把按天的执行限制用量计数保留 430 天，并每天删除一次更旧的行。你可以用 [`N8N_EXECUTION_LIMITS_USAGE_RETENTION_DAYS`](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/executions/) 把保留窗口设在 31 到 36,500 天之间。

## 相关资源

* [设置策略与限制](/administer/policies-and-limits/)
* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [管理用户与访问权限](/administer/manage-users-and-access/)
* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
* [移动工作流与凭据](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/)
* [用洞察跟踪使用情况](/administer/observe-and-log/track-usage-with-insights/)
* [将日志流式输出到外部系统](/administer/observe-and-log/stream-logs-to-external-systems/)
* [执行限制与用量 API](/connect/n8n-api/execution-limits/)
* [n8n API 参考](/connect/n8n-api/api-reference/)
