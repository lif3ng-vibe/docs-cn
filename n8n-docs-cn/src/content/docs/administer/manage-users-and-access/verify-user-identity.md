---
title: "验证用户身份"
---


确认谁在登录你的 n8n 实例，从两步验证到基于目录的单点登录。

在 n8n 中，进入**实例设置** > **认证**，查看实例的登录方式。该页面列出单点登录（SSO）和 LDAP，标出当前生效的方式，并显示是否强制要求两步验证。

* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [连接 LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)

## 同一时间只用一种登录方式

一个 n8n 实例同一时间只能使用 SAML、OIDC 或 LDAP 中的一种，并且只对应一个身份提供方（IdP）。要使用多个 IdP，请用一个能把它们联合起来的身份代理（identity broker），例如 Okta，然后用 SAML 或 OIDC 把 n8n 连接到该代理。

## 把已有用户的实例切换到 SSO

在已有用户的实例上启用 SAML 或 OIDC 时，n8n 会保留他们的账户和数据。密码登录会被禁用，实例所有者和拥有**允许手动登录**（Allow Manual Login）权限的用户除外。用户第一次通过你的 IdP 登录时，n8n 会按电子邮件地址关联其账户，因此请确保他们的 n8n 邮箱与 IdP 邮箱一致。默认情况下，如果不一致，n8n 会创建一个新账户，旧账户则闲置不用。

## 使用 SSO 时更改姓名或电子邮件地址

用 SAML 或 OIDC 登录的用户无法在 n8n 中更改自己的姓名或电子邮件地址，通过你的 IdP 重新登录也不会更新它们。请联系你的实例所有者或管理员来更改。

## 更改其他用户的姓名或电子邮件地址

实例所有者和管理员无法在 n8n 中编辑其他 SSO 用户的姓名或邮箱。要更改某个用户的信息，请先在你的 IdP 中更新，然后按照[添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)所述，在 n8n 中删除该用户并转移其工作流和凭据。当该用户再次通过你的 IdP 登录时，n8n 会用新信息创建其账户。新账户不会保留该用户的 API 密钥或 MFA 设置，而且这一做法不适用于实例所有者。

## 本节内容

* [要求两步验证](/administer/manage-users-and-access/verify-user-identity/require-two-factor-auth/)：为你的 n8n 账户启用 2FA。
* [连接 LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)：在 n8n 中使用 LDAP。
* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)：在 n8n 中启用 SAML SSO（单点登录）。
* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)：启用 OpenID Connect（OIDC）单点登录。
* [使用 SCIM 置备用户](/administer/manage-users-and-access/verify-user-identity/provision-users-with-scim/)：由身份提供方自动创建、更新和停用用户。

## 相关资源

* [管理用户与访问](/administer/manage-users-and-access/)
* [设置用户管理](/administer/manage-users-and-access/manage-users/set-up-user-management/)
* [添加和移除用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)
* [了解实例角色](/administer/manage-users-and-access/set-permissions-and-roles-rbac/understand-instance-roles/)
* [设置权限与角色（RBAC）](/administer/manage-users-and-access/set-permissions-and-roles-rbac/)
* [遵循最佳实践](/administer/manage-users-and-access/follow-best-practices/)
