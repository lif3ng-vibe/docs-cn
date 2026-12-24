---
title: "Snowflake 凭据"
---


Snowflake 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Snowflake 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Snowflake](/integrations/builtin/app-nodes/n8n-nodes-base-snowflake/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Snowflake](https://www.snowflake.com/en/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* [Password](#using-password-authentication)
* [Key-pair](#using-key-pair-authentication)
* [OAuth2](#using-oauth2-authentication)

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Snowflake 的 API 文档](https://docs.snowflake.com/en/api-reference)和 [SQL Command Reference](https://docs.snowflake.com/en/sql-reference-commands)。

## 通用配置字段 <a id="common-configuration-fields"></a>

两种身份验证方式都需要以下字段：

* 一个 **Account** 名称：你的账户名是 Snowflake URL 中位于 `https://` 与 `snowflakecomputing.com` 之间的那串字符。例如，如果你的 Snowflake 账户 URL 为 `https://abc.eu-central-1.snowflakecomputing.com`，那么你的账户名就是 `abc.eu-central-1`。
* 一个 **Database**：输入此凭据要连接的[数据库](https://docs.snowflake.com/en/sql-reference/sql/use-database)的名称。
* 一个 **Warehouse**：输入连接后该会话使用的默认虚拟[仓库（warehouse）](https://docs.snowflake.com/en/sql-reference/sql/use-warehouse)的名称。n8n 用这个仓库来执行查询、加载数据等操作。
* 一个 **Schema**：输入连接后要使用的 [schema](https://docs.snowflake.com/en/sql-reference/sql/use-schema)。
* 一个 **Role**：输入连接后要使用的安全[角色](https://docs.snowflake.com/en/sql-reference/sql/use-role)。
* **Client Session Keep Alive**：默认情况下，客户端连接通常会在最近一次查询执行后的三四个小时超时。开启此设置会把 `clientSessionKeepAlive` 参数设为 true：服务器会无限期保持客户端连接，即使该连接没有执行任何查询。

关于这些设置的更多信息，参见 [Session Commands](https://docs.snowflake.com/en/sql-reference/commands-session)。

## 使用密码身份验证 <a id="using-password-authentication"></a>

除了[通用配置字段](#common-configuration-fields)之外，密码身份验证还需要：

* 一个 **Username**
* 一个 **Password**

## 使用密钥对身份验证 <a id="using-key-pair-authentication"></a>

密钥对身份验证是密码身份验证的替代方案，提供更强的安全性。这种方式使用公私钥对进行身份验证。

除了[通用配置字段](#common-configuration-fields)之外，密钥对身份验证还需要：

* 一个 **Username**：分配了公钥的 Snowflake 用户。
* 一个 **Private Key**：PEM 格式（PKCS#8）的私钥。应为私钥文件的完整内容，包含 `-----BEGIN ENCRYPTED PRIVATE KEY-----` 和 `-----END ENCRYPTED PRIVATE KEY-----` 分隔符（未加密的密钥则为 `-----BEGIN PRIVATE KEY-----` 和 `-----END PRIVATE KEY-----`）。
* 一个 **Passphrase**（可选）：如果你的私钥已加密，输入加密时使用的口令。使用未加密私钥时此字段留空。

关于生成和配置密钥对的更多信息，参见 [Snowflake 的密钥对身份验证文档](https://docs.snowflake.com/en/user-guide/key-pair-auth)。

## 使用 OAuth2 身份验证 <a id="using-oauth2-authentication"></a>

OAuth2 身份验证使用单独的 **Snowflake OAuth2 API** 凭据，并且需要先在 Snowflake 中设置一个 OAuth 安全集成。

使用 `ACCOUNTADMIN` 角色，或拥有 `CREATE INTEGRATION` 权限的角色，在 Snowflake 中运行以下命令：

```sql
CREATE SECURITY INTEGRATION n8n_oauth_integration
  TYPE = OAUTH
  ENABLED = TRUE
  OAUTH_CLIENT = CUSTOM
  OAUTH_CLIENT_TYPE = 'CONFIDENTIAL'
  OAUTH_REDIRECT_URI = '<your-redirect-url>'
  OAUTH_ALLOW_NON_TLS_REDIRECT_URI = TRUE
  OAUTH_ISSUE_REFRESH_TOKENS = TRUE
  OAUTH_REFRESH_TOKEN_VALIDITY = 7776000
  OAUTH_USE_SECONDARY_ROLES = IMPLICIT
  OAUTH_ENFORCE_PKCE = TRUE;
```

把 `<your-redirect-url>` 替换为 n8n 凭据上显示的 **OAuth Redirect URL**。如果你通过 HTTPS 连接，可以删除 `OAUTH_ALLOW_NON_TLS_REDIRECT_URI` 这一行。

然后获取 client ID 和 secret：

```sql
SELECT SYSTEM$SHOW_OAUTH_CLIENT_SECRETS('N8N_OAUTH_INTEGRATION');
```

更多信息参见 Snowflake 的 [OAuth for custom clients](https://docs.snowflake.com/en/user-guide/oauth-custom) 文档。

除了通用配置字段（**Role** 除外）之外，OAuth2 身份验证还需要：

* 一个 **Client ID** 和 **Client Secret**：来自你上面创建的安全集成。

要快速找到你的 Account、Warehouse 和 Schema 的值，在 Snowflake 中选择你的用户名，前往 **Account**，然后为要使用的账户选择 **View Account Details**。选择 **Config File**，并选择你的 **Warehouse** 和 **Schema**，即可看到所需的连接详情。

在 n8n 中选择 **Connect my account** 启动 OAuth2 流程。n8n 会把你重定向到 Snowflake 进行登录并授权应用，然后携带令牌重定向回来。

OAuth2 凭据没有单独的 **Role** 字段，n8n 会把角色作为 OAuth scope 的一部分来请求。默认 scope 为 `refresh_token session:role:SYSADMIN`，因此 Snowflake 用户必须被授予 `SYSADMIN` 角色。如果用户使用的是其他角色，或者你需要额外的 scope，请在连接前打开 **Custom Scopes** 并编辑 **Enabled Scopes**，把 `session:role:SYSADMIN` 替换为 `session:role:<your-role>`（该角色须已授予该用户）。注意，移除默认 scope 可能导致节点无法正常工作。
