---
title: "Switch"
---


本文介绍 n8n（一个工作流自动化平台）中的 Switch 节点，包含使用指引和示例链接。

用 **Switch** 节点基于比较操作条件性地路由工作流。它与 [**If**](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 节点类似，但支持多条输出路由。

## 节点版本

本页介绍**节点版本 3.5**，即新建 **Switch** 节点的默认版本。

| 节点版本                 | 状态       | 起始版本     | 变更类型                       | 摘要                                                                        |
| ------------------------ | --------- | -------------- | ----------------------------- | --------------------------------------------------------------------------- |
| [3.5](#node-version-3.5) | Default   | n8n 2.44.0     | Behavior changed              | 开启 **Ignore Case** 时，正则条件也会匹配大写模式。                          |
| [3.4](#node-version-3.4) | Supported | n8n 1.123.0    | Behavior changed              | **Number** 条件把空字符串或空数组视为空，而不是 0。                         |
| [3.3](#node-version-3.3) | Supported | n8n 1.112.0    | Behavior changed              | **Number of Outputs** 不能使用表达式。                                      |
| [3.2](#node-version-3.2) | Supported | n8n 1.59.0     | Behavior changed              | 开启类型转换后，字符串 "false" 会被视为 false。                             |
| [3.1](#node-version-3.1) | Supported | n8n 1.56.0     | Renamed                       | **Convert types where required** 从 **Options** 中移出。                    |
| [3](#node-version-3)     | Supported | n8n 1.24.0     | Breaking, Added               | 全新的条件构建器，新增回退与多匹配选项。                                    |
| [2](#node-version-2)     | Supported | n8n 1.14.0     | Breaking, Connections changed | 每条规则一个输出，取代原先的四个固定输出。                                  |
| [1](#node-version-1)     | Supported | n8n 0.40.0     | Initial                       | 首个节点版本，带四个输出。                                                  |

各状态的含义以及如何迁移到更新的节点版本，参见 [节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新建工作流**：使用节点版本 3.5。
* **节点版本 3 到 3.4 的现有工作流**：迁移到节点版本 3.5 的路径上没有 **Security** 或 **Breaking** 条目，但 **Behavior changed** 条目可能把条目送往另一个输出。
  * 要使用节点版本 3.5，添加一个新的 **Switch** 节点并重新设置规则。把每个输出连接到旧节点对应输出去往的位置，然后删除旧节点。
  * 如果你在节点版本 3 中使用了 **Convert types where required**，请在新节点中重新开启。
  * 如果你改为在 workflow JSON 中修改 `typeVersion`，节点会保持旧节点版本的条件行为，直到你在编辑器中打开它。打开节点即会应用新节点版本的行为。
* **节点版本 1 或 2 的现有工作流**：节点版本 3 有一项 **Breaking** 变更：规则改用新的条件构建器。添加一个新的 **Switch** 节点，重新设置规则，并检查每个输出的连线。参见[节点版本 3 中的参数变更](#parameter-changes-in-node-version-3)。

## 节点参数 <a id="node-parameters"></a>

这些参数适用于节点版本 3.5。某个参数或行为如果只在特定节点版本之后才存在，其说明中会注明。

选择节点要使用的 **Mode**：

* **Rules**：选择此模式为每个输出构建匹配规则。
* **Expression**：选择此模式编写表达式，以编程方式返回输出索引。

节点配置取决于你选择的 **Mode**。

### Rules <a id="rules"></a>

使用以下参数配置此操作：

* 创建 **Routing Rules** 来定义比较条件。
  * 用数据类型下拉框为条件选择数据类型和比较操作类型。例如，要创建"晚于某一日期"的规则，选择 **Date & Time > is after**。
  * 条件中要填写的字段和值会随你选择的数据类型和比较方式而变化。各数据类型的全部比较方式参见[可用的数据类型比较](#available-data-type-comparisons)。
* **Rename Output**：打开此开关可重命名用于存放匹配数据的输出字段。输入你想要的 **Output Name**。
* **Convert types where required**：开启后，n8n 会把值转换为条件所需的数据类型。关闭时，与数据类型不匹配的值会让节点报错停止。从节点版本 3.1 起，这是一项主参数；节点版本 3 中它位于 **Options** 里。

选择 **Add Routing Rule** 添加更多规则。每条规则都有自己的输出。

从节点版本 3.4 起，**Number** 条件把空字符串或空数组视为空值，而不是 0。从节点版本 3.5 起，开启 **Ignore Case** 后，**matches regex** 或 **does not match regex** 条件在忽略值大小写的同时也会忽略模式的大小写。例如 `[A-Z]` 也能匹配小写字母。

#### 规则选项 <a id="rule-options"></a>

可以用以下 **Options** 进一步配置此操作：

* **Fallback Output**：选择条目不匹配任何规则或条件时工作流的路由方式。
  * **None**：忽略该条目。这是默认行为。
  * **Extra Output**：把条目发送到一个额外的独立输出。
  * **Output 0**、**Output 1** 等：把条目发送到与匹配该规则的条目相同的输出。
* **Rename Fallback Output**：当 **Fallback Output** 设为 **Extra Output** 时，为该额外输出输入名称。
* **Ignore Case**：设置评估条件时是否忽略字母大小写（开关打开则忽略，关闭则区分大小写）。
* **Send data to all matching outputs**：设置是把数据发送到所有满足条件的输出（开关打开），还是只发送到第一个满足条件的输出（开关关闭）。

### Expression <a id="expression"></a>

使用以下参数配置此操作：

* **Number of Outputs**：设置节点应有多少个输出。从节点版本 3.3 起，只能输入固定数字，不能使用表达式。
* **Output Index**：编写表达式，计算哪个输入条目应路由到哪个输出。表达式必须返回数字。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Switch 节点的集成模板](https://n8n.io/integrations/switch)或[搜索全部模板](https://n8n.io/workflows/)。

## 相关资源 <a id="related-resources"></a>

更多关于在 n8n 中用条件判断构建复杂逻辑的信息，参见[用条件判断分流](/build/flow-logic/split-with-conditionals/)。

### 可用的数据类型比较 <a id="available-data-type-comparisons"></a>

#### String <a id="string"></a>

String 数据类型支持以下比较方式：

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

Number 数据类型支持以下比较方式：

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

Date & Time 数据类型支持以下比较方式：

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

Boolean 数据类型支持以下比较方式：

* exists
* does not exist
* is empty
* is not empty
* is true
* is false
* is equal to
* is not equal to

#### Array <a id="array"></a>

Array 数据类型支持以下比较方式：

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

Object 数据类型支持以下比较方式：

* exists
* does not exist
* is empty
* is not empty

## 版本历史

按节点版本从新到旧排列。每个条目只列出相对上一个节点版本的变化。每条 **Upgrade from** 说明指出[迁移到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 3.5 <a id="node-version-3.5"></a>

从 n8n 2.44.0 起可用。新建节点的默认版本。

* **Behavior changed**：开启 **Ignore Case** 后，**matches regex** 和 **does not match regex** 也会忽略模式中的大小写。更早的节点版本只把值转为小写而不处理模式，因此 `[A-Z]` 这类模式永远无法匹配。

**从节点版本 3.4 升级**：检查开启了 **Ignore Case** 的正则规则。条目可能被送往另一个输出。

### 节点版本 3.4 <a id="node-version-3.4"></a>

从 n8n 1.123.0 起可用。

* **Behavior changed**：在 **Number** 条件中，空字符串或空数组视为空值。更早的节点版本会把它们转换为 0，因此 **is empty** 为 false、**is equal to** 0 为 true。关闭 **Convert types where required** 时，更早的节点版本会改为报 `Wrong type` 错误并停止。

### 节点版本 3.3 <a id="node-version-3.3"></a>

从 n8n 1.112.0 起可用。

* **Behavior changed**：在 **Expression** 模式中，**Number of Outputs** 只接受固定数字。更早的节点版本接受表达式。

**从节点版本 3.2 升级**：如果 **Number of Outputs** 使用了表达式，请替换为数字。

### 节点版本 3.2 <a id="node-version-3.2"></a>

从 n8n 1.59.0 起可用。

* **Behavior changed**：开启 **Convert types where required** 后，Boolean 条件会把字符串 `"true"` 和 `"false"` 读取为布尔值。更早的节点版本把任何非空字符串都视为 true。

### 节点版本 3.1 <a id="node-version-3.1"></a>

从 n8n 1.56.0 起可用。

* **Renamed**：**Convert types where required** 从 **Options** 移到主参数中。默认关闭。

**从节点版本 3 升级**：如果你曾在 **Options** 中开启它，请开启新的主参数。如果你粘贴带有更新节点版本的节点 JSON，n8n 会丢弃旧选项。

### 节点版本 3 <a id="node-version-3"></a>

从 n8n 1.24.0 起可用。

* **Breaking**：规则改用新的条件构建器，与 **If** 节点一致。要映射节点版本 2 的规则，参见[节点版本 3 中的参数变更](#parameter-changes-in-node-version-3)。
* **Added**：新增 **Options**，包含 **Fallback Output**、**Rename Fallback Output**、**Ignore Case**、**Less Strict Type Validation** 和 **Send data to all matching outputs**。**Less Strict Type Validation** 是 **Convert types where required** 的早期标签。参见[未发布新节点版本的变更](#changes-without-a-new-node-version)。
* **Added**：每条规则新增 **Rename Output**。

#### 节点版本 3 中的参数变更 <a id="parameter-changes-in-node-version-3"></a>

| 节点版本 2                                                                            | 节点版本 3 及更高版本                        |
| ------------------------------------------------------------------------------------ | ------------------------------------------- |
| **Data Type**、**Value 1**，以及带 **Operation** 和 **Value 2** 的 **Routing Rules** | **Routing Rules**，每条带 **Conditions**    |
| 每条规则中的 **Output Key**                                                          | **Rename Output** 和 **Output Name**        |
| **Fallback Output Name or ID**                                                       | **Options** > **Fallback Output**           |
| **Outputs Amount**（Expression 模式）                                                | **Number of Outputs**                       |
| **Output**（Expression 模式）                                                        | **Output Index**                            |

### 节点版本 2 <a id="node-version-2"></a>

从 n8n 1.14.0 起可用。

* **Breaking**：每条规则拥有自己的输出，用 **Output Key** 命名。节点版本 1 有四个固定输出，每条规则用 **Output** 选择其中一个。
* **Connections changed**：输出数量随规则数量变化。在 Expression 模式中由 **Outputs Amount** 设置。

### 节点版本 1 <a id="node-version-1"></a>

从 n8n 0.40.0 起可用。

* **Initial**：首个节点版本。有四个输出，编号 0 到 3。

### 未发布新节点版本的变更 <a id="changes-without-a-new-node-version"></a>

* **Renamed**（自 n8n 1.59.0 起）：类型转换设置在节点版本 3 到 3.5 中的标签为 **Convert types where required**。在 n8n 1.58.x 及更早版本中，其标签为 **Less Strict Type Validation**。
