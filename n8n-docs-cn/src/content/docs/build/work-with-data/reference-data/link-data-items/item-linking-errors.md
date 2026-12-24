---
title: "条目关联错误"
---


在 n8n 中，你可以引用任意先前节点的数据，不必是紧邻的前一个节点：可以是链路中任何更早的节点。引用更早的节点时，你需要使用表达式语法 `$(node_name).item`。

<figure><img src="/img/luZXMucG5n-item-linking-multiple-lines.png" alt=""><figcaption><p>不同条目的线程示意图。得益于条目关联，你可以使用 `$('Get famous movie actors').item` 获取每部电影对应的演员。</p></figcaption></figure>

由于前一个节点中可能有多个条目，n8n 需要知道该用哪一个。使用 `.item` 时，n8n 会在幕后替你解决这一问题。这一机制的工作原理详见[条目关联概念](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)。

如果信息缺失，`.item` 会失败。为了确定该用哪个条目，n8n 会为每个条目在工作流的节点之间维护一条线程。对某个条目而言，这条线程会告诉 n8n 先前节点中的哪些条目生成了它。要在某个先前节点中找到匹配的条目，n8n 会沿着这条线程回溯，直到到达目标节点。

使用 `.item` 时，n8n 在以下情况会显示错误：

* 线程断裂
* 线程指向先前节点中的多个条目（因为无法确定该用哪一个）
* 你引用的节点与当前条目位于不同的分支

要解决这些错误，你可以避开 `.item`，也可以修复根本原因。

你可以改用 `.first()`、`.last()` 或 `.all()[index]` 来避开 `.item`。使用它们时，你需要知道目标条目在目标节点输出条目中的位置。这些方法的更多细节请参考[引用先前节点](/build/work-with-data/reference-data/reference-previous-nodes/)。

根本原因的修复方法取决于具体错误。

### 修复 "Info for expressions missing from previous node" 错误 <a id="fix-for-info-for-expressions-missing-from-previous-node"></a>

如果你看到这条错误消息：

> ERROR: Info for expression missing from previous node

说明链路中有一个节点没有返回配对信息。解决方案取决于前一个节点的类型：

* Code 节点：确保返回每个输出条目是由哪些输入条目生成的。更多信息请参考[在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)。
* 自定义节点或社区节点：节点创作者需要更新节点，使其返回每个输出条目所用的输入条目。更多信息请参考[面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)。

### 修复 "Multiple matching items for expression" 错误 <a id="fix-for-multiple-matching-items-for-expression"></a>

这条错误消息是：

> ERROR: Multiple matching items for expression

有时 n8n 会用多个条目创建一个条目，例如 Summarize、Aggregate 和 Merge 节点。这些节点可以合并来自多个条目的信息。

当你使用 `.item` 且存在多个可能的匹配时，n8n 不知道该用哪一个。解决办法有两种：

* 改用 `.first()`、`.last()` 或 `.all()[index]`。这些方法的更多细节请参考[引用先前节点](/build/work-with-data/reference-data/reference-previous-nodes/)。
* 引用另一个包含相同信息、但不存在多个匹配条目的节点。

### 修复 "Node is on another branch" 错误

这条错误消息是：

> `ERROR: '<node-name>' is on another branch`

你用 `.item` 引用的节点位于当前节点的上游，但当前条目并非来自该节点，因此 n8n 无法把当前条目匹配到那个节点中的条目。当两条分支重新汇合但它们的条目仍然彼此独立时，就会发生这种情况。

例如，一个处于 **Append** 模式的 **Merge** 节点会先输出 **Input 1** 的条目，再输出 **Input 2** 的条目。每个输出条目仍然只链接回一个输入。如果 **Input 2** 来自名为 **Get orders** 的节点，那么 `{{ $('Get orders').item.json.total }}` 对来自 **Input 2** 的条目能正常解析，对来自 **Input 1** 的条目则会失败。

表达式解析为 `null`，节点仍然成功，因此执行不会中断。n8n 会在编辑器的表达式预览中显示这个错误。

解决办法有两种：

* 用 `.first()`、`.last()` 或 `.all()[index]` 代替 `.item`。这些方法的更多细节请参考[引用先前节点](/build/work-with-data/reference-data/reference-previous-nodes/)。
* 如果是 **Merge** 节点把分支汇合到一起，把它设置为 **Combine** 模式，这样每个输出条目都会包含两个分支的数据。

## 相关资源

* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
* [条目如何在各工作流之间建立关联](/build/work-with-data/reference-data/link-data-items/how-items-link-through-workflows/)
* [在 Code 节点中访问关联条目](/build/work-with-data/reference-data/link-data-items/accessing-linked-items-in-the-code-node/)
* [在 Code 节点中保留关联关系](/build/work-with-data/reference-data/link-data-items/preserving-linking-in-the-code-node/)
* [面向节点创作者的条目关联](/build/work-with-data/reference-data/link-data-items/item-linking-for-node-creators/)
