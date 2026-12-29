---
title: "Discourse 凭据"
---


Discourse 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Discourse 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Discourse](/integrations/builtin/app-nodes/n8n-nodes-base-discourse/)

## 前置条件 <a id="prerequisites"></a>

* 自行托管一个 [Discourse](https://discourse.org/) 实例
* 在你托管的实例上创建一个账户，并确保你拥有管理员身份

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Discourse 的 API 文档](https://docs.discourse.org/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 你的 Discourse 实例的 **URL**，例如 `https://community.n8n.io`
* 一个 **API Key**：通过 Discourse 管理面板创建 API key。创建 API key 和指定用户名的步骤参见 [Discourse create and configure an API key 文档](https://meta.discourse.org/t/create-and-configure-an-api-key/230124)。
* 一个 **Username**：使用你自己的名称、`system` 或其他用户。

示例参见 [Discourse API 文档](https://docs.discourse.org/)的 Authentication 部分。

