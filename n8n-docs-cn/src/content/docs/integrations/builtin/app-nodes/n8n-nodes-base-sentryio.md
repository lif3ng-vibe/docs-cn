---
title: "Sentry.io"
---


了解如何在 n8n 中使用 Sentry.io 节点。参考技术文档，把 Sentry.io 节点集成到你的工作流中。

用 Sentry.io 节点自动化 Sentry.io 中的工作，并把 Sentry.io 与其他应用集成。n8n 内置支持丰富的 Sentry.io 功能，包括创建、更新、删除和获取 issue、项目（project）与发布（release），以及获取所有事件（event）。

本页列出 Sentry.io 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Sentry.io 凭据](/integrations/builtin/credentials/sentryio/)。
:::

## 操作 <a id="operations"></a>

* Event
  * Get event by ID
  * Get all events
* Issue
  * Delete an issue
  * Get issue by ID
  * Get all issues
  * Update an issue
* Project
  * Create a new project
  * Delete a project
  * Get project by ID
  * Get all projects
  * Update a project
* Release
  * Create a release
  * Delete a release
  * Get release by version identifier
  * Get all releases
  * Update a release
* Organization
  * Create an organization
  * Get organization by slug
  * Get all organizations
  * Update an organization
* Team
  * Create a new team
  * Delete a team
  * Get team by slug
  * Get all teams
  * Update a team

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Sentry.io 节点的集成模板](https://n8n.io/integrations/sentryio)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Sentry.io 的文档](https://docs.sentry.io/api/)。

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
