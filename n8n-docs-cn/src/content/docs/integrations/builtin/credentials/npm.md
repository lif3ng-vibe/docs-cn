---
title: "npm 凭据"
---


npm 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 npm 的身份验证。

这些凭据可用于以下节点的身份验证：

* [npm](/integrations/builtin/app-nodes/n8n-nodes-base-npm/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [npm](https://www.npmjs.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [npm 的外部集成文档](https://docs.npmjs.com/integrations/integrating-npm-with-external-services)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要：

* 一个 **Access Token**：在个人菜单中选择 **Access Tokens** 创建 access token。更详细的操作说明参见 npm 的 [Creating and viewing access tokens 文档](https://docs.npmjs.com/creating-and-viewing-access-tokens)。
* 一个 **Registry URL**：如果你使用自定义 npm registry，把 **Registry URL** 更新为该自定义 registry。否则保留公共 registry 的值。
