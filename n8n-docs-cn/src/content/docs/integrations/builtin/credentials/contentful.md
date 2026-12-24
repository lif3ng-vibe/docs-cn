---
title: "Contentful 凭据"
---


Contentful 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Contentful 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Contentful](/integrations/builtin/app-nodes/n8n-nodes-base-contentful/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Contentful](https://www.contentful.com/) 账户。
* 创建一个 [Contentful space](https://www.contentful.com/help/getting-started/contentful-101/#step-2-create-a-space)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Contentful 的 API 文档](https://www.contentful.com/developers/docs/references/)。

## 使用 API access token <a id="using-api-access-token"></a>

要配置此凭据，你需要：

* 你的 Contentful **Space ID**：生成 token 时会显示 Space ID；也可以参见 [Contentful Find space ID 文档](https://www.contentful.com/help/spaces/find-space-id/) 查看 Space ID。
* 一个 **Content Delivery API Access Token**：如果要使用 [Content Delivery API](https://www.contentful.com/developers/docs/references/content-delivery-api/) 则必填。不使用该 API 时留空。
* 一个 **Content Preview API Access Token**：如果要使用 [Content Preview API](https://www.contentful.com/developers/docs/references/content-preview-api/) 则必填。不使用该 API 时留空。

在 Contentful 的 **Settings > API keys** 中查看并生成 access token。Contentful 会在单个 key 中同时生成 Content Delivery API 和 Content Preview API 的 token。详细操作说明参见 [Contentful API 身份验证文档](https://www.contentful.com/developers/docs/references/authentication/)。
