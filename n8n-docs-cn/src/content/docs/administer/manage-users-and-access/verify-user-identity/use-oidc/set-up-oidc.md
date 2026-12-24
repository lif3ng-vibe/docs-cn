---
title: "设置 OIDC"
description: "在 n8n 中启用 OIDC SSO 的设置说明。"
---


在 n8n 中启用 OIDC SSO 的设置说明。

使用你的身份提供方在 n8n 中设置 OpenID Connect（OIDC）单点登录（SSO）。

:::note
**功能可用性**

OIDC 可用于：

* **n8n Cloud**：企业版
* **自托管**：企业版

你需要是实例所有者或管理员才能启用和配置 OIDC。
:::

:::note
**功能可用性**

自 n8n 2.18.0 起，可以改用环境变量（而非 UI）来配置 OIDC。参见 [SSO 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/sso/)。
:::

## 设置并启用 OIDC <a id="setting-up-and-enabling-oidc"></a>

1. 在 n8n 中，前往 **Instance settings**（实例设置）> **Authentication**（身份验证）> **Single sign-on (SSO)**（单点登录）。
2. 在 **Select Authentication Protocol** 下，从下拉框中选择 **OIDC**。
3. 复制显示的 **redirect URL**（重定向 URL，例如 `https://yourworkspace.app.n8n.cloud/rest/sso/oidc/callback`）。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p><strong>负载均衡器或代理的额外配置</strong></p><p>如果你的 n8n 运行在负载均衡器之后，请确保设置 <a href="/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment/"><code>N8N_EDITOR_BASE_URL</code> 环境变量</a>。</p></div>
4. 在你的身份提供方（IdP）处设置 OIDC。你需要：
   * 在 IdP 中创建一个新的 OIDC 客户端/应用。
   * 配置上一步中的重定向 URL。
   * 记下 IdP 提供的 **Client ID** 和 **Client Secret**。
5. 在你的 IdP 中找到 **Discovery Endpoint**（发现端点，也叫 well-known 配置端点）。它通常是如下格式：

   ```
   https://your-idp-domain/.well-known/openid-configuration
   ```
6. 在 n8n 中完成 OIDC 配置：
   * **Discovery Endpoint**：填入来自你的 IdP 的发现端点 URL。
   * **Client ID**：填入你在 IdP 注册应用时获得的 client ID。
   * **Client Secret**：填入你在 IdP 注册应用时获得的 client secret。
7. 选择 **Save settings**。
8. 把 OIDC 设为 **Activated**。

### 实例与项目访问配置 <a id="instance-and-project-access-provisioning"></a>

n8n 支持通过 SSO 配置实例角色和项目角色。当用户通过 OIDC 登录时，n8n 可以根据 IdP 响应中的声明（claim）自动分配其实例角色和项目访问权限。

角色配置自 n8n 1.122.2 起可用。

#### 选择角色分配方式 <a id="choose-how-roles-are-assigned"></a>

在 n8n 中，前往 **Instance settings** > **Authentication** > **Single sign-on (SSO)**。使用 **Role assignment**（角色分配）下拉框选择 n8n 如何为通过 SSO 登录的用户分配角色。默认值为 **Assigned manually in n8n**（在 n8n 中手动分配）。

可选项有：

* **Assigned manually in n8n**：管理员直接在 n8n 中分配每个角色。不与 IdP 自动映射。
* **Instance roles via SSO**：登录时 n8n 从 IdP 读取用户的实例角色。项目访问权限仍在 n8n 中手动管理。
* **Instance and project roles via SSO**：登录时 n8n 从 IdP 同时读取实例角色和项目访问权限。

角色会在每次登录时重新评估，因此 IdP 中的变更会在用户下次登录时生效。

:::caution
**现有访问权限将被覆盖**

当你启用某个 SSO 配置模式后，n8n 内授予的、但未反映在 IdP 响应中的任何访问权限，都会在用户下次登录时被移除。

一个例外：使用 **Map rules on your IdP** 时，如果 `n8n_instance_role` 声明缺失，而你从未更改过 **Default condition**，现有用户会保留其实例角色。参见 [在你的 IdP 上映射规则](#map-rules-on-your-idp)。

保存此更改前，n8n 会要求你下载两个 CSV 文件，其中包含你当前的访问权限设置。请保留这些文件以备参考。
:::

#### 选择角色映射方法 <a id="choose-a-role-mapping-method"></a>

当 **Role assignment** 设为 **Instance roles via SSO** 或 **Instance and project roles via SSO** 时，会出现 **Role mapping method**（角色映射方法）下拉框。你可以选择：

* **Map rules on your IdP**：n8n 直接从 IdP 响应中读取 n8n 专用声明（`n8n_instance_role` 和 `n8n_projects`）。由你的 IdP 管理员配置每个用户或组应获得哪个 n8n 角色或项目。
* **Map rules inside n8n**：你在 n8n 中定义表达式，对用户的 OIDC 声明求值并返回角色。当你的 IdP 无法表达 n8n 专用角色逻辑，或 IT 治理流程导致 IdP 侧改动很慢时，可使用此选项。

#### 在你的 IdP 上映射规则 <a id="map-rules-on-your-idp"></a>

在你的 OIDC 授权服务器上添加一个名为 `n8n` 的额外作用域（scope），并包含以下两个声明：

| **名称**            | **数据类型** | **作用域** | **令牌类型** |
| ------------------- | ------------- | --------- | -------------- |
| `n8n_instance_role` | string        | `n8n`     | ID             |
| `n8n_projects`      | string array  | `n8n`     | ID             |

这两个声明必须始终包含在授权服务器返回的 ID Token 中。请在 IdP 中有 n8n 访问权限的用户组上配置它们。

**配置 `n8n_instance_role` 声明**

`n8n_instance_role` 是为 IdP 上的某个组或用户配置的字符串。

如果该声明缺失、为空，或不匹配任何 n8n 实例角色，n8n 会使用 **Role mapping method** 下方的 **Default condition**（默认条件）设置。该设置自 n8n 2.34.0 起可用：

* 如果你从未更改过该设置：它显示为 **Member**，但 n8n 不会更改现有用户的角色。你在 IdP 上移除该值，并不会移除 n8n 中的角色。新用户会获得 Member 角色。
* 如果你把它改成了某个角色并保存：n8n 会分配该角色。
* 如果你把它改成 **Block access** 并保存：n8n 会阻止登录，并且不为新用户创建账户。

不修改该设置、直接保存设置页面不算一次更改。一旦更改并保存，就无法再从设置页面回到第一种行为。

支持的实例角色：

* `global:member`
* `global:admin`
* `global:chatUser`

**配置 `n8n_projects` 声明**

`n8n_projects` 是为 IdP 上的某个组或用户配置的字符串数组。每个元素都必须遵循 `<project-id>:<role>` 格式。

例如：

* `bHsykgeFirmIhezz:viewer`
* `4K3zrg3DvlMFFTB7:editor`
* `dCjnYuEpYOUBVaNe:admin`

对于启用项目配置时已有的访问权限，可以在下载的 CSV 文件中找到项目 ID。

对于新项目，在浏览器中查看项目时从 URL 获取项目 ID。在 URL `<your-domain>/projects/VVRWZaq5DRxaf9O1/workflows` 中，项目 ID 就是 `VVRWZaq5DRxaf9O1`。

#### 在 n8n 内映射规则 <a id="map-rules-inside-n8n"></a>

**Map rules inside n8n** 自 n8n 2.19.0 起可用。

使用此选项，可以在 n8n 内部而不是 IdP 中定义组到角色的映射。每条规则都是一个表达式，n8n 会用 IdP 响应中的 OIDC 声明对它求值。

**表达式的运作方式**

* 表达式通过一个 `$claims` 对象访问 IdP 响应中的所有 OIDC 声明。
* 如果表达式返回 `true`，n8n 会分配你在该规则上选择的角色。
* 规则自上而下求值，第一条匹配的规则生效。
* 规则会在每次登录时重新求值，因此角色变更会在用户的下一个会话生效。
* `$claims` 暴露的是 IdP 原始响应。n8n 不会对它做规范化处理，所以请针对你的 IdP 实际发送的结构来写表达式。

:::note
**让你的 IdP 发送 groups 声明**

大多数基于组的规则需要 OIDC 响应中有 `groups` 声明。这个声明默认不包含，你需要配置 IdP 来发送它。例如，在 Okta 中添加 `groups` 作用域，或在 Azure AD 的令牌配置中配置 `groups` 声明。写规则之前请先检查你 IdP 的响应，以了解确切的声明名称和结构。
:::

**userinfo 响应示例**

认证完成后，n8n 会调用 IdP 的 userinfo 端点来获取用户的声明。典型的响应如下：

```json
{
  "sub": "00uwyqw9raWrKRJ0Q697",
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "email_verified": true,
  "given_name": "Jane",
  "family_name": "Doe",
  "groups": [
    "Everyone",
    "n8n admins",
    "n8n members",
    "Operations"
  ]
}
```

`$claims` 会映射这个负载：`$claims.email` 是字符串，`$claims.groups` 是字符串数组，两者都可以使用标准 JavaScript 方法。具体的组名取决于你的 IdP。有些提供方（例如 Azure AD）发送的是组 UUID 而不是显示名称，这种情况下你的表达式需要引用 UUID。

要在 Okta 中检查你自己的 userinfo 响应，可以用有效的 access token 直接调用 userinfo 端点。你可以从 **Security** > **API** > **Authorization Servers** > 你的服务器 > **Token Preview** 标签页获取一个测试用 access token，然后运行：

```
curl -H "Authorization: Bearer <access-token>" https://<your-okta-domain>/oauth2/<auth-server-id>/v1/userinfo
```

**实例角色规则**

在 **Instance role rules** 下，选择 **Add rule** 创建一条规则。输入一个条件表达式，并选择条件返回 `true` 时要分配的实例角色。

例如，要给 IdP `admin` 组中的所有用户分配 **Admin** 角色：

```
{{ $claims.groups.includes('admin') }}
```

**Default condition** 行设置的是没有任何规则匹配时用户得到的角色。默认为 **Member**。

**项目角色规则**

在 **Project role rules** 下，选择 **Add rule** 创建一条规则，在一个或多个项目中分配项目角色。

例如，要让 `operations` 组中的用户在 **Operations** 项目中获得 **Project Editor** 角色，把表达式设为：

```
{{ $claims.groups.includes('operations') }}
```

在 **assign** 字段中选择角色，在 **in** 字段中选择目标项目。不匹配任何项目规则的用户不会获得任何项目访问权限。

:::caution
**手动角色管理被禁用**

当 **Map rules inside n8n** 启用时，用于手动分配用户角色的 UI 控件会被禁用。所有角色分配都经由映射规则完成。
:::

:::caution
**切换映射方法**

从 **Map rules inside n8n** 切回 **Map rules on your IdP** 会移除所有在 n8n 内创建的映射。如果你的 IdP 中没有设置等效的映射，用户可能在下次登录时失去当前分配的角色。应用此更改前，n8n 会要求你确认。
:::

## 各提供方的 OIDC 设置 <a id="provider-specific-oidc-setup"></a>

### Okta <a id="okta"></a>

在 Okta 中设置 OIDC 的步骤与下文 Auth0 的做法类似。

对于 Okta，你可以下载 PDF 版的可视化分步指南：

[📎 在 Okta 中设置 OIDC 的可视化分步指南](https://docs.n8n.io/files/HEm9JHzoznryQqt8x2an)


### Auth0 <a id="auth0"></a>

1. **在 Auth0 中创建应用**：
   * 登录你的 Auth0 Dashboard。
   * 前往 **Applications** > **Applications**。
   * 点击 **Create Application**。
   * 输入名称（例如 "n8n SSO"），选择 **Regular Web Applications**。
   * 点击 **Create**。
2. **配置应用**：
   * 前往新应用的 **Settings** 标签页。
   * **Allowed Callback URLs**：添加你的 n8n 重定向 URL，来自 **Instance settings** > **Authentication** > **Single sign-on (SSO)** > **OIDC**。
   * **Allowed Web Origins**：添加你的 n8n 基础 URL（例如 `https://yourworkspace.app.n8n.cloud`）。
   * 点击 **Save Changes**。
3. **获取凭据**：
   * **Client ID**：在 **Settings** 标签页中找到。
   * **Client Secret**：在 **Settings** 标签页中找到。
   * **Discovery Endpoint**：`https://{your-auth0-domain}.auth0.com/.well-known/openid-configuration`。
4. **在 n8n 中完成 OIDC 配置：**
   * **Discovery Endpoint**：填入来自 Auth0 的发现端点 URL。
   * **Client ID**：填入你在 Auth0 设置中找到的 client ID。
   * **Client Secret**：填入你在 Auth0 设置中找到的 client secret。
5. 选择 **Save settings**。
6. 把 OIDC 设为 **Activated**。

## 发现端点参考 <a id="discovery-endpoints-reference"></a>

* **Google 发现端点示例**：

```
https://accounts.google.com/.well-known/openid-configuration
```

* **Microsoft Azure AD 发现端点示例**：

```
https://login.microsoftonline.com/{tenant-id}/v2.0/.well-known/openid-configuration
```

* **Auth0 发现端点示例**：

```
https://{your-domain}.auth0.com/.well-known/openid-configuration
```

* **Okta 发现端点示例**：

```
https://{your-domain}.okta.com/.well-known/openid-configuration
```

* **Amazon Cognito 发现端点示例**：

```
https://cognito-idp.{region}.amazonaws.com/{user-pool-id}/.well-known/openid-configuration
```

## 相关资源

* [使用 OIDC](/administer/manage-users-and-access/verify-user-identity/use-oidc/)
* [OIDC 故障排查](/administer/manage-users-and-access/verify-user-identity/use-oidc/troubleshoot-oidc/)
