---
title: "Microsoft Entra ID 凭据"
---


Microsoft Entra ID 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Microsoft Entra ID 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Microsoft Entra ID](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftentra/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 Microsoft Entra ID 账户或订阅。
* 如果用户账户由企业 Microsoft Entra 账户管理，管理员账户需要为该用户启用 “User can consent to apps accessing company data on their behalf” 选项（参见 [Microsoft Entra 文档](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)）。

创建 [Microsoft Azure](https://azure.microsoft.com/) 账户时，Microsoft 会附带一个 Entra ID 免费套餐。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Microsoft Entra ID 的文档](https://www.microsoft.com/en-us/security/business/identity-access/azure-active-directory)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详细信息。选择 **Connect my account**，即可通过浏览器完成连接。
:::

对于自托管用户，从零开始配置 OAuth2 主要有两个步骤：

1. 在 Microsoft Identity Platform 中[注册应用程序](#register-an-application)。
2. 为该应用[生成客户端机密](#generate-a-client-secret)。

下面是每个步骤的详细操作说明。更多关于 Microsoft OAuth2 web 流程的细节，参见 [Microsoft 身份验证与授权基础](https://learn.microsoft.com/en-us/graph/auth/auth-concepts)。

### 注册应用程序 <a id="register-an-application"></a>

在 Microsoft Identity Platform 中注册应用程序：

1. 打开 [Microsoft 应用注册门户](https://aka.ms/appregistrations)。
2. 选择 **Register an application**。
3. 为你的应用输入一个 **Name**。
4. 在 **Supported account types** 中，选择 **Accounts in any organizational directory (Any Azure AD directory - Multi-tenant) and personal Microsoft accounts (for example, Skype, Xbox)**。
5. 在 **Register an application** 中：
   1. 从 n8n 凭据中复制 **OAuth Callback URL**。
   2. 将其粘贴到 **Redirect URI (optional)** 字段中。
   3. 选择 **Select a platform** > **Web**。
6. 选择 **Register**，完成应用创建。
7. 复制 **Application (client) ID**，粘贴到 n8n 中作为 **Client ID**。

更多信息参见[在 Microsoft Identity Platform 中注册应用程序](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)。

### 生成客户端机密 <a id="generate-a-client-secret"></a>

应用创建完成后，为它生成一个客户端机密（client secret）：

1. 在你的 Microsoft 应用页面，从左侧导航选择 **Certificates & secrets**。
2. 在 **Client secrets** 中，选择 **+ New client secret**。
3. 为客户端机密输入一个 **Description**，例如 `n8n credential`。
4. 选择 **Add**。
5. 复制 **Value** 列中的 **Secret**。
6. 将其粘贴到 n8n 中作为 **Client Secret**。
7. 在 n8n 中选择 **Connect my account**，完成连接设置。
8. 登录你的 Microsoft 账户，并允许该应用访问你的信息。

更多关于添加客户端机密的信息，参见 Microsoft 的 [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)。

你也可以用证书（`private_key_jwt`）代替客户端机密对此凭据进行身份验证：把 **Authentication** 设为 **Certificate**，并提供私钥和证书。完整步骤参见[使用证书进行身份验证](/integrations/builtin/credentials/microsoft/#authenticate-with-a-certificate)。

### Microsoft Graph API Base URL <a id="microsoft-graph-api-base-url"></a>

Microsoft Entra ID 凭据扩展自 Microsoft OAuth2 API 凭据，支持不同的 Microsoft 云环境。根据你租户所在的云环境选择合适的端点：

* **Global**：用于标准 Microsoft 365 租户（默认）
* **US Government**：用于 Azure US Government (GCC) 租户
* **US Government DOD**：用于 Azure US Government 国防部租户
* **China**：用于由世纪互联在中国运营的 Microsoft 365

:::caution
**政府云授权 URL**

如果你使用政府云租户，可能还需要把凭据中的 **Authorization URL** 和 **Access Token URL** 字段更新为政府云端点。例如：

* US Government：使用 `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/authorize` 和 `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/token`
* 把 `{tenant}` 替换为你的租户 ID，多租户应用则使用 `common`
  :::

## 设置自定义作用域 <a id="setting-custom-scopes"></a>

Microsoft Entra ID 凭据默认使用以下作用域：

* [`openid`](https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc#the-openid-scope)
* [`offline_access`](https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc#the-offline_access-scope)
* [`AccessReview.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#accessreviewreadwriteall)
* [`Directory.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#directoryreadwriteall)
* [`NetworkAccessPolicy.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#networkaccesspolicyreadwriteall)
* [`DelegatedAdminRelationship.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#delegatedadminrelationshipreadwriteall)
* [`EntitlementManagement.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#entitlementmanagementreadwriteall)
* [`User.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#userreadwriteall)
* [`Directory.AccessAsUser.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#directoryaccessasuserall)
* [`Sites.FullControl.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#sitesfullcontrolall)
* [`GroupMember.ReadWrite.All`](https://learn.microsoft.com/en-us/graph/permissions-reference#groupmemberreadwriteall)

要为凭据选择不同的作用域，请启用 **Custom Scopes** 开关并编辑 **Enabled Scopes** 列表。注意：作用域限制更严格时，某些功能可能无法按预期工作。

## 组织级 Microsoft 集成的委托访问 <a id="delegated-access-for-organisation-wide-microsoft-integrations"></a>

本节说明 n8n 管理员如何注册一个带委托权限的 Entra ID 应用、一次性授予管理员同意，然后预配置 n8n，让组织中的其他用户无需自己完成 OAuth 应用注册就能连接 Microsoft 服务（Outlook、Teams、OneDrive 等）。

### 注册应用 <a id="register-the-app"></a>

1. 在 [Microsoft Entra 管理中心](https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade/quickStartType~/null/sourceType/Microsoft_AAD_IAM)中，前往 **App registrations** 并选择 **+ New registration**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="info" class="hint hint-info"><p>请在 <strong>App registrations</strong> 下注册，而不是 <strong>Enterprise applications</strong>。</p></div>
2. 为应用输入一个有意义的 **Name**，例如 `n8n Outlook`。
3. 在 **Supported account types** 下，选择 **Multiple Entra ID tenants**。
4. 在 **Allow only certain tenants (Preview)** 下，选择 **Manage allowed tenants** 并添加你的租户。添加后红色横幅就会消失。
5. **Redirect URI** 暂时留空，然后选择 **Register**。
6. 在应用概览页上，复制 **Application (client) ID**，后面会用到。

### 生成客户端机密 <a id="generate-a-client-secret"></a>

1. 在应用概览页上，在 **Client credentials** 下选择 **Add a certificate or secret**。
2. 选择 **+ New client secret**。
3. 输入一个 **Description**（例如 `n8n token`），并选择符合组织凭据策略的有效期。
4. 选择 **Add**。
5. 立即复制 **Value**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p>机密值只显示一次。务必先复制再离开页面：之后将无法再次查看。</p></div>

### 配置 API 权限 <a id="configure-api-permissions"></a>

1. 在左侧导航中，点击 **API permissions**。
2. 点击 **+ Add a permission** > **Microsoft Graph** > **Delegated permissions**。
3. 在 **Select permissions** 框中搜索每个所需作用域并勾选它旁边的复选框。对你想启用的每个集成所需的所有作用域都重复此操作。完整清单参见下方[各集成所需的作用域](#required-scopes-by-integration)。
4. 选择 **Add permissions**。

### 添加重定向 URI <a id="add-the-redirect-uri"></a>

1. 在 n8n 中创建一个工作流，包含你想配置的某个 Microsoft 集成的节点（例如 Microsoft Outlook）。
2. 打开节点，选择 **Set up credential** > **Create new credential**。
3. 给凭据起一个有意义的名字（例如 `admin@yourorg.com`）。
4. 复制 n8n 凭据面板中显示的 **OAuth Redirect URL**。
5. 回到 Entra，进入应用概览页，在 **Redirect URIs** 下选择 **Add a redirect URI**。
6. 选择 **+ Add redirect URI**，选择 **Web**，粘贴从 n8n 复制的 URL，然后选择 **Configure**。

### 在 n8n 中授予管理员同意 <a id="grant-admin-consent-in-n8n"></a>

1. 在 n8n 中，把之前复制的 **Client ID** 和 **Client Secret** 粘贴到凭据面板中。
2. 选择 **Connect to \[service]**（例如 **Connect to Microsoft Outlook**）。
3. 在登录弹窗中，勾选 **Consent on behalf of your organization**，然后选择 **Accept**。<br>

   <div data-gb-custom-block data-tag="hint" data-style="warning" class="hint hint-warning"><p>必须以管理员身份登录才能授予组织范围的同意。非管理员账户会看到需要管理员批准的提示。</p></div>
4. n8n 中的成功横幅会确认连接正常、同意已正确授予。

### 为用户预配置凭据 <a id="pre-configure-credentials-for-users"></a>

管理员同意授予后，使用[凭据覆盖](/administer/manage-credentials/credential-overwrites/)预配置 Client ID 和 Client Secret，让组织中的用户无需自己的应用注册即可连接。Docker 和 Kubernetes 的设置说明参见 [Microsoft OAuth 凭据覆盖配置指南](/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/pre-configure-microsoft-oauth-credentials/)。

### 各集成所需的作用域 <a id="required-scopes-by-integration"></a>

截至 2026 年 3 月，每个 Microsoft 集成需要以下作用域。在 Entra 中配置 API 权限时，请为每个计划启用的集成添加相应作用域。

| 集成                  | 所需作用域                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Microsoft Dynamics**       | `openid`, `offline_access`                                                                                                                                                                                                                                                                                                                                                                                |
| **Microsoft Entra ID**       | `openid`, `offline_access`, `AccessReview.ReadWrite.All`, `Directory.ReadWrite.All`, `NetworkAccessPolicy.ReadWrite.All`, `DelegatedAdminRelationship.ReadWrite.All`, `EntitlementManagement.ReadWrite.All`, `User.ReadWrite.All`, `Directory.AccessAsUser.All`, `Sites.FullControl.All`, `GroupMember.ReadWrite.All`                                                                                     |
| **Microsoft Excel**          | `openid`, `offline_access`, `Files.ReadWrite`                                                                                                                                                                                                                                                                                                                                                             |
| **Microsoft Graph Security** | `SecurityEvents.ReadWrite.All`, `offline_access`                                                                                                                                                                                                                                                                                                                                                          |
| **Microsoft OneDrive**       | `openid`, `offline_access`, `Files.ReadWrite.All`                                                                                                                                                                                                                                                                                                                                                         |
| **Microsoft Outlook**        | `openid`, `offline_access`, `Contacts.Read`, `Contacts.ReadWrite`, `Calendars.Read`, `Calendars.Read.Shared`, `Calendars.ReadWrite`, `Mail.ReadWrite`, `Mail.ReadWrite.Shared`, `Mail.Send`, `Mail.Send.Shared`, `MailboxSettings.Read`                                                                                                                                                                   |
| **Microsoft SharePoint**     | `openid`, `offline_access`, `Sites.Read.All` or `Sites.ReadWrite.All`                                                                                                                                                                                                                                                                                                                                     |
| **Microsoft Teams**          | `openid`, `offline_access`, `User.Read.All`, `Group.ReadWrite.All`, `Chat.ReadWrite`, `ChannelMessage.Read.All`, `ChannelMessage.ReadWrite`, `OnlineMeetings.ReadWrite`, `TeamworkTag.Read`, `TeamsActivity.Send`, `TeamMember.Read.All`（n8n 2.45.0 起可用）                                                                                                                                      |
| **Microsoft To Do**          | `openid`, `offline_access`, `Tasks.ReadWrite`                                                                                                                                                                                                                                                                                                                                                             |
| **Microsoft Teams Trigger**  | `openid`, `offline_access`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`, `Chat.Read`, `ChannelMessage.Read.All`, 外加 `TeamMember.Read.All`（用于 New Team Member 事件）。每个事件所需的权限参见 Microsoft Teams Trigger 文档中的[所需作用域](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftteamstrigger/#所需作用域-)。 |

**Microsoft SharePoint** 的作用域适用于节点版本 2。只读工作流用 `Sites.Read.All` 就够了。要把应用限制到选定的站点，改用委托的 `Sites.Selected` 作用域：应用注册需要[逐站点授予访问权](/integrations/builtin/credentials/microsoftentraserviceprincipal/#逐站点授予访问权-)中描述的逐站点授权，登录用户也需要能访问每个站点。节点版本 1 使用节点专属的 Microsoft SharePoint 凭据；其权限参见 Microsoft 凭据文档中的 [SharePoint](/integrations/builtin/credentials/microsoft/#sharepoint)。

## 常见问题 <a id="common-issues"></a>

以下是 Microsoft Entra 凭据已知的常见错误和问题。

#### 需要管理员批准 <a id="need-admin-approval"></a>

尝试为 Microsoft360 或 Microsoft Entra 账户添加凭据时，用户在按步骤操作的过程中可能会看到一条消息，提示此操作需要管理员批准。

当尝试为凭据授予权限的账户由 Microsoft Entra 管理时，就会出现这条消息。要签发凭据，管理员账户需要为该应用向用户（或“租户”）授予权限。

具体步骤参见 [Microsoft Entra 文档](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)。

### 配置委托访问时需要管理员批准 <a id="admin-approval-required-during-delegated-access-setup"></a>

如果用户看到提示需要管理员批准的界面，说明该应用注册尚未被授予组织范围的同意。

解决方法：使用 Entra ID 管理员账户完成上方[在 n8n 中授予管理员同意](#grant-admin-consent-in-n8n)的步骤。

管理员也可以不经过 n8n，直接在 Entra 中授予同意，路径为：

**Enterprise applications** > \[你的应用] > **Security** > **Permissions** > **Grant admin consent for \[你的组织]**

同意授予后，普通用户进行身份验证时就不会再遇到管理员批准提示。
