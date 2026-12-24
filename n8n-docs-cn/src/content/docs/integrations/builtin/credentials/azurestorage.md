---
title: "Azure Storage 凭据"
---


Azure Storage 凭据的文档。在自动化工作流平台 n8n 中，使用这些凭据完成 Azure Storage 的身份验证。

这些凭据可用于以下节点的身份验证：

* [Azure Storage](/integrations/builtin/app-nodes/n8n-nodes-base-azurestorage/)

## 前置条件 <a id="prerequisites"></a>

* 创建一个 [Azure](https://azure.microsoft.com) 订阅。
* 创建一个 [Azure 存储账户](https://learn.microsoft.com/en-us/azure/storage/common/storage-account-create)。

## 支持的身份验证方式 <a id="supported-authentication-methods"></a>

* OAuth2
* Shared Key

## 相关资源 <a id="related-resources"></a>

更多关于该服务的信息，参见 [Azure Storage 的 API 文档](https://learn.microsoft.com/en-us/rest/api/storageservices/)。

## 使用 OAuth2 <a id="using-oauth2"></a>

:::note
**n8n Cloud 用户注意事项**

n8n Cloud 用户无需提供连接详情。选择 **Connect my account** 即可通过浏览器完成连接。
:::

对于自托管用户，从零开始配置 OAuth2 主要有两步：

1. 在 Microsoft Identity Platform 中[注册一个应用](#register-an-application)。
2. 为该应用[生成一个 client secret](#generate-a-client-secret)。

每一步的详细操作说明见下文。Microsoft OAuth2 web 流程的更多细节参见 [Microsoft authentication and authorization basics](https://learn.microsoft.com/en-us/graph/auth/auth-concepts)。

### 注册应用 <a id="register-an-application"></a>

在 Microsoft Identity Platform 中注册一个应用：

1. 打开 [Microsoft Application Registration Portal](https://aka.ms/appregistrations)。
2. 选择 **Register an application**。
3. 为应用输入一个 **Name**。
4. 在 **Supported account types** 中，选择 **Accounts in any organizational directory (Any Azure AD directory - Multi-tenant) and personal Microsoft accounts (for example, Skype, Xbox)**。
5. 在 **Register an application** 中：
   1. 从你的 n8n 凭据中复制 **OAuth Callback URL**。
   2. 将其粘贴到 **Redirect URI (optional)** 字段。
   3. 选择 **Select a platform** > **Web**。
6. 选择 **Register** 完成应用创建。
7. 复制 **Application (client) ID**，作为 **Client ID** 粘贴到 n8n。

更多信息参见 [Register an application with the Microsoft Identity Platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)。

### 生成 client secret <a id="generate-a-client-secret"></a>

应用创建好后，为它生成一个 client secret：

1. 在你的 Microsoft 应用页面中，从左侧导航选择 **Certificates & secrets**。
2. 在 **Client secrets** 中，选择 **+ New client secret**。
3. 为 client secret 输入一个 **Description**，例如 `n8n credential`。
4. 选择 **Add**。
5. 复制 **Value** 列中的 **Secret**。
6. 将其作为 **Client Secret** 粘贴到 n8n。
7. 在 n8n 中选择 **Connect my account** 完成连接设置。
8. 登录你的 Microsoft 账户，并允许该应用访问你的信息。

添加 client secret 的更多信息参见 Microsoft 的 [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)。

也可以用证书（`private_key_jwt`）代替 client secret 对此凭据进行身份验证。将 **Authentication** 设为 **Certificate**，并提供私钥和证书。完整步骤参见[使用证书进行身份验证](/integrations/builtin/credentials/microsoft/#authenticate-with-a-certificate)。

## 使用 Shared Key <a id="using-shared-key"></a>

要配置此凭据，你需要：

* 一个 **Account**：你的 Azure Storage 账户名。
* 一个 **Key**：你的 Azure Storage 账户的 shared key。选择 **Security + networking**，再选择 **Access keys**。两个账户 key 任选其一即可。

更详细的步骤参见 [Manage storage account access keys | Microsoft](https://learn.microsoft.com/en-us/azure/storage/common/storage-account-keys-manage)。

## 常见问题 <a id="common-issues"></a>

以下是 Azure Storage 凭据的已知常见错误和问题。

#### 需要管理员批准 <a id="need-admin-approval"></a>

在为 Microsoft360 或 Microsoft Entra 账户添加凭据时，按照流程操作可能会看到提示：此操作需要管理员批准。

当试图为凭据授予权限的账户由 Microsoft Entra 管理时，就会出现这条消息。要签发凭据，管理员账户需要为该应用向用户（即"租户"）授予权限。

具体流程参见 [Microsoft Entra 文档](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)。
