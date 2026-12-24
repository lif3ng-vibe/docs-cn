---
title: "TheHive 5 凭据"
---


TheHive 5 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 TheHive 的身份验证。

这些凭据用于以下节点的 TheHive 5 身份验证。

* [TheHive 5](/integrations/builtin/app-nodes/n8n-nodes-base-thehive5/)

:::note
**TheHive 与 TheHive 5**

n8n 为 TheHive 提供了两个节点。TheHive 5 节点请使用这套凭据。如果你是在 TheHive 3 或 TheHive 4 上使用 TheHive 节点，请改用 [TheHive 凭据](/integrations/builtin/credentials/thehive/)。
:::

## 前置条件 <a id="prerequisites"></a>

在你的服务器上安装 [TheHive 5](https://docs.strangebee.com/thehive/download/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [TheHive 的 API 文档](https://docs.strangebee.com/thehive/api-docs/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Key**：拥有 `orgAdmin` 和 `superAdmin` 账户的用户可以生成 API key：
  * `orgAdmin` 账户：前往要为其生成 key 的用户的 **Organization > Create API Key**。
  * `superAdmin` 账户：前往要为其生成 key 的用户的 **Users > Create API Key**。
  * 更多信息参见 [API Authentication](https://docs.strangebee.com/cortex/api/api-guide/?h=api+key#authentication)。
* **URL**：你的 TheHive 服务器 URL。
* **Ignore SSL Issues**：开启后，即使 SSL 证书校验失败，n8n 也会继续连接。
