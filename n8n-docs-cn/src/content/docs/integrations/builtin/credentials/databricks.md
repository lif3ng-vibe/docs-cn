---
title: "Databricks 凭据"
---


Databricks 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Databricks 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Databricks](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/)
* [Databricks AI Agent](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-databricksaiagent/)（仅 OAuth2，用于 MLflow trace 导出）
* [Databricks Chat Model](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-lmchatdatabricks/)（仅 OAuth2）
* [Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/)（仅支持用户登录的 OAuth2）
* [Databricks Lakebase Chat Memory](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-memorylakebasechat/)（仅 OAuth2）
* [Databricks Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-databrickstrigger/)
* [Databricks Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoredatabricks/)（仅 OAuth2）
* [Embeddings Databricks](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-embeddingsdatabricks/)（仅 OAuth2）

## 前置条件 <a id="prerequisites"></a>

* 一个位于 AWS、Azure 或 GCP 上的 [Databricks](https://www.databricks.com/) 工作区。
* 对于用户登录的 OAuth2：一个能在账户控制台中创建自定义 OAuth app connection 的 Databricks 账户管理员。
* 对于 service principal 的 OAuth2：一个能创建 service principal 并为其生成 OAuth secret 的 Databricks 管理员。
* 认证身份（identity）运行你所要执行的操作所需的 [Databricks 权限](#required-databricks-privileges)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* [Personal access token](#using-a-personal-access-token)：绑定到单个 Databricks 用户的 token。仅 Databricks 节点支持，其 **Lakebase** 资源不支持。
* [用户登录的 OAuth2](#using-oauth2-with-user-login)：通过在浏览器中登录 Databricks 账户来连接凭据。操作以该用户的权限执行，并在 Databricks 审计日志中记录为该用户的身份。每个用户都可以创建自己的凭据，在自己的账户下运行工作流。Databricks 建议在有人值守的交互式场景中使用这种方式。
* [service principal 的 OAuth2](#using-oauth2-service-principal)：n8n 以 service principal 身份、用 client ID 和 secret 完成认证，无需用户交互。Databricks 建议在无人值守场景（例如全自动的生产工作流）中使用这种方式。

## 所需的 Databricks 权限 <a id="required-databricks-privileges"></a>

凭据所认证的身份（登录用户或 service principal）需要根据你执行的操作在 Databricks 中拥有以下权限：

| Operations                                                                                                | Required privileges                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| All                                                                                                       | **Workspace access** 权限（entitlement）                                                                                                                                                                                                                                                                                                                                                       |
| Databricks SQL (Execute Query)                                                                            | **Databricks SQL access** 权限，以及 SQL warehouse 上的 **CAN USE**                                                                                                                                                                                                                                                                                                             |
| Job (Get, Get Run, Get Run Output)                                                                        | 作业上的 **CAN VIEW**                                                                                                                                                                                                                                                                                                                                                                    |
| Job (Run)                                                                                                 | 作业上的 **CAN MANAGE RUN**                                                                                                                                                                                                                                                                                                                                                              |
| Lakebase                                                                                                  | 项目分支上授予 `authenticator` 的一个 Postgres 角色，并具备该操作所需的表和函数授权。参见[为 Data API 设置 Lakebase](#set-up-lakebase-for-the-data-api)                                                                                                                                                                                |
| Reading or writing Unity Catalog data                                                                     | catalog 上的 **USE CATALOG**、schema 上的 **USE SCHEMA**，以及你查询的表或视图上的 **SELECT**。函数和模型还需要 **EXECUTE**                                                                                                                                                                                                                                  |
| Genie Agent (Databricks node)                                                                             | Genie Agent 上的 **CAN RUN**，以及其 SQL warehouse 上的 **CAN USE**                                                                                                                                                                                                                                                                                                                        |
| Genie One MCP server                                                                                      | Genie One 要从中取答案的每个 Genie Agent 上的 **CAN RUN**、至少一个 SQL warehouse 上的 **CAN USE**，以及 `system.ai.genie_one_mcp` 上的 **EXECUTE**。Databricks 默认向所有用户授予 `system.ai` 服务的 **EXECUTE**                                                                                                                                              |
| Model Serving (Query Endpoint)                                                                            | serving endpoint 上的 **CAN QUERY**                                                                                                                                                                                                                                                                                                                                                      |
| Unity AI Gateway model services (Databricks Chat Model, Embeddings Databricks)                            | 模型服务所在的 catalog 和 schema 上的 **USE CATALOG** 和 **USE SCHEMA**，以及模型服务上的 **EXECUTE**。Databricks 默认向所有用户授予 `system.ai` 服务的 **EXECUTE**                                                                                                                                                                          |
| Searching a vector search index (Databricks Vector Store: Get Many, Retrieve Documents, Retrieve as Tool) | catalog 上的 **USE CATALOG**、schema 上的 **USE SCHEMA**，以及索引上的 **SELECT**。对同步全部列的 Delta Sync 索引的源表拥有 **SELECT**，节点才能列出这些列。自管索引还需要上面 Embeddings Databricks 节点所需的模型服务权限。**Metadata Filter** 需要对 Vector Search endpoint 的读访问权限 |
| Inserting documents (Databricks Vector Store: Insert Documents)                                           | 搜索所需的权限，外加索引上的 **MODIFY**。只有 Direct Access 索引接受插入                                                                                                                                                                                                                                                                                      |
| Exporting traces to MLflow (Databricks AI Agent)                                                          | 实验（experiment）上的 **CAN EDIT**。节点在 `/Shared` 下创建的默认实验无需额外授权，因为所有工作区用户默认对 `/Shared` 文件夹拥有 **CAN MANAGE**                                                                                                                                                                                           |
| Watching a job or pipeline (Databricks Trigger)                                                           | 作业或 pipeline 上的 **CAN VIEW**                                                                                                                                                                                                                                                                                                                                                        |

:::note
**新建的 service principal 没有任何权限**

刚创建的 service principal 没有任何授权，因此它的首批操作会因权限错误而失败，错误信息会指出缺失的授权。运行工作流之前请先分配上述权限。
:::

更多信息参见 [Databricks entitlements](https://docs.databricks.com/aws/en/security/auth/entitlements)、[Access control lists](https://docs.databricks.com/aws/en/security/auth/access-control/) 和 [Unity Catalog privileges](https://docs.databricks.com/aws/en/data-governance/unity-catalog/manage-privileges/privileges)。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Databricks 的身份验证文档](https://docs.databricks.com/aws/en/dev-tools/auth/)。

## 使用 personal access token <a id="using-a-personal-access-token"></a>

要配置此凭据，你需要：

* 一个 **Host**：你的 Databricks 工作区的 URL（例如 `https://adb-1234567890123456.7.azuredatabricks.net`）。
* 一个 **Access Token**：在你的 Databricks 工作区中生成的 personal access token。

生成 personal access token 的步骤：

1. 在你的 Databricks 工作区中，选择右上角的用户名，然后选择 **Settings**。
2. 选择 **Developer**。
3. 在 **Access tokens** 旁边选择 **Manage**。
4. 选择 **Generate new token**。
5. 可选输入一个 **Comment** 来标识该 token，然后选择 **Generate**。
6. 复制该 token 并妥善保存。关闭这个对话框后你将无法再查看它。
7. 把该 token 作为 **Access Token** 填入你的 n8n 凭据。

:::note
**Token 格式**

Personal access token 以 `dapi` 开头，例如 `dapi1234abcd5678efgh`。
:::

更多信息参见 [Databricks personal access token authentication](https://docs.databricks.com/en/dev-tools/auth/pat.html)。

## 使用 OAuth2（用户登录） <a id="using-oauth2-with-user-login"></a>

这种方式使用 Databricks 的 OAuth user-to-machine（U2M）流程。你在浏览器中登录 Databricks 来连接凭据，操作以你的权限执行。共享凭据会以连接它的那个用户身份运行，因此请为不同的身份创建不同的凭据。

要配置此凭据，你需要：

* 一个 **Host**：你的 Databricks 工作区的 URL（例如 `https://adb-1234567890123456.7.azuredatabricks.net`）。
* 一个 **Client ID** 和 **Client Secret**：来自 Databricks 账户管理员在账户控制台中创建的自定义 OAuth app connection。

设置该凭据共有三个步骤：

1. [在 Databricks 中创建自定义 OAuth app connection](#create-a-custom-oauth-app-connection)。
2. 可选：[配置 token 有效期](#configure-token-lifetimes)。
3. [在 n8n 中设置凭据](#set-up-the-credential-in-n8n)。

:::note
**需要账户控制台访问权限**

创建自定义 OAuth app connection 需要 Databricks 账户控制台。Databricks Free Edition 不包含账户控制台访问权限，因此 Free Edition 工作区请改用 [service principal](#using-oauth2-service-principal) 或 [personal access token](#using-a-personal-access-token)。
:::

### 创建自定义 OAuth app connection <a id="create-a-custom-oauth-app-connection"></a>

以下步骤需要由 Databricks 账户管理员完成：

1. 在 n8n 中，打开 Databricks 凭据并复制 **OAuth Redirect URL**（形如 `https://<your-n8n-instance>/rest/oauth2-credential/callback`）。
2. 登录你的云对应的 Databricks 账户控制台（[AWS](https://accounts.cloud.databricks.com/)、[Azure](https://accounts.azuredatabricks.net/) 或 [GCP](https://accounts.gcp.databricks.com/)），并在侧边栏选择 **Settings** 图标。
3. 在 **App connections** 标签页中选择 **Add connection**。
4. 为该 connection 输入一个名称，例如 `n8n`。
5. 把你从 n8n 复制的 **OAuth Redirect URL** 添加为重定向 URL。
6. 选择该 connection 所需的访问 scope。**Databricks** 节点和 **Databricks Chat Model** 节点需要 **All APIs**。如果该 connection 只服务于 [Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/)，则改为选择 `ai-gateway`：这样该 connection 便无法调用 **All APIs** 所覆盖的 Databricks REST API，用户同意的授权范围也更窄。在用户的 Unity Catalog 权限范围内，`ai-gateway` scope 仍覆盖其他 AI Gateway 服务，例如 Databricks SQL MCP server。Databricks 会自动允许 n8n 保持连接所需的 `offline_access` scope。**All APIs** 选项不包含 `ai-gateway` scope，所以同时服务该入口卡片和其他节点的 connection 需要两者。参见[为 Genie One MCP server 添加 ai-gateway scope](#add-the-ai-gateway-scope-for-the-genie-one-mcp-server)。
7. 启用 client secret 生成。n8n 是一个 confidential client，因此需要 secret。
8. 保存该 connection，然后复制 **Client ID** 和 **Client Secret**。Databricks 只显示一次 secret。

把 client ID 和 secret 分享给将要创建凭据的 n8n 用户。所有用户复用同一个 OAuth app connection，但每个用户都要创建并连接自己的 n8n 凭据，以自己的身份运行。

更多信息参见 [Enable or disable partner OAuth applications](https://docs.databricks.com/aws/en/integrations/enable-disable-oauth)。

### 为 Genie One MCP server 添加 ai-gateway scope <a id="add-the-ai-gateway-scope-for-the-genie-one-mcp-server"></a>

[Databricks Genie One MCP server](/integrations/builtin/cluster-nodes/sub-nodes/n8n-mcp-registry-databricksgenie/) 入口卡片通过工作区的 AI Gateway endpoint 调用 Genie One，并请求 `ai-gateway` 和 `offline_access` scope。**All APIs** 选项不包含 `ai-gateway`：在 n8n 的测试中，带 **All APIs** 的 app connection 返回的 token 在管理员把该 scope 添加到 connection 之前一直缺少 `ai-gateway`。根据 Databricks 账户的不同，用户会看到两种错误之一。要么连接凭据失败：

```
access_denied: Scopes 'ai-gateway' are not assigned to the client <client-id>
```

要么连接成功，但智能体一运行就失败：

```
Invalid scope, required scopes: ai-gateway
```

要修复这两种错误，需要由 Databricks 账户管理员把 `ai-gateway` scope 添加到 app connection。如果账户控制台中该 connection 的页面在 **Add scope** 选择器里提供了 `ai-gateway`，直接在那里添加即可。否则，使用针对账户认证的 [Databricks CLI](https://docs.databricks.com/aws/en/dev-tools/cli/)。CLI 更新会替换整个 scope 列表，因此要包含该应用所需的每个 scope。一个同时服务 Databricks 节点、Databricks Chat Model 节点和 Genie One MCP server 的 app connection 需要以下全部三个：

```bash
databricks account custom-app-integration update <integration-id> \
	--json '{"scopes": ["all-apis", "ai-gateway", "offline_access"]}'
```

用 `databricks account custom-app-integration list` 查找 `<integration-id>`，或在账户控制台中该 connection 的详情页上查看。API 参考见 [Update Custom OAuth App Integration](https://docs.databricks.com/api/account/customappintegration/update)。

管理员添加 scope 之后，每个用户都要重新连接他们配合该入口卡片使用的凭据，这样 n8n 才能收到带新 scope 的 token。刷新旧 token 不会加上它。

Databricks 的同意页面不会显示 token 会获得哪些 scope。在 n8n 的测试中，app connection 尚未拥有 `ai-gateway` scope 时同意页面也列出了它，而 n8n 收到的 token 却缺少它。要核对配置，请查看账户控制台中 app connection 的 scope。

如果 app connection 只服务 Genie One MCP server，则把 scope 设为 `["ai-gateway", "offline_access"]`。这样用户看到并同意的是更窄的授权，不包含 Databricks REST API，但包含其他 AI Gateway 服务。

:::caution
**没有 ai-gateway scope 的 app connection**

在该入口卡片于 2026 年 10 月 30 日迁移到 AI Gateway endpoint 之前，它请求的是 `genie` scope。为 `genie` scope 配置的 app connection 对它已服务的节点仍然有效，但该入口卡片需要添加 `ai-gateway`。管理员添加 scope 之后，每个用户都要重新连接他们的 Genie One 凭据，这样 n8n 才能收到带新 scope 的 token。等所有用户都重新连接后，请从该 connection 中移除 `genie`，除非还有其他集成仍在调用这个将于 2026 年 11 月 30 日退役的 beta endpoint。
:::

### 配置 token 有效期 <a id="configure-token-lifetimes"></a>

app connection 的 token 访问策略决定用户与 n8n 的连接保持有效的时间：

* **Access token TTL**：每个 access token 的有效期。默认 60 分钟。n8n 会用 refresh token 自动续期过期的 access token，所以可以保持默认值。
* **Refresh token TTL**：refresh token 的有效期。默认 10080 分钟（7 天），最大 129600 分钟（90 天）。refresh token 过期后，凭据会停止工作，直到用户在 n8n 中打开它并重新登录。

Databricks 账户管理员还可以通过[账户 API 或 CLI](https://docs.databricks.com/aws/en/integrations/manage-oauth) 设置绝对的会话生命周期和一次性 refresh token。绝对的会话生命周期一旦到达就会结束会话，即使 refresh token 仍有效。

:::caution
**过短的有效期会迫使用户重新连接**

refresh token TTL 过短或设置了绝对的会话生命周期，意味着用户必须定期在 n8n 中重新打开凭据并重新登录，期间使用该凭据的工作流都会失败。对于运行定时工作流的凭据，请设置宽裕的有效期，或改用 [service principal](#using-oauth2-service-principal)。
:::

### 在 n8n 中设置凭据 <a id="set-up-the-credential-in-n8n"></a>

1. 把你的工作区 URL 填入 **Host**。
2. 把 **Grant Type** 设为 **Authorization Code (User)**。
3. 输入自定义 OAuth app connection 提供的 **Client ID** 和 **Client Secret**。
4. 选择 **Connect**，并用你的 Databricks 账户登录。

默认情况下，凭据会请求 `all-apis` 和 `offline_access` scope。`offline_access` scope 能让连接在超过一小时后仍然保持有效，因此始终会被包含：如果你启用了 **Custom Scopes** 并把它从列表中移除，n8n 会自动把它加回来。

## 使用 OAuth2（service principal） <a id="using-oauth2-service-principal"></a>

这种方式使用 Databricks service principal 走 OAuth M2M（machine-to-machine）流程。它不需要用户交互，是自动化工作流的推荐方式。

要配置此凭据，你需要：

* 一个 **Host**：你的 Databricks 工作区的 URL（例如 `https://adb-1234567890123456.7.azuredatabricks.net`）。
* 一个 **Client ID**：你的 service principal 的 application ID。
* 一个 **Client Secret**：为该 service principal 生成的 OAuth secret。

设置该凭据共有两个步骤：

1. [在 Databricks 中创建 service principal 和 OAuth secret](#create-a-service-principal-and-oauth-secret)。
2. [在 n8n 中设置 OAuth2 凭据](#set-up-the-oauth2-credential)。

### 创建 service principal 和 OAuth secret <a id="create-a-service-principal-and-oauth-secret"></a>

1. 在 Databricks 账户控制台中，选择 **User management**。
2. 选择 **Service principals**，然后选择 **Add service principal**。
3. 为 service principal 输入一个名称，然后选择 **Add**。
4. 打开该 service principal，进入 **Configuration** 标签页，授予它所需的工作区权限（entitlement）。
5. 进入 **Secrets** 标签页，选择 **Generate secret**。
6. 以天为单位设置 secret 的有效期（最长 730 天），然后选择 **Generate**。
7. 复制显示的 **Secret** 和 **Client ID**（与 application ID 相同）。secret 只显示一次。

:::note
**工作区分配**

必须把 service principal 分配到它要访问的工作区，并授予 **Workspace access** 权限。只存在于账户级别的 service principal 会收到工作区 token endpoint 返回的 `invalid_client`，看起来像是 client secret 填错了。前往 **Permissions** 标签页，授予所需的用户或组管理和使用该 service principal 的权限。
:::

:::caution
**OAuth secret 会过期**

Service principal secret 的有效期最长为 730 天。secret 过期后，凭据会停止工作，使用它的工作流会失败。请记录过期日期，在到期前生成新的 secret，并更新你 n8n 凭据中的 **Client Secret**。
:::

更多信息参见 [Authorize service principal access to Databricks with OAuth](https://docs.databricks.com/en/dev-tools/auth/oauth-m2m.html)。

### 设置 OAuth2 凭据 <a id="set-up-the-oauth2-credential"></a>

在你的 n8n 凭据中：

1. 把 **Authentication** 设为 **OAuth2**。
2. 把你的工作区 URL 填入 **Host**。
3. 把 **Grant Type** 设为 **Client Credentials (Service Principal)**。这是默认值。
4. 输入你从 service principal 复制的 **Client ID**。
5. 输入你生成的 **Client Secret**。

## 为 Data API 设置 Lakebase <a id="set-up-lakebase-for-the-data-api"></a>

[Databricks 节点](/integrations/builtin/app-nodes/n8n-nodes-base-databricks/#lakebase-operations)上的 **Lakebase** 资源通过 Lakebase Data API 读写数据行。该 API 默认关闭，而且凭据所认证的身份必须先拥有一个 Postgres 角色，任何操作才能正常工作。请按以下顺序执行步骤。各步骤的作用范围不同：Data API 和 OpenAPI specification 每个项目只需开启一次；Postgres 角色及其到 `authenticator` 的授予每个分支只需创建一次；`databricks_auth` 扩展以及表和函数上的授权，则要为节点访问的每个数据库各安装/授予一次。

:::note
**Data API 不接受 personal access token**

节点会在调用 Data API 之前检查这一点，因此 personal access token 会以 `Lakebase requires OAuth2 authentication` 失败，而不是来自 Databricks 的报错。把节点的 **Authentication** 设为 **OAuth2**，并使用[用户登录的 OAuth2](#using-oauth2-with-user-login) 或 [service principal 的 OAuth2](#using-oauth2-service-principal)。
:::

### 启用 Data API

在 Databricks 中打开 Lakebase 项目，然后选择 **App Backend** > **Data API** > **Enable Data API**。这一步没有 API 或 CLI 可用。Databricks 会创建下文授予操作所需的 `authenticator` 角色。

API 默认只暴露 `public` schema。在同样的设置里添加你想要访问的其他 schema。

### 开启 OpenAPI specification

在同一个项目中，选择 **Data API** > **API** > **Advanced settings** > **OpenAPI specification**，然后选择 **Follow privileges**。选择 **Save** 应用更改，更改会立即生效。

节点会读取这份文档来列出表、函数、某个表的列以及某个函数的参数。没有它，**Table**、**Function** 和列列表会显示错误，**Columns** 和 **Arguments** 映射器会保持为空并显示提示。每条信息指的都是同一个设置：

```
Data API > API > Advanced settings > OpenAPI specification
```

**Follow privileges** 只列出已连接身份可以使用的对象。**Ignore privileges** 会列出所有内容，包括 Databricks 创建的内部表和函数。

### 为 n8n 身份创建 Postgres 角色

以一个能够管理该项目的身份，在 Lakebase SQL 编辑器中运行：

```sql
CREATE EXTENSION IF NOT EXISTS databricks_auth;
SELECT databricks_create_role('<identity>', 'SERVICE_PRINCIPAL');
```

`<identity>` 是 service principal 的 application ID。对于用户身份，传入邮箱地址并把第二个参数改为 `'USER'`。

一个 Postgres 扩展只属于一个数据库。在节点访问的每个数据库中都运行 `CREATE EXTENSION`。角色覆盖整个分支，而不是单个数据库。在任何没有该身份角色的分支上重新运行 `databricks_create_role`。如果那里没有角色，Data API 会返回 `invalid token permissions`（`PGRST301`）。

即使该身份已经出现在 Databricks UI 中，也要按这种方式创建角色。下一步只对用 `databricks_create_role` 创建的角色有效。

### 把角色授予 authenticator

`<role>` 就是你传给 `databricks_create_role` 的身份：service principal 用 application ID，用户用邮箱地址。

```sql
GRANT "<role>" TO authenticator;
```

以创建该角色的身份运行这条语句。没有这次授予，任何角色都无法到达 Data API。在你运行它之前，操作都会以 `permission denied to set role` 失败。

然后像对待任何其他 Postgres 角色一样，为该角色授予访问你的数据所需的权限。在节点用到的每个包含表或函数的数据库中运行：

```sql
GRANT USAGE ON SCHEMA <schema> TO "<role>";
GRANT SELECT, INSERT, UPDATE, DELETE ON <table> TO "<role>";
GRANT USAGE ON ALL SEQUENCES IN SCHEMA <schema> TO "<role>";
GRANT EXECUTE ON FUNCTION <function>(<argument-types>) TO "<role>";
```

除 `public` 外，每个 schema 都需要 schema 级的 `USAGE`。没有 sequence 授权时，向 `serial` 列插入数据会以 `permission denied for sequence` 失败。

:::caution
**不要以项目所有者身份连接**

Databricks 在设计上把数据库所有者排除在 Data API 之外。所有者无法把自己的角色授予 `authenticator`，授予会以 `permission denied to grant role` 失败。请使用一个不拥有该项目的身份。
:::

