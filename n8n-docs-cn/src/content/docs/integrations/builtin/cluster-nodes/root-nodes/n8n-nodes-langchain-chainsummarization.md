---
title: "Summarization Chain"
---

了解如何在 n8n 中使用 Summarize Chain 节点。参考技术文档，把 Summarize Chain 节点集成到你的工作流中。

用 Summarization Chain 节点对多个文档做摘要。

本页列出 Summarization Chain 节点的节点参数，并提供更多资源的链接。

## 节点参数 <a id="node-parameters"></a>

在 **Data to Summarize** 中选择需要摘要的数据类型。所选数据类型决定了其余的节点参数。

* **Use Node Input (JSON)** 和 **Use Node Input (Binary)**：对从工作流流入节点的数据做摘要。
  * 你可以配置 **Chunking Strategy**（分块策略）：选择用什么策略定义数据块的大小。
    * 如果选择 **Simple (Define Below)**，之后可以设置 **Characters Per Chunk** 和 **Chunk Overlap (Characters)**。
    * 如果想连接一个提供更多配置选项的分隔器（splitter）子节点，请选择 **Advanced**。
* **Use Document Loader**：对由文档加载器（document loader）子节点提供的数据做摘要。

## 节点选项 <a id="node-options"></a>

你可以配置摘要方法和提示词。选择 **Add Option** > **Summarization Method and Prompts**。

**Summarization Method** 中的选项：

* **Map Reduce**：先独立摘要每个数据块，再把各段摘要合并。这是推荐选项。
* **Refine**：先摘要第一个数据块，然后依次用后续每个数据块更新这段摘要。
* **Stuff**：把所有文本放在一个提示词里发给模型。适用于能放进模型上下文窗口的短文本。

你可以自定义 **Individual Summary Prompts** 和 **Final Prompt to Combine**。节点里已有示例。必须包含 `"{text}"` 占位符。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Summarization Chain 节点文档的集成模板](https://n8n.io/integrations/summarization-chain)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
