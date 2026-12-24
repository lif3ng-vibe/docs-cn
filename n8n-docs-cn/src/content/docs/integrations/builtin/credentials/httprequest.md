---
title: "HTTP Request 凭据"
---


HTTP Request 凭据的文档。在 n8n 中使用这些凭据完成 HTTP Request 节点的身份验证。

这些凭据可用于以下节点的身份验证：

* [HTTP Request](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)

## 前置条件 <a id="prerequisites"></a>

必须使用你要查询的应用或服务所要求的身份验证方式。

如果需要用 SSL 证书来保护身份验证，参见[提供 SSL 证书](#provide-an-ssl-certificate)了解所需信息。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* Predefined credential type
* Basic auth（通用凭据类型）
* Custom auth（通用凭据类型）
* Digest auth（通用凭据类型）
* Header auth（通用凭据类型）
* Bearer auth（通用凭据类型）
* OAuth1（通用凭据类型）
* OAuth2（通用凭据类型）
* Query auth（通用凭据类型）
* Simplified Custom Auth（通用凭据类型）

更多与通用凭据类型相关的信息，参见 [HTTP authentication](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication)。

:::note
**预定义凭据类型**

只要你想要连接的服务有可用的凭据类型，n8n 都建议使用预定义凭据类型。与配置通用凭据相比，它的设置和管理更简单。

你可以用[预定义凭据类型](/integrations/builtin/custom-api-actions-for-existing-nodes/#predefined-credential-types)对某些 API 执行自定义操作——前提是 n8n 有该平台的节点。例如 n8n 有 Asana 节点，并支持在 HTTP Request 节点中使用你的 Asana 凭据。更多信息参见[自定义操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
:::

## 使用预定义凭据类型 <a id="using-predefined-credential-type"></a>

使用预定义凭据类型的步骤：

1. 打开你的 HTTP Request 或 GraphQL 节点，或在工作流中新增一个。
2. 在 **Authentication** 中选择 **Predefined Credential Type**。
3. 在 **Credential Type** 中选择你要用的 API。
4. 在 **Credential for `<API name>`** 中，你可以：
   1. 如果已有该平台的凭据，直接选用。
   2. 选择 **Create New** 创建新凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。

### 使用 basic auth <a id="using-basic-auth"></a>

如果你的应用或服务支持 basic 身份验证，就用这个通用身份验证。

配置此凭据时填入：

* 你访问 HTTP Request 目标应用或服务所用的 **Username**
* 与该用户名配对的 **Password**

### 使用 digest auth <a id="using-digest-auth"></a>

如果你的应用或服务支持 digest 身份验证，就用这个通用身份验证。

配置此凭据时填入：

* 你访问 HTTP Request 目标应用或服务所用的 **Username**
* 与该用户名配对的 **Password**

### 使用 header auth <a id="using-header-auth"></a>

如果你的应用或服务支持 header 身份验证，就用这个通用身份验证。

配置此凭据时填入：

* 需要传给目标应用或服务的 header **Name**
* 该 header 的 **Value**

更多关于 [HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers#authentication) 的内容

### 使用 bearer auth <a id="using-bearer-auth"></a>

如果你的应用或服务支持 bearer 身份验证，就用这个通用身份验证。这种验证类型其实就是 header 身份验证，只是把 `Name` 设为 `Authorization`、把 `Value` 设为 `Bearer <token>`。

配置此凭据时填入：

* 需要传给目标应用或服务的 **Bearer Token**

更多关于 [bearer authentication](https://swagger.io/docs/specification/v3_0/authentication/bearer-authentication/) 的内容。

## 使用 OAuth1 <a id="using-oauth1"></a>

如果你的应用或服务支持 OAuth1 身份验证，就用这个通用身份验证。

配置此凭据时填入：

* 一个 **Authorization URL**：也叫 Resource Owner Authorization URI。该 URL 通常以 `/oauth1/authorize` 结尾。n8n 会把临时凭据发到这里，提示用户完成授权。
* 一个 **Access Token URL**：用于首次请求临时凭据的 URI。该 URL 通常以 `/oauth1/request` 或 `/oauth1/token` 结尾。
* 一个 **Consumer Key**：也叫 client key，类似用户名。它指定调用所用的 `oauth_consumer_key`。
* 一个 **Consumer Secret**：也叫 client secret，类似密码。
* 一个 **Request Token URL**：用于在授权后从临时凭据切换到长期凭据的 URI。该 URL 通常以 `/oauth1/access` 结尾。
* 选择身份验证握手使用的 **Signature Method**。它指定调用所用的 `oauth_signature_method`。选项包括：
  * **HMAC-SHA1**
  * **HMAC-SHA256**
  * **HMAC-SHA512**

对大多数 OAuth1 集成，你需要配置一个应用、服务或集成来生成其中大部分字段的取值。此时请把 n8n 中的 **OAuth Redirect URL** 用作该服务的重定向 URL 或重定向 URI。

更多关于 [OAuth1](https://oauth.net/1/) 与 [OAuth1 授权流程](https://oauth1.wp-api.org/docs/basics/Auth-Flow.html) 的内容。

## 使用 OAuth2 <a id="using-oauth2"></a>

如果你的应用或服务支持 OAuth2 身份验证，就用这个通用身份验证。

配置此凭据所需的条件取决于选择的 **Grant Type**。各 grant type 的更多信息参见 [OAuth Grant Types](https://oauth.net/2/grant-types/)。

对大多数 OAuth2 集成，你需要配置一个应用、服务或集成。此时请把 n8n 中的 **OAuth Redirect URL** 用作该服务的重定向 URL 或重定向 URI。

更多关于 [OAuth2](https://oauth.net/2/) 的内容。

### Authorization Code 授权类型 <a id="authorization-code-grant-type"></a>

Authorization Code 授权类型用授权码换取 access token。授权流程通过重定向 URL 把用户带回客户端，然后应用从 URL 中取出授权码，并用它请求 access token。更多信息参见 [Authorization Code Request](https://www.oauth.com/oauth2-servers/access-tokens/authorization-code-request/)。

配置此凭据时，把 **Grant Type** 选为 **Authorization Code**。

然后填入：

* 一个 **Authorization URL**
* 一个 **Access Token URL**
* 一个 **Client ID**：登录用的 ID 或用户名。
* 一个 **Client Secret**：登录用的 secret 或密码。
* *可选：* 为凭据填入一个或多个 **Scope**。不填时，凭据会请求该客户端可用的所有 scope。
* *可选：* 有些服务需要额外的查询参数。如果你的服务需要，把它们添加为 **Auth URI Query Parameters**。
* 一个 **Authentication** 类型：选择最适合你用例的选项。选项包括：
  * **Header**：把凭据作为 basic auth 头发送。
  * **Body**：把凭据放在请求体中发送。
* *可选：* 选择是否启用 **Ignore SSL Issues**。打开后，即使 SSL 校验失败 n8n 也会连接。

### Client Credentials 授权类型 <a id="client-credentials-grant-type"></a>

当应用请求 access token 是为了访问自己的资源（而非代表某个用户）时，使用 Client Credentials 授权类型。更多信息参见 [Client Credentials](https://www.oauth.com/oauth2-servers/access-tokens/client-credentials/)。

配置此凭据时，把 **Grant Type** 选为 **Client Credentials**。

然后填入：

* 一个 **Access Token URL**：启动 OAuth2 流程时要请求的 URL。通常以 `/token` 结尾。
* 一个 **Client ID**：登录客户端用的 ID 或用户名。
* 一个 **Client Secret**：登录客户端用的 secret 或密码。
* *可选：* 为凭据填入一个或多个 **Scope**。大多数服务不支持 Client Credentials 授权类型下的 scope；只有你的服务支持时才在这里填写。
* 一个 **Authentication** 类型：选择最适合你用例的选项。选项包括：
  * **Header**：把凭据作为 basic auth 头发送。
  * **Body**：把凭据放在请求体中发送。
* *可选：* 选择是否启用 **Ignore SSL Issues**。打开后，即使 SSL 校验失败 n8n 也会连接。

### PKCE 授权类型 <a id="pkce-grant-type"></a>

Proof Key for Code Exchange（PKCE）授权类型是 Authorization Code 流程的扩展，用于防止 CSRF 和授权码注入攻击。

配置此凭据时，把 **Grant Type** 选为 **PKCE**。

然后填入：

* 一个 **Authorization URL**
* 一个 **Access Token URL**
* 一个 **Client ID**：登录用的 ID 或用户名。
* 一个 **Client Secret**：登录用的 secret 或密码。
* *可选：* 为凭据填入一个或多个 **Scope**。不填时，凭据会请求该客户端可用的所有 scope。
* *可选：* 有些服务需要额外的查询参数。如果你的服务需要，把它们添加为 **Auth URI Query Parameters**。
* 一个 **Authentication** 类型：选择最适合你用例的选项。选项包括：
  * **Header**：把凭据作为 basic auth 头发送。
  * **Body**：把凭据放在请求体中发送。
* *可选：* 选择是否启用 **Ignore SSL Issues**。打开后，即使 SSL 校验失败 n8n 也会连接。

## 使用 query auth <a id="using-query-auth"></a>

如果你的应用或服务支持把身份验证作为单个键/值查询参数传递，就用这个通用身份验证。（多个查询参数请用 [Custom Auth](#using-custom-auth)。）

配置此凭据时填入：

* 一个查询参数键，即 **Name**
* 一个查询参数 **Value**

## 使用 custom auth <a id="using-custom-auth"></a>

如果你的应用或服务支持把身份验证作为多个键/值查询参数传递，或者你需要比其他通用身份验证选项更大的灵活性，就用这个通用身份验证。

**Custom Auth** 凭据需要用 JSON 数据来定义。可以用 `headers`、`qs`、`body` 或它们的组合。先看下面的示例上手。

### 发送两个 header <a id="sending-two-headers"></a>

```
{
	"headers": {
		"X-AUTH-USERNAME": "username",
		"X-AUTH-PASSWORD": "password"
	}
}
```

### Body <a id="body"></a>

```
{
	 "body" : {
		"user": "username",
		"pass": "password"
	}
}
```

### 查询字符串 <a id="query-string"></a>

```
{
	"qs": { 
		"appid": "123456",
		"apikey": "my-api-key"
	}
}
```

### 同时发送 header 和查询字符串 <a id="sending-header-and-query-string"></a>

```
{
	"headers": {
		"api-version": "202404"
	},
	"qs": {
		"apikey": "my-api-key"
	}
}
```

## 使用 Simplified Custom Auth

:::note
**功能可用性**

Simplified Custom Auth 自 n8n 2.35.0 起可用。更旧的版本请改用 [Custom auth](#using-custom-auth)。
:::

如果你的应用或服务要求在 header、查询参数或请求体中提供静态身份验证取值，而你想把这些机密值与请求定义分开管理，就用这个通用身份验证。

Simplified Custom Auth 的原理与 [Custom auth](#using-custom-auth) 相同：都是一段 JSON，由 n8n 合并进每个使用该凭据的请求。区别在于这里的 JSON 是一个含 `{{placeholder}}` 占位符的模板，而不是机密值本身。凭据表单会为每个占位符显示一个字段，n8n 发送请求时会把每个占位符替换成对应字段的值。

这样拆分是为了让 n8n Assistant 能替你准备配置部分。当 [n8n Assistant](/build/ways-of-building-workflows/n8n-assistant/) 为某个没有专属 n8n 凭据的服务搭建工作流时，它会创建这种凭据类型：根据该服务的 API 文档准备好模板、字段和测试 URL，你只需要把机密值粘贴进表单。它还会记录该服务的 API host，这样 n8n 只会把此凭据提供给调用同一服务的节点。

你也可以自己设置凭据。在凭据弹窗中选择 **Edit setup**，然后填入：

* 一个 **Auth template**：由 n8n 合并进每个使用此凭据的请求的 JSON。可以用 `headers`、`qs`、`body` 或组合，凡是要放机密或账户相关取值的位置都写 `{{placeholder}}` 占位符。模板本身不要放真实取值。
* 每个占位符的 **Fields** 设置：一个 **Label**、取值是 **Secret**（掩码显示）还是 **Plain text**、是否 **Required**，以及可选的 **Hint**（说明期望取值，例如格式）。
* *可选：* 一个 **Test URL**：保存凭据时 n8n 会带上身份验证调用这个 GET 端点，检查凭据是否可用。选一个无副作用、不会触发计费工作的端点，例如账户或个人资料端点。
* *可选：* **Accepted status codes**：测试凭据时除 2xx 响应外也视为成功的状态码，例如某些服务对有效但 scope 受限的 key 返回 403，就可以填 `403`。
* *可选：* 一个 **Documentation URL**：你创建或复制机密值的服务商页面。它不会出现在凭据表单中；n8n Assistant 用它把你带到确切页面。

然后回到表单，为每个字段填入取值。保存后 n8n 会对这些值做脱敏处理。

### 在 header 中发送 API key

发送 bearer token 的模板：

```
{
	"headers": {
		"Authorization": "Bearer {{api_key}}"
	}
}
```

凭据表单会为 `api_key` 显示一个字段。节点发送请求时，n8n 把占位符替换成该字段的值，得到 header `Authorization: Bearer <your-api-key>`。

必填字段为空时，请求会报错，而不是把占位符原样发给服务。可选字段为空时，n8n 会把模板中使用它的条目从请求中移除。

## 提供 SSL 证书 <a id="provide-an-ssl-certificate"></a>

可以在 HTTP 请求中附带 SSL 证书。把 SSL 证书创建为单独的凭据供节点使用：

1. 在 HTTP Request 节点的 **Settings** 中打开 **SSL Certificates**。
2. 在 **Parameters** 标签页，把已有的 SSL Certificate 凭据添加到 **Credential for SSL Certificates**，或新建一个。

配置 SSL Certificates 凭据需要添加：

* 证书颁发机构（CA）的 **CA** bundle
* **Certificate**（CRT）：也可能以 Public Key 的形式出现，取决于签发证书的 CA 及其证书格式
* **Private Key**（KEY）
* *可选：* 如果 **Private Key** 已加密，为私钥填入一个 **Passphrase**。

如果你的 SSL 证书在单个文件里（例如 `.pfx` 文件），需要打开文件，把其中的内容复制出来粘贴到对应字段：

* 把 Public Key/CRT 填入 **Certificate**
* 把 **Private Key**/KEY 填入对应字段
