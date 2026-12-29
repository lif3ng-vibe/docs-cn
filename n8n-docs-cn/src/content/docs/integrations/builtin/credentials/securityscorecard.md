---
title: "SecurityScorecard 凭据"
---


SecurityScorecard 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 SecurityScorecard 的身份验证。

这些凭据可用于以下节点的身份验证：

* [SecurityScorecard](/integrations/builtin/app-nodes/n8n-nodes-base-securityscorecard/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [SecurityScorecard](https://securityscorecard.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [SecurityScorecard 的开发者文档](https://securityscorecard.readme.io/docs/integrate-ratings-platform-services)和 [API 文档](https://securityscorecard.readme.io/reference/introduction)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个 **API Key**：通过以下两种方式之一生成 API key：
  * 以用户身份在 [**My Settings > API**](https://platform.securityscorecard.io/#/my-settings/api) 中生成。更多信息参见 [Get an API key](https://securityscorecard.readme.io/docs/getting-started#step-1-get-an-api-key)。
  * 以 bot 用户身份：查看该 bot 用户并选择 **create token**。更多信息参见 [Authenticate with a bot user](https://securityscorecard.readme.io/docs/authentication#)。
