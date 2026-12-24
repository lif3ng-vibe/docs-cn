---
title: "自动 OAuth 客户端注册"
description: "无需自建 OAuth 应用即可连接部分 OAuth2 凭据。n8n 使用客户端 ID 元数据文档（CIMD）或动态客户端注册（DCR）向 OAuth2 服务器表明自己的身份。"
---


无需自建 OAuth 应用即可连接部分 OAuth2 凭据。n8n 使用客户端 ID 元数据文档（CIMD）或动态客户端注册（DCR）向 OAuth2 服务器表明自己的身份。

通过自动 OAuth 客户端注册，部分 OAuth2 凭据无需你自建 OAuth 应用即可连接，你也不用输入客户端 ID 或客户端密钥。

:::note
**功能可用性**

客户端 ID 元数据文档（CIMD）在以下套餐可用：

* **n8n Cloud**：所有套餐
* **自托管**：所有版本

CIMD 和**自动注册客户端**（Register Client Automatically）开关自 n8n 2.47.0 与 n8n 3.1.0 起可用。应用凭据的**自动**（推荐）选项自 n8n 2.49.0 与 n8n 3.2.2 起可用。

在 n8n Cloud 上，CIMD 处于开启状态。在自托管实例上，CIMD 默认关闭。
:::

## 支持自动注册的凭据

| 凭据                                                                                                                                       | 设置                                                                                                                     | 默认                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [MCP 凭据](/integrations/builtin/credentials/mcp/)，供 **MCP Client** 节点和 **MCP Client Tool** 节点使用 | **自动注册客户端**开关                                                                                | 开启                                                                                               |
| 使用 MCP OAuth2 的 MCP 注册表服务器                                                                                                         | 无。n8n 总是注册客户端。部分注册表服务器有各自的凭据类型，请查看该服务器的页面。 | 开启                                                                                               |
| n8n 已针对自动注册完成测试的应用凭据。每个应用的凭据页面会说明是否支持。                              | **自动**（推荐）选项，位于**自定义 OAuth2** 旁边                                                           | 新凭据默认为**自动**（推荐）。已有凭据保持**自定义 OAuth2**。 |

通用的 OAuth2 API 凭据不支持自动注册。请输入你自己 OAuth 应用的客户端 ID 和客户端密钥。

如果你的实例上已有某个服务的托管 OAuth 应用，n8n 会直接使用它，并隐藏**自动**（推荐）选项。

## n8n 如何注册客户端：CIMD 与 DCR

当你以自动注册方式连接凭据时，n8n 会读取 OAuth2 服务器的元数据，并从两种方法中择一。

使用客户端 ID 元数据文档（CIMD）时，n8n 的客户端 ID 是一个 JSON 文档的 URL。OAuth2 服务器会下载该文档以了解客户端的名称和重定向 URL。n8n 不发送注册请求，也拿不到客户端密钥。[MCP 授权规范](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)推荐使用 CIMD。

使用动态客户端注册（DCR，[RFC 7591](https://www.rfc-editor.org/rfc/rfc7591)）时，n8n 会向 OAuth2 服务器发送注册请求。服务器返回一个客户端 ID，有时还有客户端密钥。每个凭据各自注册自己的客户端。

当以下所有条件都满足时，n8n 使用 CIMD：

* 实例上 CIMD 已开启。n8n Cloud 上默认开启。自托管实例请参考[在自托管实例上开启 CIMD](#在自托管实例上开启-cimd)。
* 文档 URL 是一个带路径的 HTTPS URL。
* OAuth2 服务器支持 CIMD、使用 `S256` 方法的 PKCE，以及公共客户端。
* 该凭据未使用 [JWE 令牌解密](/deploy/host-n8n/configure-n8n/security/decrypt-oauth-20-tokens-with-jwe/)。

否则 n8n 使用 DCR；如果服务器也不支持 DCR，则会显示错误。只支持 CIMD 的服务器只有在 CIMD 开启时才能工作。

自 n8n 2.49.0 和 n8n 3.2.2 起，DCR 也要求服务器支持使用 `S256` 的 PKCE。

## n8n Cloud 上的 CIMD

在 n8n Cloud 上，CIMD 已开启，你无需任何配置。所有 n8n Cloud 实例共用一份客户端元数据文档：

```
https://oauth.n8n.cloud/client-metadata.json
```

当 n8n 使用 CIMD 时，这个 URL 就是 OAuth2 服务器看到的客户端 ID。该文档把 `https://oauth.n8n.cloud/oauth2/callback` 列为重定向 URL，因为 n8n Cloud 通过该地址传送所有 OAuth 回调。

如果 OAuth2 服务器不支持 CIMD，n8n Cloud 会按[n8n 如何注册客户端：CIMD 与 DCR](#n8n-如何注册客户端cimd-与-dcr)所述改用 DCR。

## 在自托管实例上开启 CIMD

CIMD 默认关闭。OAuth2 服务器需要从你的实例下载元数据文档，而 n8n 无法预先判断服务器能否访问到它。

只有当你的实例拥有公开的 HTTPS URL，且 OAuth2 服务器无需登录即可下载 `https://<your-n8n-domain>/rest/oauth2-credential/client-metadata.json` 时，才开启 CIMD。

如果 n8n 运行在你的电脑、内网，或需要登录的代理（例如 SSO 代理）之后，请保持 CIMD 关闭。此时 n8n 会使用 DCR。如果你仍想使用 CIMD，可以把文档托管在别处，参考[使用你自己的客户端元数据文档](#使用你自己的客户端元数据文档)。

开启 CIMD 的步骤：

1. 把 `N8N_EDITOR_BASE_URL` 设为实例的公开 HTTPS URL。n8n 会由它生成文档 URL 和 OAuth 回调 URL。如果不设置，n8n 会使用 webhook URL。
2. 把 `N8N_OAUTH_CIMD_ENABLED` 设为 `true`。参考[凭据环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials/)。
3. 重启 n8n。
4. 检查文档能否从你的网络外部加载：

   ```shell
   curl https://<your-n8n-domain>/rest/oauth2-credential/client-metadata.json
   ```
5. 连接或重新连接你的凭据。

文档内容如下：

```json
{
	"client_id": "https://<your-n8n-domain>/rest/oauth2-credential/client-metadata.json",
	"client_name": "n8n",
	"client_uri": "https://n8n.io/",
	"redirect_uris": ["https://<your-n8n-domain>/rest/oauth2-credential/callback"],
	"grant_types": ["authorization_code", "refresh_token"],
	"response_types": ["code"],
	"token_endpoint_auth_method": "none"
}
```

CIMD 关闭时，文档 URL 会返回 `404`。

如果文档 URL 不是带路径的 HTTPS URL，n8n 会改用 DCR，并记录这条警告：`Client ID metadata document URL is not an HTTPS URL with a path, using DCR instead`。

## 使用你自己的客户端元数据文档

你可以把客户端元数据文档托管在另一台 HTTPS 服务器上。当 OAuth2 服务器无法访问你的实例、但用户的浏览器可以访问时，这样做很有用：服务器只需下载文档，而 OAuth 回调经过用户的浏览器。

1. 通过 HTTPS（无需登录）托管一个 JSON 文档。以[在自托管实例上开启 CIMD](#在自托管实例上开启-cimd)中的文档为起点，改两处：
   * 把 `client_id` 设为文档自身的 URL。
   * 确保 `redirect_uris` 包含你实例的 OAuth 回调 URL：`https://<your-n8n-domain>/rest/oauth2-credential/callback`。
2. 把 `N8N_OAUTH_CLIENT_METADATA_URL` 设为该文档 URL。
3. 把 `N8N_OAUTH_CIMD_ENABLED` 设为 `true`。
4. 重启 n8n。

如果你实例的 OAuth 回调 URL 发生变化，请更新 `redirect_uris`。如果文档 URL 发生变化，请让旧 URL 继续可用，直到所有凭据都完成重新连接。

## 已有凭据与自动注册

n8n 在你选择**连接我的账户**时注册客户端，因此在 CIMD 开启之前连接的凭据会保留其 DCR 客户端 ID。这适用于你开启了 CIMD 的自托管实例，以及在 CIMD 到达你的 n8n Cloud 实例之前连接的 n8n Cloud 凭据。重新连接某个凭据时，只有当[n8n 如何注册客户端：CIMD 与 DCR](#n8n-如何注册客户端cimd-与-dcr)中的所有条件都满足时，n8n 才会切换到 CIMD。切换后，客户端 ID 变为文档 URL，n8n 会删除已存储的客户端密钥。

令牌刷新使用已存储的客户端 ID，不会注册新的客户端。

## 排查自动注册问题

### OAuth2 服务器页面上显示错误

CIMD 失败时，OAuth2 服务器会在它自己的页面上显示错误，而不是在 n8n 中。例如：`This authorization request is invalid.` 在自托管实例上，最常见的原因是服务器无法下载元数据文档。

在自托管实例上，可以采用以下任一方法修复：

* 检查文档能否从你的网络外部加载。参考[在自托管实例上开启 CIMD](#在自托管实例上开启-cimd)。
* 把 `N8N_OAUTH_CIMD_ENABLED` 设为 `false`，重启 n8n，然后重新连接凭据。此时 n8n 会使用 DCR。
* 使用你自己的 OAuth 应用。在 MCP 凭据中，关闭**自动注册客户端**。在其他凭据中，选择**自定义 OAuth2**，然后输入客户端 ID 和客户端密钥。

在 n8n Cloud 上，你无法关闭 CIMD。请改用自己的 OAuth 应用，或联系该服务器的提供方。

### OAuth2 服务器不支持自动客户端注册

当服务器既不支持 CIMD 也不支持 DCR，或只支持 CIMD 而自托管实例上 CIMD 处于关闭状态时，n8n 会显示这个错误：

```
The OAuth2 server does not support automatic client registration. Enter the client ID of your own OAuth app instead.
```

在自托管实例上，如果服务器支持 CIMD，请开启 CIMD；如果不支持，请使用你自己的 OAuth 应用。

在 n8n Cloud 上，请使用你自己的 OAuth 应用。

### OAuth2 服务器不支持 PKCE

```
The OAuth2 server does not support PKCE with the S256 method, which automatic client registration requires
```

自 n8n 2.49.0 和 n8n 3.2.2 起，自动注册要求服务器支持使用 `S256` 的 PKCE。如果你看到这个错误，请使用你自己的 OAuth 应用。

### n8n 无法读取 OAuth2 服务器的元数据

```
Failed to discover OAuth2 authorization server metadata. Tried: <urls>. Last error: <error>
```

n8n 未能从服务器获取有效元数据。一种原因是元数据中的 `issuer` 与服务器 URL 不匹配。对于 MCP 凭据，请先检查 MCP 服务器 URL。如果无误，请联系该服务器的提供方，或使用你自己的 OAuth 应用。

### OAuth2 服务器返回了错误

如果 OAuth2 服务器返回的是错误而不是授权码，n8n 窗口会显示 `The OAuth2 server returned an error.`。当 n8n 能确认是哪台服务器发来的错误时，窗口还会显示该服务器的错误码和描述，例如你在同意页面上拒绝访问后的 `access_denied`。当 n8n 无法确认时，这些细节会保持隐藏。

### 授权响应来自意外的服务器

```
The authorization response came from an unexpected OAuth2 server.
```

响应来自的服务器与 n8n 把你引导去的那个不同，因此 n8n 会中止连接。请重新连接凭据。如果错误再次出现，请联系该服务器的提供方。

### 重定向 URI 错误

关于重定向 URI 无效或不匹配的错误，意味着 OAuth2 服务器拒绝了 n8n 的 OAuth 回调 URL。使用 DCR 时，请检查服务器是否逐字符接受凭据中显示的 **OAuth 重定向 URL**。使用你自己的客户端元数据文档时，请检查 `redirect_uris` 是否包含该 URL。

## 相关资源

* [管理凭据](/administer/manage-credentials/)
* [安全地共享凭据](/administer/manage-credentials/share-credentials-securely/)
* [在项目中使用个人凭据](/administer/manage-credentials/use-personal-credentials-in-projects/)
* [终端用户凭据](/administer/manage-credentials/end-user-credentials/)
* [凭据覆盖](/administer/manage-credentials/credential-overwrites/)
* [使用外部密钥存储](/administer/manage-credentials/use-external-secret-stores/)
* [MCP 凭据](/integrations/builtin/credentials/mcp/)
* [凭据环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/credentials/)
