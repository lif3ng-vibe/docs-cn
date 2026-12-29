---
title: "Confluence 凭据"
---


Confluence 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Confluence 的身份验证。

在 n8n 中，使用 **Confluence Cloud OAuth2 API** 凭据完成 [Confluence Cloud](https://www.atlassian.com/software/confluence) 的身份验证。

## 前置条件

* 一个 [Confluence Cloud](https://www.atlassian.com/software/confluence) 站点。
* 可以访问 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)。

## 支持的身份验证方式

* OAuth2

## 相关资源

更多关于该服务的信息，参见 Atlassian 文档中的 [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/) 和 [Confluence scopes for OAuth 2.0 (3LO) and Forge apps](https://developer.atlassian.com/cloud/confluence/scopes-for-oauth-2-3LO-and-forge-apps/)。

## 使用 OAuth2

要配置此凭据，你需要一个 [Confluence Cloud](https://www.atlassian.com/software/confluence) 站点，并能访问 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)。

然后：

1. 打开 [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)，选择 **Create** > **OAuth 2.0 integration**。
2. 为应用输入 **Name** 并同意条款，然后选择 **Create**。
3. 在左侧边栏选择 **Authorization**。
4. 在 **OAuth 2.0 (3LO)** 旁边，选择 **Add**。
5. 在 n8n 中复制 **OAuth Redirect URL**。
6. 将该 URL 粘贴到 Atlassian Developer Console 的 **Callback URL** 字段中。
7. 选择 **Save changes**。
8. 在左侧边栏选择 **Permissions**，然后在 **Confluence API** 旁选择 **Add**。
9. 在 **Confluence API** 旁选择 **Configure** > **Edit Scopes**。在细粒度 scopes 下启用以下 scopes，然后保存修改：
   * `read:page:confluence`
   * `write:page:confluence`
   * `read:hierarchical-content:confluence`
   * `read:space:confluence`
   * `read:attachment:confluence`
   * `read:comment:confluence`
   * `read:label:confluence`
   * `read:content-details:confluence`
   * `write:attachment:confluence`
   * `delete:attachment:confluence`
   * `write:comment:confluence`
   * `delete:comment:confluence`
   * `write:label:confluence`
   * `delete:page:confluence`
10. 在左侧边栏选择 **Settings**。
11. 复制 **Client ID**，粘贴到 n8n 中。
12. 复制 **Secret**，作为 **Client Secret** 粘贴到 n8n 中。
13. 选择 **Connect my account**，按提示完成 OAuth2 流程。

:::note
**选择站点**

凭据不存储 Confluence 站点。站点改在 Confluence 节点的 **Site** 参数中选择：从连接可访问的站点列表中挑选，或粘贴站点 URL。如果连接恰好只能访问一个站点，可以把 **Site** 留空，节点会自动使用它。
:::

:::caution
**在应用上启用所有申请的 scope**

如果凭据申请的 scope 未在你的 OAuth 应用上启用，Atlassian 会拒绝授权请求。请确保在 Atlassian Developer Console 中启用上面列出的所有 scopes。凭据还会申请 `offline_access`，只要申请，Atlassian 会自动授予。刷新 token 需要用到它，这样连接才能持续可用，无需你重新登录。
:::

### 自定义 Scopes

默认情况下，凭据会申请上面列出的 scopes。要更改申请的 scopes，请开启 **Custom Scopes** 并编辑以空格分隔的 scope 列表。你在 Atlassian Developer Console 的 OAuth 应用上必须启用所申请的每个 scope。

更多信息参见 Atlassian 文档中的 [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)。
