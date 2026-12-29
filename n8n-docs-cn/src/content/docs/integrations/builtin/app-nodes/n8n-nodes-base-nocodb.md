---
title: "NocoDB"
---


了解如何在 n8n 中使用 NocoDB 节点。参考技术文档，把 NocoDB 节点集成到你的工作流中。

用 NocoDB 节点自动化 NocoDB 中的工作，并把 NocoDB 与其他应用集成。n8n 内置支持广泛的 NocoDB 功能，包括创建、更新、删除和获取行。

本页列出 NocoDB 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [NocoDB 凭据](/integrations/builtin/credentials/nocodb/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Row
  * Create
  * Delete
  * Get
  * Get Many
  * Update a row

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 NocoDB 节点的集成模板](https://n8n.io/integrations/nocodb)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="relates-resources"></a>

更多关于该服务的信息，参见 [NocoDB 的文档](https://docs.nocodb.com/)。

### 节点不支持你要用的操作时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果该节点不支持你要做的操作，可以用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见 [Custom API operations](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
