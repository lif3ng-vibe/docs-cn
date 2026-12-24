---
title: "使用环境变量管理设置"
description: "通过环境变量配置自托管 n8n 的实例所有者、SSO、安全策略、日志流、MCP 和社区包。"
---


通过环境变量配置自托管 n8n 的实例所有者、SSO、安全策略、日志流、MCP 和社区包。

你可以通过环境变量管理一部分实例设置，而不必在 UI 中配置。当你以自动化方式创建 n8n 实例（例如通过内部部署流水线）时，这非常有用。

每个受支持的范围都有一个名为 `<AREA>_MANAGED_BY_ENV` 的专用环境变量。将该变量设为 `true` 即可启用该范围的环境变量管理。之后 n8n 会应用相关的环境变量，并锁定 UI 中对应的控件。

## 工作方式 <a id="how-it-works"></a>

将 `<AREA>_MANAGED_BY_ENV` 设为 `true` 后：

* n8n 会在**每次启动时**重新应用来自环境变量的设置。
* UI 中对应的控件变为**只读**。

当 `<AREA>_MANAGED_BY_ENV` 为 `false`（默认值）时，即使你设置了相关环境变量，n8n 也会忽略它们。

:::note
**关闭 `*_MANAGED_BY_ENV` 后取值仍会保留**

把 `*_MANAGED_BY_ENV` 改回 `false` 会恢复 UI 的写入权限，但保留最后一次应用的值。之后如果想修改，请通过 UI 编辑。
:::

:::note
**出现意外的只读 UI 控件**

如果某个设置显示为只读且出乎你的意料，请检查环境中对应的 `*_MANAGED_BY_ENV` 变量是否为 `true`。
:::

受支持的范围及其激活变量：

* 实例所有者：`N8N_INSTANCE_OWNER_MANAGED_BY_ENV`
* SSO：`N8N_SSO_MANAGED_BY_ENV`
* 安全策略：`N8N_SECURITY_POLICY_MANAGED_BY_ENV`
* 日志流：`N8N_LOG_STREAMING_MANAGED_BY_ENV`
* MCP：`N8N_MCP_MANAGED_BY_ENV`
* 社区包：`N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV`

:::note
**设置 `<AREA>_MANAGED_BY_ENV` 以启用该组**

除非 `<AREA>_MANAGED_BY_ENV` 为 `true`，否则该范围的其他环境变量不会生效。请将其设为 `true` 以启用该组。
:::

## 实例所有者 <a id="instance-owner"></a>

:::note
**功能可用性**

通过环境变量管理实例所有者的功能自 n8n 2.17.0 起可用。
:::

通过环境变量预先配置[实例所有者](/deploy/host-n8n/configure-n8n/user-management/)，而不必走应用内设置流程。设置完成后若要更改所有者邮箱，请参阅[更改自托管 n8n 的实例所有者邮箱](/deploy/host-n8n/configure-n8n/change-instance-owner-email/)。

:::caution
**`N8N_INSTANCE_OWNER_PASSWORD_HASH` 必须是 bcrypt 哈希**

此变量要求预先哈希好的 bcrypt 值。设置明文密码会导致无法登录。
:::

| 变量                                 | 类型    | 默认值  | 说明                                                                                                                                                                                                             |
| ----------------------------------- | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_INSTANCE_OWNER_MANAGED_BY_ENV` | Boolean | `false` | 设为 `true` 即可通过环境变量管理实例所有者。为 `true` 时，n8n 会在每次启动时覆盖下方的实例所有者信息，锁定该用户的 UI 控件，并拒绝 API 写入。                                                                     |
| `N8N_INSTANCE_OWNER_EMAIL`          | String  | -       | 实例所有者的电子邮件地址。                                                                                                                                                                                       |
| `N8N_INSTANCE_OWNER_FIRST_NAME`     | String  | -       | 实例所有者的名（first name）。                                                                                                                                                                                   |
| `N8N_INSTANCE_OWNER_LAST_NAME`      | String  | -       | 实例所有者的姓（last name）。                                                                                                                                                                                    |
| `N8N_INSTANCE_OWNER_PASSWORD_HASH`  | String  | -       | 实例所有者密码的 Bcrypt 哈希。设置明文密码会导致无法登录。                                                                                                                                                       |

:::caution
**所有者邮箱必须唯一**

`N8N_INSTANCE_OWNER_EMAIL` 不能已经是实例上其他用户的邮箱。此设置更新现有的实例所有者账户，不会把所有权转移给另一个现有用户，也不会合并用户账户。要使用已被其他用户占用的邮箱，请先更改或删除该用户，让该邮箱腾出来。
:::

## SSO <a id="sso"></a>

:::note
**功能可用性**

单点登录在以下方案中可用：

* **自托管**：Business、Enterprise

n8n Cloud 企业版同样支持单点登录，但不能通过本页的环境变量配置。

通过环境变量管理 SSO 的功能自 n8n 2.18.0 起可用。
:::

通过环境变量配置[单点登录](/deploy/host-n8n/configure-n8n/security/configure-sso/)。

### 激活与共享设置 <a id="activation-and-shared-settings"></a>

| 变量                             | 类型                                                                   | 默认值     | 说明                                                                                                                                                                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSO_MANAGED_BY_ENV`         | Boolean                                                                | `false`    | 设为 `true` 即可通过环境变量管理 SSO。为 `true` 时，n8n 会在每次启动时应用 SSO 变量，并锁定 UI 中对应的控件。                                                                                                                           |
| `N8N_SSO_USER_ROLE_PROVISIONING` | Enum string: `disabled`, `instance_role`, `instance_and_project_roles` | `disabled` | n8n 如何为通过 SSO 登录的用户配置角色。`disabled` 不配置任何角色；`instance_role` 只配置实例级角色；`instance_and_project_roles` 同时配置实例角色和项目角色。                                                                           |

### OIDC <a id="oidc"></a>

| 变量                              | 类型    | 默认值  | 说明                                                                                                                         |
| --------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSO_OIDC_LOGIN_ENABLED`      | Boolean | `false` | 是否启用 OIDC 登录。                                                                                                         |
| `N8N_SSO_OIDC_CLIENT_ID`          | String  | -       | 身份提供商签发的 OIDC 客户端 ID。                                                                                            |
| `N8N_SSO_OIDC_CLIENT_SECRET`      | String  | -       | 身份提供商签发的 OIDC 客户端密钥。                                                                                           |
| `N8N_SSO_OIDC_DISCOVERY_ENDPOINT` | String  | -       | OIDC 发现端点 URL（身份提供商的 `.well-known/openid-configuration` URL）。                                                    |
| `N8N_SSO_OIDC_PROMPT`             | String  | -       | 随授权请求一起发送的可选 OIDC `prompt` 参数，例如 `login` 或 `consent`。                                                      |
| `N8N_SSO_OIDC_ACR_VALUES`         | String  | -       | 可选的 OIDC `acr_values` 参数。用于请求特定的身份验证上下文，例如逐步升级的 MFA 流程。                                        |

### SAML <a id="saml"></a>

:::caution
**SAML 元数据变量互斥**

设置 `N8N_SSO_SAML_METADATA`（内联 XML）或 `N8N_SSO_SAML_METADATA_URL`（URL）之一，不要同时设置两者。
:::

| 变量                         | 类型    | 默认值  | 说明                                                                                                                   |
| ---------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `N8N_SSO_SAML_LOGIN_ENABLED` | Boolean | `false` | 是否启用 SAML 登录。                                                                                                   |
| `N8N_SSO_SAML_METADATA`      | String  | -       | 以 XML 字符串表示的 SAML 身份提供商元数据。与 `N8N_SSO_SAML_METADATA_URL` 互斥，两者不可同时设置。                     |
| `N8N_SSO_SAML_METADATA_URL`  | String  | -       | 用于获取 SAML 身份提供商元数据的 URL。与 `N8N_SSO_SAML_METADATA` 互斥，两者不可同时设置。                              |

## 安全策略 <a id="security-policy"></a>

:::note
**功能可用性**

通过环境变量管理安全策略的功能自 n8n 2.18.0 起可用。`N8N_DATA_REDACTION_ENFORCEMENT_SCOPE` 自 n8n 2.50.7 和 n8n 3.7.0 起可用，且需要带数据脱敏功能的企业版权益；n8n 3.0.x 至 3.6.x 不包含它。
:::

通过环境变量管理实例安全策略，包括 MFA 强制、个人空间限制以及数据脱敏强制范围。

| 变量                                    | 类型                                                       | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------- | ---------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_SECURITY_POLICY_MANAGED_BY_ENV`    | Boolean                                                    | `false` | 设为 `true` 即可通过环境变量管理安全策略。为 `true` 时，n8n 会在每次启动时应用安全策略变量，并锁定 UI 中对应的控件。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `N8N_MFA_ENFORCED_ENABLED`              | Boolean                                                    | `false` | 是否对所有用户强制启用双因素认证（`true`）或不强制（`false`）。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `N8N_PERSONAL_SPACE_PUBLISHING_ENABLED` | Boolean                                                    | `true`  | 用户能否从个人空间发布（`true`）或不能（`false`）。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `N8N_PERSONAL_SPACE_SHARING_ENABLED`    | Boolean                                                    | `true`  | 用户能否共享个人空间中的资源（`true`）或不能（`false`）。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `N8N_DATA_REDACTION_ENFORCEMENT_SCOPE`  | Enum string: `none`, `production`, `manual-and-production` | `none`  | <p>n8n 对每个工作流强制执行的最小脱敏范围：</p><ul><li><code>none</code>：n8n 不强制脱敏，每个工作流使用自己的脱敏设置。</li><li><code>production</code>：n8n 对生产执行中的数据进行脱敏。</li><li><code>manual-and-production</code>：n8n 对手动执行和生产执行中的数据进行脱敏。</li></ul><p>需要带数据脱敏功能的企业版权益。当 <code>N8N\_SECURITY\_POLICY\_MANAGED\_BY\_ENV</code> 为 <code>true</code> 时，如果取值不是这三者之一，n8n 将无法启动。自 n8n 2.50.7 和 n8n 3.7.0 起可用。</p> |

## 日志流 <a id="log-streaming"></a>

:::note
**功能可用性**

通过环境变量管理日志流的功能自 n8n 2.19.0 起可用。
:::

通过环境变量管理[日志流](/administer/observe-and-log/stream-logs-to-external-systems/)目标。每种目标的 JSON 结构请参阅[使用环境变量配置](/administer/observe-and-log/stream-logs-to-external-systems/#configure-using-environment-variables)。

| 变量                               | 类型        | 默认值  | 说明                                                                                                                                                                        |
| ---------------------------------- | ----------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_LOG_STREAMING_MANAGED_BY_ENV` | Boolean     | `false` | 设为 `true` 即可通过环境变量管理日志流。为 `true` 时，n8n 会在每次启动时应用日志流变量，并锁定 UI 中对应的控件。                                                             |
| `N8N_LOG_STREAMING_DESTINATIONS`   | JSON string | -       | 日志流目标的 JSON 数组。每个目标都是一个对象，其 `type` 为 `webhook`、`syslog` 或 `sentry`，并包含该类型对应的配置。                                                         |

## MCP <a id="mcp"></a>

:::note
**功能可用性**

通过环境变量管理实例级 MCP 访问的功能自 n8n 2.20.0 起可用。
:::

通过环境变量管理[实例级 MCP 访问](/connect/connect-to-n8n-mcp-server/)。

| 变量                     | 类型    | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------ | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `N8N_MCP_MANAGED_BY_ENV` | Boolean | `false` | 设为 `true` 即可通过环境变量管理 MCP 设置。为 `true` 时，n8n 会在每次启动时应用 MCP 变量，并锁定 UI 中对应的控件。                                                                                                                                                                                                                                                                                                                                                                                                  |
| `N8N_MCP_ACCESS_ENABLED` | Boolean | `false` | 是否启用实例级 MCP 访问（`true`）或不启用（`false`）。                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `N8N_MCP_SKILLS_ENABLED` | Boolean | -       | MCP 客户端能否通过 MCP 技能扩展使用技能（`true`）或不能（`false`）。当 `N8N_MCP_MANAGED_BY_ENV` 为 `true` 时，它设置**实例设置** > **实例级 MCP** 中的**技能**设置。还必须开启 `128_mcp_skills_extension` 功能标志。如果不设置 `N8N_MCP_SKILLS_ENABLED`，n8n 会保留已保存的设置；没有已保存设置时，该扩展在企业版套餐中为关闭，在其他套餐中为开启。`N8N_MCP_SKILLS_ENABLED` 自 n8n 3.8.0 起可用。                                                          |

## 社区包 <a id="community-packages"></a>

:::note
**功能可用性**

通过环境变量管理已安装社区包的功能自 n8n 2.21.0 起可用。
:::

通过环境变量管理已安装[社区包](/integrations/community-nodes/installation-and-management/)的集合。n8n 会在每次启动时将已安装的包与列表对齐。受管包无法通过 UI 卸载或更新。

`N8N_COMMUNITY_PACKAGES_ENABLED` 也必须设为 `true`（默认值）。社区包被禁用时，n8n 会忽略 `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV` 并记录警告。

| 变量                                    | 类型        | 默认值  | 说明                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------- | ----------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV` | Boolean     | `false` | 设为 `true` 即可通过环境变量管理已安装的社区包。为 `true` 时，n8n 会在每次启动时将已安装的包与 `N8N_COMMUNITY_PACKAGES` 对齐：安装缺失的包、修正版本，并**卸载所有已安装但不在列表中的包**。**社区节点**设置页面将变为只读：启用期间你无法在 UI 中安装、更新或卸载包。                                                                                                                                     |
| `N8N_COMMUNITY_PACKAGES`                | JSON string | -       | 要安装的社区包的 JSON 数组。每一项都是一个对象，包含 `name`（必填）以及可选的 `version` 和 `checksum` 字段。也可以把版本嵌入名称中，写成 `<package-name>@<version>`。各字段的完整说明请参阅[环境变量安装](/integrations/community-nodes/installation-and-management/environment-variable-installation/)。                                                                                   |

## 综合示例 <a id="combined-example"></a>

下面的示例配置一个实例，六个范围全部由环境变量管理：创建实例所有者、配置 OIDC SSO、强制启用 MFA、注册一个 webhook 日志流目标、启用 MCP 访问，并管理一个社区包。

```bash
# Instance owner <a id="instance-owner"></a>
export N8N_INSTANCE_OWNER_MANAGED_BY_ENV=true
export N8N_INSTANCE_OWNER_EMAIL=<owner-email>
export N8N_INSTANCE_OWNER_FIRST_NAME=<first-name>
export N8N_INSTANCE_OWNER_LAST_NAME=<last-name>
export N8N_INSTANCE_OWNER_PASSWORD_HASH=<bcrypt-hash>

# SSO using OIDC <a id="sso-using-oidc"></a>
export N8N_SSO_MANAGED_BY_ENV=true
export N8N_SSO_USER_ROLE_PROVISIONING=instance_role
export N8N_SSO_OIDC_LOGIN_ENABLED=true
export N8N_SSO_OIDC_CLIENT_ID=<client-id>
export N8N_SSO_OIDC_CLIENT_SECRET=<client-secret>
export N8N_SSO_OIDC_DISCOVERY_ENDPOINT=<discovery-url>

# Security policy <a id="security-policy"></a>
export N8N_SECURITY_POLICY_MANAGED_BY_ENV=true
export N8N_MFA_ENFORCED_ENABLED=true
export N8N_PERSONAL_SPACE_PUBLISHING_ENABLED=false
export N8N_PERSONAL_SPACE_SHARING_ENABLED=false
export N8N_DATA_REDACTION_ENFORCEMENT_SCOPE=production

# Log streaming <a id="log-streaming"></a>
export N8N_LOG_STREAMING_MANAGED_BY_ENV=true
export N8N_LOG_STREAMING_DESTINATIONS='[{"type":"webhook","url":"https://logs.example.com/n8n"}]'

# MCP <a id="mcp"></a>
export N8N_MCP_MANAGED_BY_ENV=true
export N8N_MCP_ACCESS_ENABLED=true

# Community packages <a id="community-packages"></a>
export N8N_COMMUNITY_PACKAGES_MANAGED_BY_ENV=true
export N8N_COMMUNITY_PACKAGES='[{"name":"n8n-nodes-foo","version":"1.2.3"}]'
```

## 设置环境变量 <a id="set-environment-variables"></a>

设置环境变量的受支持方式请参阅[配置方法](/deploy/host-n8n/configure-n8n/basic-configuration/)。

## 相关资源

* [配置 n8n](/deploy/host-n8n/configure-n8n/)

