---
title: "要求双因素认证"
description: "如何为你的 n8n 账户启用 2FA"
---


如何为你的 n8n 账户启用 2FA

双因素认证（2FA）在用户名和密码之外增加第二种认证方式，可以提升账户安全性。n8n 支持使用身份验证器应用（authenticator app）进行 2FA。

## 启用 2FA <a id="enable-2fa"></a>

你的手机上需要有一个身份验证器应用。

在 n8n 中启用 2FA：

1. 在左侧菜单底部选择你的姓名或头像，然后选择 **Personal settings**（个人设置）。
2. 选择 **Enable 2FA**。n8n 会打开一个带二维码的弹窗。
3. 用你的身份验证器应用扫描二维码。
4. 在 **Code from authenticator app** 中输入应用里的验证码。
5. 选择 **Continue**。n8n 会显示恢复码。
6. 保存恢复码。如果你丢失了身份验证器，需要用这些恢复码找回账户访问权限。

## 为你的实例禁用 2FA <a id="disable-2fa-for-your-instance"></a>

自托管用户可以把 `N8N_MFA_ENABLED` 设置为 false，为所有用户禁用 2FA。注意，如果已有用户启用了 2FA，n8n 会忽略这项设置。有关用环境变量配置 n8n 实例的更多信息，参见 [配置方法](/deploy/host-n8n/configure-n8n/basic-configuration/)。

## 相关资源

* [验证用户身份](/administer/manage-users-and-access/verify-user-identity/)
* [连接 LDAP](/administer/manage-users-and-access/verify-user-identity/connect-ldap/)
* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [使用 SCIM 配置用户](/administer/manage-users-and-access/verify-user-identity/provision-users-with-scim/)
