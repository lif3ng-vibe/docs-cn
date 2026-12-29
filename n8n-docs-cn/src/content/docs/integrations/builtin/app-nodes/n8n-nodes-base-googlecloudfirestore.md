---
title: "Google Cloud Firestore"
---


了解如何在 n8n 中使用 Google Cloud Firestore 节点。参考技术文档，把 Google Cloud Firestore 节点集成到你的工作流中。

用 Google Cloud Firestore 节点自动化 Google Cloud Firestore 中的工作，并把 Google Cloud Firestore 与其他应用集成。n8n 内置支持丰富的 Google Cloud Firestore 功能，包括创建、删除和获取文档。

本页列出 Google Cloud Firestore 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Google 凭据](/integrations/builtin/credentials/google/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Document
  * Create a document
  * Create/Update a document
  * Delete a document
  * Get a document
  * Get all documents from a collection
  * Runs a query against your documents
* Collection
  * Get all root collections

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Google Cloud Firestore 节点的集成模板](https://n8n.io/integrations/google-cloud-firestore)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
