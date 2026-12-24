---
title: "评审工作流"
description: "发布前提交工作流版本供评审，用可视化 diff 对比变更，在动态评论中讨论，然后批准或要求修改。"
---


发布前提交工作流版本供评审，用可视化 diff 对比变更，在动态评论中讨论，然后批准或要求修改。

:::note
**功能可用性**

工作流评审在以下环境可用：

* **n8n Cloud**：Enterprise
* **自托管**：Enterprise

工作流评审自 n8n 2.37.0 起可用。必须由实例管理员在 **Instance settings** > **Policies** 中启用该功能。
:::

:::note
**Preview 状态**

工作流评审处于 Preview 阶段，在正式发布前可能变动。不要在生产工作流上依赖它。
:::

工作流评审让你的团队在工作流发布之前批准某个具体的[工作流版本](/build/manage-workflows/view-change-history/)。在 **Publish** 菜单里选择 **Submit for review** 而不是直接发布，并指定一位评审者。批准后，n8n 会自动发布该版本。

启用该功能后评审是可选的，除非管理员要求实例或项目必须评审（参见[要求评审](#要求评审)）。在评审可选的情况下，你仍然可以直接发布，除非该工作流已经有一个进行中的评审。

指派评审者或评审者要求修改时，n8n 不会发送邮件或其他外部通知。请在左侧菜单的 **Inbox** 里查看需要你处理的事项。

## 评审如何运作

一个评审绑定到工作流的某一个已保存版本，即*固定版本*（pinned version）。评审进行期间你可以继续编辑。新的保存会产生更新的版本，但在有人把这些修改提交到评审之前，不会改变固定版本。

### 评审覆盖什么

评审只覆盖一个工作流的内容：即固定保存版本中记录的节点和连线。可视化 diff 和批准也只作用于这些内容。

评审不覆盖工作流依赖的资源。它们不属于 diff 的一部分，不受批准约束，而且一旦你改动就会立即作用于已发布的工作流，即使评审还在进行中：

* **工作流设置**，例如时区、错误工作流和执行顺序。
* 工作流使用的**凭据**。
* **变量**。
* **数据表**。
* 工作流调用的**子工作流**。每个子工作流都是独立的工作流，有自己的评审（如有）。

### 评审状态

* **Waiting for review**：固定版本等待决定。n8n 阻止发布。
* **Changes requested**：评审者要求更新。在有人提交更新的版本（评审回到 **Waiting for review**）且该版本获得批准之前，n8n 一直阻止发布。
* **Approved**：评审者或管理员已批准。评审关闭，发布解锁。n8n 会以**请求者**（提交工作流评审的用户）的身份发布固定版本，因此发布历史和审计记录会把这次发布归到请求者名下，而不是批准的评审者。少数情况下 n8n 无法自动发布该版本：评审保持已批准并关闭的状态。这种情况请用编辑器里的 **Publish** 按钮自行发布该版本。
* **Closed**（未批准）：请求者或任何有权批准该评审的人可以在不批准的情况下关闭它（参见[关闭评审](#关闭评审)）。当已没有可评审的内容时（例如工作流被删除、归档或移出了项目），n8n 也会在不批准的情况下关闭评审。这些评审出现在 **Inbox** > **Closed** 下，**Activity** 会显示评审关闭的原因。

### 评审进行中发布

评审进行中（`Waiting for review` 或 `Changes requested`）时，n8n 会阻止从编辑器、公共 API 和 n8n MCP 服务器发布该工作流。你仍然可以取消发布一个工作流。这不会关闭评审，也不会解锁新版本的发布。

一个工作流同一时间只能有一个进行中的评审。在该评审进行期间，再次选择 **Publish** 或 **Submit for review** 不会开启新的评审。请把更新后的已保存版本提交给现有评审（参见[向进行中的评审提交后续修改](#向进行中的评审提交后续修改)）。

## 启用工作流评审

实例管理员在 **Instance settings** > **Policies** 的 **Reviews** 下为整个实例启用工作流评审。打开 **Enable publish reviews**。

## 要求评审

工作流评审默认由用户自行选择。用户可以决定把工作流提交评审还是直接发布。管理员可以在以下层级把评审设为强制：

* 整个实例：**Instance settings** > **Policies** > **Reviews**。
* 选定的团队项目：由实例管理员在 **Instance settings** > **Policies** > **Reviews** > **View all** 中设置。
* 单个团队项目：由项目管理员在项目设置的 **Reviews** 下设置。

低层级始终服从高层级的要求。例如实例要求评审时，项目管理员无法更改项目设置。低层级只能在高层级未设置要求的地方追加要求。

如果没有管理员强制评审，你可以为某个工作流打开 **Review required**，让它总是提交评审而不是直接发布。这项设置只对你自己生效（参见 [Review required 偏好设置](#review-required-偏好设置)）。

评审为强制时：

* 编辑器提供 **Submit for review** 而不是 **Publish**。**Review required** 显示为已开启并锁定，同时显示设置它的层级。
* n8n 会拒绝发布任何未上线且没有获批评审的版本。这适用于编辑器、公共 API 和 n8n MCP 服务器，对所有用户生效，包括管理员。实例管理员和项目管理员可以批准自己发起的评审。
* 你可以发布已有获批评审的版本，例如回滚到该版本。
* 无需评审即可取消发布。

个人空间从不要求评审。

更改要求不会关闭进行中的评审，也不会取消发布工作流。进行中的评审仍会阻止发布。

实例安全策略的更多信息请参阅[管理安全策略](/deploy/host-n8n/configure-n8n/security/manage-security-policies/)。

## 提交或更新评审

*版本*（version）是被评审和发布的那个工作流快照。*评审*（review）是围绕该版本的请求和讨论。两者分别命名，所以提交流程会要求你填写两者。

1. 打开工作流并选择 **Publish**（或按 `Shift`+`P`）。
2. 选择 **Submit for review** 而不是直接发布。
3. 在第一步，为快照输入一个 **Version name**（必填）。也可以描述版本变更。
4. 在下一步，输入 **Review title** 并指定 **Reviewer**（均为必填）。也可以添加 **Review description**。
5. 选择 **Submit**。

评审者需要对该工作流的 `workflow:read` 权限。他们不需要 `workflow:publish`。

n8n 会为当前已保存版本创建一个评审。从左侧菜单的 **Inbox** 打开它。

### 向进行中的评审提交后续修改

1. 打开工作流。
2. 在编辑器头部的评审状态中选择 **Submit changes**。
3. 为更新的版本输入 **Version name**（必填）。也可以描述版本变更。
4. 也可以更新 **Review description**，然后选择 **Submit**。

n8n 会把进行中的评审更新到那个更新的版本。如果评审原本处于 **Changes requested**，它会回到 **Waiting for review**。

### Review required 偏好设置

在 **Publish** 菜单中，你可以为当前工作流打开 **Review required**。开启后，选择 **Publish** 时为你打开的是提交评审弹窗，而不是直接发布。

这个偏好由你的浏览器按工作流存储。它不保存在工作流本身上，因此对其他用户没有影响。评审进行期间，发布对所有人仍然被阻止，直到评审关闭。

如果实例或项目要求评审，**Review required** 显示为已开启且无法关闭。

## 审阅提交内容

评审详情有两个标签页：

* **Activity**：描述、动态流和评论。评论在评审关闭后仍然可见。本版本中评论不能锚定到具体节点。
* **Changes**：当前 **Published** 版本与 **In review** 版本之间的可视化工作流 diff。diff 的用法与[源码管理的工作流 diff](/administer/use-source-control-and-environments/compare-versions/)相同。

能打开评审的人可以在 **Activity** 中评论而不做决定。要做决定，由被指派的评审者、项目管理员或实例管理员选择：

* **Approve**：关闭评审，并以请求者身份发布固定版本。
* **Request changes**：保持评审开放，让编辑者可以更新工作流并重新提交。

### 关闭评审

要在不批准的情况下结束评审，打开评审并选择 **Close review**。请求者、被指派的评审者以及项目管理员或实例管理员都可以关闭评审。

关闭不会发布工作流，也不会改变已发布的内容，而且无法撤销。**Activity** 会显示是谁关闭了评审。

## 权限

| 操作                                                    | 谁可以执行                                                                                                               |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 为实例启用或禁用工作流评审     | 有权访问 **Instance settings** > **Policies** 的实例管理员                                                         |
| 要求实例或单个项目必须评审 | 有权访问 **Instance settings** > **Policies** 的实例管理员                                                         |
| 要求某个项目必须评审                           | 项目管理员                                                                                                              |
| 把工作流提交评审                            | 对该工作流拥有 `workflow:publish` 的用户                                                                              |
| 用更新的版本更新进行中的评审              | 对该工作流拥有 `workflow:publish` 的用户                                                                              |
| 知道某个评审正在进行                        | 能打开该工作流的用户，包括查看者和编辑者。除非同时出现在下方列表中，否则他们无法打开评审详情。 |
| 打开评审详情并出现在 **Inbox** 中             | 请求者、评审上的作者（authors）、被指派的评审者，以及项目管理员或实例管理员。管理员能看到所有评审。        |
| 成为可选择的评审者                                    | 对该工作流至少拥有 `workflow:read` 的用户                                                                        |
| 批准或要求修改                              | 被指派的评审者，或项目管理员或实例管理员。作者除非同时拥有其中一种角色，否则不能做决定。 |
| 不批准而关闭评审                        | 请求者、被指派的评审者，或项目管理员或实例管理员                                                  |

**请求者**（requester）是把工作流提交评审的用户。**作者**（authors）指请求者以及后来向同一个开放评审提交了更新版本的任何人。

## 相关资源

* [管理工作流](/build/manage-workflows/)
* [配置工作流设置](/build/manage-workflows/configure-workflow-settings/)
* [为工作流打标签](/build/manage-workflows/tag-workflows/)
* [收藏条目](/build/manage-workflows/favorite-items/)
* [查看变更历史](/build/manage-workflows/view-change-history/)
* [导出与导入](/build/manage-workflows/export-and-import/)
* [n8n 包](/build/manage-workflows/n8n-packages/)
* [与他人共享](/build/manage-workflows/share-with-others/)
* [保存与发布工作流](/build/understand-workflows/save-and-publish-workflows/)
* [用工作流 diff 对比变更](/administer/use-source-control-and-environments/compare-versions/)
* [管理安全策略](/deploy/host-n8n/configure-n8n/security/manage-security-policies/)
* [理解项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)

