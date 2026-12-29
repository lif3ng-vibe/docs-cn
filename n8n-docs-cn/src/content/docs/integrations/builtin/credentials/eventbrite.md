---
title: "Eventbrite 凭据"
---


Eventbrite 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Eventbrite 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Eventbrite Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-eventbritetrigger/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Eventbrite](https://www.eventbrite.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API private key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Eventbrite 的 API 文档](https://www.eventbrite.com/platform/new/api)。

## 使用 API private key <a id="using-api-private-key"></a>

要配置此凭据，你需要：

* 一个 **Private Key**：生成 Private Token 的详细步骤参见 [Eventbrite API Authentication Get a Private Token 文档](https://www.eventbrite.com/platform/new/api#/introduction/authentication/1.-get-a-private-token)。把这个 private token 作为 n8n 凭据中的 **Private Key** 使用。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

如果你需要从零开始配置 OAuth2，或想了解更多 OAuth web 流程的细节，参见 [Eventbrite API authentication For App Partners 文档](https://www.eventbrite.com/platform/new/api#/introduction/authentication/2.-\(for-app-partners\)-authorize-your-users)中的说明来设置 OAuth。

