---
title: "执行限制与用量"
description: "使用 n8n 公共 API 设置实例、项目和个人项目的执行限制，管理具名策略，并读取执行用量。"
---


使用 n8n 公共 API 设置实例、项目和个人项目的执行限制，管理具名策略（named policy），并读取执行用量。

使用 n8n 公共 API 来设置生产工作流的执行限制，并查看你的实例、每个团队项目和每个个人项目的用量。

:::note
**预览状态**

执行限制与用量端点目前处于预览（Preview）阶段，后续版本可能在不进行大版本变更的情况下调整。请勿在生产环境中依赖它们。Preview 的含义详见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**功能可用性**

以下套餐支持工作流执行限制：

* **n8n Cloud**：企业版
* **自托管**：企业版

工作流执行限制自 n8n 3.7.0 起可用。
:::

要了解哪些执行会计入以及达到限制后会发生什么，请参阅[限制工作流执行](/administer/policies-and-limits/limit-workflow-executions/)。

## 实例限制、项目限制与策略如何配合

n8n 在每次计入的工作流执行之前检查两个限制：实例限制和执行所在项目的限制。只有两者都未达到上限，执行才会运行。计数可能滞后约 10 秒，因此刚达到限制后仍可能有少数几个执行启动。

| 限制                       | 覆盖范围                                     | 设置方式                                                                          |
| ------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------- |
| 实例限制                      | 实例上所有项目中的每一次计入执行                          | `PUT /api/v1/execution-limits/instance`                                       |
| 具名策略                      | 每个拥有该策略的团队项目，各自独立计数                        | 先创建策略，再将其分配给项目                                                                |
| 项目自身限制                    | 仅一个团队项目                                   | `PUT /api/v1/execution-limits/projects/<project-id>`，带 `"source": "project"` |
| `newProjects` 作用域        | 设置之后创建的每个团队项目                             | `PUT /api/v1/execution-limits/scopes/newProjects`                             |
| `personalProjects` 作用域   | 每个个人项目，各自独立计数                             | `PUT /api/v1/execution-limits/scopes/personalProjects`                        |

每次计入的执行会同时给实例用量和其所在项目的用量各加一。

### 具名策略

一个具名策略有名称、周期和上限。你可以把同一个策略分配给多个团队项目。每个项目各自按该策略的上限统计自己的执行数：项目之间不共享这个数字。例如，一个每周上限 1,000 次执行的策略，允许它的每个项目每周各运行 1,000 次执行。

修改策略的周期或上限时，变更会应用于所有拥有该策略的项目。

### 项目自身限制

团队项目可以不使用具名策略，而是拥有自己的限制。自身限制和策略一样有周期和上限，但只作用于这一个项目。适合某个项目需要独享一个限制、不与其他项目共享的场景。

一个团队项目要么有具名策略，要么有自身限制，要么没有限制。设置其中一个会替换另一个。

### 新项目的限制

将策略分配给 `newProjects` 作用域，这样每个人创建新的团队项目时都会自动获得该策略。已存在的项目保持当前限制。之后修改或移除该作用域的策略，不会影响已经拿到它的项目。

### 个人项目的限制

将策略分配给 `personalProjects` 作用域即可限制每一个个人项目。每个个人项目各自按该策略的上限统计执行数。个人项目不能有自身限制或不同的策略：设置或移除单个个人项目限制的请求会返回 `400`。

### 周期

实例限制、每个策略和每个自身限制都有周期：`day`、`week` 或 `month`。项目与实例可以使用不同的周期。例如，项目可以按每周设置限制，而实例按每月设置限制。

当两者使用相同周期，或策略/项目使用 `day` 周期时，策略或项目的上限不能高于实例上限。否则 n8n 会拒绝该请求并返回 `400`。

## 身份验证与权限

在 `X-N8N-API-KEY` 请求头中发送 API 密钥。参阅[身份验证](/connect/n8n-api/authentication/)。

只有实例所有者（owner）和管理员可以使用这些端点。API 密钥需要以下权限范围（scope）之一：

| 请求                                            | API 密钥权限范围              |
| --------------------------------------------- | ----------------------- |
| `GET` 请求，包括用量查询                               | `executionLimit:read`   |
| `POST`、`PUT`、`PATCH` 和 `DELETE` 请求            | `executionLimit:update` |

## 端点

所有路径都以 `/api/v1/execution-limits` 开头。实例端点参阅[执行限制端点参考](/connect/n8n-api/instance-settings/execution-limits/)。其余端点参阅[端点参考](/connect/n8n-api/api-reference/)。

| 端点                                                         | 作用                                       |
| ---------------------------------------------------------- | ---------------------------------------- |
| `GET` 和 `PUT /instance`                                    | 读取或设置实例限制                                |
| `GET /instance/usage`                                      | 读取当前周期的实例用量                              |
| `GET /projects/<project-id>`                               | 读取某个项目的限制                                |
| `PUT` 和 `DELETE /projects/<project-id>`                    | 设置或移除团队项目的限制                             |
| `GET /projects/<project-id>/usage`                         | 读取单个项目的用量                                |
| `GET /projects/usage`                                      | 列出每个设有限制的团队项目的用量                         |
| `GET` 和 `PUT /scopes/newProjects`                          | 读取或设置新团队项目的策略                            |
| `GET` 和 `PUT /scopes/personalProjects`                     | 读取或设置所有个人项目的策略                           |
| `GET` 和 `POST /policies`                                   | 列出或创建具名策略                                |
| `GET`、`PATCH` 和 `DELETE /policies/<policy-id>`             | 读取、修改或删除具名策略                             |
| `POST /policies/<policy-id>/duplicate`                     | 以新名称复制一个策略                               |
| `GET`、`POST` 和 `DELETE /policies/<policy-id>/projects`     | 列出、添加或移除策略的项目                            |

列表端点使用游标分页。参阅[分页](/connect/n8n-api/pagination/)。`POST` 端点接受 `Idempotency-Key` 请求头。参阅[幂等性](/connect/n8n-api/idempotency/)。

## 写入操作的工作方式

* **没有版本字段**。任何端点都不接受 `version` 字段。n8n 以最后一次写入为准。两个管理员同时修改同一个限制时可能互相覆盖。
* **`PUT` 是整体替换**。`PUT` 会替换限制的全部值。发送所有字段，而不只是你要改的那一个。
* **`PATCH` 只改部分字段**。只有策略使用 `PATCH`。请求体中未包含的字段保持原值。
* **策略分配是增删式的**。`POST /policies/<policy-id>/projects` 向策略添加项目，`DELETE` 则移除项目。没有任何请求会整体替换某个策略的项目列表。
* **`GET` 的响应体不一定是有效的 `PUT` 请求体**。对实例限制来说它是有效的。对项目限制或作用域，只发送 `PUT` 接受的字段。

## 设置实例限制

你也可以在 n8n UI 中设置实例限制。参阅[在实例设置中设置实例限制](/administer/policies-and-limits/limit-workflow-executions/#set-the-instance-limit-in-instance-settings)。

以下请求将实例限制为每月 100,000 次执行。通过 `PUT /api/v1/execution-limits/instance` 发送：

```json
{
	"periodUnit": "month",
	"maxExecutions": 100000
}
```

两个字段都要发送。要移除实例限制，请发送相同的请求并将 `"maxExecutions"` 设为 `null`。新实例的默认值为 `"periodUnit": "month"` 和 `"maxExecutions": null`。

## 创建并分配具名策略

1. 通过 `POST /api/v1/execution-limits/policies` 创建策略：

   ```json
   {
   	"name": "Standard team",
   	"periodUnit": "week",
   	"maxExecutions": 1000
   }
   ```

   响应中包含策略 `id` 和值为 0 的 `projectCount`。每个策略名称必须唯一。名称已被占用会返回 `409`。
2. 通过 `POST /api/v1/execution-limits/policies/<policy-id>/projects` 将策略分配给团队项目：

   ```json
   {
   	"projectIds": ["<project-id-1>", "<project-id-2>"]
   }
   ```

   可以发送 1 到 100 个项目 ID。该策略会替换每个项目原有的策略或自身限制。如果其中某个 ID 不存在，整个请求会失败并返回 `404`，且任何项目都不会变更。个人项目 ID 会返回 `400`。

要将策略分配给单个项目，也可以发送 `PUT /api/v1/execution-limits/projects/<project-id>`：

```json
{
	"source": "policy",
	"policyId": "<policy-id>"
}
```

### 修改、移除或删除策略

* **修改**：发送 `PATCH /api/v1/execution-limits/policies/<policy-id>`，带上要修改的字段，例如 `{ "maxExecutions": 2000 }`。新值会应用于该策略的每个项目。
* **从项目中移除**：发送 `DELETE /api/v1/execution-limits/policies/<policy-id>/projects?projectIds=<project-id-1>,<project-id-2>`。拥有其他策略的项目不受影响。被移除的项目将没有限制。
* **删除**：发送 `DELETE /api/v1/execution-limits/policies/<policy-id>`。如果某个项目、`newProjects` 作用域或 `personalProjects` 作用域仍在使用该策略，n8n 会返回 `409`。请先将该策略从它们身上移除。
* **复制**：发送 `POST /api/v1/execution-limits/policies/<policy-id>/duplicate`，带 `{ "name": "<new-name>" }`。副本具有相同的周期和上限，且没有关联项目。

## 为项目设置自身限制

以下请求将一个团队项目限制为每周 500 次执行。通过 `PUT /api/v1/execution-limits/projects/<project-id>` 发送：

```json
{
	"source": "project",
	"periodUnit": "week",
	"maxExecutions": 500
}
```

自身限制会替换该项目原有的任何策略。要移除项目的限制（无论策略还是自身限制），发送 `DELETE /api/v1/execution-limits/projects/<project-id>`。

`GET /api/v1/execution-limits/projects/<project-id>` 会在 `source` 中返回限制的来源：

| `source`  | 含义                                                                 |
| --------- | ------------------------------------------------------------------ |
| `policy`  | 项目拥有具名策略。`policyId` 和 `policyName` 标明它。                            |
| `project` | 项目拥有自身限制。                                                          |
| `none`    | 项目没有限制。                                                            |

## 将策略应用于新项目

以下请求为每个新团队项目分配一个策略。通过 `PUT /api/v1/execution-limits/scopes/newProjects` 发送：

```json
{
	"policyId": "<policy-id>"
}
```

只发送 `policyId`。要停止给新项目分配策略，发送 `"policyId": null`。两种情况下，已存在的项目都保持各自的限制。

## 将策略应用于个人项目

通过 `PUT /api/v1/execution-limits/scopes/personalProjects` 发送相同的请求体，即可为每个个人项目应用该策略。变更会应用于所有个人项目，包括已存在的项目。要移除限制，发送 `"policyId": null`。

对个人项目调用 `GET /api/v1/execution-limits/projects/<project-id>` 时，会以 `source` 为 `policy` 返回该作用域的策略；当作用域没有策略时，`source` 为 `none`。

## 读取执行用量

用量端点返回当前周期的用量。

### 实例用量

`GET /api/v1/execution-limits/instance/usage` 返回类似这样的响应：

```json
{
	"periodUnit": "month",
	"periodStart": "2026-12-01",
	"resetsAt": "2027-01-01T00:00:00.000Z",
	"maxExecutions": 100000,
	"workflowExecutions": 41250,
	"remaining": 58750
}
```

| 字段                   | 含义                                                     |
| -------------------- | ------------------------------------------------------ |
| `periodUnit`         | 限制的周期：`day`、`week` 或 `month`                           |
| `periodStart`        | 当前周期的第一个 UTC 日期                                        |
| `resetsAt`           | 下一个周期开始的时间，即 UTC 00:00                                 |
| `maxExecutions`      | 该周期的上限，`null` 表示无限制                                    |
| `workflowExecutions` | 当前周期内计入的执行数                                            |
| `remaining`          | 该周期剩余的执行数，`null` 表示无限制                                 |

### 项目用量

`GET /api/v1/execution-limits/projects/<project-id>/usage` 返回相同的字段，外加 `projectId`、`source`、`policyId` 和 `policyName`。每个项目按自身策略或自身限制的周期统计，因此 `periodUnit`、`periodStart` 和 `resetsAt` 在项目之间、以及项目与实例之间都可能不同。

当项目没有限制时，`source` 为 `none`，且除 `source` 和 `projectId` 外的所有字段都是 `null`。个人项目使用 `personalProjects` 作用域的策略。

`GET /api/v1/execution-limits/projects/usage` 按项目 ID 排序列出每个拥有策略或自身限制的团队项目的用量。没有策略或自身限制的项目、以及个人项目不在列表中。

### n8n 如何统计用量

* **周期按 UTC 计算**。一天从 UTC 00:00 开始。一周从周一 UTC 00:00 开始。一个月即 UTC 日历月。
* **计数可能滞后约 10 秒**。计数尚未包含最近发生的执行。
* **计数从执行限制开启时开始**。n8n 从实例开启执行限制那一刻起开始统计执行。第一个周期可能不完整。
* **只有工作流执行计入**。智能体消息和智能体执行不计入。完整的计入清单参阅[哪些执行计入限制](/administer/policies-and-limits/limit-workflow-executions/#what-counts-toward-a-limit)。
* **无限制即 `null`**。当实例或项目没有上限时，`maxExecutions` 和 `remaining` 为 `null`。
* **用量可能超过上限**。`workflowExecutions` 可能高于 `maxExecutions`，例如在你调低限制之后。此时 `remaining` 为 0，永不为负。

## 错误

| 状态码    | n8n 何时返回                                                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | 请求体无效；你设置或移除了单个个人项目的限制；某个上限高于实例上限；或作用域不是 `newProjects` 或 `personalProjects`                                                                          |
| `401`  | 缺少 API 密钥或密钥无效                                                                                                                                       |
| `403`  | API 密钥没有该权限范围、用户不是所有者或管理员、或实例没有相应许可证                                                                                                                 |
| `404`  | 项目或策略不存在                                                                                                                                             |
| `409`  | 策略名称已被占用，或你删除了一个仍被项目或作用域使用的策略                                                                                                                        |
| `503`  | 实例未开启执行限制                                                                                                                                            |

## 相关资源

* [n8n API](/connect/n8n-api/)
* [身份验证](/connect/n8n-api/authentication/)
* [分页](/connect/n8n-api/pagination/)
* [幂等性](/connect/n8n-api/idempotency/)
* [速率限制](/connect/n8n-api/rate-limits/)
* [使用 API 演练场](/connect/n8n-api/use-an-api-playground/)
* [端点参考](/connect/n8n-api/api-reference/)
* [执行限制端点参考](/connect/n8n-api/instance-settings/execution-limits/)
* [限制工作流执行](/administer/policies-and-limits/limit-workflow-executions/)
