---
title: "管理用户与访问"
description: "n8n 中的用户管理"
---


n8n 中的用户管理

n8n 的用户管理让你可以邀请他人到你的 n8n 实例中工作。它包括：

* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)：两步验证（2FA）、LDAP、SAML 或 OIDC
* [添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
* 四个内置[实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)：**Owner**、**Admin**、**Member** 和 **Chat user**（**Admin** 和 **Chat user** 在 n8n Cloud Pro 与企业版、自托管 Business 与企业版中可用），外加自定义实例角色
* 用于分组工作流和凭据的[项目](/administer/manage-users-and-access/organize-work-in-projects/)
* 三个内置[项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-project-roles/)：**Project Admin**、**Project Editor** 和 **Project Viewer**。它们控制用户在单个项目内能做什么，同一用户在不同项目中可以拥有不同角色。你也可以创建[自定义项目角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-project-roles/)

:::note
**隐私**

用户管理功能不会把电子邮件或用户名等个人信息发送给 n8n。
:::

开始使用请先阅读[设置用户管理](/administer/manage-users-and-access/manage-users/set-up-user-management/)。它涵盖 n8n Cloud 和自托管实例。

## 本节内容

* [管理用户](/administer/manage-users-and-access/manage-users/)：设置用户管理、邀请用户和删除用户。
* [在项目中组织工作](/administer/manage-users-and-access/organize-work-in-projects/)：分组工作流和凭据、添加项目成员，以及在项目之间移动工作。
* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)：用实例角色、项目角色和自定义角色控制访问。
* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)：要求两步验证，或接入 LDAP、SAML 或 OIDC。
* [遵循最佳实践](/administer/manage-users-and-access/follow-best-practices/)：用户管理最佳实践。

## 相关资源

* [Administer](/administer/readme/)
* [设置策略与限制](/administer/policies-and-limits/)
* [使用源码管理与环境](/administer/use-source-control-and-environments/)
* [管理凭据](/administer/manage-credentials/)
* [观测与日志](/administer/observe-and-log/)
