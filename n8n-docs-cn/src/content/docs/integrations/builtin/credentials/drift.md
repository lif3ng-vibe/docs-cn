---
title: "Drift 凭据"
---


Drift 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Drift 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Drift](/integrations/builtin/app-nodes/n8n-nodes-base-drift/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Drift](https://www.drift.com/) 账户。
* [创建一个 Drift app](https://devdocs.drift.com/docs/quick-start#3-install-it-to-your-drift-account-)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API personal access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Drift 的 API 文档](https://devdocs.drift.com/docs/using-drift-apis)。

## 使用 API personal access token <a id="using-api-personal-access-token"></a>

要配置此凭据，你需要：

* 一个 **Personal Access Token**：要获取 token，先[创建一个 Drift app](https://devdocs.drift.com/docs/quick-start#3-install-it-to-your-drift-account-)，然后[安装该 app](https://devdocs.drift.com/docs/quick-start#3-install-it-to-your-drift-account-) 生成 OAuth Access token。把它作为 **Personal Access Token** 填入 n8n 凭据。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，或想了解更多 OAuth web 流程的细节，参见 [Drift Authentication and Scopes 文档](https://devdocs.drift.com/docs/authentication-and-scopes)中的说明，为你的应用设置 OAuth。

