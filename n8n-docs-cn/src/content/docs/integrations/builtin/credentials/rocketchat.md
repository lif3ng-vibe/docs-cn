---
title: "Rocket.Chat 凭据"
---


Rocket.Chat 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Rocket.Chat 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Rocket.Chat](/integrations/builtin/app-nodes/n8n-nodes-base-rocketchat/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Rocket.Chat](https://rocket.chat/) 账户。
* 你的账户必须拥有 `create-personal-access-tokens` 权限，才能生成个人访问令牌。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Rocket.Chat 的 API 文档](https://developer.rocket.chat/reference/api/rest-api)。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 你的 **User ID**：生成访问令牌时会显示。
* 一个 **Auth Key**：即你的个人访问令牌。要生成访问令牌，前往你的 **avatar > Account > Personal Access Tokens**。复制令牌，并填入 n8n 的 **Auth Key**。
* 你的 Rocket.Chat **Domain**：也称为默认 URL 或工作区 URL。

更多信息参见 [Personal Access Tokens](https://docs.rocket.chat/docs/manage-your-account-settings#personal-access-tokens)。
