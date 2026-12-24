---
title: "设置 SAML"
description: "在 n8n 中使用 SAML SSO 的通用设置说明。"
---


在 n8n 中使用 SAML SSO 的通用设置说明。

:::note
**功能可用性**

SAML 可用于：

* **n8n Cloud**：企业版
* **自托管**：Business、企业版

你需要是实例所有者或管理员才能启用和配置 SAML。
:::

:::note
**使用环境变量配置**

自 n8n 2.18.0 起，可以改用环境变量（而非 UI）来配置 SAML。参见 [SSO 环境变量](/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/sso/)。
:::

## 启用 SAML <a id="enable-saml"></a>

1. 在 n8n 中，前往 **Instance settings**（实例设置）> **Authentication**（身份验证）> **Single sign-on (SSO)**（单点登录）。
2. 记下 n8n 的 **Redirect URL** 和 **Entity ID URL**。
   * **可选**：如果你的 IdP 支持通过导入元数据设置 SAML，可以访问 **Entity ID URL** 并保存 XML。
   * **可选**：如果你的 n8n 运行在负载均衡器之后，请确保已配置 `N8N_EDITOR_BASE_URL`。
3. 在你的身份提供方（IdP）处设置 SAML。你需要 **Redirect URL** 和 **Entity ID URL**，可能还需要一个 IdP 用户的邮箱地址和姓名。
4. 在 IdP 中完成设置后，把元数据 XML 载入 n8n。可以使用元数据 URL 或原始 XML：
   * **Metadata URL**：把来自 IdP 的元数据 URL 复制到 n8n 的 **Identity Provider Settings** 字段。
   * **Raw XML**：从 IdP 下载元数据 XML，把 **Identiy Provider Settings** 切换到 **XML**，然后把原始 XML 复制到 **Identity Provider Settings**。
5. 选择 **Save settings**。
6. 选择 **Test settings**，检查你的 SAML 设置是否正常工作。
7. 把 SAML 2.0 设为 **Activated**。

:::note
**SAML 请求类型**

默认情况下，n8n 使用 HTTP Redirect binding 向你的 IdP 发送登录请求。n8n 也支持 HTTP POST binding，可通过 SAML 配置 API 中的 `loginBinding` 设置开启。请把你的 IdP 配置为接受 n8n 所使用的 binding。

使用 POST binding 时，n8n 通过一个自动提交的表单发送请求。如果你设置了自定义 Content Security Policy，请不要包含 `form-action 'self'`，因为它会阻止该表单。
:::

:::caution
**升级提示：n8n 会校验 SAML 响应**

n8n 会检查每个 SAML 响应是否属于你的实例：

* 响应中的 audience 必须与 n8n 的 **Entity ID URL** 匹配。
* 响应中的 destination 和 recipient 必须与 n8n 的 **Redirect URL** 匹配。
* n8n 对每个 SAML 响应只接受一次。
* IdP 元数据必须包含签名证书。

这些检查存在于 n8n 1.123.102、2.49.7、2.50.2、3.4.1 及更高版本中。n8n 2.50.0 和 2.50.1 没有这些检查。

如果你的 IdP 使用不同的值（例如因为你用不同的域配置了它），升级后 SSO 登录会失败。请把来自 **Instance settings** > **Authentication** > **Single sign-on (SSO)** 的 **Entity ID URL** 和 **Redirect URL** 复制到你的 IdP 中：把 **Entity ID URL** 填到 audience 字段，把 **Redirect URL** 填到 destination 和 recipient 字段：

* Okta：**Audience URI** 和 **Single sign-on URL**。如果 **Use this for Recipient URL and Destination URL** 被取消勾选，请把 **Redirect URL** 同时填到 **Recipient URL** 和 **Destination URL**。
* Microsoft Entra：**Identifier** 和 **Reply URL**。

如果 n8n 在这些字段中显示的域不对，请把 `N8N_EDITOR_BASE_URL` 设为你 n8n 实例的公开 URL。

SSO 登录失败时，实例所有者仍可用邮箱和密码登录。错误代码参见 [SAML SSO 故障排查](/administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml/#sign-in-errors)。
:::

## 通用 IdP 设置 <a id="generic-idp-setup"></a>

配置 IdP 的步骤因所选 IdP 而异。以下是一些常见的设置任务：

* 在你的 IdP 中为 n8n 创建一个应用。
* 把 n8n 属性映射到 IdP 属性：

| 取值（IdP 侧）                        | 名称格式      | 名称                                                                 |
| ------------------------------------- | ------------- | -------------------------------------------------------------------- |
| 用户邮箱                            | URI Reference | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress` |
| 用户名（First Name）                       | URI Reference | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/firstname`    |
| 用户姓（Last Name）                       | URI Reference | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/lastname`     |
| 用户主体名（UPN，每个用户唯一）          | URI Reference | `http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn`          |

:::caution
**userPrincipalName 必须对每个用户唯一**

n8n 使用 `upn` 声明值作为把 SAML 身份关联到 n8n 账户的键。请给每个用户一个不同的值，例如其登录名或邮箱。如果你的 IdP 给多个人发送了相同的值，他们会全部登录到同一个 n8n 账户。不要把声明名称（`http://schemas.xmlsoap.org/ws/2005/05/identity/claims/upn`）当作每个用户的取值。
:::

### 实例与项目访问配置 <a id="instance-and-project-access-provisioning"></a>

n8n 支持通过 SSO 配置实例角色和项目角色。当用户通过 SAML 登录时，n8n 可以根据 SAML 响应中的属性自动分配其实例角色和项目访问权限。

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

一个例外：使用 **Map rules on your IdP** 时，如果 `n8n_instance_role` 属性缺失，而你从未更改过 **Default condition**，现有用户会保留其实例角色。参见 [在你的 IdP 上映射规则](#map-rules-on-your-idp)。

保存此更改前，n8n 会要求你下载两个 CSV 文件，其中包含你当前的访问权限设置。请保留这些文件以备参考。
:::

#### 选择角色映射方法 <a id="choose-a-role-mapping-method"></a>

当 **Role assignment** 设为 **Instance roles via SSO** 或 **Instance and project roles via SSO** 时，会出现 **Role mapping method**（角色映射方法）下拉框。你可以选择：

* **Map rules on your IdP**：n8n 直接从 SAML 响应中读取 n8n 专用属性（`n8n_instance_role` 和 `n8n_projects`）。由你的 IdP 管理员配置每个用户或组应获得哪个 n8n 角色或项目。
* **Map rules inside n8n**：你在 n8n 中定义表达式，对用户的 SAML 属性求值并返回角色。当你的 IdP 无法表达 n8n 专用角色逻辑，或 IT 治理流程导致 IdP 侧改动很慢时，可使用此选项。

#### 在你的 IdP 上映射规则 <a id="map-rules-on-your-idp"></a>

在你的 IdP 中的组或单个用户上配置这些属性：

| 取值（IdP 侧）      | 数据类型  | 名称                |
| ------------------- | --------- | ------------------- |
| `n8n_instance_role` | string    | `n8n_instance_role` |
| `n8n_projects`      | array     | `n8n_projects`      |

**配置 `n8n_instance_role` 属性**

`n8n_instance_role` 是为 IdP 上的某个组或用户配置的字符串。

如果该属性缺失、为空，或不匹配任何 n8n 实例角色，n8n 会使用 **Role mapping method** 下方的 **Default condition**（默认条件）设置。该设置自 n8n 2.34.0 起可用：

* 如果你从未更改过该设置：它显示为 **Member**，但 n8n 不会更改现有用户的角色。你在 IdP 上移除该值，并不会移除 n8n 中的角色。新用户会获得 Member 角色。
* 如果你把它改成了某个角色并保存：n8n 会分配该角色。
* 如果你把它改成 **Block access** 并保存：n8n 会阻止登录，并且不为新用户创建账户。

不修改该设置、直接保存设置页面不算一次更改。一旦更改并保存，就无法再从设置页面回到第一种行为。

支持的实例角色：

* `global:member`
* `global:admin`
* `global:chatUser`

**配置 `n8n_projects` 属性**

`n8n_projects` 是为 IdP 上的某个组或用户配置的字符串数组。每个元素都必须遵循 `<project-id>:<role>` 格式。

例如：

* `bHsykgeFirmIhezz:viewer`
* `4K3zrg3DvlMFFTB7:editor`
* `dCjnYuEpYOUBVaNe:admin`

对于启用项目配置时已有的访问权限，可以在下载的 CSV 文件中找到项目 ID。

对于新项目，在浏览器中查看项目时从 URL 获取项目 ID。在 URL `<your-domain>/projects/VVRWZaq5DRxaf9O1/workflows` 中，项目 ID 就是 `VVRWZaq5DRxaf9O1`。

#### 在 n8n 内映射规则 <a id="map-rules-inside-n8n"></a>

**Map rules inside n8n** 自 n8n 2.19.0 起可用。

使用此选项，可以在 n8n 内部而不是 IdP 中定义组到角色的映射。每条规则都是一个表达式，n8n 会用 IdP 响应中的 SAML 属性对它求值。

**表达式的运作方式**

* 表达式通过一个 `$claims` 对象访问 IdP 响应中的所有 SAML 属性。
* 如果表达式返回 `true`，n8n 会分配你在该规则上选择的角色。
* 规则自上而下求值，第一条匹配的规则生效。
* 规则会在每次登录时重新求值，因此角色变更会在用户的下一个会话生效。
* `$claims` 暴露的是 SAML 原始属性。n8n 不会对它们做规范化处理，所以请针对你的 IdP 实际发送的结构来写表达式。SAML 组成员身份通常以多值属性的形式传递，但具体结构取决于你的 IdP。

:::note
**检查你的 SAML 响应结构**

不同的 IdP 对组和其他属性的序列化方式各不相同。写规则之前，请使用 SAML Chrome Panel 这类浏览器工具（或你的 IdP 的测试工具）检查 SAML 响应，确认属性名称和结构。
:::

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

## 常见 IdP 的设置资源 <a id="setup-resources-for-common-idps"></a>

常见 IdP 的文档链接。

| IdP          | 文档                                                                                                                                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth0        | [将 Auth0 配置为 SAML 身份提供方：手动配置 SSO 集成](https://auth0.com/docs/authenticate/single-sign-on/outbound-single-sign-on/configure-auth0-saml-identity-provider#manually-configure-sso-integrations) |
| Authentik    | [Applications](https://goauthentik.io/docs/applications) 与 [SAML Provider](https://docs.goauthentik.io/add-secure-apps/providers/saml/)                                                                                           |
| Azure AD     | [使用 Azure Active Directory 进行 SAML 认证](https://learn.microsoft.com/en-us/azure/active-directory/fundamentals/auth-saml)                                                                                                      |
| JumpCloud    | [如何用 JumpCloud 设置 SAML (SSO) 应用](https://jumpcloud.com/support/integrate-with-zoom#configuring-the-sso-integration)（以 `Zoom` 为例）                                                                   |
| Keycloak     | 根据你的托管方式选择一份 [Getting Started](https://www.keycloak.org/guides#getting-started) 指南。                                                                                                                            |
| Okta         | n8n 提供 [Workforce Identity 设置指南](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml/)，其中包含分步 PDF 指南                   |
| PingIdentity | [PingOne SSO](https://docs.pingidentity.com/pingone/getting_started_with_pingone/p1_p1sso_start.html)                                                                                                                                   |

## 相关资源

* [使用 SAML](/administer/manage-users-and-access/verify-user-identity/use-saml/)
* [Okta Workforce Identity SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-okta-workforce-identity-saml/)
* [Azure AD SAML 设置](/administer/manage-users-and-access/verify-user-identity/use-saml/set-up-azure-ad-saml/)
* [SAML 故障排查](/administer/manage-users-and-access/verify-user-identity/use-saml/troubleshoot-saml/)
* [用 SAML 管理用户](/administer/manage-users-and-access/verify-user-identity/use-saml/manage-users-with-saml/)
