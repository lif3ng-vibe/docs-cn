---
title: "晋升权限"
description: "谁可以使用环境晋升、应用和批准变更，以及可以分配给项目角色的晋升作用域。"
---


谁可以使用环境晋升、应用和批准变更，以及可以分配给项目角色的晋升作用域。

实例所有者和管理员可以执行所有晋升操作。项目管理员和编辑员可以在自己的项目里晋升、应用和审查变更。要把这些项目级操作交给其他人，请把他们加入一个自定义项目角色。n8n 通过一种称为晋升作用域（promotion scope）的权限控制每个操作。

:::note
**功能可用性**

环境在以下套餐可用：

* **n8n Cloud：**企业版
* **自托管：**企业版

环境自 n8n 2.47.0 起可用。本页介绍的是环境（Environments），而不是当前默认的源码管理功能[环境（Classic）](/administer/use-source-control-and-environments/)。项目级晋升权限自 n8n 3.8.0 起可用。在更早的版本中，只有实例所有者和实例管理员可以晋升、应用和审查晋升。
:::

:::note
**预览状态**

环境目前处于预览（Preview）阶段，未来版本可能发生变化。在为生产实例配置之前，请先在测试实例上试用。关于预览阶段的含义，参见[了解功能可用性](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed)。
:::

## 实例级与项目级操作

有些晋升操作作用于整个实例，另一些则作用于某个团队项目内部。

实例所有者和实例管理员可以做所有事情，包括实例级操作：

* 设置环境和提供方。
* 晋升或应用整个实例。
* 应用时添加缺失的项目。
* 查看并批准所有晋升审查。

项目管理员和项目编辑员可以在其拥有该角色的项目内：

* 晋升该项目中的变更。
* 把变更应用到该项目。
* 查看并批准该项目的晋升审查。

项目查看者没有任何晋升作用域。要在不授予完整管理员或编辑员角色的前提下开放这些项目级操作，请使用[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。

## 晋升作用域

n8n 用八个作用域控制晋升。前四个是实例级的，属于实例所有者和管理员。后四个作用于项目内部，因此可以分配给项目角色。

| 作用域                          | 角色编辑器中的名称 | 允许的操作                                     | 层级     |
| ------------------------------- | ----------------------- | ---------------------------------------------- | -------- |
| `promotions:manageEnvironments` | —                       | 创建和更改环境                                 | 实例     |
| `promotions:readEnvironments`   | —                       | 查看环境                               | 实例     |
| `promotions:manageProviders`    | —                       | 创建和更改 Git 提供方                | 实例     |
| `promotions:readProviders`      | —                       | 查看 Git 提供方                             | 实例     |
| `promotions:promote`            | **晋升**             | 把一个项目的变更晋升到环境  | 项目     |
| `promotions:apply`              | **应用**             | 把环境的变更应用到一个项目  | 项目     |
| `promotions:readReviews`        | **查看审查**        | 在收件箱中查看一个项目的晋升审查 | 项目     |
| `promotions:approveReviews`     | **批准审查**     | 批准一个项目的晋升审查          | 项目     |

## 默认角色

晋升作用域随内置角色提供：

* **实例所有者和实例管理员**：全部八个作用域，覆盖所有项目。
* **项目管理员和项目编辑员**：在他们拥有角色的项目里拥有 `promotions:promote`、`promotions:apply`、`promotions:readReviews` 和 `promotions:approveReviews`。
* **项目查看者**：没有。

实例级的晋升和应用，以及应用时添加缺失的项目，始终由实例所有者和管理员执行。项目管理员或编辑员无法执行这些操作，即使通过 API 密钥也不行。

:::caution
默认情况下，每个项目管理员和编辑员都可以批准同一项目中其他成员的晋升审查。要限制谁能批准，请给成员分配一个不含**批准审查**的自定义项目角色。
:::

## 用于晋升的自定义项目角色

要在不授予完整项目管理员或编辑员角色的前提下开放晋升权限，请把项目级作用域加入一个[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)。例如，一个审查者角色拥有**查看审查**和**批准审查**。

晋升作用域依赖其他项目权限。角色编辑器会在每个作用域的提示（tooltip）里列出它们。请在同一个角色中一并勾选：

* **批准审查**需要**查看审查**，因为你无法批准自己看不到的审查。
* **晋升**也需要**查看审查**，因为 n8n 在晋升前会检查是否有进行中的审查。它还需要项目上的**查看**和**导出**、工作流上的**导出**，以及文件夹和数据表上的**查看**。
* **应用**也需要项目上的**查看**和**导出**、工作流上的**导出**，以及文件夹、数据表和凭据上的**查看**。写入每项变更还需要相应的文件夹和工作流权限，更新凭据的名称、描述或表达式字段还需要凭据上的**编辑**。

## 审查可见性与批准

更改[晋升审查设置](/administer/environments/promotion-reviews/#promotion-reviews-settings)需要 `promotions:manageEnvironments`。

谁能看到并批准一次晋升审查，取决于审查所属的项目：

* 一次审查只会出现在其项目中拥有 `promotions:readReviews` 的人的**收件箱**里。实例所有者和管理员能看到所有审查。
* 批准需要在该审查所属项目中拥有 `promotions:approveReviews`。来自实例级晋升的审查需要实例所有者或管理员来批准。
* 你无法批准包含你自己执行的晋升的审查，除非你是实例所有者或管理员。如果项目里没有其他成员拥有 `promotions:approveReviews`，则由实例所有者或管理员批准该审查。
* 在审查所属项目中拥有 `promotions:approveReviews` 的任何人都可以关闭那里的任何审查，包括其他成员的审查。发起人也可以关闭自己的审查。

要了解审查从头到尾如何运作，参见[晋升审查](/administer/environments/promotion-reviews/)。

## API 密钥上的晋升作用域

成员可以把 `promotions:promote`、`promotions:apply` 和 `promotions:readReviews` 添加到自己的 API 密钥。`promotions:approveReviews` 不能添加到 API 密钥，因此请在 n8n 中批准审查。密钥在其所有者的角色允许该操作的每个项目中生效，因此它只能晋升其所有者能晋升的项目。晋升或应用整个实例仍需要实例所有者或管理员。

promotions API 的两个细节会影响现有脚本：

* `PATCH /api/v1/promotions/settings` 取代了 `PUT`。只发送你想修改的设置，n8n 会保留其余部分。
* 变更详情会略过调用者无法读取的凭据，并在 `missingKeys` 中列出它们。

## 相关资源

* [环境](/administer/environments/)
* [规划你的环境](/administer/environments/plan-your-environments/)
* [晋升变更](/administer/environments/promote-changes/)
* [应用变更](/administer/environments/apply-changes/)
* [晋升审查](/administer/environments/promotion-reviews/)
* [保护生产实例](/administer/environments/protect-a-production-instance/)
* [创建自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)
* [已知限制](/administer/environments/known-limitations/)
