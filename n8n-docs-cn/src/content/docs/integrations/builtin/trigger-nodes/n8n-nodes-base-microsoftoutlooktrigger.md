---
title: "Microsoft Outlook Trigger"
---


了解如何在 n8n 中使用 Microsoft Outlook Trigger 节点。参考技术文档，把 Microsoft Outlook Trigger 节点集成到你的工作流中。

用 Microsoft Outlook Trigger 节点响应 [Microsoft Outlook](https://www.microsoft.com/en-us/microsoft-365/outlook/email-and-calendar-software-microsoft-outlook) 中的事件，并把 Microsoft Outlook 与其他应用集成。

本页列出 Microsoft Outlook Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

该节点的 **Authentication** 下拉框提供三个选项：

* **Outlook OAuth2**：Microsoft Outlook 专用的 OAuth2 凭据（默认）。
* **Microsoft OAuth2 (Graph)**：通用的 Microsoft Graph 凭据，可在其他 Microsoft 节点间复用。选择此选项时，请确保为凭据授予该节点所需的作用域（例如 `Mail.ReadWrite`）。
* **Microsoft Entra Service Principal (App-Only)**：通过 Microsoft Entra 应用注册实现的应用专属访问，无已登录用户。设置方法和所需应用程序权限参见 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)。

本节点的身份验证信息参见 [Microsoft 凭据文档](/integrations/builtin/credentials/microsoft/)。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Microsoft Outlook 集成](https://n8n.io/integrations/microsoft-outlook-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* Message Received

## 相关资源 <a id="related-resources"></a>

n8n 为 Microsoft Outlook 提供了一个应用节点。更多信息参见 [Microsoft Outlook 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/microsoft-outlook-trigger/)。

