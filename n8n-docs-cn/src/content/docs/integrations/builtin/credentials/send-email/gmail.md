---
title: "Gmail"
---


Gmail Send Email 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据为 Gmail 上的 Send Email 完成身份验证。

按照以下步骤，使用 Gmail 账户配置 Send Email 凭据。

## 前置条件 <a id="prerequisites"></a>

要按以下说明操作，你必须先：

1. 在你的 Gmail 账户上[启用两步验证](#enable-2-step-verification)。
2. [生成应用专用密码](#generate-an-app-password)。

### 启用两步验证 <a id="enable-2-step-verification"></a>

要启用两步验证：

1. 登录你的 [Google Account](https://myaccount.google.com/)。
2. 在左侧导航中选择 **Security**。
3. 在 **How you sign in to Google** 下选择 **2-Step Verification**。
   * 如果两步验证已启用，跳到下一节。
4. 选择 **Get started**。
5. 按照屏幕上的步骤配置两步验证。

更多信息参见 [Turn on 2-step Verification](https://support.google.com/accounts/answer/185839)。

如果无法开启两步验证，请咨询你的电子邮件管理员。

### 生成应用专用密码 <a id="generate-an-app-password"></a>

要生成应用专用密码：

1. 在你的 Google 账户中，前往 [App passwords](https://myaccount.google.com/apppasswords)。
2. 为新应用专用密码输入一个 **App name**，例如 `n8n credential`。
3. 选择 **Create**。
4. 复制生成的应用专用密码，稍后用它配置你的 n8n 凭据。

更多信息参见 Google 的 [Sign in with app passwords 文档](https://support.google.com/accounts/answer/185833?hl=en)。

## 设置凭据 <a id="set-up-the-credential"></a>

设置使用 Gmail 的 Send Email 凭据：

1. 在 **User** 中输入你的 Gmail 电子邮件地址。
2. 在 **Password** 中输入上面生成的应用专用密码。
3. 在 **Host** 中输入 `smtp.gmail.com`。
4. **Port** 与 **SSL/TLS** 开关使用以下组合之一：
   * 保持默认值 `465`，并打开 **SSL/TLS**。
   * 输入 `587`，并关闭 **SSL/TLS**。连接随后会通过 STARTTLS 升级。

关于外发邮件（SMTP）服务器设置的更多信息，参见 [Read Gmail messages on other email clients using POP](https://support.google.com/mail/answer/7104828?hl=en)。如果上述设置对你不起作用，请咨询你的电子邮件管理员。
