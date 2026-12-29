---
title: "Todoist 凭据"
---


Todoist 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Todoist 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Todoist](/integrations/builtin/app-nodes/n8n-nodes-base-todoist/)

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Todoist 的 REST API 文档](https://developer.todoist.com/rest/v2/#overview)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要一个 [Todoist](https://todoist.com/) 账户，以及：

* 一个 **API Key**

获取 **API Key** 的步骤：

1. 在 Todoist 中打开你的 [**Settings > Integrations**](https://app.todoist.com/app/settings/integrations)。
2. 选择 **Developer** 标签页。
3. 复制你的 **API token**，作为 **API Key** 填入 n8n 凭据。

更多信息参见 [Find your API token](https://todoist.com/help/articles/find-your-api-token-Jpzx9IIlB)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account**，通过浏览器完成连接。
:::

如果你在[自托管](/deploy/host-n8n/) n8n，也可以不用自己的 Todoist 应用直接连接。选择 **Automatic (recommended)**，再选择 **Connect my account**，n8n 会自动在 Todoist 完成注册。**Automatic (recommended)** 选项自 n8n 2.49.0 与 n8n 3.2.2 起可用。新建凭据默认使用该选项。既有凭据会保持 **Custom OAuth2**，直到你手动切换。更多信息参见 [Automatic OAuth client registration](/administer/manage-credentials/automatic-oauth-client-registration/)。

如果要改用你自己的 Todoist 应用，请选择 **Custom OAuth2**。此时需要一个 [Todoist](https://todoist.com/) 账户，以及：

* **Client ID**
* **Client Secret**

两者都通过创建一个应用获得：

1. 打开 Todoist 的 [App Management Console](https://developer.todoist.com/appconsole.html)。
2. 选择 **Create a new app**。
3. 为应用输入 **App name**，例如 `n8n integration`。
4. 选择 **Create app**。
5. 复制 n8n 的 **OAuth Redirect URL**，填入 Todoist 的 **OAuth redirect URL**。
6. 从 Todoist 复制 **Client ID**，填入你的 n8n 凭据。
7. 从 Todoist 复制 **Client Secret**，填入你的 n8n 凭据。
8. 根据你的使用场景配置 Todoist 应用的其余部分。

更多信息参见 Todoist 的 [Authorization Guide](https://developer.todoist.com/guides/#authorization)。
