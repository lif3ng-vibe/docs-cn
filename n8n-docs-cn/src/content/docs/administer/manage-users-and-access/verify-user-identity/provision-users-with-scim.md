---
title: "使用 SCIM 配置用户"
description: "使用 SCIM 2.0 从 Okta、Microsoft Entra ID 等身份提供方自动创建、更新和停用 n8n 用户。"
---


使用 SCIM 2.0 从 Okta、Microsoft Entra ID 等身份提供方（IdP）自动创建、更新和停用 n8n 用户。

SCIM 配置（provisioning）让你的身份提供方自动创建、更新和停用 n8n 用户账户，你无需再手动添加或移除用户。

:::note
**功能可用性**

SCIM 配置自 n8n 2.50.0 起在企业版套餐中可用。
:::

SCIM（System for Cross-domain Identity Management）是一种开放标准，IdP 用它在所连接的应用之间保持用户账户同步。n8n 支持 SCIM 2.0，可与 Okta、Microsoft Entra ID 等 IdP 协同工作。

当有人加入你的组织、更改姓名或邮箱、或者离开时，你只需在 IdP 中做一次修改，IdP 随后会把这次变更发送给 n8n。

## SCIM 管什么，SSO 管什么

n8n 中的 SCIM 管理用户账户生命周期：创建、更新和停用账户。SCIM 目前不管理角色。单点登录（SSO）负责登录以及所有角色。

| 事项             | 由谁管理                         | 说明                                                                                                                              |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 登录          | SSO                              | SAML 或 OIDC。                                                                                                                        |
| 账户创建 | SCIM                             | 当你把用户分配给 n8n 应用时，IdP 会创建账户。n8n 创建新账户时始终使用 Member 实例角色。 |
| 姓名与邮箱   | SCIM                             | n8n 会使其与你的 IdP 保持同步。                                                                                                |
| 实例角色    | SSO 角色分配，或管理员 | SCIM 只管理用户生命周期，不管理角色。新账户默认为 Member，之后的变更来自 SSO 或管理员。      |
| 项目角色    | SSO 角色分配，或管理员 | SCIM 目前不管理项目访问权限。                                                                                        |
| 停用     | SCIM                             | n8n 会禁用该账户。用户的个人项目和工作流保持不变。                                                   |
| 删除         | 取消配置（deprovisioning）策略            | 参见 [当 IdP 删除用户时会发生什么](#当-idp-删除用户时会发生什么)。                                         |

如果你的 IdP 发送 `roles` 属性，n8n 会接受但忽略其值。这意味着 IdP SCIM 设置里的角色映射不会报错，但也不会改变 n8n 中的任何东西。要通过 IdP 管理角色，请为 [SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/#instance-and-project-access-provisioning) 或 [OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/set-up-oidc/#instance-and-project-access-provisioning) 设置角色分配。用户用 SSO 登录时，n8n 会应用这些角色。

## 设置 SCIM 之前的准备

要使用 SCIM 配置，你需要：

* n8n 企业版套餐。
* 管理 SCIM 的权限。实例所有者和实例管理员可以管理 SCIM。
* 已设置并启用 SAML 或 OIDC 单点登录。没有它就无法开启 SCIM。SCIM 不能与 LDAP 一起使用。要设置 SSO，参见 [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/) 或 [设置 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/set-up-oidc/)。

## 在 n8n 中开启 SCIM

1. 在 n8n 中，前往 **Instance settings**（实例设置）> **Authentication**（身份验证）> **Single sign-on (SSO)**（单点登录）。
2. 在 SCIM 区域，把 **SCIM provisioning** 设为 **Enabled**，然后选择 **Save settings**。n8n 会创建令牌。
3. 复制**bearer token**（持有者令牌）。n8n 只显示一次令牌，所以离开页面前请先把它存到安全的地方。
4. 复制 **SCIM base URL**（SCIM 基础 URL）。它通常是这种格式：`https://<your-n8n-domain>/scim/v2`。

n8n 对整个实例只用一个 SCIM 令牌，而不是每个管理员一个。

## 连接你的身份提供方

具体步骤因 IdP 而异，而且会随时间变化。请把下面的步骤当作指引，细节以你 IdP 的文档为准。

### 连接 Okta

1. 在 Okta Admin Console 中，把 n8n 添加为使用 SCIM 2.0 配置的应用。
2. 在该应用的 SCIM 连接设置中，填入来自 n8n 的 SCIM 基础 URL 和持有者令牌。
3. 开启这些配置功能：**Create Users**、**Update User Attributes** 和 **Deactivate Users**。
4. 把人员或组分配给 n8n 应用。Okta 会为每个被分配的人创建一个 n8n 账户。

你不需要在 Okta 中为 SCIM 映射角色。

### 连接 Microsoft Entra ID

1. 在 Microsoft Entra 管理中心，打开你的 n8n 企业应用并设置自动配置。
2. 把 **Tenant URL** 设为 SCIM 基础 URL，把 **Secret Token** 设为来自 n8n 的持有者令牌。
3. 选择 **Test Connection**。
4. 把 **Provisioning Status** 设为 **On**。
5. 把用户分配给该应用。Entra ID 会在下一个配置周期把他们同步到 n8n。

## 你在 IdP 中变更用户时会发生什么

| 你在 IdP 中的操作                | n8n 中的结果                                                                                                          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 你把用户分配给 n8n 应用  | n8n 以 Member 实例角色创建账户。                                                                 |
| 你更改了用户的姓名或邮箱 | n8n 更新该账户。                                                                                               |
| 你更改了用户的角色或组 | 通过 SCIM 不会有任何变化。如果启用了 SSO 角色分配，角色会在用户下次用 SSO 登录时更新。 |
| 你取消分配或停用某用户 | n8n 禁用该账户。用户的个人项目和工作流保留。n8n 不会转移或删除任何内容。     |
| 你删除某用户                 | n8n 应用取消配置策略。默认行为是禁用账户。                                          |

n8n 禁用账户之后，管理员可以手动转移或删除被禁用用户的工作流。具体做法参见 [删除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/#delete-a-user)。

### 当 IdP 删除用户时会发生什么

大多数 IdP 会停用用户而不是删除用户。Okta 从不发送删除请求：取消分配用户就是停用他们。只有当你永久删除用户时，Entra ID 才会发送删除请求。

n8n 收到删除请求后，会应用取消配置策略。默认情况下，n8n 会以与停用相同的方式禁用账户。目前 n8n UI 中还没有更改取消配置策略的设置。

n8n 会保护某些账户免受 SCIM 变更的影响：

* SCIM 可以禁用管理员，但永远不会删除管理员。
* SCIM 不能更改实例所有者的邮箱或用户名，也不能停用或删除实例所有者。如果 IdP 尝试这样做，n8n 会向它返回 `403` 错误。

## 管理 SCIM 令牌

实例所有者和实例管理员可以轮换 SCIM 令牌。要管理令牌，前往 **Instance settings** > **Authentication** > **Single sign-on (SSO)**。令牌创建后，n8n 只显示它的最后四个字符。

轮换会创建一个新令牌并替换旧令牌。请立即在 IdP 中更新令牌，否则配置请求会失败。

## 关闭 SCIM 或 SSO

如果你关闭 SCIM：

* n8n 会以 `403` 错误拒绝来自 IdP 的配置请求。
* 现有用户会留在 n8n 中，仍能用 SSO 登录。
* 与之前一样，用户登录时角色仍来自 SSO 角色分配。

如果你关闭 SSO：

* n8n 也会关闭 SCIM，IdP 的配置请求会收到 `403` 错误。
* n8n 会保留 SCIM 令牌和设置。
* 现有用户会留在 n8n 中。
* SSO 关闭期间，管理员可以在 n8n 中手动更改角色。

重新开启 SSO 并不会重新开启 SCIM。你需要自己再次开启 SCIM。你的原始令牌仍然有效，所以无需更新 IdP。

## 限制

SCIM 配置目前有以下限制：

* SCIM 不会设置实例或项目角色。请改用 SSO 角色分配。
* n8n 不支持 SCIM 组。你的 IdP 可以把一个组分配给 n8n 应用来配置其成员，但 n8n 不会创建或同步组。
* 没有用于更改取消配置策略的 UI。

## 相关资源

* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
* [要求双因素认证](/administer/manage-users-and-access/verify-user-identity/require-two-factor-auth/)
* [连接 LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)
* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)
