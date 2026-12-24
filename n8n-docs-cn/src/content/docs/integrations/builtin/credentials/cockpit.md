---
title: "Cockpit 凭据"
---


Cockpit 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Cockpit 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Cockpit](/integrations/builtin/app-nodes/n8n-nodes-base-cockpit/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Cockpit](https://getcockpit.com/) 账户。
* 搭建一个 [Cockpit 自托管实例](https://getcockpit.com/documentation/core/quickstart/installation)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Cockpit 的 API 文档](https://getcockpit.com/documentation/core/api/introduction)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要：

* 你的 **Cockpit URL**：你访问 Cockpit 实例所用的 URL
* 一个 **Access Token**：创建 API token 的操作说明参见 [Cockpit Managing tokens 文档](https://getcockpit.com/documentation/core/api/authentication/#managing-tokens)。将 **API token** 用作 n8n 的 **Access Token**。
