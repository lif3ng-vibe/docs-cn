---
title: "转换数据的方法"
---


n8n 中的数据转换是指在数据流经工作流时对它进行修改、重构或充实。包括更改数据格式、过滤或聚合取值、添加计算字段，以及转换数据结构以适配不同的节点。

n8n 使用预定义的[数据结构](/build/work-with-data/understand-n8ns-data-structure/)，保证所有节点都能正确处理传入的数据。当你的数据不符合这一结构，或者需要为你的使用场景修改数据时，就需要对数据进行转换。

n8n 提供了多种数据转换方式：

* [表达式](/build/work-with-data/expressions-versus-data-nodes/#expressions)让你直接在节点参数中使用 n8n 的表达式语法（`{{ }}`）转换数据
* [Code 节点](/build/work-with-data/expressions-versus-data-nodes/#code-node)让你编写自定义 JavaScript 或 Python，实现复杂转换。
* [AI Transform 节点](/build/work-with-data/expressions-versus-data-nodes/#ai-transform-node)根据自然语言提示词生成转换代码。
* 高级转换技巧：对于更复杂的数据操作，n8n 支持：
  * **三元运算符**：直接在表达式中写条件逻辑（`condition ? valueIfTrue : valueIfFalse`）
  * **链式函数**：组合多个转换函数
  * **复杂表达式**：在表达式语法中使用 JavaScript 方法与运算符
* 用于常见结构转换的专用节点：
  * [Aggregate](/integrations/builtin/core-nodes/n8n-nodes-base-aggregate/)：把分散的条目组合到一起
  * [Limit](/integrations/builtin/core-nodes/n8n-nodes-base-limit/)：限制条目数量
  * [Remove Duplicates](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/)：去除重复条目
  * [Sort](/integrations/builtin/core-nodes/n8n-nodes-base-sort/)：排序或随机打乱条目
  * [Split Out](/integrations/builtin/core-nodes/n8n-nodes-base-splitout/)：把列表拆分为单个条目
  * [Summarize](/integrations/builtin/core-nodes/n8n-nodes-base-summarize/)：像 Excel 数据透视表一样聚合数据

这些方式的对比见[表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)。

## 相关资源

* [转换数据](/build/work-with-data/transform-data/)
* [用于数据转换的表达式](/build/work-with-data/transform-data/expressions-for-data-transformation/)
* [表达式参考](/build/work-with-data/transform-data/expression-reference/)
