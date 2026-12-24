---
title: "Embeddings Mistral Cloud"
---


了解如何在 n8n 中使用 Embeddings Mistral Cloud 节点。参考技术文档，把 Embeddings Mistral Cloud 节点集成到你的工作流中。

用 Embeddings Mistral Cloud 节点为给定文本生成嵌入（embedding）[^1]。

本页列出 Embeddings Mistral Cloud 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Mistral Cloud 凭据](/integrations/builtin/credentials/mistral/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Model**：选择用于生成嵌入的模型。

可用模型的更多信息参见 [Mistral 的模型文档](https://docs.mistral.ai/models/)。

## 节点选项 <a id="node-options"></a>

* **Batch Size**：输入每个请求可发送的最大文档数。
* **Strip New Lines**：选择是否从输入文本中移除换行符（开启为移除，关闭为不移除）。n8n 默认开启。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Embeddings Mistral Cloud 节点文档集成模板](https://n8n.io/integrations/embeddings-mistral-cloud)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的 Mistral 嵌入文档](https://docs.langchain.com/oss/javascript/integrations/embeddings/mistralai)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 嵌入（embedding）是用向量表示数据的数值形式。AI 通过把值映射到多个维度来解读复杂数据和关系。向量数据库（向量存储）就是为存储和访问嵌入而设计的数据库。
