---
title: "Matrix 凭据"
---


Matrix 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Matrix 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Matrix](/integrations/builtin/app-nodes/n8n-nodes-base-matrix/)

## 前置条件 <a id="prerequisites"></a>

在一个 [Matrix](https://matrix.org/) 服务器上创建账户。更多信息参见 [Creating an account](https://matrix.org/docs/chat_basics/matrix-for-im/#creating-a-matrix-account)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API access token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Matrix Specification](https://spec.matrix.org/latest/)。

另请参阅你所用客户端的文档，了解如何访问 Matrix 服务器。

## 使用 API access token <a id="using-api-access-token"></a>

配置此凭据需要：

* 一个 **Access Token**：此 token 与你登录 Matrix 用的账户绑定。
* 一个 **Homeserver URL**：即你创建账户时填入的 [homeserver](https://matrix.org/docs/matrix-concepts/elements-of-matrix/#homeserver) 的 URL。n8n 会预填 matrix.org 自己的服务器；如果你用的是其他托管位置的服务器，请相应修改。

获取这些信息的步骤因你访问服务器所用的客户端而异。**Access Token** 和 **Homeserver URL** 最常见于 **Settings > Help & About > Advanced**，更多细节请参考你的客户端文档。
