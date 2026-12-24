---
title: "Yahoo"
---


Yahoo Send Email 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据为 Yahoo 上的 Send Email 完成身份验证。

按照以下步骤，使用 Yahoo 账户配置 Send Email 凭据。

## 前置条件 <a id="prerequisites"></a>

要按以下说明操作，你必须先生成一个应用专用密码：

1. 登录你的 Yahoo 账户的[安全页面](https://login.yahoo.com/account/security)。
2. 选择 **Generate app password** 或 **Generate and manage app passwords**。
3. 选择 **Get Started**。
4. 为新应用专用密码输入一个 **App name**，例如 `n8n credential`。
5. 选择 **Generate password**。
6. 复制生成的应用专用密码，稍后用它配置你的 n8n 凭据。

更多信息参见 Yahoo 的 [Generate and manage 3rd-party app passwords](https://help.yahoo.com/kb/generate-manage-third-party-passwords-sln15241.html)。

## 设置凭据 <a id="set-up-the-credential"></a>

设置使用 Yahoo Mail 的 Send Email 凭据：

1. 在 **User** 中输入你的 Yahoo 电子邮件地址。
2. 在 **Password** 中输入上面生成的应用专用密码。
3. 在 **Host** 中输入 `smtp.mail.yahoo.com`。
4. **Port** 与 **SSL/TLS** 开关使用以下组合之一：
   * 保持默认值 `465`，并打开 **SSL/TLS**。
   * 输入 `587`，并关闭 **SSL/TLS**。连接随后会通过 STARTTLS 升级。

更多信息参见 [IMAP server settings for Yahoo Mail](https://help.yahoo.com/kb/sln4075.html)。如果上述设置对你不起作用，请咨询你的电子邮件管理员。
