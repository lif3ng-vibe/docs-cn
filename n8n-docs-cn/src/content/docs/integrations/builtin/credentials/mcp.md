---
title: "MCP 凭据"
---


MCP 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 MCP 服务器的身份验证。

这些凭据可用于以下节点的身份验证：

* [MCP Client](/integrations/builtin/core-nodes/n8n-nodes-langchain-mcpclient/)
* [MCP Client Tool](/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain-toolmcp/)

## 前置条件

你需要一个支持 OAuth2 身份验证的 MCP 服务器。

## 支持的身份验证方式

* OAuth2

## 使用 OAuth2 <a id="using-oauth2"></a>

此凭据在 n8n 的通用 [OAuth2 API 凭据](/integrations/builtin/credentials/httprequest/#using-oauth2)基础上，为 MCP 的授权流程增加了两个字段：

* **Register Client Automatically**：默认打开。n8n 会向 MCP 服务器表明自己的身份，你无需创建应用或填写 **Client ID** 和 **Client Secret**。服务器和你的实例都支持时使用 Client ID Metadata Document（CIMD），否则使用 Dynamic Client Registration（DCR，[RFC 7591](https://www.rfc-editor.org/rfc/rfc7591)）。[自动 OAuth 客户端注册](/administer/manage-credentials/automatic-oauth-client-registration/)说明了 n8n 如何选择方式，以及如何在自托管实例上开启 CIMD。

  CIMD 自 n8n 2.47.0 和 n8n 3.1.0 起在 n8n Cloud 与自托管实例上可用。n8n Cloud 上默认开启，自托管实例上默认关闭。更早的版本一律使用 DCR，此时的开关名为 **Use Dynamic Client Registration**。

  如果你的 MCP 服务器既不支持 CIMD 也不支持 DCR，或者你已从服务器自己的开发者设置中拿到了 Client ID 和 Client Secret，请把这项关掉。此时按普通通用 OAuth2 凭据的方式填写标准 OAuth2 字段（**Authorization URL**、**Access Token URL**、**Client ID**、**Client Secret**）。
* **Resource URL**：可选。MCP 服务器要求的确切受保护资源 URL。留空则让 n8n 自动从服务器发现。

:::note
**自动注册遇到问题**？

如果 OAuth2 流程中出现与重定向 URI 不匹配或无效相关的错误，请仔细检查你的 MCP 服务器的 Dynamic Client Registration 端点是否配置为接受凭据中显示的 n8n OAuth Redirect URL（必须完全一致）。

如果你在自托管实例上开启 CIMD 后，MCP 服务器在自己的页面上报错，多半是服务器无法下载 n8n 的客户端元数据文档。此类及其他错误参见[排查自动注册问题](/administer/manage-credentials/automatic-oauth-client-registration/#排查自动注册问题)。
:::
