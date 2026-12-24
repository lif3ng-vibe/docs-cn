---
title: "Grist 凭据"
---


Grist 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Grist 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Grist](/integrations/builtin/app-nodes/n8n-nodes-base-grist/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Grist](https://getgrist.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Grist 的 API 文档](https://support.getgrist.com/api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：在 Grist 中打开账户菜单（右上角），然后进入 **Account settings** > **Developer** 创建或复制你的 API key。更多信息参见 [Grist API authentication 文档](https://support.getgrist.com/rest-api/#authentication)。
* 一个 **Grist URL**。它让 n8n 指向你的 Grist 服务器：
  * 默认值 `https://api.getgrist.com` 适用于托管版 Grist（getgrist.com）上的任何账户。
  * 要把连接限定到单个团队，使用 `https://YOUR_TEAM.getgrist.com`。
  * 自托管实例则使用其 URL（例如 `https://grist.example.com`）。

## 使用 OAuth2 <a id="using-oauth2"></a>

在自托管的 Grist 上，OAuth 应用属于[完整版 Grist](https://support.getgrist.com/self-managed/#how-do-i-enable-the-full-edition-of-grist) 的一部分。如果你的实例不提供该功能，请改用 API key。

配置此凭据需要：

* 一个 **Client ID**：注册 OAuth 应用时由 Grist 提供。
* 一个 **Client Secret**：注册 OAuth 应用时由 Grist 提供。
* 一个 **Grist URL**。它让 n8n 指向你的 Grist 服务器：
  * 默认值 `https://api.getgrist.com` 适用于托管版 Grist（getgrist.com）上的任何账户。
  * 要把连接限定到单个团队，使用 `https://YOUR_TEAM.getgrist.com`。
  * 自托管实例则使用其 URL（例如 `https://grist.example.com`）。

注册应用并连接的步骤：

1. 在 n8n 中开始创建 **Grist OAuth2 API** 凭据，并复制 **OAuth Redirect URL**。
2. 在 Grist 中打开账户菜单（右上角），然后进入 **Account settings** > **Developer**。
3. 在 **OAuth apps** 部分选择 **Register app**。输入 **Application name**（例如 `n8n`），并把 n8n 的重定向 URL 粘贴为 **Redirect URI**。
4. 选择这些 scope：`offline_access`、`doc:read` 和 `doc:write`。
5. 选择 **Register**，然后复制 **Client ID** 和 **Client Secret**。Grist 只会显示一次 secret。
6. 回到 n8n，填入 Client ID 和 Client Secret，然后选择 **Connect my account**。
7. 在 Grist 的授权页面上，选择此凭据可以访问的范围：**All documents (now and in the future)**，或选择 **Selected resources** 来挑选具体的文档、工作区或站点。然后选择 **Authorize**。

第 7 步中的选择会把凭据的权限收窄到 scope 之下。Grist 会在每次调用时强制执行：对授权范围之外文档的请求会失败，即使你自己能打开该文档。把凭据指向单个文档，是让工作流只访问所需数据的好办法。之后要更改选择，或单独撤销某个凭据的访问权限，请在 Grist 中进入 **Account settings** > **Authorized apps**。

授权的工作方式和管理方法参见 [Grist 的 connected apps 文档](https://support.getgrist.com/connected-apps/)，注册应用的详情参见 [Grist 的 OAuth apps 文档](https://support.getgrist.com/oauth-apps/)。

:::note
**用凭据请求的全部 scope 注册应用**

如果应用注册时未包含授权所请求的某个 scope，Grist 会拒绝该授权，连接会因 `invalid_scope` 错误而失败。如果你注册应用时使用的 scope 较少，请使用[自定义 scope](#setting-custom-scopes) 只请求这些 scope。
:::

:::note
**至少每月使用一次凭据**

Grist 的 refresh token 60 天后过期。只要工作流至少每 30 天运行一次，凭据就能一直有效。如果凭据闲置超过这个时间，请用 **Connect my account** 重新连接。API key 凭据不会过期。
:::

## 设置自定义 scope <a id="setting-custom-scopes"></a>

Grist OAuth2 凭据默认使用以下 scope：

* `offline_access`
* `doc:read`
* `doc:write`

要为凭据选择不同的 scope，请打开 **Custom Scopes** 开关并编辑 **Enabled Scopes** 列表。注意，scope 更严格时某些功能可能无法按预期工作。例如，没有 `doc:write` 的凭据可以读取记录，但无法创建、更新或删除记录。可用 scope 的完整列表参见 [Grist 的 OAuth scopes](https://support.getgrist.com/oauth-apps/#scopes)。
