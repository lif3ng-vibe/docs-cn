---
title: "GitHub Document Loader"
---


了解如何在 n8n 中使用 GitHub Document Loader 节点。参考技术文档，把 GitHub Document Loader 节点集成到你的工作流中。

:::caution
**功能可用性**

GitHub Document Loader 节点自 n8n 1.122.0 起已弃用。更多信息参见[已弃用与版本化节点](/integrations/builtin/deprecated-nodes/)。
:::

用 GitHub Document Loader 节点从 GitHub 仓库加载数据，供[向量存储](#user-content-fn-1)[^1]或摘要使用。

本页列出 GitHub Document Loader 节点的节点参数，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [GitHub 凭据](/integrations/builtin/credentials/github/)文档。该节点不支持使用 OAuth 进行身份验证。
:::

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
* **Repository Link**：输入你的 GitHub 仓库 URL。
* **Branch**：输入要使用的分支名称。

## 节点选项 <a id="node-options"></a>

* **Recursive**：选择是否包含子文件夹和文件（开启为包含，关闭为不包含）。
* **Ignore Paths**：输入要忽略的目录。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 GitHub Document Loader 节点文档集成模板](https://n8n.io/integrations/github-document-loader)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [LangChain 的文档加载器文档](https://docs.langchain.com/oss/javascript/integrations/document_loaders/file_loaders)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。
