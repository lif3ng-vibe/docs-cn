---
title: SSO 权限
description: 在 LiteLLM 中控制 SSO 登录、用户角色、团队成员身份与密钥创建。
---

import Image from '@theme/IdealImage';

# SSO 权限

{/* keep-version-note */}

先配置 [SSO 登录](../admin_ui_sso.md)，再用这些设置控制谁可以使用管理界面（Admin UI）、能管理哪些内容。各角色拥有的权限请参见[角色与团队成员权限](../access_control.md)。

## 按邮箱域名限制登录 {#restrict-email-subdomains-w-sso}

若只允许来自 `berri.ai` 的 SSO 登录，请设置：

```bash
export ALLOWED_EMAIL_DOMAINS="berri.ai"
```

LiteLLM 会在允许登录之前检查 SSO 提供商返回的邮箱。

## 限制 UI 访问 {#restrict-ui-access}

仅允许 `proxy_admin` 和 `proxy_admin_viewer` 用户登录管理界面：

**步骤 1：设置 `admin_only` 访问**

```yaml
general_settings:
  ui_access_mode: "admin_only"
```

**步骤 2：邀请仅可查看的用户**

<Image img={require('../../../img/admin_ui_viewer.png')} />

## 设置代理管理员 {#set-proxy-admin}

SSO 用户的 `user_id` 来自身份提供商（identity provider）。从 UI 中复制该 ID 并设置为 `PROXY_ADMIN_ID`，即可赋予该用户 `proxy_admin` 角色。

### 步骤 1：从 UI 复制你的 ID

<Image img={require('../../../img/litellm_ui_copy_id.png')} />

### 步骤 2：在 .env 中将其设置为 PROXY_ADMIN_ID

```env
export PROXY_ADMIN_ID="116544810872468347480"
```

这会把 `LiteLLM_UserTable` 中该用户的角色更新为 `proxy_admin`。

之后若要更换管理员，可通过 `/user/update` 或**内部用户**（Internal Users）页面更新用户角色。

### 步骤 3：查看所有代理密钥

<Image img={require('../../../img/litellm_ui_admin.png')} />

:::info

如果新管理员看不到所有密钥，请退出登录后重新登录，以刷新缓存的令牌。

:::

## 通过 Microsoft Entra ID 分配角色 {#manage-user-roles-via-azure-app-roles}

在 Microsoft Entra ID 中定义应用角色（App Roles）。每个用户登录时，LiteLLM 会读取其被分配的角色。

### 步骤 1：在 Azure 应用注册中创建应用角色

1. 在 [Azure 门户](https://portal.azure.com/)中打开你的应用注册（App Registration）。
2. 进入 **App roles**（应用角色）> **Create app role**（创建应用角色）
3. 参考 LiteLLM [支持的角色](../access_control.md#%E5%85%A8%E5%B1%80%E4%BB%A3%E7%90%86%E8%A7%92%E8%89%B2)来配置应用角色：
   - **Display name**（显示名称）：Admin Viewer（或你偏好的显示名称）
   - **Value**（值）：`proxy_admin_viewer`（必须与某个 LiteLLM 角色值完全一致）
4. 点击 **Apply**（应用）保存角色
5. 对你想使用的每个 LiteLLM 角色重复上述操作


支持的取值为 `proxy_admin`、`proxy_admin_viewer`、`internal_user` 和 `internal_user_viewer`。分配角色前请先阅读[角色权限](../access_control.md#%E5%85%A8%E5%B1%80%E4%BB%A3%E7%90%86%E8%A7%92%E8%89%B2)。

<Image img={require('../../../img/app_roles.png')} style={{ width: '900px', height: 'auto' }} />

---

### 步骤 2：把用户分配到应用角色

1. 在 [Azure 门户](https://portal.azure.com/)中打开 **Enterprise Applications**（企业应用程序）。
2. 选择你的 LiteLLM 应用
3. 进入 **Users and groups**（用户和组）> **Add user/group**（添加用户/组）
4. 选择用户
5. 在 **Select a role**（选择角色）下，选择你创建的应用角色（例如 `proxy_admin_viewer`）
6. 点击 **Assign**（分配）保存

<Image img={require('../../../img/app_role2.png')} style={{ width: '900px', height: 'auto' }} />

---

### 步骤 3：登录并验证

1. 通过 SSO 登录 LiteLLM UI
2. LiteLLM 会自动从 JWT 令牌中提取应用角色
3. 用户将被赋予对应角色（可在 UI 中查看用户资料下拉菜单来验证）

<Image img={require('../../../img/app_role3.png')} style={{ width: '900px', height: 'auto' }} />

**注意：** 来自 Entra ID 的角色优先级高于 LiteLLM 数据库中已有的角色。这确保你的 SSO 提供商是用户角色的权威来源。

## 通过通用 OIDC 提供商分配角色

将 `GENERIC_USER_ROLE_ATTRIBUTE` 设置为包含用户 LiteLLM 角色的属性。支持 `claims.role`、`attributes.litellm_role` 这类嵌套路径。

```bash
GENERIC_USER_ROLE_ATTRIBUTE="claims.role"
```

支持的取值为 `proxy_admin`、`proxy_admin_viewer`、`internal_user` 和 `internal_user_viewer`。分配角色前请先阅读[角色权限](../access_control.md#%E5%85%A8%E5%B1%80%E4%BB%A3%E7%90%86%E8%A7%92%E8%89%B2)。

## 通过 SAML 分配角色与团队

在[配置好 SAML 登录](../saml_sso.md)之后，把 LiteLLM 角色和团队 ID 写入 SAML 断言。LiteLLM 能识别下面这些常见属性名；如果你的 IdP 使用其他名称，可以进行覆盖：

| 环境变量 | 默认候选值 | 含义 |
| --- | --- | --- |
| `SAML_ATTRIBUTE_ROLE` | `role`, `roles`, `litellm_role` | 映射到 LiteLLM 用户角色的属性。 |
| `SAML_ATTRIBUTE_TEAM_IDS` | `teams`, `team_ids`, `groups` | 映射到 LiteLLM 团队 ID 的属性。 |

```bash
SAML_ATTRIBUTE_ROLE="role"
SAML_ATTRIBUTE_TEAM_IDS="teams"
```

角色取值必须是 `proxy_admin`、`proxy_admin_viewer`、`internal_user` 或 `internal_user_viewer`。

- **Okta：** 添加一个名为 `role` 的自定义属性或组属性声明（Group Attribute Statement），取值为某个受支持的 LiteLLM 角色。
- **Microsoft Entra ID：** 添加一个名为 `role` 的自定义声明（custom claim），其来源为应用角色或目录属性。

## 通过自定义 SSO 处理器分配角色

如需在登录后进行自定义的角色分配，请使用[自定义 SSO 处理器](../custom_sso.md#option-2-custom-sso-handler-post-authentication)。返回 `user_role=None` 会保留 LiteLLM 中已存储的角色；若显式返回某个角色，则每次登录时都会覆盖它。

## 将 SSO 用户加入团队 {#auto-add-sso-users-to-teams-oidc}

对于 OIDC 提供商（Okta、Google、通用 SSO），你可以从身份提供商返回的令牌中提取一个声明（claim），写入用户的 `team_ids`。每次 SSO 登录时，LiteLLM 会读取该声明，并把用户加入每个匹配的团队。

若要按计划从 LDAP 组同步团队成员身份，请参见 [LDAP 团队同步](../ldap_sync.md)。

### 步骤 1：告诉 LiteLLM 包含团队 ID 的声明字段

```yaml showLineNumbers title="config.yaml"
general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  litellm_jwtauth:
    team_ids_jwt_field: "groups" # any claim; dot notation works for nested claims, e.g. "resource_access.myapp.groups"
```

这里假设提供商返回的令牌形如下：

```json
{
  "groups": ["team_id_1", "team_id_2"]
}
```

如果不确定提供商发送了什么，可以用 [SSO 调试流程](../admin_ui_sso.md#%E8%B0%83%E8%AF%95-sso-jwt-%E5%AD%97%E6%AE%B5)查看收到的声明。

### 步骤 2：在 LiteLLM 上创建团队

声明的取值必须与 LiteLLM 上已存在团队的 `team_id` 一致。团队不会根据 OIDC 声明自动创建，没有匹配团队的声明取值会被跳过。

```bash showLineNumbers title="创建 team_id 与 SSO 组取值一致的团队"
curl -X POST '<PROXY_BASE_URL>/team/new' \
-H 'Authorization: Bearer <PROXY_MASTER_KEY>' \
-H 'Content-Type: application/json' \
-d '{
    "team_alias": "team_1",
    "team_id": "team_id_1"
}'
```

### 步骤 3：测试 SSO 流程

通过 SSO 登录，然后在 UI（内部用户页面）中确认用户的团队成员身份。这里有一段[视频演示](https://www.loom.com/share/8959be458edf41fd85937452c29a33f3?sid=7ebd6d37-569a-4023-866e-e0cde67cb23e)。

有些提供商只在访问令牌（access token）中包含 groups 声明，而不在 userinfo 响应中返回。此时可以通过 `ui_access_mode` 配置该声明，它同样会解码访问令牌。注意这种形式还会把 UI 登录限制在给定组的成员之内：

```yaml showLineNumbers title="config.yaml"
general_settings:
  ui_access_mode:
    type: "restricted_sso_group"
    restricted_sso_group: "<group required for UI access>"
    sso_group_jwt_field: "groups"
```

对于 Microsoft Entra ID，组成员身份改为从 Microsoft Graph API 读取，请按照[这篇教程](../../tutorials/msft_sso.md)操作。对于 SAML，团队 ID 来自断言属性，参见 [SAML 角色与团队](https://docs.litellm.ai/docs/proxy/access_management/sso_permissions#assign-roles-and-teams-through-saml)。

## 限制个人密钥的创建 {#restrict-personal-key-creation}

若要把个人密钥的创建限制为代理管理员，请在 `config.yaml` 中设置 `key_generation_settings`。个人密钥不属于任何团队。LiteLLM 会在 `/key/generate` 上强制执行这一限制，因此它对管理界面和直接 API 调用都生效。

```yaml
litellm_settings:
  key_generation_settings:
    personal_key_generation:
      allowed_user_roles: ["proxy_admin"]
```

全部可选项请参见[限制密钥生成](../virtual_keys.md#%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F)。
