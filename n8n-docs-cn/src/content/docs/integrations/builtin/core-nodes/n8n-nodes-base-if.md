---
title: "If"
---


本文档介绍 n8n（一个工作流自动化平台）中的 If 节点，包含使用指引与示例链接。

用 **If** 节点根据你设置的条件，把工作流拆分成 true 分支和 false 分支。

## 节点版本

本页描述**节点版本 2.4**，即新建 **If** 节点的默认版本。

| 节点版本             | 状态      | 起始版本     | 变更类型                  | 摘要                                                                       |
| -------------------- | --------- | ------------ | ------------------------- | -------------------------------------------------------------------------- |
| [2.4](#节点版本-24) | Default   | n8n 2.44.0   | Behavior changed          | 开启 **Ignore Case** 时，regex 条件也会匹配大写模式。                      |
| [2.3](#节点版本-23) | Supported | n8n 1.123.0  | Behavior changed          | **Number** 条件把空字符串或空数组视为空值，而不是 0。                      |
| [2.2](#节点版本-22) | Supported | n8n 1.59.0   | Behavior changed          | 开启类型转换后，字符串 "false" 计为 false。                                |
| [2.1](#节点版本-21) | Supported | n8n 1.56.0   | Renamed                   | **Convert types where required** 从 **Options** 中移出。                   |
| [2](#节点版本-2)     | Supported | n8n 1.21.0   | Breaking, Added, Removed  | 新的条件构建器，支持更多数据类型，条件间可用 AND/OR。                      |
| [1](#节点版本-1)     | Supported | n8n 0.2.0    | Initial                   | 第一个节点版本。                                                           |

各状态的含义以及如何迁移到更新的节点版本，参见 [Node versions](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 2.4。
* **位于节点版本 2 至 2.3 的现有工作流**：迁移到节点版本 2.4 的路上没有 **Security** 或 **Breaking** 条目，但 **Behavior changed** 条目可能把条目送到另一个分支。
  * 要使用节点版本 2.4，添加一个新的 **If** 节点并重新设置条件。把它的 **true** 和 **false** 输出接到旧节点输出原本连接的位置，然后删除旧节点。
  * 如果你在节点版本 2 上使用了 **Convert types where required**，请在新节点中再次开启。
  * 如果你改为在 workflow JSON 中修改 `typeVersion`，节点会保持旧节点版本的条件行为，直到你在编辑器中打开它。打开节点会应用新节点版本的行为。
* **位于节点版本 1 的现有工作流**：节点版本 2 有 **Breaking** 变更：它使用新的条件构建器。请添加一个新的 **If** 节点并重新设置条件。参见[节点版本 2 中的参数变更](#节点版本-2-中的参数变更)。

## 节点参数

这些参数适用于节点版本 2.4。某个参数或行为只在特定节点版本之后才存在时，说明中会注明。

### Conditions <a id="add-conditions"></a>

为 If 节点创建比较用的 **Conditions**。

* 用数据类型下拉框选择条件的数据类型和比较操作类型。例如，要过滤某个特定日期之后的日期，选择 **Date & Time > is after**。
* 条件中要输入的字段和值会随你选择的数据类型和比较而变化。各数据类型的完整比较列表参见[可用的数据类型比较](#available-data-type-comparisons)。

选择 **Add condition** 来创建更多条件。

满足条件的条目进入 **true** 输出，其余条目进入 **false** 输出。

从节点版本 2.3 起，**Number** 条件会把空字符串或空数组视为空值，而不是 0。从节点版本 2.4 起，开启 **Ignore Case** 后，**matches regex** 和 **does not match regex** 条件在模式与值中都会忽略大小写。例如，`[A-Z]` 也能匹配小写字母。

#### 组合条件 <a id="combining-conditions"></a>

你可以选择在以下情况下保留数据：

* 满足全部条件时：创建两个或更多条件，并在条件之间的下拉框中选择 **AND**。
* 满足任一条件时：创建两个或更多条件，并在条件之间的下拉框中选择 **OR**。

### Convert types where required

开启后，n8n 会把值转换为条件的数据类型，例如把字符串 `"10"` 转为数字 10。关闭时，与数据类型不匹配的值会让节点报错停止。

从节点版本 2.2 起，开启此项后，字符串 `"true"` 和 `"false"` 会转换为对应的布尔值。从节点版本 2.1 起，这是一个主参数。节点版本 2 中它位于 **Options**。

## 节点选项

### Ignore Case

开启后，节点在比较文本时忽略字母大小写。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 If 集成模板](https://n8n.io/integrations/if)或[搜索全部模板](https://n8n.io/workflows/)。

## 使用 If 和 Merge 节点时的分支执行 <a id="branch-execution-with-if-and-merge-nodes"></a>

:::note
**0.236.0 及更早**

n8n 在 n8n 1.0 中移除了这种执行行为。本节适用于使用 **v0 (legacy)** 工作流执行顺序的工作流。默认情况下，这包括所有在 n8n 1.0 之前构建的工作流。你可以在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中更改执行顺序。
:::

如果你在一个包含 If 节点的工作流中再加入 Merge 节点，可能会导致 If 节点的两条输出数据流都被执行。

一条数据流触发 Merge 节点，Merge 节点随后会去执行另一条数据流。

例如，在下面的截图中，工作流包含 Edit Fields 节点、If 节点和 Merge 节点。If 节点的标准行为是只执行一条数据流（截图中是 **true** 输出）。然而由于 Merge 节点的存在，两条数据流都执行了，尽管 If 节点并没有向 **false** 数据流发送任何数据。

![一个按顺序连接了 Edit Fields 节点、If 节点和 Merge 节点的工作流](/img/b2RlLnBuZw-if-merge-node.png)

## 相关资源 <a id="related-resources"></a>

关于用条件判断在 n8n 中创建复杂逻辑的更多信息，参见[用条件拆分数据流](/build/flow-logic/split-with-conditionals/)。

如果你需要两个以上的条件输出，请使用 [Switch 节点](/integrations/builtin/core-nodes/n8n-nodes-base-switch/)。

### 可用的数据类型比较 <a id="available-data-type-comparisons"></a>

#### String <a id="string"></a>

字符串数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* contains
* does not contain
* starts with
* does not start with
* ends with
* does not end with
* matches regex
* does not match regex

#### Number <a id="number"></a>

数字数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* is greater than
* is less than
* is greater than or equal to
* is less than or equal to

#### Date & Time <a id="date-and-time"></a>

日期与时间数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is equal to
* is not equal to
* is after
* is before
* is after or equal to
* is before or equal to

#### Boolean <a id="boolean"></a>

布尔数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* is true
* is false
* is equal to
* is not equal to

#### Array <a id="array"></a>

数组数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty
* contains
* does not contain
* length equal to
* length not equal to
* length greater than
* length less than
* length greater than or equal to
* length less than or equal to

#### Object <a id="object"></a>

对象数据类型支持以下比较：

* exists
* does not exist
* is empty
* is not empty

## 版本历史

最新的节点版本排在最前。每个条目只列出相对上一个节点版本的变化。每条 **Upgrade from** 注释说明[迁移到更新节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查什么。

### 节点版本 2.4

从 n8n 2.44.0 起可用。新节点的默认版本。

* **行为变更**：开启 **Ignore Case** 时，**matches regex** 和 **does not match regex** 也会忽略模式中的大小写。更早的节点版本只把值转为小写而不处理模式，因此像 `[A-Z]` 这样的模式永远无法匹配。

**从节点版本 2.3 升级**：在开启 **Ignore Case** 的情况下检查 regex 条件。原本进入 false 分支的条目现在可能进入 true 分支。

### 节点版本 2.3

从 n8n 1.123.0 起可用。

* **行为变更**：在 **Number** 条件中，空字符串或空数组计为空值。更早的节点版本会把它们转换为 0，因此 **is empty** 为 false，而 **is equal to** 0 为 true。

**从节点版本 2.2 升级**：检查可能为空的字段上的 **Number** 条件，例如来自电子表格的单元格。

### 节点版本 2.2

从 n8n 1.59.0 起可用。

* **行为变更**：开启 **Convert types where required** 后，布尔条件会把字符串 `"true"` 和 `"false"` 读作布尔值。更早的节点版本把任何非空字符串都视为 true，因此 `"false"` 也计为 true。

### 节点版本 2.1

从 n8n 1.56.0 起可用。

* **重命名**：**Convert types where required** 从 **Options** 移到主参数中。默认关闭。

**从节点版本 2 升级**：如果你曾在 **Options** 中开启 **Convert types where required**，请开启新的主参数。如果你粘贴更高节点版本的节点 JSON，n8n 会丢弃旧选项。

### 节点版本 2

从 n8n 1.21.0 起可用。

* **破坏性变更**：条件使用新的构建器。要映射节点版本 1 的条件，参见[节点版本 2 中的参数变更](#节点版本-2-中的参数变更)。
* **新增**：Array 和 Object 数据类型。参见[可用的数据类型比较](#available-data-type-comparisons)。
* **新增**：**Options**，其中包含 **Ignore Case** 和 **Less Strict Type Validation**。**Less Strict Type Validation** 是 **Convert types where required** 的早期名称。参见[未随新节点版本发布的变更](#未随新节点版本发布的变更)。
* **移除**：**Combine**。改为在条件之间使用 **AND** 或 **OR**。

#### 节点版本 2 中的参数变更

| 节点版本 1                                                                                                                 | 节点版本 2 及更高版本                                                                    |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Conditions** > **Boolean**、**Date & Time**、**Number** 或 **String**，带 **Value 1**、**Operation** 和 **Value 2** | **Conditions**：在一个下拉框中选择数据类型和比较，然后输入值 |
| **Combine**：**ALL**                                                                                                       | 条件之间用 **AND**                                                                       |
| **Combine**：**ANY**                                                                                                       | 条件之间用 **OR**                                                                        |

### 节点版本 1

从 n8n 0.2.0 起可用。

* **初始**：第一个节点版本。

### 未随新节点版本发布的变更

* **重命名**（自 n8n 1.59.0 起）：类型转换设置在节点版本 2 至 2.4 中的标签是 **Convert types where required**。在 n8n 1.58.x 及更早版本中，它的标签是 **Less Strict Type Validation**。
