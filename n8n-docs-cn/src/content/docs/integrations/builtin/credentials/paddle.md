---
title: "Paddle 凭据"
---


Paddle 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Paddle 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Paddle](/integrations/builtin/app-nodes/n8n-nodes-base-paddle/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Paddle](https://paddle.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token (Classic)

:::caution
**Paddle Classic API**

此凭据适用于 Paddle Classic 的 API。如果你在 2023 年 8 月之后加入 Paddle，你使用的是 [Paddle Billing API](https://developer.paddle.com/api-reference/overview)，此凭据可能不适用于你。
:::

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Paddle Classic 的 API 文档](https://developer.paddle.com/classic/api-reference/1384a288aca7a-api-reference)。

## 使用 API access token (Classic) <a id="using-api-access-token-classic"></a>

要配置此凭据，你需要：

* 一个 **Vendor Auth Code**：生成 API key 时创建。
* 一个 **Vendor ID**：生成 API key 时显示。
* **Use Sandbox Environment API**：开启后，使用此凭据的节点会请求 Sandbox API 端点而不是生产 API 端点。

生成 auth code 并查看你的 Vendor ID：前往 **Paddle > Developer Tools > Authentication > Generate Auth Code**。选择 **Reveal Auth Code** 显示 Auth Code。更多信息参见 [API Authentication](https://developer.paddle.com/api-reference/about/authentication)。
