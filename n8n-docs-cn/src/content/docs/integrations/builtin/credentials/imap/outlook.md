---
title: "Outlook.com"
---


Outlook.com IMAP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Outlook.com IMAP 的身份验证。

:::caution
**功能可用性**

Microsoft 已从 2022 年 10 月 1 日起弃用 Exchange Online 和 Outlook.com 的 IMAP 基本身份验证（Basic Authentication）。因此，IMAP 节点**无法连接 Outlook.com 或 Microsoft 365 账户**。应用专用密码也无法绕过这一限制。

**请改用 [Microsoft Outlook 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)**。它使用 OAuth 2.0，这是 Microsoft 现在对邮件访问的要求。

更多信息参见 [Microsoft 的弃用公告](https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online#what-we-are-changing)。
:::

## Outlook.com IMAP 凭据 <a id="outlookcom-imap-credentials"></a>

由于 Microsoft 已从 2022 年 10 月 1 日起弃用 Exchange Online 和 Outlook.com 的基本身份验证，n8n 不再支持 Outlook.com 和 Microsoft 365 账户的 IMAP 访问。你无法用 IMAP（无论普通密码还是应用专用密码）连接 Outlook.com 或 Microsoft 365 账户。

要替代接收邮件的 IMAP 触发器，请使用 [Microsoft Outlook Trigger 节点](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftoutlooktrigger/)，它支持 Message Received 事件。

一般的 Microsoft Outlook 自动化，请使用 [Microsoft Outlook 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)，它按 Microsoft 的要求使用 OAuth 2.0。

更多信息参见 [Microsoft 的弃用公告](https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online#what-we-are-changing)。
