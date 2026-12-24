---
title: "通过 public API 以编程方式使用环境"
description: "使用 n8n public API 在环境之间预览、推送和拉取源码管理更改。"
---


使用 n8n public API 在环境之间预览、推送和拉取源码管理更改。

你可以通过 public API 从脚本和流水线管理 n8n 环境，而无需打开 n8n UI。这让你可以在实例之间自动化推进（promotion），例如按计划或作为 CI/CD 流水线的一部分，把工作从开发实例移动到生产实例。

:::note
**新版本已推出**

这些页面介绍的是环境（经典版）。新版本参见 [环境](/administer/environments/)。环境自 n8n 2.47.0 起在 n8n Cloud 企业版和自托管企业版上可用。环境目前处于 Preview 阶段，未来版本可能变化。要对比两个版本并升级实例，参见 [从环境（经典版）升级](/administer/environments/upgrade-from-environments-classic/)。
:::

本页介绍源码管理 API 端点如何协同工作。默认你已把实例连接到 Git，并了解推送与拉取在 UI 中的行为。相关背景请先阅读 [推送与拉取](/administer/use-source-control-and-environments/push-and-pull-changes/)和 [在环境之间复制工作](/administer/use-source-control-and-environments/move-work-between-environments/)。

:::note
**功能可用性**

源码管理的 `status` 和 `push` 端点自 n8n 2.39.0 起可用：

* `GET /api/v1/source-control/status`
* `POST /api/v1/source-control/push`

环境（经典版）可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

环境（经典版）自 n8n 1.1.0 起可用。
:::

## 端点一览

public API 暴露三个源码管理操作：

| 端点                     | 方法   | 作用                                                                     |
| ------------------------ | ------ | -------------------------------------------------------------------------------- |
| `/source-control/status` | `GET`  | 预览实例与 Git 之间待处理的更改，双向均可。 |
| `/source-control/push`   | `POST` | 提交并推送本地更改到已连接的 Git 分支。                    |
| `/source-control/pull`   | `POST` | 从已连接的 Git 分支获取更改到实例中。                 |

`push` 和 `pull` 与源码管理菜单中的 **Push** 和 **Pull** 按钮执行相同的操作。`status` 对应你在推送和拉取弹窗中确认前 UI 显示的文件列表。API 把它单独作为一个端点暴露，这样脚本就能像 UI 一样先做一遍审查。

完整的请求与响应结构参见 [端点参考](/connect/n8n-api/api-reference/)。

### 认证与作用域

每个请求都需要在 `X-N8N-API-KEY` 请求头中携带 API key。在企业版套餐上，你可以把每个 key 的作用域限制到它所需的最小范围：

| 作用域               | 授权内容                              |
| -------------------- | ----------------------------------- |
| `sourceControl:pull` | 向实例拉取更改。     |
| `sourceControl:push` | 把本地更改推送到 Git。          |
| `sourceControl:read` | 读取待处理更改的状态。 |

这样划分 key 的作用域正是你控制流向的手段。一个只应当接收更改的生产实例，拿到的 key 只有 `sourceControl:pull`，因此它无法推送。如果你还想让这个 key 在拉取之前先用 `status` 预览将到来的更改，可以再加上 `sourceControl:read`。

通过 API 进行的拉取会以 API key 属主的身份执行。拉取的属主规则（例如原属主不在实例上时工作流归谁）同样适用于该用户，详见[拉取时工作流与凭据的属主可能变化](/administer/use-source-control-and-environments/push-and-pull-changes/#workflow-and-credential-owner-may-change-on-pull)。请用一个专门的实例管理员账户而不是个人账户来创建这个 key，这样属主关系就不会依赖某一个人。

## 先查看状态，再执行操作

不要盲目推送。`push` 需要一个 `fileNames` 数组，且只提交你在其中列出的文件，所以请先调用 `status` 看看哪些文件符合条件。

步骤应该是：

1. 调用 `status`，查看哪些文件符合条件。
2. 决定包含哪些：要全部推送就包含每个文件，要只推送一部分就选一个子集。
3. 用你选定的文件构建 `fileNames`，只保留每个文件的 `id` 和 `type`。
4. 用该数组调用 `push`。

调用 `status` 时传入 `direction` 查询参数，选择你要预览哪一侧：

```curl
curl --request GET \
	--location '<YOUR-INSTANCE-URL>/api/v1/source-control/status?direction=push' \
	--header 'X-N8N-API-KEY: <YOUR-API-KEY>'
```

响应中的每个文件都包含它的 `id`、`name`、`type`（例如 `workflow` 或 `credential`）和 `status`（例如 `modified` 或 `new`）：

```json
{
	"data": [
		{
			"id": "1a2b3c",
			"name": "Daily sales report",
			"type": "workflow",
			"status": "modified",
			"file": "workflows/1a2b3c.json"
		}
	]
}
```

## 从开发环境推送到只读生产环境的流程

这是一个常见结构：你在开发实例上做出更改，然后把它们推进到一个只接收更新的生产实例。本例使用两个实例共享的单个 Git 分支。

为每个实例分配一个带作用域的 API key：

* 开发实例的 API key 拥有 `sourceControl:read` 和 `sourceControl:push`。
* 生产实例的 API key 拥有 `sourceControl:read` 和 `sourceControl:pull`。

**1. 在开发实例上预览更改**。调用 `status` 并带上 `direction=push`，查看 n8n 会提交哪些内容：

```curl
curl --request GET \
	--location '<DEV-INSTANCE-URL>/api/v1/source-control/status?direction=push' \
	--header 'X-N8N-API-KEY: <DEV-API-KEY>'
```

**2. 从开发环境推送到 Git**。发送一条提交信息以及要推进的文件，在 `fileNames` 中以 `id`/`type` 对列出。要整体推进就包含第 1 步 `status` 响应中的每个文件；要推进一部分就选一个子集：

```curl
curl --request POST \
	--location '<DEV-INSTANCE-URL>/api/v1/source-control/push' \
	--header 'Content-Type: application/json' \
	--header 'X-N8N-API-KEY: <DEV-API-KEY>' \
	--data '{
		"commitMessage": "Promote sales reporting workflows",
		"fileNames": [
			{
				"id": "1a2b3c",
				"type": "workflow"
			}
		]
	}'
```

**3. 在生产实例上预览更改**。在 n8n 真正动手之前，调用 `status` 并带上 `direction=pull`，查看它将应用哪些内容：

```curl
curl --request GET \
	--location '<PROD-INSTANCE-URL>/api/v1/source-control/status?direction=pull' \
	--header 'X-N8N-API-KEY: <PROD-API-KEY>'
```

**4. 拉取到生产环境**。生产实例读取同一个分支并应用更改。用 `force` 接受传入的版本，并设置 `autoPublish` 让工作流在到达时即发布：

```curl
curl --request POST \
	--location '<PROD-INSTANCE-URL>/api/v1/source-control/pull' \
	--header 'Content-Type: application/json' \
	--header 'X-N8N-API-KEY: <PROD-API-KEY>' \
	--data '{
		"force": true,
		"autoPublish": "published"
	}'
```

`autoPublish` 参数接受 `none`（默认）、`published`（只重新发布已在生产环境发布的工作流）或 `all`（发布所有被拉取的工作流）。每种模式的细节参见[推送与拉取](/administer/use-source-control-and-environments/push-and-pull-changes/#auto-publish-workflows-on-pull)。

:::note
**使用多个分支**

如果你的实例使用不同的 Git 分支，就无法直接推进。先从开发环境推送到它的分支，在你的 Git 提供方处把该分支合并到生产分支，然后在生产环境拉取。分支模式参见[在环境之间复制工作](/administer/use-source-control-and-environments/move-work-between-environments/)。
:::

## 定时备份流程

要按计划把实例版本化到 Git，可以获取所有符合条件的文件，并定时把全部内容推送上去。通过 cron 任务、CI 流水线，或使用 [Schedule Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-scheduletrigger/) 的 n8n 工作流来运行

**1. 获取所有符合条件的文件**。调用 `status` 并带上 `direction=push`：

```curl
curl --request GET \
	--location '<YOUR-INSTANCE-URL>/api/v1/source-control/status?direction=push' \
	--header 'X-N8N-API-KEY: <YOUR-API-KEY>'
```

**2. 推送完整列表**。把 `status` 响应返回的每个文件映射到它的 `id` 和 `type`，并作为 `fileNames` 传入。与推进流程不同，这个任务无人值守运行，并把 `force` 设为 `true`。这会跳过冲突检查，总是用实例当前状态覆盖分支。请确保每次定时运行之前，实例上保存的都是你想要的版本，否则可能会覆盖 Git 中更新的更改。

```curl
curl --request POST \
	--location '<YOUR-INSTANCE-URL>/api/v1/source-control/push' \
	--header 'Content-Type: application/json' \
	--header 'X-N8N-API-KEY: <YOUR-API-KEY>' \
	--data '{
		"commitMessage": "Scheduled backup",
		"force": true,
		"fileNames": [
			{
				"id": "1a2b3c",
				"type": "workflow"
			},
			{
				"id": "4d5e6f",
				"type": "workflow"
			},
			...
		]
	}'
```

## 处理推送冲突

当实例和 Git 自上次同步之后都改过某个文件时，该文件就处于冲突状态。`status` 会用 `"conflict": true` 标记这些文件。如果你在存在冲突文件的情况下不带 `force` 调用 `push`，n8n 会以 `409` 响应拒绝整次推送：

```json
{
	"message": "Push blocked by conflicting files. Pass `force: true` to push anyway.",
	"conflicts": [
		{
			"id": "1a2b3c",
			"name": "Daily sales report",
			"type": "workflow",
			"status": "modified",
			"file": "workflows/1a2b3c.json",
			"conflict": true
		}
	]
}
```

如果仍要推送，用实例上的版本覆盖 Git 中的冲突文件，请把 `force` 设为 `true`：

```curl
curl --request POST \
	--location '<YOUR-INSTANCE-URL>/api/v1/source-control/push' \
	--header 'Content-Type: application/json' \
	--header 'X-N8N-API-KEY: <YOUR-API-KEY>' \
	--data '{
		"commitMessage": "Push reviewed workflows only",
		"force": true,
		"fileNames": [
			{
				"id": "1a2b3c",
				"type": "workflow"
			}
		]
	}'
```

## 什么会被推送和拉取

API 提交和应用与 UI 相同的资源：工作流、凭据存根、变量存根、数据表结构、项目、文件夹和标签。完整清单以及每种资源类型的合并行为，参见[推送与拉取](/administer/use-source-control-and-environments/push-and-pull-changes/#what-gets-committed)。

## 相关资源

* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [了解源码管理](/administer/use-source-control-and-environments/understand-source-control/)
* [使用环境](/administer/use-source-control-and-environments/work-with-environments/)
* [在 n8n 中使用 Git](/administer/use-source-control-and-environments/use-git-in-n8n/)
* [选择分支模式](/administer/use-source-control-and-environments/choose-branching-patterns/)
* [设置源码管理](/administer/use-source-control-and-environments/set-up-source-control/)
* [推送与拉取更改](/administer/use-source-control-and-environments/push-and-pull-changes/)
* [比较版本](/administer/use-source-control-and-environments/compare-versions/)
* [在环境之间迁移工作](/administer/use-source-control-and-environments/move-work-between-environments/)
* [教程：使用源码管理创建环境](/administer/use-source-control-and-environments/tutorial-create-environments-with-source-control/)
* [源码管理](/connect/n8n-api/instance-operations/source-control/)：源码管理端点的请求与响应结构。
* [端点参考](/connect/n8n-api/api-reference/)：完整的 public API 结构定义。
