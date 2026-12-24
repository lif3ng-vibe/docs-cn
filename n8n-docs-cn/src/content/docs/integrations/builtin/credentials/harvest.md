---
title: "Harvest 凭据"
---


Harvest 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Harvest 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Harvest](/integrations/builtin/app-nodes/n8n-nodes-base-harvest/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Harvest](https://www.getharvest.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Harvest 的 API 文档](https://help.getharvest.com/api-v2/)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 一个 Personal **Access Token**：创建 personal access token 的步骤参见 [Harvest Personal Access Token Authentication 文档](https://help.getharvest.com/api-v2/authentication-api/authentication/authentication/#personal-access-tokens)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器连接。
:::

如果你需要从零开始配置 OAuth2，或想更深入了解 OAuth web 流程中发生了什么，请参考 [Harvest OAuth2 文档](https://help.getharvest.com/api-v2/authentication-api/authentication/authentication/#oauth2-application) 中的说明来设置 OAuth。
