---
title: "GitHub"
---


了解如何在 n8n 中使用 GitHub 节点。参考技术文档，把 GitHub 节点集成到你的工作流中。

用 GitHub 节点自动化 GitHub 中的工作，并把 GitHub 与其他应用集成。n8n 内置支持丰富的 GitHub 功能，包括创建、更新、删除和编辑文件、仓库（repository）、议题（issue）、拉取请求（pull request）、发行版（release）和用户。

本页列出 GitHub 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [GitHub 凭据](/integrations/builtin/credentials/github/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* File
  * Create
  * Delete
  * Edit
  * Get
  * List
* Issue
  * Create
  * Create Comment
  * Edit
  * Get
  * Lock
* Organization
  * Get Repositories
* Pull Request
  * Close
  * Create
  * Create Comment
  * Edit Comment
  * Get
  * Get Diff
  * Get Patch
  * Merge
  * Reopen
  * Update
* Release
  * Create
  * Delete
  * Get
  * Get Many
  * Update
* Repository
  * Get
  * Get Issues
  * Get License
  * Get Profile
  * Get Pull Requests
  * List Popular Paths
  * List Referrers
* Review
  * Create
  * Get
  * Get Many
  * Update
* User
  * Get Repositories
  * Invite
* Workflow
  * Disable
  * Dispatch
  * Enable
  * Get
  * Get Usage
  * List

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 GitHub 节点的集成模板](https://n8n.io/integrations/github)或[搜索全部模板](https://n8n.io/workflows/)

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
