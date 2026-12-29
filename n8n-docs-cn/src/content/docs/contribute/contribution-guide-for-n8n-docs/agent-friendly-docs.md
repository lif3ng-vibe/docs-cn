---
title: "对智能体友好的文档"
description: "n8n Docs 所说的“对智能体友好”的文档是什么，以及该标准与风格指南的关系。"
---


n8n Docs 所说的“对智能体友好”（agent-friendly）的文档是什么，以及该标准与风格指南的关系。

人类和智能体（AI agent）都会阅读 n8n Docs。两类用户对文档的需求，重合之处远多于分歧。不过，智能体在高效解析和浏览文档方面有一些特殊需求。

本页说明“对智能体友好”对 n8n Docs 意味着什么，以及它为什么重要。这些准则对为文档撰稿的贡献者，以及任何想了解 n8n Docs 理念的用户都有参考价值。

## 为什么这对 n8n Docs 很重要

有两类相互重叠的读者通过智能体而非浏览器使用 n8n Docs：

* **人们向智能体提问，而不是自行搜索**。越来越多的文档访问量来自 AI 助手和搜索智能体，它们抓取页面来回答问题，而不是由用户点击站点导航、直接查看某个页面。
* **人们使用编码智能体（coding agent）基于 n8n 进行开发**。编写工作流、节点或集成的人，越来越多地借助 AI 编码工具完成。这些工具会直接检索 n8n Docs，让自己的工作建立在最新、准确的信息之上，而不是过时的训练数据。

## 什么才算对智能体友好

该标准分为四个层次。

### 机器可读的交付方式

智能体需要一种无需渲染完整网页就能获取内容的方式。n8n Docs 提供了以下几条途径：

* **Markdown**：每个页面都以干净的 Markdown 提供，而不仅仅是渲染后的 HTML。
* **llms.txt**：[`llms.txt`](https://docs.n8n.io/llms.txt) 和 [`llms-full.txt`](https://docs.n8n.io/llms-full.txt) 列出了所有已发布的页面，供支持该格式的智能体使用。
* **MCP 服务器**：MCP 服务器把文档直接提供给 MCP 客户端。参见[连接 n8n Docs MCP 服务器](/connect/connect-to-n8n-docs-mcp-server/)。
* **AI 搜索**：AI 驱动的搜索（Kapa.ai）直接基于文档、博客和社区论坛回答问题。
* **Context7**：[Context7](https://context7.com/) 为 n8n Docs 建立索引，让编辑器内的编码智能体可以在开发过程中随时检索最新文档。

### 全站一致性

* **术语**：n8n Docs 在所有地方对同一概念使用同一个术语。这能同时减少人类用户和智能体的困惑。参见[术语与命名](/contribute/contribution-guide-for-n8n-docs/terminology/)。
* **URL 稳定**：页面重命名后 URL 保持不变；即使某个 URL 确实发生了变化，也会配置重定向。
* **功能可用性**：依赖 n8n 版本或套餐的信息，会放在它所适用的作用域上：适用于整页或整节的，用提示框（hint）标注；顺带一提的，用行内文字；适用于表格某一行的，放在对应的单元格中。这样，只检索到页面片段的智能体也能看到正确的上下文。参见[功能可用性](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#功能可用性)。
* **审核流程**：新页面和修改在发布前，会在 n8n Docs 的[公开 GitHub 仓库](https://github.com/n8n-io/n8n-docs)上经过一致性与技术准确性审核，由人工审核者和 n8n Docs 的 AI 审核工具 [cubic](https://www.cubic.dev/) 共同完成。

### 结构与导航

* **页面长度**：n8n Docs 把内容拆分成聚焦的页面，长度足够短，智能体检索时不会被截断。搜索和文档助手会按 `##`/`###` 标题对内容分块，一次检索一节。而过小的页面或小节，会被合并进不相关的相邻内容。把一个主题过度拆分到多个小页面，会明显降低回答质量。参见[页面长度与粒度](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#页面长度与粒度)。
* **小节自包含**：每一节都独立成立，不依赖“如上文所述”之类的信息。智能体可能只检索到页面的某个分块或小节，而不是完整内容，有时甚至只有一个标题。参见[让每一节自包含](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#让每个小节自成一体)。
* **开门见山的开头**：每个页面在 H1 之后紧跟一句通俗易懂的回答。AI 助手和搜索入口常常只显示这一句作为引用来源，因此具体的开头能同时提高引用率和回答准确性。参见[以一句话回答开头](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#开头给出单句答案)。
* **交叉链接**：页面会明确链接到前置条件、后续步骤和相关主题，让智能体可以沿路径浏览，而不必猜测 URL。相互链接的页面还会形成主题簇（topic cluster），AI 搜索会把这视为内容深度的信号，其被引用的频率远高于孤立页面。参见[链接相关页面、前置条件和后续步骤](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#链接相关页面前置条件与后续步骤)。

### 内容与示例

* **文字优先于图片**：操作说明应写在易于解析的文字里，而不是放在图片中。智能体和屏幕阅读器只能拿到图片的替代文字（alt text）和文件路径，看不到图片本身。截图只能印证读者已经从页面文字中了解的内容，本身永远不能独立承载含义。参见[图片](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#图片)。
* **完整的示例**：n8n Docs 尽力为具有代码、表达式或配置界面的功能提供完整示例。既要覆盖常见情形，也要覆盖会出错的情形，因为智能体会直接照抄示例，无法推断未展示的部分。参见[为每个功能提供完整示例](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#为每个功能给出可运行的示例)。
* **标签页内容**：标签页内容应保持少而短，因为人只会看到一个标签页，而智能体会读所有标签页。参见[标签页内容](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/#标签页内容)。

## 这与风格指南的关系

本页解释背后的原因。[贡献指南](/contribute/contribution-guide-for-n8n-docs/)介绍贡献流程，[风格指南](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/)列出需要遵循的具体规则。其中若干条规则——包括页面长度、小节自包含、内部链接、功能可用性、图片和标签页内容——正是因为能让文档同时服务于智能体和人类才存在的。如果你要贡献内容，直接遵循风格指南即可。想了解某条规则背后的原因，或者正在权衡某个新做法是否值得立为规则时，再回到本页。

## 仍在演进的部分

并非每条准则都已有定论。n8n Docs 在持续测试和研究怎样才算对智能体友好的文档，并开发新的系统来帮助达成这些标准。对智能体友好是文档实践中变化很快的领域，本页也会随着实践的成熟而更新。

## 相关资源

* [n8n Docs 贡献指南](/contribute/contribution-guide-for-n8n-docs/)
* [n8n Docs 风格指南](/contribute/contribution-guide-for-n8n-docs/style-guide-for-n8n-docs/)
* [术语与命名](/contribute/contribution-guide-for-n8n-docs/terminology/)
