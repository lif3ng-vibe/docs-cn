---
title: "Linear 凭据"
---


Linear 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Linear 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Linear Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-lineartrigger/)
* [Linear](/integrations/builtin/app-nodes/n8n-nodes-base-linear/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Linear](https://linear.app/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key
* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Linear 的 API 文档](https://developers.linear.app/docs/graphql/working-with-the-graphql-api)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* 一个个人 **API Key**：在你的 [**Settings** > **Security & access**](https://linear.app/n8n/settings/account/security) 中创建专用 personal API key。更多信息参见 [Linear Personal API keys 文档](https://linear.app/developers/graphql#personal-api-keys)。
* 可选：一个 **Signing Secret**，用于校验发往 Linear Trigger 节点的请求。参见[校验 Linear Trigger 请求](#verify-linear-trigger-requests)。

## 使用 OAuth2 <a id="using-oauth2"></a>

配置此凭据需要：

* 一个 **Client ID**：创建新 OAuth2 应用时生成。
* 一个 **Client Secret**：创建新 OAuth2 应用时生成。
* 选择 **Actor**：actor 决定 OAuth2 应用以何种身份创建 issue、评论和其他变更。选项包括：
  * **User**（Linear 的默认值）：应用以授权用户的名义创建资源。如果你希望每个用户各自完成身份验证，选这项。
  * **Application**：应用以自己的名义创建资源。如果只有一个用户（例如管理员）授权该应用，选这项。
* 要在 [Linear Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-lineartrigger/) 节点中使用此凭据，必须打开 **Include Admin Scope** 开关。
* 可选：一个 **Signing Secret**，用于校验发往 Linear Trigger 节点的请求。参见[校验 Linear Trigger 请求](#verify-linear-trigger-requests)。

更详细的说明和解释参见 [Linear OAuth2 Authentication 文档](https://developers.linear.app/docs/oauth/authentication)。把 n8n 的 **OAuth Redirect URL** 用作你 Linear OAuth2 应用中的 **Redirect callback URL**。

## 校验 Linear Trigger 请求 <a id="verify-linear-trigger-requests"></a>

两种 Linear 凭据类型都有可选的 **Signing Secret** 字段。[Linear Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-lineartrigger/) 节点用它校验传入的 Webhook 请求确实来自 Linear。如果该字段留空，n8n 不会校验请求。此字段自 n8n 2.18.0 起可用。

signing secret 由 Linear 在 n8n 注册 Webhook 时生成，所以要在发布工作流之后再添加：

1. 发布一个使用此凭据和 Linear Trigger 节点的工作流。n8n 会在 Linear 中注册一个 Webhook。
2. 在 Linear 中打开 [**Settings** > **API**](https://linear.app/settings/api)。需要是工作区管理员才能看到 Webhook。
3. 找到 n8n 创建的 Webhook，打开其详情。
4. 复制该 Webhook 的 signing secret。
5. 在 n8n 中，把该值粘贴到凭据的 **Signing Secret** 字段，然后保存凭据。

Linear 中每个 Webhook 都有自己的 signing secret，而一个凭据只保存一个。因此：

* **重新发布会产生新 secret**：取消发布工作流再重新发布时，n8n 会删除原 Webhook 并注册新的。重复上述步骤更新凭据。
* **每个工作流一个凭据**：每个已发布的带 Linear Trigger 节点的工作流都会注册自己的 Webhook。需要校验请求的每个工作流请使用单独的凭据。
* **测试事件**：监听测试事件时，n8n 会注册一个单独的测试 Webhook，带有自己的 secret。**Signing Secret** 字段有值时，测试事件会失败。搭建工作流期间让该字段留空，发布之后再添加 secret。

更多信息参见 [Linear webhooks 文档](https://linear.app/developers/webhooks)。
