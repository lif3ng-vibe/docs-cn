---
title: "Remove Duplicates"
---


这里是 n8n（工作流自动化平台）Remove Duplicates 节点的文档，包含使用指引和示例链接。

使用 Remove Duplicates 节点识别并删除以下条目：

* 在单次执行中所有字段或部分字段完全相同的条目
* 与之前执行中见过的条目相同，或其值已被之前的条目超越的条目

这在容易出现重复数据的场景中很有用，例如用户创建多个账号，或客户多次提交同一订单。处理大型数据集时，发现并移除这些条目会变得更加困难。

通过与之前执行的数据进行比较，Remove Duplicates 节点可以删除先前执行中出现过的条目。它还可以确保新条目的日期比之前的日期更晚，或值比之前的值更大。

:::note
**1.64.0 中的重大变更**

n8n 团队在 n8n 1.64.0 中全面改造了此节点。本文档反映的是该节点的最新版本。如果你使用的是更早版本的 n8n，可以查看[本文档的旧版本](https://github.com/n8n-io/n8n-docs/blob/7a66308290e6e5b104fcb82a3beafa0d6987df36/docs/integrations/builtin/core-nodes/n8n-nodes-base.removeduplicates.md)。
:::

## 操作模式 <a id="operation-modes"></a>

根据 **operation** 参数的取值不同，去重节点的工作方式也不同：

* [**Remove Items Repeated Within Current Input**](#remove-items-repeated-within-current-input)：识别并移除当前输入中在所有字段或部分字段上重复的条目。
* [**Remove Items Processed in Previous Executions**](#remove-items-processed-in-previous-executions)：将当前输入中的条目与之前执行中的条目进行比较，并移除重复项。
* [**Clear Deduplication History**](#clear-deduplication-history)：清除之前执行中条目的记忆。

### Remove Items Repeated Within Current Input <a id="remove-items-repeated-within-current-input"></a>

把 “Operations” 字段设置为 **Remove Items Repeated Within Current Input** 时，Remove Duplicates 节点会识别并移除当前输入中重复的条目。可以在所有字段上进行，也可以在部分字段内进行。

#### Remove Items Repeated Within Current Input 参数 <a id="remove-items-repeated-within-current-input-parameters"></a>

使用 **Remove Items Repeated Within Current Input** 操作时，可以使用以下参数：

* **Compare**：选择 n8n 应比较输入数据的哪些字段来检查它们是否相同。可用选项如下：
  * **All Fields**：比较输入数据的所有字段。
  * **All Fields Except**：输入 n8n 应在比较中排除的输入数据字段。可以提供多个值，以逗号分隔。
  * **Selected Fields**：输入 n8n 应纳入比较的输入数据字段。可以提供多个值，以逗号分隔。

#### Remove Items Repeated Within Current Input 选项 <a id="remove-items-repeated-within-current-input-options"></a>

如果比较类型选择 **All Fields Except** 或 **Selected Fields**，可以添加以下选项：

* **Disable Dot Notation**：设置是否使用点号表示法以 `parent.child` 格式引用子字段（关闭为使用，开启为不使用）。
* **Remove Other Fields**：设置是否移除比较中未使用的字段（开启为移除，关闭为不移除）。

### Remove Items Processed in Previous Executions <a id="remove-items-processed-in-previous-executions"></a>

把 “Operation” 字段设置为 **Remove Items Processed in Previous Executions** 时，Remove Duplicates 节点会将当前输入中的条目与之前执行中的条目进行比较。

#### Remove Items Processed in Previous Executions 参数 <a id="remove-items-processed-in-previous-executions-parameters"></a>

使用 **Remove Items Processed in Previous Executions** 操作时，可以使用以下参数：

* **Keep Items Where**：选择 n8n 如何决定保留哪些条目。可用选项如下：
  * **Value Is New**：如果条目的值与之前执行中的条目匹配，n8n 会移除该条目。
  * **Value Is Higher than Any Previous Value**：如果当前值不高于之前的值，n8n 会移除该条目。
  * **Value Is a Date Later than Any Previous Date**：如果当前日期不晚于之前的日期，n8n 会移除该日期条目。
* **Value to Dedupe On**：要比较的输入字段。为 **Keep Items Where** 参数选择的选项决定了所需的确切格式：
  * 使用 **Value Is New** 时，必须是一个具有唯一 ID 的输入字段或字段组合。
  * 使用 **Value Is Higher than Any Previous Value** 时，必须是一个具有递增值的输入字段或字段组合。
  * 使用 **Value Is a Date Later than Any Previous Date** 时，必须是一个包含 ISO 格式日期值的输入字段。

#### Remove Items Processed in Previous Executions 选项 <a id="remove-items-processed-in-previous-executions-options"></a>

使用 **Remove Items Processed in Previous Executions** 操作时，可以使用以下选项：

* **Scope**：设置 n8n 存储和使用去重数据进行比较的方式。可用选项如下：
  * **Node**：（默认）为该节点独立存储数据，与工作流中的其他 Remove Duplicates 实例互不影响。使用此作用域时，你可以为该节点实例[清除去重历史](#clear-deduplication-history)，而不影响其他节点。
  * **Workflow**：在工作流级别存储去重数据。这会与任何设置为使用 “workflow” 作用域的其他 Remove Duplicates 节点共享去重数据。n8n 仍会为设置为 “node” 作用域的其他 Remove Duplicates 节点独立管理去重数据。

当 **Keep Items Where** 选择 **Value Is New** 时，还可以使用以下选项：

* **History Size**：n8n 为跨执行跟踪重复项而存储的条目数量。**Scope** 选项的取值决定了这个历史大小是该 Remove Duplicates 节点实例专属，还是与工作流中的其他实例共享。默认情况下，n8n 存储 10,000 条条目。

### Clear Deduplication History <a id="clear-deduplication-history"></a>

把 “Operation” 字段设置为 **Clear Deduplication History** 时，Remove Duplicates 节点会管理并清除之前执行中存储的条目。此操作不影响当前输入中的任何条目，而是管理 “Remove Items Processed in Previous Executions” 操作所使用的条目数据库。

#### Clear Deduplication History 参数 <a id="clear-deduplication-history-parameters"></a>

使用 **Clear Deduplication History** 操作时，可以使用以下参数：

* **Mode**：你想如何管理数据库中存储的键/值条目。可用选项如下：
  * **Clean Database**：删除数据库中存储的所有去重数据。这会将去重数据库重置为初始状态。

#### Clear Deduplication History 选项 <a id="clear-deduplication-history-options"></a>

使用 **Clear Deduplication History** 操作时，可以使用以下选项：

* **Scope**：设置 n8n 管理去重数据库时使用的作用域。
  * **Node**：（默认）管理此 Remove Duplicates 节点实例专属的去重数据库。
  * **Workflow**：管理所有使用工作流作用域的 Remove Duplicates 节点实例共享的去重数据库。

## 模板与示例 <a id="templates-and-examples"></a>

使用 Remove Duplicates 节点的模板和使用示例参见 [模板与示例](/integrations/builtin/core-nodes/n8n-nodes-base-removeduplicates/templates-and-examples/)。

## 相关资源 <a id="related-resources"></a>

进一步了解 n8n 工作流中的[数据结构与数据流](/build/work-with-data/)。
