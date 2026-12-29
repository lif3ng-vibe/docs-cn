---
title: "使用向量存储和搜索数据"
description: "了解向量数据库。学习 n8n 如何提供向量数据库，以及使用它们所需的关键组件，包括嵌入（embedding）、检索器和文档加载器。"
---


了解向量数据库。学习 n8n 如何提供向量数据库，以及使用它们所需的关键组件，包括嵌入（embedding）、检索器和文档加载器。

向量数据库把信息存储为数字：

> 向量数据库是一种把数据存储为高维向量的数据库，高维向量是特征或属性的数学表示。（[来源](https://learn.microsoft.com/en-us/semantic-kernel/memories/vector-db)）

这使得相似性搜索又快又准。有了向量数据库，你不必使用传统数据库查询，而是可以基于语义和上下文含义来搜索相关数据。

## 一个简化示例 <a id="a-simplified-example"></a>

向量数据库可以存储"n8n 是一个可自托管的源码可用自动化工具"这句话，但它存储的不是文本，而是一个表示其特征的维度数组（0 到 1 之间的数字）。这并不是把句子里的每个字母都变成数字，而是让向量数据库中的向量来描述这句话。

假设在某个向量存储中，`0.1` 代表 `automation tool`（自动化工具）、`0.2` 代表 `source available`（源码可用）、`0.3` 代表 `can be self-hosted`（可自托管）。你可能会得到如下向量：

| 句子                                                             | 向量（维度数组）             |
| ---------------------------------------------------------------- | ---------------------------- |
| n8n is a source-available automation tool that you can self-host | \[0.1, 0.2, 0.3]             |
| Zapier is an automation tool                                     | \[0.1]                       |
| Make is an automation tool                                       | \[0.1]                       |
| Confluence is a wiki tool that you can self-host                 | \[0.3]                       |

:::note
**这个示例非常简化**

实际上，向量要复杂得多。一个向量的大小可以从几十维到上千维不等。维度与单一特征之间并不存在一一对应关系，所以你无法把单个维度直接翻译成单个概念。这个示例只是一个近似的思维模型，不是真正的技术理解。
:::

## 相似性搜索的威力演示 <a id="demonstrating-the-power-of-similarity-search"></a>

Qdrant 提供了[向量搜索演示](https://qdrant.tech/demo/)，帮助用户理解向量数据库的威力。[美食发现演示](https://food-discovery.qdrant.tech/)展示了向量存储如何基于视觉相似性来匹配图片。

> 这个演示使用来自 Delivery Service 的数据。用户可以对菜品照片点赞或点踩，应用会根据外观推荐更多相似的餐品。还可以选择只查看配送半径内餐厅的结果。（[来源](https://qdrant.tech/demo/)）

完整技术细节请参考 [Qdrant demo-food-discovery GitHub 仓库](https://github.com/qdrant/demo-food-discovery)。

## 嵌入、检索器、文本分割器和文档加载器 <a id="embeddings-retrievers-text-splitters-and-document-loaders"></a>

向量数据库需要其他工具才能运作：

* 文档加载器和文本分割器：文档加载器负责拉取文档和数据，并为嵌入[^1]做好准备。文档加载器可以使用文本分割器把文档拆分成块。
* 嵌入：嵌入是把数据（文本、图像等）转换成向量、再转换回原始数据的工具。注意 n8n 只支持文本嵌入。
* 检索器：检索器从向量数据库中获取文档。你需要把检索器与嵌入配对使用，才能把向量转换回数据。

## 相关资源

* [了解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [链的作用](/build/integrate-ai/understand-ai-components/what-chains-do/)
* [智能体的作用](/build/integrate-ai/understand-ai-components/what-agents-do/)
* [记忆如何工作](/build/integrate-ai/understand-ai-components/how-memory-works/)
* [工具如何工作](/build/integrate-ai/understand-ai-components/how-tools-work/)
* [检索相关上下文](/build/integrate-ai/understand-ai-components/retrieve-relevant-context/)
* [智能体 vs 链](/build/integrate-ai/understand-ai-components/agents-vs-chains/)

[^1]: 嵌入是使用向量对数据的数值表示。AI 通过在多个维度上映射取值，借助嵌入来解读复杂的数据和关系。向量数据库（或称向量存储）就是为存储和访问嵌入而设计的数据库。
