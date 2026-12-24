---
title: "凭据"
description: "管理自托管 n8n 实例的默认凭据，并通过环境变量覆盖它们。"
---


管理自托管 n8n 实例的默认凭据，并通过环境变量覆盖它们。

:::note
**基于文件的配置**

你可以为单个变量名追加 `_FILE`，把它的配置放到单独的文件里。详情请参阅[把敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

使用以下环境变量启用凭据覆盖。详情请参阅[凭据覆盖](/administer/manage-credentials/credential-overwrites/)。

| Variable                                                                 | Type    | Default          | Description                                                                                                                                                               |
| ------------------------------------------------------------------------ | ------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <p><code>CREDENTIALS\_OVERWRITE\_DATA</code><br>/<code>\_FILE</code></p> | \*      | -                | 凭据覆盖内容。                                                                                                                                               |
| `CREDENTIALS_OVERWRITE_ENDPOINT`                                         | String  | -                | 获取凭据的 API 端点。                                                                                                                                    |
| `CREDENTIALS_OVERWRITE_PERSISTENCE`                                      | Boolean | `false`          | 为凭据覆盖启用数据库持久化。多实例或队列模式下需要它，才能通过发布/订阅方式把覆盖传播到 worker。 |
| `N8N_MANAGED_OAUTH_SHOW_SCOPES`                                          | String  | -                | 托管 OAuth 凭据类型的逗号分隔列表，这些类型允许用户配置权限范围（scope）字段。                                                                        |
| `CREDENTIALS_DEFAULT_NAME`                                               | String  | `My credentials` | 凭据的默认名称。                                                                                                                                         |

## OAuth 客户端注册

当凭据自动注册其客户端时，配置 n8n 向 OAuth2 服务器表明自身身份的方式。详情请参阅[自动 OAuth 客户端注册](/img/N0cmF0aW9u-automatic-oauth-client-registration.png)。

| Variable                        | Type    | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_OAUTH_CIMD_ENABLED`        | Boolean | `false` | 设为 `true` 后，当凭据自动注册其客户端时，n8n 会以客户端 ID 元数据文档（Client ID Metadata Document，CIMD）表明自身。只有当 OAuth2 服务器能通过 HTTPS 从本实例或 `N8N_OAUTH_CLIENT_METADATA_URL` 下载该文档时才应开启。如果服务器不支持 CIMD，n8n 会改用动态客户端注册（Dynamic Client Registration，DCR）。两者都不支持时，n8n 会显示错误。自 n8n 2.47.0 和 n8n 3.1.0 起可用。 |
| `N8N_OAUTH_CLIENT_METADATA_URL` | String  | -       | 一个客户端元数据文档的 HTTPS URL，n8n 会把它作为自己的客户端 ID 发送，而不是用自身的。该 URL 必须带路径，例如 `https://example.com/client-metadata.json`，否则 n8n 会回退到 DCR。文档中必须列出本实例的 OAuth 回调 URL。未设置时，n8n 使用它在 `/rest/oauth2-credential/client-metadata.json` 提供的文档。自 n8n 2.47.0 和 n8n 3.1.0 起可用。                                                        |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)
