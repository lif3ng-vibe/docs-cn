---
title: "GitLab"
---


了解如何在 n8n 中使用 GitLab 节点。参考技术文档，把 GitLab 节点集成到你的工作流中。

用 GitLab 节点自动化 GitLab 中的工作，并把 GitLab 与其他应用集成。n8n 内置支持丰富的 GitLab 功能，包括创建、更新、删除和编辑议题（issue）、仓库（repository）、发行版（release）和用户。

本页列出 GitLab 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [GitLab 凭据](/integrations/builtin/credentials/gitlab/)。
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
  * Create a new issue
  * Create a new comment on an issue
  * Edit an issue
  * Get the data of a single issue
  * Lock an issue
* Release
  * Create a new release
  * Delete a new release
  * Get a new release
  * Get all releases
  * Update a new release
* Repository
  * Get the data of a single repository
  * Returns issues of a repository
* User
  * Returns the repositories of a user

## 使用子组与嵌套仓库

如果你的仓库位于嵌套的 GitLab 组或子组中（例如 `https://gitlab.com/org/subgroup1/subgroup2/my-repo`），GitLab 的 API 要求你对命名空间路径做 URL 编码。

要为嵌套子组配置节点：

1. **Project Owner**：输入从顶层到仓库的完整子组层级，并把所有正斜杠（`/`）替换为 `%2F`。例如：`org%2Fsubgroup1%2Fsubgroup2`
2. **Project Name**：输入项目的仓库 slug。例如：`my-repo`

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 GitLab 节点的集成模板](https://n8n.io/integrations/gitlab)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [GitLab 文档](https://docs.gitlab.com/ee/api/rest/)。

n8n 为 GitLab 提供了触发器节点。更多信息参见 [GitLab Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-gitlabtrigger/)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
