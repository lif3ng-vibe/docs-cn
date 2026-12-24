---
title: "检索相关上下文"
description: "借助检索增强生成（RAG），你可以让模型访问特定上下文的资源，帮助生成相关的回答。了解 RAG 的原理以及如何在 n8n 中使用。"
---


借助检索增强生成（RAG），你可以让模型访问特定上下文的资源，帮助生成相关的回答。了解 RAG 的原理以及如何在 n8n 中使用。

n8n 中的 RAG（Retrieval-Augmented Generation，检索增强生成）把 AI 的回答锚定在你自己的数据上：先把文档插入向量存储，再从 AI 智能体或直接对其进行查询。

## 什么是 RAG <a id="what-is-rag"></a>

[检索增强生成（RAG）](#user-content-fn-1)[^1]是一种把语言模型与外部数据源相结合来改进 AI 回答的技术。RAG 系统不只依赖模型内部的训练数据，而是检索相关文档，把回答[^2]锚定在最新的、领域相关的或专有的知识上。RAG 工作流通常依赖向量存储来高效地管理和搜索这些外部数据。

## 什么是向量存储？ <a id="what-is-a-vector-store"></a>

[向量存储](#user-content-fn-3)[^3]是一种专门用于存储和搜索高维向量的数据库：向量是文本、图像或其他数据的数值表示。上传文档时，向量存储会把它切分成块（chunk），并用[嵌入模型](#user-content-fn-4)[^4]把每一块转换为向量。

你可以用相似度搜索查询这些向量，它基于*语义含义*而非关键词匹配来构造结果。这使向量存储成为 RAG 以及其他需要在大规模知识集合上进行检索和推理的 AI 系统的强大基础。

## 如何在 n8n 中使用 RAG <a id="how-to-use-rag-in-n8n"></a>

:::note
**从一个 RAG 模板开始**

👉 用 [RAG Starter Template](https://n8n.io/workflows/5010-rag-starter-template-using-simple-vector-stores-form-trigger-and-openai) 在 n8n 中体验 RAG。该模板包含两个现成的工作流：一个用于上传文件，一个用于查询文件。
:::

### 把数据插入你的向量存储 <a id="inserting-data-into-your-vector-store"></a>

在你的智能体能够访问自定义知识之前，需要先把数据上传到向量存储：

1. 添加获取源数据所需的节点。
2. 插入一个 **Vector Store** 节点（例如 [Simple Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoreinmemory/)），并选择 **Insert Documents** 操作。
3. 选择一个**嵌入模型**（embedding model），它会把你的文本转换为向量嵌入。如何[选择合适的嵌入模型](#how-do-i-choose-the-right-embedding-model)，请参阅常见问题。
4. 添加一个 [Default Data Loader](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-documentdefaultdataloader/) 节点，它会把你的内容切分成块。你可以使用默认设置，也可以自定义分块策略：
   * **Character Text Splitter**：按字符长度切分。
   * **Recursive Character Text Splitter**：按 Markdown、HTML、代码块或简单字符递归切分（对大多数用例推荐使用）。
   * **Token Text Splitter**：按 token 数量切分。
5. （可选）为每个块添加**元数据**（metadata），丰富上下文并便于后续过滤。

### 查询你的数据 <a id="querying-your-data"></a>

查询数据主要有两种方式：使用智能体，或直接通过节点。

### 使用智能体 <a id="using-agents"></a>

1. 在工作流中添加一个[智能体](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/)。
2. 把向量存储作为**工具**（tool）添加，并给出**描述**（description），帮助智能体理解何时使用它：
   * 设置 **limit** 来定义返回多少个块。
   * 启用 **Include Metadata** 为每个块提供额外上下文。
3. 添加与插入数据时相同的**嵌入模型**。

:::note
**专业提示**

为了在昂贵的模型上节省 token，你可以先用 [Vector Store Question Answer tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolvectorstore/) 检索相关数据，再把结果传给 Agent。具体效果可查看[这个模板](https://n8n.io/workflows/5011-save-costs-in-rag-workflows-using-the-qanda-tool-with-multiple-models)。
:::

### 直接使用节点 <a id="using-the-node-directly"></a>

1. 把你的向量存储节点添加到画布，选择 **Get Many** 操作。
2. 输入查询或提示词：
   * 为返回的块数量设置 **limit**。
   * 必要时启用 **Include Metadata**。

## 常见问题 <a id="faqs"></a>

### 如何选择合适的嵌入模型？ <a id="how-do-i-choose-the-right-embedding-model"></a>

合适的嵌入模型因场景而异。

一般来说，较小的模型（例如 `text-embedding-ada-002`）更快、更便宜，适合简短的通用文档或轻量 RAG 工作流。较大的模型（例如 `text-embedding-3-large`）提供更好的语义理解能力，适合长文档、复杂主题或对准确性要求高的场景。

### 我的用例适合哪种文本切分方式？ <a id="what-is-the-best-text-splitting-for-my-use-case"></a>

这同样在很大程度上取决于你的数据：

* 小块（例如 200 到 500 个 token）适合细粒度检索。
* 大块可以携带更多上下文，但可能被稀释或引入噪声。

设置合适的重叠（overlap）大小对 AI 理解块的上下文很重要。这也是为什么使用 Markdown 或代码块切分通常能让分块质量更好。

另一个好办法是为块补充更多上下文（例如关于块来自哪个文档的信息）。想深入了解的话，可以阅读[Anthropic 的这篇好文章](https://www.anthropic.com/news/contextual-retrieval)。

## 相关资源

* [理解 AI 组件](/build/integrate-ai/understand-ai-components/)
* [链的作用](/build/integrate-ai/understand-ai-components/what-chains-do/)
* [智能体的作用](/build/integrate-ai/understand-ai-components/what-agents-do/)
* [记忆的工作原理](/build/integrate-ai/understand-ai-components/how-memory-works/)
* [工具的工作原理](/build/integrate-ai/understand-ai-components/how-tools-work/)
* [用向量存储和检索数据](/build/integrate-ai/understand-ai-components/store-and-search-data-with-vectors/)
* [智能体与链的对比](/build/integrate-ai/understand-ai-components/agents-vs-chains/)

[^1]: 检索增强生成（RAG）是一种让 LLM 访问来自外部来源的新信息以改进 AI 回答的技术。RAG 系统会检索相关文档，把回答锚定在最新的、领域相关的或专有的知识上，以此补充其原始训练数据。RAG 系统通常依赖向量存储来高效地管理和搜索这些外部数据。

[^2]: 在 AI 中，特别是在检索增强生成（RAG）语境下，有据性（groundedness）衡量模型的回答在多大程度上准确反映来源信息。模型使用其来源文档生成有据的回答，而无据的回答则包含这些来源无法支持的推测或幻觉。

[^3]: 向量存储（vector store）或向量数据库存储信息的数学表示。配合嵌入和检索器使用，可以构建一个供 AI 在回答问题时访问的数据库。

[^4]: 嵌入（embedding）是数据以向量形式的数值表示。AI 通过在多个维度上映射取值，来解读复杂的数据及其关系。向量数据库（即向量存储）就是为存储和访问嵌入而设计的数据库。

