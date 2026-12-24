---
title: "ClickUp"
---


了解如何在 n8n 中使用 ClickUp 节点。参考技术文档，把 ClickUp 节点集成到你的工作流中。

用 ClickUp 节点自动化 ClickUp 中的工作，并把 ClickUp 与其他应用集成。n8n 内置支持丰富的 ClickUp 功能，包括创建、获取、删除和更新文件夹（folder）、清单（checklist）、标签（tag）、评论（comment）和目标（goal）。

本页列出 ClickUp 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [ClickUp 凭据](/integrations/builtin/credentials/clickup/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Checklist
  * Create a checklist
  * Delete a checklist
  * Update a checklist
* Checklist Item
  * Create a checklist item
  * Delete a checklist item
  * Update a checklist item
* Comment
  * Create a comment
  * Delete a comment
  * Get all comments
  * Update a comment
* Folder
  * Create a folder
  * Delete a folder
  * Get a folder
  * Get all folders
  * Update a folder
* Goal
  * Create a goal
  * Delete a goal
  * Get a goal
  * Get all goals
  * Update a goal
* Goal Key Result
  * Create a key result
  * Delete a key result
  * Update a key result
* List
  * Create a list
  * Retrieve list's custom fields
  * Delete a list
  * Get a list
  * Get all lists
  * Get list members
  * Update a list
* Space Tag
  * Create a space tag
  * Delete a space tag
  * Get all space tags
  * Update a space tag
* Task
  * Create a task
  * Delete a task
  * Get a task
  * Get all tasks
  * Get task members
  * Set a custom field
  * Update a task
* Task List
  * Add a task to a list
  * Remove a task from a list
* Task Tag
  * Add a tag to a task
  * Remove a tag from a task
* Task Dependency
  * Create a task dependency
  * Delete a task dependency
* Time Entry
  * Create a time entry
  * Delete a time entry
  * Get a time entry
  * Get all time entries
  * Start a time entry
  * Stop the current running timer
  * Update a time Entry
* Time Entry Tag
  * Add tag to time entry
  * Get all time entry tags
  * Remove tag from time entry

## 操作详情 <a id="operation-details"></a>

### Get a task <a id="get-a-task"></a>

使用 **Get a task** 操作时，你可以选择启用以下选项：

* **Include Subtasks**：启用后，会一并获取并包含指定任务的子任务。
* **Include Markdown Description**：启用后，响应中会包含 `markdown_description` 字段，保留任务描述中的链接和格式。如果任务描述包含链接或富文本格式，这项功能会很有用。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 ClickUp 节点的集成模板](https://n8n.io/integrations/clickup)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
