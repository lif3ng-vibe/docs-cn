---
title: "Yourls 凭据"
---


Yourls 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Yourls 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Yourls](/integrations/builtin/app-nodes/n8n-nodes-base-yourls/)

## 前置条件 <a id="prerequisites"></a>

在你的服务器上安装 [Yourls](https://github.com/YOURLS/YOURLS)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Yourl 的文档](https://yourls.org/docs)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **Signature** token：前往 **Tools > Secure passwordless API call** 获取你的 **Signature** token。更多信息参见 [Yourl 的 Passworldess API 文档](https://yourls.org/docs/guide/advanced/passwordless-api)。
* **URL**：填入你的 Yourls 实例的 URL。
