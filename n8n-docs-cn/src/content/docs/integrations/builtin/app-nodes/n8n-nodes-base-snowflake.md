---
title: "Snowflake"
---


了解如何在 n8n 中使用 Snowflake 节点。参考技术文档，把 Snowflake 节点集成到你的工作流中。

用 Snowflake 节点自动化 Snowflake 中的工作，并把 Snowflake 与其他应用集成。n8n 内置支持丰富的 Snowflake 功能，包括执行 SQL 查询，以及向数据库插入行。

本页列出 Snowflake 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Snowflake 凭据](/integrations/builtin/credentials/snowflake/)。
:::

## 操作 <a id="operations"></a>

* Execute an SQL query.
* Insert rows in database.
* Update rows in database.

### 执行 SQL 查询 <a id="execute-an-sql-query"></a>

在 Snowflake 上执行 SQL 查询时，你可以使用参数化查询（parameterized query）将值安全地传入 SQL 语句。

#### 使用查询参数 <a id="use-query-parameters"></a>

使用 **Options** 部分中的 **Query Parameters** 字段把值绑定到你的查询。n8n 会对查询参数中的数据进行清理（sanitize），从而防止 SQL 注入。

在 SQL 查询中，使用占位符 `$1`、`$2`、`$3` 等标明参数值的插入位置。例如：

```sql
SELECT * FROM users WHERE email = $1 AND status = $2;
```

然后在 **Query Parameters** 中提供要绑定的值，可以是固定值，也可以是表达式。使用表达式从输入条目（item）中提取数据：

```js
{{ $json.email }}, {{ $json.status }}
```

每个参数值之间用逗号分隔。第一个值绑定到 `$1`，第二个绑定到 `$2`，依此类推。

:::caution
**安全建议**

当查询中包含任何外部或不可信输入时，请使用查询参数，而不要把 `{{ }}` 表达式直接拼接进查询字符串。这样能确保值得到妥善清理，从而防止 SQL 注入攻击。
:::

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Snowflake 节点的集成模板](https://n8n.io/integrations/snowflake)或[搜索全部模板](https://n8n.io/workflows/)
