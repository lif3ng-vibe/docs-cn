---
title: "ServiceNow 凭据"
---


ServiceNow 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 ServiceNow 的身份验证。

这些凭据可用于以下节点的身份验证：

* [ServiceNow](/integrations/builtin/app-nodes/n8n-nodes-base-servicenow/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [ServiceNow](https://developer.servicenow.com/dev.do#!/reference) 开发者账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Basic auth
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [ServiceNow 的 API 文档](https://developer.servicenow.com/dev.do#!/reference/api/washingtondc/rest/)。

## 使用 basic auth <a id="using-basic-auth"></a>

配置此凭据需要：

* 一个 **User** 名称：输入你的 ServiceNow 用户名。
* 一个 **Password**：输入你的 ServiceNow 密码。
* 一个 **Subdomain**：你的 servicenow 实例的子域包含在实例 URL 中：`https://<subdomain>.service-now.com/`。例如，完整 URL 为 `https://dev99890.service-now.com` 时，子域就是 `dev99890`。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**：注册新应用后生成。
* 一个 **Client Secret**：注册新应用后生成。
* 一个 **Subdomain**：你的 servicenow 实例的子域包含在实例 URL 中：`https://<subdomain>.service-now.com/`。例如，完整 URL 为 `https://dev99890.service-now.com` 时，子域就是 `dev99890`。

要生成 **Client ID** 和 **Client Secret**，在 **System OAuth > Application Registry > New > Create an OAuth API endpoint for external clients** 中注册一个新应用。为你的应用使用以下设置：

* 复制 **Client ID**，填入你的 n8n 凭据。
* 输入一个 **Client Secret**，或留空以自动生成随机 secret。把这个 secret 填入你的 n8n 凭据。
* 复制 n8n 的 **OAuth Redirect URL**，将其添加为 **Redirect URL**。

更多信息参见 [How to setup OAuth2 authentication for RESTMessageV2 integrations](https://www.servicenow.com/community/in-other-news/how-to-setup-oauth2-authentication-for-restmessagev2/ba-p/2271823)。
