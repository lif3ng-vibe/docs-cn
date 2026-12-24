---
title: "Merge"
---


这里是 n8n（工作流自动化平台）Merge 节点的文档，包含使用指引和示例链接。

使用 **Merge** 节点在所有数据流的数据都就绪后，把来自多个数据流的数据合并在一起。

## 节点版本

本页描述的是**节点版本 3.3**，它是新建 **Merge** 节点的默认版本。

| 节点版本                 | 状态      | 可用版本起               | 变更类型                              | 摘要                                                       |
| ------------------------ | --------- | ------------------------ | ------------------------------------ | ---------------------------------------------------------- |
| [3.3](#node-version-3.3) | Default   | n8n 2.50.0 and n8n 3.4.0 | Behavior changed                     | SQL 查询中的表达式值保持原样。                             |
| [3.2](#node-version-3.2) | Supported | n8n 1.95.0               | Added, Default changed               | 无返回行的 SQL 查询默认不输出条目。                        |
| [3.1](#node-version-3.1) | Supported | n8n 1.84.0               | Behavior changed                     | SELECT 查询会把每个输出条目关联到其来源输入条目。          |
| [3](#node-version-3)     | Supported | n8n 1.49.0               | Breaking, Added, Connections changed | 最多 10 个输入，并新增 **SQL Query** 模式。                 |
| [2.1](#node-version-2.1) | Supported | n8n 0.227.0              | Behavior changed                     | 缺失的匹配字段不再让节点停止。                             |
| [2](#node-version-2)     | Supported | n8n 0.194.0              | Breaking, Added, Removed             | 新模式：**Append**、**Combine** 和 **Choose Branch**。      |
| [1](#node-version-1)     | Supported | n8n 0.2.0                | Initial                              | 首个节点版本。                                             |

各状态的含义以及如何升级到更新的节点版本，参见[节点版本](/integrations/builtin/node-versions/)。

### 选择节点版本

* **新工作流**：使用节点版本 3.3。
* **使用节点版本 3.2 的现有工作流**：如果你的 **SQL Query** 使用了值中可能包含 `$` 或 `{{ }}` 的表达式，请添加一个新的节点版本 3.3 的 **Merge** 节点。没有 **Security** 或 **Breaking** 条目。
* **使用节点版本 3 或 3.1 的现有工作流**：要使用节点版本 3.3，请添加一个新的 **Merge** 节点并重新配置。途中没有 **Security** 或 **Breaking** 条目。如果你使用 **SQL Query**，请在新节点中检查以下内容：
  * 如果后续节点期望查询无返回行时得到 `{ "success": true }`，请把 **Empty Query Result** 设置为 **Success**。
  * 如果你为了绕过旧行为而在表达式值中把 `$` 翻倍，请移除多余的 `$`。参见 [节点版本 3.3](#node-version-3.3)。
* **使用节点版本 2 或 2.1 的现有工作流**：节点版本 3 有一处 **Breaking** 变更。请添加一个新的 **Merge** 节点并重新配置。参见 [节点版本 3 中的参数变更](#parameter-changes-in-node-version-3)。
  * 如果改为粘贴带节点版本 3 的节点 JSON，n8n 会丢弃 **Combination Mode**、**Fields to Match** 和 **Include Any Unpaired Items**。请重新设置它们。
  * 粘贴的节点会保留 **Output Type**、**Clash Handling** 和 **Fuzzy Compare**。更改后请检查节点的每一项设置。
* **使用节点版本 1 的现有工作流**：节点版本 2 有一处 **Breaking** 变更。请添加一个新的 **Merge** 节点并用新模式重新配置。参见 [节点版本 2 中的参数变更](#parameter-changes-in-node-version-2)。

## 节点参数 <a id="node-parameters"></a>

这些参数适用于节点版本 3.3。如果某个参数或行为只在某个节点版本之后存在，其说明中会注明。

通过选择 **Mode**，你可以指定 **Merge** 节点如何合并来自不同数据流的数据：

### Append <a id="append"></a>

保留所有输入的数据。选择 **Number of Inputs**，节点会依次输出每个输入的条目。节点会等待所有相连输入执行完毕。自节点版本 3 起，最多可以有 10 个输入。更早的节点版本为两个。

<figure><img src="/img/3JhbS5wbmc-append-diagram.png" alt=""><figcaption><p>Append 模式的输入与输出</p></figcaption></figure>

### Combine <a id="combine"></a>

合并两个输入的数据。在 **Combine By** 中选择一个选项，决定如何合并输入数据。自节点版本 3 起，**Position** 最多可以合并 10 个输入。

#### Matching Fields <a id="matching-fields"></a>

按字段值比较条目。在 **Fields to Match** 中输入要比较的字段。如果字段在两个输入中名称不同，请开启 **Fields To Match Have Different Names** 并为每个输入输入对应的字段。

n8n 默认保留匹配的条目。可以使用 **Output Type** 设置改变这一行为：

* **Keep Matches**：合并匹配的条目。相当于 inner join。
* **Keep Non-Matches**：合并不匹配的条目。
* **Keep Everything**：合并匹配的条目，同时包含不匹配的条目。相当于 outer join。
* **Enrich Input 1**：保留 Input 1 的全部数据，并加入 Input 2 中匹配的数据。相当于 left join。
* **Enrich Input 2**：保留 Input 2 的全部数据，并加入 Input 1 中匹配的数据。相当于 right join。

<figure><img src="/img/cmFtLnBuZw-merge-by-field-diagram.png" alt=""><figcaption><p>按 Matching Fields 合并模式的输入与输出</p></figcaption></figure>

#### Position <a id="position"></a>

按条目顺序合并。Input 1 中索引 0 的条目与 Input 2 中索引 0 的条目合并，依此类推。自节点版本 3 起，选择 **Number of Inputs** 最多可合并 10 个输入。更早的节点版本为两个。

<figure><img src="/img/cmFtLnBuZw-merge-by-position-diagram.png" alt=""><figcaption><p>按 Position 合并模式的输入与输出</p></figcaption></figure>

#### All Possible Combinations <a id="all-possible-combinations"></a>

输出所有可能的条目组合，同时合并同名字段。

<figure><img src="/img/3JhbS5wbmc-multiplex-diagram.png" alt=""><figcaption><p>按 All Possible Combinations 合并模式的输入与输出</p></figcaption></figure>

#### Combine 模式选项 <a id="combine-mode-options"></a>

通过 **Mode > Combine** 合并数据时，可以设置这些 **Options**：

* **Clash Handling**：选择数据流冲突或存在子字段时如何合并。详情参见 [Clash Handling](#clash-handling)。
* **Fuzzy Compare**：比较字段时是否容忍类型差异（开启为容忍，关闭为不容忍，默认关闭）。例如，开启后 n8n 会把 `"3"` 和 `3` 视为相同。
* **Disable Dot Notation**：防止在字段名中使用 `parent.child` 访问子字段。
* **Multiple Matches**：选择比较数据流时 n8n 如何处理多个匹配。
  * **Include All Matches**：如果存在多个匹配，输出多个条目，每个匹配一个。
  * **Include First Match Only**：每个匹配只保留第一个条目，丢弃其余的多个匹配。
* **Include Any Unpaired Items**：选择按位置合并时是保留还是丢弃未配对的条目。默认行为是忽略没有匹配的条目。

#### Clash Handling <a id="clash-handling"></a>

如果同一索引处的多个条目具有同名字段，就发生了冲突（clash）。例如，如果 Input 1 和 Input 2 中的所有条目都有名为 `language` 的字段，这些字段就冲突了。默认情况下，n8n 优先使用 Input 2，也就是说，如果 `language` 在 Input 2 中有值，n8n 在合并条目时会使用该值。

选择 **Options** > **Clash Handling** 可以改变这一行为：

* **When Field Values Clash**：选择优先使用哪个输入，或选择 **Always Add Input Number to Field Names** 以保留所有字段和值，并在字段名后附加输入编号，标明它来自哪个输入。
* **Merging Nested Fields**
  * **Deep Merge**：合并条目所有层级的属性，包括嵌套对象。当处理复杂嵌套数据结构、需要确保所有层级嵌套属性都被合并时很有用。
  * **Shallow Merge**：只合并条目顶层的属性，不合并嵌套对象。当数据结构是扁平的，或只需要合并顶层属性而不关心嵌套属性时很有用。

### SQL Query <a id="sql-query"></a>

编写自定义 SQL Query 来合并数据。自节点版本 3 起。

示例：

```sql
SELECT * FROM input1 LEFT JOIN input2 ON input1.name = input2.id
```

前序节点的数据以表的形式可用，你可以根据其顺序在 SQL 查询中把它们用作 input1、input2、input3 等。支持的 SQL 语句完整列表参见 [AlaSQL GitHub 页面](https://github.com/alasql/alasql/wiki/Supported-SQL-statements)。

自节点版本 3.1 起，以 `SELECT` 开头的查询的输出条目会关联回其来源的输入条目。这让后续节点能够引用匹配的输入数据。

#### 使用查询参数 <a id="use-query-parameters"></a>

在 Merge 节点中创建 SQL 查询时，可以使用 **Options** 部分的 **Query Parameters** 字段向查询载入值。n8n 把查询参数值当作数据处理，这有助于避免用动态值改变 SQL 查询结构。

例如，你想按姓名查找一个人。给定 `input1` 中的以下数据：

```js
[
    {
        "name": "Alex",
        "age": 21
    },
    {
        "name": "Jamie",
        "age": 33
    }
]
```

可以编写带 `?` 占位符的查询：

```sql
SELECT * FROM input1 WHERE name = ? AND age > ?;
```

然后在 **Query Parameters** 中提供要使用的值。可以提供以逗号分隔的值，或返回数组的表达式。本例使用数组：

```js
{{ [ "Alex", 20 ] }}
```

#### 处理不返回行的查询

使用 **Options > Empty Query Result** 选择当查询执行无误但不返回任何行时节点输出什么：

* **Empty Result**（默认）：节点不输出条目。
* **Success**：节点输出单个条目 `{ "success": true }`。

自节点版本 3.2 起。更早的节点版本在查询无返回行时总是输出 `{ "success": true }`。

### Choose Branch <a id="choose-branch"></a>

选择保留哪个输入。此选项总是等待所有输入的数据就绪。你可以选择 **Output**：

* **Data of Specified Input**：然后在 **Use Data of Input** 中选择输入。
* **A Single, Empty Item**

节点输出所选输入的数据，不做更改。自节点版本 3 起，最多可以有 10 个输入。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Merge 的集成模板](https://n8n.io/integrations/merge)或[搜索全部模板](https://n8n.io/workflows/)。

## 合并条目数量不等的数据流 <a id="merging-data-streams-with-uneven-numbers-of-items"></a>

传入 Merge 节点 Input 1 的条目优先。例如，如果 Merge 节点在 Input 1 收到 5 个条目、在 Input 2 收到 10 个条目，它只处理 5 个条目。Input 2 剩余的 5 个条目不会被处理。

## If 和 Merge 节点的分支执行 <a id="branch-execution-with-if-and-merge-nodes"></a>

:::note
**0.236.0 及更早版本**

n8n 在 n8n 1.0 中移除了这一执行行为。本节适用于使用 **v0 (legacy)** 工作流执行顺序的工作流。默认情况下，这包括 n8n 1.0 之前构建的所有工作流。你可以在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中更改执行顺序。
:::

如果把 Merge 节点添加到包含 If 节点的工作流中，可能导致 If 节点的两个输出数据流都被执行。

一个数据流触发 Merge 节点，该节点随后会去执行另一个数据流。

例如，下面的截图显示了一个包含 Edit Fields 节点、If 节点和 Merge 节点的工作流。If 节点的标准行为是执行一个数据流（截图中是 **true** 输出）。然而，由于 Merge 节点的存在，两个数据流都会执行，尽管 If 节点没有向 **false** 数据流发送任何数据。

![依次连接 Edit Fields 节点、If 节点和 Merge 节点的工作流](/img/b2RlLnBuZw-if-merge-node.png)

## 动手试一试：分步示例 <a id="try-it-out-a-step-by-step-example"></a>

创建一个带示例输入数据的工作流来试用 Merge 节点。

### 用 Code 节点准备示例数据 <a id="set-up-sample-data-using-the-code-nodes"></a>

1. 在画布上添加一个 Code 节点，并把它连线到 Start 节点。
2. 在 **JavaScript Code** 字段中粘贴以下 JavaScript 代码片段：

```js
return [
  {
    json: {
      name: 'Stefan',
      language: 'de',
    }
  },
  {
    json: {
      name: 'Jim',
      language: 'en',
    }
  },
  {
    json: {
      name: 'Hans',
      language: 'de',
    }
  }
];
```

3. 添加第二个 Code 节点，并把它连线到 Start 节点。
4. 在 **JavaScript Code** 字段中粘贴以下 JavaScript 代码片段：

```js
return [
	  {
    json: {
      greeting: 'Hello',
      language: 'en',
    }
  },
  {
    json: {
      greeting: 'Hallo',
      language: 'de',
    }
  }
];
```

### 试用不同的合并模式 <a id="try-out-different-merge-modes"></a>

添加 Merge 节点。把第一个 Code 节点连线到 **Input 1**，第二个 Code 节点连线到 **Input 2**。运行工作流，把数据载入 Merge 节点。

最终的工作流应如下所示：

**可导入的工作流模板**：[在 n8n 模板库查看](https://api.n8n.io/workflows/templates/655)


现在尝试 **Mode** 中的不同选项，看看它们如何影响输出数据。

#### Append <a id="append"></a>

选择 **Mode** > **Append**，然后选择 **Execute step**。

表格视图中的输出应如下所示：

| **name** | **language** | **greeting** |
| -------- | ------------ | ------------ |
| Stefan   | de           |              |
| Jim      | en           |              |
| Hans     | de           |              |
|          | en           | Hello        |
|          | de           | Hallo        |

#### Combine by Matching Fields <a id="combine-by-matching-fields"></a>

你可以合并这两个数据输入，让每个人得到与其语言匹配的正确问候语。

1. 选择 **Mode** > **Combine**。
2. 选择 **Combine by** > **Matching Fields**。
3. 在 **Input 1 Field** 和 **Input 2 Field** 中都输入 `language`。这告诉 n8n 通过匹配每个数据集中 `language` 字段的值来合并数据。
4. 选择 **Execute step**。

表格视图中的输出应如下所示：

| **name** | **language** | **greeting** |
| -------- | ------------ | ------------ |
| Stefan   | de           | Hallo        |
| Jim      | en           | Hello        |
| Hans     | de           | Hallo        |

#### Combine by Position <a id="combine-by-position"></a>

选择 **Mode** > **Combine**、**Combine by** > **Position**，然后选择 **Execute step**。

表格视图中的输出应如下所示：

| **name** | **language** | **greeting** |
| -------- | ------------ | ------------ |
| Stefan   | en           | Hello        |
| Jim      | de           | Hallo        |

#### 保留未配对的条目 <a id="keep-unpaired-items"></a>

如果想保留所有条目，请选择 **Add Option** > **Include Any Unpaired Items**，然后开启 **Include Any Unpaired Items**。

表格视图中的输出应如下所示：

| **name** | **language** | **greeting** |
| -------- | ------------ | ------------ |
| Stefan   | en           | Hello        |
| Jim      | de           | Hallo        |
| Hans     | de           |              |

#### Combine by All Possible Combinations <a id="combine-by-all-possible-combinations"></a>

选择 **Mode** > **Combine**、**Combine by** > **All Possible Combinations**，然后选择 **Execute step**。

表格视图中的输出应如下所示：

| **name** | **language** | **greeting** |
| -------- | ------------ | ------------ |
| Stefan   | en           | Hello        |
| Stefan   | de           | Hallo        |
| Jim      | en           | Hello        |
| Jim      | de           | Hallo        |
| Hans     | en           | Hello        |
| Hans     | de           | Hallo        |

## 版本历史

最新的节点版本在前。每个条目只列出与上一个节点版本相比的变更。每条 **Upgrade from** 说明列出了[升级到更新的节点版本](/integrations/builtin/node-versions/#move-to-a-newer-node-version)时需要在新节点中检查的内容。

### 节点版本 3.3 <a id="node-version-3.3"></a>

自 n8n 2.50.0 和 n8n 3.4.0 起可用。为新建节点的默认版本。

* **Behavior changed**：在 **SQL Query** 模式中，节点会把每个 `{{ }}` 表达式的值原样放入查询。在更早的节点版本中，值里的 `$&`、`$$`、`$'` 和 `` $` `` 会改变查询。例如，`$$` 会变成 `$`，`$&` 会插入表达式本身，这可能破坏查询。
* **Behavior changed**：节点会一次性解析 **Query** 中的所有表达式。在更早的节点版本中，如果某个值包含了后面表达式的文本（例如 `{{ 1+1 }}`），后面的表达式会替换值内部的这段文本。

**Upgrade from node version 3.2**：如果你为了绕过此问题而在表达式值中把 `$` 翻倍，请移除多余的 `$`。

### 节点版本 3.2 <a id="node-version-3.2"></a>

自 n8n 1.95.0 起可用。

* **Added**：在 **SQL Query** 选项中新增 **Empty Query Result**。
* **Default changed**：查询不返回行时，节点不输出条目。节点版本 3 和 3.1 会输出一个条目 `{ "success": true }`。

**Upgrade from node version 3.1**：如果后续节点需要 success 条目，请把 **Empty Query Result** 设置为 **Success**。

### 节点版本 3.1 <a id="node-version-3.1"></a>

自 n8n 1.84.0 起可用。

* **Behavior changed**：在 **SQL Query** 模式中，`SELECT` 查询的输出条目会关联回其来源的输入条目。在节点版本 3 中，每个输出条目都会关联到所有输入条目。后续节点中使用 `$('Node name').item` 这样的表达式会因此报错 `Multiple matches found`。

### 节点版本 3 <a id="node-version-3"></a>

自 n8n 1.49.0 起可用。

* **Breaking**：节点版本 2 的部分设置有了新名称或新位置，因此无法迁移。参见 [节点版本 3 中的参数变更](#parameter-changes-in-node-version-3)。
* **Added**：新增 **SQL Query** 模式。
* **Connections changed**：**Append**、**Combine by Position**、**SQL Query** 和 **Choose Branch** 最多可以有 10 个输入，通过 **Number of Inputs** 设置。节点版本 2 有两个输入。
* **Added**：新增 **Fields To Match Have Different Names**。开启后可以为每个输入输入单独的字段名。关闭时（默认），输入一个由两个输入共用的字段名。

#### 节点版本 3 中的参数变更 <a id="parameter-changes-in-node-version-3"></a>

| 节点版本 2.1                                                      | 节点版本 3 及之后                                                                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Combination Mode**: **Merge By Fields**                         | **Combine By**: **Matching Fields**                                                                           |
| **Combination Mode**: **Merge By Position**                       | **Combine By**: **Position**                                                                                  |
| **Combination Mode**: **Multiplex**                               | **Combine By**: **All Possible Combinations**                                                                 |
| **Fields to Match** with **Input 1 Field** and **Input 2 Field**  | **Fields to Match**, or **Fields To Match Have Different Names** with **Input 1 Field** and **Input 2 Field** |
| Choose Branch **Output Type**: **Wait for Both Inputs to Arrive** | Choose Branch **Output Type**: **Wait for All Inputs to Arrive**                                              |
| Choose Branch **Output**: **Input 1 Data** or **Input 2 Data**    | **Output**: **Data of Specified Input**, and **Use Data of Input**                                            |

### 节点版本 2.1 <a id="node-version-2.1"></a>

自 n8n 0.227.0 起可用。

* **Behavior changed**：按字段合并时，如果 **Fields to Match** 中的某个字段不在某个输入的任何条目中，节点会继续运行。节点版本 2 会报错停止，提示该字段不在该输入的任何条目中。

### 节点版本 2 <a id="node-version-2"></a>

自 n8n 0.194.0 起可用。

* **Breaking**：n8n 重新设计了节点。节点版本 1 的大多数模式在节点版本 2 中已不存在。
* **Added**：新增 **Combine** 模式（按字段、按位置、所有可能组合合并）和 **Choose Branch** 模式。
* **Added**：新增 **Options**，包含 **Clash Handling**、**Fuzzy Compare**、**Disable Dot Notation**、**Multiple Matches** 和 **Include Any Unpaired Items**。
* **Removed**：**Keep Key Matches**、**Merge By Index**、**Merge By Key**、**Multiplex**、**Pass-Through**、**Remove Key Matches** 和 **Wait** 模式。

#### 节点版本 2 中的参数变更 <a id="parameter-changes-in-node-version-2"></a>

| 节点版本 1                                                                                                                      | 节点版本 2                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Mode**: **Append**                                                                                                            | **Mode**: **Append**                                                                                           |
| **Mode**: **Merge By Key**, **Keep Key Matches**, or **Remove Key Matches**, with **Property Input 1** and **Property Input 2** | **Mode**: **Combine**, **Combination Mode**: **Merge By Fields**, with **Fields to Match** and **Output Type** |
| **Mode**: **Merge By Index**, with **Join**                                                                                     | **Mode**: **Combine**, **Combination Mode**: **Merge By Position**                                             |
| **Mode**: **Multiplex**                                                                                                         | **Mode**: **Combine**, **Combination Mode**: **Multiplex**                                                     |
| **Mode**: **Pass-Through**, with **Output Data**                                                                                | **Mode**: **Choose Branch**, with **Output**                                                                   |
| **Mode**: **Wait**                                                                                                              | **Mode**: **Choose Branch**, **Output**: **A Single, Empty Item**                                              |

旧的按键合并模式与 **Join** 取值的对应关系：

* **Merge By Key** 相当于 **Output Type** 设为 **Enrich Input 1**。
* **Keep Key Matches** 相当于 **Output Type** 设为 **Keep Matches**，且 **Output Data From** 设为 **Input 1**。
* **Remove Key Matches** 相当于 **Output Type** 设为 **Keep Non-Matches**，且 **Output Data From** 设为 **Input 1**。
* **Join** 设为 **Inner Join** 相当于 **Merge By Position**。**Outer Join** 相当于 **Merge By Position** 并开启 **Include Any Unpaired Items**。
* **Join** 设为 **Left Join**（节点版本 1 中的默认值）在节点版本 2 中没有对应项。它会保留输入 1 的每个条目，丢弃输入 2 的多余条目。

[改造前的 Merge 节点文档](https://github.com/n8n-io/n8n-docs/blob/4ff688642cc9ee7ca7d00987847bf4e4515da59d/docs/integrations/builtin/core-nodes/n8n-nodes-base.merge.md)描述的是节点版本 1。

### 节点版本 1 <a id="node-version-1"></a>

自 n8n 0.2.0 起可用。

* **Initial**：首个节点版本。

### 未伴随新节点版本的变更

* 自 n8n 2.31.0 起 **Added**：**SQL Query** 模式中的 **Query Parameters** 选项，适用于节点版本 3 到 3.3。
