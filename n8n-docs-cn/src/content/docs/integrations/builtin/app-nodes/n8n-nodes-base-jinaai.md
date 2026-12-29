---
title: "Jina AI"
---


了解如何在 n8n 中使用 Jina AI 节点。参考技术文档，把 Jina AI 节点集成到你的工作流中。

用 Jina AI 节点自动化 Jina AI 中的工作，并把 Jina AI 与其他应用集成。n8n 内置支持丰富的 Jina AI 功能。

本页列出 Jina AI 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

此节点的身份验证信息参见 [Jina AI 凭据文档](/integrations/builtin/credentials/jinaai/)。
:::

## 操作 <a id="operations"></a>

* **Reader**：
  * **Read**：从 URL 抓取内容，并将其转换为干净、对 LLM 友好的格式。
  * **Search**：使用 Jina AI 执行网络搜索，并以干净、对 LLM 友好的格式返回排在前面的结果。
* **Research**：
  * **Deep Research**：研究某个主题并生成结构化研究报告。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Jina AI 节点的集成模板](https://n8n.io/integrations/jina-ai)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Jina AI 的 reader API 文档](https://r.jina.ai/docs)和 [Jina AI 的 search API 文档](https://s.jina.ai/docs)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
