---
title: "常见问题"
---


n8n（自动化工作流平台）中 Postgres 节点常见问题与疑问的文档。包含问题的详细说明和建议的解决方案。

以下是 [Postgres 节点](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/)的一些常见错误和问题，以及解决或排查它们的步骤。

## 用参数动态填充 SQL `IN` 分组 <a id="dynamically-populate-sql-in-groups-with-parameters"></a>

在 Postgres 中，你可以使用 SQL [`IN` 比较结构](https://www.postgresql.org/docs/current/functions-comparisons.html#FUNCTIONS-COMPARISONS-IN-SCALAR)在多组值之间进行比较：

```sql
SELECT color, shirt_size FROM shirts WHERE shirt_size IN ('small', 'medium', 'large');
```

你可以在查询中使用 n8n [表达式](/build/work-with-data/expressions-versus-data-nodes/)来动态填充 `IN` 分组中的值，但再配合[查询参数](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/#use-query-parameters)一起使用，可以自动净化输入，提供额外保护。

要用查询参数构造 `IN` 分组查询：

1. 将 **Operation** 设为 **Execute Query**。
2. 在 **Options** 中选择 **Query Parameters**。
3. 使用表达式从输入数据中选择一个数组，例如 `{{ $json.input_shirt_sizes }}`。
4. 在 **Query** 参数中编写查询，让 `IN` 结构带上一对空括号。例如：

   ```sql
   SELECT color, shirt_size FROM shirts WHERE shirt_size IN ();
   ```
5. 在 `IN` 的括号内，使用表达式根据查询参数数组中的条目数量，动态创建基于索引的占位符（如 `$1`、`$2`、`$3`）。由于占位符变量从 1 开始编号，你需要把每个数组索引加 1：

   ```sql
   SELECT color, shirt_size FROM shirts WHERE shirt_size IN ({{ $json.input_shirt_sizes.map((i, pos) => "$" + (pos+1)).join(', ') }});
   ```

通过这种技巧，n8n 会根据数组中的条目数量，自动为 `IN` 值创建数量正确的[预编译语句占位符](https://www.postgresql.org/docs/current/sql-prepare.html)。

## 处理时间戳和时区 <a id="working-with-timestamps-and-time-zones"></a>

为了避免 n8n 和 Postgres 解析时间戳和时区数据时产生混乱，请遵循以下通用建议：

* **存储和传递日期时使用 UTC**：使用 UTC 可以避免在不同表示形式和系统之间转换日期时，因时区转换产生混淆。
* **设置执行时区**：通过[环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/set-the-timezone/)（自托管）或[设置](/deploy/use-n8n-cloud/configure-cloud/set-your-timezone/)（n8n Cloud）设置 n8n 的全局时区。你还可以在[工作流设置](/build/manage-workflows/configure-workflow-settings/)中为单个工作流设置时区。
* **使用 ISO 8601 格式**：[ISO 8601 格式](https://en.wikipedia.org/wiki/ISO_8601)把日、月、年、时、分、秒编码为标准化字符串。n8n 以字符串形式在节点之间传递日期，并使用 [Luxon](/build/work-with-data/handle-special-data-types/work-with-dates-and-times/) 解析日期。如果需要显式转换为 ISO 8601，可以使用 [Date & Time 节点](/integrations/builtin/core-nodes/n8n-nodes-base-datetime/)，并把自定义格式设置为字符串 `yyyy-MM-dd'T'HH:mm:ss`。

## 节点如何返回日期和时间戳列 <a id="outputting-date-columns-as-date-strings-instead-of-iso-datetime-strings"></a>

n8n 使用 [`pg` 包](https://www.npmjs.com/package/pg)与 Postgres 集成，这会影响 n8n 处理 date、timestamp 及相关类型的方式。实际返回结果取决于节点版本：

| 列类型 | 节点版本 2.9 及更高 | 节点版本 2.7–2.8 | 节点版本 2.1–2.6 |
| ----------------------------- | ---------------------------- | -------------------------------------------- | ------------------------------------------------ |
| `DATE`                        | `2025-12-25`                 | `2025-12-25`                                 | 一个日期时间字符串，已按宿主机时区偏移 |
| `timestamp without time zone` | `2025-12-25T14:30:00.123456` | 一个 UTC 时间点，已按宿主机时区偏移 | 一个 UTC 时间点，已按宿主机时区偏移     |
| `timestamp with time zone`    | `2025-12-25T14:30:00.123Z`   | `2025-12-25T14:30:00.123Z`                   | `2025-12-25T14:30:00.123Z`                       |

在 2.1 之前的节点版本中，节点完全没有设置类型解析器，因此这三种类型都会以 JavaScript `Date` 对象而不是字符串的形式返回。JSON 输出看起来一样，但表达式读到的是一个对象。

`timestamp with time zone` 在所有版本（包括 2.9）上都只保留毫秒。

要查看当前节点版本，打开节点并选择 **Settings** 标签页。版本号显示在面板底部，例如 `Postgres node version 2.9 (Latest)`。

### 节点 2.9 之前的 timestamp without time zone

:::note
**功能可用性**

**Postgres** 节点版本 2.9 自 n8n 2.50.0 和 n8n 3.4.0 起可用。
:::

`timestamp without time zone` 列不存储时区偏移量。在节点版本 2.9 之前，n8n 仍会把它当作一个时间点（instant）来读取，这带来三个影响：

* 输出以 `Z` 结尾，表示该值是 UTC。但这一列本身并没有这样的含义。
* 转换使用 n8n 进程的时区，取自 `TZ` 环境变量；`TZ` 未设置时使用系统时区。宿主机时区不同的两个实例，对同一个存储值会产出不同的字符串。n8n 的时区设置和工作流时区都改变不了这一点。
* 输出只保留毫秒，因此存储微秒的列会丢失最后三位数字。

从节点版本 2.9 起，节点返回服务器发送的原始值，日期和时间之间有一个 `T`，且不带后缀。结果在所有实例上都一致，并保留完整精度。要获得版本 2.9，请新建一个 Postgres 节点。已有节点会保持现有行为。

新输出没有 `Z`，因此如果表达式或 **Code** 节点把它与 UTC 字符串比较、或按 UTC 解析，读到的时间会不同。替换已有节点之前，请先检查使用这一列的节点。

这适用于服务器使用默认 ISO `DateStyle` 的情况。在其他任何 `DateStyle` 下，节点 2.9 会原样返回服务器发送的值，不插入 `T`。

如果不能升级到 2.9，可以在查询时转换该列的类型：

```sql
SELECT ts_col::text AS ts_col_as_text FROM table_with_ts_col
```

这样得到的结果与节点 2.9 返回的值相同，只是用空格代替了 `T`。[`TO_CHAR` 函数](https://www.postgresql.org/docs/current/functions-formatting.html#FUNCTIONS-FORMATTING)可以替你插入 `T`，但它的 `US` 模式总是输出六位数字，所以 `14:30:00` 会变成 `14:30:00.000000`：

```sql
SELECT TO_CHAR(ts_col, 'YYYY-MM-DD"T"HH24:MI:SS.US') AS ts_col_as_text FROM table_with_ts_col
```

:::note
**CrateDB、QuestDB 和 TimescaleDB 节点**

这三个节点共享 Postgres 的日期处理逻辑。从节点版本 1.1 起，它们把 `DATE` 返回为 `YYYY-MM-DD`。

**TimescaleDB** 从节点版本 1.3 起（n8n 2.50.0 和 n8n 3.4.0 起可用）会把 `timestamp without time zone` 作为存储值返回。在 1.1 和 1.2 上，它返回 UTC 时间点，与 Postgres 节点版本 2.7 和 2.8 一样。

CrateDB 和 QuestDB 在所有版本上都保留旧的读取方式。两个引擎都以 UTC 发送该值，但节点会按 n8n 宿主机的时区读取，再给结果标注 `Z`，因此只有宿主机运行在 UTC 时，这个时间点才是正确的。QuestDB 还会发送微秒，读取时会截断为毫秒。

要在 QuestDB 上（或 1.3 以下的 TimescaleDB 上）拿到存储值，可以在查询时用 `SELECT ts_col::text AS ts_col_as_text FROM table_with_ts_col` 转换该列的类型。在 QuestDB 上这会保留全部六位小数位。

CrateDB 需要不同的查询。它把时间戳保存为纪元毫秒数，转换成文本会得到这个数字，比如 `1773453566535`。请改用 `TO_CHAR`，它总是按 UTC 格式化：

```sql
SELECT TO_CHAR(ts_col, 'YYYY-MM-DD HH24:MI:SS.MS') AS ts_col_as_text FROM table_with_ts_col
```

:::

### 节点 2.7 之前的 DATE 列

在节点版本 2.7 之前，`pg` 包会把 `DATE` 返回为 n8n 进程时区中当天零点的 JavaScript `Date`，在输出中显示为 [ISO 8601 日期时间字符串](https://en.wikipedia.org/wiki/ISO_8601#Combined_date_and_time_representations)。这个零点对应的时间点取决于宿主机时区。在 UTC+1 的实例上，日期 `2025-12-25` 会产出 `2025-12-24T23:00:00.000Z`，比存储的日期早一天。在 UTC-5 的实例上则产出 `2025-12-25T05:00:00.000Z`。从节点版本 2.7 起，节点按 `YYYY-MM-DD` 值返回 `DATE`，你不再需要变通办法。

在更早的节点版本上，使用 [Postgres `TO_CHAR` 函数](https://www.postgresql.org/docs/current/functions-formatting.html#FUNCTIONS-FORMATTING)在查询时把日期格式化成期望的格式：

```sql
SELECT TO_CHAR(date_col, 'YYYY-MM-DD') AS date_col_as_date FROM table_with_date_col
```

这会把日期生成为不带时间和时区部分的字符串。继续前面的例子，经过这样的转换，日期 `2025-12-25` 会产出字符串 `2025-12-25`。更多信息参见 [`pg` 包关于日期的文档](https://node-postgres.com/features/types#date--timestamp--timestamptz)。

## Data Mode 或 Define Below 错误

[**Insert or Update**](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/#insert-or-update) 和 [**Update**](/integrations/builtin/app-nodes/n8n-nodes-base-postgres/#update) 操作可能报以下错误：

* `Column to match on not found in input item. Add a column to match on or set the 'Data Mode' to 'Define Below' to define the value to match on.`（**Insert or Update**，以及节点版本 2 和 2.1 中启用 **Auto-Map Input Data to Columns** 的 **Update**）
* `Add values to update to the input item or set the 'Data Mode' to 'Define Below' to define the values to update.`（**Update**）
* `Add values to update or insert to the input item or set the 'Data Mode' to 'Define Below' to define the values to insert or update.`（**Insert or Update**）

这些报错信息用的是旧名称。在节点版本 2 和 2.1 中，**Mapping Column Mode** 的名称是 **Data Mode**，而 "Define Below" 指的是 **Map Each Column Manually** 选项。

要修复这些错误，请为节点提供每个匹配列的值，以及至少一个其他列的值。值来自哪里取决于 **Mapping Column Mode**（节点版本 2 和 2.1 中为 **Data Mode**）：

* **Map Automatically**（节点版本 2 和 2.1 中为 **Auto-Map Input Data to Columns**）：n8n 从传入条目中读取值，因此条目中需要包含与匹配列同名、以及至少一个其他列同名的字段。如有需要，可以在 Postgres 节点前加一个 [Edit Fields (Set) 节点](/integrations/builtin/core-nodes/n8n-nodes-base-set/)来重命名字段。
* **Map Each Column Manually**：n8n 使用你在节点中设置的值。请为匹配列和至少一个其他列设置值。

对于 `Column to match on not found` 错误，n8n 还会把匹配列中的空值、`0` 或 `false` 视为缺失。
