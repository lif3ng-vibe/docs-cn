---
title: "链接数据条目"
---


条目（item）是一份数据。节点接收一个或多个条目，对它们进行处理，然后输出新的条目。每个条目都会链接回前序节点中生成它的那些条目。

通常这一切会自动完成。只有以下情况你需要深入理解这一行为：

* 使用 Code 节点对输入与输出数据实现复杂行为。
* 构建程序化风格的节点。

本节提供：

* [条目关联概念](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)的概念性概述。
* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)说明。
* 为需要[使用数据路径](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)的最终用户提供支持：从先前节点取回条目数据，并在使用 Code 节点时关联条目。
* 关于[常见错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)的故障排查指南。

## 本节内容

* [条目如何在各工作流之间建立关联](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)：条目关联的概念性概述。
* [在 Code 节点中访问关联条目](/build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node/)：使用 `itemMatching()` 取回关联条目的数据。
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)：编写自定义代码时保持条目关联不被破坏。
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)：排查常见的条目关联错误。
* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)：节点创作者需要了解的条目关联知识。

## 相关资源

* [数据引用](/build/work-with-data/reference-data/)
* [使用 UI 映射器](/build/work-with-data/reference-data/use-the-ui-mapper/)
* [引用先前节点](/build/work-with-data/reference-data/reference-previous-nodes/)
