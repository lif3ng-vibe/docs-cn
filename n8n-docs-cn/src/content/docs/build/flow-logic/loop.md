---
title: "循环"
---


当你需要处理多个条目或重复执行某个操作（例如给通讯录里的每个联系人发一条消息）时，循环就很有用。n8n 会自动处理这类重复操作，因此你无需专门在工作流里搭建循环。只有[少数节点](#node-exceptions)是例外。

循环是 n8n [流程逻辑](/build/flow-logic/)的一部分，与之并列的还有数据流的[分流](/build/flow-logic/split-with-conditionals/)、[合并](/build/flow-logic/merge-data/)，以及执行之间的[等待](/build/flow-logic/wait/)。

## 在 n8n 中使用循环 <a id="using-loops-in-n8n"></a>

n8n 节点可以接受任意数量的条目作为输入，处理这些条目并输出结果。你可以把每个条目理解为一个独立的数据点，或者节点输出表中的一行。

![Customer Datastore 节点的输出](/img/m9kZS5wbmc-customer_datastore_node.png)

节点通常会对每个条目各运行一次。例如，如果你想把 Customer Datastore 节点中客户的姓名和备注作为消息发送到 Slack，你需要：

1. 把 Slack 节点连接到 Customer Datastore 节点。
2. 配置参数。
3. 执行节点。

你会收到五条消息：每个条目一条。

这就是无需显式地把节点连成循环就能处理多个条目的方式。

### 让节点只执行一次 <a id="executing-nodes-once"></a>

如果你不希望某个节点处理收到的全部条目——例如只给第一位客户发送 Slack 消息——可以打开该节点**设置**（Settings）标签页中的 **Execute Once** 参数。当传入数据包含多个条目而你只想处理第一个时，这个设置很有用。

## 创建循环 <a id="creating-loops"></a>

n8n 通常会自动对所有传入条目进行迭代。但在某些场景下，你必须手动创建循环才能遍历所有条目。哪些节点不会自动迭代所有传入条目，请参阅[节点例外](#node-exceptions)。

### 循环直到满足条件 <a id="loop-until-a-condition-is-met"></a>

要在 n8n 工作流中创建循环，把某个节点的输出连接到前面节点的输入即可，再加一个 [IF](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 节点来判断何时停止循环。

下面是一个用 `IF` 节点实现循环的[示例工作流](https://n8n.io/workflows/1130)：

![工作流画布：IF 节点回连到前面的节点构成循环，并通过条件判断来停止循环](/img/bG93LnBuZw-example_workflow.png)

### 循环直到处理完所有条目 <a id="loop-until-all-items-are-processed"></a>

当你想循环处理完所有条目时，使用 [Loop Over Items](/integrations/builtin/core-nodes/n8n-nodes-base-splitinbatches/) 节点。要逐条处理，把 **Batch Size** 设为 `1`。

你可以把数据分批后再逐批处理。这种方式在处理大批量传入数据时可以避免触发 API 速率限制（rate limit），也适合只需处理返回结果中某一部分的情况。在批次之间加一个 [Wait](/build/flow-logic/wait/) 节点，可以进一步放慢处理速度。

当所有传入条目都被分成批次并传递给工作流中的下一个节点后，Loop Over Items 节点就会停止执行，因此不需要再加 IF 节点来终止循环。

## 节点例外 <a id="node-exceptions"></a>

需要在工作流中专门设计循环的节点和操作：

* [CrateDB](/integrations/builtin/app-nodes/n8n-nodes-base-cratedb/)：`insert` 和 `update` 操作只执行一次。
* **Run Once for All Items** 模式下的 [Code](/integrations/builtin/core-nodes/n8n-nodes-base-code/) 节点：基于输入的代码片段对所有条目做一次处理。
* **Run Once for All Items** 模式下的 [Execute Workflow](/integrations/builtin/core-nodes/n8n-nodes-base-executeworkflow/) 节点。
* [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)：必须自行处理分页。如果你的 API 调用返回分页结果，就必须创建循环来逐页获取。
* [Microsoft SQL](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsql/)：`insert`、`update`、`delete` 操作只执行一次。
* [MongoDB](/integrations/builtin/app-nodes/n8n-nodes-base-mongodb/)：`insert` 和 `update` 操作只执行一次。
* [QuestDB](/integrations/builtin/app-nodes/n8n-nodes-base-questdb/)：`insert` 操作只执行一次。
* [Redis](/integrations/builtin/app-nodes/n8n-nodes-base-redis/)：
  * Info：无论传入数据有多少条目，该操作只执行一次。
* [RSS Read](/integrations/builtin/core-nodes/n8n-nodes-base-rssfeedread/)：对请求的 URL 只执行一次。
* [TimescaleDB](/integrations/builtin/app-nodes/n8n-nodes-base-timescaledb/)：`insert` 和 `update` 操作只执行一次。

## 相关资源

* [流程逻辑](/build/flow-logic/)
* [用条件分流](/build/flow-logic/split-with-conditionals/)
* [合并数据](/build/flow-logic/merge-data/)
* [等待](/build/flow-logic/wait/)
* [理解执行顺序](/build/flow-logic/understand-execution-order/)
* [把工作流拆分成更小的部分](/build/flow-logic/break-workflows-into-smaller-parts/)
* [转换为子工作流](/build/flow-logic/convert-to-sub-workflows/)
* [优雅地处理错误](/build/flow-logic/handle-errors-gracefully/)

