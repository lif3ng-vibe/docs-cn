---
title: "Lemlist"
---


了解如何在 n8n 中使用 Lemlist 节点。参考技术文档，把 Lemlist 节点集成到你的工作流中。

用 Lemlist 节点自动化 Lemlist 中的工作，并把 Lemlist 与其他应用集成。n8n 内置支持丰富的 Lemlist 功能，包括获取活动（activity）、团队和营销活动（campaign），以及创建、更新和删除潜在客户（lead）。

本页列出 Lemlist 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Lemlist 凭据](/integrations/builtin/credentials/lemlist/)。
:::

## 操作 <a id="operations"></a>

* Activity
  * Get Many: Get many activities
* Campaign
  * Get Many: Get many campaigns
  * Get Stats: Get campaign stats
* Enrichment
  * Get: Fetches a previously completed enrichment
  * Enrich Lead: Enrich a lead using an email or LinkedIn URL
  * Enrich Person: Enrich a person using an email or LinkedIn URL
* Lead
  * Create: Create a new lead
  * Delete: Delete an existing lead
  * Get: Get an existing lead
  * Unsubscribe: Unsubscribe an existing lead
* Team
  * Get: Get an existing team
  * Get Credits: Get an existing team's credits
* Unsubscribe
  * Add: Add an email to an unsubscribe list
  * Delete: Delete an email from an unsubscribe list
  * Get Many: Get many unsubscribed emails

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Lemlist 节点的集成模板](https://n8n.io/integrations/lemlist)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
