---
title: "MySQL"
---


了解如何在 n8n 中使用 MySQL 节点。参考技术文档，把 MySQL 节点集成到你的工作流中。

用 MySQL 节点自动化 MySQL 中的工作，并把 MySQL 与其他应用集成。n8n 内置支持广泛的 MySQL 功能，包括执行 SQL 查询，以及在数据库中插入和更新行。

本页列出 MySQL 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

:::note
**凭据决定默认数据库**

节点连接到凭据中指定的数据库，所有操作默认使用该数据库。自 n8n 3.5.0 起，**Delete**、**Insert**、**Insert or Update**、**Select** 和 **Update** 操作有一个 **Database** 参数，可设置同一服务器上的另一个数据库。参见[使用另一个 MySQL 数据库中的表](#使用另一个-mysql-数据库中的表)。

**Execute SQL** 没有 **Database** 参数。在 **Execute SQL** 查询中，以及在更早版本的表操作中，请写 `other_database.table_name` 这样的限定名。表操作请在 **Table** 字段的 **Name** 选项中输入。此时 **Table** 的 **From List** 选项和列列表只覆盖凭据的数据库，请用表达式设置列。

凭据中的用户需要拥有另一个数据库的权限。另一台服务器需要另一个凭据。
:::

## 操作 <a id="operations"></a>

* [Delete](#delete)
* [Execute SQL](#execute-sql)
* [Insert](#insert)
* [Insert or Update](#insert-or-update)
* [Select](#select)
* [Update](#update)

### Delete <a id="delete"></a>

此操作用于删除整张表或表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
* **Operation**：选择 **Delete**。
* **Database**：包含该表的数据库。选择 **From List** 从下拉列表中选择数据库，或选择 **Name** 手动输入数据库名称。默认为空。留空则使用凭据中的数据库。设置后，**Table** 的 **From List** 选项和列列表会显示该数据库中的表和列。参见[使用另一个 MySQL 数据库中的表](#使用另一个-mysql-数据库中的表)。
* **Table**：选择要操作的表。选择 **From List** 从下拉列表中选择表，或选择 **Name** 手动输入表名。
* **Command**：要执行的删除操作：
  * **Truncate**：清空表数据并保留表结构。这是默认值。
  * **Delete**：删除匹配 **Select Rows** 条件的行。未设置条件时会删除表中所有行。
  * **Drop**：永久删除表的数据和表结构。
* **Select Rows**：设置筛选要删除行的条件。每个条件包含 **Column**、**Operator** 和 **Value**。在 **Command** 为 **Delete** 时可用。未设置条件时，节点会删除所有行。
* **Combine Conditions**：**Select Rows** 中条件的组合方式。**AND** 要求所有条件都为真；**OR** 要求至少一个条件为真。在 **Command** 为 **Delete** 时可用。

#### Delete 选项 <a id="delete-options"></a>

* **Connection Timeout**：连接数据库时的等待秒数。默认 30。未添加此选项时，节点使用凭据的 **Connect Timeout**。参见[节点连接的等待时长](#how-long-the-node-waits-to-connect)。
* **Connections Limit**：到数据库的最大连接数。默认 10。过高的值可能引发性能问题，甚至使数据库崩溃。
* **Output Query Execution Details**：是否为每条语句输出所执行查询的详情，而不是成功确认信息。默认关闭。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：所有输入条目共用一个查询。这是默认值。
  * **Independent**：每个输入条目一个查询。
  * **Transaction**：所有查询放在一个事务中。任一查询失败，节点会回滚所有更改。**Truncate** 和 **Drop** 命令是例外：MySQL 在执行它们时会立即提交，回滚无法撤销。

### Execute SQL <a id="execute-sql"></a>

此操作用于运行其他操作未覆盖的 SQL 查询。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
* **Operation**：选择 **Execute SQL**。
* **Query**：要运行的 SQL 查询。可以使用 n8n [表达式](/build/work-with-data/expressions-versus-data-nodes/)，也可以在配合[查询参数](#use-query-parameters)时使用 `$1`、`$2`、`$3` 这样的占位符。

#### Execute SQL 选项 <a id="execute-sql-options"></a>

* **Connection Timeout**：连接数据库时的等待秒数。默认 30。未添加此选项时，节点使用凭据的 **Connect Timeout**。参见[节点连接的等待时长](#how-long-the-node-waits-to-connect)。
* **Connections Limit**：到数据库的最大连接数。默认 10。
* **Output Decimals as Numbers**：是否把 `DECIMAL` 列以数字而不是字符串形式输出。默认关闭。参见[小数以字符串形式返回](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/common-issues/#decimal-numbers-returned-as-strings)。
* **Output Large-Format Numbers As**：`BIGINT` 值的返回方式。未添加此选项时，节点按 **Numbers** 行为处理。`DECIMAL` 列有自己的选项 **Output Decimals as Numbers**，此选项不影响它们。
  * **Text**：把每个 `BIGINT` 以字符串返回。添加该选项时 n8n 默认选择此项。
  * **Numbers**：当 JavaScript 能完整承载该值时把 `BIGINT` 以数字返回。更大的值会以字符串返回，因此类型可能逐行不同。
* **Output Query Execution Details**：是否为每条语句输出一个条目，语句放在 `sql` 中、结果放在 `data` 中。关闭时，`SELECT` 为每行返回一个条目，其他语句返回 `success: true`。默认关闭。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：所有输入条目共用一个查询。这是默认值。
  * **Independent**：每个输入条目一个查询。
  * **Transaction**：所有查询放在一个事务中。任一查询失败，节点会回滚所有更改。会更改 schema 的语句（如 `CREATE`、`ALTER`、`DROP` 或 `TRUNCATE`）是例外：MySQL 会在[执行时立即提交](https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html)，回滚无法撤销。
* **Query Parameters**：用作[查询参数](#use-query-parameters)的值列表，以逗号分隔。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。默认关闭。对从电子表格软件导出的数据很有用。

### Insert <a id="insert"></a>

此操作用于向表中插入行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
* **Operation**：选择 **Insert**。
* **Database**：包含该表的数据库。选择 **From List** 从下拉列表中选择数据库，或选择 **Name** 手动输入数据库名称。默认为空。留空则使用凭据中的数据库。设置后，**Table** 的 **From List** 选项和列列表会显示该数据库中的表和列。参见[使用另一个 MySQL 数据库中的表](#使用另一个-mysql-数据库中的表)。
* **Table**：选择要操作的表。选择 **From List** 从下拉列表中选择表，或选择 **Name** 手动输入表名。
* **Data Mode**：如何把传入数据映射到表列：
  * **Auto-Map Input Data to Columns**：当传入字段的名称与列名一致时使用。这是默认值。
  * **Map Each Column Manually**：自行设置每列的值。
* **Values to Send**：要插入的 **Column** 与 **Value** 组合。在 **Data Mode** 为 **Map Each Column Manually** 时可用。

#### Insert 选项 <a id="insert-options"></a>

* **Connection Timeout**：连接数据库时的等待秒数。默认 30。未添加此选项时，节点使用凭据的 **Connect Timeout**。参见[节点连接的等待时长](#how-long-the-node-waits-to-connect)。
* **Connections Limit**：到数据库的最大连接数。默认 10。
* **Load Rows With LOAD DATA**：是否用一条 `LOAD DATA LOCAL INFILE` 语句发送所有行，行数很多时速度更快。默认关闭。服务器必须把 `local_infile` 设为 `ON`。开启后，节点会隐藏 **Query Batching**、**Priority** 和 **Output Query Execution Details**，并为所有行输出一个条目。**Load Rows With LOAD DATA** 自 n8n 3.6.0、节点版本 2.5 及以上可用。参见[用 LOAD DATA 批量插入行](#用-load-data-批量插入行)。
* **Output Query Execution Details**：是否为每条语句输出所执行查询的详情，而不是成功确认信息。默认关闭。
* **Priority**：INSERT 语句的优先级。未添加此选项时，节点不发送优先级关键字。MySQL 只在会锁定整表的存储引擎（如 MyISAM）上遵循此设置。在默认引擎 InnoDB 上，两个选项都不起作用。
  * **Low Priority**：推迟插入，直到没有其他客户端读取该表。添加该选项时 n8n 默认选择此项。
  * **High Priority**：覆盖服务器的 `--low-priority-updates` 选项，并阻止服务器使用并发插入。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：所有输入条目共用一个查询。这是默认值。
  * **Independent**：每个输入条目一个查询。
  * **Transaction**：所有查询放在一个事务中。任一查询失败，节点会回滚所有更改。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。默认关闭。
* **Skip on Conflict**：当某行与现有主键或唯一索引重复时，是否跳过该行而不是抛出错误。默认关闭。节点会发送 `INSERT IGNORE`，因此 MySQL 还会把其他一些错误转为警告并存储调整后的值，例如被截断的字符串。参见 MySQL 的 [IGNORE 文档](https://dev.mysql.com/doc/refman/8.4/en/sql-mode.html#ignore-effect-on-execution)。开启 **Load Rows With LOAD DATA** 时，此选项还决定 MySQL 拒绝部分行时节点是否保留有效行。参见 [LOAD DATA 如何处理被拒绝的行](#load-data-如何处理被拒绝的行)。

### Insert or Update <a id="insert-or-update"></a>

此操作用于插入一行，或在已存在时更新它。

节点会发送 `INSERT ... ON DUPLICATE KEY UPDATE` 语句。MySQL 会把新行与表的主键和唯一索引比对：匹配到其中某个键则更新该行，没有匹配则插入新行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
* **Operation**：选择 **Insert or Update**。
* **Database**：包含该表的数据库。选择 **From List** 从下拉列表中选择数据库，或选择 **Name** 手动输入数据库名称。默认为空。留空则使用凭据中的数据库。设置后，**Table** 的 **From List** 选项和列列表会显示该数据库中的表和列。参见[使用另一个 MySQL 数据库中的表](#使用另一个-mysql-数据库中的表)。
* **Table**：选择要操作的表。选择 **From List** 从下拉列表中选择表，或选择 **Name** 手动输入表名。
* **Columns**：要写入的值以及标识行的列。**Columns** 自 n8n 3.6.0、节点版本 2.7 及以上可用。参见[为 Update 和 Insert or Update 映射列](#为-update-和-insert-or-update-映射列)。
  * **Mapping Column Mode**：如何把传入数据映射到表列。**Map Each Column Manually** 是默认值。**Map Automatically** 会发送输入条目的字段，因此字段名必须与列名一致。
  * **Column to match on**：标识行的列。只能选择单独建有主键或唯一索引的列。
  * **Values to Send**：每列的值。在 **Mapping Column Mode** 为 **Map Each Column Manually** 时可用。
* **Data Mode**：如何把传入数据映射到表列。**Data Mode** 在节点版本 2.6 及更早版本中可用。
  * **Auto-Map Input Data to Columns**：当传入字段的名称与列名一致时使用。这是默认值。
  * **Map Each Column Below**：自行设置每列的值。
* **Column to Match On**：标识行的列。节点不会把该列放进语句的更新部分，因此更新永远不会改动它。请给该列设置主键或唯一索引，因为 MySQL 用这些键来查找行。**Column to Match On** 在节点版本 2.6 及更早版本中可用。
* **Value of Column to Match On**：在 **Column to Match On** 中查找的值。**Value of Column to Match On** 在节点版本 2.6 及更早版本中可用，且需 **Data Mode** 为 **Map Each Column Below**。
* **Values to Send**：要写入的 **Column** 与 **Value** 组合。**Values to Send** 在节点版本 2.6 及更早版本中可用，且需 **Data Mode** 为 **Map Each Column Below**。

#### Insert or Update 选项 <a id="insert-or-update-options"></a>

* **Connection Timeout**：连接数据库时的等待秒数。默认 30。未添加此选项时，节点使用凭据的 **Connect Timeout**。参见[节点连接的等待时长](#how-long-the-node-waits-to-connect)。
* **Connections Limit**：到数据库的最大连接数。默认 10。
* **Output Query Execution Details**：是否为每条语句输出所执行查询的详情，而不是成功确认信息。默认关闭。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：所有输入条目共用一个查询。这是默认值。
  * **Independent**：每个输入条目一个查询。
  * **Transaction**：所有查询放在一个事务中。任一查询失败，节点会回滚所有更改。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。默认关闭。

### Select <a id="select"></a>

此操作用于从表中选取行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
* **Operation**：选择 **Select**。
* **Database**：包含该表的数据库。选择 **From List** 从下拉列表中选择数据库，或选择 **Name** 手动输入数据库名称。默认为空。留空则使用凭据中的数据库。设置后，**Table** 的 **From List** 选项和列列表会显示该数据库中的表和列。参见[使用另一个 MySQL 数据库中的表](#使用另一个-mysql-数据库中的表)。
* **Table**：选择要操作的表。选择 **From List** 从下拉列表中选择表，或选择 **Name** 手动输入表名。
* **Return All**：是返回所有匹配的行，还是最多返回 **Limit** 条。默认关闭。
* **Limit**：最多返回的行数。默认 50。在 **Return All** 关闭时可用。
* **Start After**：一次一页地读取大表。在 **Return All** 关闭时可用。参见[用 Start After 逐页读取 MySQL 表](#用-start-after-逐页读取-mysql-表)。
* **Select Rows**：设置筛选行的条件。每个条件包含 **Column**、**Operator** 和 **Value**。未设置条件时，节点会选取所有行。
* **Combine Conditions**：**Select Rows** 中条件的组合方式。**AND** 要求所有条件都为真；**OR** 要求至少一个条件为真。
* **Sort**：选择所选行的排序方式。每条规则包含 **Column** 和 **Direction**。

#### 用 Start After 逐页读取 MySQL 表

:::note
**功能可用性**

MySQL 节点的 **Start After** 参数自 n8n 2.50.0 和 n8n 3.4.0 起可用。
:::

**Start After** 让 MySQL 节点的 **Select** 操作一次一页地读取大表。**Limit** 决定每页的大小。每次运行返回上一页最后一行之后的行。

逐页读取表：

1. 关闭 **Return All**，并把 **Limit** 设为每页想要的行数。
2. 选择 **Add Start After**。
3. 在 **Column** 中选择用于分页的列，例如主键。
4. **Value** 留空以获取第一页。
5. 要获取下一页，把 **Value** 设为上一页最后一行中 **Column** 的值。
6. 重复上述步骤，直到某一页返回的行数少于 **Limit**。

节点会为每个输入条目运行一次。在循环中，只把上一页的最后一行传给它，例如用一个保留最后一条的 **Limit** 节点。然后用 `{{ $json.id }}` 这样的表达式设置 **Value**。

**Select Rows** 中的条件对每一页都生效。

节点会在每页之前检查 **Column**，不满足时报出说明问题的错误并停止。**Column** 必须满足以下要求：

* 该列单独建有主键或唯一索引。多列上的唯一索引不算。
* 该列为 `NOT NULL`。
* 类型为 `TINYINT` 到 `BIGINT` 的整数类型、`DECIMAL`、`CHAR`、`VARCHAR` 或某种 `TEXT` 类型。节点会拒绝其他类型，例如日期和时间戳。
* 若是文本列，任何行都不能有空文本。空的 **Value** 表示第一页，因此以空文本结尾的页会从头再读一遍表。
* 如果你设置了 **Output Columns** 选项，该列必须包含在内。

`DECIMAL` 列请保持 **Output Decimals as Numbers** 关闭。值大于 9007199254740991 或小于 -9007199254740991 的 `BIGINT` 列，请保持 **Output Large-Format Numbers As** 为 **Text**。

**Start After** 决定页的排序顺序：

* 没有 **Sort** 规则时，节点按 **Column** 升序排序。
* 如果添加了 **Sort** 规则，**Column** 必须是第一条规则。
* 要先取最大值，把 **Column** 按降序排序。此时每页返回 **Value** 之前的行。

在更早的 n8n 版本中，**Select** 没有 **Start After** 参数，也没有偏移量。要在那里分页读取大表，可添加一条 **Select Rows** 条件，例如 `id` **Greater Than** 上次读取的最后一个 ID，并在同一列上添加一条 **Direction** 为升序的 **Sort** 规则。每次运行后更新最后一个 ID。这只适用于数字列。其他列请使用 **Execute SQL** 自行编写查询。

#### Select 选项 <a id="select-options"></a>

* **Connection Timeout**：连接数据库时的等待秒数。默认 30。未添加此选项时，节点使用凭据的 **Connect Timeout**。参见[节点连接的等待时长](#how-long-the-node-waits-to-connect)。
* **Connections Limit**：到数据库的最大连接数。默认 10。
* **Output Columns**：选择要返回的列。可以从列表中选择（列表以代表所有列的 `*` 开头），也可以用[表达式](/build/work-with-data/expressions-versus-data-nodes/)指定 ID。未添加此选项时，节点返回所有列。添加此选项但未选任何列时，节点会发出不完整的查询，MySQL 会报语法错误。
* **Output Decimals as Numbers**：是否把 `DECIMAL` 列以数字而不是字符串形式输出。默认关闭。参见[小数以字符串形式返回](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/common-issues/#decimal-numbers-returned-as-strings)。
* **Output Large-Format Numbers As**：`BIGINT` 值的返回方式。未添加此选项时，节点按 **Numbers** 行为处理。`DECIMAL` 列有自己的选项 **Output Decimals as Numbers**，此选项不影响它们。
  * **Text**：把每个 `BIGINT` 以字符串返回。添加该选项时 n8n 默认选择此项。
  * **Numbers**：当 JavaScript 能完整承载该值时把 `BIGINT` 以数字返回。更大的值会以字符串返回，因此类型可能逐行不同。
* **Output Query Execution Details**：是否为每个查询输出一个条目（语句放在 `sql` 中、行放在 `data` 中），而不是为每行输出一个条目。默认关闭。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：所有输入条目共用一个查询。这是默认值。
  * **Independent**：每个输入条目一个查询。
  * **Transaction**：所有查询放在一个事务中。任一查询失败，节点会回滚所有更改。
* **Select Distinct**：是否从结果中去重。默认关闭。

### Update <a id="update"></a>

此操作用于更新表中的行。

输入以下参数：

* **Credential to connect with**：创建或选择一个已有的 [MySQL 凭据](/integrations/builtin/credentials/mysql/)。
* **Operation**：选择 **Update**。
* **Database**：包含该表的数据库。选择 **From List** 从下拉列表中选择数据库，或选择 **Name** 手动输入数据库名称。默认为空。留空则使用凭据中的数据库。设置后，**Table** 的 **From List** 选项和列列表会显示该数据库中的表和列。参见[使用另一个 MySQL 数据库中的表](#使用另一个-mysql-数据库中的表)。
* **Table**：选择要操作的表。选择 **From List** 从下拉列表中选择表，或选择 **Name** 手动输入表名。
* **Columns**：要写入的值以及用于筛选要更新行的列。**Columns** 自 n8n 3.6.0、节点版本 2.7 及以上可用。参见[为 Update 和 Insert or Update 映射列](#为-update-和-insert-or-update-映射列)。
  * **Mapping Column Mode**：如何把传入数据映射到表列。**Map Each Column Manually** 是默认值。**Map Automatically** 会发送输入条目的字段，因此字段名必须与列名一致。
  * **Column to match on**：用于筛选要更新行的列。可以选择任意列。节点会把它写入 `WHERE` 子句，并且永远不会改动它。
  * **Values to Update**：每列的值。在 **Mapping Column Mode** 为 **Map Each Column Manually** 时可用。
* **Data Mode**：如何把传入数据映射到表列。**Data Mode** 在节点版本 2.6 及更早版本中可用。
  * **Auto-Map Input Data to Columns**：当传入字段的名称与列名一致时使用。这是默认值。
  * **Map Each Column Below**：自行设置每列的值。
* **Column to Match On**：用于筛选要更新行的列。节点会把它写入 `WHERE` 子句，并排除在 `SET` 子句之外，因此更新永远不会改动它。**Column to Match On** 在节点版本 2.6 及更早版本中可用。
* **Value of Column to Match On**：在 **Column to Match On** 中查找的值。**Value of Column to Match On** 在节点版本 2.6 及更早版本中可用，且需 **Data Mode** 为 **Map Each Column Below**。
* **Values to Send**：要写入的 **Column** 与 **Value** 组合。**Values to Send** 在节点版本 2.6 及更早版本中可用，且需 **Data Mode** 为 **Map Each Column Below**。

#### Update 选项 <a id="update-options"></a>

* **Connection Timeout**：连接数据库时的等待秒数。默认 30。未添加此选项时，节点使用凭据的 **Connect Timeout**。参见[节点连接的等待时长](#how-long-the-node-waits-to-connect)。
* **Connections Limit**：到数据库的最大连接数。默认 10。
* **Output Query Execution Details**：是否为每条语句输出所执行查询的详情，而不是成功确认信息。默认关闭。
* **Query Batching**：向数据库发送查询的方式：
  * **Single Query**：所有输入条目共用一个查询。这是默认值。
  * **Independent**：每个输入条目一个查询。
  * **Transaction**：所有查询放在一个事务中。任一查询失败，节点会回滚所有更改。
* **Replace Empty Strings with NULL**：是否把输入中的空字符串替换为 NULL。默认关闭。

## 使用另一个 MySQL 数据库中的表

:::note
**功能可用性**

MySQL 节点的 **Database** 参数自 n8n 3.5.0、节点版本 2 及以上可用。任何 n8n 2.x 版本都不包含它。
:::

MySQL 节点的 **Delete**、**Insert**、**Insert or Update**、**Select** 和 **Update** 操作都有一个 **Database** 参数，用于在凭据连接的服务器上设置包含该表的数据库。**Database** 默认为空，此时节点使用凭据中指定的数据库。**Execute SQL** 没有 **Database** 参数。

要使用另一个数据库中的表：

1. 在 **Database** 中选择 **From List** 并选择数据库，或选择 **Name** 并输入数据库名称。列表显示凭据中的用户可以看到的数据库。
2. 在 **Table** 中选择表。**From List** 显示你所设数据库中的表。使用 **Name** 时，输入不带数据库名前缀的表名。
3. 设置列。列列表会显示该表的列。

凭据中的用户需要拥有该数据库的权限。另一台服务器需要另一个凭据。

可以用表达式设置 **Database**，例如 `{{ $json.database }}`。节点会为每个条目解析它。

无法构建表名时，节点会以下列错误之一停止：

| 错误                                                        | 原因                                                                                                                                                                                                                                                        | 解决方法                                                                                                                                                                                                          |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `The Table value already contains a database name`          | **Database** 已有值，且 **Table** 填了 `other_database.table_name` 这样的限定名。                                                                                                                                                               | 从 **Table** 中去掉数据库名，或清空 **Database**。                                                                                                                                                   |
| `The Database value did not resolve to a name`              | **Database** 中的表达式解析为空值。                                                                                                                                                                                                   | 确保表达式返回非空字符串。                                                                                                                                                              |
| `The Table value did not resolve to a name`                 | **Database** 已有值，且 **Table** 解析为空值。                                                                                                                                                                                          | 确保 **Table** 返回非空字符串。                                                                                                                                                                   |
| `The Database or Table value is not the same for all items` | 在 **Insert** 操作中，**Database** 使用了表达式，而各条目的数据库或表不同。这发生在 **Query Batching** 为 **Single Query** 或 **Load Rows With LOAD DATA** 开启时——两者都把所有条目插入同一张表。 | 把 **Options** > **Query Batching** 设为 **Independent** 或 **Transaction**，让每个条目插入自己的表。如果 **Load Rows With LOAD DATA** 开启，请先关闭它，因为它会隐藏 **Query Batching**。 |

## 用 LOAD DATA 批量插入行

:::note
**功能可用性**

**MySQL** 节点的 **Load Rows With LOAD DATA** 选项自 n8n 3.6.0、节点版本 2.5 及以上可用。任何 n8n 2.x 版本都不包含它。
:::

在 **Insert** 操作的选项中开启 **Load Rows With LOAD DATA**，即可用一条 `LOAD DATA LOCAL INFILE` 语句把所有输入条目发送给 MySQL，而不是用 `INSERT` 语句。行数很多时更快。默认关闭。**Data Mode**、**Replace Empty Strings with NULL** 和 **Skip on Conflict** 仍然生效。

该选项会隐藏 **Query Batching**、**Priority** 和 **Output Query Execution Details**。节点忽略它们的值，用一条语句把所有条目加载到一张表中。

MySQL 服务器必须把 `local_infile` 变量设为 `ON`。如果是 `OFF`，节点会以下面的错误停止：

```
The MySQL server does not allow LOAD DATA LOCAL (local_infile is OFF)
```

要检查该设置，可用 **Execute SQL** 操作运行 `SHOW GLOBAL VARIABLES LIKE 'local_infile';`。

要修复，请让数据库管理员把 `local_infile` 设为 `ON`，或关闭 **Load Rows With LOAD DATA**。在托管的 MySQL 服务上，请查阅服务商文档了解在哪里设置 `local_infile`，例如服务器参数或数据库标志。

### LOAD DATA 模式下 MySQL 节点的输出

开启 **Load Rows With LOAD DATA** 时，**MySQL** 节点为所有输入条目输出一个条目，而不是每行一个条目。该条目包含以下字段：

* `affectedRows`：MySQL 插入的行数。
* `warnings`：来自服务器的警告。每个警告包含 `Level`、`Code` 和 `Message`。节点会要求 MySQL 不返回 `Note` 级别的说明。

**MySQL** 节点之后的节点只为该条目运行一次，而不是每行一次。要为每个输入条目得到一个输出条目，请关闭 **Load Rows With LOAD DATA** 并把 **Query Batching** 设为 **Independent** 或 **Transaction**。默认的 **Single Query** 下，节点同样为所有行输出一个条目。**Independent** 或 **Transaction** 下，每个输出条目默认是对应输入条目的 `success: true` 确认，而不是行数据。

把 **On Error** 设为继续执行时，如果加载失败，节点会输出一个包含 `message` 和 `error` 的条目。如果错误与 **Database** 或 **Table** 值有关，例如 `The Database or Table value is not the same for all items`，该条目则改为包含 `message`、`item` 和 `itemIndex`，并且节点不会加载任何行。

### LOAD DATA 如何处理被拒绝的行

使用 `LOAD DATA LOCAL` 时，MySQL 遇到重复键和数据解析错误会继续执行：跳过与主键或唯一索引重复的行，并把不适合列类型的值转为警告。其他错误仍会终止加载。开启 **Load Rows With LOAD DATA** 时，**MySQL** 节点会在事务中运行加载并检查结果。后续行为取决于 **Skip on Conflict**。

**Skip on Conflict** 关闭时，只要 MySQL 跳过了某行或报告了警告或错误，节点就会回滚加载，然后以下面的错误停止：

```
LOAD DATA rejected rows: <inserted> of <sent> inserted, <count> warnings
```

`<inserted>` 是回滚前 MySQL 已加载的行数，`<sent>` 是输入条目数，`<count>` 是服务器警告数。错误详情最多列出五条警告。

InnoDB 表不会保留任何行。无法回滚加载的表（如 MyISAM 表）会保留出错前已加载的行。请修复数据，或开启 **Skip on Conflict**。

**Skip on Conflict** 开启时，节点发送 `LOAD DATA ... IGNORE`。MySQL 会跳过被拒绝的行，并在值不适合列类型时存储调整后的值（与 `INSERT IGNORE` 一致）。节点提交有效行，并把服务器警告列在 `warnings` 中。

如果 MySQL 因错误终止加载，例如列不存在或连接中断，节点会回滚加载并以该错误停止。无论 **Skip on Conflict** 如何设置都会如此。MyISAM 表会保留出错前已加载的行。

MySQL 的说明（note）不会终止加载，例如 MySQL 为适应 `DECIMAL` 列而舍入某个值时。

### LOAD DATA 的其他错误与差异

开启 **Load Rows With LOAD DATA** 时，如果没有任何输入条目带列值，**MySQL** 节点会以下面的错误停止：

```
Load Rows With LOAD DATA needs at least one column value
```

在 **Auto-Map Input Data to Columns** 模式下，这意味着输入条目没有任何字段。在 **Map Each Column Manually** 模式下，请至少给 **Values to Send** 添加一列。

有些值写入表的方式与 `INSERT` 不同：

* 对象或数组会以 JSON 文本写入。
* 在 `BIT` 列中，文本 `1` 存储为数字 1，而 `INSERT` 存储字符 `1` 的编码。非整数值（如 `1.5`）会产生警告，因此在 **Skip on Conflict** 关闭时加载会终止。

每次加载前，节点会用预处理语句读取表的列。不支持预处理语句的服务器或代理无法使用 **Load Rows With LOAD DATA**。

## 为 Update 和 Insert or Update 映射列

:::note
**功能可用性**

**MySQL** 节点的 **Columns** 资源映射器自 n8n 3.6.0、节点版本 2.7 及以上可用。任何 n8n 2.x 版本都不包含它。
:::

**MySQL** 节点的 **Update** 和 **Insert or Update** 操作从 **Columns** 参数获取要写入的值和匹配列。新建的 **MySQL** 节点使用节点版本 2.7。节点版本 2.6 及更早的工作流继续保留 **Data Mode**、**Column to Match On**、**Value of Column to Match On** 和 **Values to Send**，并照旧运行。

已有的 **MySQL** 节点会保持其节点版本。要在现有工作流中使用 **Columns**，请添加一个新的 **MySQL** 节点替换旧节点并重新配置。参见[节点版本](/integrations/builtin/node-versions/)。

设置列的步骤：

1. 在 **Columns** 中选择 **Mapping Column Mode**：
   * **Map Each Column Manually**：自行设置每列的值。这是默认值。
   * **Map Automatically**：节点发送输入条目的字段，因此字段名必须与列名一致。不一致时，可在 **MySQL** 节点前用一个 [**Edit Fields (Set)** 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)重命名字段。
2. 在 **Column to match on** 中选择一列。如果表的主键是单列，n8n 会自动为你选中它。
3. 在 **Map Each Column Manually** 模式下，在 **Values to Update**（**Update**）或 **Values to Send**（**Insert or Update**）中输入值。

匹配列遵循以下规则：

* 只能选择一列。
* **Update** 可以匹配任意列。节点会把它写入 `WHERE` 子句，并且永远不会改动它。
* **Insert or Update** 只能匹配单独建有主键或唯一索引的列。MySQL 用整个索引查找现有行，因此多列唯一索引中的单列不在列表中。
* 要匹配多列，请使用 **Execute SQL** 操作。参见[按复合键更新行](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/common-issues/#update-rows-by-composite-key)。

**Columns** 把每列显示为文本字段。节点会按你输入的原样发送每个值，由 MySQL 转换为列类型，与节点版本 2.6 相同。如果某个字段从不填写，或把该列从列表中移除，节点就不会把该列放进语句。**Update** 会保留该列的当前值。**Insert or Update** 对已有行保留当前值，新行则取该列的默认值。

填写后又清空的字段会保留空字符串，节点会把空字符串写入该列。对数字列，MySQL 会存储 `0` 或报错停止，取决于 SQL 模式。要保留列的当前值，请把该列从列表中移除，而不是清空字段。再次打开节点时，n8n 可能会删除已清空的值，因此如果想特意写入空字符串，请在字段中输入表达式 `{{ "" }}`。

节点会为每个输入条目检查 **Columns**，并以下列错误之一停止：

| 错误                                               | 原因                                                                                                                                                                                                                                                                                                             | 解决方法                                                                                                                                             |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Select a column to match on`                      | **Columns** 中没有匹配列。                                                                                                                                                                                                                                                                            | 在 **Column to match on** 中选择一列。                                                                                                       |
| `Select only one column to match on`               | **Columns** 中有多个匹配列。编辑器只提供一列，因此在导入或以 JSON 编辑的工作流中可能出现此情况。                                                                                                                                                                        | 只保留一个匹配列。要匹配多列，请使用 **Execute SQL**。                                                                   |
| `The column to match on, "<column>", has no value` | 匹配列在该条目上没有值：值缺失、为 `null`，或是空文本或只含空格的文本。`<column>` 是你匹配列的名称。节点停止执行是因为 MySQL 会把空文本转成数字列的 `0`，否则节点会改到该列为 `0` 的行。 | **Map Automatically** 模式下，把该字段加入输入条目；**Map Each Column Manually** 模式下，在 **Columns** 中为该列设置值。 |
| `There are no columns to update`                   | 该条目除匹配列之外没有任何其他列。                                                                                                                                                                                                                                                         | 至少给另一列设置一个值。                                                                                                          |

把 **On Error** 设为继续执行时，节点会为失败的条目输出一个包含 `message`、`item` 和 `itemIndex` 的条目，并继续运行其他条目。

## 节点连接的等待时长 <a id="how-long-the-node-waits-to-connect"></a>

:::note
**功能可用性**

**MySQL** 节点自 n8n 2.50.0 和 n8n 3.4.0 起、在节点版本 2 及以上应用 **Connection Timeout** 选项和凭据的 **Connect Timeout** 字段。在 n8n 2.50.0 之前以及 n8n 3.0.x 到 3.3.x 中，这些节点版本会忽略这两个设置，MySQL 驱动会等待 10 秒。

节点会忽略你在升级前添加的 **Connection Timeout**。请以秒为单位重新添加该选项。
:::

有两个设置控制节点连接时的等待时长，节点采用它找到的第一个：

1. 节点上的 **Connection Timeout** 选项，单位为秒。
2. [MySQL 凭据](/integrations/builtin/credentials/mysql/)的 **Connect Timeout** 字段，单位为毫秒。默认 10000，因此在添加节点选项之前生效的是它。

两者都清空时，MySQL 驱动等待 10 秒。

节点版本 1 没有 **Connection Timeout** 选项，只从凭据读取 **Connect Timeout**。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 n8n-nodes-base.mysql 节点的集成模板](https://n8n.io/integrations/mysql)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [MySQL 的 Connectors and APIs 文档](https://dev.mysql.com/doc/index-connectors.html)。

编写 SQL 查询的更多信息，参见 MySQL 的 [SELECT 语句文档](https://dev.mysql.com/doc/refman/8.4/en/select.html)。

## 使用查询参数 <a id="use-query-parameters"></a>

创建在 MySQL 数据库上运行的查询时，可以用 **Options** 区域的 **Query Parameters** 字段把数据装入查询。n8n 会对查询参数中的数据做净化处理，防止 SQL 注入。

例如，你想按电子邮件地址查找一个人。给定以下输入数据：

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

可以这样写查询：

```sql
SELECT * FROM $1:name WHERE email = $2;
```

然后在 **Query Parameters** 中提供要使用的字段值，可以是固定值或表达式。本例使用表达式，让节点能依次从每个输入条目中取出电子邮件地址：

```js
// users is an example table name
users, {{ $json.email }} 
```

## 常见问题 <a id="common-issues"></a>

常见错误或问题及对应的解决步骤，参见[常见问题](/integrations/builtin/app-nodes/n8n-nodes-base-mysql/common-issues/)。
