---
title: "表达式与数据节点"
description: "对比表达式、Code 节点、AI Transform 节点和数据变换节点，选择在 n8n 中处理数据的合适方式。"
---


对比表达式、Code 节点、AI Transform 节点和数据变换节点，选择在 n8n 中处理数据的合适方式。

n8n 提供多种处理和变换数据的方式。了解何时使用哪种方式，有助于你构建高效的工作流。

| 方式                        | 适用场景                                  | 示例                                                     | 可用范围          |
| ------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ | --------------------- |
| 表达式                     | 用现有数据设置单个参数值         | 取出 `{{$json.city}}`、格式化日期、简单数学运算             | 云端和自托管 |
| Code 节点                       | 编写完整的 JavaScript/Python 处理复杂变换 | 重构数据、遍历条目、使用外部库 | 云端和自托管 |
| AI Transform 节点               | 从自然语言生成变换代码       | `Group by user and sum totals`、`categorize by sentiment`    | 仅云端            |
| 其他数据变换节点 | 通过可视化界面执行常见操作        | 聚合条目、拆分数组、排序数据、去除重复项  | 云端和自托管 |

### 表达式 <a id="expressions"></a>

表达式是形似 JavaScript 的小段代码，你用 n8n 的 `{{ ... }}` 语法直接写进节点参数。它们可以基于先前节点的数据、工作流元数据或环境变量，动态设置参数值。

:::note
**能用表达式就用表达式**

表达式的优势在于能立即预览计算结果，因此在可行的情况下优先使用表达式。
:::

**适合使用表达式的场景**：

* 从先前节点的数据中取出某个值。例如 `{{$json.body.city}}`。
* 直接在字段里做轻量的变换或计算。
* 避免添加额外的节点，让逻辑紧贴你要设置的参数。

### Code 节点 <a id="code-node"></a>

[Code 节点](/integrations/builtin/core-nodes/n8n-nodes-base-code/)是一个专用节点，你在其中编写 JavaScript 或 Python，作为工作流的一个步骤运行。它可以访问先前节点传入的数据，你可以通过增、删、改条目来加工这些数据。你可以编写所需的任意自定义函数，并通过 `$` 语法使用 n8n 的内置方法和变量。

**适合使用 Code 节点的场景**：

* 你需要的逻辑或数据变换超出了表达式的能力，例如重构数组和对象、聚合或拆分条目、自定义算法。
* 你想一次性变换大量条目。
* 你想使用 promise、`console.log`，或在自托管环境中使用外部 npm 模块。

### AI Transform 节点 <a id="ai-transform-node"></a>

这个节点根据简短的自然语言提示词生成代码片段。它能感知上下文，理解你工作流中的节点和数据类型。生成的代码在节点中是只读的，你可以把它复制到 Code 节点中修改。

**适合使用 AI Transform 节点的场景**：

* 你清楚想要什么样的变换，但不想手写代码。
* 你想让 AI 起草变换逻辑，然后直接在节点中运行，或复制到 Code 节点进一步定制。

### 其他数据变换节点 <a id="other-data-transformation-nodes"></a>

n8n 提供了一组用于变换数据的节点：

* [Aggregate](/integrations/builtin/core-nodes/n8n-nodes-base-aggregate/)：把多个独立条目（或其中的一部分）归组为单个条目。
* [Limit](/integrations/builtin/core-nodes/n8n-nodes-base-limit/)：删除超出设定最大数量的条目。
* [Remove Duplicates](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/)：识别并删除在全部字段或部分字段上完全相同的条目。
* [Sort](/integrations/builtin/core-nodes/n8n-nodes-base-sort/)：按你想要的顺序整理列表，或生成随机选取。
* [Split Out](/integrations/builtin/core-nodes/n8n-nodes-base-splitout/)：把一个包含列表的单个数据条目拆分为多个条目。
* [Summarize](/integrations/builtin/core-nodes/n8n-nodes-base-summarize/)：聚合条目，类似 Excel 数据透视表。

**适合使用数据变换节点的场景**：

* 你需要的操作正好对应某个变换节点的用途。
* 你想要一个带引导式界面的无代码方案。
* 你更喜欢可视化地搭建工作流，而不是写表达式或代码。

关于引用、变换和构造数据的其他方式，请参见[处理数据](/build/work-with-data/)。

## 相关资源

* [处理数据](/build/work-with-data/)
* [理解 n8n 的数据结构](/build/work-with-data/understand-n8ns-data-structure/)
* [引用数据](/build/work-with-data/reference-data/)
* [变换数据](/build/work-with-data/transform-data/)
* [过滤不需要的数据](/build/work-with-data/filter-out-unwanted-data/)
* [固定与模拟数据](/build/work-with-data/pin-and-mock-data/)
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)
* [数据表](/build/work-with-data/data-tables/)
