---
title: "Microsoft OneDrive Trigger"
---


了解如何在 n8n 中使用 Microsoft OneDrive Trigger 节点。参考技术文档，把 Microsoft OneDrive Trigger 节点集成到你的工作流中。

用 Microsoft OneDrive Trigger 节点响应 [Microsoft OneDrive](https://www.microsoft.com/en-us/microsoft-365/onedrive/online-cloud-storage) 中的事件，并把 Microsoft OneDrive 与其他应用集成。n8n 内置支持 OneDrive 的文件和文件夹事件。

本页列出 Microsoft OneDrive Trigger 节点可以响应的事件，并提供更多资源的链接。

:::note
**凭据**

本节点的身份验证信息参见 [Microsoft 凭据文档](/integrations/builtin/credentials/microsoft/)。该节点也支持 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)，用于无已登录用户的应用专属访问：在 **Authentication** 下拉框中选择 **Microsoft Entra Service Principal (App-Only)**。
:::

:::note
**政府云支持**

如果你使用的是政府云租户（US Government、US Government DOD 或 China），请务必在 Microsoft 凭据配置中选择合适的 **Microsoft Graph API Base URL**。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Microsoft OneDrive 集成](https://n8n.io/integrations/microsoft-onedrive-trigger/) 页面。
:::

## 事件 <a id="events"></a>

* On File Created
* On File Updated
* On Folder Created
* On Folder Updates

## 相关资源 <a id="related-resources"></a>

n8n 为 Microsoft OneDrive 提供了一个应用节点。更多信息参见 [Microsoft OneDrive 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftonedrive/)。

在 n8n 网站上查看[示例工作流和相关内容](https://n8n.io/integrations/microsoft-onedrive-trigger/)。

更多关于该服务的信息，参见 [Microsoft 的 OneDrive API 文档](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/)。

