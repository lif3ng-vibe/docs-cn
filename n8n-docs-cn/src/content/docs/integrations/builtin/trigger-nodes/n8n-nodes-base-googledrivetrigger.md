---
title: "Google Drive Trigger"
---


了解如何在 n8n 中使用 Google Drive Trigger 节点。参考技术文档，把 Google Drive Trigger 节点集成到你的工作流中。

[Google Drive](https://drive.google.com) 是 Google 开发的文件存储与同步服务。它允许用户把文件存储在 Google 的服务器上、跨设备同步文件，以及分享文件。

:::note
**凭据**

本节点的身份验证信息参见 [Google 凭据文档](/integrations/builtin/credentials/google/)。
:::

:::note
**示例与模板**

帮助你上手的用法示例和模板，参见 n8n 的 [Google Drive Trigger 集成](https://n8n.io/integrations/google-drive-trigger/) 页面。
:::

:::note
**手动执行与激活**

手动执行时，此节点会返回匹配其搜索条件的最后一个事件。如果没有事件匹配条件（例如你在监视文件的创建，但目前还没有文件被创建），则会抛出错误。保存并发布后，节点会定期检查匹配的事件，并为找到的每个事件触发你的工作流。
:::

## 常见问题 <a id="common-issues"></a>

常见问题或故障及建议解决方案参见 [常见问题](/integrations/builtin/trigger-nodes/n8n-nodes-base-googledrivetrigger/common-issues/)。
