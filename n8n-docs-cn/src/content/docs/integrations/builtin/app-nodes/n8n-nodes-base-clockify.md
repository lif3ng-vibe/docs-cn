---
title: "Clockify"
---


了解如何在 n8n 中使用 Clockify 节点。参考技术文档，把 Clockify 节点集成到你的工作流中。

用 Clockify 节点自动化 Clockify 中的工作，并把 Clockify 与其他应用集成。n8n 内置支持丰富的 Clockify 功能，包括创建、更新、获取和删除任务（task）、时间条目（time entry）、项目（project）和标签（tag）。

本页列出 Clockify 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Clockify 凭据](/integrations/builtin/credentials/clockify/)。
:::

## 操作 <a id="operations"></a>

* Project
  * Create a project
  * Delete a project
  * Get a project
  * Get all projects
  * Update a project
* Tag
  * Create a tag
  * Delete a tag
  * Get all tags
  * Update a tag
* Task
  * Create a task
  * Delete a task
  * Get a task
  * Get all tasks
  * Update a task
* Time Entry
  * Create a time entry
  * Delete a time entry
  * Get time entry
  * Update a time entry

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Clockify 节点的集成模板](https://n8n.io/integrations/clockify)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
