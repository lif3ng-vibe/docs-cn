---
title: "Airtable 凭据"
---


Airtable 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Airtable 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Airtable](/integrations/builtin/app-nodes/n8n-nodes-base-airtable/)
* [Airtable Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-airtabletrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Airtable](https://airtable.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Personal Access Token（PAT）
* OAuth2

:::caution
**功能可用性**

n8n 过去为 Airtable 提供的 API key 身份验证方式已被弃用。Airtable 已于 2024 年 2 月[全面弃用这些密钥](https://support.airtable.com/v1/docs/airtable-api-deprecation-guidelines)。如果你之前使用的是 Airtable API 凭据，请改用 Airtable Personal Access Token 或 Airtable OAuth2 凭据。n8n 建议优先使用 Personal Access Token。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Airtable 的 API 文档](https://airtable.com/developers/web/api/authentication)。

## 使用 personal access token <a id="using-personal-access-token"></a>

要配置此凭据，你需要：

* 一个 Personal **Access Token**（PAT）

创建 PAT 的步骤：

1. 前往 Airtable Builder Hub 的 [Personal access tokens](https://airtable.com/create/tokens) 页面。
2. 选择 **+ Create new token**。Airtable 会打开 **Create personal access token** 页面。
3. 为 token 输入一个 **Name**，例如 `n8n credential`。
4. 为 token 添加 **Scopes**。更多信息参见 Airtable 的 [Scopes](https://airtable.com/developers/web/api/scopes) 指南。n8n 建议使用以下 scopes：
   * `data.records:read`
   * `data.records:write`
   * `schema.bases:read`
5. 为 token 选择 **Access**。可以选择单个 base、多个 base（甚至来自不同 workspace 的 base）、你拥有的某个 workspace 中当前及未来的所有 base，或你拥有的任意 workspace 中的所有 base（包括未来新增的 base/workspace）。
6. 选择 **Create token**。
7. Airtable 会打开一个显示 token 的弹窗。复制该 token，作为 **Access Token** 填入你的 n8n 凭据。

更多信息参见 Airtable 的 [Find/create PATs 文档](https://support.airtable.com/v1/docs/creating-personal-access-tokens)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你是[自托管 n8n](/deploy/host-n8n/)，你需要：

* 一个 **OAuth Redirect URL**
* 一个 **Client ID**
* 一个 **Client Secret**

生成这些信息需要注册一个新的 Airtable 集成：

1. 打开你的 Airtable Builder Hub [**OAuth integrations**](https://airtable.com/create/oauth) 页面。
2. 选择 **Register new OAuth integration** 按钮。
3. 为你的 OAuth 集成输入一个名称。
4. 从你的 n8n 凭据中复制 **OAuth Redirect URL**。
5. 将该重定向 URL 粘贴到 Airtable 的 **OAuth redirect URL** 中。
6. 选择 **Register integration**。
7. 在接下来的页面中，复制 Airtable 中的 **Client ID**，粘贴到 n8n 凭据的 **Client ID** 中。
8. 在 Airtable 中，选择 **Generate client secret**。
9. 复制 client secret，粘贴到 n8n 凭据的 **Client Secret** 中。
10. 在 Airtable 中选择以下 scopes：
    * `data.records:read`
    * `data.records:write`
    * `schema.bases:read`
11. 在 Airtable 中选择 **Save changes**。
12. 在你的 n8n 凭据中，选择 **Connect my account**。会打开一个 **Grant access** 弹窗。
13. 按照指引选择你要操作的 base（或全部 base）。
14. 选择 **Grant access** 完成连接。

注册新 OAuth 集成的步骤参见 [Airtable Register a new integration 文档](https://airtable.com/developers/web/guides/oauth-integrations)。
