---
title: "Intercom 凭据"
---


Intercom 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Intercom 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Intercom](/integrations/builtin/app-nodes/n8n-nodes-base-intercom/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Intercom](https://www.intercom.com/) 开发者账户。
* 在你的开发者中心[创建一个应用](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Intercom 的 API 文档](https://developers.intercom.com/docs/references/introduction/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：[创建应用](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication/)时 Intercom 会自动生成一个 **Access Token**。把这个 **Access Token** 用作 n8n 的 **API Key**。更详细的步骤参见 [How to get your Access Token](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication/#how-to-get-your-access-token)。
