---
title: "Atlassian 凭据"
---


Atlassian 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Atlassian 的身份验证。

**Atlassian OAuth2 API** 凭据是面向 [Atlassian Cloud](https://www.atlassian.com/) 的通用 OAuth2 凭据。

:::note
**如何选择凭据类型**

产品专属凭据 [Jira SW Cloud OAuth2 API](/integrations/builtin/credentials/jira/) 和 [Confluence Cloud OAuth2 API](/integrations/builtin/credentials/confluence/) 都基于此凭据构建，是 Jira 和 Confluence 节点的正确选择：它们会申请这些节点所需的 scopes。对于高级场景（例如搭配 HTTP Request 节点、由你自己定义 scopes），使用通用的 **Atlassian OAuth2 API** 凭据。
:::

## 前置条件

* 一个 [Atlassian Cloud](https://www.atlassian.com/) 站点，对应你要访问的产品，例如 Jira 或 Confluence。
* 可以访问 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)。

## 支持的身份验证方式

* OAuth2

## 相关资源

更多关于该服务的信息，参见 Atlassian 文档中的 [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)。

## 使用 OAuth2

要配置此凭据，你需要一个 [Atlassian Cloud](https://www.atlassian.com/) 站点，并能访问 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)。

然后：

1. 打开 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)，选择 **Create** > **OAuth 2.0 integration**。
2. 为应用输入 **Name** 并同意条款，然后选择 **Create**。
3. 在左侧边栏选择 **Authorization**。
4. 在 **OAuth 2.0 (3LO)** 旁边，选择 **Add**。
5. 在 n8n 中复制 **OAuth Redirect URL**。
6. 将该 URL 粘贴到 Atlassian Developer Console 的 **Callback URL** 字段中。
7. 选择 **Save changes**。
8. 在左侧边栏选择 **Permissions**，然后在你要访问的每个产品的 API 旁选择 **Add**，例如 **Jira API** 或 **Confluence API**。
9. 在你添加的每个 API 旁选择 **Configure**，然后选择 **Edit Scopes** 并启用你计划申请的 scopes。
10. 在左侧边栏选择 **Settings**。
11. 复制 **Client ID**，粘贴到 n8n 中。
12. 复制 **Secret**，作为 **Client Secret** 粘贴到 n8n 中。
13. 在 **Scope** 中以空格分隔的方式输入要申请的 scopes，例如 `read:jira-work read:page:confluence offline_access`。
14. 选择 **Connect my account**，按提示完成 OAuth2 流程。

:::caution
**在应用上启用所有申请的 scope**

如果凭据申请的 scope 未在你的 OAuth 应用上启用，Atlassian 会拒绝授权请求。在 n8n 的 **Scope** 字段中填入的每个 scope，都必须同时在应用上启用（在 Atlassian Developer Console 的 **Permissions** > **Edit Scopes** 下）。`offline_access` 是例外：只要申请，Atlassian 会自动授予，所以只需填入 **Scope** 字段即可。刷新 token 需要用到它，这样连接才能持续可用，无需你重新登录。
:::

可用 scopes 参见 Atlassian 文档中的 [Jira scopes](https://developer.atlassian.com/cloud/jira/platform/scopes-for-oauth-2-3LO-and-forge-apps/) 和 [Confluence scopes](https://developer.atlassian.com/cloud/confluence/scopes-for-oauth-2-3LO-and-forge-apps/)。
