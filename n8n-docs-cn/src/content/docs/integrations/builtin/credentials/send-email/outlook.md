---
title: "Outlook.com"
---


Outlook.com Send Email 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据为 Outlook.com 上的 Send Email 完成身份验证。

:::caution
**功能可用性**

Microsoft 已弃用 Exchange Online 和 Outlook.com 中用于 SMTP 的基本身份验证（Basic Authentication）和应用专用密码。因此，在使用用户名/密码或应用专用密码进行身份验证时，Send Email 节点**无法连接 Outlook.com 或 Microsoft 365 账户**。

**要从你的 Outlook.com 或 Microsoft 365 账户发送邮件，请使用 [Microsoft Outlook 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)，它按 Microsoft 的要求使用 OAuth 2.0**。

更多信息参见 [Microsoft 的弃用公告](https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online#what-we-are-changing)。
:::
