---
title: "用 SAML 管理用户"
description: "启用 SAML 后如何管理用户和用户登录。"
---


启用 SAML 后如何管理用户和用户登录。

启用 SAML 后，你可以豁免个别用户使用 SAML 登录，也可以移除已从 IdP 删除的用户。

:::note
**功能可用性**

SAML 可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

你需要是实例所有者或管理员才能启用和配置 SAML。
:::

## 豁免用户使用 SAML <a id="exempt-users-from-saml"></a>

你可以允许某些用户不通过 SAML 登录。做法如下：

1. 前往 **Instance settings**（实例设置）> **Users**（用户）。
2. 选择要豁免 SAML 的用户旁边的菜单图标。
3. 选择 **Allow Manual Login**。

## 删除用户 <a id="deleting-users"></a>

如果你从 IdP 中移除了某个用户，他们仍会保持登录 n8n 的状态。你还需要在 n8n 中手动移除他们。删除用户的操作指引参见 [管理用户](/administer/manage-users-and-access/manage-users/add-and-remove-users/)。

## 相关资源

* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)
* [Okta Workforce Identity SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml/)
* [Azure AD SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-azure-ad-saml/)
* [SAML 故障排查](/administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml/)
