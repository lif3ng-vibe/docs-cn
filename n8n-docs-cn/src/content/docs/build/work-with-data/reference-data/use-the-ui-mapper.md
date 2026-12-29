---
title: "使用 UI 映射器"
---


数据映射指的是引用先前节点的数据。它不包含对数据的更改（转换），只是引用。

当你需要工作流中某个特定节点的数据时，可以[按名称引用节点](/build/work-with-data/reference-data/reference-previous-nodes/)。当工作流有多个分支，或者你需要访问若干步之前的数据时，这会非常有用。

你可以用以下方式映射数据：

* 使用表达式编辑器。
* 把数据从 **INPUT** 面板拖放到节点参数中。n8n 会自动为你生成表达式。

![把字段从 INPUT 面板拖入节点参数以生成表达式](/img/dG9yLmdpZg-expressioneditor.gif)

关于映射与条目关联错误的说明，请参考[条目关联错误](/build/work-with-data/reference-data/link-data-items/item-linking-errors/)。

参见[常用引用方式](/build/work-with-data/reference-data/reference-previous-nodes/#common-ways-of-referencing)。

## 相关资源

* [数据引用](/build/work-with-data/reference-data/)
* [引用先前节点](/build/work-with-data/reference-data/reference-previous-nodes/)
* [链接数据条目](/build/work-with-data/reference-data/link-data-items/)
