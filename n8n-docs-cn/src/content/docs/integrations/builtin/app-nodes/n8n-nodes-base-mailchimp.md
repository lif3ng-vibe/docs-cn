---
title: "Mailchimp"
---


了解如何在 n8n 中使用 Mailchimp 节点。参考技术文档，把 Mailchimp 节点集成到你的工作流中。

用 Mailchimp 节点自动化 Mailchimp 中的工作，并把 Mailchimp 与其他应用集成。n8n 内置支持丰富的 Mailchimp 功能，包括创建、更新和删除营销活动（campaign），以及获取列表分组。

本页列出 Mailchimp 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Mailchimp 凭据](/integrations/builtin/credentials/mailchimp/)。
:::

## 操作 <a id="operations"></a>

* Campaign
  * Delete a campaign
  * Get a campaign
  * Get all the campaigns
  * Replicate a campaign
  * Creates a Resend to Non-Openers version of this campaign
  * Send a campaign
* List Group
  * Get all groups
* Member
  * Create a new member on list
  * Delete a member on list
  * Get a member on list
  * Get all members on list
  * Update a new member on list
* Member Tag
  * Add tags from a list member
  * Remove tags from a list member

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Mailchimp 节点的集成模板](https://n8n.io/integrations/mailchimp)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
