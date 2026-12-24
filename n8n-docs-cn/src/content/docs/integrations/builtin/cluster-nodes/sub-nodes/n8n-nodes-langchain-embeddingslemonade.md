---
title: "Embeddings Lemonade"
---


了解如何在 n8n 中使用 Embeddings Lemonade 节点。参考技术文档，把 Embeddings Lemonade 节点集成到你的工作流中。

用 Embeddings Lemonade 节点，借助由 Lemonade 服务器托管和管理的模型生成向量嵌入。该节点适用于执行语义搜索、聚类、相似度匹配或任何需要文本数值向量表示的工作流。

本页列出 Embeddings Lemonade 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Lemonade 凭据](/integrations/builtin/credentials/lemonade/)文档。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

用以下参数配置节点。

### Model <a id="model"></a>

将生成嵌入的模型。模型通过为本节点配置的 Lemonade 服务器加载和管理。从你的 Lemonade 实例提供的可用选项列表中选择想要的模型。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Embeddings Lemonade 节点文档集成模板](https://n8n.io/integrations/embeddings-lemonade)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Lemonade Server 的文档](https://lemonade-server.ai/docs/)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
