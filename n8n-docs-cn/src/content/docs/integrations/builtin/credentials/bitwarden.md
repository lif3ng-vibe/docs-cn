---
title: "Bitwarden 凭据"
---


Bitwarden 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Bitwarden 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Bitwarden](/integrations/builtin/app-nodes/n8n-nodes-base-bitwarden/)

## 前置条件 <a id="prerequisites"></a>

创建一个 [Bitwarden](https://vault.bitwarden.com/#/register?org=teams) Teams 组织或 Enterprise 组织账户。（Bitwarden 只在这些[组织](https://bitwarden.com/help/about-organizations/)套餐中提供 Bitwarden Public API。）

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Bitwarden 的 Public API 文档](https://bitwarden.com/help/public-api/)。

## 使用 API key <a id="using-api-key"></a>

要配置此凭据，你需要：

* 一个 **Client ID**：生成 API key 时提供
* 一个 **Client Secret**：生成 API key 时提供
* **Environment**：
  * 如果你不自托管 Bitwarden，选择 **Cloud-hosted**。无需其他配置。
  * 如果你在自己的服务器上托管 Bitwarden，选择 **Self-hosted**，并在相应字段填写你的 **Self-hosted domain**。

Client ID 和 Client Secret 必须属于 **Organization API Key**，而不是 Personal API Key。生成 Organization API Key 的操作说明参见 [Bitwarden Public API Authentication 文档](https://bitwarden.com/help/public-api/#authentication)。
