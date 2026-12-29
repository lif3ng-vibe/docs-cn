---
title: "Microsoft Dataverse 凭据"
---


在 n8n 中配置 Microsoft Dataverse 凭据，通过 Microsoft Entra ID 实现委托用户访问或仅应用访问。

你可以使用 **Microsoft Dataverse OAuth2 API** 凭据对 [Microsoft Dataverse 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftdataverse/)进行身份验证。

## 前置条件

* 一个 Microsoft Dataverse 环境及其环境 URL。
* 一个 Microsoft Entra ID 应用注册，或创建应用注册的权限。
* 为委托访问配置 API 同意的权限，或可以授予同意的管理员。
* 一个具有适合委托访问的安全角色的 Dataverse 用户，或可以为仅应用访问创建应用程序用户的管理员。

使用只包含工作流所需表权限的安全角色。身份验证不会授予读取或更改所有表的权限。

## 支持的身份验证方式

该凭据支持 OAuth2，提供两种 **Grant Type** 选项：

| 授权类型                         | 访问方式                                                                                       | 前提条件                                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Authorization Code**（默认） | 以已登录用户的身份执行。n8n 使用刷新 token 来续期访问。                            | 需要 Web 重定向 URI、委托的 Dataverse 权限，以及一个可以访问该环境的用户。                                  |
| **Client Credentials**           | 以应用程序身份执行，无需已登录用户。n8n 会在需要时获取新的访问 token。 | 需要具体的租户 ID 和一个具有安全角色的 Dataverse 应用程序用户。无需交互式登录或重定向 URI。 |

下文的设置使用 **Client Secret** 身份验证。该凭据还从 Microsoft OAuth2 凭据继承了 **Certificate** 身份验证。要配置私钥和证书（而不是客户端机密），参见[使用证书进行身份验证](/integrations/builtin/credentials/microsoft/#authenticate-with-a-certificate)。

## 配置凭据

在 n8n 中创建 **Microsoft Dataverse OAuth2 API** 凭据。在连接或保存完成的凭据之前，先注册应用并配置你计划使用的授权类型。

### 注册应用程序

1. 打开 [Microsoft Entra 管理中心](https://entra.microsoft.com/)，前往 **App registrations** > **New registration**。
2. 输入一个名称，例如 `n8n Dataverse`。
3. 选择适合你组织的受支持账户类型。如果只在单个租户内访问，选择 **Accounts in this organizational directory only**。
4. 如果你计划使用 **Authorization Code**，请从 n8n 凭据编辑器复制 **OAuth Redirect URL**。在 **Redirect URI** 下选择 **Web**，并按原样粘贴该 URL。如果使用 **Client Credentials**，则把重定向 URI 留空。
5. 选择 **Register**。
6. 在应用的 **Overview** 中，把 **Application (client) ID** 复制到 n8n 的 **Client ID**，把 **Directory (tenant) ID** 复制到 n8n 的 **Tenant ID**。

如果是现有应用，在应用注册的 **Authentication** 设置下把 n8n 的重定向 URL 添加为 **Web** 重定向 URI。

### 生成客户端机密

1. 在应用注册中，打开 **Certificates & secrets** > **Client secrets**。
2. 选择 **New client secret**，输入描述，并选择符合组织策略的有效期。
3. 选择 **Add**，复制机密的 **Value**，而不是 **Secret ID**。Microsoft 只显示该值一次。
4. 在 n8n 中，把 **Authentication** 设为 **Client Secret**，并把该值粘贴到 **Client Secret** 中。

把机密保存在 n8n 凭据中，不要放在工作流字段里。轮换机密时，请在旧机密过期之前更新凭据。

### 设置环境和租户

在 n8n 凭据中填写以下字段：

| n8n 字段            | 值                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Grant Type**      | 用户访问用 **Authorization Code**，仅应用访问用 **Client Credentials**。                                                             |
| **Client ID**       | Entra 应用注册中的 **Application (client) ID**。                                                                                       |
| **Client Secret**   | 使用 **Client Secret** 身份验证时，填机密的 **Value**。                                                                               |
| **Tenant ID**       | 应用注册中的 **Directory (tenant) ID**。使用 **Client Credentials** 时填租户 GUID。                                               |
| **Environment URL** | 环境的 HTTPS 基础 URL，例如 `https://contoso.crm.dynamics.com`。不要附加 `/api/data/v9.2`、表名或应用路径。 |
| **National Cloud**  | 托管你的 Dataverse 环境的 Microsoft 云。默认值为 **Global (Public Cloud)**。                                                  |

环境 URL 可以在 [Power Platform 管理中心](https://admin.powerplatform.microsoft.com/)的环境详情下找到。凭据接受末尾的斜杠，并在构造作用域和请求时自动去掉。

对于 **Authorization Code**，**Tenant ID** 也接受已验证的租户域名。默认值 `common` 用于多租户的 Authorization Code 应用。单租户应用请将其替换为具体的租户 GUID 或域名。**Client Credentials** 不要使用 `common`。

### 配置委托用户访问

要使用 **Authorization Code**：

1. 在 Entra 应用注册中，前往 **API permissions** > **Add a permission**。
2. 选择 **Dynamics CRM** > **Delegated permissions**，然后选择 **user\_impersonation**。这就是 **Access Dynamics 365 as organization users** 权限。
3. 选择 **Add permissions**。如果你的租户有要求，请管理员授予同意。
4. 确保登录的用户可以访问 Dataverse 环境，并具有包含所需表权限的安全角色。
5. 在 n8n 中，把 **Grant Type** 设为 **Authorization Code**，并确认应用的 **Web** 重定向 URI 与凭据编辑器的 **OAuth Redirect URL** 一致。
6. 选择 **Connect my account**，登录并接受所申请的访问，或完成你组织的审批流程。
7. 保存凭据。

委托权限的要求参见 Microsoft 的 [Dataverse OAuth 文档](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/authenticate-oauth)。

### 配置仅应用访问

要使用 **Client Credentials**，请在目标 Dataverse 环境中创建一个应用程序用户：

1. 在 [Power Platform 管理中心](https://admin.powerplatform.microsoft.com/)中，前往 **Manage** > **Environments** 并选择你的环境。
2. 打开 **Settings** > **Users + permissions** > **Application users**。
3. 选择 **New app user**，然后选择 **Add an app**。用应用 ID 找到对应的 Entra 应用注册并选择 **Add**。
4. 选择合适的 **Business Unit**，如被要求则输入电子邮箱，并分配包含工作流所需权限的安全角色。
5. 选择 **Create** 创建应用程序用户。
6. 在 n8n 中，把 **Grant Type** 设为 **Client Credentials**。在 **Tenant ID** 中输入租户 GUID，并确认应用凭据、**Environment URL** 和 **National Cloud**。
7. 保存凭据。此流程没有交互式的账户连接步骤。

仅应用的 Dataverse 访问使用应用程序用户的安全角色。它不需要委托的 `user_impersonation` 权限，也不需要 Microsoft Graph 权限。详情参见 Microsoft 的[应用程序用户设置](https://learn.microsoft.com/en-us/power-platform/admin/manage-application-users#create-an-application-user)。

:::note
**凭据测试**

保存凭据时，n8n 会用 `GET /api/data/v9.2/WhoAmI` 对配置的环境进行测试。仅拿到访问 token 并不能证明应用程序用户存在或有权访问 Dataverse。凭据测试成功也不能保证拥有所有表操作的权限。
:::

## 国家云与作用域

**National Cloud** 决定 Microsoft Entra 登录主机。请选择与环境匹配的云：

| 国家云                       | 登录主机                                 |
| ---------------------------- | ------------------------------------------ |
| **Global (Public Cloud)**    | `https://login.microsoftonline.com`        |
| **US Government (GCC High)** | `https://login.microsoftonline.us`         |
| **US Government (DoD)**      | `https://login.microsoftonline.us`         |
| **China (21Vianet)**         | `https://login.partner.microsoftonline.cn` |

凭据根据 **National Cloud** 和 **Tenant ID** 构造授权和 token URL，并根据 **Environment URL** 构造作用域：

* **Authorization Code**：`<environment-url>/.default offline_access`
* **Client Credentials**：`<environment-url>/.default`

例如，`https://contoso.crm.dynamics.com` 的 Authorization Code 作用域就是 `https://contoso.crm.dynamics.com/.default offline_access`。

这些 URL 和作用域无需手动输入。节点调用的是 Dataverse 环境，而不是 Microsoft Graph，因此凭据会隐藏 Microsoft Graph 基础 URL 字段。

## 常见问题 <a id="common-issues"></a>

### Redirect URI 不匹配

从 n8n 复制 **OAuth Redirect URL**，并在 Entra 中把该 URL 原样注册为 **Web** 重定向 URI。检查协议、主机、端口和路径。不要用 Dataverse 环境 URL 代替。重定向 URI 只适用于 **Authorization Code**，不适用于 **Client Credentials**。

### 需要管理员批准

请 Entra 管理员审核并授予所申请的委托 Dataverse 权限，然后重新连接凭据。Entra 同意与 Dataverse 安全角色是两个独立的要求：仅有同意并不能让用户访问环境中的行。

### token 请求失败

检查 **Client ID** 是否属于该应用注册，**Client Secret** 中是否填了当前机密值（而不是其 ID）。使用 **Client Credentials** 时，把 `common` 替换为租户 GUID。确保 **National Cloud** 与环境匹配，且 **Environment URL** 是其 HTTPS 基础 URL。

### 凭据测试或节点请求返回访问错误

对于委托访问，确认登录用户可以访问该环境，并具有所需的 Dataverse 安全角色。

对于仅应用访问，确认存在一个已启用的应用程序用户，其所在环境与 **Environment URL** 相同、应用 ID 与 **Client ID** 相同，并具有所需的角色。只补上缺失的权限即可，不要授予宽泛的管理员权限。

如果凭据测试成功但表或列选择器失败，检查选择器所需的元数据访问权限。如果写入失败，检查目标表及相关行的权限。

## 相关资源

* [Microsoft Dataverse 节点](/integrations/builtin/app-nodes/n8n-nodes-base-microsoftdataverse/)
* [为 Dataverse 注册应用](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/walkthrough-register-app-azure-active-directory)
* [在 Dataverse 中使用 OAuth](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/authenticate-oauth)
* [管理 Dataverse 应用程序用户](https://learn.microsoft.com/en-us/power-platform/admin/manage-application-users)
