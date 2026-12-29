---
title: "Supabase 凭据"
---


Supabase 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Supabase 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Supabase](/integrations/builtin/app-nodes/n8n-nodes-base-supabase/)：使用 secret key 或 OAuth2。
* [Supabase Vector Store](/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain-vectorstoresupabase/)：使用 secret key。

你还可以使用 OAuth2 凭据，从 [MCP servers](/build/integrate-ai/mcp-servers/) 注册表中连接 Supabase MCP server。

## 前置条件 <a id="prerequisites"></a>

创建一个 [Supabase](https://supabase.com/dashboard/sign-up) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Supabase 的 API 文档](https://supabase.com/docs/guides/api)。

## 使用 secret key <a id="using-secret-key"></a>

配置此凭据需要：

* 一个 **Host**（主机）
* 一个 **Secret Key**

该凭据通过 Supabase [Data API](https://supabase.com/docs/guides/api) 连接到你的项目，该 API 必须处于启用状态。你可以在项目的 [Data API settings](https://supabase.com/dashboard/project/_/integrations/data_api/overview) 中检查并启用它。

生成 secret key 的步骤：

1. 在你的 Supabase 账户中，进入 **Dashboard**，创建或选择一个要为其创建 API key 的项目。
2. 前往 [**Integrations > Data API**](https://supabase.com/dashboard/project/_/integrations/data_api/overview) 并复制 **Project URL**。将其作为 n8n 的 **Host** 填入，去掉末尾的 `/rest/v1` 路径（填 `https://your_project.supabase.co`，而不是 `https://your_project.supabase.co/rest/v1`）。
3. 前往 [**Project Settings > API Keys**](https://supabase.com/dashboard/project/_/settings/api-keys) 查看项目的 API key。
4. 创建或显示一个 **secret key**，将其作为 n8n 的 **Secret Key** 填入。更多信息参见 [Understanding API keys](https://supabase.com/docs/guides/getting-started/api-keys)。

:::note
使用旧版 `service_role` secret 的既有凭据仍然可用，但 Supabase 正在[逐步淘汰旧版 API key](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys)。请在 2026 年底旧版 key 被停用之前，用新的 secret key 替换旧版 secret。
:::

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account**，通过浏览器完成连接。
:::

托管式 OAuth2 使用权限表中的 **Supabase node and MCP server** 权限。若用自定义 OAuth2，则需创建一个 Supabase OAuth 应用，并在 n8n 中填入其客户端凭据。

### OAuth2 前置条件

开始之前，请确保：

* 你配合 Supabase 节点使用的项目已启用 Supabase [Data API](https://supabase.com/docs/guides/api)。
* 对于自定义 OAuth2，你的 Supabase 账户在该组织中拥有 **Owner** 或 **Administrator** 角色。Supabase 要求具备其中一种角色才能发布 OAuth 应用。
* 你的 Supabase 账户在每个要连接的项目上都拥有 **Owner** 或 **Administrator** 角色。n8n 需要此访问权限来创建托管 secret key。

更多关于组织和项目角色的信息，参见 Supabase 的 [access control 文档](https://supabase.com/docs/guides/platform/access-control)。

根据 OAuth 凭据的用途配置应用权限：

| Scope          | Supabase node only | Supabase node and MCP server |
| -------------- | ------------------ | ---------------------------- |
| Analytics      | No access          | Read-only                    |
| Database       | No access          | Read and write               |
| Edge Functions | No access          | Read and write               |
| Environment    | No access          | Read and write               |
| Organizations  | No access          | Read-only                    |
| Projects       | Read-only          | Read and write               |
| Secrets        | Read and write     | Read and write               |
| Storage        | No access          | Read and write               |

表中未列出的所有 scope 请保持 **No access**（无访问权限）。**Supabase node and MCP server** 列中的额外权限是 Supabase MCP 工具所需的，而非 Supabase 节点所需。

自定义 OAuth2 的配置步骤：

1. 在 n8n 中创建 **Supabase OAuth2 API** 凭据，并复制 **OAuth Redirect URL**。
2. 在 [Supabase dashboard](https://supabase.com/dashboard) 中选择你的组织，前往 **Organization Settings > OAuth Apps**。
3. 选择 **Publish OAuth app**。
4. 输入 **Application name** 和 **Website URL**。
5. 在 **Authorization callback URLs** 下，填入来自 n8n 的 **OAuth Redirect URL**。
6. 按照与凭据用途相匹配的那一列设置应用权限。
7. 选择 **Confirm**。
8. 复制 **Client ID** 和 **Client Secret**。Supabase 只显示一次客户端 secret。
9. 在 n8n 凭据中填入 **Client ID** 和 **Client Secret**。
10. 选择 **Connect my account**，然后选择并授权你的 Supabase 组织。

n8n 会创建或复用一个名为 `n8n_managed_data_api` 的专用 Supabase secret key 来访问 Data API。如果希望 Supabase 节点持续可用，请不要删除该 key。

如果你修改了 OAuth 应用权限，请重新连接 n8n 凭据以应用新权限。

更多信息参见 Supabase 的 [OAuth app 指南](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration)与 [OAuth scopes 文档](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/oauth-scopes)。
