---
title: "在 UI 中设置实例策略"
description: "使用 n8n UI 为整个实例放行或收紧节点与凭据类型。"
---


使用 n8n UI 为整个实例放行或收紧节点与凭据类型。

实例所有者和管理员可以在 n8n UI 中设置针对节点与凭据类型的实例策略。你可以一次更改一个类型，也可以一次更改多个。

:::note
**预览状态**

节点类型策略和凭据类型策略目前处于预览（Preview）阶段，未来版本可能发生变化。请避免在生产环境中依赖它们。Preview 的含义参见 [了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

:::note
**功能可用性**

**Node and credential policies** 设置页面自 2.x 的 n8n 2.50.0 和 3.x 的 n8n 3.4.0 起可用。**Projects decide** 选项和 **Projects** 列自 n8n 3.7.0 起可用。
:::

本页介绍实例策略。要为团队项目单独设置策略，参见 [在 UI 中设置项目策略](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)。UI 不支持的规则参见 [UI 做不到的事](#ui-做不到的事)。

## 打开策略页面

1. 前往 **Instance settings**（实例设置）> **Policies**（策略）。
2. 在 **Access control** 区域，选择 **Node and credential policies** 上的 **Configure**。
3. 选择 **Global instance policy**。

**Node and credential policies** 页面会显示实例策略限制了多少个节点和凭据类型（相对于可用总数）。

## 查找节点或凭据类型

**Global instance policy** 页面有 **Nodes** 和 **Credentials** 两个标签页。每个标签页用表格列出类型，包含这些列：

| 列                                            | 显示内容                                                                                                                                                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**                                      | 节点或凭据类型的显示名称。从 n8n 3.6.0 起，社区节点会在名称下方显示 **Community node**。                                                                      |
| **Access**                                    | **Allowed**、**Restricted** 或 **Projects decide**。                                                                                                                                          |
| **Uses**, **Workflows**, **Active workflows** | 有多少节点使用该类型、分布在多少个工作流中，以及其中有多少工作流处于已激活状态。                                                                                               |
| **Projects**                                  | 有多少团队项目收紧了该类型，例如 **Restricted in 2 projects** 或 **Not restricted in any project**。选择该值可以查看该类型在每个团队项目中的访问状态。 |

查找类型的方法：

* 使用搜索框。它会匹配显示名称和类型名称。
* 使用访问过滤器显示 **All**、**Allowed**、**Projects decide** 或 **Restricted** 类型的类型。每个选项会显示拥有该访问状态的类型数量。
* 在 **Nodes** 标签页，同一个过滤器还有来源区域：**All**、**Built-in** 或 **Community**。来源区域自 n8n 3.6.0 起可用。

## 放行或收紧某个类型

要更改某个类型的访问状态，使用 **Access** 列中的下拉框并选择其中一个选项。n8n 会立即保存更改，没有 **Save** 按钮。

| 访问状态            | 在团队项目中的效果                      |
| ------------------- | -------------------------------------------- |
| **Allowed**         | 放行。项目策略可以收紧它。   |
| **Projects decide** | 在项目策略放行之前保持收紧。 |
| **Restricted**      | 收紧。项目策略无法放行它。 |

n8n 会先移除提到该类型的规则。如果剩余规则已经赋予该类型你所选择的访问状态，n8n 不会添加任何规则；否则，它会为该类型名称添加一条规则。同一个包中的其他类型不受影响。

**Projects decide** 表示实例把该类型委托给团队项目决定。实例管理员可以在[项目策略页面](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)放行它，拥有团队项目 **Admin** 角色的用户可以用 [public API](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/) 放行它。个人项目始终遵循实例策略，因此该类型在那里保持被阻止。在 n8n 3.5 及更早版本中，页面把这种访问状态称为 **Open to project opt-in**。在 n8n 3.5 和 3.6 中，对于由规则委托的类型，页面会以只读方式显示它，你无法选择它。

### 收紧前先确认更改

当你要收紧某个工作流正在使用的类型，或者 n8n 无法加载有多少工作流正在使用它时，n8n 会在保存更改前打开一个确认对话框。对话框会显示：

* 该类型有多少处使用，分布在多少个工作流中。
* 其中多少工作流处于已激活状态。
* 接下来会发生什么：受影响的工作流将无法发布。已发布的工作流保持已发布状态，但它们的执行会失败。

选择 **Restrict** 保存更改，或选择 **Cancel** 保留原来的访问状态。如果没有工作流使用该类型，n8n 会在不弹对话框的情况下保存更改。放行某个类型永远不会弹出对话框。

当你把某个已放行的类型改为 **Projects decide**，且有工作流在使用它、或 n8n 无法加载使用量时，n8n 会先打开一个类似的确认对话框，因为该类型在每个未放行它的项目中都会变为受限。选择 **Let projects decide** 保存更改。把受限类型改为 **Projects decide** 永远不会弹出对话框。

## 一次更改多个类型

要在一步中更改多个类型：

1. 勾选每一行的复选框。表头的复选框会选中当前页的所有行。要选中匹配当前搜索和过滤条件的所有行，选择带行数的 **Select all**。
2. 在出现的工具栏中，选择 **Restrict**、**Let projects decide** 或 **Allow**。

n8n 会用一次写入保存更改：要么更改所有选中的类型，要么什么都不改。翻页、搜索或过滤时，选中状态会保留。

## 查看某个类型的详情

选择一行即可打开该类型的访问对话框。它会显示：

* 该类型的访问状态，以及有多少工作流在使用它。
* 一份你可能需要一并审查的相关节点与凭据类型列表，每一项都带有自己的访问状态。对于 **HTTP Request** 节点，对话框会提示你在 **Credentials** 标签页收紧凭据类型，因为该节点几乎可以带着凭据调用任何 API。
* 从 n8n 3.6.0 起，节点对话框包含一个 **Actions** 标签页。动作（action）与该节点拥有相同的访问状态，你无法单独更改它们。

## 当两位管理员同时更改策略时

每次保存都会携带页面加载时的策略版本。如果另一位管理员先更改了策略，n8n 不会保存你的更改，而是显示 **The policy changed** 警告，并用当前策略重新加载页面。请重新执行你的更改。

如果 **Could not save the policy** 提示页面无法更改该策略，说明该策略使用了多个策略文档，或某个由其他作用域共享的文档。请使用 API 来更改它。

## UI 做不到的事

以下任务请使用 [public API](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)：

* 在 n8n 3.6 及更早版本中，把某个类型委托给项目。
* 更改策略的默认动作。
* 编写带 `package` 选择器的规则，或针对凭据类型的带 `extends` 选择器的规则。
* 更改规则的顺序。
* 更改使用了多个策略文档的策略。

## 相关资源

* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [节点类型策略](/administer/policies-and-limits/control-node-availability/node-type-policies/)
* [凭据类型策略](/administer/policies-and-limits/control-node-availability/credential-type-policies/)
* [在 UI 中设置项目策略](/administer/policies-and-limits/control-node-availability/set-a-project-policy-in-the-ui/)
* [使用 API 设置策略](/administer/policies-and-limits/control-node-availability/set-a-policy-with-the-api/)
