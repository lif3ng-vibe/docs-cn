---
title: "Formstack Trigger 凭据"
---


Formstack Trigger 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Formstack Trigger 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Formstack Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-formstacktrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Formstack](https://www.formstack.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Formstack 的 API 文档](https://developers.formstack.com/reference/api-overview)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要：

* 一个 API **Access Token**：要生成 Access Token，在 Formstack 中[创建一个新应用](https://www.formstack.com/admin/apiKey/main)，填写以下信息：
  * **Redirect URI**：对于 n8n Cloud 实例，填 `https://oauth.n8n.cloud/oauth2/callback`。
    * 对于自托管的 n8n 实例，按 `https://<n8n_url>/rest/oauth2-credential/callback` 格式填入你 n8n 实例的 OAuth 回调 URL。例如 `https://localhost:5678/rest/oauth2-credential/callback`。
  * **Platform**：选择 **Website**。

创建应用后，从应用列表中复制 access token，或选择该应用查看详情后复制。

更详细的说明参见 [Formstack 的 API Authorization 文档](https://developers.formstack.com/reference/api-overview#obtaining-an-api-key-oauth2-access-token)。

:::note
**Access token 权限**

Formstack 把 access token 绑定到某个 Formstack 用户。access token 遵循 Formstack（应用内）的用户权限。
:::

## 使用 OAuth2 <a id="using-oauth2"></a>

要配置此凭据，你需要：

* 一个 **Client ID**
* 一个 **Client Secret**

要生成这两者，需要在 Formstack 中[创建一个新应用](https://www.formstack.com/admin/apiKey/main)，填写以下信息：

* **Redirect URI**：把 n8n 凭据中的 **OAuth Redirect URL** 复制到这里填写。
  * 对于自托管的 n8n 实例，按 `https://<n8n_url>/rest/oauth2-credential/callback` 格式填入你 n8n 实例的 OAuth 回调 URL。例如 `https://localhost:5678/rest/oauth2-credential/callback`。
* **Platform**：选择 **Website**。

创建应用后，在应用列表中选择它查看 **Application Details**。复制 **Client ID** 和 **Client Secret**，填入 n8n。两项都填好后，选择 **Connect my account** 按钮，开始 OAuth2 流程和授权过程。

更详细的说明参见 [Formstack 的 API Authorization 文档](https://developers.formstack.com/reference/api-overview#obtaining-an-api-key-oauth2-access-token)。

:::note
**Access token 权限**

Formstack 把 access token 绑定到某个 Formstack 用户。access token 遵循 Formstack（应用内）的用户权限。
:::

