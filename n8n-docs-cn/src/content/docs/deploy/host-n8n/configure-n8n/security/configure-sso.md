---
title: "配置 SSO"
description: "为你的自托管 n8n 实例设置 SAML 或 OIDC 单点登录。"
---


为你的自托管 n8n 实例设置 SAML 或 OIDC 单点登录。

:::note
**功能可用性**

单点登录（SAML）适用于：

* **n8n Cloud**：Enterprise
* **自托管**：Business、Enterprise

单点登录（OIDC）适用于：

* **n8n Cloud**：Enterprise
* **自托管**：Enterprise

你必须是实例拥有者或管理员才能启用并配置 SAML 或 OIDC。
:::

n8n 支持 SAML 和 OIDC 这两种认证协议来实现单点登录（SSO）。关于这两种协议的通用信息、区别和各自的优势，请参阅 [OIDC vs SAML](https://www.onelogin.com/learn/oidc-vs-saml)。

* [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)：在 n8n 中设置 SAML 的通用指南，以及常见身份提供程序（IdP）的资源链接。
* [设置 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/set-up-oidc/)：在 n8n 中设置 OpenID Connect（OIDC）单点登录的通用指南。

n8n 还支持使用你所在组织的目录凭据登录。要启用这一点，请参阅 [LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)。

## 用环境变量配置 SSO <a id="configure-sso-with-environment-variables"></a>

:::note
**功能可用性**

通过环境变量配置 SSO 的功能自 n8n 2.18.0 起可用。
:::

除了通过 UI，你还可以用环境变量配置 SSO（SAML 和 OIDC）。完整的变量列表请参阅 [SSO 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/sso/)，激活机制的工作方式请参阅 [用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)。

## 相关资源

* [安全](/deploy/host-n8n/configure-n8n/security/)
