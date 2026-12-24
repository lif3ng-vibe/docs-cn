---
title: "Salesforce"
---


了解如何在 n8n 中使用 Salesforce 节点。参考技术文档，把 Salesforce 节点集成到你的工作流中。

用 Salesforce 节点自动化 Salesforce 中的工作，并把 Salesforce 与其他应用集成。n8n 内置支持丰富的 Salesforce 功能，包括创建、更新、删除和获取账户（account）、附件（attachment）、工单（case）和潜在客户（lead），以及上传文档。

本页列出 Salesforce 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Salesforce 凭据](/integrations/builtin/credentials/salesforce/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Account
  * Add note to an account
  * Create an account
  * Create a new account, or update the current one if it already exists (upsert)
  * Get an account
  * Get all accounts
  * Returns an overview of account's metadata.
  * Delete an account
  * Update an account
* Attachment
  * Create a attachment
  * Delete a attachment
  * Get a attachment
  * Get all attachments
  * Returns an overview of attachment's metadata.
  * Update a attachment
* Case
  * Add a comment to a case
  * Create a case
  * Get a case
  * Get all cases
  * Returns an overview of case's metadata
  * Delete a case
  * Update a case
* Contact
  * Add lead to a campaign
  * Add note to a contact
  * Create a contact
  * Create a new contact, or update the current one if it already exists (upsert)
  * Delete a contact
  * Get a contact
  * Returns an overview of contact's metadata
  * Get all contacts
  * Update a contact
* Custom Object
  * Create a custom object record
  * Create a new record, or update the current one if it already exists (upsert)
  * Get a custom object record
  * Get all custom object records
  * Delete a custom object record
  * Update a custom object record
* Document
  * Upload a document
* Flow
  * Get all flows
  * Invoke a flow
* Lead
  * Add lead to a campaign
  * Add note to a lead
  * Create a lead
  * Create a new lead, or update the current one if it already exists (upsert)
  * Delete a lead
  * Get a lead
  * Get all leads
  * Returns an overview of Lead's metadata
  * Update a lead
* Opportunity
  * Add note to an opportunity
  * Create an opportunity
  * Create a new opportunity, or update the current one if it already exists (upsert)
  * Delete an opportunity
  * Get an opportunity
  * Get all opportunities
  * Returns an overview of opportunity's metadata
  * Update an opportunity
* Search
  * Execute a SOQL query that returns all the results in a single response
* Task
  * Create a task
  * Delete a task
  * Get a task
  * Get all tasks
  * Returns an overview of task's metadata
  * Update a task
* User
  * Get a user
  * Get all users

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Salesforce 节点的集成模板](https://n8n.io/integrations/salesforce)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 处理 Salesforce 自定义字段 <a id="working-with-salesforce-custom-fields"></a>

要在请求中添加自定义字段：

1. 选择 **Additional Fields** > **Add Field**。
2. 在下拉菜单中选择 **Custom Fields**。

然后你就可以查找并添加自定义字段了。
