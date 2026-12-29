---
title: "转换为子工作流"
description: "在工作流中选中若干节点，将它们转换为子工作流。"
---


在工作流中选中若干节点，将它们转换为子工作流。

:::note
**功能可用性**

子工作流转换功能自 n8n 1.97.0 起可用。
:::

你可以使用子工作流转换，把工作流拆分重构为可复用的部分，作为工作流[流程逻辑](/build/flow-logic/)的一部分。引用其他节点的表达式会被自动更新，并作为参数添加到 [Execute Workflow Trigger](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/) 节点中。

关于这一概念的总体介绍，请参阅[子工作流](/build/flow-logic/break-workflows-into-smaller-parts/)。

## 为子工作流选择节点 <a id="selecting-nodes-for-a-sub-workflow"></a>

要把工作流的一部分转换为子工作流，必须先在原工作流中选中要转换的节点。

做法是框选一组有效节点。所选范围必须连续，并且最多只能通过一个起始节点和一个结束节点连接到工作流的其余部分。所选范围必须满足以下条件：

* 不得包含触发器节点。
* 所选范围内只能有一个节点存在来自范围*之外*节点的入站连线。
  * 该节点可以有多条入站连线，但只能有一个输入*分支*（也就是说，它不能是 [Merge 节点](/integrations/builtin/core-nodes/n8n-nodes-base-merge/)之类的节点）。
  * 该节点不能有来自所选范围内其他节点的入站连线。
* 所选范围内只能有一个节点存在通往范围*之外*节点的出站连线。
  * 该节点可以有多条出站连线，但只能有一个输出分支（例如不能是 [If 节点](/integrations/builtin/core-nodes/n8n-nodes-base-if/)）。
  * 该节点不能有通往所选范围内其他节点的出站连线。
* 所选范围必须包含输入节点和输出节点之间的所有节点。

## 如何把工作流的一部分转换为子工作流 <a id="how-to-convert-part-of-a-workflow-to-a-sub-workflow"></a>

在画布上选中所需的节点，然后右键点击画布空白处，选择**转换为子工作流**（Convert to sub-workflow）。

## 注意事项 <a id="things-to-keep-in-mind"></a>

大多数子工作流转换都能顺利完成，但有以下几点注意事项和限制：

* **必须手动设置输入和输出的类型约束**：默认情况下，子工作流的输入和输出接受所有类型。你可以在子工作流的 [Execute Sub-workflow Trigger 节点](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflowtrigger/)和 [Edit Fields（set）节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)中设置期望的类型（后者标记为**返回**（Return），且仅在子工作流有输出时才会显示）。
* **对 AI 节点的支持有限**：处理 AI 工具这类子节点时，必须将它们全部选中，并且在转换前可能需要复制与其他 AI 智能体共享的节点。
* **使用 v1 执行顺序**：无论父工作流的设置如何，新生成的工作流都会使用 [`v1` 执行顺序](/build/flow-logic/understand-execution-order/)——你可以在设置中改回来。
* **`first()`、`last()`、`all()` 等取值函数需要格外小心**：使用这些函数的表达式不一定能顺利迁移到子工作流上下文中。n8n 可能会对它们进行转换以尽量保留原有功能，但你应该确认它们在新上下文中按预期工作。<br>

  <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>子节点参数后缀</strong></p><p>n8n 会给被这些函数访问的变量名添加 <code>_firstItem</code>、<code>_lastItem</code>、<code>_allItems</code> 之类的后缀。这有助于保留原始表达式的信息，因为在子工作流上下文中条目顺序可能不同。</p></div>
* **`itemMatching` 函数需要固定索引**：使用 [`itemMatching` 函数](/build/work-with-data/reference-data/reference-previous-nodes/)时，索引值不能使用表达式，必须传入固定数字。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件分流](/build/flow-logic/split-with-conditionals/)
* [合并数据](/build/flow-logic/merge-data/)
* [循环](/build/flow-logic/loop/)
* [等待](/build/flow-logic/wait/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)

