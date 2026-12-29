---
title: "Gotify 凭据"
---


Gotify 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Gotify 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Gotify](/integrations/builtin/app-nodes/n8n-nodes-base-gotify/)

## 前置条件 <a id="prerequisites"></a>

在你的服务器上安装 [Gotify](https://gotify.net/docs/install)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Gotify 的 API 文档](https://gotify.net/api-docs)。

## 使用 API token <a id="using-api-token"></a>

配置此凭据需要：

* 一个 **App API Token**：仅当你使用此凭据创建消息时才需要。要生成 App API token，请在 **Apps** 菜单中创建一个应用。更多信息参见 [Gotify 的 Push messages 文档](https://gotify.net/docs/pushmsg)。
* 一个 **Client API Token**：除创建消息之外的所有操作都需要（例如删除或获取消息）。要生成 Client API token，请在 **Clients** 菜单中创建一个客户端。
* Gotify 主机的 **URL**
