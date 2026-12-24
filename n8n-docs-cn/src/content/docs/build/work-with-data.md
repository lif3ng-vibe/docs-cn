---
title: "处理数据"
---


在 n8n 中，数据在节点之间逐一流经工作流。每个节点接收数据、处理数据，并把结果传给下一个节点。理解数据在你的工作流中如何移动和变换，是构建高效工作流的基础。

## 数据在 n8n 中如何运作 <a id="how-data-works-in-n8n"></a>

**数据流经节点**：连接节点后，数据会自动从一个节点传到下一个节点。每个节点处理收到的数据，并根据自己的配置输出结果。

**查看每个阶段的数据**：你可以在工作流的任意位置检查数据：

* **节点详情视图**（Node details view）：双击任意节点查看它的输入和输出数据。可在**模式**（Schema）、**表**（Table）和 **JSON** 视图之间切换。模式视图只显示第一个条目的简化结构，表视图和 JSON 视图则显示完整数据集。
* **执行日志**（Execution logs）：回看过往的工作流运行，查看流经每个节点的数据。

**引用先前的数据**：使用[数据映射](/build/work-with-data/reference-data/)来引用工作流中更早节点的数据。你可以：

* 通过 UI 从之前的节点中选择值
* 编写[表达式](/build/work-with-data/expressions-versus-data-nodes/)动态访问和组合数据
* 按名称引用特定节点以获取其输出

**变换数据**：n8n 提供多种修改数据的方式：

* 使用专用的变换节点（Aggregate、Split Out、Sort 等）
* 直接在节点参数中编写[表达式](/build/work-with-data/transform-data/expressions-for-data-transformation/)
* 使用 [Code 节点](/build/work-with-data/expressions-versus-data-nodes/#code-node)编写自定义 JavaScript 或 Python 逻辑
* 使用 [AI Transform 节点](/build/work-with-data/expressions-versus-data-nodes/#ai-transform-node)进行 AI 辅助变换

**理解数据结构**：n8n 在所有节点上使用[一致的数据结构](/build/work-with-data/understand-n8ns-data-structure/)，因此数据在整个工作流中的流动和变换方式是可以预判的。

## 本节内容

* [理解 n8n 的数据结构](/build/work-with-data/understand-n8ns-data-structure/)：n8n 如何组织数据并在节点之间传递。
* [表达式与数据节点](/build/work-with-data/expressions-versus-data-nodes/)：对比表达式、Code 节点、AI Transform 节点和数据变换节点。
* [引用数据](/build/work-with-data/reference-data/)：引用工作流中更早节点的数据。
* [变换数据](/build/work-with-data/transform-data/)：在数据流经工作流时修改、重构或充实它。
* [过滤不需要的数据](/build/work-with-data/filter-out-unwanted-data/)：在 UI 中或工作流执行期间过滤数据。
* [固定与模拟数据](/build/work-with-data/pin-and-mock-data/)：在开发过程中固定和模拟工作流中的数据。
* [处理特殊数据类型](/build/work-with-data/handle-special-data-types/)：处理二进制文件、日期时间和嵌套 JSON。
* [数据表](/build/work-with-data/data-tables/)：在项目边界内存储和管理结构化表格数据。

## 相关资源

* [Build](/build/readme/)
* [理解工作流](/build/understand-workflows/)
* [构建并管理智能体](/build/build-and-manage-agents/)
* [构建工作流的方式](/build/ways-of-building-workflows/)
* [管理工作流](/build/manage-workflows/)
* [流程逻辑](/build/flow-logic/)
* [在 n8n 中写代码](/build/code-in-n8n/)
* [集成 AI](/build/integrate-ai/)
* [键盘快捷键](/build/keyboard-shortcuts/)
