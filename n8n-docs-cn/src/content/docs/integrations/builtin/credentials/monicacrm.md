---
title: "Monica CRM 凭据"
---


Monica CRM 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Monica CRM 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Monica CRM](/integrations/builtin/app-nodes/n8n-nodes-base-monicacrm/)

## 前置条件 <a id="prerequisites"></a>

注册一个 [Monica CRM](https://www.monicahq.com/) 账户，或自托管一个实例。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API token

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Monica 的文档](https://docs.monicahq.com/)。

## 使用 API token <a id="using-api-token"></a>

要配置此凭据，你需要：

* 你的 **Environment**：
  * 如果通过 Monica 官方服务访问你的 Monica 实例，选择 **Cloud-Hosted**。
  * 如果你在自己的服务器上自托管了 Monica，选择 **Self-Hosted**，并提供你的 **Self-Hosted Domain**。
* 一个 **API Token**：在 **Settings > API** 中生成 token。
