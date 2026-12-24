---
title: "在 UI 中设置项目策略"
description: "使用 n8n UI 为团队项目设置自己的节点与凭据策略：收紧类型、放行实例交给项目决定的类型，以及删除策略。"
---


使用 n8n UI 为团队项目设置自己的节点与凭据策略：收紧类型、放行实例交给项目决定的类型，以及删除策略。

项目策略让实例所有者或管理员可以在实例策略之上，为单个团队项目调整节点与凭据类型的访问。项目策略可以收紧实例放行的任何类型，也可以放行实例设为 **Projects decide** 的类型，但不能放行实例收紧的类型。

:::note
**预览状态**

节点类型策略和凭据类型策略目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它们。Preview 的含义参见 [了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**功能可用性**

项目策略页面自 n8n 3.7.0 起可用。n8n 3.4.1 到 3.5 中存在这些页面的功能较少的早期版本。在 n8n 3.6 中，请使用 [public API](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/) 设置项目策略。
:::

只有实例所有者和管理员可以使用这些页面。拥有项目 **Admin** 角色的用户可以用 [public API](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/) 设置自己项目的策略。个人项目始终遵循实例策略，不能有自己的策略。完整规则参见 [实例策略与项目策略如何叠加](/administer/policies-and-limits/control-node-availability/#how-instance-and-project-policies-combine)，实例策略参见 [在 UI 中设置实例策略](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)。

## 添加项目策略

1. 前往 **Instance settings**（实例设置）> **Policies**（策略），选择 **Node and credential policies** 上的 **Configure**。
2. 在 **Projects** 区域，选择 **Add project policy**。
3. 在 **Project** 中选择一个团队项目。列表只显示还没有策略的团队项目。
4. 选择 **Add policy**。

n8n 会打开该项目的策略页面。在你为项目更改任何内容之前，新策略会跟随实例策略。如果每个团队项目都已经有策略，**Add project policy** 会被禁用。

**Projects** 区域最多显示四个拥有自己策略的团队项目，最近更新的排在最前面。要查看所有团队项目，选择 **View all**。

## 在项目中放行或收紧某个类型

要打开某个项目的策略，前往 **Instance settings** > **Policies** > **Node and credential policies**，在 **Projects** 区域或 **Project policies** 页面中选择该项目。

策略页面有 **Nodes** 和 **Credentials** 两个标签页。每个标签页用表格列出类型，包含这些列：

| 列                                            | 显示内容                                                                                                           |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Name**                                      | 节点或凭据类型的显示名称。                                                                |
| **Access**                                    | 该类型在此项目中的访问状态。                                                                         |
| **Set by**                                    | 决定该访问状态的策略：**Instance**、**This project** 或 **Locked by instance**。                     |
| **Uses**, **Workflows**, **Active workflows** | 此项目中有多少节点使用该类型、分布在多少个工作流中，以及其中多少工作流处于已激活状态。 |

要更改某个类型的访问状态，使用 **Access** 列中的下拉框。n8n 会立即保存更改，没有 **Save** 按钮。要一次更改多个类型，勾选它们的复选框，然后在出现的工具栏中选择 **Restrict** 或 **Allow**。

你能选择什么取决于实例策略：

* 实例上是 **Allowed**：可以选择 **Allowed** 或 **Restricted**。
* 实例上是 **Projects decide**：选择 **Allowed** 为此项目开启该类型，或保持 **Restricted by default**。
* 实例上是 **Restricted**：该行显示 **Locked by instance**，你无法更改它，也无法在批量更改中选中它。悬停在访问状态上可以查看原因。

如果项目策略中的某条规则放行了实例收紧的类型，页面会显示警告，说明该规则无法生效。这种情况可能发生在项目策略是通过 API 设置的、或实例策略后来发生了变化的时候。

选择一行即可打开该类型在此项目中的访问对话框。

### 在项目中收紧类型前先确认更改

当你要收紧此项目中的工作流正在使用的类型时，n8n 会在保存更改前打开一个确认对话框。它与[实例策略页面的确认对话框](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/#review-a-change-before-you-restrict)类似，但只统计此项目中的使用量。选择 **Restrict** 保存更改，或选择 **Cancel** 保留原来的访问状态。

## 删除项目策略

删除项目策略后，n8n 会移除该项目的节点规则和凭据规则，项目重新遵循实例策略。此操作无法撤销。

从项目的策略页面删除策略：

1. 前往 **Instance settings** > **Policies** > **Node and credential policies**，选择该项目。
2. 选择 **Policy actions**，然后选择 **Delete policy**。
3. 在确认对话框中选择 **Delete policy**。

从 **Project policies** 页面删除一条或多条策略：

* 对于单个项目，在行菜单中选择 **Delete policy**。
* 对于多个项目，勾选它们的复选框并选择 **Delete**。只有拥有自己策略的项目才有复选框。

如果在你打开页面之后另一位管理员更改了策略，n8n 不会删除它，而是显示 **The policy changed** 并加载当前策略。请先核对策略，再重新删除。

## 查看每个项目的策略

**Project policies** 页面先列出实例策略，再列出每个团队项目。要打开它，前往 **Instance settings** > **Policies** > **Node and credential policies**，并在 **Projects** 区域选择 **View all**。表格包含这些列：

| 列                         | 显示内容                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Project**                | 团队项目的名称及其成员数量。                                                         |
| **Set by**                 | 项目有自己的策略时显示 **Project policy**；遵循实例策略时显示 **Instance policy**。 |
| **Nodes**, **Credentials** | 项目中放行和收紧的节点类型与凭据类型数量。                             |
| **Updated**                | 项目策略上次更改的时间。                                                                           |

使用搜索框查找项目，使用过滤器只显示有或没有自己策略的项目。要打开某条策略，选择其所在行，或在行菜单中选择 **Edit policy**。

### 在每个项目中检查某个节点或凭据的访问状态

要查看某个节点或凭据类型在哪里可用，在 **Check access to a node or credential** 中搜索它。n8n 会添加一列，显示该类型在每个项目中的访问状态。每个值下方会显示访问状态的来源：

* **Locked by instance**：实例策略收紧了该类型。
* **Set by this project**：由项目策略中的某条规则决定。
* **From the instance**：该项目在此类型上遵循实例策略。

**Global instance policy** 页面从另一个角度展示同样的信息：它的 **Projects** 列统计每个类型被多少团队项目收紧。参见 [查找节点或凭据类型](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/#find-a-node-or-credential-type)。

## 项目中的构建者会看到什么

当项目策略收紧了某个节点或凭据类型时，该项目中的构建者会看到它处于受限状态。他们无法添加它、无法发布使用它的工作流，也无法运行该工作流。构建者在编辑器中看到的内容，参见 [节点类型策略](/administer/policies-and-limits/control-node-availability/node-type-policies/#what-users-see-when-a-node-is-blocked-in-the-editor)和 [凭据类型策略](/administer/policies-and-limits/control-node-availability/credential-type-policies/#what-users-see-when-a-credential-type-is-blocked)。

构建者可以联系管理员申请访问权限。对于被项目策略收紧的类型，或实例交给项目决定的类型，他们会看到 **Contact project admin**，n8n 会列出项目中拥有 **Admin** 角色的成员。如果项目中没有这样的成员，n8n 会改为列出实例所有者和管理员。所有情形参见 [向管理员申请被阻止类型的访问权限](/administer/policies-and-limits/control-node-availability/#ask-an-admin-for-access-to-a-blocked-type)。

## 相关资源

* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [节点类型策略](/administer/policies-and-limits/control-node-availability/node-type-policies/)
* [凭据类型策略](/administer/policies-and-limits/control-node-availability/credential-type-policies/)
* [在 UI 中设置实例策略](/administer/policies-and-limits/control-node-availability/set-a-policy-in-the-ui/)
* [使用 API 设置策略](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)
* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
