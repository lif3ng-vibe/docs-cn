---
title: "了解实例角色"
description: "n8n 实例角色"
---


n8n 实例角色

每个用户拥有一个实例角色。实例角色决定该用户在整个 n8n 实例范围内的权限和访问。

内置实例角色有四种：Owner、Admin、Member 和 Chat user。如果它们满足不了你的需要，你可以创建带细粒度权限的[自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)。

:::note
**功能可用性**

**Owner** 和 **Member** 实例角色在以下可用：

* **n8n Cloud**：所有套餐
* **自托管**：所有版本

**Admin** 和 **Chat user** 实例角色在以下可用：

* **n8n Cloud**：Pro、企业版
* **自托管**：Business、企业版

Chat user 角色需要启用聊天（Chat）功能。
:::

:::note
**为所有者创建一个 Member 角色账户**

n8n 建议所有者为自己再创建一个 **Member** 角色的账户。所有者可以查看和编辑所有工作流、凭据和项目，但无法看出某个工作流是谁创建的，因此如果以所有者身份构建和编辑工作流，就有覆盖他人工作的风险。
:::

| 权限                                                                                             | Owner | Admin | Member | Chat user |
| ------------------------------------------------------------------------------------------------------ | ----- | ----- | ------ | --------- |
| 管理自己的邮箱和密码                                                                          | ✅     | ✅     | ✅      | ✅         |
| 管理自己的工作流                                                                                   | ✅     | ✅     | ✅      | ❌         |
| 查看、创建和使用标签                                                                             | ✅     | ✅     | ✅      | ❌         |
| 删除标签                                                                                            | ✅     | ✅     | ❌      | ❌         |
| 查看和共享所有工作流                                                                           | ✅     | ✅     | ❌      | ❌         |
| 查看、编辑和共享所有凭据                                                                  | ✅     | ✅     | ❌      | ❌         |
| 设置和使用[源码管理](/administer/use-source-control-and-environments/) | ✅     | ✅     | ❌      | ❌         |
| 创建[项目](/administer/manage-users-and-access/organize-work-in-projects/) | ✅     | ✅     | ❌      | ❌         |
| 查看所有项目                                                                                      | ✅     | ✅     | ❌      | ❌         |
| 添加和移除用户                                                                                   | ✅     | ✅     | ❌      | ❌         |
| 访问 n8n Cloud 控制台                                                                           | ✅     | ❌     | ❌      | ❌         |

## 分配实例角色 <a id="assign-an-instance-role"></a>

实例所有者和实例管理员可以更改用户的实例角色。

分配实例角色的步骤：

1. 进入**实例设置** > **用户**。
2. 找到要更新的用户。
3. 选择该用户当前的角色，打开角色下拉框。
4. 选择新角色。

你不能更改自己的角色或所有者的角色。当 SAML 或 OIDC 在分配实例角色时，n8n 会阻止在**实例设置** > **用户**中更改角色。参考[验证用户身份](/administer/manage-users-and-access/verify-user-identity/)。

要分配自定义实例角色，参考[给用户分配自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/#assign-a-custom-instance-role-to-users)。

## Chat user 角色

Chat user 角色面向只需要通过聊天（Chat）使用 n8n 的人。聊天用户不能构建工作流，也不能访问 n8n 的其他功能。

**聊天用户可以**：

* 在聊天中发送消息。
* 创建、编辑和删除自己的聊天智能体。
* 在聊天中运行共享给他们的工作流和智能体。

**聊天用户不能**：

* 创建、查看或编辑工作流或凭据。
* 创建项目，或查看自己不属于的项目。
* 创建 API 密钥。
* 使用部分聊天工具类型。详情参考聊天文档。

启用聊天功能后，聊天用户登录时 n8n 会为他们打开聊天界面。

**把用户的角色改为或改出 Chat user**

把用户的角色改为 Chat user 会带来以下影响：

* n8n 会把该用户从所有与他人共享的项目中移除。如果该用户是某个项目的唯一管理员，n8n 会阻止更改。请先给该项目指派另一位管理员。
* 该用户的个人项目变为只读。
* n8n 会删除该用户的所有 API 密钥。
* 把聊天用户改为其他角色后，该用户会重新拥有其个人项目的所有权。n8n 不会恢复该用户成为聊天用户时失去的项目或 API 密钥。

## 自定义实例角色 <a id="custom-instance-roles"></a>

如果内置角色满足不了你的访问需求，你可以创建带细粒度权限的自定义实例角色。自定义实例角色让你可以授予特定的实例级能力（例如管理用户、标签或 API 密钥），而不必给出完整的 Admin 权限。

创建和管理方法参考[创建自定义实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/create-custom-instance-roles/)。

## 相关资源

* [管理用户与访问](/administer/manage-users-and-access/)
* [设置用户管理](/administer/manage-users-and-access/manage-users/set-up-user-management/)
* [添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
* [遵循最佳实践](/administer/manage-users-and-access/follow-best-practices/)
