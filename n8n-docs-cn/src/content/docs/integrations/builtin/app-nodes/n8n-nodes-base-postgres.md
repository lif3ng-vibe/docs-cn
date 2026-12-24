---
title: "Postgres"
---


了解如何在 n8n 中使用 Postgres 节点。参考技术文档，把 Postgres 节点集成到你的工作流中。

用 Postgres 节点自动化 Postgres 中的工作，并把 Postgres 与其他应用集成。n8n 内置支持丰富的 Postgres 功能，包括执行查询，以及在数据库中插入和更新行。

本页列出 Postgres 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 支持的 PostgreSQL 版本 <a id="supported-postgresql-versions"></a>

**Postgres** 节点支持 PostgreSQL 15 到 19 的主要版本（截至 2026 年 12 月）。

这个范围涵盖节点所连接的 PostgreSQL 服务器。对于 n8n 自身使用的数据库，参见 [n8n 数据库支持的 PostgreSQL 版本](/deploy/host-n8n/configure-n8n/choose-n8ns-database/#supported-postgresql-versions)。如果节点连接的服务器就是 n8n 自身数据库所在的服务器，请运行同时位于两个范围内的版本。

当 PostgreSQL 项目结束对某个主要版本的支持时，n8n 会把该版本从范围中移除。[PostgreSQL 版本策略](https://www.postgresql.org/support/versioning/)列出了每个主要版本的生命周期终止日期。本页列出新的 PostgreSQL 主要版本后，它就会进入支持范围。

n8n 不支持范围之外的版本。节点不检查服务器版本，因此它仍会尝试连接不受支持的服务器，且不会向你发出警告。要检查服务器的版本，可以使用 [**Execute Query**](#execute-query) 操作或任何 PostgreSQL 客户端运行 `SHOW server_version;`。如果你的服务器运行的是较旧的版本，请升级到支持范围内的版本。

## 操作 <a id="operations"></a>

* [**Delete**](#delete)：删除整个表或表中的行
* [**Execute Query**](#execute-query)：执行 SQL 查询
* [**Insert**](#insert)：在表中插入行
* [**Insert or Update**](#insert-or-update)：在表中插入或更新行
* [**List Schemas**](#list-schemas)：列出模式（schema），与 **Schema** 下拉框提供的相同
* [**List Tables**](#list-tables)：列出某个模式中的表、视图和外部表
* [**Select**](#select)：从表中查询行
* [**Update**](#update)：更新表中的行

### Delete <a id="delete"></a>

使用此操作删除整个表或表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **Delete**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Command**：要执行的删除动作：
  * **Truncate**：清空表数据但保留表结构。
    * **Restart Sequences**：是否在 Truncate 过程中把自增列重置为初始值。
  * **Delete**：删除匹配 "Select Rows" 条件的行。如果不选择任何内容，Postgres 会删除所有行。
    * **Select Rows**：定义用于匹配行的 **Column**、**Operator** 和 **Value**。
    * **Combine Conditions**："Select Rows" 中条件的组合方式。**AND** 要求所有条件都为真，**OR** 要求至少一个条件为真。
  * **Drop**：永久删除表的数据和结构。

#### Delete 选项 <a id="delete-options"></a>

* **Cascade**：是否同时删除所有依赖该表的对象，例如视图和序列。使用 **Truncate** 或 **Drop** 命令时可用。
* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式：
  * **Numbers**：标准数字使用此选项。
  * **Text**：如果预计数字长度超过 16 位，使用此选项。否则数字可能不正确。

### Execute Query <a id="execute-query"></a>

使用此操作执行 SQL 查询。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **Execute Query**。
* **Query**：要执行的 SQL 查询。你可以使用 n8n [表达式](/build/work-with-data/expressions-versus-data-nodes/)，以及用于[查询参数](#use-query-parameters)的占位符，如 `$1`、`$2`、`$3`。

#### Execute Query 选项 <a id="execute-query-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Query Parameters**：你想用作[查询参数](#use-query-parameters)的值，以逗号分隔。
* **Treat query parameters in single quotes as text**：是否把带引号的占位符（如 `'$1'`）保留为字面文本。该选项只适用于恰好只包含占位符的引号，不适用于 `'%$1%'` 这样的文本。要在模式中使用值，请在引号外构造模式，例如 `WHERE name LIKE '%' || $1 || '%'`。该选项在添加 **Query Parameters** 后出现，默认关闭：
  * **Off**：n8n 会把引号内的 `$1` 替换为参数值。对于文本值，结果是无效 SQL，Postgres 会返回语法错误。要传值，请去掉引号：写 `WHERE email = $1`，而不是 `WHERE email = '$1'`。n8n 会替你为文本值加引号。
  * **On**：n8n 不改动 `'$1'`，查询会使用字面文本 `$1`。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式：
  * **Numbers**：标准数字使用此选项。
  * **Text**：如果预计数字长度超过 16 位，使用此选项。否则数字可能不正确。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。处理从电子表格软件导出的数据时这可能很有用。

### Insert <a id="insert"></a>

使用此操作在表中插入行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **Insert**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Mapping Column Mode**（节点版本 2 和 2.1 中为 **Data Mode**）：如何把列名映射到传入数据：
  * **Map Each Column Manually**：为每一列选择要使用的值。
  * **Map Automatically**（节点版本 2 和 2.1 中为 **Auto-Map Input Data to Columns**）：自动把传入数据映射到 Postgres 中匹配的列名。要使此方式生效，传入数据的字段名必须与 Postgres 中的列名一致。如果名称不一致，请在此节点前使用 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)重命名字段。

#### Insert 选项 <a id="insert-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Load Rows With COPY**：是否用一条 `COPY` 语句发送所有行，对大量插入更快。默认关闭。自 n8n 2.50.0 和 n8n 3.4.0 起可用。打开后：
  * 节点要么插入所有行，要么一行都不插入。
  * 输出为一个条目，其中包含插入的行数。
  * **Query Batching**、**Output Columns** 和 **Skip on Conflict** 不可用。
  * 每个条目至少需要一个列值。如果任何条目没有列值，节点不会插入任何行，并报错 `Load Rows With COPY needs at least one column value in each item`。如果 **On Error** 设为 **Continue** 或 **Continue (using error output)**，节点只输出错误条目，且仍然不插入任何行。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式：
  * **Numbers**：标准数字使用此选项。
  * **Text**：如果预计数字长度超过 16 位，使用此选项。否则数字可能不正确。
* **Skip on Conflict**：如果插入违反唯一约束或排他约束，是否跳过该行而不是抛出错误。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。处理从电子表格软件导出的数据时这可能很有用。

### Insert or Update <a id="insert-or-update"></a>

使用此操作在表中插入或更新行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **Insert or Update**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Mapping Column Mode**（节点版本 2 和 2.1 中为 **Data Mode**）：如何把列名映射到传入数据：
  * **Map Each Column Manually**：为每一列选择要使用的值。
  * **Map Automatically**（节点版本 2 和 2.1 中为 **Auto-Map Input Data to Columns**）：自动把传入数据映射到 Postgres 中匹配的列名。要使此方式生效，传入数据的字段名必须与 Postgres 中的列名一致。如果名称不一致，请在此节点前使用 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)重命名字段。

#### Insert or Update 选项 <a id="insert-or-update-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式：
  * **Numbers**：标准数字使用此选项。
  * **Text**：如果预计数字长度超过 16 位，使用此选项。否则数字可能不正确。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。处理从电子表格软件导出的数据时这可能很有用。

### List Schemas <a id="list-schemas"></a>

:::note
**功能可用性**

**List Schemas** 操作自 n8n 3.5.0 起可用。所有 n8n 2.x 版本都不包含它。
:::

使用此操作列出数据库中的模式（schema）。它运行固定的只读查询，不接受 SQL，因此你可以把它作为工具交给 **AI Agent** 节点，而不必担心智能体运行自己的查询。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **List Schemas**。此操作不接受 **Schema** 或 **Table** 参数。

节点为每个模式返回一个条目，形如 `{ "schema_name": "public" }`。它运行的查询与 **Schema** 下拉框相同，因此两者总是一致。列表显示凭据的数据库用户拥有或具有权限的模式，其中包含系统模式 `pg_catalog` 和 `information_schema`，大多数工作流会过滤掉它们。

与其他操作一样，**List Schemas** 会为节点收到的每个条目各运行一次查询。在节点的 **Settings** 中打开 **Execute Once** 可以只运行一次。

#### List Schemas 选项 <a id="list-schemas-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式。此操作不返回数字列，因此该设置对其输出没有影响。

### List Tables <a id="list-tables"></a>

:::note
**功能可用性**

**List Tables** 操作自 n8n 3.5.0 起可用。所有 n8n 2.x 版本都不包含它。
:::

使用此操作列出某个模式中的表、视图和外部表（foreign table），例如用于遍历其中的每张表。它运行固定的只读查询，不接受 SQL，因此你可以把它作为工具交给 **AI Agent** 节点，而不必担心智能体运行自己的查询。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **List Tables**。
* **Schema**：选择包含你要列出的表的模式。选择 **From List** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。此参数必填，默认为 `public`。此操作不接受 **Table** 参数。

节点为每个条目各返回一个条目，形如 `{ "table_name": "orders", "table_type": "BASE TABLE" }`。一个模式里的对象不止表，所以要用 `table_type` 来区分：

* `BASE TABLE` 是表。分区表和它的每个分区都报告 `BASE TABLE`，因此列表会同时包含两者。
* `VIEW` 是视图。
* `FOREIGN` 是外部表。
* `LOCAL TEMPORARY` 是属于节点运行所在的数据库连接的临时表。其他连接的临时表永远不会出现。

物化视图永远不会出现。列表只包含凭据的数据库用户拥有或具有权限的条目。没有匹配条目的模式，或不存在的模式名称，会返回空结果而不是报错。

#### List Tables 选项 <a id="list-tables-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式。此操作不返回数字列，因此该设置对其输出没有影响。

:::note
**List Schemas 和 List Tables 会为每个输入条目运行一次**

与其他操作一样，这两项操作会为节点收到的每个条目各运行一次查询，因此三个输入条目会给出三次列表。在节点的 **Settings** 中打开 **Execute Once** 可以只运行一次查询。当你把节点作为工具连接到 **AI Agent** 节点时，**Execute Once** 不可用，节点会在智能体每次调用该工具时运行查询。
:::

### Select <a id="select"></a>

使用此操作查询表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **Select**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Return All**：是返回全部结果，还是只返回到给定上限为止。
* **Limit**：**Return All** 关闭时要返回的最大条目数。
* **Start After**：一次一页地读取大表。**Return All** 关闭时可用此参数。参见[用 Start After 逐页读取 Postgres 表](#read-a-postgres-table-page-by-page-with-start-after)。
* **Select Rows**：设置查询行的条件。定义用于匹配行的 **Column**、**Operator** 和 **Value**。如果不选择任何内容，Postgres 会查询所有行。
* **Combine Conditions**：**Select Rows** 中条件的组合方式。**AND** 要求所有条件都为真，**OR** 要求至少一个条件为真。
* **Sort**：选择如何排序查询到的行。从列表中或按 ID 选择 **Column**，再选择排序 **Direction**。

**Select** 会返回所有匹配的行，或最多到 **Limit** 值为止的前几行。从 n8n 2.50.0 和 n8n 3.4.0 起，在节点版本 2.7 及更高版本上，**Select** 还有一个 [**Start After**](#read-a-postgres-table-page-by-page-with-start-after) 参数，可以逐页读取大表。在更早的 n8n 版本和节点版本上，**Select** 没有偏移或游标选项。要在这些版本上分批读取大表，可以使用 [**Execute Query**](#execute-query)，查询形如 `SELECT * FROM orders WHERE id > $1 ORDER BY id LIMIT 1000`。在 [**Query Parameters**](#use-query-parameters) 中，把 `$1` 设为上次读取到的最后一个 `id`。为避免跳过或重复行：

* 使用不能为 NULL 的唯一列。用其他列时，节点会静默跳过一些行而不报错。
* 不要使用时间戳列。n8n 对 `timestamp with time zone` 只保留毫秒（节点版本 2.9 之前的 `timestamp without time zone` 也是如此），因此一批的最后一行可能出现在下一批。
* 对于 `NUMERIC` 或 `BIGINT` 列，把 **Output Large-Format Numbers As** 设为 **Text**，让最后一个值保留全部数字位。
* 读取期间表发生的变化仍可能导致跳过或重复行，例如某一行在该列上的值在两批之间发生了变化。

带着上一批的最后一个值再次运行节点（例如放在循环中），直到某一批返回空结果。传给节点的应该是一个包含最后一个值的单个条目，因为节点会为每个输入条目各运行一次查询。

#### 用 Start After 逐页读取 Postgres 表 <a id="read-a-postgres-table-page-by-page-with-start-after"></a>

:::note
**功能可用性**

Postgres 节点的 **Start After** 参数自 n8n 2.50.0 和 n8n 3.4.0 起可用。它出现在节点版本 2.7 及更高的节点上。
:::

**Start After** 让 Postgres 节点的 **Select** 操作一次一页地读取大表。**Limit** 设置页大小。每次运行返回上一页最后一行之后的行。

要逐页读取一张表：

1. 关闭 **Return All**，并把 **Limit** 设为每页想要的行数。
2. 选择 **Add Start After**。
3. 在 **Column** 中选择用于分页的列，例如主键。
4. **Value** 留空即可获取第一页。
5. 要获取下一页，把 **Value** 设为上一页最后一行中 **Column** 的值。
6. 重复此过程，直到某一页返回的行数少于 **Limit**。

节点会为每个输入条目运行一次。在循环中，只把上一页的最后一行传给它，例如使用只保留最后一个条目的 **Limit** 节点。然后用 `{{ $json.id }}` 这样的表达式设置 **Value**。

**Select Rows** 中的条件对每一页都生效。

节点在读取每一页前都会检查 **Column**，不符合要求时会报错停止，错误信息会说明问题所在。**Column** 必须满足以下要求：

* 该列上存在主键，或仅针对该列的唯一索引。作用于多列、带 `WHERE` 条件或基于表达式的唯一索引不算数。
* 它是 `NOT NULL` 的。
* 它的类型不是 `timestamp`、`timestamptz`、`bytea`、`interval`、`json`、`jsonb` 或数组。
* 对于文本列，任何行都不能有空文本。空的 **Value** 表示第一页，因此如果某页结束于该行，会重新从头开始读取表。
* 如果你设置了 **Output Columns** 选项，该列必须包含在其中。

对于 `numeric` 列，请在选项中把 **Output Large-Format Numbers As** 设为 **Text**。对于值大于 9007199254740991 或小于 -9007199254740991 的 `bigint` 列也一样。

**Start After** 不适用于视图，也不适用于被其他表继承的表。分区表可以使用。

**Start After** 决定各页的排序方式：

* 没有 **Sort** 规则时，节点按 **Column** 升序排序。
* 如果添加了 **Sort** 规则，**Column** 必须是第一条规则。
* 要先获取最大的值，按 **Column** 降序排序。此时每页返回的是 **Value** 之前的行。

#### Select 选项 <a id="select-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式：
  * **Numbers**：标准数字使用此选项。
  * **Text**：如果预计数字长度超过 16 位，使用此选项。否则数字可能不正确。

### Update <a id="update"></a>

使用此操作更新表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [Postgres 凭据](/integrations/builtin/credentials/postgres/)。
* **Operation**：选择 **Update**。
* **Schema**：选择包含你要操作的表的模式（schema）。选择 **From list** 从下拉列表中选择模式，或选择 **By Name** 输入模式名称。
* **Table**：选择你要操作的表。选择 **From list** 从下拉列表中选择表，或选择 **By Name** 输入表名。
* **Mapping Column Mode**（节点版本 2 和 2.1 中为 **Data Mode**）：如何把列名映射到传入数据：
  * **Map Each Column Manually**：为每一列选择要使用的值。
  * **Map Automatically**（节点版本 2 和 2.1 中为 **Auto-Map Input Data to Columns**）：自动把传入数据映射到 Postgres 中匹配的列名。要使此方式生效，传入数据的字段名必须与 Postgres 中的列名一致。如果名称不一致，请在此节点前使用 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)重命名字段。

#### Update 选项 <a id="update-options"></a>

* **Connection Timeout**：尝试连接数据库的秒数。
* **Delay Closing Idle Connection**：把空闲连接视为可关闭前等待的秒数。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：对所有传入条目使用单条查询。
  * **Independent**：为每个传入条目各执行一条查询。
  * **Transaction**：在一个事务中执行所有查询。如果发生失败，Postgres 会回滚所有更改。
* **Output Columns**：选择要输出的列。你可以从可用列的列表中选择，也可以使用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。
* **Output Large-Format Numbers As**：`NUMERIC` 和 `BIGINT` 列的输出格式：
  * **Numbers**：标准数字使用此选项。
  * **Text**：如果预计数字长度超过 16 位，使用此选项。否则数字可能不正确。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。处理从电子表格软件导出的数据时这可能很有用。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.postgres 集成模板](https://n8n.io/integrations/postgres)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

n8n 为 Postgres 提供了触发器节点。更多信息参见 [Postgres Trigger 节点文档](/integrations/builtin/trigger-nodes/n8n-nodes-base-postgrestrigger/)。

## 使用查询参数 <a id="use-query-parameters"></a>

在创建要在 Postgres 数据库上运行的查询时，你可以使用 **Options** 部分中的 **Query Parameters** 字段向查询中加载数据。n8n 会净化查询参数中的数据，防止 SQL 注入。

例如，你想按电子邮箱地址查找一个人。给定以下输入数据：

```js
[
    {
        "email": "alex@example.com",
        "name": "Alex",
        "age": 21 
    },
    {
        "email": "jamie@example.com",
        "name": "Jamie",
        "age": 33 
    }
]
```

你可以写出这样的查询：

```sql
SELECT * FROM $1:name WHERE email = $2;
```

然后在 **Query Parameters** 中提供要使用的字段值。你可以提供固定值或表达式。本例中使用表达式，让节点能依次从每个输入条目中取出电子邮箱地址：

```js
// users is an example table name
{{ [ 'users', $json.email ] }} 
```

如果你的查询在单引号内包含占位符，例如 `'$1'`，参见 [Execute Query 选项](#execute-query-options)中的 **Treat query parameters in single quotes as text**。

## 常见问题 <a id="common-issues"></a>

常见疑问、问题及建议的解决方案，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/common-issues/)。
