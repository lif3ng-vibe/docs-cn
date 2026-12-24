---
title: "Bitly 凭据"
---


Bitly 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Bitly 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Bitly](/integrations/builtin/app-nodes/n8n-nodes-base-bitly/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Bitly](https://www.bitly.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Bitly 的 API 文档](https://dev.bitly.com/)。

## 使用 API token <a id="using-api-token"></a>

要配置此凭据，你需要：

* 一个 **Access Token**：登录后，前往 [Settings > Developer Settings > API](https://app.bitly.com/settings/api/) 生成一个 Access Token。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，或想了解 OAuth web 流程的更多细节，参见 [Bitly API Authentication 文档](https://dev.bitly.com/docs/getting-started/authentication/)。
