---
title: "HighLevel"
---


了解如何在 n8n 中使用 HighLevel 节点。参考技术文档，把 HighLevel 节点集成到你的工作流中。

用 HighLevel 节点自动化 HighLevel 中的工作，并把 HighLevel 与其他应用集成。n8n 内置支持丰富的 HighLevel 功能，包括创建、更新、删除和获取联系人（contact）、商机（opportunity）和任务，以及预约会议和获取日历中的空闲时段。

本页列出 HighLevel 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [HighLevel 凭据](/integrations/builtin/credentials/highlevel/)。
:::

## 操作 <a id="operations"></a>

* Contact
  * Create or update
  * Delete
  * Get
  * Get many
  * Update
* Opportunity
  * Create
  * Delete
  * Get
  * Get many
  * Update
* Task
  * Create
  * Delete
  * Get
  * Get many
  * Update
* Calendar
  * Book an appointment
  * Get free slots

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 HighLevel 节点的集成模板](https://n8n.io/integrations/highlevel)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [HighLevel 的 API 文档和支持论坛](https://help.gohighlevel.com/support/solutions/articles/48001060529-highlevel-api)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
