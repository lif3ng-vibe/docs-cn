---
title: "条目如何在各工作流之间建立关联"
---


节点创建的每个输出条目都带有元数据，将这些输出条目链接到生成它们时所用的输入条目。这样就形成了一条条目链，你可以沿着它回溯，访问之前的条目。这一机制理解起来可能比较复杂，尤其是节点对数据进行拆分或合并的时候。在构建自己的程序化节点时，或者在某些使用 Code 节点的场景下，你需要理解条目关联。

本文档提供这一功能的概念性概述。关于具体用法，请参考：

* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)：构建节点时如何处理条目关联的细节。
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)：在 Code 节点中处理条目关联的方法。
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)：了解你在编辑器 UI 中可能遇到的错误。

## n8n 的自动条目关联 <a id="n8ns-automatic-item-linking"></a>

如果节点没有控制输入条目与输出条目的关联方式，n8n 会尝试自动猜测如何关联这些条目：

* 单输入、单输出：输出链接到输入。
* 单输入、多输出：所有输出都链接到该输入。
* 多输入、多输出：
  * 如果你保留了输入条目，但改变了顺序（或删除了部分但保留其余部分），n8n 可以自动添加正确的关联条目信息。
  * 如果输入与输出数量相等，n8n 会按顺序关联条目。也就是说 output-1 链接到 input-1，output-2 链接到 input-2，依此类推。
  * 如果数量不相等，或者你创建了全新的条目，n8n 就无法自动关联条目。

如果 n8n 无法自动关联条目，而节点又没有处理条目关联，n8n 会显示错误。更多信息请参考[条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)。

## 条目关联示例 <a id="item-linking-example"></a>

![一张示意图，展示多条线程把多个条目沿工作流一路回溯关联起来](/img/luZXMucG5n-item-linking-multiple-lines.png)

在这个示例中，即使条目顺序发生了变化，n8n 仍有可能把某个节点中的条目向前回溯若干步建立关联。这意味着按字母顺序对电影排序的节点，可以访问获取著名电影演员的节点中关联条目的信息。

访问关联条目的方法取决于你使用的是 UI、表达式还是 Code 节点。请参阅以下资源：

* [在 UI 中映射](/build/work-with-data/reference-data/use-the-ui-mapper/)
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)

## 相关资源

* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
* [在 Code 节点中访问关联条目](/build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node/)
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)
* [条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)
* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)
