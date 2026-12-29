---
title: "Ghost 凭据"
---


Ghost 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Ghost 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Ghost](/integrations/builtin/app-nodes/n8n-nodes-base-ghost/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Ghost](https://ghost.org/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Admin API key
* Content API key

这两种 key 的生成步骤相同，但授权流程和 key 的格式不同，因此 n8n 把它们作为不同凭据分别存储。Content API 使用一个 API key；Admin API 使用一个 API key 来生成用于身份验证的 token。

## 相关资源 <a id="related-resources"></a>

关于 Admin API 服务的更多信息，参见 Ghost 的 [Admin API 文档](https://ghost.org/docs/admin-api/)。关于 Content API 服务的更多信息，参见 Ghost 的 [Content API 文档](https://ghost.org/docs/content-api/)。

## 使用 Admin API key <a id="using-admin-api-key"></a>

要配置此凭据，你需要：

* 你的 Ghost admin domain 的 **URL**。你的 [admin domain](https://ghost.org/docs/admin-api/#base-url) 可以与主域名不同，并且可以包含子目录。所有 Ghost(Pro) 博客的 admin domain 都是 `*.ghost.io` 域名，并且要求使用 https。
* 一个 **API Key**：要生成新的 API key，先创建一个新的 Custom Integration。更详细的说明参见 [Ghost Admin API Token Authentication Key 文档](https://ghost.org/docs/admin-api/#token-authentication)。复制 **Admin API Key**，作为 Ghost Admin n8n 凭据中的 **API Key** 使用。

## 使用 Content API key <a id="using-content-api-key"></a>

要配置此凭据，你需要：

* 你的 Ghost admin domain 的 **URL**。你的 [admin domain](https://ghost.org/docs/content-api/#url) 可以与主域名不同，并且可以包含子目录。所有 Ghost(Pro) 博客的 admin domain 都是 `*.ghost.io` 域名，并且要求使用 https。
* 一个 **API Key**：要生成新的 API key，先创建一个新的 Custom Integration。更详细的说明参见 [Ghost Content API Key 文档](https://ghost.org/docs/content-api/#key)。复制 **Content API Key**，作为 Ghost Content n8n 凭据中的 **API Key** 使用。

