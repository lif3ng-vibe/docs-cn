---
title: "添加和移除用户"
---


邀请用户到你的 n8n 实例、重发待处理的邀请，以及删除不再需要的用户。

:::note
**功能可用性**

用户管理（包括添加和移除用户）在以下套餐可用：

* **n8n Cloud**：Starter、Pro、企业版
* **自托管**：社区版、注册社区版、Business、企业版
  :::

添加和移除用户需要你是实例所有者或实例管理员。在企业版中，拥有**成员** > **管理**权限的自定义实例角色也可以。

**实例设置** > **用户**页面显示所有用户，包括邀请尚未被接受的用户。

如果你在企业版上启用了带 SCIM 的 SAML 或 OIDC 单点登录，你的身份提供方可以替你创建、更新和停用 n8n 用户。参见[使用 SCIM 置备用户](/administer/manage-users-and-access/verify-user-identity/provision-users-with-scim/)。

## 邀请用户 <a id="invite-a-user"></a>

1. 使用拥有 **Owner** 或 **Admin** 实例角色、或拥有**成员** > **管理**权限的自定义实例角色的账户登录你的 n8n 实例。在 n8n Cloud 上，如果你正在 n8n Cloud 控制台里，请在**概览**页面选择**打开实例**。
2. 在左侧菜单底部选择**实例设置**。
3. 选择**用户**，进入**用户**页面。
4. 选择**邀请**。
5. 输入新用户的电子邮件地址。
6. 选择**邀请用户**。n8n 会发送一封带有加入链接的邮件给新用户。

## 给待处理用户重发邀请 <a id="resend-an-invitation-to-a-pending-user"></a>

选择该用户旁边的**选项菜单**<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单图标" data-size="line">，然后选择**重发邀请**。

## 删除用户 <a id="delete-a-user"></a>

1. 在想删除的用户旁选择**选项菜单**<img src="/img/ZW51LnBuZw-three-dot-options-menu.png" alt="选项菜单图标" data-size="line">，然后选择**删除用户**。
2. 确认要删除该用户。
3. 如果该用户是活跃用户，n8n 会询问其数据如何处理。请选择以下之一：
   * **把他们的工作流、凭据和数据表转移给另一个用户或项目**：n8n 会提示你选择接收数据的目标用户或项目。
   * **删除他们的工作流、凭据和数据表**：n8n 会永久删除这些数据。

:::caution
**通过 API 删除用户**

使用 API（`DELETE /users/{userId}`）删除用户时，如果不传入 `transferId` 查询参数，n8n 会永久删除其数据。请把 `transferId` 设为接收数据转移的目标项目的 ID。完整且最新的信息参考 [API 参考](/connect/n8n-api/access-and-organization/users/)。
:::

## 相关资源

* [管理用户](/administer/manage-users-and-access/manage-users/)
* [设置用户管理](/administer/manage-users-and-access/manage-users/set-up-user-management/)
* [了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)
