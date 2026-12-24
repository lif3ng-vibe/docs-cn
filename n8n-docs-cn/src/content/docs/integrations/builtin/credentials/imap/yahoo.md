---
title: "Yahoo"
---


Yahoo IMAP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Yahoo IMAP 的身份验证。

按以下步骤用 Yahoo 账户配置 IMAP 凭据。

## 前置条件 <a id="prerequisites"></a>

按这些说明操作前，必须先生成一个应用专用密码：

1. 登录你的 Yahoo 账户 [Security page](https://login.yahoo.com/account/security)。
2. 选择 **Generate app password** 或 **Generate and manage app passwords**。
3. 选择 **Get Started**。
4. 为新的应用专用密码输入一个 **App name**，例如 `n8n credential`。
5. 选择 **Generate password**。
6. 复制生成的应用专用密码，稍后用在你的 n8n 凭据中。

更多信息参见 Yahoo 的 [Generate and manage 3rd-party app passwords](https://help.yahoo.com/kb/generate-manage-third-party-passwords-sln15241.html)。

## 设置凭据 <a id="set-up-the-credential"></a>

用 Yahoo Mail 账户设置 IMAP 凭据时，使用以下配置：

1. 在 **User** 中填入你的 Yahoo 邮箱地址。
2. 在 **Password** 中填入上面生成的应用专用密码。
3. 在 **Host** 中填入 `imap.mail.yahoo.com`。
4. **Port** 保持默认端口 `993`。如果该端口不可用，请咨询你的邮件管理员。
5. 打开 **SSL/TLS** 开关。
6. 是否启用 **Allow Self-Signed Certificates**，请咨询你的邮件管理员。

更多信息参见 [Set up IMAP for Yahoo mail account](https://help.yahoo.com/kb/sln4075.html)。
