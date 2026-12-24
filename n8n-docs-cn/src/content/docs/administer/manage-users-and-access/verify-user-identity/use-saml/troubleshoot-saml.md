---
title: "SAML 故障排查"
description: "遇到 SAML 问题时可以检查的事项清单。"
---


遇到 SAML 问题时可以检查的事项清单。

对 SAML SSO 进行故障排查，可以帮你在 SAML 单点登录在 n8n 中无法工作时找到并修复问题。

:::note
**功能可用性**

SAML 可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

你需要是实例所有者或管理员才能启用和配置 SAML。
:::

如果你在测试 SAML 设置时遇到错误，请检查以下几项：

* 你在 IdP 中创建的应用是否支持 SAML？
* 你是否把 n8n 的重定向 URL 和实体 ID 填到了 IdP 中正确的字段？
* 元数据 XML 是否正确？检查复制进 n8n 的元数据格式是否正确。

如需更多支持，可以使用[论坛](https://community.n8n.io/)；如果你购买了付费支持计划，也可以联系你的支持代表。

## 登录错误

当 n8n 拒绝某个 SAML 响应时，错误页面会显示一个错误代码。n8n 日志中还会显示 n8n 所期望的 Entity ID URL 和 ACS URL（即 **Redirect URL**）。请把它们与 IdP 中的值进行比对。

| 错误代码                    | 含义                                                                          | 修复方法                                                                                                                                                                                                                                                                                                         |
| --------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ERR_AUDIENCE_MISMATCH`     | 响应中的 audience 不是 n8n 的 **Entity ID URL**。                    | 把来自 **Instance settings** > **Authentication** > **Single sign-on (SSO)** 的 **Entity ID URL** 复制到 IdP 中，例如 **Audience URI**（Okta）或 **Identifier**（Microsoft Entra）。                                                                                                                |
| `ERR_RECIPIENT_MISMATCH`    | 响应中的 destination 或 recipient 不是 n8n 的 **Redirect URL**。 | 把来自 **Instance settings** > **Authentication** > **Single sign-on (SSO)** 的 **Redirect URL** 复制到 IdP 中，例如 **Single sign-on URL**（Okta）或 **Reply URL**（Microsoft Entra）。如果 Okta 显示了独立的 **Recipient URL** 和 **Destination URL** 字段，请把 **Redirect URL** 同时填到两者。 |
| `NO_SELECTED_CERTIFICATE`   | n8n 中的 IdP 元数据没有签名证书。                              | 确保 IdP 元数据包含签名证书。然后把更新后的元数据载入 **Instance settings** > **Authentication** > **Single sign-on (SSO)**，并选择 **Save settings**。                                                                                                          |
| `ERR_SUBJECT_UNCONFIRMED`   | 响应已过期，或没有有效的 subject confirmation。                   | 检查服务器时钟，以及 IdP 中 n8n 应用的 SAML 设置。                                                                                                                                                                                                                                    |
| `ERR_INRESPONSETO_MISMATCH` | 请求 ID 只存在于未签名的外层响应上。                           | 在 IdP 中开启响应签名。                                                                                                                                                                                                                                                                        |
| `ERR_REPLAYED_ASSERTION`    | 浏览器把同一个响应发送了两次。                                        | 重新登录。                                                                                                                                                                                                                                                                                              |

如果 n8n 在 **Instance settings** > **Authentication** > **Single sign-on (SSO)** 中显示的域不对，请把 `N8N_EDITOR_BASE_URL` 设为你 n8n 实例的公开 URL。

在问题修复期间，实例所有者仍可用邮箱和密码登录。

## SAML 登录后用户进入了同一个账户

n8n 通过 `userPrincipalName`（`upn`）声明把每个 SAML 身份关联到一个 n8n 账户。如果你的 IdP 给多个人发送了相同的值，他们会全部登录到同一个账户。请给每个用户一个不同的值。属性映射参见 [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)。

当一次 SAML 登录解析到的既有用户的邮箱与断言中的邮箱不一致时，n8n 会发出 `n8n.audit.user.login.emailConflict` 审计事件。可以把该事件输出到日志流来发现这种情况。参见 [日志流](/administer/observe-and-log/stream-logs-to-external-systems/#events)。

## 相关资源

* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [设置 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-saml/)
* [Okta Workforce Identity SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml/)
* [Azure AD SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-azure-ad-saml/)
* [用 SAML 管理用户](/administer/manage-users-and-access/verify-user-identity/use-saml/manage-users-with-saml/)
