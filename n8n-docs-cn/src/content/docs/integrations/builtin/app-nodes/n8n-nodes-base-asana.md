---
title: "Asana"
---


了解如何在 n8n 中使用 Asana 节点。参考技术文档，把 Asana 节点集成到你的工作流中。

用 Asana 节点自动化 Asana 中的工作，并把 Asana 与其他应用集成。n8n 内置支持丰富的 Asana 功能，包括创建、更新、删除和获取用户（user）、任务（task）、项目（project）与子任务（subtask）。

本页列出 Asana 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Asana 凭据](/integrations/builtin/credentials/asana/)。
:::

:::note
**功能可用性**

由于 Asana API 的变更，此节点中的部分操作已于 2023 年 1 月 17 日失效。Asana 节点需要 n8n 1.22.2 才能继续支持这些操作。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Project
  * Create a new project
  * Delete a project
  * Get a project
  * Get all projects
  * Update a project
* Subtask
  * Create a subtask
  * Get all subtasks
* Task
  * Create a task
  * Delete a task
  * Get a task
  * Get all tasks
  * Move a task
  * Search for tasks
  * Update a task
* Task Comment
  * Add a comment to a task
  * Remove a comment from a task
* Task Tag
  * Add a tag to a task
  * Remove a tag from a task
* Task Project
  * Add a task to a project
  * Remove a task from a project
* User
  * Get a user
  * Get all users

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Asana 节点的集成模板](https://n8n.io/integrations/asana)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
