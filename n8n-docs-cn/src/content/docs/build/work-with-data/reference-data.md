---
title: "引用数据"
---


引用数据（reference data），也叫数据映射（data mapping），指访问工作流中先前节点的信息。这让你可以把前面步骤的输出用作后续节点的输入，构建出把数据贯穿多个操作的动态工作流。

引用数据并不会修改数据。你只是指向已经存在的值，以便在节点参数、表达式或自定义代码中使用它们。

如果你想修改正在引用的数据，请查看[变换数据](/build/work-with-data/transform-data/approaches-for-transforming-data/)。

## 如何引用数据 <a id="how-to-reference-data"></a>

引用数据的主要方式是使用[表达式](/build/work-with-data/expressions-versus-data-nodes/#expressions)。你可以直接在参数字段中输入表达式，也可以在 UI 中把字段从 Input 面板拖放进来。表达式会借助[条目链接](/build/work-with-data/reference-data/link-data-items/)自动确定该使用哪个条目。

## 本节内容

* [使用 UI 映射器](/build/work-with-data/reference-data/use-the-ui-mapper/)：在编辑器中拖放字段来引用数据。
* [引用先前节点](/build/work-with-data/reference-data/reference-previous-nodes/)：处理当前节点输入与先前节点输出的各种方法。
* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)：条目如何与生成它们的条目关联起来。

## 相关资源

* [处理数据](/build/work-with-data/)
* [理解 n8n 的数据结构](/build/work-with-data/understand-n8ns-data-structure/)
* [表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)
* [变换数据](/build/work-with-data/transform-data/)
* [过滤不需要的数据](/build/work-with-data/filter-out-unwanted-data/)
* [固定与模拟数据](/build/work-with-data/pin-and-mock-data/)
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [数据表](/build/work-with-data/data-tables/)
