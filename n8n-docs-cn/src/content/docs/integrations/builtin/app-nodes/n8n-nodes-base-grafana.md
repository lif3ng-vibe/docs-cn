---
title: "Grafana"
---


了解如何在 n8n 中使用 Grafana 节点。参考技术文档，把 Grafana 节点集成到你的工作流中。

用 Grafana 节点自动化 Grafana 中的工作，并把 Grafana 与其他应用集成。n8n 内置支持丰富的 Grafana 功能，包括创建、更新、删除和获取仪表盘（dashboard）、团队（team）和用户（user）。

本页列出 Grafana 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Grafana 凭据](/integrations/builtin/credentials/grafana/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Dashboard
  * Create a dashboard
  * Delete a dashboard
  * Get a dashboard
  * Get all dashboards
  * Update a dashboard
* Team
  * Create a team
  * Delete a team
  * Get a team
  * Retrieve all teams
  * Update a team
* Team Member
  * Add a member to a team
  * Retrieve all team members
  * Remove a member from a team
* User
  * Delete a user from the current organization
  * Retrieve all users in the current organization
  * Update a user in the current organization

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Grafana 节点的集成模板](https://n8n.io/integrations/grafana)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
