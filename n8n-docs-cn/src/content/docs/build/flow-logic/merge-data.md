---
title: "合并数据"
description: "在 n8n 工作流中合并数据流。"
---


在 n8n 工作流中合并数据流。

合并（merge）把多条数据流汇到一起，是 n8n [流程逻辑](/build/flow-logic/)的一部分。根据工作流的需求，你可以用不同的节点来实现。

* 合并来自不同数据流或节点的数据：使用 [Merge](/integrations/builtin/core-nodes/n8n-nodes-base-merge/) 节点，把来自多个来源的数据合并为一份数据。
* 合并节点的多次执行结果：使用 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点，适用于需要合并某个节点或多个节点多次执行结果的复杂场景。
* 比较并合并数据：使用 [Compare Datasets](/integrations/builtin/core-nodes/n8n-nodes-base-comparedatasets/) 节点，先比较数据流，再根据比较结果合并并输出。

下面各节会对每种方式做更详细的说明。

## 合并来自不同数据流的数据 <a id="merge-data-from-different-data-streams"></a>

如果你的工作流发生过[分流](/build/flow-logic/split-with-conditionals/)，就需要把分开的多条数据流重新合并成一条。

这个[示例工作流](https://n8n.io/workflows/1747-joining-different-datasets/)展示了多种合并方式：追加数据集、只保留新条目、只保留已有条目。[Merge 节点](/integrations/builtin/core-nodes/n8n-nodes-base-merge/)的文档详细介绍了每种合并操作。

**可导入的工作流模板**：[在 n8n 模板库查看](https://api.n8n.io/workflows/templates/1747)


## 合并来自不同节点的数据 <a id="merge-data-from-different-nodes"></a>

即使工作流没有分流成多条数据流，你也可以用 Merge 节点合并前面两个节点的数据。当你想把多个节点产生的数据汇总成一个数据集时，这会很有用。

<figure><img src="/img/RhdGEucG5n-merge-node-data.png" alt=""><figcaption><p>合并前面两个节点的数据</p></figcaption></figure>

## 合并节点的多次执行结果 <a id="merge-data-from-multiple-node-executions"></a>

使用 Code 节点可以合并节点的多次执行结果，这在某些[循环](/build/flow-logic/loop/)场景中很有用。

:::note
**节点执行与工作流执行**

本节讲的是合并节点的多次执行结果，即一个节点在同一次工作流执行中运行多次的情况。
:::

这个[示例工作流](https://n8n.io/workflows/1814-merge-multiple-runs-into-one/)使用 Loop Over Items 和 Wait 人为制造了多次执行，可供参考。

**可导入的工作流模板**：[在 n8n 模板库查看](https://api.n8n.io/workflows/templates/1814)


## 先比较、再合并、再次分流 <a id="compare-merge-and-split-again"></a>

[Compare Datasets](/integrations/builtin/core-nodes/n8n-nodes-base-comparedatasets/) 节点会在合并前先比较数据流，最多可输出四条不同的数据流。

具体示例请参考这个[示例工作流](https://n8n.io/workflows/1943-comparing-data-with-the-compare-datasets-node/)。

**可导入的工作流模板**：[在 n8n 模板库查看](https://api.n8n.io/workflows/templates/1943)


## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件分流](/build/flow-logic/split-with-conditionals/)
* [循环](/build/flow-logic/loop/)
* [等待](/build/flow-logic/wait/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)
* [优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)

