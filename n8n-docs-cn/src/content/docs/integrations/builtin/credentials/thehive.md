---
title: "TheHive 凭据"
---


TheHive 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 TheHive 的身份验证。

这些凭据可用于以下节点的身份验证：

* [TheHive](/integrations/builtin/app-nodes/n8n-nodes-base-thehive/)

:::note
**TheHive 与 TheHive 5**

n8n 为 TheHive 提供了两个节点。TheHive 3 或 TheHive 4 请在 TheHive 节点上使用这套凭据。如果你用的是 TheHive5 节点，请改用 [TheHive 5 凭据](/integrations/builtin/credentials/thehive5/)。
:::

## 前置条件 <a id="prerequisites"></a>

在你的服务器上安装 [TheHive](https://docs.strangebee.com/thehive/installation/installation-methods/)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* API key

## 相关资源 <a id="related-resources"></a>

更多关于这些服务的信息，参见 [TheHive 5 API 文档](https://docs.strangebee.com/thehive/api-docs/)与 [TheHive 的文档](https://docs.strangebee.com/)。TheHive 3 和 4 的 API 文档已不再在线。

## 使用 API key <a id="using-api-key"></a>

配置此凭据需要：

* **API Key**：从 **Organization > Create API Key** 创建 API key。更多信息参见 [TheHive 5 API 文档](https://docs.strangebee.com/thehive/api-docs/)。
* **URL**：你的 TheHive 服务器 URL。
* **API Version**：在以下选项中选择：
  * **TheHive 3 (api v0)**
  * **TheHive 4 (api v1)**
  * TheHive 5 请改用 [TheHive 5 凭据](/integrations/builtin/credentials/thehive5/)。
* **Ignore SSL Issues**：开启后，即使 SSL 证书校验失败，n8n 也会继续连接。
