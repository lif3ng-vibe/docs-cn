---
title: "Question and Answer Chain"
---

了解如何在 n8n 中使用 Question and Answer Chain 节点。参考技术文档，把 Question and Answer Chain 节点集成到你的工作流中。

用 Question and Answer Chain 节点把[向量存储](#user-content-fn-1)[^1]当作检索器来用。

本页列出 Question and Answer Chain 节点的节点参数，并提供更多资源的链接。

## 节点参数 <a id="node-parameters"></a>

### Query <a id="query"></a>

你想提出的问题。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-langchain.chainretrievalqa 集成模板](https://n8n.io/integrations/retrieval-qanda-chain)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于 LangChain 如何把向量存储用作检索器的示例，参见 [LangChain 语义搜索教程](https://docs.langchain.com/oss/javascript/langchain/knowledge-base)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

常见错误、问题及建议的解决步骤，参见[常见问题](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-chainretrievalqa/common-issues/)。

[^1]: 向量存储（vector store），即向量数据库，存储信息的数学表示。配合嵌入（embedding）和检索器使用，可创建一个 AI 在回答问题时能访问的数据库。
