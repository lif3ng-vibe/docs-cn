---
title: "ClickUp 凭据"
---


ClickUp 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 ClickUp 的身份验证。

这些凭据可用于以下节点的身份验证：

* [ClickUp](/integrations/builtin/app-nodes/n8n-nodes-base-clickup/)
* [ClickUp Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-clickuptrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [ClickUp 的文档](https://clickup.com/api/)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要一个 [ClickUp](https://www.clickup.com/) 账户，以及：

* 一个 Personal API **Access Token**

获取个人 API token 的步骤：

1. 如果你使用 ClickUp 2.0，在左下角选择你的头像，然后选择 **Apps**。如果你使用 ClickUp 3.0，在右上角选择你的头像，选择 **Settings**，向下滚动并在侧边栏中选择 **Apps**。
2. 在 **API Token** 下，选择 **Generate**。
3. 复制你的 **Personal API token**，作为 **Access Token** 填入你的 n8n 凭据。

更多信息参见 [ClickUp 的 Personal Token 文档](https://clickup.com/api/developer-portal/authentication#personal-token)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你是[自托管](/deploy/host-n8n/) n8n，需要创建一个 OAuth 应用：

1. 在 ClickUp 中选择你的头像，然后选择 **Integrations**。
2. 选择 **ClickUp API**。
3. 选择 **Create an App**。
4. 为应用输入一个 **Name**。
5. 在 n8n 中复制 **OAuth Redirect URL**，将其作为你的 ClickUp 应用的 **Redirect URL**。
6. 应用创建后，复制 **client\_id** 和 **secret**，填入你的 n8n 凭据。
7. 选择 **Connect my account**，按屏幕提示完成凭据连接。

更多信息参见 [ClickUp Oauth flow 文档](https://clickup.com/api/developer-portal/authentication#oauth-flow)。
