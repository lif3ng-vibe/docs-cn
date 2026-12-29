---
title: "Storyblok 凭据"
---


Storyblok 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Storyblok 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Storyblok](/integrations/builtin/app-nodes/n8n-nodes-base-storyblok/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Storyblok](https://www.storyblok.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Content API key：用于只读访问
* Management API key：用于完整的 CRUD 操作

:::note
**Content API 支持**

n8n 仅支持 Content API v1。
:::

## 相关资源 <a id="related-resources"></a>

更多关于这些服务的信息，参见 Storyblok 的 [Content v1 API 文档](https://www.storyblok.com/docs/api/content-delivery/v1)和 [Management API 文档](https://www.storyblok.com/docs/api/management)。

## 使用 Content API key <a id="using-content-api-key"></a>

配置此凭据需要：

* 一个 Content **API Key**：前往你的 Storyblok 工作区的 **Settings > Access Tokens** 获取 API key。**Access Level** 选择 **Public**（`version=published`）或 **Preview**（`version-published` 和 `version=draft`）。把这个访问令牌作为你的 **API Key** 填入。更详细的操作说明参见 [How to retrieve and generate access tokens](https://www.storyblok.com/faq/retrieve-and-generate-access-tokens)。

关于每种 Access Level 支持的操作的更多信息，参见 [Content v1 API Authentication](https://www.storyblok.com/docs/api/content-delivery/v1#topics/authentication)。

## 使用 Management API key <a id="using-management-api-key"></a>

配置此凭据需要：

* 一个 **Personal Access Token**：前往 [**My Account**](https://app.storyblok.com/#!/me/account) **> Personal access tokens** 生成新的访问令牌。把这个访问令牌作为你的 **Personal Access Token** 填入。
