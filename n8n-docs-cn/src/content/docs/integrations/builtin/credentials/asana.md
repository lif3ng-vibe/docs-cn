---
title: "Asana 凭据"
---


Asana 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Asana 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Asana](/integrations/builtin/app-nodes/n8n-nodes-base-asana/)
* [Asana Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-asanatrigger/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Asana 的 Developer Guides](https://developers.asana.com/docs/overview)。

## 使用 Access token <a id="using-access-token"></a>

要配置此凭据，你需要一个 [Asana](https://asana.com/) 账户，以及：

* 一个 Personal **Access Token**（PAT）

获取 PAT 的步骤：

1. 打开 Asana 的 [developer console](https://app.asana.com/0/my-apps)。
2. 在 **Personal access tokens** 部分，选择 **Create new token**。
3. 输入 **Token name**，例如 `n8n integration`。
4. 勾选同意 **Asana API terms** 的复选框。
5. 选择 **Create token**。
6. 复制该 token，作为 **Access Token** 填入你的 n8n 凭据。

更多信息参见 [Asana Quick start guide](https://developers.asana.com/docs/quick-start#setup)。

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要一个 [Asana](https://asana.com/) 账户。

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你是[自托管](/deploy/host-n8n/) n8n，需要先注册一个应用才能设置 OAuth：

1. 打开 Asana 的 [developer console](https://app.asana.com/0/my-apps)。
2. 在 **My apps** 部分，选择 **Create new app**。
3. 为应用输入 **App name**，例如 `n8n integration`。
4. 为应用选择一个用途。
5. 勾选同意 **Asana API terms** 的复选框。
6. 选择 **Create app**。页面会跳转到应用的 **Basic Information**。
7. 从左侧菜单中选择 **OAuth**。
8. 在 n8n 中复制 **OAuth Redirect URL**。
9. 在 Asana 中选择 **Add redirect URL**，并输入你从 n8n 复制的 URL。
10. 从 Asana 复制 **Client ID**，填入你的 n8n 凭据。
11. 从 Asana 复制 **Client Secret**，填入你的 n8n 凭据。

更多信息参见 [Asana OAuth register an application 文档](https://developers.asana.com/docs/oauth#register-an-application)。
