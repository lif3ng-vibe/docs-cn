---
title: "Webex by Cisco 凭据"
---


Webex by Cisco 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Webex by Cisco 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Webex by Cisco](/integrations/builtin/app-nodes/n8n-nodes-base-ciscowebex/)
* [Webex by Cisco Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-ciscowebextrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Webex by Cisco](https://www.webex.com/) 账户（这通常会自动附带[开发者账户访问权限](https://developer.webex.com)）。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Webex 的 API 文档](https://developer.webex.com/docs/getting-started)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

在 OAuth 凭据中，你只需输入凭据名称并点击 **Connect my account** 按钮，即可把 Webex by Cisco 账户连接到 n8n。
:::

如果需要从零开始配置 OAuth2，你需要创建一个集成（integration）才能使用此凭据。入门操作参见 [Webex Registering your Integration 文档](https://developer.webex.com/docs/integrations#registering-your-integration) 中的说明。

n8n 建议为你的集成使用以下 **Scopes**：

* `spark:rooms_read`
* `spark:messages_write`
* `spark:messages_read`
* `spark:memberships_read`
* `spark:memberships_write`
* `meeting:recordings_write`
* `meeting:recordings_read`
* `meeting:preferences_read`
* `meeting:schedules_write`
* `meeting:schedules_read`
