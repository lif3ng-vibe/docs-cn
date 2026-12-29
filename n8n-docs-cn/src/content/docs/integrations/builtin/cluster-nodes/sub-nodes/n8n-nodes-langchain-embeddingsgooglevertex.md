---
title: "Embeddings Google Vertex"
---


了解如何在 n8n 中使用 Embeddings Google Vertex 节点。参考技术文档，把 Embeddings Google Gemini 节点集成到你的工作流中。

用 Embeddings Google Vertex 节点为给定文本生成嵌入（embedding）[^1]。

本页列出 Embeddings Google Vertex 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

使用 [Google Vertex AI 凭据](/integrations/builtin/credentials/googlevertexai/)把项目、区域与服务账号详情一起存储。该节点也支持 [Google Service Account 凭据](/integrations/builtin/credentials/google/service-account/)。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Authentication**：选择 **Google Service Account**（默认）或 **Google Vertex AI**。
* **Project ID**：使用 **Google Service Account** 身份验证时，n8n 会用该服务账号的访问权限加载项目列表。从列表中选择一个项目，或手动输入项目 ID。使用 **Google Vertex AI** 身份验证时，请在凭据中配置项目。
* **Model Name**：输入用于生成嵌入的模型名称。
* **Region**：选择 **Default (Use Credential Region)** 即使用凭据中设置的区域。要覆盖它，可选择 **Global**、**EU (Multi-Region)** 或 **US (Multi-Region)**。

可用嵌入模型的更多信息参见 [Google VertexAI 嵌入 API 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Embeddings Google Vertex 节点文档集成模板](https://n8n.io/integrations/embeddings-google-vertex)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Google Vertex AI 嵌入文档](https://docs.langchain.com/oss/javascript/integrations/embeddings/google_vertex_ai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
