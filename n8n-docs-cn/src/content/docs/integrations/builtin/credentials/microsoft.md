---
title: "Microsoft 凭据"
---


Microsoft 凭据的文档。在 n8n 中使用这些凭据完成 Microsoft 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Microsoft Dynamics CRM](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftdynamicscrm/)
* [Microsoft Excel (OneDrive)](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftexcel/)
* [Microsoft Excel (SharePoint)](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftexcelsharepoint/)
* [Microsoft Graph Security](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftgraphsecurity/)
* [Microsoft OneDrive](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftonedrive/)
* [Microsoft Outlook](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftoutlook/)
* [Microsoft Outlook Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftoutlooktrigger/)
* [Microsoft SharePoint](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)
* [Microsoft SharePoint Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftsharepointtrigger/)
* [Microsoft Teams](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftteams/)
* [Microsoft Teams Trigger](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftteamstrigger/)
* [Microsoft To Do](/integrations/builtin/app-nodes/n8n-nodes-base-microsofttodo/)

:::note
**选择凭据类型**

一些节点（例如 Microsoft Excel (OneDrive) 和 Microsoft OneDrive）允许你在节点专属凭据（例如 **Microsoft Excel OAuth2 API**）与这个通用的 **Microsoft OAuth2 API** 凭据之间选择。通用凭据可以在多个 Microsoft 节点间复用。使用它时，请确保为它授予每个节点所需的作用域。不显示此下拉列表的节点使用其节点专属凭据。Microsoft Excel (SharePoint) 节点只能使用这个通用凭据（或用于仅应用访问的 Microsoft Entra Service Principal 凭据）；它不接受节点专属的 Microsoft Excel 或 Microsoft SharePoint 凭据。Microsoft SharePoint 节点从版本 2 起也是同样的方式，而版本 1 仍使用节点专属的 Microsoft SharePoint 凭据。
:::

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Microsoft Azure](https://azure.microsoft.com/) 账户。
* 至少创建一个可以访问相应服务的用户账户。
* 如果用户账户由企业 Microsoft Entra 账户管理，管理员账户需要为该用户启用 “User can consent to apps accessing company data on their behalf” 选项（参见 [Microsoft Entra 文档](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)）。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2

## 相关资源 <a id="related-resources"></a>

更多关于各服务 API 的信息，参见下列 Microsoft API 文档链接：

* Dynamics CRM：[Web API](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/overview)
* Excel：[Graph API](https://learn.microsoft.com/en-us/graph/api/resources/excel)
* Graph Security：[Graph API](https://learn.microsoft.com/en-us/graph/api/overview)
* OneDrive：[Graph API](https://learn.microsoft.com/en-us/onedrive/developer/rest-api/)
* Outlook：[Graph API](https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview) 与 [Outlook API](https://learn.microsoft.com/en-us/outlook/rest/reference)
* Teams：[Graph API](https://learn.microsoft.com/en-us/graph/api/resources/teams-api-overview)
* To Do：[Graph API](https://learn.microsoft.com/en-us/graph/todo-concept-overview)

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户须知**

n8n Cloud 用户无需提供连接详细信息。选择 **Connect my account**，即可通过浏览器完成连接。
:::

部分 Microsoft 服务需要额外的 OAuth2 信息。这些服务的更多设置指引参见[服务专属设置](#service-specific-settings)。

如果你是自托管用户，或者在 n8n Cloud 上选择凭据中的 **Custom OAuth2**，则需要从零开始配置 OAuth2，主要有两个步骤：

1. 在 Microsoft Identity Platform 中[注册应用程序](#register-an-application)。
2. 为该应用添加凭据：可以[生成客户端机密](#generate-a-client-secret)，也可以[注册证书](#authenticate-with-a-certificate)。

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
7. 如果你在 n8n 凭据中看到其他字段，参见下方[服务专属设置](#service-specific-settings)了解如何填写这些字段。
8. 在 n8n 中选择 **Connect my account**，完成连接设置。
9. 登录你的 Microsoft 账户，并允许该应用访问你的信息。

更多关于添加客户端机密的信息，参见 Microsoft 的 [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)。

### 使用证书进行身份验证 <a id="authenticate-with-a-certificate"></a>

你可以不使用客户端机密，而是用**证书**（certificate，即签名的客户端断言，也称 `private_key_jwt`）对应用进行身份验证。当你的组织安全策略不允许文本形式的客户端机密时，这会很有用。除此之外 OAuth2 流程不变：登录、同意界面和权限都一样。唯一的变化是：在 token 交换和刷新时，应用的身份证明从机密变成了签名断言。

默认的身份验证方式是 **Client Secret**，因此现有凭据不受影响。只有想使用证书时，才把凭据切换为 **Certificate**。

#### 生成证书 <a id="generate-a-certificate"></a>

如果还没有证书，用 [OpenSSL](https://www.openssl.org/) 创建一个自签名证书和私钥：

```shell
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout private-key.pem \
  -out certificate.pem \
  -days 365 \
  -subj "/CN=n8n-microsoft-cert"
```

这会生成两个文件：

* `private-key.pem`：RSA 私钥。务必保密：你只需把它粘贴到 n8n 中，n8n 绝不会把它发送给 Microsoft。
* `certificate.pem`：公开证书。你需要把它上传到 Entra 应用注册。

私钥必须是 **RSA** 密钥。n8n 用 RS256 对客户端断言签名，因此 EC 和 Ed25519 密钥无法使用。

#### 在应用上注册证书 <a id="register-the-certificate-on-your-app"></a>

1. 在你的 Microsoft 应用页面，从左侧导航选择 **Certificates & secrets**。
2. 选择 **Certificates** 标签页，然后选择 **Upload certificate**。
3. 选择你的 `certificate.pem` 文件（公开证书，不是私钥）。
4. 可选填一个 **Description**，例如 `n8n credential`，然后选择 **Add**。

更多关于添加证书的信息，参见 Microsoft 的 [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)。

#### 在 n8n 中完成凭据配置 <a id="complete-the-certificate-credential-in-n8n"></a>

1. 将 **Authentication** 设为 **Certificate**。
2. 把 `private-key.pem` 的内容粘贴到 **Private Key** 字段中。
3. 把 `certificate.pem` 的内容粘贴到 **Certificate** 字段中。
4. 如果你在 n8n 凭据中看到其他字段，参见下方[服务专属设置](#service-specific-settings)了解如何填写这些字段。
5. 在 n8n 中选择 **Connect my account**，完成连接设置。
6. 登录你的 Microsoft 账户，并允许该应用访问你的信息。

token 刷新同样使用证书，因此 n8n 绝不会发送客户端机密。

### Microsoft Graph API Base URL <a id="microsoft-graph-api-base-url"></a>

Microsoft OAuth2 凭据支持不同的 Microsoft 云环境。根据你租户所在的云环境选择合适的端点：

* **Global**：用于标准 Microsoft 365 租户（默认）
* **US Government**：用于 Azure US Government (GCC) 租户
* **US Government DOD**：用于 Azure US Government 国防部租户
* **China**：用于由世纪互联在中国运营的 Microsoft 365

此设置适用于所有使用 Microsoft 凭据的 Microsoft Graph API 节点，包括：

* Microsoft Teams
* Microsoft Outlook
* Microsoft Excel (OneDrive)
* Microsoft Excel (SharePoint)
* Microsoft OneDrive
* Microsoft Graph Security
* Microsoft SharePoint（节点版本 2 起）
* Microsoft SharePoint Trigger
* Microsoft To Do

:::caution
**政府云授权 URL**

如果你使用政府云租户，可能还需要把凭据中的 **Authorization URL** 和 **Access Token URL** 字段更新为政府云端点。例如：

* US Government：使用 `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/authorize` 和 `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/token`
* 把 `{tenant}` 替换为你的租户 ID，多租户应用则使用 `common`
  :::

### Custom Scopes <a id="custom-scopes"></a>

为与以下 Microsoft 服务交互定义细粒度权限：

* Microsoft Teams
* Microsoft Excel
* Microsoft Outlook
* Microsoft SharePoint
* Microsoft OneDrive

要为其中一个凭据选择不同的作用域，请启用 **Custom Scopes** 开关并编辑 **Enabled Scopes** 列表。作用域限制更严格时，某些功能可能无法按预期工作。

#### Microsoft Outlook 的默认作用域 <a id="default-scopes-for-microsoft-outlook"></a>

Microsoft Outlook 凭据默认使用以下作用域：

* `openid`
* `offline_access`
* `Contacts.Read`
* `Contacts.ReadWrite`
* `Calendars.Read`
* `Calendars.Read.Shared`
* `Calendars.ReadWrite`
* `Mail.ReadWrite`
* `Mail.ReadWrite.Shared`
* `Mail.Send`
* `Mail.Send.Shared`
* `MailboxSettings.Read`

#### Microsoft SharePoint 的默认作用域 <a id="default-scopes-for-microsoft-sharepoint"></a>

Microsoft SharePoint 凭据默认使用以下作用域：

* `openid`
* `offline_access`
* `https://<subdomain>.sharepoint.com/.default`，其中 `<subdomain>` 替换为凭据的 **Subdomain** 值

#### Microsoft OneDrive 的默认作用域 <a id="default-scopes-for-microsoft-onedrive"></a>

Microsoft OneDrive 凭据默认使用以下作用域：

* `openid`
* `offline_access`
* `Files.ReadWrite.All`

#### Microsoft Teams 的默认作用域 <a id="default-scopes-for-microsoft-teams"></a>

Microsoft Teams 凭据默认使用以下作用域：

* `openid`
* `offline_access`
* `User.Read.All`
* `Group.ReadWrite.All`
* `Chat.ReadWrite`
* `ChannelMessage.Read.All`
* `ChannelMessage.ReadWrite`（n8n 2.40.0 起可用）
* `OnlineMeetings.ReadWrite`（n8n 2.39.0 起可用）
* `TeamworkTag.Read`（n8n 2.41.0 起可用）
* `TeamsActivity.Send`（n8n 2.42.0 起可用）
* `TeamMember.Read.All`（n8n 2.45.0 起可用）

`TeamMember.Read.All` 需要管理员同意。在 n8n 2.45.0 之前连接的凭据，重新连接时会申请该作用域。重新连接之前，必须有 Microsoft Entra 管理员对该作用域表示同意，否则登录会失败，详见[新作用域需要重新批准](#new-scopes-need-a-new-approval)。如果凭据使用 **Custom Scopes**，请把该作用域加入 **Enabled Scopes**（如果还没有），然后重新连接。

每个 Microsoft Teams Trigger 事件所需的权限，参见 Microsoft Teams Trigger 文档中的[所需作用域](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftteamstrigger/#required-scopes)。

### 服务专属设置 <a id="service-specific-settings"></a>

以下服务需要额外的 OAuth2 信息：

#### Dynamics <a id="dynamics"></a>

Dynamics OAuth2 需要你的 Dynamics 域和区域信息。完成凭据配置需要以下额外步骤：

1. 输入你的 Dynamics **Domain**。
2. 选择你所处的 Dynamics 数据中心 **Region**。

区域选项及对应 URL 的更多信息，参见 [Microsoft 数据中心区域文档](https://learn.microsoft.com/en-us/power-platform/admin/new-datacenter-regions)。

#### Microsoft（通用）<a id="microsoft-general"></a>

通用的 Microsoft OAuth2 还要求你为此凭据提供以空格分隔的 **Scope** 列表。

可用作用域的清单参见 [Microsoft 标识平台中的作用域和权限](https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc)。

n8n 节点文档列出了每个节点所需的确切作用域。例如，[Microsoft SharePoint 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)（版本 2 起）给出了完整的作用域字符串，如 `openid offline_access Sites.ReadWrite.All`，其中包含凭据刷新 token 所需的 `openid offline_access` 作用域。

#### Outlook <a id="outlook"></a>

Outlook OAuth2 支持凭据访问用户的主电子邮箱收件箱或共享收件箱。默认情况下，凭据访问的是用户的主电子邮箱收件箱。要更改此行为：

1. 开启 **Use Shared Inbox**。
2. 在 **User Principal Name** 中输入目标用户的 UPN 或 ID。

#### SharePoint <a id="sharepoint"></a>

这些设置适用于节点专属的 Microsoft SharePoint 凭据，Microsoft SharePoint 节点版本 1 使用该凭据。版本 2 使用通用的 Microsoft OAuth2 凭据（无需子域）或 [Microsoft Entra Service Principal 凭据](/integrations/builtin/credentials/microsoftentraserviceprincipal/)；需要填写的作用域参见 [Microsoft SharePoint 节点文档](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftsharepoint/)。

SharePoint OAuth2 需要你的 SharePoint **Subdomain** 信息。

完成凭据配置时，输入 SharePoint URL 中的 **Subdomain** 部分。例如，如果你的 SharePoint URL 是 `https://tenant123.sharepoint.com`，子域就是 `tenant123`。

SharePoint 需要以下权限：

应用程序权限：

* `Sites.Read.All`
* `Sites.ReadWrite.All`

委托权限：

* `SearchConfiguration.Read.All`
* `SearchConfiguration.ReadWrite.All`

## n8n Cloud 上的 Microsoft Teams：管理员批准 <a id="microsoft-teams-on-cloud-admin-approval"></a>

在 n8n Cloud 上，组织中的 Microsoft Entra 管理员需要先一次性批准托管 Microsoft Teams 凭据的权限，非管理员的用户才能连接或重新连接它。

[Microsoft Teams 的默认作用域](#default-scopes-for-microsoft-teams)中有几项是只有管理员才能授予的权限。当你选择 **Connect my account** 时，n8n 会申请这些权限，而 Microsoft 把该申请视为要么全部批准、要么全部拒绝：如果你的租户没有批准所有申请的权限，登录会失败，n8n 拿不到 token。管理员代表组织批准这些权限后，你的 n8n Cloud 实例的用户就可以直接连接，不会再看到提示。Microsoft Teams 节点和 Microsoft Teams Trigger 使用的是同一个凭据。每个 Trigger 事件所需的作用域，参见 Microsoft Teams Trigger 文档中的[所需作用域](/integrations/builtin/trigger-nodes/n8n-nodes-base-microsoftteamstrigger/#required-scopes)。

### 为什么仅重新连接不起作用

如果你不是管理员，且你的租户尚未批准这些权限，Microsoft 会把登录停在 **Need admin approval** 或 **Approval required** 界面上，没有 **Accept** 按钮。弹窗最后会报错，例如 `AADSTS65004`，n8n 不会收到 token。凭据保持未连接状态，因此使用它的每个节点都会失败，不只是需要缺失权限的那些操作。重新连接还是显示同样的界面、以同样的方式失败。顺序很重要：管理员先批准，你再重新连接。

如果界面上有 **Request approval**，说明你的租户启用了 Microsoft 的[管理员同意工作流](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/admin-consent-workflow-overview)：输入理由，然后把请求发送给管理员。否则，直接联系你的 Microsoft Entra 管理员，请他们按照[为你的组织批准权限](#approve-the-permissions-for-your-organization)中的步骤操作。

### 为你的组织批准权限 <a id="approve-the-permissions-for-your-organization"></a>

以下步骤面向 Microsoft Entra 管理员。**Consent on behalf of your organization** 选项只对 Global Administrators 和 Privileged Role Administrators 显示。被指定的审查者如果持有 Cloud Application Administrator 或 Application Administrator 角色，也可以改为通过[管理员同意工作流](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/review-admin-consent-requests)审批用户的请求，批准同样的权限。你还需要在 n8n Cloud 实例上有一个用户账户，或者让被卡住的用户发起连接，并在弹窗中登录 Microsoft。

1. 在 n8n 中打开一个 Microsoft Teams 凭据，或者新建一个：选择 **Create credential**，选择 **Microsoft Teams OAuth2 API**，保持 **Managed OAuth2** 不变。
2. 选择 **Connect my account**（已有凭据则为 **Reconnect**），用你的管理员账户登录。
3. 在 **Permissions requested** 界面上查看权限，选择 **Consent on behalf of your organization**，然后选择 **Accept**。
4. 等待 n8n 显示 **Account connected**。

Microsoft 把同意记录保存在你的租户中，而不是 n8n 里。你可以删除刚才用的那个凭据，批准依然有效。用户此后创建或重新连接自己的凭据时，登录不会出现批准界面。

:::caution
**在 Microsoft Entra 管理中心授予同意不能覆盖这些权限**

n8n 在登录时申请 Microsoft Teams 权限，而不是在自己的应用注册上声明这些权限。在 Microsoft Entra 管理中心应用 **Permissions** 页面执行 **Grant admin consent**，只覆盖已声明的权限，因此无法解除凭据的阻塞。请[通过登录提示批准权限](#approve-the-permissions-for-your-organization)，或在[管理员同意工作流](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/review-admin-consent-requests)中审批用户的请求。
:::

### 新作用域需要重新批准 <a id="new-scopes-need-a-new-approval"></a>

n8n 会持续为 Microsoft Teams 凭据添加作用域，[Microsoft Teams 的默认作用域](#default-scopes-for-microsoft-teams)中标注了每个较新作用域是在哪个 n8n 版本中加入的。在该版本之前连接的凭据可以继续用旧 token 工作，但需要新作用域的操作会报 403 错误，直到你重新连接。如果新作用域需要管理员同意，重新连接时会再次出现批准界面，即使租户之前已经批准过该凭据。顺序不变：管理员先[通过登录提示批准新权限](#approve-the-permissions-for-your-organization)，然后每个用户再重新连接。

### 改用自己的应用注册

如果你的组织不允许对 n8n 的共享应用授同意，或者想自行控制权限，可以通过你自己的 Microsoft Entra 应用注册来连接。这在 n8n Cloud 上同样适用：

1. 在凭据中，把 **Managed OAuth2** 切换为 **Custom OAuth2**。
2. [注册应用程序](#register-an-application)，并添加[客户端机密](#generate-a-client-secret)或[证书](#authenticate-with-a-certificate)。使用凭据显示的 **OAuth Redirect URL**。在 n8n Cloud 上，这是一个共享的 n8n 回调 URL，而不是你的实例 URL。
3. 请 Microsoft Entra 管理员在你的应用注册上授予管理员同意。由于应用注册归你的组织所有，管理员可以在上面声明权限并在 Microsoft Entra 管理中心批准，也可以通过 n8n 登录并选择 **Consent on behalf of your organization**。Microsoft Entra 凭据文档中的[组织级 Microsoft 集成的委托访问](/integrations/builtin/credentials/microsoftentra/#delegated-access-for-organisation-wide-microsoft-integrations)详细介绍了应用注册和同意步骤。

需要管理员同意的权限仍然需要管理员，只不过换到了你组织控制的应用上。启用 **Custom Scopes** 可以把作用域列表精简到工作流实际用到的部分。

## 常见问题 <a id="common-issues"></a>

Microsoft OAuth2 凭据的常见错误和问题：

#### 需要管理员批准 <a id="need-admin-approval"></a>

尝试为 Microsoft360 或 Microsoft Entra 账户添加凭据时，用户在按步骤操作的过程中可能会看到一条消息，提示此操作需要管理员批准。

当尝试为凭据授予权限的账户由 Microsoft Entra 管理时，就会出现这条消息。要签发凭据，管理员账户需要为该应用向用户（或“租户”）授予权限。

具体步骤参见 [Microsoft Entra 文档](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)。
