---
title: "Zulip 凭据"
---


Zulip 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Zulip 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Zulip](/integrations/builtin/app-nodes/n8n-nodes-base-zulip/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Zulip](https://zulip.com/) 账户。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Zulip 的 API 文档](https://zulip.com/api/)。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **URL**：填入你的 Zulip 域名的 URL。
* **Email**（邮箱地址）：填入你登录 Zulip 用的邮箱地址。
* **API Key**：在 **Gear cog > Personal Settings > Account & privacy > API Key** 中获取你的 API key。更多信息参见 [API Keys](https://zulip.com/api/api-keys)。
