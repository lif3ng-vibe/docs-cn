---
title: "SSO"
description: "使用环境变量为自托管 n8n 配置单点登录。"
---


使用环境变量为自托管 n8n 配置单点登录。

:::note
**基于文件的配置**

你可以为单个变量添加 `_FILE` 后缀，将其配置放在单独的文件中提供。详情请参阅[将敏感数据保存在单独的文件中](/deploy/host-n8n/configure-n8n/basic-configuration/#keeping-sensitive-data-in-separate-files)。
:::

:::note
**功能可用性**

单点登录（SAML）在以下方案中可用：

* **自托管**：Business、Enterprise

单点登录（OIDC）在以下方案中可用：

* **自托管**：Enterprise

n8n Cloud 企业版同样支持 SAML 和 OIDC 单点登录，但不能通过本页的环境变量配置。

启用和配置 SAML 或 OIDC 需要实例所有者或管理员权限。
:::

应用内设置步骤和身份提供商指南请参阅[设置 SSO](/deploy/host-n8n/configure-n8n/security/configure-sso/)。激活机制的运作方式请参阅[使用环境变量管理实例设置](/deploy/host-n8n/configure-n8n/manage-settings-using-environment-variables/)。

## 激活与共享设置 <a id="activation-and-shared-settings"></a>

| 变量                             | 类型                                                                   | 默认值     | 说明                                                                                                                                                                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSO_MANAGED_BY_ENV`         | Boolean                                                                | `false`    | 设为 `true` 即可通过环境变量管理 SSO。为 `true` 时，n8n 会在每次启动时应用 SSO 变量，并锁定 UI 中对应的控件。                                                                                                                           |
| `N8N_SSO_USER_ROLE_PROVISIONING` | Enum string: `disabled`, `instance_role`, `instance_and_project_roles` | `disabled` | n8n 如何为通过 SSO 登录的用户配置角色。`disabled` 不配置任何角色；`instance_role` 只配置实例级角色；`instance_and_project_roles` 同时配置实例角色和项目角色。                                                                           |

## OIDC <a id="oidc"></a>

| 变量                              | 类型    | 默认值  | 说明                                                                                                                         |
| --------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSO_OIDC_LOGIN_ENABLED`      | Boolean | `false` | 是否启用 OIDC 登录。                                                                                                         |
| `N8N_SSO_OIDC_CLIENT_ID`          | String  | -       | 身份提供商签发的 OIDC 客户端 ID。                                                                                            |
| `N8N_SSO_OIDC_CLIENT_SECRET`      | String  | -       | 身份提供商签发的 OIDC 客户端密钥。                                                                                           |
| `N8N_SSO_OIDC_DISCOVERY_ENDPOINT` | String  | -       | OIDC 发现端点 URL（身份提供商的 `.well-known/openid-configuration` URL）。                                                    |
| `N8N_SSO_OIDC_PROMPT`             | String  | -       | 随授权请求一起发送的可选 OIDC `prompt` 参数，例如 `login` 或 `consent`。                                                      |
| `N8N_SSO_OIDC_ACR_VALUES`         | String  | -       | 可选的 OIDC `acr_values` 参数。用于请求特定的身份验证上下文，例如逐步升级的 MFA 流程。                                        |

## SAML <a id="saml"></a>

| 变量                         | 类型    | 默认值  | 说明                                                                                                                   |
| ---------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSO_SAML_LOGIN_ENABLED` | Boolean | `false` | 是否启用 SAML 登录。                                                                                                   |
| `N8N_SSO_SAML_METADATA`      | String  | -       | 以 XML 字符串表示的 SAML 身份提供商元数据。与 `N8N_SSO_SAML_METADATA_URL` 互斥，两者不可同时设置。                     |
| `N8N_SSO_SAML_METADATA_URL`  | String  | -       | 用于获取 SAML 身份提供商元数据的 URL。与 `N8N_SSO_SAML_METADATA` 互斥，两者不可同时设置。                              |

## 相关资源

* [环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/)

