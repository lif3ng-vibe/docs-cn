---
title: "Outlook.com"
---


Documentation for Outlook.com IMAP credentials. Use these credentials to authenticate Outlook.com IMAP in n8n, a workflow automation platform.

:::caution
**Feature availability**

Microsoft deprecated Basic Authentication for IMAP in Exchange Online and Outlook.com from October 1, 2022. As a result, the IMAP node **can't connect to Outlook.com or Microsoft 365 accounts**. App passwords are not a workaround for this restriction.

**Use the** [**Microsoft Outlook node**](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/) **instead.** It uses OAuth 2.0, which Microsoft now requires for mail access.

Refer to [Microsoft's deprecation notice](https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online#what-we-are-changing) for more information.
:::

## Outlook.com IMAP credentials <a id="outlookcom-imap-credentials"></a>

IMAP access for Outlook.com and Microsoft 365 accounts is no longer supported in n8n due to Microsoft's deprecation of Basic Authentication for Exchange Online and Outlook.com from October 1, 2022. You can't use IMAP (with a regular password or app password) to connect to Outlook.com or Microsoft 365 accounts.

To replace IMAP triggers for incoming email, use the [Microsoft Outlook Trigger node](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftoutlooktrigger/), which supports the Message Received event.

For general Microsoft Outlook automation, use the [Microsoft Outlook node](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/), which uses OAuth 2.0 as required by Microsoft.

For more information, refer to [Microsoft's deprecation notice](https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online#what-we-are-changing).

