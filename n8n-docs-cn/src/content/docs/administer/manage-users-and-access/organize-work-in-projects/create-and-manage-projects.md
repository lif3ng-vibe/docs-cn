---
title: "创建与管理项目"
description: "在 n8n 中创建项目、添加和移除项目成员、删除项目以及收藏项目。"
---


在 n8n 中创建项目、添加和移除项目成员、删除项目以及收藏项目。

创建一个项目来分组工作流和凭据，然后管理谁能访问它，以及删除它时其中的数据如何处理。

:::note
**功能可用性**

团队项目在以下套餐可用：

* **n8n Cloud：**Starter（1 个项目）、Pro（3 个项目）、企业版（不限数量）
* **自托管：**Business（6 个项目）、企业版（不限数量）

社区版和注册社区版不提供团队项目。
:::

## 创建项目 <a id="create-a-project"></a>

实例所有者和实例管理员可以创建项目。

创建项目的步骤：

1. 选择<img src="/img/bHVzLnBuZw-plus.png" alt="加号图标" data-size="line"> **添加项目**。
2. 填写项目设置。
3. 选择**保存**。

## 在项目中添加和移除用户 <a id="add-and-remove-users-in-a-project"></a>

项目管理员可以添加和移除用户。

把用户加入项目的步骤：

1. 选择该项目。
2. 选择**项目设置**。
3. 在**项目成员**下浏览用户，或按用户名或电子邮件地址搜索。
4. 选择要添加的用户。
5. 检查[角色类型](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)，必要时更改。
6. 选择**保存**。

把用户移出项目的步骤：

1. 选择该项目。
2. 选择**项目设置**。
3. 在要移除的用户旁选择**选项菜单**<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单图标" data-size="line">，然后选择**移除用户**。
4. 选择**保存**。

## 删除项目 <a id="delete-a-project"></a>

删除项目的步骤：

1. 选择该项目。
2. 选择**项目设置**。
3. 选择**删除项目**。
4. 选择该项目的工作流、凭据和数据表如何处理。可以选：
   * **把其中的工作流、凭据和数据表转移到另一个项目**：n8n 会提示你选择接收数据的目标项目。
   * **删除其中的工作流、凭据和数据表**：n8n 会提示你确认要删除项目中的全部数据。

:::danger
**通过 API 删除项目**

通过 n8n UI 删除项目时，n8n 会询问项目的工作流、凭据和数据表如何处理。公共 API 则不会。用 API 删除项目（`DELETE /projects/{projectId}`）时，n8n 会永久删除其工作流、凭据和数据表。

要保留这些数据，请先把它们转移到另一个项目。你也可以在 UI 中删除项目并选择转移数据。API 端点和参数的完整最新信息参考 [API 参考](/connect/n8n-api/access-and-organization/projects/)。
:::

## 收藏项目 <a id="favorite-a-project"></a>

你可以收藏一个团队项目，把它置顶以便快速访问。打开项目并选择项目标题栏中的星形图标，或选择其**选项菜单**<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单图标" data-size="line">并选择**收藏**。详情参见[收藏条目](/build/manage-workflows/favorite-items/)，其中介绍了如何用同样的方式收藏工作流、文件夹和数据表。

## 相关资源

* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
* [移动工作流与凭据](/administer/manage-users-and-access/organize-work-in-projects/move-workflows-and-credentials/)
* [了解项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)
