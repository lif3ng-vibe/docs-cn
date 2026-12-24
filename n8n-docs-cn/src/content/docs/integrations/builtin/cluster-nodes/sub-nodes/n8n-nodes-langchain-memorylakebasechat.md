---
title: "Databricks Lakebase Chat Memory"
---


了解如何在 n8n 中使用 Databricks Lakebase Chat Memory 节点。参考技术文档，把 Databricks Lakebase Chat Memory 节点集成到你的工作流中。

用 Databricks Lakebase Chat Memory 节点把聊天历史存储在 Databricks Lakebase 表中，作为 AI 智能体的记忆[^1]。该节点通过 [Lakebase Data API](https://docs.databricks.com/aws/en/oltp/projects/data-api) 读写数据表，因此不需要连接字符串或数据库驱动。

本页介绍数据表的一次性设置、节点参数、如何共享会话、更多资源的链接，以及常见问题。

:::note
**凭据**

本节点的身份验证信息参见 [Databricks 凭据文档](/integrations/builtin/credentials/databricks/)。节点只接受 Databricks OAuth2 凭据，使用[用户登录](/integrations/builtin/credentials/databricks/#using-oauth2-with-user-login)或[服务主体](/integrations/builtin/credentials/databricks/#using-oauth2-service-principal)。项目所有者无法使用 Data API，因此请以不是 Lakebase 项目所有者的身份进行身份验证。
:::

:::note
**子节点中的参数解析**

在处理多个条目时，子节点使用表达式的方式与其他节点不同。

大多数节点（包括根节点）接受任意数量的条目作为输入，逐个处理这些条目并输出结果。你可以用表达式引用输入条目，节点会依次为每个条目解析表达式。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 会依次解析为每个名称。

而在子节点中，表达式始终解析为第一个条目。例如，输入五个 `name` 值时，表达式 `{{ $json.name }}` 始终解析为第一个名称。
:::

## 创建数据表 <a id="create-the-table"></a>

与 [Postgres Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorypostgreschat/) 节点不同，此节点不会自行创建数据表。Data API 无法执行 `CREATE TABLE`，所以你要在首次执行之前，在 Lakebase SQL 编辑器中运行一次 SQL。如果节点运行时数据表缺失，错误描述会打印出这些相同的语句，并自动填入你的 **Schema** 和 **Table Name**。

设置要用到两个身份。Lakebase SQL 编辑器中的身份是项目所有者或管理员：由它创建角色和数据表。凭据所用的身份不是所有者：它获得角色，并对数据表进行读写。在创建数据表之前，请先按照[为 Data API 设置 Lakebase](/integrations/builtin/credentials/databricks/#set-up-lakebase-for-the-data-api) 操作：开启 Data API、为凭据身份创建一个 Postgres 角色，并将其授予 `authenticator`。你可以跳过 OpenAPI 规范步骤，以及[把角色授予 authenticator](/integrations/builtin/credentials/databricks/#grant-the-role-to-authenticator)下的第二个 SQL 块：此节点不会列出数据表，下面的 SQL 已包含它需要的授权。然后以创建角色的那个身份，在 Lakebase SQL 编辑器中运行以下语句。该身份将成为数据表所有者，这是 `GRANT` 语句所必需的：

```sql
CREATE TABLE "public"."n8n_chat_histories" (id SERIAL PRIMARY KEY, session_id VARCHAR(255) NOT NULL, message JSONB NOT NULL);
CREATE INDEX ON "public"."n8n_chat_histories" (session_id, id);
GRANT USAGE ON SCHEMA "public" TO "your-role";
GRANT SELECT, INSERT, DELETE ON "public"."n8n_chat_histories" TO "your-role";
GRANT USAGE ON SEQUENCE "public"."n8n_chat_histories_id_seq" TO "your-role";
```

* 把 `"your-role"` 替换为 OAuth2 身份对应的 Postgres 角色：用户的电子邮件地址，或服务主体的应用程序 ID。它就是你在设置过程中用 `databricks_create_role` 创建的角色。
* 如果你把 **Schema** 或 **Table Name** 设为 `public` 和 `n8n_chat_histories` 以外的值，请在每条语句中替换它们，包括序列名——序列名是表名后跟 `_id_seq`。

## 节点参数 <a id="node-parameters"></a>

* **Project**：从列表中选择 Lakebase 项目，或选择 **By ID** 并输入其项目 ID。
* **Branch**：从列表中选择项目的分支，或选择 **By ID** 并输入其分支 ID，例如 `production`。
* **Database**：从列表中选择分支上的 Postgres 数据库，或选择 **By ID** 并输入其 Postgres 数据库名称，例如 `databricks_postgres`。
* **Schema**：承载数据表的 Postgres schema。默认为 `public`，列表只提供 `public`。要使用其他 schema，选择 **By ID** 并输入其名称。Data API 必须暴露该 schema。
* **Table Name**：输入用于存储聊天历史的数据表名称。默认为 `n8n_chat_histories`。节点不会创建该表。参见[创建数据表](#create-the-table)。
* **Session ID**：选择节点获取会话 ID 的方式：
  * **Connected Chat Trigger Node**：从直接连接的 [Chat Trigger](/integrations/builtin/core-nodes/n8n-nodes-langchain-chattrigger/) 节点的输入中读取 `sessionId` 字段。
  * **Define below**：输入用于在记忆中存储会话 ID 的 **Key**。在多个记忆节点中使用相同的键，即可在它们之间共享一个会话。
* **Context Window Length**：输入作为上下文考虑的先前交互轮数。默认为 `5`。

## 在记忆节点之间共享会话 <a id="share-a-session-between-memory-nodes"></a>

把 **Session ID** 设为 **Connected Chat Trigger Node** 时，每个 Databricks Lakebase Chat Memory 节点都会把自己的会话限定在自己的节点名下，因此同一工作流中的两个记忆节点不会共享历史。重命名节点会改变这个后缀，于是智能体从空历史开始，旧行仍留在数据表中。要在多个记忆节点之间共享同一个历史，请在每个节点中把 **Session ID** 设为 **Define below**，并使用相同的 **Key**。执行会覆盖现有记忆内容的破坏性操作时要小心，例如 [Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点中的 **Override All Messages** 插入模式。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Lakebase Data API 文档](https://docs.databricks.com/aws/en/oltp/projects/data-api)。

查看 n8n 的 [Advanced AI](/build/integrate-ai/) 文档。

## 常见问题 <a id="common-issues"></a>

### 数据表不存在 <a id="the-table-is-missing"></a>

节点失败，报 `Table <schema>.<table> does not exist`。你还没有创建数据表，或者 **Schema** 或 **Table Name** 与它不匹配（`PGRST205`），或者 Data API 的 schema 缓存仍然列出你已删除的数据表（`42P01`）。错误描述中包含与你所选 schema 和数据表对应的 `CREATE TABLE`、`CREATE INDEX` 和 `GRANT` 语句。以创建角色的那个身份在 Lakebase SQL 编辑器中运行它们。参见[创建数据表](#create-the-table)。

### 角色缺少授权 <a id="the-role-lacks-a-grant"></a>

节点失败，报 `The OAuth2 identity cannot use table <schema>.<table>`。数据表存在，但角色在 schema、数据表或序列上缺少授权（`42501`）。错误描述中包含这三条 `GRANT` 语句。以数据表所有者的身份运行它们。

### 会话过大，无法读取 <a id="the-session-is-too-large-to-read"></a>

节点失败，报 `The session holds more rows than one run can read (100000)`。节点每次请求最多读取 1,000 行，最多发出 100 个请求，因此一旦会话超过 100,000 行（如果 Lakebase 项目的 **Maximum rows** 设置更低，则更早触发），节点就会失败，而不是只返回部分历史。使用新的 **Session ID**，或者以数据表所有者的身份在 Lakebase SQL 编辑器中删除该会话的行。[Chat Memory Manager](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorymanager/) 节点无法清除该会话：它必须先读取完整历史，然后会遇到同样的错误。当 **Session ID** 设为 **Connected Chat Trigger Node** 时，存储的 `session_id` 以 `__<node-name>` 结尾。

### 设置错误 <a id="setup-errors"></a>

`invalid token permissions`（`PGRST301`）、`permission denied to set role`（`42501`）、Data API 未暴露的 schema（`PGRST106`）以及 `The branch has no read-write compute endpoint` 都来自 Data API 设置，而不是数据表。参见 Databricks 节点页面上的[常见 Lakebase 问题](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/#common-lakebase-issues)。

[^1]: 在 AI 语境中，记忆让 AI 工具能在多次交互之间保持消息上下文。这样你就可以与智能体持续对话，而无需在每条消息中都附带上文。在 n8n 中，AI 智能体节点可以使用记忆，但 AI 链不能。
