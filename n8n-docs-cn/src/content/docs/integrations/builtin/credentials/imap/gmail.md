---
title: "Gmail"
---


Gmail IMAP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Gmail IMAP 的身份验证。

按以下步骤用 Gmail 账户配置 IMAP 凭据。

## 前置条件 <a id="prerequisites"></a>

按这些说明操作前，必须先：

1. 在你的 Gmail 账户上[启用 2-Step Verification](#enable-2-step-verification)。
2. [生成应用专用密码](#generate-an-app-password)。

### 启用 2-Step Verification <a id="enable-2-step-verification"></a>

启用 2-Step Verification 的步骤：

1. 登录你的 [Google Account](https://myaccount.google.com/)。
2. 在左侧导航中选择 **Security**。
3. 在 **How you sign in to Google** 下选择 **2-Step Verification**。
   * 如果已启用 2-Step Verification，跳到下一节。
4. 选择 **Get started**。
5. 按屏幕上的步骤完成 2-Step Verification 的配置。

更多信息参见 [Turn on 2-step Verification](https://support.google.com/accounts/answer/185839)。

如果无法开启 2-Step Verification，请咨询你的邮件管理员。

### 生成应用专用密码 <a id="generate-an-app-password"></a>

生成应用专用密码的步骤：

1. 在你的 Google 账户中，进入 [App passwords](https://myaccount.google.com/apppasswords)。
2. 为新的应用专用密码输入一个 **App name**，例如 `n8n credential`。
3. 选择 **Create**。
4. 复制生成的应用专用密码，稍后用在你的 n8n 凭据中。

更多信息参见 Google 的 [Sign in with app passwords 文档](https://support.google.com/accounts/answer/185833?hl=en)。

## 设置凭据 <a id="set-up-the-credential"></a>

用 Gmail 账户设置 IMAP 凭据时，使用以下配置：

1. 在 **User** 中填入你的 Gmail 邮箱地址。
2. 在 **Password** 中填入上面生成的应用专用密码。
3. 在 **Host** 中填入 `imap.gmail.com`。
4. **Port** 保持默认端口 `993`。如果该端口不可用，请咨询你的邮件管理员。
5. 打开 **SSL/TLS** 开关。
6. 是否启用 **Allow Self-Signed Certificates**，请咨询你的邮件管理员。

更多信息参见 [Add Gmail to another client](https://support.google.com/mail/answer/7126229?hl=en)。个人 Google 账户的 IMAP 访问始终启用，Google 已于 2025 年 1 月移除 **Enable IMAP** / **Disable IMAP** 开关。如果你使用的是 Google Workspace 账户且 IMAP 无法使用，请咨询你的邮件管理员是否为你的账户开放了 IMAP 访问。
