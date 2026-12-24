---
title: "PagerDuty 凭据"
---


PagerDuty 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 PagerDuty 的身份验证。

这些凭据可用于以下节点的身份验证：

* [PagerDuty](/integrations/builtin/app-nodes/n8n-nodes-base-pagerduty/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [PagerDuty](https://pagerduty.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [PagerDuty 的 API 文档](https://developer.pagerduty.com/docs/531092d4c6658-rest-api-v2-overview)。

## 使用 API token <a id="using-api-token"></a>

要配置此凭据，你需要：

* 一个通用访问 **API Token**：前往 **Integrations > Developer Tools > API Access Keys > Create New API Key** 生成 API token。更多信息参见 [Generate a General Access REST API key](https://support.pagerduty.com/docs/api-access-keys#generate-a-general-access-rest-api-key)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详细信息。选择 **Connect my account**，即可通过浏览器完成连接。
:::

如果需要从零开始配置 OAuth2，请[注册一个新的 PagerDuty 应用](https://developer.pagerduty.com/docs/dd91fbd09a1a1-register-an-app)。

注册应用时使用以下设置：

* 在 **Category** 下拉列表中，选择 **Infrastructure Automation**。
* 在 **Functionality** 部分，选择 **OAuth 2.0**。

**Save** 应用后，打开应用详情并[编辑应用配置](https://developer.pagerduty.com/docs/dd91fbd09a1a1-register-an-app#editing-your-app-configuration)，使用以下设置：

* 在 **OAuth 2.0** 部分，选择 **Add**。
* 复制 n8n 的 **OAuth Callback URL**，粘贴到 **Redirect URL** 字段中。
* 从 PagerDuty 复制 **Client ID** 和 **Client Secret**，添加到你的 n8n 凭据中。
* 从 **Set Permission Scopes** 下拉列表中选择 **Read/Write**。

可用功能的更多信息参见 [App functionality](https://developer.pagerduty.com/docs/b25fd1b8acb1b-app-functionality) 中的说明。OAuth 流程的更多信息参见 PagerDuty 的 [OAuth Functionality 文档](https://developer.pagerduty.com/docs/f59fdbd94ceab-o-auth-functionality)。
