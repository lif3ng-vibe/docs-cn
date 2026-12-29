---
title: "Jira Software"
---


了解如何在 n8n 中使用 Jira Software 节点。参考技术文档，把 Jira Software 节点集成到你的工作流中。

用 Jira Software 节点自动化 Jira 中的工作，并把 Jira 与其他应用集成。n8n 内置支持丰富的 Jira 功能，包括创建、更新、删除和获取事项（issue）和用户。

本页列出 Jira Software 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Jira 凭据](/integrations/builtin/credentials/jira/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Issue
  * Get issue changelog
  * Create a new issue
  * Delete an issue
  * Get an issue
  * Get all issues
  * Create an email notification for an issue and add it to the mail queue
  * Return either all transitions or a transition that can be performed by the user on an issue, based on the issue's status
  * Update an issue
* Issue Attachment
  * Add attachment to issue
  * Get an attachment
  * Get all attachments
  * Remove an attachment
* Issue Comment
  * Add comment to issue
  * Get a comment
  * Get all comments
  * Remove a comment
  * Update a comment
* User
  * Create a new user.
  * Delete a user.
  * Retrieve a user.

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Jira Software 节点的集成模板](https://n8n.io/integrations/jira-software)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

## 相关资源 <a id="related-resources"></a>

更多关于 Jira Query Language（JQL）的内容，参见[官方 JQL 文档](https://www.atlassian.com/software/jira/guides/expand-jira/jql)。

## 获取特定项目的事项 <a id="fetch-issues-for-a-specific-project"></a>

**Get All** 操作会返回 Jira 中的所有事项。要获取特定项目的事项，需要使用 Jira Query Language（JQL）。

例如，如果你想接收名为 `n8n` 的项目的全部事项，可以这样做：

* 从 **Operation** 下拉列表中选择 **Get All**。
* 把 **Return All** 切换为 true。
* 选择 **Add Option**，然后选择 **JQL**。
* 在 **JQL** 字段中输入 `project=n8n`。

这条查询会获取名为 `n8n` 的项目中的全部事项。把 `n8n` 替换成你的项目名称，即可获取你的项目的全部事项。
