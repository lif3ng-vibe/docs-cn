---
title: "Oracle Database"
---


了解如何在 n8n 中使用 Oracle Database 节点。参考技术文档，把 Oracle Database 节点集成到你的工作流中。

用 Oracle Database 节点自动化 Oracle Database 中的工作，并把 Oracle Database 与其他应用集成。n8n 内置支持丰富的 Oracle Database 功能，包括执行 SQL 语句，以及从 Oracle Database 中查询、插入、更新或删除数据。此节点内部使用 [node-oracledb 驱动](https://github.com/oracle/node-oracledb)。

本页列出 Oracle Database 节点支持的操作，并提供更多资源的链接。

:::note
身份验证的设置指引参见 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。

需要 Oracle Database **19c 或更高版本**。要使用 Transparent Application Continuity（TAC）和分片（Sharding）等 Oracle Database 高级功能，还需要 Oracle Client Libraries **19c 或更高版本**。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* [**Delete**](#delete)：删除整个表或表中的行
* [**Execute SQL**](#execute-sql)：执行 SQL 语句
* [**Insert**](#insert)：在表中插入行
* [**Insert or Update**](#insert-or-update)：在表中插入或更新行
* [**Select**](#select)：从表中查询行
* [**Update**](#update)：更新表中的行

### Delete <a id="delete"></a>

使用此操作删除整个表或表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。
* **Operation**：选择 **Delete**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Command**：要执行的删除动作：
  * **Truncate**：清空表数据但保留表结构。
  * **Delete**：删除匹配 "Select Rows" 条件的行。如果不选择任何内容，Oracle Database 会删除所有行。
    * **Select Rows**：定义用于匹配行的 **Column**、**Operator** 和 **Value**。该值可以通过表达式以 JSON 形式传入，也可以用字符串。
    * **Combine Conditions**："Select Rows" 中条件的组合方式。**AND** 要求所有条件都为真，**OR** 要求至少一个条件为真。
  * **Drop**：永久删除表的数据和结构。

#### Delete 选项 <a id="delete-options"></a>

* **Auto Commit**：此属性设为 true 时，当前连接中的事务会在语句执行结束时自动提交。
* **Statement Batching**：向数据库发送语句的方式：
  * **Single Statement**：对所有传入条目使用单条语句。
  * **Independently**：为执行的每个传入条目各执行一条语句。
  * **Transaction**：在一个事务中执行所有语句。如果发生失败，Oracle Database 会回滚所有更改。

### Execute SQL <a id="execute-sql"></a>

使用此操作执行 SQL 语句。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。
* **Operation**：Execute SQL（**Execute SQL**）。
* **Statement**：要执行的 SQL 语句。你可以使用 n8n [表达式](/build/work-with-data/expressions-versus-data-nodes/)，也可以使用位置参数（如 `:1`、`:2`）或命名参数（如 `:name`、`:id`），配合[使用绑定参数](#use-bind-parameters)使用。要运行 PL/SQL 过程，例如 `demo`，可以这样写：

```sql
BEGIN
  demo;
END;
```

#### Execute Statement 选项 <a id="execute-statement-options"></a>

* **Auto Commit**：此属性设为 true 时，当前连接中的事务会在语句执行结束时自动提交。
* **Bind Variable Placeholder Values**：输入语句中使用的绑定参数的值，参见[使用绑定参数](#use-bind-parameters)。
* **Output Numbers As String**：指定是否以字符串形式获取数字。
* **Fetch Array Size**：此属性是一个数字，设置从 Oracle Database 获取查询行时使用的内部缓冲区的大小。更改它可能影响查询性能，但不影响返回给应用的行数。
* **Number of Rows to Prefetch**：此属性是查询调优选项，设置底层 Oracle 驱动在查询的内部初始语句执行阶段额外获取的行数。

### Insert <a id="insert"></a>

使用此操作在表中插入行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。
* **Operation**：选择 **Insert**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Mapping Column Mode**：如何把列名映射到传入数据：
  * **Map Each Column Manually**：为每一列选择要使用的值，参见[使用 n8n 表达式作为绑定值](#use-n8n-expressions-for-bind-values)。
  * **Map Automatically**：自动把传入数据映射到 Oracle Database 中匹配的列名。要使此方式生效，传入数据的字段名必须与 Oracle Database 中的列名一致。如有需要，可考虑在此节点前使用 [edit fields (set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)调整格式。

#### Insert 选项 <a id="insert-options"></a>

* **Auto Commit**：此属性设为 true 时，当前连接中的事务会在语句执行结束时自动提交。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Statement Batching**：向数据库发送语句的方式：
  * **Single Statement**：对所有传入条目使用单条语句。
  * **Independently**：为执行的每个传入条目各执行一条语句。
  * **Transaction**：在一个事务中执行所有语句。如果发生失败，Oracle Database 会回滚所有更改。

### Insert or Update <a id="insert-or-update"></a>

使用此操作在表中插入或更新行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。
* **Operation**：选择 **Insert or Update**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Mapping Column Mode**：如何把列名映射到传入数据：
  * **Map Each Column Manually**：为每一列选择要使用的值，参见[使用 n8n 表达式作为绑定值](#use-n8n-expressions-for-bind-values)。
  * **Map Automatically**：自动把传入数据映射到 Oracle Database 中匹配的列名。要使此方式生效，传入数据的字段名必须与 Oracle Database 中的列名一致。如有需要，可考虑在此节点前使用 [edit fields (set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)调整格式。

#### Insert or Update 选项 <a id="insert-or-update-options"></a>

* **Auto Commit**：此属性设为 true 时，当前连接中的事务会在语句执行结束时自动提交。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Statement Batching**：向数据库发送语句的方式：
  * **Single Statement**：对所有传入条目使用单条语句。
  * **Independently**：为执行的每个传入条目各执行一条语句。
  * **Transaction**：在一个事务中执行所有语句。如果发生失败，Oracle Database 会回滚所有更改。

### Select <a id="select"></a>

使用此操作查询表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。
* **Operation**：选择 **Select**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Return All**：是返回全部结果，还是只返回到给定上限为止。
* **Limit**：**Return All** 关闭时要返回的最大条目数。
* **Start After**：一次一页地读取大表。**Return All** 关闭时可用此参数。参见[用 Start After 逐页读取 Oracle Database 表](#read-an-oracle-database-table-page-by-page-with-start-after)。
* **Select Rows**：设置查询行的条件。定义用于匹配行的 **Column**、**Operator** 和 **Value**（`json` 格式）。**Value** 的类型可以不同——例如在 Fixed 模式下：
  * String: "hello", hellowithoutquotes, "hello with space"
  * Number: 12
  * JSON: { "key": "val" }

如果不选择任何内容，Oracle Database 会查询所有行。

* **Combine Conditions**：**Select Rows** 中条件的组合方式。**AND** 要求所有条件都为真，**OR** 要求至少一个条件为真。
* **Sort**：选择如何排序查询到的行。从列表中或按 ID 选择 **Column**，再选择排序 **Direction**。

#### 用 Start After 逐页读取 Oracle Database 表 <a id="read-an-oracle-database-table-page-by-page-with-start-after"></a>

:::note
**功能可用性**

**Oracle Database** 节点的 **Start After** 参数自 n8n 3.4.1 起可用。所有 n8n 2.x 版本都不包含它。
:::

**Start After** 让 Oracle Database 节点的 **Select** 操作一次一页地读取大表。**Limit** 设置页大小。每次运行返回上一页最后一行之后的行。

要逐页读取一张表：

1. 关闭 **Return All**，并把 **Limit** 设为每页想要的行数。
2. 选择 **Add Start After**。
3. 在 **Column** 中选择用于分页的列，例如主键。
4. **Value** 留空即可获取第一页。
5. 要获取下一页，把 **Value** 设为上一页最后一行中 **Column** 的值。
6. 重复此过程，直到某一页返回的行数少于 **Limit**。

当没有剩余行时，Oracle Database 节点会返回一个带 `success: true` 的条目，而不是空页。当最后一个条目没有 **Column** 值时停止循环，并且不要把这个条目传给 **Value**。空的 **Value** 会重新从头开始读取表。

节点会为每个输入条目运行一次。在循环中，只把上一页的最后一行传给它，例如使用只保留最后一个条目的 **Limit** 节点。然后用 `{{ $json.ID }}` 这样的表达式设置 **Value**。

**Select Rows** 中的条件对每一页都生效。

节点在读取每一页前都会检查 **Column**，不符合要求时会报错停止，错误信息会说明问题所在。**Column** 必须满足以下要求：

* 该列上存在主键、唯一约束，或仅针对该列的唯一索引。作用于多列的键、约束或索引不算数。
* 它是 `NOT NULL` 的。
* 它的类型是 `NUMBER`、`VARCHAR2`、`NVARCHAR2`、`CHAR` 或 `NCHAR`。
* 对于文本列，数据库会话的 `NLS_SORT` 设置必须是 `BINARY`。如果是其他设置，请改用 `NUMBER` 列。
* 如果你设置了 **Output Columns** 选项，该列必须包含在其中。

对于某些 `NUMBER` 列，请在选项中打开 **Output Numbers As String**。否则 n8n 会对值做四舍五入，节点会报错停止。以下情况适用：

* **Column** 的声明带有小数位且精度高于 15，例如 `NUMBER(18,2)`。节点检查的是声明，而不是实际值。
* **Column** 中存在大于 9007199254740991 或小于 -9007199254740991 的值。
* **Column** 的声明是不带精度和标度的 `NUMBER`，且其值带有小数部分。

**Start After** 决定各页的排序方式：

* 没有 **Sort** 规则时，节点按 **Column** 升序排序。
* 如果添加了 **Sort** 规则，**Column** 必须是第一条规则。
* 要先获取最大的值，按 **Column** 降序排序。此时每页返回的是 **Value** 之前的行。

#### Select 选项 <a id="select-options"></a>

* **Auto Commit**：此属性设为 true 时，当前连接中的事务会在语句执行结束时自动提交。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。如果设置了 **Start After**，请把它的 **Column** 包含在这里。
* **Output Numbers As String**：指定是否以字符串形式获取数字。
* **Fetch Array Size**：此属性是一个数字，设置从 Oracle Database 获取查询行时使用的内部缓冲区的大小。更改它可能影响查询性能，但不影响返回给应用的行数。
* **Number of Rows to Prefetch**：此属性是查询调优选项，设置底层 Oracle 驱动在查询的内部初始语句执行阶段额外获取的行数。

### Update <a id="update"></a>

使用此操作更新表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Oracle Database 凭据](/integrations/builtin/credentials/oracledb/)。
* **Operation**：选择 **Update**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Mapping Column Mode**：如何把列名映射到传入数据：
  * **Map Each Column Manually**：为每一列选择要使用的值，参见[使用 n8n 表达式作为绑定值](#use-n8n-expressions-for-bind-values)。
  * **Map Automatically**：自动把传入数据映射到 Oracle Database 中匹配的列名。要使此方式生效，传入数据的字段名必须与 Oracle Database 中的列名一致。如有需要，可考虑在此节点前使用 [edit fields (set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)调整格式。

#### Update 选项 <a id="update-options"></a>

* **Auto Commit**：此属性设为 true 时，当前连接中的事务会在语句执行结束时自动提交。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Statement Batching**：向数据库发送语句的方式：
  * **Single Statement**：对所有传入条目使用单条语句。
  * **Independently**：为执行的每个传入条目各执行一条语句。
  * **Transaction**：在一个事务中执行所有语句。如果发生失败，Oracle Database 会回滚所有更改。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SQL Language Reference](https://www.oracle.com/pls/topic/lookup?ctx=dblatest\&id=SQLRF)。

更多关于 node-oracledb 驱动的信息，参见 [node-oracledb 文档](https://node-oracledb.readthedocs.io/en/latest/)。

## 使用绑定参数 <a id="use-bind-parameters"></a>

在创建要在 Oracle 数据库实例上运行的语句时，你可以使用 **Options** 部分中的 **Bind Variable Placeholder Values** 字段向语句中加载数据。n8n 会净化语句参数中的数据，防止 SQL 注入。

例如，你想按颜色查找特定的水果。给定以下输入数据：

```js
[
    {
        "FRUIT_ID": 1,
        "FRUIT_NAME": "Apple",
        "COLOR": "Red" 
    },
    {
        "FRUIT_ID": 2,
        "FRUIT_NAME": "Banana",
        "COLOR": "Yellow"
    }
]
```

你可以写出这样的语句：

```sql
SELECT * FROM FRUITS WHERE COLOR = :col
```

然后在 **Bind Variable Placeholder Values** 中提供要使用的字段值。你可以提供固定值或表达式。本例中使用表达式，让节点能依次从每个输入条目中取出颜色：

```js
// fruits is an example table name
fruits, {{ $json.color }} 
```

## 使用 n8n 表达式作为绑定值 <a id="use-n8n-expressions-for-bind-values"></a>

对于 **Values to Send**，你可以使用 n8n 表达式提供输入。下面是不同数据类型的示例——你可以输入常量值，或引用之前条目中的字段（`$json`）：

### JSON <a id="json"></a>

* 常量：`{{ { k1: "v1", k2: "v2" } }}`
* 来自上一个条目：`{{ $json.COL_JSON }}`

### VECTOR <a id="vector"></a>

* 常量：`{{ [1, 2, 3, 4.5] }}`
* 来自上一个条目：`{{ $json.COL_VECTOR }}`

### BLOB <a id="blob"></a>

* 常量：`{{ [94, 87, 34] }}` 或 `{{ ' BLOB data string' }}`
* 来自上一个条目：`{{ $json.COL_BLOB }}`

### RAW <a id="raw"></a>

* 常量：`{{ [94, 87, 34] }}`
* 来自上一个条目：`{{ $json.COL_RAW }}`

### BOOLEAN <a id="boolean"></a>

* 常量：`{{ true }}`
* 来自上一个条目：`{{ $json.COL_BOOLEAN }}`

### NUMBER <a id="number"></a>

* 常量：`1234`
* 来自上一个条目：`{{ $json.COL_NUMBER }}`

## VARCHAR <a id="varchar"></a>

* 常量：`' Hello World '`
* 来自上一个条目：`{{ $json.COL_CHAR }}`

这些示例假定 JSON 键（例如 `COL_JSON, COL_VECTOR`）直接映射到对应的 SQL 列类型。
