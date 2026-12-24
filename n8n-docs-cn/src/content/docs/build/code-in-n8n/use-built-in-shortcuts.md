---
title: "使用内置捷径"
description: "n8n 的内置自定义方法与变量。"
---


n8n 的内置自定义方法与变量。

n8n 提供了内置方法与变量，用于处理数据以及访问 n8n 数据。本节给出可在表达式[^1]中使用的方法和变量的参考，并附简要说明。

:::caution
**表达式编辑器与 Code 节点中的可用性**

本参考中的方法与变量并不都能在 [Code 节点](/build/code-in-n8n/cookbook/code-node/)中使用。Code 节点运行的是原生 Luxon 之上的普通 JavaScript，而不是 n8n 的表达式引擎，所以参考页上任何标记为 **Source: Custom n8n functionality** 的条目（例如 [`DateTime.format()`](/build/work-with-data/transform-data/expression-reference/datetime/#datetimeformat)）都是 n8n 独有的扩展，在 Code 节点中可能不存在，也可能表现不同。

如果 Code 节点中的代码抛出 `... is not a function`，或者悄悄产出错误结果：

* 检查该方法的参考条目是否标记了 **Custom n8n functionality**。
* 寻找原生 Luxon 或 JavaScript 中的等价物。例如，用 [`toFormat()`](https://moment.github.io/luxon/api-docs/index.html#datetimetoformat) 代替 n8n 独有的 `DateTime.format()`。
* 注意有些方法两处都有但签名不同，例如 `DateTime.plus()`/`minus()`：n8n 的表达式版本接受 `(amount, unit)`，而原生 Luxon 的版本只接受单个类 Duration 对象（`{ days: 7 }`）。在 Code 节点中使用表达式风格的签名不会报错，但也得不到预期结果。

所有数据转换函数（本节列出的顶层辅助函数，如 `$if()` 或 `$jmespath()`）都只能在表达式编辑器中使用，Code 节点中不可用。
:::

[Cookbook](/build/code-in-n8n/) 包含一些常见任务的示例，其中包括一些[仅限 Code 节点](/build/code-in-n8n/cookbook/code-node/)的功能。

## 本节内容

* [JMESPath](/build/code-in-n8n/use-built-in-shortcuts/jmespath/)：在 n8n 中使用 JMESPath 库。
* [HTTP 节点](/build/code-in-n8n/use-built-in-shortcuts/http-node/)：HTTP Request 节点表达式中常见任务的方法。
* [LangChain Code 节点](/build/code-in-n8n/use-built-in-shortcuts/langchain-code-node/)：LangChain Code 节点中常见任务的方法。
* [n8n 元数据](/build/code-in-n8n/use-built-in-shortcuts/n8n-metadata/)：处理 n8n 元数据的方法。

## 相关资源

* [n8n 中的代码](/build/code-in-n8n/)
* [使用 Code 节点](/build/code-in-n8n/using-the-code-node/)
* [从 AI 获取编码帮助](/build/code-in-n8n/get-coding-help-from-ai/)
* [定义自定义变量](/build/code-in-n8n/define-custom-variables/)
* [Cookbook（代码手册）](/build/code-in-n8n/cookbook/)

[^1]: 在 n8n 中，表达式让你通过执行 JavaScript 代码来动态填充节点参数。你可以不提供静态值，而是使用 n8n 表达式语法，基于来自上一个节点、其他工作流或 n8n 环境的数据来定义该值。
