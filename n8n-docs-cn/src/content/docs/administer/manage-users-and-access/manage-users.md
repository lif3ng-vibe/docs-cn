---
title: "管理用户"
description: "在 n8n 中设置用户管理、邀请用户和删除用户。"
---


在 n8n 中设置用户管理、邀请用户和删除用户。

你在**实例设置** > **用户**页面管理谁可以访问你的 n8n 实例。该页面列出所有用户，包括邀请尚未被接受的用户。

:::note
**功能可用性**

用户管理（包括添加和移除用户）在以下套餐可用：

* **n8n Cloud：**Starter、Pro、企业版
* **自托管：**社区版、注册社区版、Business、企业版
  :::

## 谁可以管理用户 <a id="who-can-manage-users"></a>

你的[实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)决定你能否添加和移除用户，以及能否设置用户管理：

* **所有者和管理员**：可以邀请用户、重发邀请、删除用户。在没有管理员角色的套餐上，只有所有者能做这些事。
* **成员和聊天用户（Chat user）**：不能添加或移除用户。
* **自定义实例角色**：在企业版中，你可以给某个角色授予**成员** > **管理**权限，让该角色的用户无需成为管理员即可邀请、移除和更新用户。参考[创建自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)。

用户管理由所有者首次设置。n8n 不允许删除所有者。

如果你的认证方式是 SSO，用户由你的身份提供方管理，n8n 会阻止邀请。使用 SCIM 的部分 SAML 和 OIDC 配置是例外。参考[验证用户身份](/administer/manage-users-and-access/verify-user-identity/)。

## 本节内容

* [设置用户管理](/administer/manage-users-and-access/manage-users/set-up-user-management/)：在 n8n Cloud 或自托管实例上设置用户管理。
* [添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)：邀请用户、重发待处理邀请和删除用户。

## 相关资源

* [管理用户与访问](/administer/manage-users-and-access/)
* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)
* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
* [节点与凭据策略](/administer/policies-and-limits/control-node-availability/)
* [遵循最佳实践](/administer/manage-users-and-access/follow-best-practices/)
