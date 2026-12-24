---
title: "Pipedrive"
---


了解如何在 n8n 中使用 Pipedrive 节点。参考技术文档，把 Pipedrive 节点集成到你的工作流中。

用 Pipedrive 节点自动化 Pipedrive 中的工作，并把 Pipedrive 与其他应用集成。n8n 内置支持丰富的 Pipedrive 功能，包括创建、更新、删除和获取活动（activity）、文件、备注（note）、组织（organization）和潜在客户（lead）。

本页列出 Pipedrive 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Pipedrive 凭据](/integrations/builtin/credentials/pipedrive/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Activity
  * Create an activity
  * Delete an activity
  * Get data of an activity
  * Get data of all activities
  * Update an activity
* Deal
  * Create a deal
  * Delete a deal
  * Duplicate a deal
  * Get data of a deal
  * Get data of all deals
  * Search a deal
  * Update a deal
* Deal Activity
  * Get all activities of a deal
* Deal Product
  * Add a product to a deal
  * Get all products in a deal
  * Remove a product from a deal
  * Update a product in a deal
* File
  * Create a file
  * Delete a file
  * Download a file
  * Get data of a file
* Lead
  * Create a lead
  * Delete a lead
  * Get data of a lead
  * Get data of all leads
  * Update a lead
* Note
  * Create a note
  * Delete a note
  * Get data of a note
  * Get data of all notes
  * Update a note
* Organization
  * Create an organization
  * Delete an organization
  * Get data of an organization
  * Get data of all organizations
  * Update an organization
  * Search organizations
* Person
  * Create a person
  * Delete a person
  * Get data of a person
  * Get data of all persons
  * Search all persons
  * Update a person
* Product
  * Get data of all products

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Pipedrive 节点的集成模板](https://n8n.io/integrations/pipedrive)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
