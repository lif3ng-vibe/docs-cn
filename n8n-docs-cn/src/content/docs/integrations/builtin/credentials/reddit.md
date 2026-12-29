---
title: "Reddit 凭据"
---


Reddit 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Reddit 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Reddit](/integrations/builtin/app-nodes/n8n-nodes-base-reddit/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Reddit](https://reddit.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Reddit 的开发者文档](https://support.reddithelp.com/hc/en-us/articles/14945211791892-Developer-Platform-Accessing-Reddit-Data)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**
* 一个 **Client Secret**

:::caution
**API 访问需要预先批准**

Reddit 已于 2025 年 11 月关闭了公开数据 API 的自助访问。现在，创建新应用前需要 Reddit 人工审批。请阅读 Reddit 的 [Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy)，并通过 [Reddit 的 Developer Support 表单](https://support.reddithelp.com/hc/en-us/requests/new?ticket_form_id=14868593862164)提交申请。
:::

获批后，创建一个[第三方应用](https://www.reddit.com/prefs/apps)。访问上面的链接，或前往你的 **profile > Settings > Privacy > Third-party app authorizations > are you a developer? create an app**，并使用以下设置：

* 把 n8n 的 **OAuth Callback URL** 复制过来，作为应用的 **redirect uri**。
* 应用的 client ID 会显示在应用名称下方。复制它，并填入 n8n 的 **Client ID**。
* 复制应用的 **secret**，并填入 n8n 的 **Client Secret**。
