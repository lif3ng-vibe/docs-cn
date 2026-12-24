---
title: "Jira 凭据"
---


Jira 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Jira 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Jira](/integrations/builtin/app-nodes/n8n-nodes-base-jira/)
* [Jira Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-jiratrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Jira](https://www.atlassian.com/software/jira) Software Cloud 或 Server 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* [SW Cloud OAuth2](#using-sw-cloud-oauth2)：配合 [Jira Software Cloud](https://www.atlassian.com/software/jira) 做 OAuth2 身份验证时使用。
* [SW Cloud API token](#using-sw-cloud-api-token)：配合 [Jira Software Cloud](https://www.atlassian.com/software/jira) 使用。
* [SW Server 账户](#using-sw-server-account)：配合 [Jira Software Server](https://www.atlassian.com/software/jira/download.) 使用。

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Jira 的 API 文档](https://developer.atlassian.com/cloud/jira/platform/rest/v2/intro/#about)。

## 使用 SW Cloud OAuth2 <a id="using-sw-cloud-oauth2"></a>

配置此凭据需要一个 [Jira Software Cloud](https://www.atlassian.com/software/jira) 账户，并能访问 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)。

然后：

1. 打开 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)，选择 **Create** > **OAuth 2.0 integration**。
2. 为应用输入一个 **Name**，同意条款，然后选择 **Create**。
3. 在左侧边栏选择 **Authorization**。
4. 在 **OAuth 2.0 (3LO)** 旁选择 **Add**。
5. 在 n8n 中复制 **OAuth Redirect URL**。
6. 把该 URL 粘贴到 Atlassian Developer Console 的 **Callback URL** 字段中。
7. 选择 **Save changes**。
8. 在左侧边栏选择 **Permissions**，然后在 **Jira API** 旁选择 **Add**。
9. 在 **Jira API** 旁选择 **Configure** > **Edit Scopes**。至少启用以下 scope，然后保存修改：
   * `read:jira-user`
   * `read:jira-work`
   * `write:jira-work`
   * `manage:jira-webhook`
10. 在左侧边栏选择 **Settings**。
11. 复制 **Client ID** 并粘贴到 n8n 中。
12. 复制 **Secret**，作为 n8n 中的 **Client Secret** 粘贴。
13. 填入你访问 Jira 的 **Site URL**，例如 `https://example.atlassian.net`。
14. 选择 **Connect to Jira SW Cloud**，按提示完成 OAuth2 流程。

:::note
**创建和删除用户需要额外的 scope**

Jira 节点的 **User > Create** 和 **User > Delete** 操作调用的端点需要 `manage:jira-configuration` scope，而它不在默认 scope 之列。要使用这些操作，请在 Atlassian Developer Console 中为你的 OAuth 应用启用 `manage:jira-configuration`，在凭据中打开 **Custom Scopes**，把该 scope 加入列表，然后重新连接。其他所有 Jira 节点操作用默认 scope 即可。
:::

:::caution
**在应用上启用全部被请求的 scope**

如果凭据请求的 scope 未在你的 OAuth 应用上启用，Atlassian 会拒绝授权请求。请确保在 Atlassian Developer Console 中启用上面列出的所有 scope。凭据还会请求 `offline_access`，Atlassian 会在请求时自动授予。刷新 token 需要它，这样连接无需你重新登录也能一直保持可用。
:::

更多信息参见 Atlassian 文档中的 [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)。

## 使用 SW Cloud API token <a id="using-sw-cloud-api-token"></a>

配置此凭据需要一个 [Jira Software Cloud](https://www.atlassian.com/software/jira) 账户。

然后：

1. 登录你的 Atlassian 个人资料 > **Security > API tokens** 页面，或用这个[链接](https://id.atlassian.com/manage-profile/security/api-tokens)直达。
2. 选择 **Create API Token**。
3. 为 token 输入一个 **Name**，例如 `n8n integration`。
4. 设置一个 **Expires on** 日期，或保留默认日期。
5. 选择 **Create**。
6. 复制 API token。
7. 在 n8n 中填入与你的 Jira 账户关联的 **Email** 地址。
8. 把复制的 API token 作为 **API Token** 粘贴。
9. 填入你访问 Jira 的 **Domain**，例如 `https://example.atlassian.net`。

更多信息参见 [Manage API tokens for your Atlassian account](https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/)。

:::note
**新 token**

新 token 可能要等最多一分钟才生效。如果凭据第一次验证失败，等一分钟再重试。
:::

## 使用 SW Server 账户 <a id="using-sw-server-account"></a>

配置此凭据需要一个 [Jira Software Server](https://www.atlassian.com/software/jira/download.) 账户。

然后：

1. 填入与你的 Jira 账户关联的 **Email** 地址。
2. 填入你的 Jira 账户 **Password**。
3. 填入你访问 Jira 的 **Domain**。
