---
title: "Model Selector"
---


了解如何在 n8n 中使用 Model Selector 节点。参考技术文档，把 Model Selector 节点集成到你的工作流中。

Model Selector 节点在工作流执行期间，根据一组预定义的条件，动态地从已连接的语言模型中选择一个。这样你既能实现错误处理的回退机制，也能为特定任务挑选最优模型。

本页介绍 Model Selector 节点的节点参数，并提供相关资源的链接。

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 节点参数 <a id="node-parameters"></a>

### Number of Inputs <a id="number-of-inputs"></a>

指定可用于挂载语言模型的输入连线数量。

### Rules <a id="rules"></a>

每条规则定义了当特定条件匹配时要使用的模型。

Model Selector 节点从第一个输入开始按顺序评估各条规则，一旦找到匹配就停止评估。这意味着如果多条规则都能匹配，n8n 只会使用第一条匹配规则所定义的模型。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Model Selector 集成模板](https://n8n.io/integrations/model-selector)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。
