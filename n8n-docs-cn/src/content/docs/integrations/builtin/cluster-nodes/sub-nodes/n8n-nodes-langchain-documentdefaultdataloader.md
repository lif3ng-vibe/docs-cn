---
title: "Default Data Loader"
---


了解如何在 n8n 中使用 Default Data Loader 节点。参考技术文档，把 Default Data Loader 节点集成到你的工作流中。

用 Default Data Loader 节点加载二进制数据文件或 JSON 数据，供[向量存储](#user-content-fn-1)[^1]或摘要使用。

本页列出 Default Data Loader 节点支持的参数，并提供更多资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

* **Text Splitting**：从以下选项中选择：
  * **Simple**：使用 [Recursive Character Text Splitter](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-textsplitterrecursivecharactertextsplitter/)，块大小为 1000，重叠为 200。
  * **Custom**：允许你连接任选的文本分割器。
* **Type of Data**：选择 **Binary** 或 **JSON**。
* **Mode**：从以下选项中选择：
  * **Load All Input Data**：使用节点的全部输入数据。
  * **Load Specific Data**：用[表达式](/build/work-with-data/expressions-versus-data-nodes/)定义你要加载的数据。你既可以添加文本，也可以添加表达式。这意味着你可以用文本与表达式的组合创建自定义文档。
* **Data Format**：把 **Type of Data** 设为 **Binary** 时显示。为你的二进制数据选择文件的 MIME 类型。如果想让 n8n 替你设置数据格式，选择 **Automatically Detect by MIME Type**。如果你设置了具体的数据格式，而传入文件的 MIME 类型与之不符，节点会报错。如果使用 **Automatically Detect by MIME Type**，当文件 MIME 类型匹配不到受支持的数据格式时，节点会回退为文本格式。

## 节点选项 <a id="node-options"></a>

* **Metadata**：设置要随文档一同存入向量存储的元数据。用向量存储节点检索数据时，**Metadata Filter** 选项匹配的就是它。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Default Data Loader 节点文档集成模板](https://n8n.io/integrations/default-data-loader)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的文档加载器文档](https://docs.langchain.com/oss/javascript/integrations/document_loaders/file_loaders)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。
