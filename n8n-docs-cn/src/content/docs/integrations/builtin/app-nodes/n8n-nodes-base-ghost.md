---
title: "Ghost"
---


了解如何在 n8n 中使用 Ghost 节点。参考技术文档，把 Ghost 节点集成到你的工作流中。

用 Ghost 节点自动化 Ghost 中的工作，并把 Ghost 与其他应用集成。n8n 内置支持丰富的 Ghost 功能，包括通过 Admin API 和 Content API 创建、更新、删除和获取帖子（post）。

本页列出 Ghost 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Ghost 凭据](/integrations/builtin/credentials/ghost/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

### Admin API <a id="admin-api"></a>

* **Post**
  * Create a post
  * Delete a post
  * Get a post
  * Get all posts
  * Update a post

### Content API <a id="content-api"></a>

* **Post**
  * Get a post
  * Get all posts

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Ghost 节点的集成模板](https://n8n.io/integrations/ghost)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
