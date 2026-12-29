---
title: "Metabase"
---


了解如何在 n8n 中使用 Metabase 节点。参考技术文档，把 Metabase 节点集成到你的工作流中。

用 Metabase 节点自动化 Metabase 中的工作，并把 Metabase 与其他应用集成。n8n 内置支持广泛的 Metabase 功能，包括添加和获取提醒、数据库、指标与图表。

本页列出 Metabase 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Metabase 凭据](/integrations/builtin/credentials/metabase/)。
:::

## 操作 <a id="operations"></a>

* Alert
  * Get
  * Get All
* Database
  * Add
  * Get All
  * Get Fields
* Metric
  * Get
  * Get All
* Question
  * Get
  * Get All
  * Result Data

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Metabase 节点的集成模板](https://n8n.io/integrations/metabase)或[搜索全部模板](https://n8n.io/workflows/)

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
