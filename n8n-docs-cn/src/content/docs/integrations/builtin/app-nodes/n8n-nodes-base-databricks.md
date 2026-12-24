---
title: "Databricks"
---


了解如何在 n8n 中使用 Databricks 节点。参考技术文档，把 Databricks 节点集成到你的工作流中。

用 Databricks 节点自动化 Databricks 中的工作，并把 Databricks 与其他应用集成。n8n 内置支持丰富的 Databricks 功能，包括运行作业、执行 SQL 查询、管理 Unity Catalog 对象、查询 ML 模型服务端点，以及操作向量搜索索引。

本页列出 Databricks 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Databricks 凭据](/integrations/builtin/credentials/databricks/)。
:::

:::note
**此节点可用作 AI 工具**

此节点可用于增强 AI 智能体的能力。以这种方式使用时，许多参数可以自动设置，或根据 AI 提供的信息设置——更多信息参见 [AI 工具参数文档](/build/integrate-ai/ai-examples/use-ai-for-parameters/)。
:::

## 操作 <a id="operations"></a>

* Databricks SQL
  * Execute Query
* File
  * Create Directory
  * Delete Directory
  * Delete File
  * Download File
  * Get File Metadata
  * List Directory
  * Upload File
* Genie Agent
  * Create Conversation Message
  * Execute Message SQL Query
  * Get Conversation Message
  * Get Genie Agent
  * Get Query Results
  * Start Conversation
* Job
  * Get
  * Get Run
  * Get Run Output
  * Run
* Lakebase
  * Delete
  * Execute Function
  * Get Many
  * Insert
  * Insert or Update
  * Update
* Model Serving
  * Query Endpoint
* Unity Catalog
  * Create Catalog
  * Create Function
  * Create Volume
  * Delete Catalog
  * Delete Function
  * Delete Volume
  * Get Catalog
  * Get Function
  * Get Table
  * Get Volume
  * List Catalogs
  * List Functions
  * List Tables
  * List Volumes
  * Update Catalog
* Vector Search
  * Create Index
  * Get Index
  * List Indexes
  * Query Index

## Job 操作

使用 **Job** 资源启动现有作业（job）的一次运行，读取运行的状态和输出，并读取作业的定义。每个操作都会调用 Databricks Jobs API 2.2。

### 作业、运行与任务

Databricks 把作业与它的运行（run）分开，也把运行与它的任务（task）分开：

* **作业**（job）是定义：包含名称、任务、集群和调度。它有一个作业 ID。**Get** 和 **Run** 需要指定一个作业。
* **运行**（run）是作业的一次执行。它有自己的运行 ID，在 Databricks 中有一个运行页面。**Get Run** 和 **Get Run Output** 需要指定一个运行。**Run** 会返回它启动的那次运行的运行 ID。
* **任务**（task）是运行中的一个步骤。每个任务有一个 task key 和自己的任务运行 ID。**Get Run Output** 会读取一次运行中的每个任务，并为每个任务返回一个条目。

### 选择作业或运行

**Job** 字段（位于 **Get** 和 **Run** 上）与 **Run** 字段（位于 **Get Run** 和 **Get Run Output** 上）提供三种模式：

* **From list**：从工作区中选择一个作业，或从所有作业的近期运行中选择一次运行。输入文字可筛选。运行列表会显示运行名称（或 `Job <job-id>`）、尚未结束的运行的结果或当前状态、UTC 格式的开始时间，以及运行 ID。
* **By ID**：输入数字 ID。节点会拒绝任何不是整数的输入。
* **By URL**：粘贴 Databricks 页面的 URL。节点接受作业页面的 `https://<your-workspace>/jobs/<job-id>` 和运行页面的 `https://<your-workspace>/jobs/<job-id>/runs/<run-id>`，也接受两种页面的 hash 形式 `https://<your-workspace>/?o=<workspace-id>#job/<job-id>` 和 `https://<your-workspace>/?o=<workspace-id>#job/<job-id>/run/<run-id>`，带不带 `?o=<workspace-id>` 都可以。

### Get

**Get** 读取 **Job** 字段中作业的定义。它返回一个条目，内容是 Databricks 原样返回的作业，包括 `job_id`、`creator_user_name`、`run_as_user_name`、`created_time`、`settings`，以及作业带触发器时的 `trigger_state`。节点最多读取一个作业的 2,000 个任务、作业集群、环境或参数。超过这个数就会报错 `Job <job-id> has more settings entries than the node can read`。

### Get Run

**Get Run** 读取 **Run** 字段中的运行，返回 Databricks 的运行对象并附加五个字段：

| 字段                 | 值                                                                                                                                                                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run_state`         | 生命周期状态，例如 `RUNNING` 或 `TERMINATED`。                                                                                                                                                                                                                                    |
| `run_finished`      | 运行到达最终状态时为 `true`。                                                                                                                                                                                                                                                  |
| `run_result`        | 终止码，例如 `SUCCESS`、`SUCCESS_WITH_FAILURES`、`USER_CANCELED` 或 `RUN_EXECUTION_ERROR`。运行结束前为 `null`。完整列表参见 [Databricks API 参考](https://docs.databricks.com/api/workspace/jobs/getrun) 中的 `termination_details.code`。 |
| `run_succeeded`     | `run_result` 为 `SUCCESS` 时是 `true`，其他任何结果都是 `false`。运行结束前为 `null`。                                                                                                                                                                                             |
| `run_error_message` | 未成功的运行的终止消息，截断到 500 个字符。否则为 `null`。                                                                                                                                                                                                  |

在 [If](/integrations/builtin/core-nodes/n8n-nodes-base-if/) 节点中使用这些字段，无需读取嵌套的 `status` 对象就能按结果分支。

### Get Run Output

**Get Run Output** 读取一次运行中各任务产生的输出。把 **Run** 设为那次作业运行即可获取每个任务。如果给的是某个任务的运行 ID，则只返回该任务的一个条目。节点读取运行中的任务，获取每个任务的输出，并为每个任务返回一个条目：

| 字段                                                                                                                                                                   | 值                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run_id`                                                                                                                                                             | 你请求的运行。                                                                                                                                                                                                                                    |
| `job_id`                                                                                                                                                             | 该运行所属的作业。                                                                                                                                                                                                                               |
| `task_key`                                                                                                                                                           | 任务在作业定义中的 key。                                                                                                                                                                                                                |
| `task_run_id`                                                                                                                                                        | 该任务的运行 ID。                                                                                                                                                                                                                                  |
| `truncated`                                                                                                                                                          | Databricks 截断了 notebook 输出或日志时为 `true`。                                                                                                                                                                                               |
| `notebook_output`, `sql_output`, `dbt_output`, `run_job_output`, `clean_rooms_notebook_output`, `logs`, `logs_truncated`, `error`, `error_trace`, `info`, `metadata` | 任务的输出，按 Databricks 原样返回。出现哪些字段取决于任务类型。`notebook_output.result` 保存 notebook 通过 `dbutils.notebook.exit()` 返回的值。`error` 说明任务失败的原因，或输出不可用的原因。 |

没有任务的运行会为运行本身返回一个条目。当 Databricks 重试过某个任务时，节点会为每次尝试各返回一个条目，`task_key` 相同而 `task_run_id` 不同。你也可以读取尚未结束的运行，但仍在运行中的任务还没有输出。节点最多读取一次运行中的 2,000 个任务。超过这个数就会报错 `Run <run-id> has more tasks than the node can read`。

### Run

**Run** 启动作业的一次运行，与 Databricks 中的 **Run now** 相同。

| 字段                           | 说明                                                                                                                                                                                                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Job**                      | 要运行的作业。                                                                                                                                                                                                                                                                              |
| **Job Parameters**           | 本次运行的作业级参数。选择 **Add Parameter**，为每个参数输入 **Name** 和 **Value**。它们会覆盖作业上定义的默认值。节点把所有值都按字符串发送。Databricks 接受作业未定义的参数，并把它们记录到运行上。 |
| **Wait for Completion**      | 是否等待运行结束并返回最终的运行。默认关闭。                                                                                                                                                                                                             |
| **Timeout**（位于 **Options** 中） | 等待运行结束的最长时间（秒）。默认 `600`，最小 `1`。仅在开启 **Wait for Completion** 时显示。                                                                                                                                                            |

**Wait for Completion** 关闭时，节点立即返回新的运行 ID，作业继续在 Databricks 中运行：

```json
{
	"run_id": 41847992357943,
	"number_in_job": 41847992357943
}
```

之后把 `run_id` 传给 **Get Run** 或 **Get Run Output** 即可读取结果。

#### 等待运行结束

**Wait for Completion** 开启时，节点每 5 秒检查一次运行，直到它到达最终状态（`TERMINATED`、`SKIPPED` 或 `INTERNAL_ERROR`），或者超过 **Timeout**。取消执行会停止等待。然后：

* 如果运行成功，节点返回 Databricks 的完整运行对象。
* 如果运行以任何其他结果结束，包括 `SUCCESS_WITH_FAILURES` 和 `USER_CANCELED`，节点会报错 `Job run <run-id> failed (<code>): <message>`（Databricks 未提供消息时则再次给出状态码），并附上运行页面的 URL。
* 如果超时时运行仍在进行，节点会报错 `Job run <run-id> did not finish within <n> seconds`。错误信息会给出最后的状态和运行页面的 URL。节点不会在 Databricks 中取消该运行。可以调大 **Timeout**，或关闭 **Wait for Completion**，稍后用 **Get Run** 读取运行。

有些作业的运行时间远超工作流单次执行适合等待的时长。对于这类作业，关闭 **Wait for Completion** 来启动运行，让 **Databricks Trigger** 节点在运行结束时启动第二个工作流。

### 所需的作业权限

凭据所用的身份需要持有 **Workspace access** 权益，并对作业拥有相应权限：

| 操作                                       | 对作业的权限 |
| ---------------------------------------- | --------------------- |
| **Get**, **Get Run**, **Get Run Output** | **CAN VIEW**          |
| **Run**                                  | **CAN MANAGE RUN**    |

**CAN MANAGE** 和 **IS OWNER** 包含上述两种权限。Databricks 只返回该身份拥有 **CAN VIEW** 权限的作业和运行，因此 **Job** 和 **Run** 列表也只提供这些。用 **Run** 启动的运行会以作业的 run-as 身份执行，而不是以凭据身份执行。**Get** 会把这个身份作为 `run_as_user_name` 返回。默认情况下，这是作业的所有者。节点其他资源所需的权限参见 [Databricks 所需权限](/integrations/builtin/credentials/databricks/#required-databricks-privileges)。

缺少权限时，Databricks 会以 `PERMISSION_DENIED` 拒绝请求。n8n 把 Databricks 的消息显示为错误，消息中会指出缺少哪个权限。n8n 还会在错误描述中附加以下提示之一：

```
Grant at least Can View on the job to the signed-in user or service principal in Databricks, then retry.
```

```
Grant at least Can Manage Run on the job to the signed-in user or service principal in Databricks, then retry.
```

### 示例：作业运行失败时发送通知 <a id="example-notify-when-a-job-run-fails"></a>

此工作流会为失败运行中的每个任务各发送一条 Slack 消息。

1. 添加一个 **Databricks Trigger** 节点。把 **Resource** 设为 **Job**，在 **Job** 中选择作业。把 **Events** 设为仅 **Run Failed**。保持 **Simplify** 开启。只要运行的最终结果不是完全成功（包括被取消和被跳过的运行），触发器就会各触发一次。它的输出中：运行 ID 在 `run.id`，运行页面 URL 在 `run.url`，终止码和消息在 `result.code` 和 `result.message`。
2. 添加一个 **Databricks** 节点。把 **Resource** 设为 **Job**，**Operation** 设为 **Get Run Output**。把 **Run** 设为 **By ID**，并输入表达式 `{{ $json.run.id }}`。节点会为失败运行中的每个任务各返回一个条目。
3. 添加一个 [Slack](/integrations/builtin/app-nodes/n8n-nodes-base-slack/) 节点。把 **Resource** 设为 **Message**，**Operation** 设为 **Send**，选择频道。消息文本可以这样写：

   ```
   Databricks run {{ $('Databricks Trigger').item.json.run.name }} failed ({{ $('Databricks Trigger').item.json.result.code }}).
   Task {{ $json.task_key }}: {{ $json.error ?? 'no error text' }}
   {{ $('Databricks Trigger').item.json.run.url }}
   ```

两个 Databricks 节点可以共用一个凭据。它需要对作业拥有 **CAN VIEW** 权限。请使用属于服务主体（service principal）的凭据，这样即使有人离职或撤销授权，触发器仍能继续触发。

如果想为整次运行只发一条消息而不是每个任务一条，可以在 Slack 节点前加一个 [Aggregate](/integrations/builtin/core-nodes/n8n-nodes-base-aggregate/) 节点，或在 Slack 节点设置中开启 **Execute Once**。

## Genie Agent 操作

每个 **Genie Agent** 操作都会返回一个 `deep_link` 字段，指向你的 Databricks 工作区中 Genie Agent 或该会话的 URL。可以用它让用户在 Databricks 中查看 SQL 和结果。

当 Databricks 节点作为 [AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-agent/) 节点（版本 3 及以上）的工具运行时，智能体会在回复末尾追加 **Powered by Databricks Genie** 标签。开启 **Require Specific Output Format** 时，智能体会跳过该标签。Databricks 要求所有由 Genie 驱动的集成都带上这个标签。要让回复能链接回 Databricks，可以在系统消息中告诉模型：在回复末尾附上一个 Markdown 链接，文字为 **Explore in Databricks**，URL 为 `deep_link` 字段的值，例如 `[Explore in Databricks](<deep_link value>)`。

## Lakebase 操作

使用 **Lakebase** 资源读写 Lakebase 数据库中的行——它是 Databricks 内部托管式的 Postgres 服务。每个操作都通过 HTTPS 调用 [Lakebase Data API](https://docs.databricks.com/aws/en/oltp/projects/data-api)，因此节点既不需要连接字符串，也不需要数据库驱动。

:::note
**在 Databricks 中完成一次性设置**

Data API 默认关闭，而且凭据所用的身份需要在节点读写的每个分支（branch）上都拥有一个 Postgres 角色。使用这些操作前，请先按[为 Data API 设置 Lakebase](/integrations/builtin/credentials/databricks/#set-up-lakebase-for-the-data-api)操作。Data API 会拒绝个人访问令牌（personal access token），因此要把节点的 **Authentication** 设为 **OAuth2**，并选择一个 Databricks OAuth2 凭据。**Authentication** 默认为 **Access Token**。
:::

### 选择表

每个操作都从同样的五个字段开始。每个字段都提供 **From list** 和 **By ID** 两种模式。

| 字段           | 值                                                                                                                                                                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Project**  | Lakebase 项目。                                                                                                                                                                                                                                 |
| **Branch**   | 项目的分支，例如 `production`。Lakebase 对数据库做分支，就像 Git 对代码做分支一样。                                                                                                                                          |
| **Database** | 分支上的 Postgres 数据库，例如 `databricks_postgres`。                                                                                                                                                                               |
| **Schema**   | 包含该表的 schema。默认为 `public`。列表只提供 `public`，因为 Databricks 没有列出 Postgres schema 的 API 端点。要使用其他 schema，请选择 **By ID** 并输入其名称。该 schema 必须已被 Data API 暴露。 |
| **Table**    | 要操作的表。**Execute Function** 则需要选择一个 **Function**。                                                                                                                                                                              |

表、列和函数列表，以及 **Columns** 和 **Arguments** 映射器，都会读取项目的 OpenAPI 文档。在你开启 Data API 的 **OpenAPI specification** 设置之前，**Table**、**Function** 和列列表会显示错误，映射器则保持为空并给出提示。此时请选择 **By ID** 并手动输入表名或函数名，在 **Select Rows**、**Sort** 和 **Output Columns** 下用表达式输入列名，并把 **Specify Arguments** 设为 **Using JSON**。

节点只读写已存在的表中的行，不会创建表。请先在 Lakebase SQL 编辑器中创建表，并授予凭据的 Postgres 角色访问权限。

下面示例中的 `orders` 表有一个 `id` 主键，外加 `status` 和 `created_at` 两列。

### Get Many

**Get Many** 从表中读取行，并为每一行返回一个条目。

| 字段                                  | 说明                                                                                                                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Return All**                      | 是否返回所有匹配的行。默认关闭。                                                                                                                         |
| **Limit**                           | 最多返回的行数。默认 `50`。仅在关闭 **Return All** 时显示。                                                                                        |
| **Select Rows**                     | 行需要满足的条件。选择 **Add Condition**，设置 **Column Name or ID**、**Condition** 和 **Value**。不设条件时，节点返回所有行。 |
| **Combine Conditions**              | **AND** 要求满足所有条件，**OR** 要求满足任意一个条件。默认 **AND**。                                                                                           |
| **Sort**                            | 排序所依据的列。选择 **Add Sort Rule**，设置 **Column Name or ID** 和 **Direction**。                                                                        |
| **Output Columns**（位于 **Options** 中） | 要返回的列。留空时返回所有列。                                                                                                                       |

**Condition** 列表提供 **Equals**、**Not Equals**、**Greater Than**、**Greater Than or Equal**、**Less Than**、**Less Than or Equal**、**Like**、**Like (Case-Insensitive)**、**Is Null** 和 **Is Not Null**。两个 **Like** 条件用 `*` 代替 `%`，用 `_` 匹配单个字符。**Is Null** 和 **Is Not Null** 不需要填值。

节点每次请求最多读取 1,000 行，最多发起 100 次请求。如果 100 次请求仍未读到表尾，节点会报错，而不是只返回一部分：

```
The table holds more rows than one run can read (100000)
```

可以在 **Select Rows** 下加条件来缩小结果，或关闭 **Return All** 并设置 **Limit**。这个上限按请求数计算而不是行数，所以项目的 **Maximum rows** 设置会连带降低可读的行数。如果每次请求返回 500 行，同样的错误会在 50,000 行后出现。

分页需要一个全序。开启 **Return All** 或 **Limit** 超过 1,000 时，节点会在你设置的 **Sort** 规则之后追加表的主键。这样在排序上打平的行也会按固定顺序返回，不会出现某行重复或被跳过。没有主键的表仍可分页，但顺序取决于 Postgres 的返回顺序。

#### 示例：读取今天失败的订单

把 **Table** 设为 `orders`。在 **Select Rows** 下，添加 `status` **Equals** `failed`，再添加 `created_at` **Greater Than or Equal** `{{ $now.startOf('day') }}`。**Combine Conditions** 保持 **AND**。在 **Sort** 下，添加 `created_at` **DESC**。把 **Limit** 设为 `100`。

### Insert

**Insert** 为每个输入条目写入一行。

设置 **Mapping Column Mode** 来选择值的来源：

* **Map Each Column Manually**：在节点中逐列设置。留空的列不会被发送，因此 Postgres 会应用其默认值。
* **Map Automatically**：从输入条目中取值，按字段名匹配列名。节点会丢弃表中不存在的字段，所以即使条目携带了前面节点产生的额外数据，也照样能写入。

节点返回数据库实际存储的行，包括 Postgres 自动填入的值，例如序列 ID 或 `now()` 默认值：

```json
{
	"id": 42,
	"sku": "SKU-1",
	"name": "Widget",
	"price": 9.5,
	"created_at": "2026-10-08T09:14:22.418Z"
}
```

当列是 `NOT NULL` 且没有默认值时，映射器会把它标记为必填。

### Update

**Update** 修改匹配你所选列的行。

把 **Columns to match on** 设为能唯一标识行的列，通常是主键。节点会匹配这些列的值都等于你所给值的行，并把其他已映射的列写入这些行。复合主键必须选中它的全部列，否则更新会波及比你预期更多的行。在 **Map Each Column Manually** 中留空的列不会被发送，因此保持原值不变。

节点为每个被更新的行返回一个条目。没有匹配到任何行时，返回空结果，且不算错误。当某个匹配列没有值时，操作会在发送任何请求前直接失败，因为那样会误更新你不想动的行。

#### 示例：将订单标记为已发货

把 **Table** 设为 `orders`，**Mapping Column Mode** 设为 **Map Each Column Manually**。把 **Columns to match on** 设为 `id`。把 `id` 设为 `{{ $json.order_id }}`，把 `status` 设为 `shipped`。其余列全部留空，这样就只改 `status`。

### Insert or Update

**Insert or Update** 写入行；如果已有匹配的行，则改为更新该行。它使用与 **Insert** 相同的 **Mapping Column Mode** 字段，因此值可以来自节点，也可以来自输入条目。

把 **Columns to match on** 设为决定行是否已存在的那些列。这些列合在一起必须带有主键或唯一约束，因此复合键需要选中它的全部列。没有这样的约束时操作会失败，节点会提示你在 Databricks 中添加一个。

与 **Update** 不同，匹配列会保留在写入的行中，因为 Postgres 是从你发送的行里读取这些值的。

匹配列没有值会让操作失败。Postgres 把两个 null 视为不同，因此 null 永远匹配不到已有的行，操作就会在每次运行时插入一条重复数据。

节点为它写入的每一行（新建或更新）返回一个条目。

#### 示例：保持 orders 表最新

把 **Table** 设为 `orders`，**Columns to match on** 设为 `id`（表的主键）。把 **Mapping Column Mode** 设为 **Map Automatically**，这样每个条目的 `id`、`status` 和 `created_at` 字段都会写入同名列。表中已有该 `id` 时，节点更新该行；没有时，节点写入新行。

### Delete

**Delete** 删除匹配条件的行。它使用与 **Get Many** 相同的 **Select Rows** 和 **Combine Conditions** 字段。

Delete 至少需要一个条件。Data API 自身不施加任何过滤，一个不加过滤的请求会清空整张表且无法撤销。节点会拒绝发送这样的请求。

节点为每个被删除的行返回一个条目，这样后续节点可以记录该操作删掉了什么。当没有任何匹配时，它返回一个条目 `{"success": true}`，因为空响应无法区分"没有匹配到行"和"项目不回显它删除的行"这两种情况。同样情况下，**Update** 不返回条目。

:::caution
**已删除的行无法恢复**

通过 Data API 执行的删除不会被包在工作流可以回滚的事务里。先用 **Get Many** 跑一遍同样的条件，看看删除会匹配到哪些行。
:::

#### 示例：删除旧的已取消订单

把 **Table** 设为 `orders`。在 **Select Rows** 下，添加 `status` **Equals** `canceled`，再添加 `created_at` **Less Than** `{{ $now.minus({ days: 30 }) }}`。**Combine Conditions** 保持 **AND**。

### Execute Function

**Execute Function** 调用 schema 中的一个 Postgres 函数，并返回其结果。角色需要对该函数拥有 `EXECUTE` 权限。

设置 **Specify Arguments** 来选择传参方式：

* **Using Fields Below**：节点读取函数签名，为每个参数显示一个字段，并标出必填项。可选参数留空即使用函数默认值。布尔参数始终发送它的开关值，因此无法回退到默认值。
* **Using JSON**：在 **Arguments (JSON)** 中写一个 JSON 对象，每个参数一个键，例如 `{ "a": 1, "b": 2 }`。

节点返回什么取决于函数返回什么：

| 函数返回                         | 节点返回                                      |
| -------------------------------- | ----------------------------------------------------- |
| 单个值                           | 一个条目，值在 `result` 中                  |
| `TABLE (...)` 或 `SETOF <table>` | 每行一个条目，形状与 **Get Many** 相同 |
| `void`                           | 一个条目，`{"success": true}`                         |

#### 示例：调用返回数字的函数

对于这个函数：

```sql
CREATE FUNCTION add_numbers(a integer, b integer)
RETURNS integer
LANGUAGE sql
AS $$ SELECT a + b $$;
```

在 **Function** 中选择 `add_numbers`，**Specify Arguments** 保持 **Using Fields Below**，把 `a` 设为 `2`、`b` 设为 `3`。节点返回：

```json
{
	"result": 5
}
```

### 行级安全

Lakebase 是真正的 Postgres，因此行级安全（row-level security）同样适用于 Data API。Postgres 依据所连接 Databricks 身份的角色来评估策略，而不是依据 n8n。

指向同一张表的两个凭据可能返回不同的行，而且两者都是对的。当你把工作流的输出与 Databricks SQL 编辑器里看到的内容做比较时，先确认各自用的是哪个身份。

当一张表查不出任何内容时，有两点需要知道：

* 开启行级安全的表在策略授权之前会隐藏所有行。空结果可能意味着没有策略，而不是没有数据。
* 拥有 `bypassrls` 的角色能看到所有行。项目所有者持有 `DATABRICKS_SUPERUSER`，因此你在 Databricks SQL 编辑器中以所有者身份运行的查询会显示所有行，即使策略不存在。节点以另一个角色运行，所以同一张表在它看来可能是空的。

### Lakebase 常见问题

| 你看到的现象                                                                                                                                             | 处理办法                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Lakebase requires OAuth2 authentication`                                                                                                                | 节点的 **Authentication** 被设成了 **Access Token**。节点在调用 Data API 前会检查这一点，所以 **Table** 和 **Function** 列表也会以同样方式失败。把 **Authentication** 设为 **OAuth2**，并选择一个 Databricks OAuth2 凭据。                                                                                            |
| `invalid token permissions`（`PGRST301`）                                                                                                                 | 该身份在此分支上没有 Postgres 角色。用 `databricks_create_role` 创建一个。如果是凭据本身过期了，请重新连接。                                                                                                                                                                                                        |
| `permission denied to set role`（`42501`）                                                                                                                | 该角色未被授予给 Data API。以该角色的创建者身份执行 `GRANT "<role>" TO authenticator`。项目所有者完全无法使用 Data API，因此请连接一个非所有者身份。                                                                                                                                                               |
| `permission denied for table`、`for schema`、`for sequence` 或 `for function`（`42501`）                                                                 | 角色能连上 Data API，但对对象没有任何授权。执行[为 Data API 设置 Lakebase](/integrations/builtin/credentials/databricks/#set-up-lakebase-for-the-data-api)中的数据授权步骤。节点对所有 `42501` 都显示同样的 `authenticator` 提示，所以要看 Postgres 的消息而不是提示。 |
| `new row violates row-level security policy`（`42501`）                                                                                                   | 表上的某个策略拒绝了该角色的写入。添加一个允许该写入的策略，或改用策略允许的角色来写入。                                                                                                                                                                                                                          |
| 报错 `Turn on the "OpenAPI specification" setting of the Data API` 的 **Table**、**Function** 或列列表，或空的 **Columns** 映射器 | 项目没有提供 schema 文档。开启 **Data API** > **API** > **Advanced settings** > **OpenAPI specification**。在此之前，**Table** 和 **Function** 选择 **By ID**，并用表达式输入列名。                                                                                                         |
| 空的 **Arguments** 映射器                                                                                                                            | schema 文档中没有列出该函数的参数。要么函数本来就没有参数，要么项目没有提供文档。如果仍要传参，把 **Specify Arguments** 设为 **Using JSON**。                                                                                                                                         |
| `Could not find the table`（`PGRST205`）                                                                                                                  | 检查 schema 和表名，以及 Data API 是否暴露了该 schema。刚创建或修改表之后，API 在重新加载 schema 期间，同样的请求可能失败一次，重试即可成功。                                                                                                                                       |
| `Could not find the '<column>' column of '<table>' in the schema cache`（`PGRST204`）                                                                     | 某个映射的列不在表中。重新打开节点以刷新列列表。                                                                                                                                                                                                                                                                    |
| schema 未被暴露（`PGRST106`）                                                                                                                    | 把该 schema 添加到项目 Data API 设置的暴露 schema 列表中。                                                                                                                                                                                                                                                                          |
| `there is no unique or exclusion constraint matching the ON CONFLICT specification`（`42P10`）                                                            | **Columns to match on** 中的列合在一起没有唯一约束或主键。选中键的全部列，或在 Databricks 中添加一个约束。                                                                                                                                                                                 |
| 重复键、`NOT NULL` 列中出现 null、类型不匹配，或外键仍被引用                                                           | 写入违反了表强制的一条规则。节点会显示 Postgres 消息并指出是哪一列。修正值或修改表。                                                                                                                                                                                                                 |
| `The branch has no read-write compute endpoint`                                                                                                          | 该分支只提供读服务。把节点指向带读写计算的分支。                                                                                                                                                                                                                                                                  |
| `At least one condition is required`                                                                                                                     | **Delete** 没有条件时拒绝执行，因为 Data API 会清空整张表。在 **Select Rows** 下添加一个条件。                                                                                                                                                                                                                          |
| `The column to match on has no value: <columns>`                                                                                                         | 一个条目到达 **Update** 或 **Insert or Update** 时，某个匹配列没有值。检查映射器为这些列读取的字段。                                                                                                                                                                                                             |
| `Could not find the function`（`PGRST202`）                                                                                                               | **Execute Function** 找不到该函数。检查函数名，以及角色是否拥有它的 `EXECUTE` 权限。                                                                                                                                                                                                                                               |
| **Table** 列表里缺了某张表                                                                                                                  | 开启 **Follow privileges** 时，schema 文档会隐藏角色没有授权的对象。授予该角色访问权限，或选择 **By ID** 并手动输入名称。                                                                                                                                                                                           |

这些错误信息指向的角色与授权步骤，参见[为 Data API 设置 Lakebase](/integrations/builtin/credentials/databricks/#set-up-lakebase-for-the-data-api)。

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Databricks 节点的集成模板](https://n8n.io/integrations/databricks)或[搜索全部模板](https://n8n.io/workflows/)

## 相关资源 <a id="related-resources"></a>

API 的详细信息参见 [Databricks 的 REST API 文档](https://docs.databricks.com/api/)。

要把 Databricks 与 AI 智能体一起使用，参见 [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)、[Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/)、[Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)、[Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/) 和 [Databricks Lakebase Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorylakebasechat/) 节点，以及 [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/)。

### 如果所需操作不受支持 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
